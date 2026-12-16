const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {isDeepStrictEqual: equal} = require('node:util');
const {root,sha} = require('./geometry.cjs');
const catalogPath = 'hardware/catalog.json';
const assemblyPath = 'hardware/configurations/payload.json';
const archivePath = 'hardware/part-history.json';

function git(...args) {
 return execFileSync('git',['-C',root,...args],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
}
function head() {
 if (!fs.existsSync(path.join(root,'.git'))) return null;
 try { return git('rev-parse','--verify','HEAD'); } catch { return null; }
}
function read(file) { return fs.readFileSync(path.join(root,file)); }
function inputs() {
 const catalog=JSON.parse(read(catalogPath)), config=JSON.parse(read(assemblyPath));
 return {catalog,config};
}
function fingerprint({catalog,config}) {
 const parts={};
 for (const p of catalog) {
  parts[p.id]={entry:p,placement:config.placements[p.id]??null,step:sha(read('hardware/'+p.file))};
 }
 parts._reference={source:config.sourceSHA256};
 return parts;
}
// Walk only revisions affecting CAD inputs. Compare individual rows, so changing
// one part doesn't change every part's timestamp when catalog.json is committed.
function committed(headId) {
 const history={}, baseline={};
 const log=git('log','--first-parent','--no-renames','--name-only','--format=%H%x09%cI',headId,
               '--',catalogPath,assemblyPath,'hardware/mounts');
 let catalog,config,steps={};
 const entries=log.split(/\n(?=[0-9a-f]{40,64}\t)/).reverse();
 for (const entry of entries) {
  const [line,...files]=entry.split('\n'),[commit,updated]=line.split('\t');
  const changed=new Set(files);
  if(changed.has(catalogPath))catalog=JSON.parse(git('show',commit+':'+catalogPath));
  if(changed.has(assemblyPath))config=JSON.parse(git('show',commit+':'+assemblyPath));
  if(!catalog||!config)continue;
  const remember=(id,value)=>{
   if(!equal(value,baseline[id]))history[id]={commit,updated};
   baseline[id]=value;
  };
  remember('_reference',{source:config.sourceSHA256});
  for(const p of catalog){
   const file='hardware/'+p.file;
   if(changed.has(file)||!steps[file]){
    const blob=execFileSync('git',['-C',root,'show',commit+':'+file],{maxBuffer:128*1024*1024});
    steps[file]=sha(blob);
   }
   remember(p.id,{entry:p,placement:config.placements[p.id]??null,step:steps[file]});
  }
 }
 return {history,baseline};
}
function provenance(snapshot,headId) {
 const current=fingerprint(snapshot);
 let saved={history:{},baseline:{}};
 if(headId)saved=committed(headId);
 else if(fs.existsSync(path.join(root,archivePath)))saved=JSON.parse(read(archivePath));
 const result={};
 for(const [id,value] of Object.entries(current)){
  const before=saved.baseline[id];
  const files=[];
  if(value.entry && before?.step!==value.step)files.push('hardware/'+value.entry.file);
  if(value.entry && !equal(value.entry,before?.entry))files.push(catalogPath);
  if(!equal(value.placement,before?.placement)||value.source!==before?.source)files.push(assemblyPath);
  const localTime=files.length?new Date(Math.max(...files.map(f=>fs.statSync(path.join(root,f)).mtimeMs))).toISOString():null;
  result[id]={...saved.history[id],localTime,tracked:!!(headId||before)};
 }
 return result;
}
module.exports={head,inputs,provenance,catalogPath,assemblyPath,archivePath};
if(require.main===module){
 const id=head();
 if(!id)throw Error('Create release metadata in the Git checkout.');
 process.stdout.write(JSON.stringify(committed(id),null,2)+'\n');
}
