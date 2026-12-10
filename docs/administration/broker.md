---
id: broker
title: MQTT Broker
sidebar_label: MQTT Broker
sidebar_position: 3
---

# MQTT Broker

This page covers the MQTT broker that homeCore, its plugins and your MQTT
devices talk through: where it listens, who may log in, and how to swap
it for an external Mosquitto.

homeCore embeds an MQTT broker ([rumqttd](https://github.com/bytebeamio/rumqtt))
that starts with the server, with no separate broker to run.

**The recommended broker is an external Mosquitto.** homeCore keeps its own
logins there and gives each plugin only its own topics and devices. It is
also slightly the fastest: about 0.65 ms from a device report to the
command its rule sends, against about 0.85 ms on the embedded broker,
measured on one machine. See
[External Mosquitto deployment](#external-mosquitto-deployment).

The embedded broker checks logins, and from the moment it asks for them
(see [Logins](#logins)) it also checks which topics each plugin, runtime and
device login uses, with the same rules homeCore sets on Mosquitto. It does
not check the topics of a `[[broker.clients]]` entry. It suits one host on a
trusted network.

| Mode | Login checked | Topic rules enforced | When to use |
|---|---|---|---|
| External Mosquitto (recommended) | yes | yes, per plugin | Any install, and always with containers, remote plugins or third-party code |
| Embedded rumqttd (default) | yes, once any client is listed | yes, per plugin, for the logins homeCore makes | One host, trusted network, nothing else to run |

To see who is connected to the embedded broker, or to refuse a connection
that keeps taking a plugin's place, see
[When something's wrong](./troubleshooting#who-is-connected-to-the-broker).
That view isn't available with an external broker: ask the broker.

## Listeners

| Key | Default | Notes |
|---|---|---|
| `host` | `"0.0.0.0"` | Address every listener binds to. The shipped `homecore.toml` sets `"127.0.0.1"` |
| `port` | `1883` | MQTT v3.1.1, plain text. homeCore's own client connects here on `127.0.0.1` |
| `v5_port` | `1884` | A second listener for MQTT v5 devices, such as Shelly Plus and Pro. `0` turns it off |
| `tls_port` | unset | Optional TLS listener. Needs `cert_path` and `key_path` |

None of these open when `external_url` is set, because the embedded broker
doesn't start.

## Topics

homeCore and its plugins use this layout:

```
# Device state (plugin to homeCore)
homecore/devices/{instance}/{local_id}/state            retained, full state JSON
homecore/devices/{instance}/{local_id}/state/partial    JSON merge patch (frequent updates)

# Commands (homeCore to plugin), and how each went
homecore/devices/{instance}/{local_id}/cmd              {"brightness_pct":50} or {"action":"toggle"}
homecore/devices/{instance}/{local_id}/cmd/result       {"ok":true}

# Availability (retained)
homecore/devices/{instance}/{local_id}/availability     "online" | "offline"

# Device schema and device alerts
homecore/devices/{instance}/{local_id}/schema           JSON Schema
homecore/devices/{instance}/{local_id}/alerts

# Plugin registration
homecore/plugins/{plugin_id}/register         capability payload

# Events (homeCore to any subscriber)
homecore/events/{event_type}                  rule_fired, scene_activated, ...

# System (homeCore to plugins, retained)
homecore/system/tz                            the house's IANA time zone
homecore/system/location                      the house's coordinates
```

A plugin's device ID is `{instance}.{local_id}`, such as `lutron.72`, and
its topics are in its plugin's branch: `homecore/devices/lutron/72/state`.
`{instance}` is the plugin as homeCore installed it (`lutron` for
`plugin.lutron`). See [Device IDs](../plugins/overview.md#device-ids).

<!-- TRANSITION(plugin-identity) -->
A device whose ID has no instance, such as homeCore's own `mode_night` or one
from a plugin on an older SDK, still uses the flat topics
(`homecore/devices/mode_night/state`). homeCore sends a command for a device
with an instance on its flat topic as well, for plugins that haven't moved
yet. The embedded broker accepts the flat topics until a later release; an
external Mosquitto doesn't (see
[External Mosquitto deployment](#external-mosquitto-deployment)).

Plugins also use more topics under `homecore/plugins/{plugin_id}/`,
including `status`, `heartbeat`, `logs`, `capabilities`, `alerts`,
`manage/cmd`, `manage/response` and `commands/{request_id}/events`. The
plugin SDKs handle those. `{plugin_id}` is the full id, such as
`plugin.hue`.

Devices that speak MQTT themselves (Tasmota, Shelly, Zigbee2MQTT) use
their own topics. Since v0.1.126 homeCore listens to every topic on the
broker, so it can show what no ecosystem takes in. See
[Devices that speak MQTT](../devices/mqtt-devices.md).

## Without credentials (loopback only)

With no `[[broker.clients]]` entries, the broker accepts any connection
with no login. homeCore allows that only when the broker listens on
loopback:

```toml
[broker]
host = "127.0.0.1"
port = 1883
```

The shipped config does this. It suits one machine running homeCore and
its plugins.

If `host` is anything else (including the default `0.0.0.0`) and there
are no `[[broker.clients]]` entries, homeCore refuses to start and says
how to fix it: bind to `127.0.0.1` or add credentials. If you have
isolated the network some other way and accept the risk, the environment
variable `HC_ALLOW_ANONYMOUS_REMOTE_BROKER=1` lets it start, with an error
in the log.

## Opening the broker to the network

A [plugin runtime](../plugins/runtimes) in a container or on another
computer has to reach the broker. When the broker only listens on
loopback, **Settings › Plugins › Plugin runtimes** says "Runtimes can't
reach the broker yet" and offers **Open the broker to the network**.
Confirming it (**Open and restart**):

- sets `[broker] host = "0.0.0.0"` in `homecore.toml`, keeping its
  comments;
- adds an `internal.core` entry to `[[broker.clients]]` with a random
  password, if there are no client entries yet;
- restarts homeCore, after which every connection needs a login.

It needs `plugins:write`, is recorded as `broker.opened_to_network`, and
works only when homeCore was started with `--config`. Otherwise, set the
same two things by hand and restart. The API versions are
`GET /api/v1/plugin-runtimes/broker` (where the broker listens and whether
the network can reach it) and `POST /api/v1/plugin-runtimes/broker/open`.

## Logins

When `[[broker.clients]]` has one or more entries, the broker asks every
connection for a username and password. It accepts:

1. any `[[broker.clients]]` entry, with `id` as the username;
2. a plugin listed in `[[plugins]]`, or installed or placed by homeCore,
   using the `plugin_id` and `password` from the `[homecore]` table of its
   own config file;
3. a plugin runtime, with its plugin id and the key homeCore made when the
   runtime was added;
4. a device login made in **Settings › Devices over MQTT** (since
   v0.1.126). See [Device logins](#device-logins).

Logins 2 to 4 are checked against homeCore's current state. A plugin's
login works as soon as it is installed and stops when it is removed, and
you don't need a `[[broker.clients]]` entry for each plugin. Add one only
for clients homeCore doesn't know about, such as a script or a plugin you
start yourself. A plugin you start yourself also needs that entry to get
its REST key (see [Plugin keys](./users-auth.md#plugin-keys)).

```toml
[broker]
host = "0.0.0.0"
port = 1883

# Required as soon as any client is listed: homeCore's own login
[[broker.clients]]
id       = "internal.core"
password = "a-strong-random-password"
allow_pub = ["homecore/#"]
allow_sub = ["homecore/#"]

# A client homeCore doesn't start, such as a script
[[broker.clients]]
id       = "script.energy"
password = "another-strong-password"
allow_pub = ["homecore/devices/+/state"]
allow_sub = ["homecore/devices/+/cmd"]
```

In `allow_pub` and `allow_sub`, `+` and `#` stand for whole topic levels
only: `energy_+` is the literal text `energy_+` and matches nothing, so
`hc-cli` refuses to export it.

homeCore's own client connects as `internal.core`, so that entry is
required once any client is listed. The passwords sit in plaintext in
`homecore.toml`, so protect the file.

A plugin's own config carries its login:

```toml
[homecore]
broker_host = "127.0.0.1"
broker_port = 1883
plugin_id   = "plugin.hue"
password    = "hue-plugin-password"
```

homeCore writes this table, with a random password, when it installs a
plugin.

:::note What the embedded broker checks
Once it asks for logins, the embedded broker checks every publish and
subscription of a plugin, runtime or device login against the same rules
homeCore sets on Mosquitto (see the table under
[External Mosquitto deployment](#external-mosquitto-deployment)). A refused
plugin gets a `refused` alert. It doesn't check `[[broker.clients]]`
entries: their `allow_pub` and `allow_sub` record intent, and `hc-cli`
exports them to an external broker's ACL.
:::

### Device logins

A device such as a Tasmota plug or Zigbee2MQTT gets its own login from its
ecosystem's **Logins** tab in **Settings › Devices over MQTT** (admins
only). homeCore makes the password and shows it once. The logins are kept
in `logins.toml` in the profiles folder, each password hashed.

- A login works the moment it is made.
- **New password** or **Remove** shuts the old one out and pushes a device
  connected with it off the broker.
- A device login can't use a client id that homeCore, a plugin or a
  `[[broker.clients]]` entry uses, and its user name can't start with
  `plugin.`, `internal.` or `core.`.

A device login may use any topic except homeCore's own (`homecore/…`), on
either broker. On an external Mosquitto, homeCore adds the login there when
it is made.


## External Mosquitto deployment

Since v0.2.0 homeCore keeps its own logins in Mosquitto and sets each
plugin's topic permissions there, through Mosquitto's dynamic-security
plugin. You set up Mosquitto once, from files `hc-cli` writes; after that,
installing or removing a plugin, adding a runtime or making a device login
needs nothing more on the broker.

To run homeCore against an external broker, set `external_url`, in
`homecore.toml` or on **Settings › Configuration**, and give homeCore its
own login:

```toml
[broker]
external_url = "mqtt://192.168.1.20:1883"

[[broker.clients]]
id       = "internal.core"
password = "a-strong-random-password"
allow_pub = ["#"]
allow_sub = ["#"]
```

When `external_url` is set:

- The embedded broker doesn't start, so `host`, `port`, `v5_port` and the
  TLS settings are unused.
- homeCore's own client logs in to that address as `internal.core`, with
  the password from that entry. Without the entry it connects with no
  login, which a Mosquitto with anonymous access off refuses.
- At start, homeCore checks that the broker answers dynamic-security
  commands and brings it in line: a login for every plugin listed in
  `[[plugins]]` or installed or placed by homeCore (with the password in
  its own config), each plugin's permissions, and no login homeCore made
  that it no longer has. The log says
  `Mosquitto logins: the broker matches homeCore`.
- While it runs, homeCore follows `config/plugins` (installs, removals,
  password changes) and adds runtime keys and device logins as they are
  made.
- Plugins homeCore installs after the change get that address in their
  settings. Plugins already installed keep the `broker_host` and
  `broker_port` in their own config: point each one at the external broker.
- A broker without dynamic security (or EMQX) works as before: homeCore
  logs a warning, and you add every plugin's login to it yourself.

What each plugin may do on Mosquitto (the embedded broker checks the same):

| | A plugin | A device login |
|---|---|---|
| Its own `homecore/plugins/<plugin_id>/#` | publish, subscribe | no |
| Report its devices (`state`, `state/partial`, `availability`, `schema`, `alerts`, `cmd/result`) | in its own branch, `homecore/devices/<instance>/…` | no |
| Receive its devices' commands | in its own branch | no |
| Read any device's `state`, `state/partial`, `availability` and `schema` | yes | no |
| Receive another plugin's commands | no | no |
| Topics outside `homecore/` | no | yes |

A device whose ID has an instance (`lutron.72`) belongs to that plugin, and
its topics are in that plugin's branch, so the permissions never name a
device. homeCore keeps two roles for plugins in Mosquitto's dynamic
security:

- `hc.plugin.<plugin_id>` (for example `hc.plugin.plugin.hue`), one per
  plugin or runtime: its own `homecore/plugins/<plugin_id>/` topics, events,
  the system topics, and its branch, `homecore/devices/<instance>/+/…`.
- `hc.devices.read`, shared by every plugin: any device's state,
  availability and schema, never a command.

A device being added or removed changes neither role, so no plugin is
disconnected for it; only installing or removing a plugin touches its own
login. homeCore also refuses a registration of another plugin's device and
raises a `refused` alert, on either broker.

<!-- TRANSITION(plugin-identity) -->
Mosquitto doesn't allow the flat device topics
(`homecore/devices/<id>/state`), because they can't be told apart by plugin
without a rule per device. A plugin built on an SDK from before device IDs
had an instance works only with the embedded broker: update every plugin
before moving to Mosquitto. Earlier versions of homeCore kept a role per
plugin listing each of its devices (`hc.owned.<plugin_id>`) and a shared
`hc.devices.any`; the first start of this version removes them.

Runtime keys and device-login passwords are kept by homeCore only as
hashes, so they reach Mosquitto only when they are made. If Mosquitto's
data is lost, homeCore says which ones are missing at start: make each a
new key or password.

The port defaults to 1883 when the URL leaves it out. `tcp://host:port`
and a bare `host:port` work too. homeCore refuses to start with
`mqtts://` or `ssl://`, because its own MQTT client has no TLS. Use
`mqtt://` on a trusted network, or a TLS proxy on the same host.

`external_url` needs v0.1.97 or later. Earlier versions ignored it,
always started the embedded broker, and connected to `127.0.0.1`.

### Generate the Mosquitto files

```bash
hc-cli broker generate-mosquitto-config \
  --config /etc/homecore/homecore.toml \
  --out-dir ./mosquitto-config
```

`--config` defaults to `config/homecore.toml` and `--out-dir` to
`mosquitto-config`. `--listener-port` (default 1883) sets the port in
`mosquitto.conf`, and `--force` overwrites existing files.

It writes three files:

- `mosquitto.conf`: a listener with anonymous access off, the password
  and ACL files, the dynamic-security plugin (its state in
  `/mosquitto/data/dynamic-security.json`), and `set_tcp_nodelay true`.
- `aclfile`: one block per `[[broker.clients]]` entry. `allow_pub`
  patterns become `topic write …` and `allow_sub` patterns become
  `topic read …`. `internal.core` always gets `readwrite` on `#`,
  `$SYS/#` and `$CONTROL/dynamic-security/#`.
- `passwd.setup.sh`: a helper script. Replace each `CHANGE_ME_<ID>`
  placeholder with the plaintext password from the matching entry,
  keeping it inside its single quotes (write a single quote in a password
  as `'\''`), then run it where `mosquitto_passwd` is available (an `eclipse-mosquitto`
  container works) to produce the hashed `passwd` file.

Only `internal.core`, and clients homeCore doesn't know about such as a
script, need `[[broker.clients]]` entries.

:::tip Keep `set_tcp_nodelay true`
Mosquitto leaves it off by default. Off, messages arriving faster than
about 20 a second wait up to 40 ms each, and the automations they start
wait with them: about 25 ms from a report to its rule's command instead
of 0.65 ms. If you write your own `mosquitto.conf`, add the line.
:::

On first start Mosquitto's dynamic-security plugin makes an `admin` login
(password in `dynamic-security.json.pw` next to its state) and a
`democlient` that may use every topic. homeCore removes `democlient` when
it takes the broker over.

### Deploy

For a native systemd setup, the
[Systemd Deployment guide](./systemd-deployment) walks through the whole
flow.

With Docker, the core repository has an example at
`core/docker/docker-compose.external-broker.yml`:

```bash
docker compose -f docker-compose.external-broker.yml run --rm passwd-setup
docker compose -f docker-compose.external-broker.yml up -d
```

There the broker is the `mosquitto` service:

```toml
[broker]
external_url = "mqtt://mosquitto:1883"
```

Keep the `mosquitto-data` volume: it holds the logins homeCore made.

## TLS

Add a TLS listener next to the plain-text port:

```toml
[broker]
host      = "0.0.0.0"
port      = 1883        # plain text, for local plugins on 127.0.0.1
tls_port  = 8883        # TLS, for remote plugins or untrusted networks
cert_path = "/etc/homecore/broker.crt"
key_path  = "/etc/homecore/broker.key"
```

`cert_path` and `key_path` are PEM files. Relative paths resolve against
homeCore's home. If either file is missing at startup, homeCore skips the
TLS listener with a warning and opens only the plain-text listeners.

### Self-signed certificate (development)

```bash
openssl req -x509 -newkey rsa:4096 \
  -keyout /etc/homecore/broker.key \
  -out    /etc/homecore/broker.crt \
  -days   3650 -nodes \
  -subj   "/CN=homecore-broker"
```

With the address clients will use, so they can verify it:

```bash
openssl req -x509 -newkey rsa:4096 \
  -keyout broker.key \
  -out    broker.crt \
  -days   365 -nodes \
  -subj   "/CN=homecore.example.com" \
  -addext "subjectAltName=DNS:homecore.example.com,IP:192.168.1.10"
```

### Let's Encrypt

```bash
certbot certonly --standalone -d homecore.example.com
```

Then:

```toml
cert_path = "/etc/letsencrypt/live/homecore.example.com/fullchain.pem"
key_path  = "/etc/letsencrypt/live/homecore.example.com/privkey.pem"
```

## Logins and TLS together

```toml
[broker]
host      = "0.0.0.0"
port      = 1883
tls_port  = 8883
cert_path = "/etc/homecore/broker.crt"
key_path  = "/etc/homecore/broker.key"

[[broker.clients]]
id       = "internal.core"
password = "strong-internal-password"
allow_pub = ["homecore/#"]
allow_sub = ["homecore/#"]
```

## Connecting with MQTT clients

Any MQTT client can connect. Add `-u` and `-P` once the broker asks for
logins:

```bash
# Watch every device's state
mosquitto_sub -h localhost -p 1883 -t "homecore/devices/+/state" -v

# Send a command
mosquitto_pub -h localhost -p 1883 \
  -t "homecore/devices/light.living_room/cmd" \
  -m '{"on":true,"brightness_pct":80}'
```

## Retained messages

Device state and availability are published retained. A new subscriber,
including homeCore after a restart, gets the last known state of every
device as soon as it subscribes, so homeCore has a current picture of the
house at startup even before plugins publish again.

Before v0.1.129, homeCore heard at most 100 retained messages after a
restart. A larger house came back with stale devices, and plugins with no
actions or REST access until they published again.
