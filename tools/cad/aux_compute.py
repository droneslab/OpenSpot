"""Build the optional auxiliary compute enclosure with CadQuery 2.8 (mm)."""
from pathlib import Path
from itertools import product
import cadquery as cq

mounts = Path(__file__).resolve().parents[2] / 'hardware/mounts'
aux = cq.importers.importStep(str(mounts / 'aux/aux-enclosure.step')).val()
liner = cq.importers.importStep(str(mounts / 'aux/aux-lid-liner.step')).val()
# Copy the complete asymmetric perimeter, including both corner radii.
base = min(aux.Faces(), key=lambda f: f.Center().z)
outline = base.outerWire()
seat, floor, height, wall = 154.5, 3.5, 80.15, 2.45
pitch_x, pitch_y = 142.272428684, 90
center_y = 1.036107171  # insert pattern is offset from the case center
clearance = 5.5
axes = [(sx*pitch_x/2, center_y+sy*pitch_y/2) for sx,sy in product((-1,1),repeat=2)]
outer = outline.translate((0,0,seat-base.Center().z))
inner, = outer.offset2D(-wall)
body = cq.Solid.extrudeLinear(outer, [], (0,0,height)).cut(
    cq.Solid.extrudeLinear(inner, [], (0,0,height)).translate((0,0,floor)))
# The primary compute placement reverses local X and Y in the payload.
# Match its five sloped louvers per side and two end cable windows.
mid = outline.BoundingBox().center.y
for side in (-1,1):
    for row in range(5):
        z = seat + floor + 8 + row*12.0208
        # Shear the slot profile up toward the inside using a diagonal sweep.
        profile = cq.Workplane('YZ',origin=(side*76,mid,z)).slot2D(120,4.243).val()
        body = body.cut(cq.Solid.extrudeLinear(profile, [], (side*5,0,-5)))
for y,x,width,rise in [(-94,32.884,35,1.399),(89,20.386,50,2.799)]:
    window = (cq.Workplane('XY').box(width,10,25).edges('|Y').fillet(2)
              .translate((x,y,seat+floor+rise+12.5)).val())
    body = body.cut(window)
for x,y in axes:
    body = body.cut(cq.Solid.makeCylinder(clearance/2, floor+2,(x,y,seat-1)))
body = body.clean()
assert body.isValid() and len(body.Solids()) == 1
assert body.intersect(liner).Volume() < 1e-5
for x,y in axes:
    # Confirm a clear M5 passage, flat bearing ring and driver access.
    def probe(r,z,h):
        return cq.Solid.makeCylinder(r,h,(x,y,z))
    assert liner.intersect(probe(2.74,153,1.5)).Volume() < 1e-5
    assert body.intersect(probe(2.74,seat,floor)).Volume() < 1e-5
    assert body.intersect(probe(6,seat+floor,85)).Volume() < 1e-5
    assert probe(6,seat,floor).cut(probe(2.76,seat,floor)).cut(body).Volume() < 1e-5
print(body.Volume(),body.BoundingBox().zlen)
target = mounts / 'aux/aux-compute-box.step'
cq.exporters.export(body.Solids()[0], str(target))
lines = target.read_text().splitlines()
target.write_text(''.join(line.rstrip() + '\n' for line in lines))
