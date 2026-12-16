# v0.1 validation record

[System architecture](system.md) · [Release criteria](roadmap.md) · [Contributing](../CONTRIBUTING.md)

The public alpha supports a repeatable digital exercise. Another lab can inspect the mount set, generate print files and check the exported geometry. A complete physical rebuild remains open.

## Evidence by subsystem

| Area | Evidence | Limit |
| --- | --- | --- |
| Mounts and workshop | On 2026-12-15 the [public design at abca950](https://github.com/droneslab/OpenSpot/commit/abca950529c8238a49e27f22b4cca7a8f6bd51d9) passed inventory, part history, assembly and export checks on macOS. | Launch instructions for Linux and Windows remain untested. Mesh checks do not measure load capacity. |
| M5 inserts | The original builder reported a successful Ø6.5 mm coupon. Insert SKU and print settings were unrecorded. | Retention in both full boxes and screw clearance through the beacon box remain open. |
| Compute and sensing | The CAD defines component locations. The [prototype demonstration](../media/real-world-demo.gif) predates verification of these revisions. | OS-0 fit, sensor clearances and calibration remain unverified. |
| Power and networking | The [prototype diagram](networking.md) records the topology. | No published power, thermal, range or latency measurements. |
| Operator | The [experimental design](system.md#openspot-operator) describes the endpoints. | Packaged bring-up, protocol compatibility and recovery tests remain open. |

## Repeat the digital checks

Use the repository root with Node.js 20 or newer, npm and Python 3. The recorded macOS run used Node.js 24.9.0 and Python 3.13.1. The first [workshop launch](quickstart.md) installs the pinned dependencies. Record the Git revision and any local edits before testing.

1. Open the workshop. Expect ten mounts and two alternates. Select **Compute box**, confirm **r2**, isolate it and export a 3MF. The public workflow needs no reference assembly.
2. Run the [rebuild and verification commands](../tools/viewer/README.md#rebuild-and-verify). They regenerate the combined STEP and local exports. Save any previous results you want to compare first.
3. Check for successful exits and **13 parts, 12 plates** when including both alternate sensor plates and the optional second compute box with the default 250 × 210 × 220 mm bed and 4 mm margin. The ten-part assembly excludes both alternates.
4. The independent verifier compares STL and 3MF triangles, closed edges, positive volume, receiver bed contact and grouped placement. The optional comparison to original assembly landmarks requires the matching cached baseline. Record whether it ran.

The all-parts test includes mutually exclusive plates. Use the [standard quantities](../hardware/README.md) when preparing a build.

## Report a result

Include the following in a [contribution](../CONTRIBUTING.md). A failed check is useful when another lab can repeat it.

- **Configuration** — date, Git commit, affected part revisions, paired components and local changes.
- **Setup** — tools and versions. For a print include material, insert SKU, nozzle, layer height, orientation and supports. For a network test include both radios, configuration, distance and conditions.
- **Method** — procedure, expected outcome, measurement units and number of trials.
- **Outcome** — observations, failures, uncertainty, untested conditions and links to shareable logs or photographs.

For example, record screw passage through the printed beacon box separately from insert retention in the compute box. Passing either check leaves the other question open.
