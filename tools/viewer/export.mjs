import {zipSync,strToU8} from './node_modules/three/examples/jsm/libs/fflate.module.js';
const round=x=>Math.round(x*1e6)/1e6;
export function bounds(xyz){
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
 xyz.forEach((v,i)=>{let j=i%3;lo[j]=Math.min(lo[j],v);hi[j]=Math.max(hi[j],v)});
 return {lo,hi,size:hi.map((v,i)=>v-lo[i])};
}
export function printable(part){
 const {xyz,tri}=part.meshes[0],a=part.printRotation[0]*Math.PI/180,c=Math.cos(a),s=Math.sin(a),v=[];
 for(let i=0;i<xyz.length;i+=3){
  const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
  v.push(x,y*c-z*s,y*s+z*c)
 }
 const {lo,size}=bounds(v);
 const pos=v.map((x,i)=>Math.fround(round(x-lo[i%3]-(i%3===2?0:size[i%3]/2))));
 return {pos,tri,size,id:part.id,file:'openspot-'+part.id+'-'+part.revision};
}
export function stl({pos,tri}){
 let out=new Uint8Array(84+50*tri.length/3),d=new DataView(out.buffer);d.setUint32(80,tri.length/3,true);
 for(let i=0,offset=84;i<tri.length;i+=3,offset+=50){
  let [a,b,c]=tri.slice(i,i+3).map(j=>pos.slice(3*j,3*j+3)),u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]);
  let n=[0,1,2].map(j=>u[(j+1)%3]*v[(j+2)%3]-u[(j+2)%3]*v[(j+1)%3]),len=Math.hypot(...n);
  if(!len)throw Error('Degenerate STL triangle');
  [...n.map(x=>x/len),...a,...b,...c].forEach((x,j)=>d.setFloat32(offset+4*j,x,true))
 }
 return out
}
export function packBeds(items,bed,margin){
 if(!bed.every(x=>Number.isFinite(x)&&x>0)||!Number.isFinite(margin)||margin<0)throw Error('Check bed dimensions and margin.');
 const plates=[];
 for(const m of [...items].sort((a,b)=>b.size[0]*b.size[1]-a.size[0]*a.size[1])){
  let placed=false;
  for(let i=0;i<=plates.length&&!placed;i++){
   let sheet=plates[i]||[];
   for(let y of [0,...sheet.map(b=>b.y+b.h)])for(let x of [0,...sheet.map(b=>b.x+b.w)])for(let rot of [false,true]){
    if(placed)continue;
    let w=m.size[rot?1:0]+2*margin,h=m.size[rot?0:1]+2*margin;
    if(x+w>bed[0]+1e-6||y+h>bed[1]+1e-6||m.size[2]>bed[2]+1e-6||sheet.some(b=>x<b.x+b.w&&b.x<x+w&&y<b.y+b.h&&b.y<y+h))continue;
    sheet.push({x,y,w,h,rot,m});plates[i]=sheet;placed=true
   }
  }
  if(!placed)throw Error(m.id+' exceeds the bed with this margin. Change the settings or use STL.')
 }
 return plates
}
export function threeMF(sheet){
 let objects='',build='';
 sheet.forEach(({x,y,w,h,rot,m},j)=>{
  let v='',f='';
  for(let i=0;i<m.pos.length;i+=3)v+='<vertex x="'+m.pos[i]+'" y="'+m.pos[i+1]+'" z="'+m.pos[i+2]+'"/>';
  for(let i=0;i<m.tri.length;i+=3)f+='<triangle v1="'+m.tri[i]+'" v2="'+m.tri[i+1]+'" v3="'+m.tri[i+2]+'"/>';
  objects+='<object id="'+(j+1)+'" type="model" name="'+m.file+'"><mesh><vertices>'+v+'</vertices><triangles>'+f+'</triangles></mesh></object>';
  build+='<item objectid="'+(j+1)+'" transform="'+(rot?'0 1 0 -1 0 0':'1 0 0 0 1 0')+' 0 0 1 '+round(x+w/2)+' '+round(y+h/2)+' 0"/>';
 });
 const xml='<?xml version="1.0" encoding="UTF-8"?>';
 return zipSync({
  '[Content_Types].xml':strToU8(xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'),
  '_rels/.rels':strToU8(xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel" Target="/3D/3dmodel.model"/></Relationships>'),
  '3D/3dmodel.model':strToU8(xml+'<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources>'+objects+'</resources><build>'+build+'</build></model>')
 })
}
export function output(items,format,bed,margin){
 if(!items.length)throw Error('Select a mount to export.');
 if(format==='stl')return items.length===1?[items[0].file+'.stl',stl(items[0])]:['openspot-stls.zip',zipSync(Object.fromEntries(items.map(m=>[m.file+'.stl',stl(m)])))];
 const sheets=packBeds(items,bed,margin);
 if(sheets.length===1)return [(items.length===1?items[0].file:'openspot-plate')+'.3mf',threeMF(sheets[0])];
 return ['openspot-plates.zip',zipSync(Object.fromEntries(sheets.map((s,i)=>['openspot-plate-'+(i+1)+'.3mf',threeMF(s)])),{level:0})]
}
