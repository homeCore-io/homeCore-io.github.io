---
id: matter
title: Matter
sidebar_label: Matter
sidebar_position: 18
---

import PluginFacts from '@site/src/components/PluginFacts';

# Matter (`hc-matter`)

<PluginFacts
  mark="MT"
  kind="hub"
  summary="Makes homeCore a Matter controller: lights, plugs, locks, blinds, thermostats, fans and sensors from any maker, over Wi-Fi, Ethernet or Thread."
  version="0.2.6"
  runs="In a Node.js plugin runtime"
  talks="Your network (Matter)"
  account="None"
  devices={["light", "switch", "lock", "cover", "thermostat", "fan", "contact_sensor", "occupancy_sensor", "temperature_sensor", "humidity_sensor", "water_sensor", "smoke_alarm", "air_quality_sensor", "remote"]}
  source="https://github.com/homeCore-io/hc-matter"
  setup="#install-and-set-up"
/>

The Matter plugin makes homeCore a Matter controller of its own. A device can
be in homeCore and in Apple Home, Google Home or Alexa at once: Matter lets a
device be paired with several controllers. Share it from the app it is in, and
pair the code that app shows here.

It also works the other way: it can show homeCore's own devices, from any
plugin, to those apps as one Matter bridge.

It runs the Open Home Foundation's
[Matter server](https://github.com/matter-js/matterjs-server), the one Home
Assistant uses, as a child process, and turns what it reports into homeCore
devices. The runtime gets the Node.js it needs from homeCore's registry.

## Before you start

- **homeCore v0.1.124 or later**, with a
  [Node.js plugin runtime](runtimes.md#a-runtime-for-nodejs-plugins). Smoke
  and CO alarms raise homeCore's carbon monoxide alert only from v0.1.125.
- **The runtime uses the host's network** (`network_mode: host`), on a host
  with IPv6, on the same network as your Matter devices. Matter finds devices
  over IPv6 multicast, so a runtime in a bridged container network can't reach
  any of them. The runtime's compose file in the docker repository
  (`compose.runtime-node.yml`) is set up this way.
- **Thread devices** also need a Thread border router on that network: an
  Apple TV or HomePod, a Google Nest hub, or any other.
- The controller uses UDP port 5540 on the runtime's host, and the bridge, if
  you turn it on, UDP port 5541.

## Install and set up

1. In the app, open **Settings › Plugins › Catalog**, find **Matter** and
   install it. homeCore places it on your Node.js runtime and gives it the
   Node.js it was built for.
2. Open its page (**Settings › Plugins › Matter**). It says when Matter is
   running, with the Matter server's version.
3. Pair your devices (below), then download a backup.

### Pairing a device

On the plugin's Devices tab, press **Pair a device**, enter the device's
setup code and press **Pair**. The
code is the text under its QR code (`MT:…`), or its 11- or 21-digit code.
Progress shows as it goes, then the homeCore devices it became. Pairing can
take up to 5 minutes.

Pairing is over the network:

- **A device already in another app:** share it there first. In Apple Home
  that's *Turn On Pairing Mode*, in Google Home *Linked Matter apps &
  services*, and in Alexa *Other assistants and apps*. Then pair the new code
  the app shows. It stays in that app too.
- **A Wi-Fi or Ethernet device already on your network:** pair its own code.
- **A device that isn't on your network yet:** set the network it should join
  first, under *Networks for new devices* on the plugin's Overview: your Wi-Fi name and
  password, or your Thread network's dataset (hex) from your border router.
  The page shows whether each is set.
- **A brand-new device that has to be set up over Bluetooth** can't be paired
  here. Set it up in its own app first, then share it.

### Backing up the pairings

Every pairing (the devices paired here, and the apps the bridge is paired
with) is kept on the runtime, not in homeCore's own backup. Lose the runtime's
data, and every device must be paired again, and the bridge in every app.

- **Download a backup** saves one small file,
  `hc-matter-backup-<date>.json.gz`. Matter pauses for a few seconds while it
  is made. Keep it off the house's server.
- **Restore from a backup** checks the file, moves what is there now aside to
  `data/before-restore-<time>/` (the plugin never deletes it), puts the
  backup's pairings back and restarts the plugin.

A notice says when the pairings have never been backed up, or some are newer
than the last backup.

## Settings

The plugin's settings form in the app (Controller, Network, Advanced) edits
its config file, under `[matter]`. The plugin restarts when it is saved.

| Setting | Default | What it does |
|---|---|---|
| `fabric_label` | `homeCore` | How homeCore appears in other apps' lists of what a device is paired with. 1 to 32 bytes. |
| `firmware_updates` | on | Check for, and offer, device firmware updates. |
| `thread_diagnostics` | on | Find Thread border routers and read their diagnostics. |
| `primary_interface` | | The network interface to use, when the host has several. |
| `log_level` | `info` | How much the Matter server logs: `debug`, `info`, `warn` or `error`. Its info lines reach the plugin's log as debug. |
| `dcl_offline` | off | Never look certificates up online; use only those bundled and stored. |
| `allow_test_devices` | off | Accept development kits with Matter's test certificates. A product sold as Matter certified never needs it. |
| `bridge_port` | `5541` | The port the [bridge](#sharing-homecore-devices-with-other-apps) listens on. Change it only when another program, or another copy of this plugin, has 5541; the bridge's notice says so. |
| `storage_dir` | `data/matter-server` | Where the pairings are kept. Only in the file: moving it leaves every paired device behind. |

A second Matter fabric is a second copy of the plugin (homeCore 0.3.2 and
later: **Add another** in the Catalog; see
[More than one of the same plugin](./overview#more-than-one-of-the-same-plugin)).
It keeps its own pairings, and if you turn on its bridge, give it another
`bridge_port`.

The pairings sit with the plugin's data on the runtime, beside its installed
versions, so updates and rollbacks keep them.

## Devices

Each part of a Matter device that is a device of its own becomes one homeCore
device: a two-gang switch is two, a sensor that measures temperature and
humidity is two. Devices behind a Matter bridge (a Hue bridge, an IKEA hub)
each become their own. They are named as the device or the bridge names them;
rename them and put them in rooms in homeCore.

Ids look like `matter.<uid>_<endpoint>` and come from the device's own Matter unique id. So
a device keeps its homeCore id if it is paired again, after a reset for
instance, and its name, room, history and automations come back with it. A
device that gives no unique id (allowed before Matter 1.2) gets an id from
the number this controller gave it instead. Before v0.3.0 they were
`matter_…`; each device moves to its new id, with its rules and history,
the first time the new version starts.

| Matter device | homeCore type | Reports | Takes |
|---|---|---|---|
| Lights (on/off, dimmable, white, colour); dimmable plugs | `light` | on, brightness, colour temperature, colour | the same, an RGB colour, a fade time, toggle |
| Plugs and wall switches | `switch` | on | on, toggle |
| Door locks | `lock` | locked, jammed, door open (with a door sensor) | locked |
| Blinds and shades | `cover` | position (100 is open), tilt | the same; open, close, stop |
| Thermostats | `thermostat` | temperature, heat and cool setpoints, mode, what it is doing, fan | setpoints, mode, fan |
| Fans | `fan` | on, speed | the same |
| Contact, occupancy, leak and rain sensors | `contact_sensor`, `occupancy_sensor`, `water_sensor`, `rain_sensor` | open, occupied, water, rain | |
| Smoke and CO alarms | `smoke_alarm` | smoke, carbon monoxide (raising homeCore's critical alerts), their levels, faults | a self-test |
| Air quality sensors | `air_quality_sensor` | air quality (good to extremely poor), PM2.5, PM10, CO₂ | |
| Buttons and remotes | `remote` | presses, holds and double presses per button, for button triggers | |
| Temperature, humidity, light and pressure sensors | `temperature_sensor`, `humidity_sensor`, `light_sensor`, `pressure_sensor` | the reading, in °C, %, lux or hPa | |
| Anything else | `matter` | what it has of the above | |

Where a device has them, it also reports its battery, power and energy, and
CO₂. Most offer **Identify**, which makes the device blink or beep. Each also
carries its maker, product, firmware and serial number.

A device is offline when it stops answering, or when the bridge it is behind
says it can't reach it.

### Looking after devices

The Devices tab lists each paired Matter device under **Paired devices**:
whether it answers, what it is, its firmware, and inside it the homeCore
devices it became (press one to open it). The app's
[toolbar](../web-ui/overview.md#plugin-pages) searches, sorts and filters them. For each:

- **Share** opens it to another app for 15 minutes and shows a QR code and a
  manual code to add it there.
- **Shared with** lists the controllers it is paired with, and removes any of
  them but homeCore.
- **Check firmware** asks whether newer firmware is published, and installs it
  if you say so. Progress shows on the device.
- **Read again** asks the device what it has, after its firmware changed.
- **Remove** takes it out of homeCore and off homeCore's controller. Other
  apps keep it.

## Sharing homeCore devices with other apps

The other way round: homeCore's own devices, from any plugin, shown to Apple
Home, Google Home, Alexa or another Matter app, as one Matter bridge called
"homeCore". Lights, switches, locks, blinds and covers, thermostats, fans,
and contact, occupancy, temperature, humidity, leak and light sensors.

1. On the plugin's Overview, under **Share with other apps**, press **Turn on**.
2. In the other app, add a Matter device and scan the code the page shows (or
   type its number). The bridge is not a certified Matter product, so the app
   may warn you before adding it. Google Home may refuse an uncertified device
   unless it is set up in Google's developer console.
3. Back on the page, press **Share** next to each device the other app should
   have. Nothing is shared until you choose it, and a device added to homeCore
   later stays private until you do.

Locks, and covers that are garage doors, gates or doors, can be shared too,
after a warning: anyone using the other app, and its voice assistant, could
then unlock or open them without homeCore asking.

Changes go both ways: what you do in the other app happens in homeCore (and
its automations see it), and what happens in homeCore shows in the other app.
A thermostat is shown as it is in homeCore, with only the modes it can take.
A change the device can't take is not sent, and the other app shows
homeCore's state again within a second.

To add the bridge to a second app, share it from the first, as for any Matter
device. **Reset** unpairs it from every app and gives it a new code; the
devices you chose stay chosen. Updates keep its pairing.

Devices that came from Matter in the first place aren't offered: share them
from their own app instead.

## Actions

The page uses these actions, and automations, the Assistant and the API can
too. The ones marked admin are for admins only; the rest need the right to
manage plugins.

| Action | Who | What it does |
|---|---|---|
| `pair` | admin | Pairs a device from its setup `code`, with progress. |
| `nodes` | | Each paired Matter device, whether it answers, and its homeCore devices. |
| `server_status` | | Whether the Matter server runs, its version, and whether Wi-Fi and Thread are set. |
| `share_node` | admin | Opens a device (`node_id`) to another app for 15 minutes and gives its codes. |
| `fabrics` | | The controllers a device is paired with, homeCore's marked. |
| `remove_fabric` | admin | Removes another controller (`fabric_index`) from a device. |
| `reinterview` | admin | Reads a device again. |
| `check_update` | | Whether newer firmware is published for a device. |
| `update_firmware` | admin | Installs a firmware `version` on a device. |
| `remove_node` | admin | Removes a device from homeCore and its controller. |
| `backup` | admin | Makes the backup file. |
| `restore_backup` | admin | Restores a backup file, sent as an upload. |
| `set_wifi` | admin | The Wi-Fi (`ssid`, `password`) a new device joins. |
| `set_thread_dataset` | admin | The Thread `dataset` (hex) a new device joins. |
| `bridge_status` | admin | Whether the bridge is on, its pairing code, and the apps it is paired with. |
| `bridge_enable` | admin | Turns the bridge on or off (`on`). |
| `bridge_devices` | | Every homeCore device, whether the bridge can show it, and whether it does. |
| `bridge_share` | admin | Shares a device (`device_id`, `shared`). A lock or garage door needs `confirm_security`. |
| `bridge_reset` | admin | Unpairs the bridge from every app and gives it a new code. |

`check_update` and `update_firmware` are refused while `firmware_updates` is
off.

## Alerts

**Firmware update available** (off until you turn it on, in the plugin's
alert settings): a newer firmware is published for a paired Matter device. It
sits on the device's first homeCore device, and its **Update…** button
installs it after a confirm. The plugin checks ten minutes after it starts and
then twice a day, while `firmware_updates` is on. The alert clears once the
device runs that version.

The plugin also shows notices on its card and page: the Matter server keeps
stopping or is restarting, some devices are not answering, no devices are
paired yet, the pairings aren't backed up, the bridge failed to start, and
test devices are allowed.

## Screens and cards

The plugin's page (**Settings › Plugins › Matter**) has two tabs of its own.
**Overview** has whether Matter is running, how many devices are paired and
answering, **Share with other apps**, **Backup**, and **Networks for new
devices**. **Devices** has **Pair a device** and **Paired devices**. Its
devices use the app's usual cards and panels.

## Troubleshooting

The plugin's card and page say what they know:

- **"The Matter server keeps stopping"**: it has stopped three times in a
  row. See the plugin's log. Most often the runtime isn't on the host's
  network.
- **"Some devices are not answering"**: check they have power. Thread devices
  also need a border router that is on.
- **"No device with that code answered"** when pairing: the device isn't
  powered, isn't in pairing mode, or isn't on the same network. A code from
  another app's share lasts 15 minutes or so; share it again for a new one.
- **"The device did not accept the code"**: check the code, or share the
  device again for a new one.
- **"The device's certificate is not one Matter trusts"**: a certified product
  passes. A development kit needs `allow_test_devices`.

## Known limits

- Pairing is over the network only. A device that must be set up over
  Bluetooth has to be set up in its own app first.
- The bridge is not a certified Matter product. Apps warn about it, and
  Google Home may refuse it.
- Devices paired through this plugin can't be shared through the bridge.
- homeCore's backup doesn't hold the pairings. Use the plugin's own backup.
