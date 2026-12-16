# OpenSpot system architecture

[Documentation](README.md) · [Network diagram](networking.md) · [Validation record](validation.md)

OpenSpot separates the sensor package a researcher may change between experiments from the compute and communications equipment that can stay on the robot. The diagram shows the prototype network and how the workshop relates to the current hardware designs.

```mermaid
flowchart TB
  subgraph Robot["On Spot"]
    gxp["Spot GXP"] ---|Ethernet| sw["2.5 GbE switch"]
    sw --- jetson["Jetson Orin"]
    sw --- lidar["Ouster OS-0"]
    sw --- radio["Payload Bullet radio"]
    gxp -->|Power| power["Payload power distribution"]
    mounts["Mounts and removable sensor plate"]
  end
  subgraph Station["Operator station"]
    bridge["Station Bullet radio"] --- ap["Router and access point"]
    ap ---|Wi-Fi| deck["Steam Deck"]
  end
  radio ---|Wireless bridge| bridge
  workshop["3D workshop on a local computer"] -.->|Inspect and export mount designs| mounts
```

Solid lines show the reference network and the power input from Spot. The dotted arrow shows a design step. The [power and network diagram](networking.md) adds the PoE injectors and station supply. Neither diagram specifies a wiring harness.

## Mechanical platform

The standard configuration uses ten printed parts. Read the [mount inventory](../hardware/README.md) for revisions and STEP downloads. Each row below describes one physical interface.

| Assembly | Parts in the standard build | First check |
| --- | --- | --- |
| [Auxiliary stack](../hardware/mounts/aux/README.md) | Riser, box, liner and LiDAR plate | Align the liner and plate above the four insert seats. |
| [Compute](../hardware/mounts/compute/README.md) and [beacon](../hardware/mounts/beacon/README.md) | Compute box, beacon box and lid | Check the beacon screw paths and access to vents and cables. |
| [Quick swap](../hardware/mounts/swap/README.md) | Receiver and beacon sensor plate | Check latch travel and cable slack with the chosen plate. |
| [Radio](../hardware/mounts/radio/README.md) | Bullet AC mount | Check clamp retention and antenna clearance. |

The **beacon box** sits above the compute box. The **beacon sensor plate** fits the swap receiver. Replacing that plate with the utility or ZED 2i plate leaves the box in place. Both alternates need physical fit checks. The [gimbal](../hardware/gimbal/README.md) is an independent reference assembly.

## Compute and sensing

The prototype pairs a Jetson Orin with an Ouster OS-0 on the payload network. The [earlier layout](../media/payloads.png) shows the previous sensor stack above the compute enclosure. In the current design the LiDAR plate closes the auxiliary stack. The [legacy crosswalk](../hardware/legacy/README.md) identifies the retired compute and LiDAR parts.

The public workshop shows custom mounts. A matching private assembly can add an OS-1 proxy at the LiDAR location. Check the physical OS-0 mounting pattern, connector access and cable route before claiming compatibility.

## Power and networking

On the robot, the switch gives the Jetson and LiDAR a local data path. Traffic to the operator station also crosses the two radios. The station has independent power. The [network reference](networking.md) describes the prototype connections. A complete bill of materials, wiring schedule, thermal budget and measured link performance are still pending.

## OpenSpot Operator

The experimental Operator design pairs a Steam Deck interface at the station with a daemon on the Jetson. The wireless bridge carries network traffic between those endpoints. The public alpha includes no installation package, tested version matrix or verified recovery procedure. Operator has no certified emergency-stop function. See the [software release criteria](roadmap.md#gate-3--reproducible-software-bring-up).

## 3D workshop

The [workshop](quickstart.md) runs on a separate computer and requires no robot connection. It reads the [part catalog](../hardware/catalog.json) for revisions and print orientations and the [payload configuration](../hardware/configurations/payload.json) for assembly positions. The exploded view illustrates spacing. Use the [fit guide](printing.md) for physical checks and the [validation record](validation.md) for the scope of the digital tests.
