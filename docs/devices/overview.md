---
id: overview
title: Devices
sidebar_label: Devices
sidebar_position: 1
---

import Shot from '@site/src/components/Shot';

# Devices

A device in homeCore is anything, physical or virtual, with a state you can read and usually command. This page covers the device record, the shared attribute names, and how to read, command, edit and delete devices and rooms.

Plugins register devices over MQTT, and homeCore keeps them in its device registry (`data/state.redb`). Devices that speak MQTT themselves, such as Tasmota and Shelly, come in through an ecosystem profile instead; see [Devices that speak MQTT](./mqtt-devices.md). homeCore's own helpers and modes are devices too; see [Virtual Devices](./virtual-devices.md).

In the app, **Settings › Devices** is where an admin works with them. A band across the top draws the house's devices by kind and by plugin, with how many answer and how many batteries are low. Press a kind, such as Light, to list only that kind. Each device's page has its readings, history and settings.

<Shot
  src="/img/screens/settings-devices.webp"
  width={2720}
  height={1720}
  alt="Settings › Devices: bands of devices by kind and by plugin, a ring for how many answer, low batteries, chips for No room, Battery low and Offline, and the device table."
  caption="Settings › Devices"
/>

<Shot
  src="/img/screens/device-page.webp"
  width={2720}
  height={1720}
  alt="A temperature sensor's page in Settings › Devices: what it reports now, its settings (name, room, how it is shown, symbol, Security) and its history."
  caption="One device's page"
/>

## The device record

`GET /api/v1/devices/{id}` returns one record:

```json
{
  "device_id": "yolink.d88b4c01000e82eb",
  "canonical_name": "entryway.front_door",
  "name": "Front Door",
  "plugin_id": "plugin.yolink",
  "area": "entryway",
  "room": "entryway",
  "device_type": "contact_sensor",
  "available": true,
  "last_seen": "2026-03-28T14:22:00Z",
  "attributes": {
    "open": false,
    "battery_pct": 85
  },
  "attributes_changed_at": {
    "open": "2026-03-28T07:41:12Z"
  }
}
```

| Field | Description |
|---|---|
| `device_id` | Unique internal ID, set by the plugin when it registers the device |
| `canonical_name` | Stable homeCore name for rules and logs |
| `name` | Display name as the plugin delivers it. Each registration overwrites it, so a rename in the vendor's own app shows up here. |
| `name_override` | A name you set. It wins over `name` and survives plugin restarts. |
| `plugin_id` | The plugin that owns the device |
| `area` | Room slug as the plugin delivers it (`living_room`). Left out when there is none. |
| `area_override` | A room you set, with the same rules as `name_override` |
| `room` | The room that applies: `area_override` if set, otherwise `area`. Computed on every read; homeCore ignores it if you send it. |
| `device_type` | Category such as `light`, `switch`, `contact_sensor`, `motion_sensor`, `thermostat`, `cover`, `lock`, `scene` or `media_player` |
| `ui_hint` | Presentation hint you set, for example a switch shown as a `light`, or a contact sensor shown as a `door`, `window`, `garage` or `gate` |
| `status_icon` | Icon you picked for the device |
| `security` | Whether the device counts toward the house's security. See [Security](#security). |
| `available` | Whether the device can be reached now. See [Availability](#availability). |
| `last_seen` | Time of the most recent state report |
| `last_change` | Where the most recent update came from (`kind`, `source`, `actor_id`, `actor_name`, `correlation_id`), when known |
| `attributes` | Every current attribute value, as a flat JSON object |
| `attributes_changed_at` | When each attribute last took a different value. `last_seen` moves on every report, so use this to answer "clear for how long?". It survives restarts. |
| `manufacturer`, `model`, `sw_version` | What the device's own system reports about it, when the plugin knows |
| `parent_device_id` | The device this one sits behind (a bulb's bridge, one outlet of a strip). It is informational. homeCore doesn't route anything through it or mark children offline with it. |
| `button_names` | Names you gave a keypad's buttons, keyed by button number |

Optional fields are left out of the JSON when they have no value.

`last_change.kind` is `homecore` (the API, a rule, a scene or a script), `physical` (someone used the device), `external` (another system) or `unknown`.

## Availability

`available` is `false` until a device first reports. Any state report marks it available again. A plugin can also publish `online` or `offline` for a device on its `availability` topic (`homecore/devices/<instance>/<local id>/availability`). Plugins built on the current SDKs mark their devices offline when they stop, and a plugin that says it is going offline reads offline right away instead of after its heartbeat times out.

Each change emits a `device_availability_changed` event. A device offline for 5 minutes raises an offline [alert](../events/alerts.md).

## Shared attribute names and units

Every plugin publishes and accepts the same names for the same ideas, in the same units. Each plugin converts its device's own scale before publishing and when commanding, so apps, rules and scripts only see these. The list lives in `hc-types` (`device_vocabulary.rs`).

| Name | Meaning | Unit or values |
|---|---|---|
| `on` | On or off. `true` with no level restores the last level. | bool |
| `brightness_pct` | Light level. 0 is off; a light that is on never reports 0. | %, 0 to 100 |
| `color_temp` | White warmth | K (kelvin) |
| `color_xy` | Color as a CIE 1931 point, `{x, y}` | |
| `color_rgb` | Color as sRGB, `{r, g, b}` | 0 to 255 each |
| `transition_ms` | Fade time for the change it is sent with | ms |
| `position` | How open a cover is; 100 is fully open | %, 0 to 100 |
| `tilt_pct` | Slat tilt; 100 is fully open | %, 0 to 100 |
| `locked` | The lock is locked | bool |
| `speed_pct` | Fan speed; 0 is off | %, 0 to 100 |
| `open` | A door, window or contact is open | bool |
| `motion` | Motion seen now | bool |
| `person_detected`, `vehicle_detected`, `animal_detected`, `package_detected` | What a camera's own detection sees now | bool |
| `occupied` | Someone is in the area | bool |
| `water_detected` | A leak sensor is wet | bool |
| `smoke` | A smoke alarm detects smoke now | bool |
| `co_detected` | A carbon monoxide alarm detects CO now | bool |
| `air_quality` | Air quality, as the sensor rates it | `good`, `fair`, `moderate`, `poor`, `very_poor`, `extremely_poor` |
| `tampered` | The cover or mounting was disturbed | bool |
| `temperature` | The temperature here | °C |
| `humidity` | Relative humidity | %, 0 to 100 |
| `illuminance` | Light level | lux |
| `pressure` | Air pressure | hPa |
| `wind_speed` | Wind speed | m/s |
| `co2` | Carbon dioxide | ppm |
| `setpoint` | A thermostat's single target | °C |
| `heat_setpoint` | Heat below this | °C |
| `cool_setpoint` | Cool above this | °C |
| `hvac_mode` | What the thermostat is set to do | `off`, `heat`, `cool`, `auto`, `fan_only`, `dry` |
| `hvac_action` | What it is doing now | `idle`, `heating`, `cooling`, `fan`, `drying`, `off` |
| `fan_mode` | The thermostat's fan setting | text |
| `power_w` | Power drawn now | W |
| `energy_kwh` | Energy used, counting up | kWh |
| `voltage` | Supply voltage | V |
| `current_a` | Current drawn now | A |
| `battery_pct` | Battery left | %, 0 to 100 |
| `battery_low` | The battery needs replacing soon | bool |
| `rssi` | Received signal strength of the device's radio (was `wifi_rssi`, `signal_dbm`) | dBm |
| `signal` | How good the device's link is, in words | `good`, `fair`, `poor`, `unknown` |
| `volume` | Media volume | %, 0 to 100 |
| `muted` | Sound is muted | bool |
| `state` | A media player's playback | `playing`, `paused`, `stopped`, `idle`, `buffering` |
| `source` | The input or app playing | text |
| `media_title`, `media_artist`, `media_album` | What is playing | text |
| `media_position`, `media_duration` | How far in, and how long | seconds |
| `active` | A scene is what its devices show now | bool |

A number names its unit in a suffix (`_pct`, `_ms`, `_secs`, `_w`, `_kwh`, `_a`, `_mm`) unless it is one of the names above whose unit the table sets. Fades use `_ms`; timers keep `_secs`. An idea only one plugin has, such as a WLED preset or a Hue effect, keeps that plugin's own name.

Older names that these replaced include `brightness` and `level` (now `brightness_pct`), `color_temp_mirek` (now `color_temp`, in kelvin), `contact_open` and `door_open` (now `open`), `smoke_detected` (now `smoke`), `occupancy`, `tamper`, `humidity_pct`, `illuminance_lux`, `battery` and `battery_level`, and on thermostats `mode`, `target_temp`, `current_temperature` and `call_for`.

Temperatures are always °C inside homeCore. Showing °F is the app's job, from each person's setting or the household unit (`GET` and `PUT /api/v1/system/temperature-unit`). If a plugin still sends °F or kelvin and says so, either in its schema's `unit` or in a `<name>_unit` value beside the reading, homeCore converts the reading to °C before storing it. Rules, history and every screen then see °C.

`GET /api/v1/system/vocabulary-check` compares every automation, scene and device with these names and with what each device accepts. It lists old names, units that differ from the standard, temperatures homeCore had to convert (under `conversions`), and steps that call something a device doesn't have. It only reports and changes nothing.

## `device_id`, `canonical_name` and `name`

A device has three names:

- `device_id` is the plugin's internal ID, used on MQTT topics.
- `canonical_name` is the stable homeCore name for rules, API clients and logs.
- `name` is the label people see (or `name_override`, when you set one).

```json
{
  "device_id": "hue.001788fffe6841b3_019f9c7b-e17d-4bf0-86c6-30610690fd62",
  "canonical_name": "living_room.floor_lamp",
  "name": "Floor Lamp"
}
```

Display names repeat. You might have a Floor Lamp in the living room, another in the bedroom, and two in the same room. The canonical name gives each one a readable reference that doesn't change, so rules don't have to hardcode plugin IDs. When a device has none, homeCore makes one from the room and the name (`area.name`) and keeps it unique.

In rules, prefer `canonical_name`. Use `device_id` for low-level API work, debugging, or when you need the exact plugin identifier.

A good canonical name is lowercase, stays the same over time, and includes the room when that avoids a collision: `living_room.floor_lamp`, `bedroom.floor_lamp`, `living_room.floor_lamp_sofa`. Avoid labels that describe a temporary position.

## Reading devices

```bash
# All devices
curl -s http://localhost:8080/api/v1/devices \
  -H "Authorization: Bearer $TOKEN" | jq

# Paginated (large deployments)
curl -s "http://localhost:8080/api/v1/devices?limit=50&offset=0" \
  -H "Authorization: Bearer $TOKEN" | jq
# X-Total-Count header gives total

# Filter by device type
curl -s "http://localhost:8080/api/v1/devices?device_type=media_player" \
  -H "Authorization: Bearer $TOKEN" | jq '.[].device_id'

# Include resolved capability schema inline
curl -s "http://localhost:8080/api/v1/devices?device_type=media_player&include_schema=true" \
  -H "Authorization: Bearer $TOKEN" | jq '.[].name'

# One device
curl -s http://localhost:8080/api/v1/devices/yolink.d88b4c01000e82eb \
  -H "Authorization: Bearer $TOKEN" | jq
```

| Parameter | Description |
|---|---|
| `device_type` | Only devices of this type. Old type names are accepted (`shade` finds `cover`). |
| `include_schema` | `true` adds each device's `schema` to its record |
| `limit`, `offset` | Paging. `X-Total-Count` is the total after the type filter. |

Reading devices needs the `devices:read` scope.

### Capability schema

```bash
curl -s http://localhost:8080/api/v1/devices/hue.001788fffe6841b3_019f9c7b-e17d-4bf0-86c6-30610690fd62/schema \
  -H "Authorization: Bearer $TOKEN" | jq
```

A schema lets a client show a device it has never seen before. It has three parts.

`attributes` describe what the device reports and, where `writable` is true, what it accepts. Each has a `kind` that picks a control, plus `unit`, `min`, `max`, `step` and `options` where they apply. Two more fields matter:

- `states` names both sides of a boolean in the device's own words (`open`/`closed`, `locked`/`unlocked`, `motion`/`clear`), with the verb a trigger reads ("when the door opens"). Without names for both sides, a client has nothing good to show for the false side.
- `category` says what a reading is for when that differs from the device's purpose. `diagnostic` covers battery, signal, firmware, IP address and model. `config` covers a setting. With no `category`, the reading is primary. A door lock reports whether it is locked and also its battery, and a client should give the lock state more room.

`primary` lists the readings the device exists for, most important first. A temperature and humidity sensor leads with `temperature`; a multi-sensor that reports motion leads with `motion`. homeCore fills this in from the device type unless the plugin declared its own order.

`actions` are commands that aren't attribute writes: a scene's `activate`, a shade's `raise`, `lower` and `stop`, a keypad's `press_button`. Each has a label, an optional icon and its parameters, so a rule editor can offer them without knowing the brand.

```json
{
  "primary": ["temperature", "humidity"],
  "attributes": {
    "temperature": { "kind": "float", "writable": false, "unit": "°C" },
    "humidity":    { "kind": "float", "writable": false, "unit": "%" },
    "battery_pct": { "kind": "float", "writable": false, "unit": "%",
                     "category": "diagnostic" }
  }
}
```

A device with no schema returns `404` with `{"error": "schema not found"}`. That is normal, since a plugin declares only what it knows and some devices predate schemas. An empty attribute set means something else: the device has nothing to read, as with a momentary output such as a pulsed contact closure.

When a schema changes, homeCore emits `device_schema_changed` with the declared attribute and action names.

## Commanding a device

`PATCH /api/v1/devices/{id}/state` sends a command to the device and answers `202 Accepted` with `{"status": "accepted", "correlation_id": "…"}`. The command, the state change it causes and anything that follows carry that `correlation_id` in the event log (`GET /api/v1/events`). An id homeCore doesn't have answers `404` and sends nothing. It needs the `devices:command` scope (`devices:write` includes it).

```bash
# Turn a light on
curl -s -X PATCH http://localhost:8080/api/v1/devices/hue.001788fffe6841b3_019f9c7b-e17d-4bf0-86c6-30610690fd62/state \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"on": true, "brightness_pct": 80}'

# Unlock a door
curl -s -X PATCH http://localhost:8080/api/v1/devices/zwave.12/state \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"locked": false}'
```

homeCore publishes the command to the device's `cmd` topic (`homecore/devices/<instance>/<local id>/cmd`; see [Device IDs](../plugins/overview.md#device-ids)). The plugin acts on it and publishes the new state back. The `202` only means homeCore accepted the command; that state report confirms it.

A command takes one of two shapes: a write to a writable attribute, as above, or one of the device's declared actions, such as `{"action": "start", "duration_secs": 600}`. The schema's `actions` list says which actions a device has. The older `{"command": …}` form is retired. homeCore's own helpers and modes still accept it from older automations.

Media players are mostly driven by actions:

```bash
# Start playback on a media player
curl -s -X PATCH http://localhost:8080/api/v1/devices/sonos.rincon_48a6b8c0d1e201400/state \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action": "play"}'

# Play a Sonos favorite by name
curl -s -X PATCH http://localhost:8080/api/v1/devices/sonos.rincon_48a6b8c0d1e201400/state \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action": "play_favorite", "favorite": "Dinner Jazz"}'

# Use the generic media command shape
curl -s -X PATCH http://localhost:8080/api/v1/devices/sonos.rincon_48a6b8c0d1e201400/state \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action": "play_media", "media_type": "playlist", "name": "Dinner"}'
```

The device ID stays the same, and the plugin handles the Sonos lookup and transport itself.

## Editing a device

`PATCH /api/v1/devices/{id}` changes the display name, room, canonical name and other settings without touching state. It needs `devices:write` and returns the updated record.

```bash
curl -s -X PATCH http://localhost:8080/api/v1/devices/yolink.d88b4c01000e82eb \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Front Door Sensor", "area": "entryway", "canonical_name": "entryway.front_door"}'
```

| Key | Effect |
|---|---|
| `name` | Sets `name_override`. `null` or `""` clears it, and so does sending the plugin's own name. |
| `area` | Sets `area_override`. A room that doesn't exist yet is created with the spelling you typed. `null` clears the override. |
| `canonical_name` | Sets the canonical name. It must be unique; a clash answers `422`. `null` makes homeCore generate one. |
| `security` | `true`, `false` or `null`. See [Security](#security). |
| `ui_hint` | Presentation hint. `null` or `""` clears it. |
| `status_icon` | Icon name. `null` or `""` clears it. |
| `button_names` | Object of button number to name, merged into what is there. An empty name resets that button to the bridge's name; `null` resets them all. |

`name` and `area` never change the plugin's own values, so your choice survives the plugin registering the device again. Every edit emits `device_metadata_changed` with the whole record.

In the web app, a device's page under **Settings › Devices** edits the same fields.

### Security

`security` decides whether a device counts toward the house's security: the doors, locks and windows an "is the house secure?" check looks at.

- Left out (the default): follow the device's type. The app counts locks, door, window, garage and gate contacts, and covers that open.
- `true`: count it, whatever its type. Use this for a motion sensor or a shed light you want watched.
- `false`: never count it, for example an interior door.

```bash
curl -s -X PATCH http://localhost:8080/api/v1/devices/zwave.7 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"security": false}'
```

Any other value answers `422` and changes nothing. Plugins never touch the field, so the choice survives restarts. The app sets it under **Security** on a device's page and uses it for **Everywhere › Security**.

## Deleting devices

Deleting a device needs `devices:write`. It also tidies what used the device, each in the way that fits:

- **Automations**: the reference becomes a `DELETED:{device_id}` placeholder, the rule is turned off, and the rule records why.
- **Scenes** and **helper groups**: the device is removed from them.
- **Alert rules**: the device is removed. A rule that watched only that device is turned off and says why in its `error`.
- **Alert ignores** for the device are removed.
- **Helper thresholds** that followed the device keep `DELETED:{device_id}` as their source until you give them another.

```bash
curl -s -X DELETE http://localhost:8080/api/v1/devices/zwave.31 \
  -H "Authorization: Bearer $TOKEN" | jq
# → {"deleted": true, "affected_rules": ["Morning lights", "Away mode check"],
#    "cleaned": {"scenes": [...], "alert_rules": [...], "alert_ignores": [...], "helpers": [...], "failed": []}}
```

In the app, **Delete** on a device's page lists what uses the device before you confirm, and says what was tidied afterwards. To see the list without deleting anything, ask `GET /api/v1/devices/{id}/uses`. It works for a device that is already gone, too.

A plugin device you delete stays deleted. homeCore remembers it, so the plugin reporting it again doesn't bring it back. `GET /api/v1/devices/removed` lists the devices kept out, newest first. `DELETE /api/v1/devices/removed/{id}` lets one return on its plugin's next report, with its recorded history. homeCore's own helpers and modes aren't remembered, since nothing reports them.

Deleting a device doesn't change its [rotations](../rules/rotations.md). To move everything to a new device, [replace it](#replacing-a-device) instead, before or after deleting.

`GET /api/v1/devices/orphaned` finds devices a running plugin no longer manages. For each plugin that reports how many devices it has, homeCore compares that count with how many it holds for the plugin. The difference is the orphan count, and the least recently seen devices are listed as suspects. Check the suspects before deleting them.

## Replacing a device

When a new device takes over from an old one, say a Zigbee contact sensor in place of the door sensor in the laundry room, homeCore can use the new one everywhere the old one was used. You don't have to remember where that was.

In the app, open the old device's page under **Settings › Devices** and choose **Use another device instead**:

1. Pick the device that takes over. Devices of the same kind are listed first.
2. Read the preview: every place that will change, anything the new device lacks, and what is left for you to change by hand. Choose whether the new device takes the old one's name and room.
3. Confirm. The result says what changed and what didn't. If something failed, **Try again** picks up where it stopped.

What moves to the new device:

- Automations, [rotations](../rules/rotations.md), scenes, alert rules, alert ignores, and helper groups and thresholds.
- What plugins keep in their own settings, for the plugins that tell homeCore about it (see below).
- With **Take its name**: the old device's name, in automations too. The old device is renamed "… (replaced)".
- With **Take its room**: the room, and what you chose for the old device there: whether it counts for security, its symbol and its kind. The old device leaves the room, unless its plugin is what puts it there.
- The app's own favorites, cards and room sources.

What doesn't:

- **History** stays with the old device.
- **Scripts, expressions and MQTT topics** that name the old device aren't rewritten. The preview and the result list them so you can change each by hand.
- **Settings of a plugin that doesn't tell homeCore which devices it names** aren't changed, and aren't listed. Change those on the plugin's page.
- The old device isn't deleted. Delete it yourself once you're happy.

### Devices named in a plugin's settings

Some plugins use other plugins' devices. From homeCore 0.3.29 these tell homeCore where, so the device's **Used by** list, the preview, the result and the question before a delete show those places under the plugin's name, and replacing the device changes them too:

| Plugin | What it names | When you replace the device |
|---|---|---|
| Thermostat (0.2.10) | Each thermostat's sensors and its switch | The thermostat reads the new sensor, or switches the new plug. A switch that is on is turned off before the new one is used; if the old switch is offline or already deleted it can't be turned off, and the preview and the result say so. A new sensor must report the temperature the thermostat reads, and a new switch must be a plug or switch that takes on and off; otherwise that place is refused and says why. |
| Matter (0.2.10) | The devices shared with other apps through the bridge | The new device is shared as the same part, with the same identity, so the other app should keep it where it is, with its room and automations. Only when both show as the same kind: a switch for a switch, a dimmable light for a dimmable light. A lock, garage door or other security device is never shared this way unless the old one was shared with that confirmation. If the new device is already shared, both are left as they are. |
| ESPresense (0.1.26) | The homeCore mode a time of day follows | The time of day follows the new mode. |

A place the plugin refuses stays on the old device, and the result lists it with the reason. Nothing else is held up.

A plugin that is stopped or doesn't answer in time is listed as **Could not be asked**: its settings may still name the old device. Start it and choose **Try again**, which changes only what still names the old device.

The thermostat keeps a replacement the way it keeps a change made on its page, and its settings file (`thermostat.toml`) still names the old device. If you edit that thermostat's entry in the file later, the file wins: put the new device's id there too. The thermostat's log says when it has gone back to the file's devices.

Changing a plugin's settings this way takes the same permission as changing them on the plugin's page. If you may replace devices but not change a plugin (the Matter bridge is for admins), its places are listed and left alone for an admin to finish.

Deleting a device doesn't change any plugin's settings. The question before the delete lists the plugins that name it, and they keep naming it afterwards. For a thermostat that means:

- **A deleted sensor.** While the sensor still reports, the thermostat still reads it. Once it has been quiet for two hours the thermostat turns its switch off (unless it is set to leave the switch alone) and raises an alert.
- **A deleted switch.** homeCore no longer passes commands to it, so the thermostat can't turn it on or off, and raises an alert that the switch doesn't respond.

So that a heater isn't left on, homeCore (0.3.29) turns a switch off before deleting it when a plugin says it switches it and it is on. The question before the delete says so. homeCore waits a few seconds for the switch to report off, and refuses every other command to it meanwhile: from the plugin, an automation, a scene or a rotation. An automation that tries shows the failed step, and why, in its history.

If homeCore can't confirm it is off (the switch is offline, doesn't answer, or you may delete devices but not command them), nothing is deleted and you are asked a second time: **may still be on**. Check the switch, then choose **Delete anyway**, or cancel and turn it off first. When you delete several devices at once, the others are deleted and these are asked about separately.

A plugin that is stopped can't say what it switches, so homeCore can't turn anything off for it. The question names it as **Could not be asked**.

Give the thermostat another device on its page, or replace the deleted device with a new one: that works after the delete too.

It goes one way, and there's no undo and no two-way swap. If the new device lacks an attribute or action that something uses, homeCore says so in the preview and asks you to confirm before going ahead. Something the old device couldn't do either is listed, and doesn't hold you up.

Over the API it is `POST /api/v1/devices/{id}/replace-with`, with a `/preview` beside it that changes nothing. Both need `devices:write`, `automations:write` and `scenes:write`.

```bash
curl -s -X POST http://localhost:8080/api/v1/devices/yolink.d88b4c01/replace-with/preview \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"to": "zigbee.0x00124b0029", "take_name": true, "take_room": true}' | jq
```

The old device may already be deleted: the automations its deletion turned off are turned on again. `POST /api/v1/automations/repoint` still works as before, and moves automations and rotations only.

## Bulk operations

### Move several devices to a room

```bash
curl -s -X PATCH http://localhost:8080/api/v1/devices \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": ["zwave.31", "zwave.32", "lutron.21"], "area": "garage"}' | jq
# → {"updated": 3, "not_found": []}
```

This sets `area_override` on each device, the same as a single edit. Pass `"area": null` to clear it on all of them.

### Delete several devices

```bash
curl -s -X DELETE http://localhost:8080/api/v1/devices \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": ["zwave.31", "zwave.32"]}' | jq
# → {"deleted": 2, "not_found": [], "affected_rules": ["Garage lights"]}
```

Rules are updated as for a single delete, and the devices are added to the removed list.

### Wipe all devices for one plugin

This removes every device whose `plugin_id` matches, with the same rule updates. The plugin stays registered, and it registers the devices it still knows about on its next sync. Use it to clear out stale devices left by plugin development or a changed plugin config.

```bash
curl -s -X DELETE http://localhost:8080/api/v1/plugins/plugin.hue/devices \
  -H "Authorization: Bearer $TOKEN" | jq
# → {
#     "deleted": 47,
#     "device_ids": ["hue.001788fffe6841b3_…", "hue.001788fffe6841b3_…", ...],
#     "affected_rules": ["Morning routine"]
#   }
```

These devices are not added to the removed list, which is why they can come back. It needs the `devices:write` scope.

## Device history

homeCore records attribute changes in SQLite (`data/history.db`) and keeps 30 days of them. `[storage] history_retention_days` in `homecore.toml` changes that, and `0` keeps everything.

```bash
# Last 24 hours (default)
curl -s "http://localhost:8080/api/v1/devices/thermostat.main/history" \
  -H "Authorization: Bearer $TOKEN" | jq

# Specific attribute, last 7 days
curl -s "http://localhost:8080/api/v1/devices/thermostat.main/history?attribute=temperature&from=$(date -u -d '7 days ago' +%Y-%m-%dT%H:%M:%SZ)" \
  -H "Authorization: Bearer $TOKEN" | jq

# Response shape (newest first)
# [{"attribute":"temperature","value":22.3,"recorded_at":"2026-03-28T14:00:00Z"}, ...]
```

| Parameter | Default | Description |
|---|---|---|
| `from` | 24 hours ago | RFC 3339 start time |
| `to` | now | RFC 3339 end time |
| `attribute` | all | Only this attribute |
| `limit` | 500 | Most rows read, at most 5000 |
| `max_points` | none | Reduce each attribute's series to at most this many points, keeping its shape |

`limit` counts rows read, newest first. Without `max_points`, a longer window gives you a shorter span of time, cut off wherever the limit fell. With `max_points`, each numeric series is downsampled so a week-long chart still shows its spikes, and if you leave `limit` out homeCore reads up to the 5000-row cap. A series that isn't numeric comes back whole. The `X-Total-Count` header is the number of rows read, and `X-Truncated` says whether the read hit its limit.

## Rooms (areas)

The API calls rooms areas. A room has a fixed `id`, the `name` as you typed it ("TV Room"), and a `slug` (`tv_room`). Devices name their room by slug in `area` and `area_override`. `aliases` holds other slugs that mean the same room: old names after a rename, and rooms merged into it. A bridge that still reports an old room name puts its devices in the right room. `device_ids` lists the devices in the room when you read it.

```bash
# List rooms
curl -s http://localhost:8080/api/v1/areas \
  -H "Authorization: Bearer $TOKEN" | jq

# Create a room (201, or 200 with the existing room of that name)
curl -s -X POST http://localhost:8080/api/v1/areas \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Living Room"}' | jq

# Rename a room (409 if another room has the name; merge instead)
curl -s -X PATCH http://localhost:8080/api/v1/areas/AREA_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Den"}' | jq

# Merge this room into another
curl -s -X POST http://localhost:8080/api/v1/areas/AREA_ID/merge \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"into": "OTHER_AREA_ID"}' | jq

# Set exactly which devices are in the room (a plain array of device IDs)
curl -s -X PUT http://localhost:8080/api/v1/areas/AREA_ID/devices \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '["lutron.21", "lutron.22"]' | jq

# Delete a room (204)
curl -s -X DELETE http://localhost:8080/api/v1/areas/AREA_ID \
  -H "Authorization: Bearer $TOKEN"
```

`PUT /areas/{id}/devices` replaces the room's list. Devices you add get an `area_override`. Devices you leave out are taken out of the room. Deleting a room takes its devices out of it. Reading rooms needs `areas:read`; changing them needs `areas:write`.

A room the plugin reports that homeCore doesn't have yet is created with the bridge's spelling. Rooms you named yourself are never renamed by a bridge.

Room changes emit `room_changed`, and deletes and merges emit `room_removed`. A device moving between rooms is a `device_metadata_changed` on the device. In the web app, **Settings › Rooms** manages rooms.

### Room on and Room off

```bash
# Turn every light in the room off, saving how they were
curl -s -X POST http://localhost:8080/api/v1/areas/AREA_ID/off \
  -H "Authorization: Bearer $TOKEN" | jq

# Bring them back
curl -s -X POST http://localhost:8080/api/v1/areas/AREA_ID/on \
  -H "Authorization: Bearer $TOKEN" | jq

# What Room off last saved (204 when nothing is saved)
curl -s http://localhost:8080/api/v1/areas/AREA_ID/saved-lights \
  -H "Authorization: Bearer $TOKEN" | jq
```

Room off saves each light's on state, brightness and color, plus which of the room's scenes were active, then turns every light off. Room on activates the saved scenes first, then turns on each saved light that a scene doesn't already cover. With nothing saved, Room on turns every light fully on. The saved state survives restarts and stays after Room on. Only the next Room off that finds a light on replaces it.

A light here is a device of type `light`, or one with `ui_hint` set to `light`. Hue rooms and zones (`group`), scenes, and a camera's own spotlight are left out. Both calls need `devices:command`, return what they did (`lights`, `scenes`, `commands` and whether they saved or used the saved state), and emit `room_lights_changed`. Rules can do the same with the `RoomOn` and `RoomOff` actions.

## Device IDs by plugin

A plugin's device ID is `<instance>.<local id>`: the plugin as homeCore
installed it (`hue` for `plugin.hue`), then an ID the plugin takes from the
device's permanent identity, never its name. A second install of a plugin is
an instance of its own (`zwave-2.5`). See
[Device IDs](../plugins/overview.md#device-ids).

| Plugin | Device ID pattern | Example |
|---|---|---|
| hc-hue (bridge) | `hue.{bridge_id}` | `hue.001788fffe6841b3` |
| hc-hue (light, room, zone, scene, sensor) | `hue.{bridge_id}_{resource_id}` | `hue.001788fffe6841b3_019f9c7b-e17d-4bf0-86c6-30610690fd62` |
| hc-yolink | `yolink.{device_id}` | `yolink.d88b4c01000e82eb` |
| hc-lutron (devices, Picos included) | `lutron.{integration_id}` | `lutron.21` |
| hc-lutron (scenes) | `lutron.scene_{main repeater id}_{button}` | `lutron.scene_1_5` |
| hc-lutron (timeclock events) | `lutron.tc_{timeclock_id}_{event}` | `lutron.tc_1_3` |
| hc-caseta | `caseta.{integration_id}`, `caseta.scene_{bridge id}_{button}` | `caseta.12`, `caseta.scene_1_3` |
| hc-zwave | `zwave.{node_id}` | `zwave.23` |
| hc-sonos | `sonos.{uuid}` | `sonos.rincon_347e5c3d12e401400` |
| hc-wled | `wled.{mac}` | `wled.20500d54366c` |
| hc-isy (devices and scenes) | `isy.{address}` | `isy.13_a6_99_1` |
| hc-reolink | `reolink.{serial}`, `reolink.{nvr serial}_{camera uid}` | `reolink.9527000abcdef01` |
| hc-ecowitt | `ecowitt.{sensor}[_{channel}]`, `ecowitt.gw_{mac}` | `ecowitt.temp_1` |
| hc-roku | `roku.{serial}` | `roku.yk00xf435811` |
| hc-nuheat | `nuheat.{serial}` | `nuheat.1499664` |
| hc-mysa | `mysa.{mysa id}` | `mysa.30c922dd87a8` |
| hc-weather | `weather.{place id}` | `weather.home` |
| hc-thermostat | `thermostat.{id}` | `thermostat.office_ac` |
| hc-zigbee | `zigbee.{IEEE address}` | `zigbee.00124b002502f089` |
| hc-esphome (board) | `esphome.{node name}` | `esphome.garage_board` |
| hc-esphome (a board's switch, light, sensor…) | `esphome.{node name}_{kind}_{object id}` | `esphome.garage_board_switch_relay` |
| hc-espresense | `espresense.person_{id}`, `espresense.room_{room}`, `espresense.node_{room}`, `espresense.time_of_day` | `espresense.room_office` |
| Timers | `core.timer_{name}` | `core.timer_garage_close` |
| Switches | `core.switch_{name}` | `core.switch_away_mode` |
| Other helpers | `core.{kind}_{name}` | `core.counter_guests` |
| Modes | `core.mode_{name}` | `core.mode_night` |

Parts in a local ID are lowercased, with anything outside `a-z`, `0-9`, `_`
and `-` turned into `_`. A Hue `resource_id` is the bridge's own resource ID,
a UUID. homeCore's own devices (helpers and modes) are in the `core`
instance, and a mode's ID is its device ID: rules, scripts, scenes and the
API all name night mode `core.mode_night`. An ID without an instance
(`mode_night`) is not a device ID, and homeCore refuses it wherever one is
needed.

### The move to `core.` IDs (0.3.5)

Before 0.3.5 homeCore's own devices had bare IDs (`mode_night`,
`timer_bathroom`, `switch_away_mode`). The first start of 0.3.5 moved each one
to `core.<old id>`, with its history, scenes, rotations, saved room lights and
alert rules, and rewrote the rule files, `modes.toml`,
`mode_definitions.json` and `glue.toml` that named it. It made a backup
first.

From 0.3.6 homeCore no longer does this. **An install older than 0.3.5 must
update to 0.3.5 first**, start it once, and then update further. Skipping it
leaves those devices under their old IDs, which homeCore no longer accepts:
modes and helpers in `modes.toml` and `glue.toml` are then left out, each with
a **config** alert naming the new ID to use.

## Media players

`media_player` is a built-in device type. A plugin can discover players and register them without any setup, and they then appear in `GET /api/v1/devices`, in `?device_type=media_player`, in rules that use `SetDeviceState`, and in scenes.

A Sonos player, for example, reports its playback `state`, `media_position`, `volume` and `muted`, what is playing (`media_title`, `media_artist`, `media_album`), its group, and the Sonos favorites and playlists it found. `GET /api/v1/devices/{id}/media/art` returns the current artwork. homeCore fetches it from the speaker and serves it from its own address, so a browser can load it over HTTPS or from outside the house.

Rules refer to a logical device such as `sonos.rincon_347e5c3d12e401400` instead of a speaker's address.
