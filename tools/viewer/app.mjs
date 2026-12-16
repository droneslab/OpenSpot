import * as T from 'three';
import {OrbitControls} from './node_modules/three/examples/jsm/controls/OrbitControls.js';
import {printable,packBeds,output} from './export.mjs';
const $=id=>document.getElementById(id),view=$('view'),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,20000);
const labels={aux:'Auxiliary',compute:'Compute',beacon:'Power & beacon',swap:'Quick swap',radio:'Radio',base:'Platform'};
const colors={aux:'#138f83',compute:'#4778b5',beacon:'#bf713d',swap:'#7264b4',radio:'#b89735',base:'#526a7a'};
const parts=[],selected=new Set(),hidden=new Set(),iso=new T.Vector3(1,.55,.62).normalize(),ray=new T.Raycaster();
let version,historyByPart,checking,stale=false;
let current,solo=false,renderer,controls,frame,refLoaded=false,loading=false;
const dual=new URLSearchParams(location.search).get('aux')==='compute';
const excluded=new Set(dual?['os1','aux-lidar-plate']:['aux-compute-box']);
const get=async url=>{let r=await fetch('/'+url);if(!r.ok)throw Error('Cannot load '+url);return r.json()};
function paint(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,camera)})}
function fit(direction){
 const bounds=new T.Box3();
 for(let p of parts)if(p.group.visible)bounds.expandByObject(p.group);
 if(bounds.isEmpty())return;
 const ctr=bounds.getCenter(new T.Vector3()),dir=direction||camera.position.clone().sub(controls.target).normalize();
 camera.up.set(0,0,1);if(Math.abs(dir.z)>.99)camera.up.set(0,1,0);
 camera.position.copy(ctr).addScaledVector(dir,3500);controls.target.copy(ctr);camera.lookAt(ctr);camera.updateMatrixWorld();
 const projected=new T.Box3();
 for(const p of parts)if(p.group.visible)p.group.traverse(o=>{
  if(!o.isMesh)return;
  let a=o.geometry.attributes.position,m=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld),v=new T.Vector3();
  for(let i=0;i<a.count;i++)projected.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(m))
 });
 const size=projected.getSize(new T.Vector3()),mid=projected.getCenter(new T.Vector3());
 const shift=new T.Vector3(mid.x,mid.y,0).applyQuaternion(camera.quaternion);
 camera.position.add(shift);controls.target.add(shift);
 camera.zoom=Math.min(view.clientWidth/(size.x||1),(view.clientHeight-130)/(size.y||1))*.89;
 camera.updateProjectionMatrix();controls.update();paint()
}
function resize(){
 const w=view.clientWidth,h=view.clientHeight;
 renderer.setSize(w,h);Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix();fit()
}
function attach(p){
 if(p.reference && p.id==='os1'){
  p.title='OS-0 location · OS-1 proxy';
  p.note='The build uses an Ouster OS-0. The supplied STEP uses an OS-1 as a placeholder. Verify the OS-0 mounting pattern and cable clearance on your hardware.';
 }
 let g=new T.Group(),mat=new T.MeshStandardMaterial({color:p.reference?'#899aa5':p.id==='aux-compute-box'?'#4778b5':colors[p.module],roughness:.68,metalness:.12,side:T.DoubleSide,flatShading:true});
 for(let m of p.meshes){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(m.xyz,3));geo.setIndex(m.tri);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);mesh.userData.part=p;
  if(p.matrix)mesh.applyMatrix4(new T.Matrix4().set(...p.matrix));
  if(!p.reference)mesh.add(new T.LineSegments(new T.EdgesGeometry(geo,30),new T.LineBasicMaterial({color:'#16333d',transparent:true,opacity:.28})));
  g.add(mesh)
 }
 p.group=g;p.mat=mat;parts.push(p);scene.add(g);
 if(!p.reference)p.print=printable(p)
}
function update(refit=false){
 const t=Number($('explode').value)/100;$('percent').value=Math.round(t*100)+'%';
 for(let p of parts){
  p.group.visible=solo?p===current:!p.alternate&&!hidden.has(p.id)&&(!p.reference||$('refs').checked);
  const [x,y,z]=({swap:[0,-180,0],radio:[0,180,0],aux:[0,60,0],compute:[0,-40,0],beacon:[0,-40,60],base:[0,0,-120]})[p.module];
  const dz=({os1:225,fan:170,heat:170,'camera-a':170,'camera-b':170,zed:240,bullet:115,power:110,pin:170,gxp:35,base:0})[p.id]??p.lift;
  p.group.position.set(x*t,y*t,(z+dz)*t);
  p.mat.emissive.setHex(p===current?0x16443b:0);
 }
 if(refit)fit();paint()
}
function settings(){return [[$('x'),$('y'),$('z')].map(el=>el.valueAsNumber),$('margin').valueAsNumber]}
const timestamp=new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
function showHistory(part){
 const entry=historyByPart[part.reference?'_reference':part.id]||{};
 const {commit,updated,localTime,tracked}=entry;
 $('commitLabel').textContent=part.reference?'Source commit':localTime&&commit?'Last commit':'Commit';
 $('commit').disabled=!commit;
 $('commit').textContent=commit?.slice(0,7)??(tracked?'Uncommitted':'Unavailable');
 $('commit').title=commit?'Copy full ID · '+commit:'No Git history for this source';
 $('commit').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(commit);
   $('commit').textContent='Copied';
   setTimeout(()=>{if(current===part)$('commit').textContent=commit.slice(0,7)},1200);
  }catch{$('commit').textContent=commit;}
 };
 const time=localTime||updated;
 $('timeLabel').textContent=localTime?'File modified':part.reference?'Source updated':'Updated';
 $('updated').dateTime=time||'';
 $('updated').textContent=time?timestamp.format(new Date(time)):'Unavailable';
 $('updated').title=time||'';
 $('localState').hidden=!localTime;
 $('localState').textContent=tracked?'Local changes · uncommitted':'Git history unavailable';
}
function syncWarning(message){
 stale=!!message;
 $('sync').hidden=!stale;$('sync').textContent=message;
 $('stl').disabled=$('mf').disabled=stale;
 batch();
}
function checkVersion(){
 if(checking)return checking;
 checking=get('version').then(result=>{
  if(result.version!==version){
   syncWarning('Updating assembly…');
   sessionStorage.setItem('openspot-view',JSON.stringify({id:current.id,solo,refs:$('refs').checked,selected:[...selected].map(p=>p.id),hidden:[...hidden],explode:$('explode').value,settings:settings()}));
   location.reload();return false;
  }
  if(stale)syncWarning('');
  return true;
 }).catch(()=>{syncWarning('Viewer out of sync. Downloads paused while reconnecting.');return false})
 .finally(()=>{checking=null});
 return checking
}
function details(){
 const p=current;
 showHistory(p);
 $('title').textContent=p.title;$('tag').textContent=p.reference?'Reference only':p.alternate?'Alternate plate':labels[p.module]+'  /  '+p.revision;
 $('code').textContent=p.reference?'Local overlay':p.id+'.step';
 $('note').textContent=p.note??'Reference geometry for placement and clearance review.';
 $('size').textContent=p.print?p.print.size.map(n=>n.toFixed(1)).join(' × ')+' mm':'';
 $('downloads').hidden=!!p.reference;$('warning').textContent='';$('bed').textContent='';
 $('isolate').textContent=solo?'Assembly':'Isolate';
 if(p.print)try{let layout=packBeds([p.print],...settings());$('bed').textContent=layout[0][0].rot?'Fits rotated 90° on the bed':'Fits with selected margin'}catch(e){$('bed').textContent='Check build volume';$('warning').textContent=e.message}
}
function choose(p,alone=solo){
 const change=solo!==alone||alone||p.alternate||hidden.has(p.id);
 current=p;solo=alone||!!p.alternate;hidden.delete(p.id);
 update(change);tree();details()
}
function batch(){
 $('qty').textContent=selected.size?selected.size+' selected':'Print selection';
 $('zip').disabled=$('plates').disabled=stale||!selected.size
}
function tree(){
 let tree=$('tree');tree.replaceChildren();
 for(const key of [...Object.keys(labels),'alternate','reference']){
  let rows=parts.filter(p=>(p.reference?'reference':p.alternate?'alternate':p.module)===key&&(!p.reference||$('refs').checked)&&[p.id,p.title,p.alias,labels[p.module]].join(' ').toLowerCase().includes($('search').value.trim().toLowerCase()));
  if(!rows.length)continue;
  let h=document.createElement('h2');h.textContent=labels[key]||({alternate:'Alternate plates',reference:'Reference hardware'})[key];tree.append(h);
  for(const p of rows){
   let row=document.createElement('div');row.className='row'+(p===current?' active':'');
   if(!p.reference){
    let cb=document.createElement('input');cb.type='checkbox';cb.checked=selected.has(p);cb.setAttribute('aria-label','Print '+p.title);
    cb.onchange=()=>{if(cb.checked)selected.add(p);else selected.delete(p);batch()};row.append(cb)
   }
   let dot=document.createElement('i');dot.style.background=p.reference?'#899aa5':p.id==='aux-compute-box'?'#4778b5':colors[p.module];row.append(dot);
   let b=document.createElement('button');b.className='name';b.textContent=p.title;b.onclick=()=>choose(p);row.append(b);
   if(!p.alternate){
    let eye=document.createElement('button');eye.className='eye'+(p.group.visible?'':' muted');eye.setAttribute('aria-label',(p.group.visible?'Hide ':'Show ')+p.title);
    eye.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>'+(p.group.visible?'':'<path d="M2 2L22 22"/>')+'</svg>';
    eye.onclick=()=>{let was=p.group.visible;solo=false;if(was)hidden.add(p.id);else hidden.delete(p.id);if(current.alternate)current=parts[1];update(true);tree();details()};row.append(eye)
   }
   tree.append(row)
  }
 }
 if(!tree.childElementCount)tree.textContent='No matching parts';batch()
}
async function save(list,fmt){
 if(!await checkVersion())return;
 try{
  const [name,data]=output(list.map(p=>p.print),fmt,...settings());
  const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  $('warning').textContent=''
 }catch(e){$('warning').textContent=e.message}
}
async function toggleRef(){
 if(loading)return;
 if($('refs').checked&&!refLoaded){
  loading=true;$('status').textContent='Loading reference hardware…';
  try{(await get('references?v='+version)).filter(p=>!excluded.has(p.id)).forEach(attach);refLoaded=true} catch(e){$('refs').checked=false;$('warning').textContent=e.message}finally{loading=false}
 }
 if(current.reference&&!$('refs').checked){current=parts[1];solo=false}
 $('status').textContent='10 mounts · 2 alternates'+($('refs').checked?' · '+parts.filter(p=>p.reference).length+' references':'');
 update(true);tree();details()
}
async function main(){
 renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));view.append(renderer.domElement);
 camera.up.set(0,0,1);camera.position.copy(iso).multiplyScalar(3500);
 controls=new OrbitControls(camera,renderer.domElement);controls.addEventListener('change',paint);
 scene.add(new T.HemisphereLight(0xffffff,0xd0dee3,1.65));
 for(let [x,y,z,w] of [[3,-4,6,2],[0,3,2,1.35],[-2,1,-1,.5]]){let l=new T.DirectionalLight(0xffffff,w);l.position.set(x,y,z);scene.add(l)}
 const snapshot=await get('catalog');
 const {config,refs}=snapshot;
 const catalog=snapshot.catalog.filter(p=>!excluded.has(p.id));
 $('stack').value=dual?'compute':'lidar';
 $('stack').onchange=()=>{
  const url=new URL(location.href);
  url.searchParams.set('aux',$('stack').value);
  location.assign(url);
 };
 if(!snapshot.version){
  $('status').textContent='Older viewer';
  $('load').innerHTML='This viewer is out of date. <a href="http://127.0.0.1:62547/">Open the current OpenSpot viewer</a>';
  $('downloads').hidden=true;return;
 }
 version=snapshot.version;historyByPart=snapshot.history;
 const saved=JSON.parse(sessionStorage.getItem('openspot-view')||'null');
 sessionStorage.removeItem('openspot-view');
 const models=await Promise.all(catalog.map(p=>get(p.id+"?v="+version)));
 catalog.forEach((p,i)=>attach({...p,meshes:[models[i]],alternate:p.replaces?false:p.alternate,matrix:config.placements[p.id]}));
 current=dual?parts.find(p=>p.id==='aux-compute-box'):parts[1];$('load').hidden=true;$('refrow').hidden=!refs;
 $('refs').onchange=toggleRef;$('refs').checked=refs&&(saved?.refs??true);
 $('search').oninput=tree;$('clear').onclick=()=>{selected.clear();tree()};
 $('home').onclick=()=>fit(iso);$('top').onclick=()=>fit(new T.Vector3(0,0,1));$('side').onclick=()=>fit(new T.Vector3(1,0,0));$('fit').onclick=()=>fit();
 $('all').onclick=()=>{hidden.clear();$('search').value='';$('explode').value=0;choose(current.alternate?parts[1]:current,false);fit(iso)};
 $('isolate').onclick=()=>{if(solo&&current.alternate)choose(parts[1],false);else choose(current,!solo)};
 $('explode').oninput=()=>update(true);
 for(const id of ['x','y','z','margin'])$(id).oninput=details;
 $('stl').onclick=()=>save([current],'stl');$('mf').onclick=()=>save([current],'3mf');
 $('zip').onclick=()=>save([...selected],'stl');$('plates').onclick=()=>save([...selected],'3mf');
 let start;
 renderer.domElement.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY]);
 renderer.domElement.addEventListener('click',e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;
  const rect=view.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
  let hit=ray.intersectObjects(parts.filter(p=>p.group.visible).flatMap(p=>p.group.children),false)[0];if(hit)choose(hit.object.userData.part,solo||e.detail===2)
 });
 update();resize();new ResizeObserver(resize).observe(view);tree();details();await toggleRef();
 if(saved){
  const part=parts.find(p=>p.id===saved.id);
  for(const p of parts)if(saved.selected.includes(p.id)&&!p.reference)selected.add(p);
  for(const id of saved.hidden)hidden.add(id);
  $('explode').value=saved.explode;
  [...saved.settings[0],saved.settings[1]].forEach((n,i)=>{if(Number.isFinite(n))$(['x','y','z','margin'][i]).value=n});
  choose(part||current,!!part&&saved.solo);fit(iso);
 }
 setInterval(()=>{if(!document.hidden)checkVersion()},4000);
 window.addEventListener('focus',checkVersion);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVersion()});
}
main().catch(e=>{console.error(e);$('load').hidden=false;$('load').textContent='Could not start the 3D view. '+e.message;$('status').textContent='Viewer error'})
