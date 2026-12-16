# Auxiliary stack

Fit the riser below the enclosure. Seat the liner on the rim before adding the LiDAR plate. Keep the six floor holes separate from the four M5 lid joints. See the [joint note](../../../docs/printing.md#auxiliary-stack).

| Part | Quantity | Orientation and check |
| --- | --- | --- |
| [Auxiliary riser](aux-riser.step) | 1 | Deck face down, feet upward. Check foot holes and rail access. |
| [Auxiliary box](aux-enclosure.step) | 1 | Base down. Four Ø6.5 × 20 mm M5 pilots, 0.1 mm entry bevel. Inspect internal overhangs. |
| [Lid liner](aux-lid-liner.step) | 1 | Flat face down, locating lip up. Check four Ø5.5 mm screw paths. |
| [LiDAR plate](aux-lidar-plate.step) | 1 | Flat underside down. Check OS-0 mounting pattern and connector access before fastening. |

See [printing and fit checks](../../../docs/printing.md) and [download instructions](../../../tools/viewer/README.md). Supports, screw lengths and final fit require physical review.

## Optional second compute box

Choose **Auxiliary stack → Second compute box** in the workshop. This replaces the LiDAR and its plate while keeping the riser, enclosure, liner and original compute stack. Switch back to **LiDAR plate** for the standard layout.

The [second box](aux-compute-box.step) uses the vented compute r2 shell turned 90° for driver access. Its integrated floor replaces the original rail feet and the separate LiDAR plate. Print base down and inspect supports beneath the projecting corners. The upper insert seats remain available. The box is open at the top.

Install the four M5 screws from inside the empty box. The Ø5.5 mm through-holes are on a 142.2724 × 90 mm pattern. The 3.5 mm floor plus 1.5 mm liner preserve the original 5 mm clamping thickness. Verify screw engagement and head clearance before fitting electronics. The CAD checks allow a Ø12 mm tool path. Printed fit, internal equipment mounting, cooling and load capacity remain untested.

To regenerate the STEP, run [aux_compute.py](../../../tools/cad/aux_compute.py) with CadQuery 2.8. The standard combined STEP still uses the LiDAR plate.
