"""Independent round trip check for the files from npm test."""
from pathlib import Path
import struct,zipfile,collections,xml.etree.ElementTree as ET,io,math
out=Path(__file__).resolve().parents[2]/'.local/exports'
def read3mf(data):
 with zipfile.ZipFile(io.BytesIO(data)) as z:
  assert z.testzip() is None
  model=ET.fromstring(z.read('3D/3dmodel.model'))
  assert model.get('unit')=='millimeter'
  objects={};boxes=[]
  for obj in model.findall('.//{*}object'):
   vertices=[tuple(float(v.get(i)) for i in 'xyz') for v in obj.findall('.//{*}vertex')]
   faces=[tuple(vertices[int(f.get(i))] for i in ('v1','v2','v3')) for f in obj.findall('.//{*}triangle')]
   objects[obj.get('id')]=obj.get('name'),vertices,faces
  for item in model.findall('.//{*}item'):
   name,verts,faces=objects[item.get('objectid')]
   mat=list(map(float,item.get('transform').split()))
   x,y,z=zip(*(tuple(sum(m*n for m,n in zip((*p,1),mat[k::3])) for k in range(3)) for p in verts))
   assert min(z)==0 and max(z)<=220 and min(x)>=3.999 and min(y)>=3.999 and max(x)<=246.001 and max(y)<=206.001
   b=(min(x),min(y),max(x),max(y))
   for a in boxes:assert a[2]<=b[0] or b[2]<=a[0] or a[3]<=b[1] or b[3]<=a[1]
   boxes.append(b)
   yield name,faces
def check(name,faces,*,grouped=False):
 raw=(out/(name+'.stl')).read_bytes()
 assert len(raw)==84+50*len(faces) and struct.unpack_from('<I',raw,80)[0]==len(faces)
 edges=collections.Counter();volume=0;bed_area=0
 for t,face in zip(struct.iter_unpack('<12fH',raw[84:]),faces):
  a,b,c=t[3:6],t[6:9],t[9:12]
  assert (a,b,c)==face and abs(math.hypot(*t[:3])-1)<1e-5
  if max(a[2],b[2],c[2])<=0.001:
   bed_area+=abs((a[0]-c[0])*(b[1]-c[1])-(a[1]-c[1])*(b[0]-c[0]))/2
  if grouped:continue
  edges.update([(a,b),(b,c),(c,a)])
  volume+=sum(a[i]*(b[(i+1)%3]*c[(i+2)%3]-b[(i+2)%3]*c[(i+1)%3]) for i in range(3))/6
 if grouped:return
 # The receiver must rest on the broad face, not the rounded feet.
 if name.startswith('openspot-swap-receiver-'):
  assert bed_area>4000, (name,'receiver bed contact in mm²',bed_area)
  print('Receiver projected bed contact (mm²)',round(bed_area,1))
 assert volume>0
 assert all(count==1 and edges[v,u]==1 for (u,v),count in edges.items()), name
 print(name,len(faces),round(volume,2))
names=set()
for file in sorted(out.glob('*.3mf')):
 [(name,faces)]=read3mf(file.read_bytes())
 assert file.stem==name
 check(name,faces);names.add(name)
with zipfile.ZipFile(out/'openspot-plates.zip') as z:
 grouped=[]
 for p in z.namelist():
  for name,faces in read3mf(z.read(p)):
   check(name,faces,grouped=True)
   grouped.append(name)
 assert len(grouped)==len(names)==12 and set(grouped)==names
with zipfile.ZipFile(out/'openspot-stls.zip') as z:
 assert len(z.namelist())==12
 for n in names:assert z.read(n+'.stl')==(out/(n+'.stl')).read_bytes()
