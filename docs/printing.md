# Printing and fit checks

[Documentation](README.md) · [System architecture](system.md#mechanical-platform) · [Validation](validation.md)

Use the [workshop](quickstart.md) to export parts in print orientation. STEP files use the part’s design coordinates. The viewer applies the print rotation separately. STL coordinates are millimetres. A 3MF contains geometry and placements. Select your own machine, filament and support profile.

## Check the bed

The default envelope is **250 × 210 × 220 mm** with 4 mm on each edge. The auxiliary riser measures 180 × 205 × 70 mm. Put its 205 mm side along X to keep the margin. The viewer tries both XY orientations without scaling. Check the sliced footprint again with brims, supports and bed exclusions enabled.

| Module | Bed contact | Inspect in layer preview |
| --- | --- | --- |
| [Auxiliary](../hardware/mounts/aux/README.md) | Riser deck down, feet up. Box base down. Liner lip up. Plate underside down. | Boss undersides, bridges, vertical bores and liner lip |
| [Compute](../hardware/mounts/compute/README.md) | Box base down | Vents, top bosses and cable openings |
| [Beacon](../hardware/mounts/beacon/README.md) | Enclosure base down, lid underside down | Hinge, converter clearance and screw paths |
| [Radio](../hardware/mounts/radio/README.md) | Upright on foot | Foot adhesion and clamp bridges |
| [Quick swap](../hardware/mounts/swap/README.md) | Receiver broad face down with feet up. Plate mating face down. | Channel support, wings, brackets and latch travel |

PLA, PETG and ABS are candidate materials. Repeat the coupon when changing material, insert supplier or slicer compensation. No material has a published load or temperature rating for these parts.

## Test the M5 fit first

Both boxes have **four top seats each**. Each seat is Ø6.5 mm and 20 mm deep overall, with a 0.1 mm × 45° bevel opening to Ø6.7 mm. The 20 mm dimension describes the blind bore. The design reference was an M5 × 9.5 mm insert. Check the supplier’s dimensions for your actual insert.

1. Print an upright sample with the same seat and process as the box. For a small comparison, use a Ø12 × 23 mm cylinder with the blind bore centered, leaving a 3 mm floor. Compare Ø6.4 and Ø6.6 mm samples if needed.
2. Follow the insert supplier’s installation guidance. Let the sample cool. Inspect for cracks, bulging, tilt or a raised rim. Check that a screw starts straight and the insert stays seated.
3. Record the insert SKU, material, printer, nozzle, layer height, walls, compensation and result. One Ø6.5 mm sample worked for the original builder. The exact SKU and print profile were unrecorded. Full-box retention remains untested.

## Auxiliary stack

Fit the riser under the box. Keep the six floor holes separate from the four top joints. Seat the liner on the rim and place the LiDAR plate above it. At each joint, the screw passes through **1.5 mm of liner and 3.5 mm of plate** in aligned Ø5.5 mm holes. Allow for the 5 mm stack and any washers when checking thread engagement. Confirm the screw clamps the stack before bottoming out.

Dry-fit the **Ouster OS-0** to the plate. Check hole spacing, connector access, cable bends and tool clearance. The original assembly’s OS-1 proxy gives only an approximate location.

## Compute and beacon stack

The compute box r2 takes the same inserts. The beacon box above it retains **Ø5 mm through-holes**. Try the actual screws through the printed beacon box first. If they bind, stop and check hole size and alignment before tightening. Check that the converter, cables and hinge clear the lid.

## What was verified

On 2026-12-15, the macOS export checks with Node.js 24.9.0 and Python 3.13.1 covered all 12 models, including both alternates. The combined test produced 11 bed layouts at the default size. The [verification tools](../tools/viewer/README.md#rebuild-and-verify) check mesh edges, volume, coordinates, orientation and bed placement. They cannot establish strength, hardware clearance or retention. Record physical checks separately against the part revision and commit. See the [remaining release criteria](roadmap.md).
