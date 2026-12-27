---
id: zigbee
title: Zigbee
sidebar_label: Zigbee
sidebar_position: 20
---

import PluginFacts from '@site/src/components/PluginFacts';

# Zigbee (`hc-zigbee`)

<PluginFacts
  mark="ZB"
  kind="hub"
  summary="Zigbee lights, plugs, sensors, remotes, locks and covers in homeCore, through Zigbee2MQTT: one homeCore runs for you, or one of your own."
  version="0.1.0"
  runs="In a Node.js plugin runtime"
  talks="Zigbee2MQTT, and through it your Zigbee adapter"
  account="None"
  devices={["light", "switch", "cover", "lock", "thermostat", "fan", "contact_sensor", "occupancy_sensor", "temperature_sensor", "humidity_sensor", "water_sensor", "smoke_alarm", "remote"]}
  source="https://github.com/homeCore-io/hc-zigbee"
  setup="#install-and-set-up"
/>

The Zigbee plugin brings every device on a Zigbee network into homeCore
through [Zigbee2MQTT](https://www.zigbee2mqtt.io/), which knows several
thousand devices. Pairing, naming, groups, the network map, firmware
updates and Zigbee2MQTT's own settings are all in the plugin's pages, so
there is little reason to open Zigbee2MQTT itself.

Zigbee2MQTT runs in one of two places, and Settings chooses which:

- **Run it here.** homeCore delivers Zigbee2MQTT to the plugin's runtime,
  the plugin starts it on your Zigbee adapter, and homeCore offers each
  new Zigbee2MQTT release as an update.
- **Use my own.** The plugin connects to a Zigbee2MQTT you already run and
  manages it from homeCore. Your broker is not used.

## Before you start

- **homeCore v0.3.20 or later** and **app v0.1.126 or later**, with a
  [Node.js plugin runtime](runtimes.md#a-runtime-for-nodejs-plugins) from
  that release or newer. An older runtime starts the plugin but cannot
  deliver Zigbee2MQTT to it; the plugin says so.
- **For Run it here: a Zigbee adapter on your network**, such as the
  SONOFF Dongle Max, and its address and port (`192.168.1.50:6638`). A
  wired adapter is steadier than one on Wi-Fi. An adapter serves one
  Zigbee2MQTT at a time.
- **For Use my own: Zigbee2MQTT 2.x** with its page (frontend) turned on,
  and its address. If you set an auth token for the page, have it ready.

## Install and set up

1. In **Settings › Plugins**, install **Zigbee** on your Node.js runtime.
2. Open the plugin's **Settings** tab and choose where Zigbee2MQTT runs.
   - **Run it here:** give the adapter's address and, if Zigbee2MQTT
     cannot tell the chip by itself, its type. SONOFF Dongle Max and
     other Silicon Labs adapters are `ember`. Save. The plugin starts
     Zigbee2MQTT as a **new network**; the first start takes up to a
     minute.
   - **Use my own:** give the address you open Zigbee2MQTT's page at, and
     the token if it has one. Save.
3. On the **Devices** tab, choose **Add a device**, and put the device
   in pairing mode. It appears as it joins.

Switching from your own Zigbee2MQTT to Run it here starts a new network:
devices paired to the other one stay there until they are paired again.

## The plugin's pages

- **Overview** shows whether Zigbee2MQTT is connected, the adapter, the
  channel, and what needs attention.
- **Devices** lists every device with its signal, battery and last
  contact, with search, filters and sorting. Pair here, with or without
  an install code, rename, and remove.
- **Groups** makes Zigbee groups, which switch their members together
  over the air, with their scenes.
- **Network** draws a live map of the network: who routes for whom and
  how strong each link is.
- **Settings** holds where Zigbee2MQTT runs, all of Zigbee2MQTT's own
  settings in groups, and backups.

A device's own page in homeCore gets a Zigbee section: signal, its route
to the adapter, its options, bindings, reporting and firmware.

## Zigbee2MQTT's own page

When homeCore runs Zigbee2MQTT, its own page is off by default and
Zigbee2MQTT listens on the runtime's machine only. To use it, turn on
**Zigbee2MQTT's own page** in Settings and pick a port (8485 unless you
change it). An administrator then presses **Open**, which signs them in
with nothing to type. **Show token** gives the token for signing in from
somewhere else. Anyone holding the token can change the Zigbee network.

If the runtime's container does not use the host's network, publish that
port.

## Keeping Zigbee2MQTT updated

Zigbee2MQTT ships a release about once a month. homeCore checks for new
ones daily and lists each in its registry once it has been built and has
passed a start check. **Settings › Plugins › Runtimes** then shows
"Zigbee2MQTT x.y.z is available" on the runtime, with an **Update**
button. Updating restarts the plugin; Zigbee is back within a minute or
two, and the runtime keeps the old version until the new one has started.

Nothing updates by itself. Updating the plugin does not change the
Zigbee2MQTT version you are on.

## Backups

**Settings › Backup** has Zigbee2MQTT pack its data: its settings, the
network's key and every paired device. The newest five are kept on the
runtime's machine. Take one before changing the adapter or the channel.

Zigbee2MQTT keeps its page's token and the broker password in its
`configuration.yaml`, so they are in these backups too. Keep them
private.

## Troubleshooting

- **"Zigbee2MQTT keeps stopping"**: the notice carries Zigbee2MQTT's own
  first error. `connect ECONNREFUSED` means the adapter's address or port
  is wrong, or another Zigbee2MQTT holds the adapter.
- **"Zigbee2MQTT was not delivered with the plugin"**: the runtime or
  homeCore is older than v0.3.20. Update both; pull the newer runtime
  image and restart its container.
- **A device shows as not answering**: battery devices report in rarely.
  Zigbee2MQTT marks one unavailable after it has missed its check-ins.
