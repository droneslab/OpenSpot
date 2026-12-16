# OpenSpot mount library

[System architecture](../docs/system.md#mechanical-platform) · [Parts CSV](parts.csv) · [Viewer and downloads](../docs/quickstart.md) · [Print preparation](../docs/printing.md) · [Earlier designs](legacy/README.md)

Print one of each standard part. For dual compute, replace the LiDAR plate and sensor with the second compute box and retain the liner. To change the sensor layout, replace the beacon sensor plate with **one** alternate. Both earlier plates still need a physical fit check on this receiver. The [gimbal](gimbal/README.md) is independent of the mount set.

| STEP file | Revision | Standard quantity | Integration notes | Mating part or check |
| --- | --- | ---: | --- | --- |
| [Auxiliary riser](mounts/aux/aux-riser.step) | r1 | 1 | [aux](mounts/aux/README.md) | Supports auxiliary box |
| [Auxiliary box](mounts/aux/aux-enclosure.step) | r1 | 1 | [aux](mounts/aux/README.md) | Four M5 seats under liner |
| [Lid liner](mounts/aux/aux-lid-liner.step) | r1 | 1 | [aux](mounts/aux/README.md) | Between box and LiDAR plate |
| [LiDAR plate](mounts/aux/aux-lidar-plate.step) | r1 | 1 | [aux](mounts/aux/README.md) | Check OS-0 pattern and cable exit |
| [Bullet AC mount](mounts/radio/radio-bullet-mount.step) | r1 | 1 | [radio](mounts/radio/README.md) | Check antenna and clamp clearance |
| [Swap receiver](mounts/swap/swap-receiver.step) | r1 | 1 | [swap](mounts/swap/README.md) | Accepts one plate |
| [Compute box](mounts/compute/compute-box.step) | r2 | 1 | [compute](mounts/compute/README.md) | Four M5 seats below beacon box |
| [Beacon box](mounts/beacon/beacon-enclosure.step) | r1 | 1 | [beacon](mounts/beacon/README.md) | Check Ø5 mm screw paths |
| [Beacon lid](mounts/beacon/beacon-lid.step) | r1 | 1 | [beacon](mounts/beacon/README.md) | Check hinge pin |
| [Beacon sensor plate](mounts/swap/swap-beacon-plate.step) | r1 | 1 | [swap](mounts/swap/README.md) | Standard receiver plate |
| [Second compute box](mounts/aux/aux-compute-box.step) | r1 | 0 | [aux](mounts/aux/README.md) | Replaces LiDAR plate and sensor |
| [Utility plate](mounts/swap/swap-accessory-plate.step) | r1 | 0 | [swap](mounts/swap/README.md) | Replaces beacon sensor plate |
| [ZED 2i plate](mounts/swap/swap-zed2i-plate.step) | r1 | 0 | [swap](mounts/swap/README.md) | Replaces beacon sensor plate |

## Revision and compatibility

Use the current auxiliary box, liner and plate together. The compute box replaces the earlier compute cover. Its revision is independent of the auxiliary box revision. The optional OS-1 reference geometry cannot establish OS-0 fit. The [legacy archive](legacy/README.md) explains the eight previous files.

The [catalog](catalog.json) defines part IDs, revisions and print orientations. The [configuration](configurations/payload.json) places the standard parts in the assembly. Follow the [rebuild instructions](../tools/viewer/README.md#rebuild-and-verify) for a combined STEP. Keep STL and 3MF exports local. See [license scope](../LICENSES/README.md).
