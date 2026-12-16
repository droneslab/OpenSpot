# OpenSpot payload workshop

From the project root run `./tools/viewer/launch` or double-click `OpenSpot.command` on macOS. Use Node.js 20+ with npm and a WebGL 2 browser. The first launch installs the pinned dependencies if missing, then imports the parts. The default viewer address is [127.0.0.1:62547](http://127.0.0.1:62547/). Launching again reuses this checkout’s running server. Keep the first terminal open. Ctrl+C in that terminal stops the server. Use `--no-open` to print the address without opening a tab. Set `OPENSPOT_PORT` to request a particular port.

See the [illustrated quick start](../../docs/quickstart.md) for the public mount set. No external CAD is needed.

## Optional private overlay

Only owners of the matching source assembly can load the reference hardware. The physical build uses an Ouster OS-0. The overlay labels its OS-1 geometry as a proxy. Run this once with the original export.

```sh
./tools/viewer/launch --reference "/path/to/original-payload.step"
```

The first reference import takes longer. It checks the source hash and uses the original assembly for the platform, purchased hardware and one unidentified pin. The ten custom components always come from the part files. The overlay survives restarts under `.local/cache/`. The original assembly is never served. Keep this local cache private. Removing the cached ref-v2 file and restarting restores the mount-only view.

## Inspect and export

The **Auxiliary stack** selector changes the complete assembly. Append `?aux=compute` to the printed workshop URL to open the second compute box directly. The default layout uses the LiDAR plate. Each layout offers ten mounts and two alternate sensor plates.

- Click geometry or a component name. Double-click the model or select Isolate to inspect it. Show all resets the view. Use the eye to hide a part. Selecting either older plate opens it separately.
- Drag to orbit, right-drag to pan and scroll to zoom. Explode uses illustrative offsets. It does not simulate motion or insertion order.
- Download STL or 3MF from the selected part. Check multiple rows to create an STL archive or named 3MF plates. Each selected item occurs once. Multiple beds produce a ZIP. Uncheck alternates for the current build.
- The default bed is 250 × 210 × 220 mm with 4 mm around each object. Increase the margin to allow for brims and supports. Placement tries both XY rotations and does not rescale. STL coordinates are millimetres. The 3MF contains model geometry and placements without slicer presets.
- For new revisions edit the STEP under hardware/mounts, update hardware/catalog.json and check the row-major part-to-world matrices in hardware/configurations/payload.json. The viewer checks for new files and commits every four seconds while visible, on focus and before each download. Restart for server code changes. Files are cached by source, ID, importer version and tessellation settings. The current print rotations are about local X.

## Part history

The commit button copies the full Git ID. Each part shows the latest first-parent commit touching its STEP geometry, catalog entry or assembly placement. Timestamps use the browser’s local time zone. Uncommitted edits display the latest affected file time and the previous commit. Reference hardware shares the commit that pinned the source assembly hash. Its label refers to the OpenSpot source record, not the vendor’s design history.

Use `node tools/viewer/history.cjs` to generate a release snapshot on stdout. For an exported ZIP without Git, include that JSON as `hardware/part-history.json` in the archive only. Without either source of history, the viewer labels file times and unavailable commits explicitly.

## Rebuild and verify

From the checkout root, run the commands below. Python 3 is needed for the assembly generator and independent validation. The viewer itself uses Node.

```sh
python3 tools/cad/inventory.py --check
python3 tools/cad/assembly.py
node tools/viewer/history-test.cjs
node tools/viewer/test.cjs
python3 tools/viewer/verify.py
```

After a catalog change, run `python3 tools/cad/inventory.py` to refresh the CSV and check the hardware index. The combined mounts are written to `.local/OpenSpot-mounts.step`. The tests write individual and grouped downloads to `.local/exports/`. Verification reads the STL records and 3MF XML independently and checks triangle coordinates, orientation, edge counts, volumes and bed placement. With the overlay cached, the test also compares the ten world-space bounds and shared vertices with the original assembly.

For a **fresh baseline only**, run `python3 tools/cad/import_payload.py /path/to/original-payload.step` in a clean copy. It applies the auxiliary and compute box insert changes and regenerates the ten tracked parts and placement file from this exact source revision, overwriting local changes to those files. It also writes the local full assembly with M5 changes under `.local/OpenSpot-payload-M5.step`. Keep native Fusion work separate. The script does not rebuild design history.

Dependencies are occt-import-js 0.0.23, Three.js 0.180.0 and Three’s bundled fflate module. See their installed license files and source notices. No remote service is needed during viewing.
