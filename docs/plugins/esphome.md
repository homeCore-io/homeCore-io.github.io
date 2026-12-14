---
id: esphome
title: ESPHome boards
sidebar_label: ESPHome
sidebar_position: 19
---

import PluginFacts from '@site/src/components/PluginFacts';

# ESPHome boards (`hc-esphome`)

<PluginFacts
  mark="Es"
  kind="sensors"
  summary="Brings ESPHome boards into homeCore over ESPHome's native API: the lights, switches, covers, fans, locks and thermostats on them, and their sensors and buttons."
  version="0.1.0"
  runs="In a Python plugin runtime"
  talks="Your network"
  account="None"
  devices={["light", "switch", "cover", "fan", "lock", "thermostat", "sensor"]}
  source="https://github.com/homeCore-io/hc-plugins-py/tree/develop/plugins/hc-esphome"
  setup="#add-a-board"
/>

[ESPHome](https://esphome.io) is firmware for ESP32 and similar boards, built
from a short YAML file. Many ready-made plugs, bulbs and sensors ship with it,
and it is the usual way to make your own. The ESPHome plugin connects to each
board directly over ESPHome's native API: the board pushes every change the
moment it happens, and homeCore's commands reach it the same way. Nothing goes
through the cloud.

## What you need

- homeCore 0.3.7 or newer.
- The plugin installed from the Catalog. It runs in a [Python plugin
  runtime](./runtimes).
- For each board, its **address** and its **API encryption key**. ESPHome
  requires a key since 2026.1. It is in the board's YAML:

  ```yaml
  api:
    encryption:
      key: "…32 random bytes, base64…"
  ```

  A board without a key can't be added: add one to its YAML and flash it
  again. A new key can be made with ESPHome's own tools, or with
  `python -c "import base64,secrets;print(base64.b64encode(secrets.token_bytes(32)).decode())"`.

Give the board a fixed address in your router (a DHCP reservation), so it
stays where homeCore looks for it.

## ESPHome's Device Builder

ESPHome's [Device Builder](https://esphome.io/guides/getting_started_hassio/) (its dashboard) keeps your
boards' YAML, compiles it, and installs it on the board: over USB from your
browser the first time, over Wi-Fi after that. It is ESPHome's own app, not
part of homeCore, and you don't need it: a board can be [added by its address
and key](#add-a-board).

### Run it

The [docker repository](https://github.com/homeCore-io/docker) has
`compose.esphome.yml`. Beside it, in a `.env` file:

```sh
ESPHOME_USERNAME=admin
ESPHOME_PASSWORD=<a long random password>
```

then:

```sh
mkdir esphome-config
docker compose -f compose.esphome.yml up -d
```

and open `http://<machine>:6052`. Give it a password: without one, anyone on
your network can open it, read every board's YAML (its API key and your Wi-Fi
password included) and install firmware on your boards.

### Use it from homeCore

On the plugin's page, give the Device Builder's address
(`http://<machine>:6052`) and its username and password, then choose **Use
ESPHome's Device Builder**. homeCore checks it can sign in before saving.
The address must be one the Python plugin runtime can reach, not only your
browser.

Its boards are then listed with an **Add** button: homeCore reads each board's
key and port from its YAML, so there is nothing to copy; only the board's IP
address is asked for when the Device Builder knows it only by its `.local`
name. From the board's whole configuration, the plugin keeps the API key and
port and nothing else.

The username and password are kept with the boards' keys, in the plugin's own
data folder, and never shown again. **Change sign-in** replaces them; leave
the password empty to keep the saved one. The plugin only uses the Device
Builder while you add boards, so a board already added keeps working if the
Device Builder is stopped.

### Install on a new board from the browser

The first install on a board is over USB: plug it into the computer you're
using and choose **Install › Plug into this computer**. Chrome and Edge allow
that only on an `https://` page or `localhost`, so on
`http://<machine>:6052` the option is missing. Ways round it:

- **The `https` profile** puts the Device Builder on
  `https://<machine>:6443`, with a certificate it makes itself. In `.env`,
  set `ESPHOME_HTTPS_HOST` to the machine's address or name, then:

  ```sh
  mkdir esphome-https
  docker compose -f compose.esphome.yml --profile https up -d
  ```

  Chrome warns about the certificate the first time; choose **Advanced ›
  Proceed**, and installing over USB works. To stop the warning, trust the
  certificate on the computer you flash from: the root is
  `esphome-https/caddy/pki/authorities/local/root.crt`. On a Mac, open it,
  then in Keychain Access set it to **Always Trust**.
- **Your own HTTPS proxy**, if you already have one with a real certificate.
  Pass WebSocket connections through, and keep the browser's host name (most
  proxies do).
- **Download and flash elsewhere.** Choose **Install › Manual download**, then
  flash the file at [web.esphome.io](https://web.esphome.io), ESPHome's own
  flasher, which runs in the browser.

After the first install, updates go over Wi-Fi from either address.

## Add a board

On the plugin's page, choose **Add a board** and give its address, the port
(6053 unless the YAML changes it) and the key. A name is optional; the board's
own friendly name is used otherwise. homeCore connects before saving it, so a
wrong address or key is said straight away, in words:

- *refused the encryption key*: the key doesn't match the YAML.
- *has no encryption key set*: add `api: encryption: key:` and flash it again.
- *refused port 6053*: the native API isn't turned on (`api:`), or the port
  differs.
- *a different board answers*: the address now belongs to another board.

The key is kept in the plugin's own data folder, readable by the plugin
alone. It is never shown again or written to the log. To change it, choose
**Change** under the board and type the new one.

## What appears in homeCore

Each board is one device, named after the board. It carries the board's
readings (sensors, binary sensors and text sensors), its settings (numbers,
selects and texts, which you can change), its buttons (as actions on the
device) and its events. Each thing you control is a device of its own: a
light, switch, fan, cover, valve, lock or thermostat.

Readings use homeCore's shared names where ESPHome says what they are: a
temperature sensor is `temperature` in °C (converted from °F if the board
reports that), a door sensor is `open`, motion is `motion`, power is
`power_w`, and so on. Wi-Fi signal strength is `rssi` (dBm) and battery is
`battery_pct`, as on any other device. Anything else keeps the entity's own
id. Other readings ESPHome marks as diagnostic (uptime, say) keep their own
names, so they don't take a name meant for what the board measures.

A reading the board can't give right now (a sensor that's unplugged, a text
not yet set) shows as unknown rather than disappearing.

**Button presses and events.** An ESPHome `event` (a single, double or long
press) sets an attribute to the event's type, with the time beside it
(`press` and `press_at`), so an automation can start on it. It is also sent as
an `esphome_event` event. The same press twice in a row leaves `press`
unchanged, so to catch every press, start the automation on `press_at`
changing, or on the `homecore/events/esphome_event` message.

**Colours.** A colour keeps its own dimness: setting a dim red leaves it dim
red, separate from the light's brightness.

When a board goes offline its devices show as unavailable, and come back by
themselves when it does. A board that loses power or Wi-Fi can't say so, so
the plugin checks each board every 10 seconds and marks it offline after about
45 seconds without an answer (see [Settings](#settings)). A board still
unreachable after 90 seconds gets a notice on the plugin; a reboot or firmware
update shorter than that doesn't.
If you change a board's YAML and flash it, its
devices follow: new entities appear, removed ones leave homeCore, and a
reading you rename or remove leaves the device instead of keeping its last
value.

Not shown in homeCore yet: media players, alarm panels, sirens, dates and
times, cameras, updates, Bluetooth and voice features, and a board's
user-defined actions. The plugin's page lists any a board has.

## Settings

The plugin's settings form in the app (Connections) edits its config file,
under `[esphome]`. The plugin restarts when it is saved. Boards, finding boards
on the network and the Device Builder's address are on the plugin's page
instead.

| Setting | Default | What it does |
|---|---|---|
| `keepalive_secs` | `10` | How often each board is checked, 5 to 60 seconds. A board that stops answering shows as offline after about 4.5 times this. A board that asks to be checked less often (a sleepy one) still is. |

A value outside that range stops the plugin at start, and its log names it.

## Finding boards on the network

**Find boards on the network** turns on an mDNS search for boards that
announce themselves. It is off to begin with, and it only works when the
plugin runtime is on the host's network (`--network host`); in its own Docker
network, it sees nothing. Boards found this way are still added with their
key. Boards added by address never use mDNS.

## Not in this version

Compiling and flashing firmware, and updating boards over the air: use
ESPHome's own tools for those. Boards acting on homeCore (ESPHome's
`homeassistant.action`) are not supported.
