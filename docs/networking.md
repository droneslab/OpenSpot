# Networking reference architecture

[System architecture](system.md) · [Validation record](validation.md)

The prototype links the payload network to the operator station through a pair of radios. Addresses and device labels below describe an example configuration. The diagram shows the network and power paths, with blue for data, red for power and dotted red for passive PoE.

## System layout

![Spot GXP, Jetson and OS-0 connected through a switch and radio bridge to a separately powered operator station](../media/Spot-Setup.png)

| Endpoint | Connection | Example address |
| --- | --- | --- |
| Spot | GXP supplies network access and power | GXP `192.168.50.3`, SpotSpot `192.168.80.3`, management `10.0.0.3` |
| Jetson Orin | Wired to the 2.5 GbE payload switch | `192.168.50.5` |
| Ouster OS-0 | Wired to the same switch | Example subnet 192.168.50.x |
| Ubiquiti Bullet pair | Passive PoE injectors on both sides of the wireless bridge | See diagram |
| Station router and access point | External power station and local Wi-Fi | `192.168.50.1`, example SSID `spotfi-5` |
| Steam Deck | Station Wi-Fi for [OpenSpot Operator](system.md#openspot-operator) | Example subnet 192.168.50.x |

## Safety and deployment notes

- The diagram contains example addresses. Confirm the actual Spot, payload, and management subnets before connecting equipment.
- The prototype uses passive PoE for the illustrated Ubiquiti radios. Passive PoE is not interchangeable with standards-based 802.3af/at/bt; verify voltage, polarity, connector, and device requirements before energizing a link.
- Add configuration backups, channel/country settings, security configuration, weather protection, strain relief, and a documented recovery path before treating this as a field deployment recipe.
- A wireless bridge is not a safety channel. Motion must transition to a safe state when commands or heartbeats are lost.

## Validation still required

The public-alpha release does not yet provide repeatable measurements for range, throughput, latency, jitter, packet loss, recovery time, interference, or power consumption. These are tracked in the [release roadmap](roadmap.md).
