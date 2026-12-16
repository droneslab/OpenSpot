# OpenSpot documentation

[OpenSpot](../README.md) · [System architecture](system.md) · [Validation](validation.md) · [Roadmap](roadmap.md)

Start with the [system diagram](system.md) to trace the path from a sensor on Spot to the operator station. These guides describe the v0.1 public alpha. Use the guides from the same Git revision as your hardware files.

## Choose a task

| Goal | Start here | Expected result |
| --- | --- | --- |
| Understand the prototype | [System architecture](system.md) → [Network and power diagram](networking.md) | Identify the onboard devices, radio link and operator equipment. |
| Choose a sensor layout | [Mount library](../hardware/README.md) → [Swap interface](../hardware/mounts/swap/README.md) | Choose the standard plate or one alternate and identify its mating receiver. |
| Inspect the design | [Workshop quick start](quickstart.md) → [Parts CSV](../hardware/parts.csv) | Match the selected part to its file and revision, then export it. |
| Prepare a physical test | [Printing and fit](printing.md) → [Module checks](system.md#mechanical-platform) | Choose an orientation and identify which interfaces to measure before assembly. |
| Evaluate the software | [Operator scope](system.md#openspot-operator) → [Software milestones](roadmap.md#gate-3--reproducible-software-bring-up) | Distinguish the proposed field workflow from the available desktop tools. |
| Reproduce or extend a result | [Validation record](validation.md) → [Contributing](../CONTRIBUTING.md) | Run the digital checks or submit a revision-specific test report. |

## Working from older designs

Use the [legacy crosswalk](../hardware/legacy/README.md) to identify replacements for older assemblies. For example, the current receiver combines features previously split across a riser and base. The [gimbal](../hardware/gimbal/README.md) has its own reference assembly and does not enter the standard parts count.
