const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const {build,catalog}=require('./build.cjs'),{root,config,cache}=require('./geometry.cjs');
const unpack=f=>JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));
async function run(){
 const {printable,output,bounds,packBeds}=await import('./export.mjs');
 const files=await build(),out=path.join(root,'.local/exports');
 fs.mkdirSync(out,{recursive:true});
 const original=path.join(cache,'baseline.gz'),baseline=fs.existsSync(original)?unpack(original):null,all=[];
 const bed=[250,210,220],margin=4;
 for(const [j,p] of catalog.entries()){
  const m=unpack(files[p.id]),A=config.placements[p.id],model=printable({...p,meshes:[m]});
  if(!p.alternate){
   assert.equal(A.length,16);
   if(baseline){
    const pos=m.xyz.map((x,i)=>{let k=i-i%3,r=i%3*4;return A[r]*m.xyz[k]+A[r+1]*m.xyz[k+1]+A[r+2]*m.xyz[k+2]+A[r+3]});
    const a=bounds(pos),b=bounds(baseline[j].xyz);
    const err=Math.max(...['lo','hi'].flatMap(k=>a[k].map((v,i)=>Math.abs(v-b[k][i]))));
    // The coarse full assembly and finer part meshes sample curved edges differently.
    // Check landmark agreement using shared vertices to within 0.001 mm per axis.
    const vertexSet=new Set(),other=baseline[j].xyz;
    const key=(v,i)=>v.slice(i,i+3).map(x=>Math.round(x*1000)).join();
    for(let i=0;i<pos.length;i+=3)vertexSet.add(key(pos,i));
    const source=new Set();
    for(let i=0;i<other.length;i+=3)source.add(key(other,i));
    const hits=[...source].filter(k=>vertexSet.has(k)).length;
    console.log(p.id,hits,'of',source.size,'coincident landmarks. Bounds delta',err.toFixed(4),'mm');
    assert.ok(hits>=20 && err<=(p.module==='radio'?.30:.10),p.id+' placement mismatch');
   }
  }
  // Check each bore in local STEP coordinates, independent of catalog order.
  const compute=p.id==='compute-box';
  const rings={
   'compute-box':[[6.5,83.65],[6.5,103.55],[6.7,103.65]],
   'aux-enclosure':[[6.5,133],[6.5,152.9],[6.7,153]],
   'aux-compute-box':[[5.5,154.5],[5.5,158]],
   'aux-lid-liner':[[5.5,153],[5.5,154.5]],
   'aux-lidar-plate':[[5.5,154.5],[5.5,158]]
  }[p.id];
  if(rings)for(const sx of [-1,1])for(const sy of [-1,1]){
   const x=sx*(compute?72.263816967:71.136214342);
   const y=compute?sy*81.765544088:1.036107171+sy*45;
   for(const [diameter,z] of rings){
    let count=0;
    for(let i=0;i<m.xyz.length;i+=3){
     if(Math.abs(m.xyz[i+2]-z)>.001)continue;
     const d=2*Math.hypot(m.xyz[i]-x,m.xyz[i+1]-y);
     if(Math.abs(d-diameter)<.001)count++;
    }
    assert.ok(count>=16,p.id+' missing ring at '+[x,y,z]+' diameter '+diameter)
   }
  }
  for(let fmt of ['stl','3mf']){
   const [name,bytes]=output([model],fmt,bed,margin);
   fs.writeFileSync(path.join(out,name),bytes)
  }
  console.log(model.id,model.size.map(x=>x.toFixed(2)).join(' × '),m.removed);all.push(model)
 }
 assert.throws(()=>packBeds(all,[60,60,60],0));
 for(let fmt of ['stl','3mf']){
  const [name,bytes]=output(all,fmt,bed,margin);fs.writeFileSync(path.join(out,name),bytes)
 }
 console.log(all.length,'parts',packBeds(all,bed,margin).length,'plates')
}
run().catch(e=>{console.error(e);process.exitCode=1})
