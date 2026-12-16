"""Combine the ten single-body OpenSpot STEP files into a placed AP214 assembly."""
from pathlib import Path
import re,json,sys
root=Path(__file__).resolve().parents[2]
out=root/'.local'/'OpenSpot-mounts.step'
config=json.loads((root/'hardware/configurations/payload.json').read_text())
parts=json.loads((root/'hardware/catalog.json').read_text())
rows=[]
def add(value):
 rows.append(value)
 return len(rows)
def axis(m):
 def coords(k):return '('+','.join('%.14f'%v for v in k)+')'
 p=add("CARTESIAN_POINT('',%s)"%coords(m[3:12:4]))
 z=add("DIRECTION('',%s)"%coords(m[2:12:4]))
 x=add("DIRECTION('',%s)"%coords(m[:12:4]))
 return add("AXIS2_PLACEMENT_3D('',#%d,#%d,#%d)"%(p,z,x))
def product(name,revision):
 p=add("PRODUCT('%s','%s',$,(#%d))"%(name,name,ctx))
 f=add("PRODUCT_DEFINITION_FORMATION('%s',$,#%d)"%(revision,p))
 pd=add("PRODUCT_DEFINITION('design','',#%d,#%d)"%(f,pdc))
 s=add("PRODUCT_DEFINITION_SHAPE('','',#%d)"%pd)
 return pd,s
app=add("APPLICATION_CONTEXT('automotive design')")
ctx=add("PRODUCT_CONTEXT('part definition',#%d,'mechanical')"%app)
pdc=add("PRODUCT_DEFINITION_CONTEXT('part definition',#%d,'design')"%app)
assembly,ps=product('OpenSpot mounts','r2')
origin=axis([1,0,0,0,0,1,0,0,0,0,1,0])
locations={key:axis(m) for key,m in config['placements'].items() if key != 'aux-compute-box'}
units=add("(LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.))")
angle=add("(NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.))")
solid=add("(NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT())")
unc=add("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-6),#%d,'distance_accuracy_value','')"%units)
context=add("(GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((#%d)) GLOBAL_UNIT_ASSIGNED_CONTEXT((#%d,#%d,#%d)) REPRESENTATION_CONTEXT('','3D'))"%(unc,units,angle,solid))
rep=add("SHAPE_REPRESENTATION('',(%s),#%d)"%(','.join('#%d'%i for i in [origin,*locations.values()]),context))
add("SHAPE_DEFINITION_REPRESENTATION(#%d,#%d)"%(ps,rep))
for part in parts:
 if part['alternate']:continue
 name=part['id']
 d={int(i):s for i,s in re.findall(r'^#(\d+)=(.*?);',(root/'hardware'/part['file']).read_text(),re.M|re.S)}
 [body]=[i for i,s in d.items() if s.startswith('MANIFOLD_SOLID_BREP(')]
 remap={}
 def copy(i):
  if i not in remap:
   remap[i]=add('')
   rows[remap[i]-1]=re.sub(r'#(\d+)',lambda m:'#%d'%copy(int(m[1])),d[i])
  return remap[i]
 geom=copy(body)
 pd,shape=product(name,part['revision'])
 zero=axis([1,0,0,0,0,1,0,0,0,0,1,0])
 partrep=add("ADVANCED_BREP_SHAPE_REPRESENTATION('',(#%d,#%d),#%d)"%(zero,geom,context))
 add("SHAPE_DEFINITION_REPRESENTATION(#%d,#%d)"%(shape,partrep))
 occ=add("NEXT_ASSEMBLY_USAGE_OCCURRENCE('%s','%s','',#%d,#%d,$)"%(name,name,assembly,pd))
 relation=add("PRODUCT_DEFINITION_SHAPE('','',#%d)"%occ)
 transform=add("ITEM_DEFINED_TRANSFORMATION('','',#%d,#%d)"%(zero,locations[name]))
 rr=add("(REPRESENTATION_RELATIONSHIP('','',#%d,#%d) REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#%d) SHAPE_REPRESENTATION_RELATIONSHIP())"%(partrep,rep,transform))
 add("CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#%d,#%d)"%(rr,relation))
out.parent.mkdir(exist_ok=True)
with out.open('w') as f:
 f.write("""ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('OpenSpot mounts'),'2;1');
FILE_NAME('OpenSpot-mounts.step','2026-12-15T00:00:00',('OpenSpot'),('OpenSpot'),'OpenSpot','OpenSpot','');
FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 3 1 1 }'));
ENDSEC;
DATA;
""")
 for i,line in enumerate(rows,1):f.write(f'#{i}={line};\n')
 f.write('ENDSEC;\nEND-ISO-10303-21;\n')
print(out)
