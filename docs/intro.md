---
id: intro
title: homeCore
sidebar_label: What is homeCore
sidebar_position: 1
slug: /
---

import Gallery from '@site/src/components/Gallery';

import Shot from '@site/src/components/Shot';

# homeCore

homeCore is home automation that runs on your own hardware. Core is written in Rust. It needs no cloud account, no subscription, and no internet connection to run the house.

A normal install is [one compose file](./getting-started/docker.md) that runs core, which holds the devices, rules and the API, beside the web app, which is what the household and the admins use. Plugins connect core to your hardware, and you install them from the app's Catalog. Devices that already speak MQTT, such as Tasmota, Shelly and Zigbee2MQTT, need no plugin.

<Shot
  src="/img/screens/console-home.webp"
  width={2720}
  height={1720}
  alt="homeCore's web app: the whole house on one screen, with the weather, scenes, and a tile for each room lit by its lights."
  caption="The web app's Home. Every picture in these docs is the app itself."
/>

## What it looks like

<Gallery
  tiles={[
    {src: '/img/screens/room-living.webp', alt: 'A room with light faders, scenes, switches and a keypad', title: 'A room', text: 'Faders, scenes, switches and keypads on one page.', to: '/docs/web-ui/rooms'},
    {src: '/img/screens/everywhere-climate.webp', alt: 'Thermostat dials and temperature readings across the house', title: 'Climate, everywhere', text: 'Every thermostat, fan and reading in the house.', to: '/docs/web-ui/everywhere'},
    {src: '/img/screens/rule-view.webp', alt: 'An automation written as When, Only if and Do', title: 'An automation', text: 'Written out in words, with why it last ran.', to: '/docs/rules/overview'},
    {src: '/img/screens/plugin-zwave.webp', alt: 'A map of Z-Wave devices and their routes', title: 'Z-Wave', text: 'A live map of the mesh and its routes.', to: '/docs/plugins/zwave'},
    {src: '/img/screens/plugin-yolink.webp', alt: 'YoLink doors, locks, leak sensors and temperatures', title: 'YoLink', text: 'Doors, leaks and temperatures at a glance.', to: '/docs/plugins/yolink'},
    {src: '/img/screens/plugin-wled.webp', alt: 'WLED strips drawn in their colors', title: 'WLED', text: 'Each strip drawn in the colors it shows now.', to: '/docs/plugins/wled'},
  ]}
/>

## How it fits together

```
Physical devices (Zigbee, Z-Wave, Matter, Wi-Fi, hubs, cloud APIs)
    ↕
Plugins (separate processes)              Devices that speak MQTT
  ├── Rust plugins core runs itself:      (Tasmota, Shelly, Zigbee2MQTT),
  │   hc-hue, hc-lutron, hc-caseta,       read through ecosystem profiles
  │   hc-yolink, hc-zwave, hc-sonos,                 │
  │   hc-wled, hc-roku, hc-isy,                      │
  │   hc-ecowitt, hc-reolink, hc-mysa,               │
  │   hc-nuheat, hc-thermostat, hc-weather,          │
  │   hc-espresense                                  │
  ├── Plugins in a plugin runtime: Python            │
  │   (the Assistant, ESPHome) and Node.js           │
  │   (Matter, Zigbee)                               │
  └── Your own (Rust, Python, Node or .NET SDK)      │
    ↕ MQTT                                           ↕ MQTT
Embedded MQTT broker (rumqttd, inside core)
    ↕
homeCore core
  ├── State bridge: MQTT messages become typed device events
  ├── Rule engine: triggers, conditions, actions
  ├── Scheduler: times, cron, sunrise and sunset, calendars
  ├── Modes: day, night and your own on/off modes
  ├── Helpers: timers, switches, counters and other virtual devices
  ├── Rotations: presets and playlists a rule plays one at a time
  ├── Plugin supervisor: install, start, watch, configure
  └── REST and WebSocket API
    ↕ /api/v1
Web app (hc-web-svelte), hc-tui, the Assistant, your scripts
```

## How it works

- Every device talks over MQTT. Plugins publish device state, and core sends commands back the same way. Core has its own broker built in, so a basic install needs nothing else.
- Devices that speak MQTT themselves connect to that broker directly. An ecosystem profile turns their topics into homeCore devices. See [Devices that speak MQTT](./devices/mqtt-devices.md).
- Rules are RON files in a folder. Core reloads them when they change, and the API and the app can create, edit and delete them without a restart.
- Everything goes through the API. The [web app](./web-ui/overview.md) is one client of it, with its own repository and container. [hc-tui](./tools/hc-tui.md) and [hc-mcp](./tools/hc-mcp.md) use the same API, and so can your own scripts.
- Sunrise and sunset come from the latitude and longitude in your config, so time rules work offline.
- Rule conditions only read state, so a dry run or test of a rule is safe.
- Each plugin can have its own broker login in `[[broker.clients]]`. The embedded broker checks logins when a client connects, but it does not enforce the per-topic `allow_pub` and `allow_sub` lists. If you need that, run Mosquitto instead; the [broker guide](./administration/broker.md#external-mosquitto-deployment) explains how.

## License

All homeCore repositories are dual licensed under MIT and Apache-2.0. You may use either one.

## Where to go next

| I want to… | Go to |
|---|---|
| Install homeCore (the usual way) | [Docker](./getting-started/docker.md) |
| See the other ways to install | [Installation](./getting-started/installation.md) |
| Try the API in a few minutes | [Quick Start](./getting-started/quickstart.md) |
| Learn the app | [Web UI overview](./web-ui/overview.md) |
| Understand the config file | [Configuration](./getting-started/configuration.md) |
| Write my first automation | [Rules overview](./rules/overview.md) |
| Connect a kind of device | [Plugins](./plugins/overview.md) |
| Add Tasmota, Shelly or Zigbee2MQTT devices | [Devices that speak MQTT](./devices/mqtt-devices.md) |
| Have presets or playlists change on their own | [Rotations](./rules/rotations.md) |
| See what changed in each release | [Release notes](./release-notes.md) |
| Move homeCore to a new machine | [Migration](./getting-started/migration.md) |
| Build a plugin | [Plugin development](./plugins/developing-plugins.md) |
| Work on core itself | [Dev workflow](./development/dev-workflow.md) |
