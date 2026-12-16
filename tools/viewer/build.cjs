const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {root,cache,config,options,store,sha,pack,refKey}=require('./geometry.cjs');
const catalog=require('../../hardware/catalog.json');
// Split the neighboring face along the middle point of any collinear triangle.
// This retains every perimeter vertex and leaves the represented surface fixed.
function splitLines(points,tri){
 const length2=(a,b)=>points[a].reduce((s,v,i)=>s+(v-points[b][i])**2,0);
 const flat=(a,b,c)=>{
  let u=points[b].map((x,i)=>x-points[a][i]),v=points[c].map((x,i)=>x-points[a][i]);
  return [0,1,2].every(i=>Math.abs(u[i]*v[(i+1)%3]-v[i]*u[(i+1)%3])<1e-12)
 };
 let splits=0;
 for(let pass=0;pass<100;pass++){
  let changed=false;
  for(let i=0;i<tri.length;i+=3){
   const f=tri.slice(i,i+3);if(!flat(...f))continue;
   const lengths=f.map((u,j)=>length2(u,f[(j+1)%3])),k=lengths.indexOf(Math.max(...lengths));
   let a=f[k],b=f[(k+1)%3],c=f[(k+2)%3];
   for(let j=0;j<tri.length;j+=3){
    const g=tri.slice(j,j+3),l=g.indexOf(b);
    if(l<0||g[(l+1)%3]!==a||flat(...g))continue;
    const d=g[(l+2)%3];tri.splice(i,3,b,c,d);tri.splice(j,3,c,a,d);splits++;changed=true;break
   }
  }
  if(!changed)break;
 }
 for(let i=0;i<tri.length;i+=3)if(flat(...tri.slice(i,i+3)))throw Error('Collinear triangle remains');
 return splits
}
function prepare(raw,id){
 const points=[],ids=new Map(),index=[];
 for(let i=0;i<raw.xyz.length;i+=3){
  const p=raw.xyz.slice(i,i+3),key=p.join();
  if(!p.every(Number.isFinite))throw Error('Non-finite coordinates');
  if(!ids.has(key)){ids.set(key,points.length);points.push(p)}
  index.push(ids.get(key))
 }
 let faces=[],edges=new Map(),volume=0,removed=0;
 for(let i=0;i<raw.tri.length;i+=3){
  const face=raw.tri.slice(i,i+3).map(j=>index[j]);
  if(new Set(face).size<3)continue;
  const [a,b,c]=face.map(j=>points[j]);
  // The receiver has a tiny isolated, doubled sheet on the axis of a hole.
  // Restrict removal to the exact ten facets of the pinned OCCT tessellation.
  if(id==='swap-receiver'&&[a,b,c].every(([x,y,z])=>x>=-1.266&&x<=-.855&&y>=-838.068&&y<=-837.778&&z>=-113.049&&z<=-109.798)){
   removed++;continue;
  }
  let n=a.map((_,j)=>b[(j+1)%3]*c[(j+2)%3]-b[(j+2)%3]*c[(j+1)%3]);
  volume+=a.reduce((s,x,j)=>s+x*n[j],0)/6;
  face.forEach((u,j)=>{const v=face[(j+1)%3],k=Math.min(u,v)*points.length+Math.max(u,v);edges.set(k,(edges.get(k)||0)+(u<v?1:1000000))})
  faces.push(...face)
 }
 const bad=[...edges.values()].filter(x=>x!==1000001).length;
 if(bad||volume<=0||!Number.isFinite(volume)||removed&&removed!==10)throw Error(id+' invalid mesh '+bad+' bad edges, '+removed+' removed');
 const splits=splitLines(points,faces);
 const used=new Map(),xyz=[],tri=faces.map(i=>{if(!used.has(i)){used.set(i,used.size);xyz.push(...points[i])}return used.get(i)});
 return {xyz,tri,volume,removed,splits}
}
async function build(parts=catalog){
 let occt,files={};
 for(const p of parts){
  const bytes=fs.readFileSync(path.join(root,'hardware',p.file)),key=sha(bytes)+sha(JSON.stringify(options)+'occt-0.0.23-v5'+p.id).slice(0,12);
  const file=path.join(cache,key+'.gz');
  if(!fs.existsSync(file)){
   console.log('Importing',p.id);
   occt??=await require('occt-import-js')();
   const r=occt.ReadStepFile(bytes,options);
   if(!r.success||r.meshes.length!==1)throw Error(p.id+' requires a single solid');
   store(key,prepare(pack(r.meshes[0]),p.id))
  }
  files[p.id]=file
 }
 return files;
}
module.exports={build,catalog,prepare};
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1})
