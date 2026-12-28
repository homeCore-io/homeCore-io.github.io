---
id: docker
title: Docker Deployment
sidebar_label: Install with Docker
sidebar_position: 5
---

# Docker Deployment

The Docker stack is the recommended way to run homeCore. It runs core and
the web app together, and the web app is where you install plugins, add
people and set up the house. The [binary release](./binary-releases.md) tarball
holds core alone, with no web app.

The stack is three containers: core, the web app, and a small proxy that
puts https in front of the app.

```
browser ─▶ host:8443 (https) ─▶ hc-proxy ─┐
browser ─▶ host:3001 (http) ──────────────┴▶ hc-web-svelte:3000 ─┬─ /            the web app
                                                                 └─ /api/v1/* ──▶ hc-core:8080 ──▶ plugins (child processes)
                                                                                     │
                                                                                     └─ embedded MQTT broker
```

| Image | What it is |
|---|---|
| `ghcr.io/homecore-io/hc-core` | The REST/WebSocket API and the embedded MQTT broker. |
| `ghcr.io/homecore-io/hc-web-svelte` | The web app. Its Node server serves the app, passes `/api/v1/*` and the event stream through to core on the same origin, keeps sign-ins in httpOnly cookies, and stores the app's own data (pages, displays, looks, pictures, extensions) in `/data`. |
| `ghcr.io/homecore-io/hc-proxy` | https in front of the app, on port 8443, with a certificate it makes itself until you choose another. Phones need https for the microphone, the camera and installing the app. See [HTTPS](./https.md). |
| `ghcr.io/homecore-io/hc-runtime-python` | Optional. A [plugin runtime](../plugins/runtimes.md) for plugins written in Python, such as the [Assistant](../plugins/assistant.md) and [ESPHome](../plugins/esphome.md). Run it beside the stack or on another machine. |
| `ghcr.io/homecore-io/hc-runtime-node` | Optional. The same for plugins written for Node.js, such as [Matter](../plugins/matter.md) and [Zigbee](../plugins/zigbee.md). It uses host networking. |

Plugins are not containers. Install them from the web app
(**Settings › Plugins › Catalog**). Core downloads a signed artifact from the
[plugin registry](https://github.com/homeCore-io/registry), checks its
signature, and runs it as a child process. You never edit a compose file to
add hardware support.

## Quick start

Everything is in one file,
[`compose.yml`](https://github.com/homeCore-io/docker/blob/main/compose.yml),
from the [`homeCore-io/docker`](https://github.com/homeCore-io/docker)
repository. Download it and start it:

```bash
mkdir homecore && cd homecore
curl -fsSLO https://raw.githubusercontent.com/homeCore-io/docker/main/compose.yml

# Create the data dir as your user. The entrypoint detects the owner and
# drops privileges to match; no chown needed.
mkdir homecore-data

docker compose up -d

# First-boot admin password:
cat homecore-data/INITIAL_ADMIN_PASSWORD
```

Open `http://<host-ip>:3001`, sign in as `admin`, change the password, and
delete `INITIAL_ADMIN_PASSWORD`. Then open **Settings › Plugins › Catalog**
to install plugins. The same app is at `https://<host-ip>:8443`; the browser
warns about the certificate until you trust it or choose another
([HTTPS](./https.md)).

:::tip Hue, Sonos, WLED, Roku or Ecowitt?
Those plugins find devices by multicast or broadcast, which a Docker bridge
network doesn't carry. Download the host-networking file in its place, and
everything else stays the same:

```bash
curl -fsSL https://raw.githubusercontent.com/homeCore-io/docker/main/compose.host.yml -o compose.yml
```

[Which compose file](#which-compose-file) explains why.
:::

### What's in the file

Without its comments, `compose.yml` is this:

```yaml
services:
  homecore:
    image: ghcr.io/homecore-io/hc-core:latest
    container_name: homecore
    restart: unless-stopped
    pull_policy: always
    environment:
      RUST_LOG: info
    ports:
      - "${HC_API_PORT:-8080}:8080"
      - "${HC_BROKER_PORT:-1883}:1883"
    networks: [homecore]
    volumes:
      - ./homecore-data:/homecore

  app:
    image: ghcr.io/homecore-io/hc-web-svelte:latest
    container_name: hc-web-svelte
    restart: unless-stopped
    pull_policy: always
    depends_on:
      - homecore
    environment:
      HC_CORE_URL: http://homecore:8080
    networks: [homecore]
    ports:
      - "${HC_WEB_PORT:-3001}:3000"
    volumes:
      - app-data:/data

  proxy:
    image: ghcr.io/homecore-io/hc-proxy:latest
    container_name: hc-proxy
    restart: unless-stopped
    pull_policy: always
    depends_on:
      - app
    network_mode: host
    environment:
      HC_UPSTREAM: 127.0.0.1:${HC_WEB_PORT:-3001}
      HC_HTTPS_PORT: ${HC_HTTPS_PORT:-8443}
      HC_TLS_MODE: ${HC_TLS_MODE:-self-signed}
      # ...and the certificate settings, each read from the environment
    volumes:
      - proxy-data:/data

networks:
  homecore:
    driver: bridge

volumes:
  app-data:
  proxy-data:
```

The proxy's other settings (your own domain, Let's Encrypt, your own
certificate files, more pages behind the same certificate) are on the
[HTTPS](./https.md) page. If you don't want https, delete the `proxy`
service and the `proxy-data` volume; nothing else depends on them.

The repository's file also has a commented-out `HC_GO2RTC_URL` for the app.
Set it to your go2rtc address to get live video from cameras
([Reolink](../plugins/reolink.md)). Without it, cameras show snapshots. The
app's other settings are listed in the
[Web UI overview](../web-ui/overview.md#ui-server-settings).

The network is declared on purpose. A stack manager such as Portainer or
Dockhand deploys the file as it is, and on Docker's default `bridge` network
service names don't resolve, so the app couldn't find `homecore`. Paste the
whole file, `networks:` block included.

:::note The old Flutter UI
Older versions of the docker repository ran the Flutter UI (`hc-web`) on
port 3000. That UI is retired and doesn't work with core v0.1.94 or later.
If your compose file still has an `hc-web` service, delete it; the app is
on port 3001.
:::

## Which compose file

The docker repository has three variants of the stack, a file for each
kind of plugin runtime, and one for ESPHome's own Device Builder:

| File | Networking | Use it when |
|---|---|---|
| `compose.yml` | bridge | Start here. |
| `compose.host.yml` | host | You have Hue, Sonos, WLED, Roku or Ecowitt, or discovery found nothing. |
| `compose-dev.yml` | bridge | You want the `:dev` images. Its services, data directory (`homecore-data-dev`) and volume carry a `-dev` suffix. Change its ports to run it beside a stable stack. |
| `compose.runtime-python.yml` | bridge | You want Python plugins, such as the Assistant. It runs a [plugin runtime](../plugins/runtimes.md) with its own page on port 8790, beside the stack or on another machine. |
| `compose.runtime-node.yml` | host | You want Node.js plugins, such as Matter or Zigbee. Linux only. Its page is also on port 8790, so set `HC_RUNTIME_PAGE_PORT` if a Python runtime runs on the same host. |
| `compose.esphome.yml` | host | You want ESPHome's Device Builder (port 6052) beside homeCore, so the [ESPHome plugin](../plugins/esphome.md) can add boards without copying keys. It is ESPHome's app, not part of homeCore, and you don't need it to use ESPHome boards. |

What decides it is discovery. Hue, Sonos, WLED and Roku find devices over
mDNS and SSDP, which are multicast, and a Docker bridge network does not
carry multicast. On a bridge network those plugins install and run without
errors and then find nothing. It looks like a broken plugin, but the cause
is the network. Sonos also serves UPnP event callbacks and must advertise
an address the speakers can reach, and a container's NATed address isn't
one.

Ecowitt has the same problem for two reasons. Gateway discovery is a UDP
broadcast to `255.255.255.255:45000`, and a bridge network doesn't forward
broadcast either. And to receive uploads, the gateway opens a connection to
homeCore on `[ecowitt].listen_port` (default `8888`), which the bridge
compose file does not publish. Setting `bind_addr = "0.0.0.0"` is enough on
bare metal, but not here. Ecowitt has a way around this: set
`[ecowitt].gateway_ip` and the plugin polls the gateway over ordinary
outbound HTTP, which works on the bridge network.

Plugins that only make outbound TCP or HTTP connections (YoLink, Lutron,
Caseta, ISY, Z-Wave) work fine on the bridge setup.

`compose.host.yml` works on Linux only. Docker Desktop on macOS and Windows
runs containers inside a VM, so host networking there doesn't reach the
LAN's multicast traffic.

With host networking there are no port mappings. The app listens on `PORT`
(default `3001`, from `HC_WEB_PORT`) and reaches core at
`http://127.0.0.1:8080` (the port from `HC_API_PORT`), because compose
service names don't resolve on the host network. Core and its broker bind
whatever `homecore.toml` says.

### Ports

`HC_WEB_PORT` (default 3001) and `HC_API_PORT` (default 8080) move the stack
off a busy host without editing a file:

```sh
HC_WEB_PORT=8800 HC_API_PORT=8801 docker compose up -d
```

On the bridge files they set the published side of each mapping. On
`compose.host.yml`, `HC_WEB_PORT` is the port the app itself binds, and
`HC_API_PORT` only tells the app where core is; core binds whatever
`[server] port` says, so set both to match.

## Why the app proxies the API

The web app calls `/api/v1` as a relative path, and core sends no CORS
headers, so the API has to share the app's origin. The app's own server
provides that, and the app can't work without it.

`HC_CORE_URL` tells the app's server where core is. In the compose file it
is `http://homecore:8080`, the compose service name. Outside compose, use
the host's address, for example `http://192.168.1.50:8080`.

The app's server never forwards a request that carries no credential,
except sign-in, token refresh, `/api/v1/health` and webhooks. That matters
if you use core's deprecated `[auth].whitelist`. Every request through the
app arrives from the app container's address, so forwarding anonymous
requests from a whitelisted container would make anyone who can reach the
app an admin.

## Persistence

Core keeps everything in one host directory, bind-mounted at `/homecore`:

```
homecore-data/
├── INITIAL_ADMIN_PASSWORD   # one-time, plain text. Delete after first login.
├── config/
│   ├── homecore.toml        # main config
│   ├── modes.toml           # modes
│   ├── plugins/             # per-plugin configs, seeded on install
│   └── profiles/            # ecosystem profiles and MQTT device logins
├── data/
│   ├── state.redb           # device registry
│   ├── history.db           # time-series
│   └── jwt_secret           # generated; do not commit
├── plugins/<id>/<version>/  # installed plugin binaries
├── rules/                   # automation RON files, reloaded on change
├── backups/                 # automatic backups (daily by default)
└── logs/
```

The app keeps its own data in the `app-data` named volume, mounted at
`/data`. homeCore's backup does not include it. Save it from the app:
**Settings › Data & backups**, then **save them too** under Back up.
homeCore's backup also leaves out `config/profiles/`, so copy that folder
yourself if you use [devices that speak MQTT](../devices/mqtt-devices.md).

There is no config bind-mount. On first boot the image copies its default
config to `config/homecore.toml` inside `homecore-data`. That default works
as shipped: core serves no UI, declares no plugins, and points at the signed
registry. To change settings, edit the file (or use **Settings ›
Configuration** in the app) and run `docker compose restart homecore`. After first boot the
file is yours, and the image never overwrites it.

An earlier compose file mounted `homecore.toml` from the clone. Deployed
without the repository, Docker created a directory at that path, and the
first-boot copy failed
(`cp: can't create '/homecore/config/homecore.toml/config.toml'`). If your
compose file still has that mount, delete it.

### File ownership

Running `mkdir homecore-data` as yourself is the whole setup. The entrypoint
starts as root, reads the owner UID of the mount, and `su-exec`s to it
before writing anything. If the directory doesn't exist, Docker creates it
owned by root, and the entrypoint chowns it to `HOMECORE_UID:HOMECORE_GID`
(default `1000:1000`).

## The MQTT broker

Core has an MQTT broker built in, on port 1883. `compose.yml` publishes it
(`HC_BROKER_PORT`, default `1883`), but nothing answers there at first: the
first-boot config binds the broker to loopback inside the container. Plugins
that core runs are child processes in the same container and need nothing
more.

Two things need the broker on the network: [plugin runtimes](../plugins/runtimes.md)
and devices such as Tasmota, Shelly or Zigbee2MQTT that publish to it
directly. Either way, open **Plugin runtimes** (a button on
**Settings › Plugins**) and choose **Open the broker to the network**. That
sets `[broker] host = "0.0.0.0"`, adds the logins homeCore needs and
restarts core. **Settings › Devices over MQTT** links to the same button
(**Open it**), and gives each device its own login. See
[Devices that speak MQTT](../devices/mqtt-devices.md).

Core refuses to start if the broker binds a non-loopback address with no
clients configured, so it never runs an open broker by accident. If you
really mean it, `HC_ALLOW_ANONYMOUS_REMOTE_BROKER=1` overrides that check.

On a fresh data directory you can also set `HC_BROKER_BIND` in the core
container's environment. The entrypoint writes it into `[broker] host` when
it creates the config, and ignores it once the config exists.

## A plugin runtime

Plugins written in Python or for Node.js run in a runtime, one container
per language. For Python:

```sh
mkdir runtime-python-data
docker compose -f compose.runtime-python.yml up -d
```

For Node.js, use `runtime-node-data` and `compose.runtime-node.yml` in the
same way. Matter, a Node.js plugin, also needs a host with IPv6.

1. In the app, open **Settings › Plugins › Plugin runtimes**, choose
   **Add runtime** and pick the language. It shows a connection key once.
   If it says runtimes can't reach the broker, choose
   **Open the broker to the network** there.
2. Open `http://<runtime-host>:8790`, paste the key and choose **Connect**.
   Or set `HC_RUNTIME_KEY` in the compose file before starting it.

Then install plugins from the Catalog as usual, and homeCore places them on
the runtime. See [Plugin Runtimes](../plugins/runtimes.md) for its
settings.

## Image tags

| Tag | Meaning |
|---|---|
| `:latest` | Most recent tagged release. What `compose.yml` tracks. |
| `:0.3.20` | A specific release, which never changes. Image tags drop the `v`. |
| `:dev` | The latest build from a hand run of the release workflow on `develop`. Changes. |
| `:dev-<sha7>` | A specific develop build, which never changes. |

Pushes to `develop` don't build images. A `:dev` image exists only when
someone runs the release workflow by hand.

The compose files set `pull_policy: always`, so `docker compose up` fetches
the newest image for the tag. That matters on `:dev`. On a fixed release
tag the pull costs almost nothing.

To pin the stack, set each image's version. Don't expect the numbers to
match: core, the app and the proxy are each released on their own
schedule, so `hc-core`, `hc-web-svelte` and `hc-proxy` versions are far
apart. The proxy changes rarely, and gets a new version only when it does. The
[release notes](../release-notes.md) say which core version each app release
needs. The runtime images, `hc-runtime-python` and `hc-runtime-node`, are tagged
with core's version.

## External Mosquitto (optional, for per-topic access control)

The embedded broker checks every login, and it holds the logins homeCore
makes (plugins, runtimes, devices that speak MQTT) to their own topics. What
it does not enforce is the `allow_pub` and `allow_sub` patterns of the
`[[broker.clients]]` entries you write yourself. For those, `hc-cli` can turn
your entries into a Mosquitto configuration with a matching ACL file:

```bash
docker exec -u "$(id -u)" homecore hc-cli broker generate-mosquitto-config \
    --config /homecore/config/homecore.toml \
    --out-dir /homecore/mosquitto-config
```

The files land in `homecore-data/mosquitto-config/`. [hc-cli](../tools/hc-cli.md)
ships in the core image.

Then point core at that broker with `[broker] external_url` (for example
`"mqtt://mosquitto:1883"`). Core skips its embedded broker and logs in as
`internal.core` with the password from `[[broker.clients]]`. Each plugin's
own config must point at the same broker. See
[External Mosquitto deployment](../administration/broker.md#external-mosquitto-deployment)
for the full setup.

## Backup and restore

Core's data is the bind-mounted directory. Stop, copy, start:

```bash
docker compose stop
tar -czf homecore-backup-$(date +%Y%m%d).tar.gz homecore-data
docker compose start
```

For a backup that leaves out runtime state, use **Settings › Data & backups**,
or the API. The API works through the app's proxy or against core directly:

```bash
curl -s -X POST http://localhost:3001/api/v1/system/backup \
    -H "Authorization: Bearer $TOKEN" \
    -o homecore-backup.zip
```

Core also makes one by itself, daily by default, in `homecore-data/backups/`.
See [Administration › Backup & Restore](../administration/backup-restore.md)
for the full workflow. Remember the app's data is separate (see
[Persistence](#persistence)).

## Upgrading

```bash
docker compose pull          # newest image at the configured tag
docker compose up -d         # recreates containers; the bind-mount is kept
```

Installed plugins are updated separately, from **Settings › Plugins** (Update,
or **Update all** when several are waiting). They live in the data
directory, not the image, so pulling a new core doesn't change them.
**Settings › System** says when a newer core or app is out.

Before upgrading, read the [release notes](../release-notes.md) for any
upgrade steps.

## Health checks

The core image has a Docker health check, so `docker compose ps` shows it
as healthy once the API answers.

```bash
docker compose ps            # all three services running, homecore healthy

curl http://localhost:3001/api/v1/health     # through the app's proxy
curl http://localhost:8080/api/v1/health     # core directly
# {"status":"ok","version":"0.3.20"}
```

Check both. If core answers and the proxied call doesn't, the problem is
the app's `HC_CORE_URL`, not homeCore. The app's own server answers
`GET /ui/health` with `{"ok":true}`.

## Retired images

An appliance image (`homecore-appliance`) once put core and every plugin in
one container, and there were per-plugin images
(`ghcr.io/homecore-io/hc-hue`, …) and compose fragments. The web UI used to
be the Flutter app `hc-web`, served by nginx. All of that is retired.
Plugins ship as signed registry artifacts installed at runtime, the
stack above replaces the appliance, and `hc-web-svelte` replaces the
Flutter app. Old appliance images stay in GHCR, but no new ones are
published.
