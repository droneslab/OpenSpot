"""Extract this exact AP214 revision. Run with the original local STEP as argument."""
from pathlib import Path
import hashlib,sys,re,json,math
ROOT=Path(__file__).resolve().parents[2]
src=Path(sys.argv[1]).read_bytes()
digest=hashlib.sha256(src).hexdigest()
if digest!='00584596d65c7ebea0c5a25bef8d24975fefd6ea442a73a1ab641b92d70d3944':
 raise SystemExit("Unexpected assembly revision. Review IDs and placements before importing.")
D={int(i):v.decode('latin1') for i,v in re.findall(rb'^#(\d+)=(.*?);',src,re.M|re.S)}
def refs(i):return list(map(int,re.findall(r'#(\d+)',D[i])))
def coord(i):return list(map(float,D[i].split('(')[-1][:-2].split(',')))
def cross(a,b):return [a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3] for i in range(3)]
def unit(v):return [x/math.hypot(*v) for x in v]
def axes(i):
 p,z,x=map(coord,refs(i));z=unit(z);y=unit(cross(z,x));x=cross(y,z)
 return [list(row) for row in zip(x,y,z,p)]+[[0,0,0,1]]
def inv(a):
 r=[list(v[:3]) for v in list(zip(*a))[:3]]
 return [v+[-sum(v[j]*a[j][3] for j in range(3))] for v in r]+[[0,0,0,1]]
def mul(a,b):return [[sum(x*y for x,y in zip(row,col)) for col in zip(*b)] for row in a]
def transform(i):
 a,b=refs(i)
 return mul(axes(b),inv(axes(a)))
world={915940:[[int(i==j) for j in range(4)] for i in range(4)]}
for n in reversed(range(132,176)):
 rel,shape=refs(n);parent,child=refs(refs(shape)[0]);t=refs(rel)[-1]
 if parent in world:world[child]=mul(world[parent],transform(t))
def write_step(folder,name,body):
 ids=set();todo=[body,915723,915939,916071]
 while todo:
  k=todo.pop()
  if k in ids:continue
  ids.add(k);todo+=refs(k)
 folder.mkdir(exist_ok=True,parents=True)
 text="""ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('OpenSpot mount in millimetres'),'2;1');
FILE_NAME('%s.step','2026-12-15T00:00:00',('OpenSpot'),('OpenSpot'),'OpenSpot','OpenSpot','');
FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 3 1 1 }'));
ENDSEC;
DATA;
#990001=PRODUCT('%s','%s',$,(#916071));
#990002=PRODUCT_DEFINITION_FORMATION('%s',$,#990001);
#990003=PRODUCT_DEFINITION('design','',#990002,#915939);
#990004=PRODUCT_DEFINITION_SHAPE('','',#990003);
#990005=SHAPE_DEFINITION_REPRESENTATION(#990004,#990006);
#990006=ADVANCED_BREP_SHAPE_REPRESENTATION('',(#%d),#915723);
"""%(name,name,name,'r2' if name=='compute-box' else 'r1',body)
 for k in sorted(ids):
  value=D[k] if k!=body else re.sub("'[^']*'","'"+name+"'",D[k],count=1)
  text+=f'#{k}={value};\n'
 (folder/(name+'.step')).write_bytes((text+'ENDSEC;\nEND-ISO-10303-21;\n').encode('latin1'))
parts=[
 ('aux','aux-riser',18,915945),('aux','aux-enclosure',19,915946),('aux','aux-lid-liner',20,915947),('aux','aux-lidar-plate',24,915952),
 ('radio','radio-bullet-mount',25,915955),('swap','swap-receiver',26,915959),('compute','compute-box',27,915961),
 ('beacon','beacon-enclosure',28,915964),('beacon','beacon-lid',29,915965),('swap','swap-beacon-plate',40,915971)]

# IDs are revision-specific. Only the source with the checked SHA is accepted.
initial=len(D)
changes=D.copy()
c=0.1
def add(s):
 i=950000+len(D)-initial;D[i]=s;return i
def point(x,y,z):return add(f"CARTESIAN_POINT('',({x:.12f},{y:.12f},{z:.12f}))")
def oriented(edge,forward):return add(f"ORIENTED_EDGE('',*,*,#{edge},.{('T' if forward else 'F')}.)")
# CNC Kitchen M5 x 9.5, D2 6.5 mm, W minimum 2.6 mm
# https://cnckitchen.com/s/CNCKitchen_Heat-Set-Insert-Dimensions-and-Design-Guidelines.pdf
pilot=6.5
clearance=5.5
if not 0<c<=0.15 or 6-pilot/2-c<2.6-1e-9:raise ValueError("Retain 2.6 mm minimum wall in the 12 mm boss")
if not 5.3<=clearance<=5.8:raise ValueError("Check screw clearance")
def resize(shell,radius,centers=(71.136214341772,45),offset_y=1.036107170886):
 count=0
 for face in refs(shell):
  surf=refs(face)[-1]
  if not D[surf].startswith("CYLINDRICAL_SURFACE") or not D[surf].endswith(',2.5)'): continue
  axis=refs(surf)[0]
  x,y,_=coord(refs(axis)[0])
  if abs(abs(x)-centers[0])>1e-6 or abs(abs(y-offset_y)-centers[1])>1e-6:continue
  count+=1
  border=refs(refs(face)[0])[0]
  edges=set(refs(o)[0] for o in refs(border))
  pts=set()
  for edge in edges:
   va,vb,curve=refs(edge)
   pts.update([refs(va)[0],refs(vb)[0]])
   if D[curve].startswith('LINE'):pts.add(refs(curve)[0])
   else:
    assert D[curve].startswith("CIRCLE") and D[curve].endswith(',2.5)')
    D[curve]=D[curve][:-4]+str(radius)+')'
  D[surf]=D[surf][:-4]+str(radius)+')'
  for pt in pts:
   px,py,pz=coord(pt)
   assert abs(math.hypot(px-x,py-y)-2.5)<1e-6
   D[pt]=f"CARTESIAN_POINT('',({x+(px-x)*radius/2.5:.12f},{y+(py-y)*radius/2.5:.12f},{pz:.12f}))"
 assert count==4
resize(263503,pilot/2)
resize(263504,clearance/2)
resize(263510,clearance/2)

def lead_ins(shell,height,rims):
 faces=[]
 for circle,edge,top,sign in rims:
  v=refs(edge)[0];axis=refs(circle)[0];center=refs(axis)[0]
  x,y,z=coord(center)
  assert abs(z-height)<1e-7 and D[circle].endswith(f',{pilot/2})') and refs(top)==[edge]
  for i in (refs(v)[0],center):
   assert abs(coord(i)[2]-height)<1e-7
   D[i]=D[i].rsplit(',',1)[0]+f',{height-c:.12f}))'
  # Existing circle now terminates the cylindrical portion. Add the outer rim and generator.
  upper=point(x,y,z);rad=pilot/2+c
  ax=add(f"AXIS2_PLACEMENT_3D('',#{upper},#295036,#295037)")
  rim=add(f"CIRCLE('',#{ax},{rad:.12f})")
  vertex=add(f"VERTEX_POINT('',#{point(x+sign*rad,y,z)})")
  outer=add(f"EDGE_CURVE('',#{vertex},#{vertex},#{rim},.T.)")
  D[top]=f"ORIENTED_EDGE('',*,*,#{outer},.F.)"
  vec=add(f"DIRECTION('',({sign}.,0.,1.))")
  direction=add(f"VECTOR('',#{vec},{c*math.sqrt(2):.12f})")
  line=add(f"LINE('',#{refs(v)[0]},#{direction})")
  seam=add(f"EDGE_CURVE('',#{v},#{vertex},#{line},.T.)")
  loop=[oriented(edge,sign==1),oriented(seam,True),oriented(outer,True),oriented(seam,False)]
  wire=add("EDGE_LOOP('',("+','.join('#'+str(i) for i in loop)+"))")
  bound=add(f"FACE_OUTER_BOUND('',#{wire},.T.)")
  cone=add(f"CONICAL_SURFACE('',#{ax},{rad:.12f},0.7853981633974483)")
  faces.append(add(f"ADVANCED_FACE('',(#{bound}),#{cone},.F.)"))
 D[shell]=D[shell][:-2]+',\n'+','.join('#'+str(i) for i in faces)+'))'

lead_ins(263503,153,[(91692,137894,180272,-1),(91698,137921,180273,-1),(91704,137940,180274,1),(91730,138015,180299,1)])

# Only the four blind bores on the compute box rim. Keep all base features intact.
compute_top=103.65
compute_depth=20.0
resize(263513,pilot/2,(72.2638169670205,81.765544087898),0)
for index in range(4):
 # Move the bottom trim vertex, circular edge and its planar cap together.
 edge=142618+index*2
 vertex,_,circle=refs(edge)
 plane=refs(252020+index*2)[-1]
 assert circle==93235+index and D[plane].startswith('PLANE(')
 for pt in (refs(vertex)[0],refs(refs(circle)[0])[0],refs(refs(plane)[0])[0]):
  assert abs(coord(pt)[2]-93.65)<1e-7
  D[pt]=D[pt].rsplit(',',1)[0]+f',{compute_top-compute_depth:.12f}))'
lead_ins(263513,compute_top,[(93231+i,142596+i,189368+i,1) for i in range(4)])

placements={}
for module,name,body,definition in parts:
 write_step(ROOT/'hardware/mounts'/module,name,body)
 placements[name]=[round(v,12) for row in world[definition] for v in row]
placements['aux-compute-box']=placements['aux-lidar-plate']
(ROOT/'hardware/configurations/payload.json').write_text(json.dumps(dict(sourceSHA256=digest,units='mm',placements=placements),indent=2)+'\n')

# This local file contains the user's third-party reference geometry. Never stage it.
assembly=ROOT/'.local/OpenSpot-payload-M5.step'
assembly.parent.mkdir(exist_ok=True)
aliases={definition:label for _,label,_,definition in parts}
aliases[915940]='OpenSpot payload'
for definition,label in aliases.items():
 form=refs(definition)[0]
 prod=refs(form)[0]
 if definition in (915940,915961):
  D[form]=f"PRODUCT_DEFINITION_FORMATION('r2',$,#{prod})"
 D[prod]=f"PRODUCT('{label}','{label}',$,(#916071))"
 D[definition]=f"PRODUCT_DEFINITION('{label}','{label}',#{form},#915939)"
for _,label,body,_ in parts:
 D[body]=re.sub("'[^']*'","'"+label+"'",D[body],count=1)
def update(match):
 key=int(match[1])
 if D[key]==changes[key]:return match[0]
 return f"#{key}={D[key]};".encode("latin1")
result=re.sub(rb'^#(\d+)=(.*?);',update,src,flags=re.M|re.S)
new=b''.join(f'#{i}={D[i]};\n'.encode('latin1') for i in D if i not in changes)
end=result.rindex(b'ENDSEC;')
assembly.write_bytes((result[:end]+new+result[end:]).replace(b'Yubie_Payload-lightning',b'OpenSpot-payload-M5'))
