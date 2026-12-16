const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process');
const {build}=require('./build.cjs');
const {root,cache,sha}=require('./geometry.cjs');
const {head,inputs,provenance,catalogPath,assemblyPath,archivePath}=require('./history.cjs');
const port=Number(process.env.OPENSPOT_PORT??62547);
const instance=sha(root);
const staticFiles=['index.html','app.mjs','style.css','export.mjs','node_modules/three/build/three.module.min.js','node_modules/three/build/three.core.min.js','node_modules/three/examples/jsm/libs/fflate.module.js','node_modules/three/examples/jsm/controls/OrbitControls.js'];
function stamp(file) {
 const s=fs.statSync(path.resolve(root,file),{throwIfNoEntry:false,bigint:true});
 return s?[s.ino,s.size,s.mtimeNs,s.ctimeNs].join(':'):'missing';
}
function signature(catalog,refs,commit) {
 return sha(JSON.stringify([commit,...[catalogPath,assemblyPath,archivePath,refs,...catalog.map(p=>'hardware/'+p.file)].map(stamp)]));
}
let snapshot,pending;
async function refresh(retries=2){
 const commit=head();
 if(snapshot&&signature(snapshot.catalog,snapshot.refs,commit)===snapshot.version)return snapshot;
 const {catalog,config}=inputs(),refs=path.join(cache,'ref-v2-'+config.sourceSHA256+'.gz');
 const version=signature(catalog,refs,commit);
 const files=await build(catalog);
 const history=provenance({catalog,config},commit);
 if(version!==signature(catalog,refs,head())){
  // A first read or concurrent check-out can change the input stamps during import.
  if(retries>0)return refresh(retries-1);
  throw Error('CAD inputs kept changing during import. Refresh once edits finish.');
 }
 snapshot={catalog,refs,files,version,public:{catalog,config,refs:fs.existsSync(refs),history,version}};
 return snapshot;
}
function latest(){
 if(!pending)pending=refresh().finally(()=>{pending=null});
 return pending;
}
function send(res,code,data){
 res.writeHead(code,{'Content-Type':'application/json'});
 res.end(JSON.stringify(data));
}
const server=http.createServer(async(req,res)=>{
 try{
  if(req.headers.host!=='127.0.0.1:'+server.address().port||req.method!=='GET')return send(res,403,{});
  const url=new URL(req.url,'http://127.0.0.1'),key=url.pathname.slice(1)||'index.html';
  res.setHeader('Cache-Control','no-store');
  if(key==='instance')return send(res,200,{instance});
  let file;
  if(staticFiles.includes(key)){
   file=path.join(__dirname,key);
   res.setHeader('Content-Type',key.endsWith('html')?'text/html; charset=utf-8':key.endsWith('css')?'text/css':'text/javascript');
  }else{
   const data=key==='catalog'||key==='version'||!snapshot?await latest():snapshot;
   if(key==='catalog')return send(res,200,data.public);
   if(key==='version')return send(res,200,{version:data.version});
   if(url.searchParams.has('v')&&url.searchParams.get('v')!==data.version)return send(res,409,{});
   if(key==='references'&&data.public.refs)file=data.refs;
   else if(Object.hasOwn(data.files,key))file=data.files[key];
   else return send(res,404,{});
   res.setHeader('Content-Type','application/json');res.setHeader('Content-Encoding','gzip');
  }
  fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
 }catch(e){console.error(e.message);send(res,503,{error:'Could not refresh CAD inputs'});}
});
function openViewer(address){
 const url='http://127.0.0.1:'+address+'/';
 console.log('OpenSpot  '+url);
 if(!process.argv.includes('--no-open')){
  const [cmd,...args]=process.platform==='darwin'?['open',url]:process.platform==='win32'?['cmd','/c','start','',url]:['xdg-open',url];
  cp.spawn(cmd,args,{stdio:'ignore'}).on('error',()=>console.log('Open the URL above.'));
 }
}
server.on('error',async err=>{
 if(err.code==='EADDRINUSE'){
  try{
   const r=await fetch('http://127.0.0.1:'+port+'/instance',{signal:AbortSignal.timeout(1500),redirect:'error'});
   if((await r.json()).instance===instance){console.log('Reusing this checkout’s running viewer.');openViewer(port);return;}
  }catch{}
 }
 console.error(err.message,'Set OPENSPOT_PORT to choose a different port.');process.exitCode=1;
});
server.listen(port,'127.0.0.1',()=>{openViewer(server.address().port);console.log('Ctrl+C to stop');});
