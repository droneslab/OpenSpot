"""Build the optional auxiliary compute enclosure with CadQuery 2.8 (mm)."""
from pathlib import Path
from itertools import product
import cadquery as cq

mounts = Path(__file__).resolve().parents[2] / 'hardware/mounts'
source = cq.importers.importStep(str(mounts / 'compute/compute-box.step')).val()
liner = cq.importers.importStep(str(mounts / 'aux/aux-lid-liner.step')).val()
# Work in the auxiliary design frame. Rotate the vented walls away from
# the screw axes and retain the r2 upper insert seats and interior floor.
center_y = 1.036107171
pitch_x, pitch_y = 142.272428684, 90
clearance = 5.5
floor = 3.5
seat = 154.5
axes = [(sx*pitch_x/2, center_y+sy*pitch_y/2) for sx,sy in product((-1,1),repeat=2)]
body = source.rotate((0,0,0),(0,0,1),90).translate((0,center_y,seat+floor-27))

def slab(x,y,z,h,r):
    return (cq.Workplane('XY',origin=(0,center_y,z)).rect(x,y).extrude(h)
            .edges('|Z').fillet(r).val())

# Remove the four original rail feet below their shoulders. Extend the
# floor across the liner with a flat underside for printing and clamping.
trim = slab(220,210,seat-1, floor+19,12).cut(slab(172,153,seat-2,30,11))
body = body.cut(trim).fuse(slab(173,190,seat,floor-2+.1,13)).clean()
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
