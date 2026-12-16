# OpenSpot

OpenSpot is a modular payload platform for field robotics research with Boston Dynamics Spot. The University at Buffalo Drones Lab designed it so researchers can change a sensor package while keeping the onboard computer, power distribution and wireless link in place.

**v0.1 public alpha** · [System architecture](docs/system.md) · [Builder guides](docs/README.md) · [Validation results](docs/validation.md)

![Earlier OpenSpot layout showing the removable front sensor plate, Jetson enclosure, GPS antenna and rear radio](media/payloads.png)

*Earlier prototype layout. [Watch the field demonstration](media/real-world-demo.gif) or [compare the current mount set](hardware/README.md). The mount revisions below still need a complete physical rebuild.*

## From robot to operator

Spot’s GXP interface supplies power and network access. A switch connects the Jetson Orin, Ouster OS-0 LiDAR and payload radio. Two Ubiquiti Bullet radios bridge the robot network to an operator station with its own power source and access point.

| Subsystem | What you can explore in v0.1 |
| --- | --- |
| [Mechanical platform](hardware/README.md) | Ten standard mounts, two alternate plates and an [optional second compute box](hardware/mounts/aux/README.md#optional-second-compute-box). The [camera gimbal](hardware/gimbal/README.md) is a separate alpha design. |
| [Compute and sensing](docs/system.md#compute-and-sensing) | Jetson and LiDAR placement, the removable sensor plate and interfaces awaiting fit checks. |
| [Power and networking](docs/networking.md) | Prototype power paths, payload switch and radio bridge. Wiring and performance measurements remain open. |
| [OpenSpot Operator](docs/system.md#openspot-operator) | The experimental Steam Deck interface and Jetson daemon. This repository has no packaged Operator build. |
| [3D workshop](docs/quickstart.md) | Inspect STEP models, check part revisions and export STL or 3MF files locally. |

## Explore the current hardware

The workshop shows the printable parts in their assembly positions. You can inspect them without a robot or a CAD license.

![Current public workshop with the blue compute box under the orange beacon box and a separate green auxiliary stack](media/workshop.jpg)

With Node.js 20 or newer and npm installed, run this from the repository root on macOS or Linux.

```sh
./tools/viewer/launch
```

Open the printed address, select **Compute box** and look for **r2**. Drag **Explode** to see how the beacon box sits above it. The [quick start](docs/quickstart.md) covers Windows, exports and troubleshooting.

## Build and evaluate

Choose one plate for the [quick-swap receiver](hardware/mounts/swap/README.md). Follow the [printing guide](docs/printing.md) before committing to a full box. Digital checks cover all thirteen models. Only the Ø6.5 mm M5 insert coupon has a reported physical fit result for the current insert design.

Review Boston Dynamics’ payload requirements and assess mechanical, electrical and operational risks before fabrication or use. Operator has no certified emergency-stop function.

To help another lab reproduce your results, [report the revision, method and measurements](docs/validation.md#report-a-result). See the [roadmap](docs/roadmap.md) for open tests and [contribution guide](CONTRIBUTING.md) for proposed changes.

## Citation

Until a project paper is available, cite the repository:

```bibtex
@misc{openspot2026,
  author       = {Yash Turkar and Yashom Dighe and Christo Aluckal and Travis Minor},
  title        = {OpenSpot},
  year         = {2026},
  howpublished = {\url{https://github.com/droneslab/OpenSpot}},
  note         = {Public alpha}
}
```

## Licensing and attribution

Licensing is scoped by artifact; see [LICENSES/README.md](LICENSES/README.md). New hardware design releases are provided under CERN-OHL-W-2.0, and original project documentation is provided under CC BY 4.0. Earlier repository revisions were published under GPLv3 and remain available under the terms that applied to them.

OpenSpot is an independent research project of the University at Buffalo Drones Lab. It is not affiliated with, endorsed by, or sponsored by Boston Dynamics. Boston Dynamics and Spot are trademarks of their respective owner. Third-party products, logos, photographs, and trademarks are excluded from OpenSpot's documentation license unless explicitly stated otherwise.
