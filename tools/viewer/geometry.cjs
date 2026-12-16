const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
const root=path.resolve(__dirname,'../..'),cache=path.join(root,'.local/cache');
const config=require('../../hardware/configurations/payload.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const options={linearUnit:'millimeter',linearDeflectionType:'bounding_box_ratio',linearDeflection:.00018,angularDeflection:.18};
function store(key,items){
 fs.mkdirSync(cache,{recursive:true});
 const file=path.join(cache,key+'.gz'),tmp=file+'.'+process.pid;
 fs.writeFileSync(tmp,zlib.gzipSync(JSON.stringify(items),{level:3}));fs.renameSync(tmp,file);
 return file;
}
function pack(mesh){
 return {xyz:mesh.attributes.position.array.map(x=>Math.round(x*1e5)/1e5),tri:mesh.index.array};
}
const referenceGroups=[
 ['gxp','GXP interface','base',0,1],['os1','OS-0 location · OS-1 proxy','aux',5,6,7,8,10],
 ['power','Orion converter','beacon',16,17,19],['pin','Component159 · pin','beacon',18],
 ['fan','80 mm fan','swap',20],['heat','LED heatsink','swap',21,22],
 ['camera-a','Camera A + lens','swap',23,24],['camera-b','Camera B + lens','swap',25,26],
 ['zed','ZED v2','swap',27,28],['bullet','Bullet AC','radio',30,31,32],['base','Payload platform','base',33]
];
const refKey='ref-v2-'+config.sourceSHA256;
async function references(file){
 const bytes=fs.readFileSync(file);if(sha(bytes)!==config.sourceSHA256)throw Error('Reference revision mismatch');
 const o=await require('occt-import-js')();
 const r=o.ReadStepFile(bytes,{...options,linearDeflection:.001,angularDeflection:.45});
 if(!r.success||r.meshes.length!==34||r.meshes[3].name!=='aux-box'||r.meshes[23].name!=='BFS-U3-23S3-C')throw Error('Unexpected mesh order');
 let custom=[2,3,4,9,11,12,13,14,15,29];
 const data=referenceGroups.map(([id,title,module,...ids])=>({id,title,module,reference:true,meshes:ids.map(i=>pack(r.meshes[i]))}));
 console.log('Reference groups',data.length,store(refKey,data));
 const original=custom.map(i=>pack(r.meshes[i]));
 store('baseline',original);
}
module.exports={root,cache,config,options,sha,store,pack,refKey};
if(require.main===module)references(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1})
