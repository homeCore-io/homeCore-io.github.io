---
id: topic-mapper
title: Topic Mapper & Ecosystem Profiles
sidebar_label: Topic mapper
sidebar_position: 5
---

# Topic Mapper & Ecosystem Profiles

The topic mapper (`hc-topic-map`) lets MQTT devices that don't speak
homeCore's topic schema (Tasmota, Shelly, Zigbee2MQTT, or your own
firmware) work with homeCore without a dedicated plugin. A profile file
describes how to translate the device's native topics and payloads into
homeCore's canonical ones, and back again for commands.

This page is the reference for writing and debugging profiles. To set up
Tasmota, Shelly or Zigbee2MQTT devices in the app, see
[Devices That Speak MQTT](../devices/mqtt-devices.md).

---

## How it works

Core subscribes to every topic on the broker (`#`), so a profile turned on
later can take in its devices, and the app can list topics no profile took
in. `ProfileSet` (`crates/hc-core/src/profiles.rs`) holds the profiles
folder. The state bridge asks it for the current router on every message
and offers the message to the `EcosystemRouter` before its own handling:

1. The router compares the topic with the `state_topics` patterns of
   every loaded profile, then the `availability_topics` patterns. The
   first match wins, so of two entries with the same pattern only the
   first is ever used.
2. `{name}` placeholders in the pattern capture parts of the topic, such
   as `{device}`.
3. The payload is parsed as JSON (or kept as a scalar), `field_map`
   renames its keys, and `coerce` converts values to homeCore's units.
4. The result becomes the state (or availability) of the device
   `<instance>.<local id>`, exactly as if a plugin had published it to
   `homecore/devices/<instance>/<local id>/state`. The instance is the
   profile's (see [Profile structure](#profile-structure)) and the local ID
   comes from the topic (see [Pattern syntax](#pattern-syntax)).

A device the registry has not seen is created on its first state message,
so no registration step is needed. It belongs to the profile's instance
(`tasmota.kitchen` belongs to `tasmota`). When the
profile [says what the device is](#saying-what-a-device-is), it is registered
with that type and name, and gets the type's schema, so the app shows its
controls. Removing such a device in the app keeps it removed when it reports
again (it is listed under **Deleted** in Settings › Devices, to bring back).

Commands go the other way. A message on
`homecore/devices/<instance>/<local id>/cmd` that matches a `cmd_topics` source is translated and published to the
device's native topic instead of being handled as a plugin command.

---

## Activating a profile

Profiles live in the profiles folder, `config/profiles/` by default
(`[profiles] dir` in `homecore.toml`). homeCore loads every `.toml` file
there except `device-types.toml` (the device type catalog) and
`logins.toml` (device logins), and every `.rhai` file
([Rhai transforms](#rhai-transforms)). Several profiles can be on at once.

The four reference profiles are built into homeCore, so they are there to
turn on even in a Docker image. The usual way is the app: **Turn on** in
**Settings › Devices over MQTT** copies the profile into the folder, with
the type catalog and any transforms it uses. **Turn off** renames the file
to `<file>.off`, changes and all, so it can be turned on again. The
`/api/v1/mqtt` endpoints (admin) do the same for other clients.

By hand, copy a file out of `config/profiles/examples/`, which homeCore
never loads itself:

```bash
cp config/profiles/examples/tasmota.toml config/profiles/tasmota.toml
cp config/profiles/examples/zigbee2mqtt.toml config/profiles/zigbee2mqtt.toml
# Tasmota's dimmer commands use a Rhai transform:
cp config/profiles/examples/custom-transforms.rhai config/profiles/
```

A change made in the app applies at once, with no restart. After editing
files by hand, choose **Read the folder again** on the page (or
`POST /api/v1/mqtt/reload`), or restart homeCore. A file that doesn't load
is logged ("Ecosystem profile … does not load") and listed in the app
with its error; the other profiles still load.

---

## Profile structure

A profile is a TOML file with an `[ecosystem]` block (`name`, and an
optional `instance` and `description`), three optional arrays,
`[[ecosystem.state_topics]]` (inbound state),
`[[ecosystem.availability_topics]]` (inbound availability) and
`[[ecosystem.cmd_topics]]` (outbound commands), and an optional
`[ecosystem.devices]` table that [says what a device is](#saying-what-a-device-is).

A profile is an instance of its own, as an installed plugin is. Its devices
are `<instance>.<local id>` and their topics are in its branch,
`homecore/devices/<instance>/…`. `instance` defaults to `name`; set it when
the name isn't a usable instance or you want a shorter one (the Zigbee2MQTT
profile is `name = "zigbee2mqtt"`, `instance = "z2m"`, which keeps it out of
the Zigbee plugin's `zigbee`). An instance is
`a-z`, `0-9` and `-`, starts with a letter, and can't be `core`.

A profile from before device IDs carried an instance set `prefix` (such as
`prefix = "tasmota_"`). homeCore no longer loads one: the app and the log
say the profile doesn't load and what to change. Remove `prefix`, write
`device_id` templates as local IDs, and write command sources in the
profile's branch.

### Minimal example

```toml
[ecosystem]
name        = "myfirmware"
description = "Custom firmware devices"

[[ecosystem.state_topics]]
pattern = "myfirmware/{device}/status"

  [ecosystem.state_topics.field_map]
  relay = "on"
  temp  = "temperature"

  [ecosystem.state_topics.coerce]
  on = "onoff_to_bool"    # "ON"/"OFF" → true/false
```

This maps every `myfirmware/<name>/status` topic to the device
`myfirmware.<name>`, renaming `relay` to `on` and `temp` to `temperature`
and converting `on` to a boolean.

---

## Pattern syntax

Patterns are matched segment by segment, and a topic must have exactly as
many segments as the pattern.

| Syntax | Meaning |
|---|---|
| `{device}` | Captures one whole segment under the name `device` |
| `shelly_{device}`, `{id}_x`, `switch:{switch_id}` | Captures the part of one segment between a literal prefix and/or suffix |
| Literal text | Must match exactly |

Any name works in braces, and a pattern can capture several. MQTT
wildcards (`+`, `#`) are not supported in patterns; a `+` is matched as
literal text.

The local ID defaults to the `device` capture (or `nodeId`, or else the
first capture). It is made lower case, and anything other than `a-z`, `0-9`
and `-` becomes `_` (`:`, a space, `/`). A topic whose local ID comes out
empty or longer than 64 characters is logged and not taken in.

| Pattern | Topic | Captured `{device}` | homeCore device ID (instance `t`) |
|---|---|---|---|
| `stat/{device}/POWER` | `stat/kitchen/POWER` | `kitchen` | `t.kitchen` |
| `zigbee2mqtt/{device}` | `zigbee2mqtt/Living Room Light` | `Living Room Light` | `t.living_room_light` |
| `devices/{device}/sensors/data` | `devices/esp32-01/sensors/data` | `esp32-01` | `t.esp32-01` |

### Choosing the device ID

Set `device_id` on a state topic to build the local ID from a template
instead. It may use any capture. Write only the local ID: the profile's
instance goes in front of it, and a template with an instance in it is
refused.

```toml
[[ecosystem.state_topics]]
pattern   = "{device}/status/switch:{switch_id}"
device_id = "{device}_switch_{switch_id}"
```

Several topics can feed one device by giving them the same `device_id`;
partial updates merge (see below).

---

## State topics

### Field map

`field_map` renames JSON keys from the device's names to homeCore's
shared vocabulary (`on`, `brightness_pct` 0 to 100, `color_temp` in
kelvin, `open`, `occupied`, `battery_pct`, temperatures in °C, and so
on). Convert the device's scale with `coerce` (below) so the published
value is in the shared unit.

```toml
[ecosystem.state_topics.field_map]
state        = "on"           # Z2M "state" → homeCore "on"
brightness   = "brightness_pct"  # renamed; scale converted by coerce below
temperature  = "temperature"  # pass-through
POWER        = "on"           # Tasmota "POWER" → homeCore "on"
"ENERGY.Power" = "power_w"    # nested path using dot notation
```

When a `field_map` is present, only the keys it lists are kept, and
everything else in the payload is dropped. With no `field_map` at all,
every key passes through under its original name, and no coercions are
applied.

### Nested paths

Use dot notation to pull values out of nested JSON:

```toml
"ENERGY.Power"   = "power_w"    # { "ENERGY": { "Power": 45.2 } } → { "power_w": 45.2 }
"AM2301.Temperature" = "temperature"
```

### Scalar payloads

Many devices publish one bare value per topic (`on`, `57.3`). Set
`attribute` to wrap the value under that name. The other scalar options
then apply in this order:

| Field | Effect |
|---|---|
| `attribute` | Wrap the payload as `{ "<attribute>": value }`. It may use captures. |
| `coerce_scalar = true` | Turn a string into a bool, integer or float where it looks like one |
| `coerce` | Applied to the wrapped attribute by name |
| `value_map` | Replace specific values, looked up by their string form (`"1" = true`) |

```toml
[[ecosystem.state_topics]]
pattern   = "shellies/{device}/relay/0"
attribute = "on"
  [ecosystem.state_topics.coerce]
  on = "01_to_bool"
```

### Full or partial updates

A topic's reading merges into what the device already reports: Tasmota's
`POWER` and `SENSOR` topics feed one device, and neither wipes what the other
said. Set `partial = false` on a JSON topic that carries the device's whole
state, for keys it leaves out to be dropped. (Before homeCore 0.1.128 a JSON
topic replaced the whole state unless it said `partial = true`.)

A message with nothing in it (a retained topic cleared) changes nothing, and
neither does one with nothing the `field_map` maps. A value a coercion can't
read is left out: Zigbee2MQTT's `"state": "LOCK"` says nothing about `on`.
A command that doesn't set a topic's `attribute` publishes nothing to it.

### Saying what a device is

A device a profile creates has readings and nothing else: no type, so no
schema, and the app can show what it reports but offers no controls for it.
Say what it is, and homeCore registers it with that type and gives it the
type's schema from the device type catalog (`device-types.toml` in the
profiles folder), as it does for a plugin's devices:

```toml
[[ecosystem.state_topics]]
pattern     = "stat/{device}/POWER"
attribute   = "on"
device_type = "switch"            # every device on this topic is a switch
name        = "Plug {device}"     # the name homeCore shows; {var} works

# One device, by its local ID (tasmota.hall). Wins over the topic, field by field.
[ecosystem.devices.hall]
device_type = "dimmer_light"
name        = "Hall lights"
```

- `device_type` on a state topic suits ecosystems with a topic per kind of
  device (a relay topic, a roller topic). Where one topic carries every kind,
  as Zigbee2MQTT's does, list devices under `[ecosystem.devices]` instead.
- Give a device's type on one of its topics, or in `[ecosystem.devices]`;
  two topics that disagree would retype it back and forth.
- `name` is the name homeCore shows. A rename in the app is kept separately
  and still wins. Without a `name`, a new device is named by its ID.
- The type has to be in the catalog. Copy `device-types.toml` from
  `config/profiles/examples/` into the profiles folder with the profile.
  homeCore says at startup when a profile names a type the catalog doesn't
  have, or when there is no catalog.
- A device created before its profile said what it was gets the type on its
  next report. One someone removed stays removed.

---

## Coerce (type conversions)

`coerce` applies a named conversion to a value. On state topics it is
keyed by the homeCore attribute name, after renaming. A conversion that
fails on a mapped key is logged and the raw value is kept.

```toml
[ecosystem.state_topics.coerce]
on           = "onoff_to_bool"    # "ON"/"OFF" → true/false
brightness_pct = "pct255_to_100"  # 0 to 255 integer → 0 to 100 percentage
color_temp   = "mired_to_kelvin"  # mired → Kelvin
battery_pct  = "scalar_int"       # ensure integer type
```

| Coerce name | Input | Output |
|---|---|---|
| `onoff_to_bool` | `"ON"` / `"OFF"` (any case) | `true` / `false` |
| `bool_to_onoff` | `true` / `false` | `"ON"` / `"OFF"` |
| `01_to_bool` | `"1"` / `1` | `true`, anything else `false` |
| `bool_to_01` | `true` / `false` | `"1"` / `"0"` |
| `scalar_bool` | `"true"` / `"false"` string (any case) | `true` / `false` |
| `open_close_to_bool` | `"open"` / `"close"` or `"closed"` | `false` / `true` (contact convention: closed is `true`) |
| `scalar_int` | Number or numeric string | Integer (floats truncated) |
| `scalar_float` | Number or numeric string | Float |
| `scalar_auto` | String | Bool, integer or float where it parses as one, otherwise unchanged |
| `pct255_to_100` | 0 to 255 | 0 to 100, rounded |
| `pct100_to_255` | 0 to 100 | 0 to 255, rounded |
| `pct254_to_100` | Zigbee's 0 to 254 level | 0 to 100 to one decimal (on at the lowest level never reads 0) |
| `pct100_to_254` | 0 to 100 | 0 to 254 (above 0 never sends 0) |
| `mired_to_kelvin` | Mired | Kelvin |
| `kelvin_to_mired` | Kelvin | Mired |
| `invert_bool` | `true` / `false` | `false` / `true` (a contact that reports `true` when closed → `open`) |
| `lock_to_bool` | `"LOCK"` / `"locked"` | `true`, anything else `false` |
| `bool_to_lock` | `true` / `false` | `"LOCK"` / `"UNLOCK"` |
| `hvac_action_words` | `"heat"`, `"pending_heat"`, `"preheating"` / `"cool"`, `"pending_cool"` / `"fan_only"`, `"fan"` / `"dry"` | `"heating"` / `"cooling"` / `"fan"` / `"drying"` (other words pass through) |
| `uppercase` | `"toggle"` | `"TOGGLE"` |
| `ms_to_secs` / `secs_to_ms` | Milliseconds / seconds | Seconds / milliseconds |

With the device's values converted to the shared units, automations and
the app treat a mapped device like any plugin's.

---

## Availability topics

```toml
[[ecosystem.availability_topics]]
pattern   = "tele/{device}/LWT"
payload   = "raw_string"          # treat payload as a plain string (not JSON)

  [ecosystem.availability_topics.value_map]
  Online  = true
  Offline = false
```

`payload` can also be `"raw_bool"`, for payloads that are literally
`true` or `false`. For JSON availability payloads, name the field to read:

```toml
[[ecosystem.availability_topics]]
pattern    = "zigbee2mqtt/{device}/availability"
json_field = "state"               # extract .state from JSON payload

  [ecosystem.availability_topics.value_map]
  online  = true
  offline = false
```

An availability topic is for every device of the profile it speaks for:
the one with the topic's own ID (the instance and `{device}`), and those the
profile's state topics make with a `device_id` that uses the same capture.
`shellies/sh1/online` is for `shelly-gen1.sh1_relay0` and `shelly-gen1.sh1_relay1`.
It makes no device: a device appears with its first reading.

---

## Command topics (outbound)

`cmd_topics` translate homeCore commands back into the device's native
topic and format.

```toml
[[ecosystem.cmd_topics]]
source    = "homecore/devices/tasmota/{device}/cmd"
target    = "cmnd/{device}/POWER"
attribute = "on"                   # extract only "on" from the cmd JSON

  [ecosystem.cmd_topics.coerce]
  on = "bool_to_onoff"             # true → "ON", false → "OFF"
```

`source` uses the same pattern syntax as `state_topics`, and `target` can
use its captures. When a `SetDeviceState` action publishes to
`homecore/devices/tasmota/kitchen/cmd`, the mapper captures
`device=kitchen`, takes the `on` attribute, coerces it and publishes
`"ON"` to `cmnd/kitchen/POWER`.

Without `attribute`, the whole command object is sent as JSON, with keys
renamed by the command's own `field_map` (homeCore name → device key).
In `cmd_topics`, a coercion is looked up by homeCore's attribute name
first, then by the device's key. That lets two attributes that go to the
same key convert differently: Zigbee2MQTT's `state` takes both `on`
(`bool_to_onoff`) and `locked` (`bool_to_lock`).

For Shelly Gen2 devices, `rpc_method` (and `rpc_id`) wrap the command as
a JSON-RPC call; see `shelly-gen2.toml`.

---

## Rhai transforms

`state_topics` and `cmd_topics` both accept a `transform` naming a Rhai
function, for payloads that `field_map`, `attribute`, `value_map` and
`coerce` can't express. homeCore loads every `.rhai` file in the profiles
directory at startup, beside the profiles, and calls the function with the
raw payload as a string.

```rust
// config/profiles/my-transforms.rhai
fn kitchen_power(payload) {
    #{ on: payload == "ON" }
}
```

- **Return a string** to publish it as it is, or **a map** to publish it as
  JSON. A number or bool is published as its text. Returning nothing is an
  error, and the message isn't translated.
- On a **state topic** the result then goes through the topic's
  `field_map` and `coerce` like any payload. On a **command topic** it is
  published as it is.
- `parse_json(text)` reads JSON into a map, and `map.to_json()` writes one.
  `print()` and `debug()` go to homeCore's log (`hc_topic_map::rhai`).
- Each file compiles on its own. One that doesn't is logged and skipped,
  as a profile that doesn't parse is, and only its functions are lost. A
  function defined in two files is taken from the later file in name
  order, with a warning.
- At startup homeCore warns about any `transform` that names no loaded
  function. Scripts are read again whenever the profiles folder is, so a
  change applies after **Read the folder again** or a restart.
- A transform runs at most 100,000 operations and 16 nested calls, so a
  mistaken loop stops instead of holding up the router.

Before v0.1.121 homeCore loaded no scripts, and every topic with a
`transform` failed with "Rhai transform … called but no script loaded".

The example profiles' transforms are in
`config/profiles/examples/custom-transforms.rhai`. Copy it with the
profiles that use it.

---

## Reference profiles

Four reference profiles ship in `config/profiles/examples/`, along with
the example `device-types.toml` catalog.

### `tasmota.toml`

Single relay, dual relay, power monitoring (Sonoff Pow, Sonoff S31,
Gosund SP111 and similar), temperature and humidity sensors (AM2301,
DHT22, SHT3x, DS18B20), and dimmer control. Availability via LWT
(`tele/{device}/LWT`).

Device IDs: `tasmota.{topic_name}`, where the topic name is set in the
Tasmota console with `Topic mydevice`, and `tasmota.{topic_name}_relay1` and
`_relay2` for a dual relay. Every relay is a `switch`; name a dimmer's type
under `[ecosystem.devices]`.

`tele/{device}/SENSOR` is one entry that maps both the power monitoring
and the temperature and humidity fields, and `stat/{device}/RESULT` is
one entry that maps `POWER` and the dimmer fields (`Dimmer`, `CT`,
`Color`). Only the first match is used, so keep one entry per topic.

Commands: a relay's or dimmer's whole command goes out as one Backlog
message (`POWER ON; Dimmer 80; CT 333`) through the
`homecore_cmd_to_tasmota_backlog` transform in `custom-transforms.rhai`,
and dual relays get `POWER1` and `POWER2`. The relay entries come before
the general one, so `tasmota.{device}_relay1` goes to
`cmnd/{device}/POWER1`.

### `shelly-gen1.toml`

Every original-firmware (Gen1) Shelly on the `shellies/` topic prefix:
relays, rollers, dimmers and bulbs, metering, inputs, and more.

Device IDs: `shelly-gen1.{device}_relay{n}`, `shelly-gen1.{device}_roller{n}`,
`shelly-gen1.{device}_light{n}` and so on, where `{device}` is the Shelly's
MQTT ID made lower case (`shelly1-AABBCC` becomes `shelly1-aabbcc`).

### `shelly-gen2.toml`

Shelly Plus, Pro and Mini devices (Gen2 and Gen3), which use an RPC-based
topic schema that differs from Gen1's.

Device IDs: `shelly-gen2.{device}_switch_{n}`, `shelly-gen2.{device}_light_{n}`,
`shelly-gen2.{device}_cover_{n}`, `shelly-gen2.{device}_sensor` and similar.

### `zigbee2mqtt.toml`

Maps Zigbee2MQTT attributes to homeCore's shared names:
lights (`on`, `brightness_pct` from Zigbee's 0 to 254, `color_temp` in
kelvin, `color_xy`; commands also take `color_rgb`, `transition_ms` and
`{"action": "toggle"}`), sensors (`temperature`, `humidity`, `pressure`,
`illuminance`, `occupied`, `open`, `water_detected`, `battery_pct`,
`tampered`, `co2`), power monitoring, covers (`position`, `tilt_pct`),
locks (`locked`), thermostats (`temperature`, `heat_setpoint`,
`cool_setpoint`, `hvac_mode`, `hvac_action`, `fan_mode`) and signal
quality. Availability via the `{device}/availability` JSON payload.

This profile is the light way to take in a Zigbee2MQTT you already run.
The [Zigbee plugin](../plugins/zigbee.md) does much more: it can run
Zigbee2MQTT for you, types every device by itself, and brings pairing,
the network map and Zigbee2MQTT's settings into homeCore.

Device IDs: `z2m.{z2m_friendly_name}` (the profile's instance is
`z2m`). Use lower-case, underscored names in Z2M for clean IDs. Every kind of device shares one topic, so give each device its type
under `[ecosystem.devices]`; the profile's end has an example.

---

## Writing a new profile

1. Create `config/profiles/examples/my-ecosystem.toml`.
2. Define the `[ecosystem]` block with `name` and `description`, and
   `instance` if the name isn't the instance you want.
3. Add one `[[ecosystem.state_topics]]` entry per distinct topic the
   device publishes. Rename keys with `field_map` (remembering that
   unlisted keys are dropped) or wrap scalars with `attribute`, and
   convert values with `coerce`.
4. Add `[[ecosystem.availability_topics]]` if the device publishes an
   availability or LWT topic.
5. Add `[[ecosystem.cmd_topics]]` for each command the device accepts,
   mapping `homecore/devices/<instance>/{device}/cmd` to the device's
   command topic. A source outside the profile's branch is refused.
   Then [say what the devices are](#saying-what-a-device-is), so they get a
   schema and the app shows their controls.
6. Test it on a sandbox homeCore, not the house. Paste it into the
   sandbox app's profile editor and use **Try it** on a message, or copy
   it into the sandbox's `config/profiles/`, read the folder again, and
   watch the log.

   ```bash
   RUST_LOG=info,hc_topic_map=debug,hc_core::state_bridge=debug cargo run -p homecore -- --home /tmp/hc-dev
   ```

   `hc_topic_map` logs each matched state, availability or command topic
   with the resulting device ID. `hc_core::state_bridge` logs topics that
   matched no profile and any router errors.

7. Add a test beside the existing ones in `crates/hc-topic-map/` (the
   router's unit tests load every example profile, and
   `tests/shelly_profiles.rs`, `tests/tasmota_profile.rs` and
   `tests/zigbee2mqtt_profile.rs` check real topics end to end), then commit the file to
   `config/profiles/examples/`. To offer it in the app's list of
   ecosystems, also add it to `PROFILES` in
   `crates/hc-topic-map/src/shipped.rs`.

---

## Debugging topic mapper issues

```bash
# Matches, unmatched topics and router errors
RUST_LOG=info,hc_topic_map=debug,hc_core::state_bridge=debug cargo run -p homecore

# Run topic mapper tests
cargo test -p hc-topic-map
cargo test -p hc-topic-map -- --nocapture
```

Common problems:

| Symptom | Cause | Fix |
|---|---|---|
| Device never appears | The pattern doesn't match the topic (often a different number of segments) | Turn on `hc_core::state_bridge=debug` and look for "No ecosystem profile match" lines |
| Profile not loaded | File is in `examples/`, ends in `.off`, or doesn't parse | The app lists a file that doesn't load with its error; the log says "Ecosystem profile … does not load". "Loaded N ecosystem profiles" gives the count |
| Attributes missing | `field_map` is present and the key isn't in it | Add the key to `field_map`, or remove `field_map` entirely for full passthrough |
| `on` attribute is a string, not a bool | Missing `coerce` | Add `on = "onoff_to_bool"` to `[coerce]` |
| Commands not reaching device | `source` pattern wrong or attribute name mismatch | Check that `source` matches the device's command topic, `homecore/devices/<instance>/<local id>/cmd`, exactly |
| Profile doesn't load: "`prefix = …` is gone" | The profile is from before device IDs carried an instance | Remove `prefix`; write `device_id` templates as local IDs and command sources as `homecore/devices/<instance>/…/cmd` |
| "Rhai transform … called but no script loaded", or a startup warning that a transform names no function | No `.rhai` file in the profiles directory defines it, or the file failed to compile | Check the startup log for "Loaded N Rhai transform functions" or "does not compile"; see [Rhai transforms](#rhai-transforms) |
