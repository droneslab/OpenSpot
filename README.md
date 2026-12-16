# OpenSpot

OpenSpot is a modular research payload for Boston Dynamics Spot. It pairs onboard compute and sensing with a field wireless bridge and a removable sensor plate. This **public alpha** includes the mount designs and a local 3D workshop for inspecting and printing them.

[Start the workshop](docs/quickstart.md) · [Browse STEP files](hardware/README.md) · [Print and check fit](docs/printing.md) · [Explore the network](docs/networking.md)

![OpenSpot workshop showing the assembled mounts with the auxiliary box selected](media/workshop.jpg)

## Inspect the payload

Install Node.js 20 or newer with npm. From a terminal on macOS or Linux, run the following commands.

```sh
git clone https://github.com/droneslab/OpenSpot.git
cd OpenSpot
./tools/viewer/launch
```

The first launch downloads dependencies and converts the STEP files locally. Select a part to see its revision, commit and update time. Drag **Explode** to separate the stacks, then download STL or 3MF. See the [quick start](docs/quickstart.md) for Windows, batch exports and troubleshooting.

## Choose what to print

The [parts list](hardware/parts.csv) covers ten mounts for the standard build and two alternative sensor plates. Print one plate per receiver. The [hardware index](hardware/README.md) links each STEP file and explains which parts mate. The gimbal is a separate design under `hardware/gimbal/`.

Both the auxiliary box and compute box r2 have four Ø6.5 mm top seats for M5 heat-set inserts. **Try a coupon first.** Only the coupon has a reported fit result. The [printing guide](docs/printing.md) covers the two different screw paths and the checks to make before committing to a full box.

## Reference system

![OpenSpot prototype with its payload modules](media/payloads.png)

The team uses an NVIDIA Jetson Orin and an **Ouster OS-0** LiDAR. The optional local assembly overlay shows an OS-1 placeholder. Check the physical OS-0 against the plate and cable route before fastening.

Spot’s GXP interface connects the payload to a 2.5 GbE switch. Two Ubiquiti Bullet radios bridge the network to an operator-side access point with portable power. See the [network diagram](docs/networking.md) for the example addresses and power paths. The Steam Deck interface and Jetson daemon remain experimental.

[Watch the prototype demonstration](media/real-world-demo.gif) · [Read the documentation](docs/README.md) · [Review release criteria](docs/roadmap.md)

## Build status and contributions

Prototype demonstrations predate validation of these mount revisions. Native CAD history, drawings, complete BOM, wiring, power and thermal measurements, network benchmarks and an independent rebuild are still pending. Review Boston Dynamics’ payload requirements and assess the mechanical, electrical and operational risks before fabrication or use. Operator has no certified emergency-stop function.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes. Include the part revision, commit, materials and measured results in a fit report.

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
