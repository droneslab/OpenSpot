# Release status and roadmap

The [v0.1 validation record](validation.md) describes what another lab can check today. The versions below are proposed milestones. Each gate lists the evidence needed to reach it.

| Target | Outcome |
| --- | --- |
| v0.1 · Documented public alpha | Explore the [platform](system.md) and repeat the digital mount checks. |
| v0.2 · Reproducible hardware | Rebuild a physical payload using published files and procedures. |
| v0.3 · Integrated software | Bring up Operator and verify communication with the Jetson. |
| v1.0 · Measured field validation | Reproduce field experiments using versioned hardware, software and data. |

## Release gates

### Gate 1 — documented alpha

- Inventory every released artifact and mark its maturity.
- Publish project scope, limitations, contribution rules, and scoped licenses.
- Document the reference configuration and distinguish earlier prototype media from current CAD.
- Confirm redistribution rights for media and clarify the license for the viewer and CAD scripts. The [license scope](../LICENSES/README.md) does not explicitly cover these tools.
- Record the release commit, tested environment, checksums and [verification results](validation.md). Check that the public archive opens without private assets and includes its part history snapshot.

### Gate 2 — reproducible hardware

- Verify OS-0 fit, insert retention in both boxes, beacon screw clearance and receiver engagement with each plate.
- Record slicer profiles and support choices for each tested material.
- Release native CAD, drawings, BOM, schematics and harness documentation. Publish a photographed, step-by-step assembly guide with fastener lengths and inspection points.
- Record mass, center of mass, power, thermal, and hot-swap repeatability measurements.
- Complete one clean rebuild from released documentation.

### Gate 3 — reproducible software bring-up

- Pin a supported operating-system, ROS 2, Spot SDK, Godot, and Jetson software matrix.
- Provide one-command daemon setup and a versioned Steam Deck build.
- Validate message-protocol compatibility, disconnected/demo operation, diagnostics, logging, and failure-state presentation.
- Resolve and test safe lease handoff before describing Operator as field-ready.

### Gate 4 — measured field validation

- Publish network and end-to-end control measurements with repeatable procedures.
- Run mapping, data-collection, and supervised autonomy scenarios in representative environments.
- Release logs, negative results, recovery procedures, and an independent reproduction report.

No dates are attached to these gates until maintainers have assigned owners and resources. Issues and pull requests should reference the gate they advance.
