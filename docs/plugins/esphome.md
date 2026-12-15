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
  version="0.1.3"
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
password included) and install firmware on your boards. `compose.esphome.yml`
won't start without one, and the plugin warns (**No password**, and a notice)
about a Device Builder that has none.

### Use it from homeCore

On the plugin's page, give the Device Builder's address and its username and
password, then choose **Use ESPHome's Device Builder**. homeCore checks it can
sign in before saving.

The address is the one the plugin reaches it at, which isn't always the one
your browser uses. The plugin runs in homeCore's Python plugin runtime:

- **On the same machine as the Device Builder** (both with host networking,
  as the docker repository runs them), it's `http://127.0.0.1:6052`. The page
  fills that in when a Device Builder answers there.
- **On another machine,** it's `http://<machine>:6052`, the Device Builder's
  machine as the runtime's machine reaches it.
- **Not the HTTPS address** (`https://<machine>:6443`). Its certificate is
  Caddy's own, which the plugin doesn't trust, and the plugin doesn't need
  HTTPS: the browser features HTTPS is for aren't ones it uses.

When the plugin can't reach it, it says so from where the plugin runs:
nothing answering, no answer in time, a name it can't look up, or an HTTPS
certificate it doesn't trust, with the address to try instead.

Its boards are then listed with an **Add** button: homeCore reads each board's
key and port from its YAML, so there is nothing to copy; only the board's IP
address is asked for when the Device Builder knows it only by its `.local`
name. From the board's whole configuration, the plugin keeps the API key and
port and nothing else.

The username and password are kept with the boards' keys, in the plugin's own
data folder, and never shown again. **Change sign-in** replaces them; leave
the password empty to keep the saved one. A board already added talks to
homeCore directly, so it keeps working if the Device Builder is stopped; only
its firmware status and installs wait for it.

### Install firmware from homeCore

For each board in the Device Builder, the plugin's page shows whether its
firmware is current, from what the Device Builder sees (it asks every ten
minutes, and when the page is opened):

- **YAML changed since install**: its YAML, or a file it includes, was changed
  after the firmware on the board was built.
- **ESPHome _version_ is out**: the Device Builder runs a newer ESPHome than
  the board was built with.
- **Firmware up to date.**

**Install firmware** has the Device Builder build the board's firmware from
its YAML and send it to the board over the air, as its own **Install ›
Wirelessly** does, to the address homeCore has for the board. The page shows
the build as it goes. The board restarts, and the install counts as done once
the board is back on the new firmware. A first build fetches ESPHome's whole
toolchain and can take ten minutes or more; later ones take a minute or two.
The build also shows in the Device Builder's own **Firmware tasks**.

The board's device in homeCore carries the same facts, as other plugins'
devices do: `firmware_status` (`up_to_date`, `available`, `changed`,
`installing` or `failed`), `firmware_latest`, `firmware_update_available` and
`firmware_changed`, and an **Install firmware** action an automation can run.
A board with a newer ESPHome is listed under **Device firmware** on the
System page. Three alerts can be turned on or off in the alert settings:
**Firmware update available** (off to begin with), **Firmware update in
progress** and **Firmware update failed**.

### Install on a new board from the browser

The first install on a board is over USB: plug it into the computer you're
using and choose **Install › Plug into this computer**. Chrome and Edge allow
that only on an `https://` page or `localhost`, so on
`http://<machine>:6052` the option is missing. homeCore's plugin keeps using
`http://<machine>:6052` either way: after that first install, its installs go
over the air.

#### HTTPS in front of the Device Builder

[Caddy](https://caddyserver.com) can serve the Device Builder over HTTPS on
port 6443, with certificates from an authority it makes for itself. No domain
or public certificate is needed. There are two ways to run it.

**With `compose.esphome.yml`**, use its `https` profile. In `.env`, set
`ESPHOME_HTTPS_HOST` to the machine's address or name, then:

```sh
mkdir esphome-https
docker compose -f compose.esphome.yml --profile https up -d
```

**In a compose stack you already have** (homeCore's, say), add one service
beside `esphome`. Give the machine's address or name in place of
`192.168.1.20`, and `mkdir esphome-https` beside the compose file first.

If `esphome` has `network_mode: host`:

```yaml
  esphome-https:
    image: caddy:2
    restart: unless-stopped
    network_mode: host
    command: caddy reverse-proxy --from https://192.168.1.20:6443 --to localhost:6052 --internal-certs --disable-redirects
    volumes:
      - ./esphome-https:/data
```

If `esphome` is on the stack's own network (no `network_mode`):

```yaml
  esphome-https:
    image: caddy:2
    restart: unless-stopped
    ports: ["6443:6443"]
    command: caddy reverse-proxy --from https://192.168.1.20:6443 --to esphome:6052 --internal-certs --disable-redirects
    volumes:
      - ./esphome-https:/data
```

Then open `https://192.168.1.20:6443`, with the same address or name as in
`--from`: the certificate is made for that one.

On the stack's own network, the plugin runtime (host networking) reaches the
Device Builder only through a published port: give `esphome`
`ports: ["127.0.0.1:6052:6052"]`, and the plugin `http://127.0.0.1:6052`.

#### Keep the plain address off the network

With HTTPS in front, the browser no longer needs `http://<machine>:6052`,
where the password goes unencrypted. When the plugin runtime is on the same
machine, keep the Device Builder to it: in `.env`, set
`ESPHOME_LISTEN=127.0.0.1`, and run `compose.esphome.yml` again. In a stack
of your own, give `esphome`:

```yaml
    command: [dashboard, --host, 127.0.0.1, --remote-build-host, 127.0.0.1, /config]
```

The browser then uses `https://<machine>:6443` only, and the plugin
`http://127.0.0.1:6052`. `--remote-build-host` does the same for ESPHome's
remote-build link (port 6055), which otherwise listens on every address.

#### The certificate

The first time, Chrome says the connection isn't private, because your
computer doesn't know Caddy's authority. **Advanced › Proceed** is enough:
installing over USB works on the page all the same.

To stop the warning, trust Caddy's root certificate on the computer you flash
from. It is `esphome-https/caddy/pki/authorities/local/root.crt`, beside the
compose file.

- **Mac:** copy the file over and open it; Keychain Access adds it to the
  login keychain. Open it there (**Caddy Local Authority**), expand
  **Trust**, set **When using this certificate** to **Always Trust**, and
  close the window, giving your Mac password. Reload the page.
- **Windows:** open the file, choose **Install Certificate**, **Current
  User**, and place it in **Trusted Root Certification Authorities**.
- **Linux:** Chrome keeps its own list: **Settings › Privacy and security ›
  Security › Manage certificates**, then import it under **Authorities**.

The root lasts about ten years, and Caddy renews the certificates under it by
itself, so this is done once. Keep the `esphome-https` folder: deleting it
makes a new authority, which has to be trusted again. Trust it only on your
own computers; anyone holding its key (in that folder) could make
certificates your computer believes.

#### Other ways

- **Your own HTTPS proxy**, if you already have one with a real certificate.
  Pass WebSocket connections through, and keep the browser's host name (most
  proxies do).
- **A Chrome setting, no certificate:** in
  `chrome://flags/#unsafely-treat-insecure-origin-as-secure`, add
  `http://<machine>:6052`, enable it and relaunch. That browser alone then
  treats the address as secure, with a banner while the flag is on.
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
`battery_pct`, as on any other device. Wind speed is converted to m/s and
pressure to hPa from the usual units; a reading in a unit homeCore can't
convert (wind in Beaufort, say) keeps the entity's own id and unit. Anything
else keeps the entity's own id. Other readings ESPHome marks as diagnostic (uptime, say) keep their own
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

**Update entities.** An `update:` in the board's YAML (such as
`platform: http_request`, which installs firmware from a URL) shows on the
board's device as what it runs, the newest it knows of and whether an update
is out (`firmware_installed`, `firmware_newest`, `firmware_available` for one
named Firmware), with **Install** and **Check for an update** actions.

Not shown in homeCore yet: media players, alarm panels, sirens, dates and
times, cameras, and Bluetooth and voice features. The plugin's page lists any
a board has.

## The board and homeCore

A board's YAML can work with its home system as it would with Home Assistant:
run actions you define, send events, have homeCore control devices, and read
homeCore's values. Each `entity_id` is a homeCore device id, such as
`hue.kitchen`; the device's page shows it.

**Actions you define.** Each action under `api: actions:` becomes an action on
the board's device, with its arguments as fields, so an automation or the app
can run it. One that reports how it went (`supports_response`) shows a failure
in homeCore.

```yaml
api:
  actions:
    - action: play_tune
      variables:
        song: string
      then:
        - rtttl.play: !lambda 'return song;'
```

**Events.** `homeassistant.event` sends an `esphome_board_event` with the
board, the event's name and its data. An automation starts on it with the
`homecore/events/esphome_board_event` message.

```yaml
on_press:
  - homeassistant.event:
      event: esphome.doorbell
      data:
        presses: "1"
```

**Controlling homeCore devices.** `homeassistant.action` works only for a board
you allow: **Let it control devices** under the board on the plugin's page.
Until then the plugin refuses, and says so on the page. Once allowed, the
board can send any command to any device, so allow only boards whose YAML you
wrote. The actions homeCore knows:

- `light.turn_on`, `light.turn_off`, `light.toggle`, and the same for
  `switch`, `fan` or any other name before the dot: `entity_id` is one
  device, or several separated by commas. `turn_on` takes the device's other
  fields too, such as `brightness_pct`. Home Assistant's 0–255 `brightness`
  is converted.
- `homecore.command`: `device_id` and the command's fields, such as
  `action: lock`.

```yaml
on_press:
  - homeassistant.action:
      action: light.toggle
      data:
        entity_id: hue.kitchen
```

In `data_template`, a whole `{{ name }}` takes the value of `variables`'s
`name`. Other templates are passed on as written: homeCore has no Jinja.

**Reading homeCore values.** A `homeassistant` sensor, text sensor or binary
sensor follows a homeCore device: `entity_id` names it, and `attribute` names
one of its attributes; with no `attribute`, it reads the device's `on`. The
value is sent when the board connects and again whenever it changes: on/off
for true/false, and `unavailable` for no value or a device homeCore doesn't
have. The plugin's page lists what each board reads.

```yaml
sensor:
  - platform: homeassistant
    entity_id: ecowitt.outdoor
    attribute: temperature
    name: Outside
```

`time: platform: homeassistant` works too: the board takes its time and
homeCore's time zone from the plugin when it connects. Change the time zone in
homeCore and the boards connect again to take it.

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

A board's first install, over USB, is done in the Device Builder itself (see
[Install on a new board from the browser](#install-on-a-new-board-from-the-browser)).
homeCore builds firmware only through the Device Builder, never by itself.
