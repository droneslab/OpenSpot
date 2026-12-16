# Prior STEP sources

These eight files preserve the earlier paths under legacy/. They are excluded from the active assembly and batch downloads.

| Prior file | Current use |
| --- | --- |
| [Aux v6](aux_mount/power-network-aux-box-v6.step) | Riser and box envelope match. Use the new M5 box, liner and LiDAR plate instead of the earlier lid. |
| [Compute v5](compute_lidar/compute-lidar-mount-v5.step) | The compute box keeps the earlier envelope with revised top insert bores. The prior IMU plate, base and LiDAR hat belong to the older layout. |
| [Hot swap](hot_swap/hot-swap-mount.step) | Previous riser and base together span about 53 mm vertically. The current receiver occupies that span as one solid. Do not add the old riser. |
| [Utility plate](hot_swap/head-plate-swap-acc-plate-v2.step) | Retained as the utility alternate. |
| [ZED 2i](hot_swap/head-plate-swap-acc-zed2i-v3.step) | Retained as the ZED 2i alternate. |
| [Radio base](radio_mount/radio-base-plate-v4.step) | Historical split base. The latest STEP has no separate back-plate solid. |
| [Bullet mount](radio_mount/radio-bullet-ac-mount-v5.step) | Earlier short bracket. Current radio geometry spans about 124 mm in local Z. |
| [Experimental combination](radio_mount/temp.step) | Sampled mesh volume matches the current radio mount. Keep as historical evidence only. |

Matching envelopes alone do not establish compatibility. Check the physical receiver fit before using either older alternate.
