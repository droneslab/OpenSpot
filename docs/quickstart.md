# From STEP to a print file

[Documentation](README.md) · [System architecture](system.md#3d-workshop) · [Validation](validation.md)

Use a WebGL 2 browser, Node.js 20 or newer and npm. Start from the repository root, where you can see `OpenSpot.command`. A Git checkout gives you the complete part history. If you downloaded an archive, extract it first.

## 1. Launch locally

On macOS or Linux, run `./tools/viewer/launch`. On macOS you can also double-click `OpenSpot.command`. If an archive lost executable permissions, run `sh tools/viewer/launch`.

On Windows, run these commands in PowerShell. The first command installs the dependencies once.

```powershell
npm ci --prefix tools/viewer --ignore-scripts
node tools/viewer/serve.cjs
```

The first installation needs internet access. The viewer runs on your computer. Keep the terminal open and follow the address it prints, normally [127.0.0.1:62547](http://127.0.0.1:62547/). The first STEP conversion takes longer than later launches. Expect **10 mounts · 2 alternates**. The public assembly shows the printed mounts alone.

![The ten mounts in their assembly positions, with the auxiliary box selected](../media/workshop.jpg)

Use **Auxiliary stack** to switch between the LiDAR plate and the [second compute box](../hardware/mounts/aux/README.md#optional-second-compute-box). Switching reloads the assembly and clears print selections. The optional overlay hides the LiDAR proxy in dual-compute mode.

## 2. Check a part

Select **Compute box** in the model or list. Look for **r2** and `compute-box.step`. Click the commit to copy its full ID. Updated shows local time for the last change to the STEP, its catalog entry or its placement. An archive without a history snapshot shows file times instead.

Drag **Explode** to separate the stacks. The offsets illustrate relationships only. Drag the model to orbit, scroll to zoom and right-drag to pan. Double-click a part to isolate it. Choose **Show all** and return the slider to zero to reassemble.

![Exploded stacks with the blue compute box below the orange beacon enclosure](../media/workshop-exploded.jpg)

## 3. Export

- **One part** — Select it and choose **STL** or **3MF** on the right.
- **Several parts** — Tick the boxes in the list and choose **STL set** or **3MF plates**. Each checked part appears once. Multiple beds download as a ZIP. Visibility and print selection are separate.
- **Standard build** — Use the ten rows with quantity one in the [inventory](../hardware/README.md). Leave Utility and ZED 2i unchecked. Either can replace the beacon sensor plate after a fit check.

Open the result in your slicer at 100% in millimetres. Follow the [printing guide](printing.md) before starting a print. Press Ctrl+C in the original terminal to stop the server.

## If something looks wrong

| Symptom | Next check |
| --- | --- |
| The port is occupied | On macOS or Linux, run `OPENSPOT_PORT=62548 ./tools/viewer/launch` and use the printed address. |
| The scene stays empty | Check WebGL 2 support and the terminal for an import error. Finish any STEP edits and reload. |
| The part looks old | Check the filename and commit. Restart the server after tooling changes. Avoid opening an older checkout on another port. |
| No sensor or robot is visible | This is expected. The [optional overlay](../tools/viewer/README.md#optional-private-overlay) requires the matching original assembly. Its OS-1 placeholder cannot verify OS-0 fit. |

The macOS launch and browser workflow were checked on 2026-12-15 with Node.js 24.9.0. Windows and Linux launch instructions remain untested.
