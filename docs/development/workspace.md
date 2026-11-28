---
id: workspace
title: Workspace Layout
sidebar_label: Workspace layout
sidebar_position: 1
---

# Workspace Layout

This page shows how homeCore's repositories are laid out on a developer's
machine, and how the Rust code builds as one workspace.

## Repository structure

The workspace root (`homeCore/`) is not a git repository. Each
directory under it is its own git repo, and `workspace.toml` lists them.
The largest is `core/`. It holds the server, its crates, the Rust SDK,
the runtime host and every Rust plugin as members of one cargo
workspace.

```
homeCore/
├── workspace.toml              ← authoritative repo list (symlink into hc-scripts/)
├── Justfile                    ← workspace recipes (symlink to hc-scripts/Justfile.workspace)
│
├── hc-scripts/                 ← workspace-clone.sh, run-dev.sh, deploy.sh,
│                                  build-archive.sh, build-python-artifact.sh,
│                                  build-node-artifact.sh,
│                                  devenv/ (the dev shell), reusable GitHub Actions
│                                  workflows (rust-ci.yml, rust-release.yml,
│                                  python-release.yml, node-ci.yml, …)
│
├── core/                       ← the monorepo (git repo: homeCore-io/homeCore)
│   ├── Cargo.toml              ← virtual workspace: server + 17 crates + SDK + runtime host + 17 plugins
│   ├── Cargo.lock              ← one lockfile for all of it
│   ├── config/
│   │   ├── homecore.toml.example   ← reference config
│   │   ├── homecore.dev.toml       ← dev config (plugin binaries at target/debug/<name>)
│   │   ├── glue.toml           ← seed definitions for core's helper devices
│   │   ├── modes.toml          ← solar + named boolean mode definitions
│   │   └── profiles/examples/  ← reference topic-mapper profiles (Shelly, Tasmota, Zigbee2MQTT, …)
│   ├── homecore/               ← the server binary, a member like any other
│   │   ├── src/main.rs
│   │   └── tests/              ← integration tests
│   ├── crates/
│   │   ├── hc-types/           ← shared types (also the plugin ABI)
│   │   ├── hc-broker/          ← rumqttd embedded broker
│   │   ├── hc-mqtt-client/     ← rumqttc async client → internal event bus
│   │   ├── hc-topic-map/       ← pattern-based topic translation for non-plugin devices
│   │   ├── hc-core/            ← rule engine, scheduler, state bridge, glue devices, alerts
│   │   ├── hc-state/           ← device registry (redb), history (SQLite), schemas
│   │   ├── hc-api/             ← axum HTTP + WebSocket, plugin install, runtimes, displays
│   │   ├── hc-auth/            ← JWT HS256, Argon2id, MQTT creds, API keys
│   │   ├── hc-scripting/       ← Rhai sandboxed runtime
│   │   ├── hc-logging/         ← tracing setup, rolling files, log stream
│   │   ├── hc-notify/          ← Pushover, email, Telegram
│   │   ├── hc-config/          ← config model + the descriptor the UI's forms read
│   │   ├── hc-influx/          ← optional InfluxDB v2 export of device state
│   │   ├── hc-time/            ← configured-timezone helpers (never `chrono::Local`)
│   │   ├── hc-api-types/       ← request/response types shared with Rust clients
│   │   ├── hc-web-admin/       ← optional static-file mount for a pre-built UI
│   │   └── hc-cli/             ← command-line tool (devices, scenes, rules, modes, logs, events, admin)
│   ├── runtime-host/           ← hc-runtime-host: hosts plugins written in other languages
│   ├── docker/                 ← Dockerfiles for the runtime images (Python, Node.js) and entrypoints
│   ├── sdk/rust/               ← the Rust plugin SDK (crate `plugin-sdk-rs`)
│   ├── sdk/ui/                 ← `@homecore/plugin-ui`: types for a plugin's own screens
│   └── plugins/                ← every Rust plugin, as workspace members
│       ├── hc-yolink/          ← YoLink cloud MQTT bridge
│       ├── hc-lutron/          ← Lutron RadioRA2 telnet
│       ├── hc-caseta/          ← Lutron Caseta
│       ├── hc-sonos/           ← Sonos UPnP
│       ├── hc-hue/             ← Philips Hue
│       ├── hc-wled/            ← WLED LED controllers
│       ├── hc-zwave/           ← zwave-js WebSocket bridge
│       ├── hc-isy/             ← ISY/IoX (Insteon, Z-Wave gateway)
│       ├── hc-thermostat/      ← virtual thermostat (sensors + actuator)
│       ├── hc-ecowitt/         ← Ecowitt weather stations
│       ├── hc-roku/            ← Roku TVs and players (ECP)
│       ├── hc-nuheat/          ← NuHeat Signature floor-heating thermostats
│       ├── hc-weather/         ← Open-Meteo weather + national weather service warnings
│       ├── hc-mysa/            ← Mysa thermostats (Mysa cloud API)
│       ├── hc-reolink/         ← Reolink cameras, NVRs and Home Hubs (live video through go2rtc)
│       ├── hc-captest/         ← capability-spec conformance test plugin
│       └── hc-plugin-template/ ← the starting point for a new plugin
│
├── plugins/                    ← plugins that are NOT Rust, so not members above
│   └── hc-matter/              ← Matter bridge (TypeScript, matter.js)
├── plugins-py/                 ← every Python plugin, one repo (homeCore-io/hc-plugins-py)
├── extensions/                 ← UI extensions for the web app (homeCore-io/hc-extensions)
│
├── clients/                    ← UI and API consumers
│   ├── hc-web-svelte/          ← the web app (SvelteKit) and its UI server
│   ├── hc-tui/                 ← Terminal UI (ratatui)
│   ├── hc-mcp/                 ← MCP server and the Assistant plugin (Python)
│   ├── hc-web-flutter/         ← retired Flutter app, kept for reference
│   ├── hc-web-lit/             ← retired, kept for reference
│   └── hc-web-leptos/          ← retired Leptos/WASM admin, kept for reference
│
├── sdks/                       ← the non-Rust plugin SDKs
│   ├── hc-plugin-sdk-py/       ← Python SDK
│   ├── hc-plugin-sdk-js/       ← Node.js SDK
│   └── hc-plugin-sdk-dotnet/   ← .NET SDK
│
├── skills/                     ← Agent Skills for AI assistants (homeCore-io/skills)
└── homeCore-io.github.io/      ← this documentation site
```

In `core/config/`, `homecore.local.toml` and the `plugins/` directory are
gitignored because they can hold credentials. On a fresh machine,
`./hc-scripts/workspace-clone.sh` reads `workspace.toml` and clones every
repo that is missing. For the dev shell, copy `hc-scripts/devenv/` to the
workspace root (see [Dev Workflow](./dev-workflow#toolchain)).

---

## One workspace, one lockfile

`cargo build`, `cargo test`, `cargo clippy` and `cargo fmt` at `core/`'s
root cover the server, all 17 crates, the runtime host, the SDK and every
plugin in one pass. In practice:

- Edit `crates/hc-types/src/...` and every plugin picks it up on the next
  build, with no commit, tag or reinstall in between.
- A change that breaks a plugin fails in its own CI run, so the breakage
  doesn't wait to surface at the plugin's next release. Since `hc-types`
  is the plugin ABI, this catches real breakage.
- There is one `Cargo.lock`, so the revision that builds is the revision
  that ships. Cloning `core/` gets you a tree that compiles.
- Feature unification can't hide a missing feature. A plugin that only
  compiled because a sibling happened to enable a feature fails here.
  That is how hc-hue's missing `schema` feature was caught.

To add a new plugin, create its directory under `core/plugins/` and add it
to `[workspace] members` in `core/Cargo.toml`. CI and the release
pipeline derive everything else from the directory.

:::note History: the three-workspace layout
Plugins, clients and SDKs used to be separate git repos, pulled together
by a local-only "meta-layout" workspace (`plugins/Cargo.toml`,
`clients/Cargo.toml`, `sdks/Cargo.toml`). Its `[patch]` tables redirected
git dependencies to local checkouts. Committed manifests pinned git tags,
and the patches made local edits visible.

A plugin's real dependency graph only existed on a developer's machine.
The meta-workspaces also took over the shipped `Cargo.lock` and quietly
unified features, so a green local build proved little. Folding the Rust
tree into one repo removed the mechanism. The old plugin repos and
`hc-plugin-sdk-rs` are archived read-only. Their releases still back
registry entries, so they are kept.

The design and history are in
[`docs/monorepo-plan.md`](https://github.com/homeCore-io/homeCore/blob/develop/docs/monorepo-plan.md).
:::

### The non-Rust components

These stay separate repos because cargo cannot absorb them:
`plugins/hc-matter` (TypeScript), `plugins-py` (Python plugins),
`clients/hc-web-svelte` (SvelteKit), `clients/hc-mcp` (Python),
`extensions` (the UI extensions homeCore makes, built with `pack.sh`) and
the three non-Rust SDKs. `skills` holds the
[Agent Skills](../tools/skills.md) for AI assistants, and hc-mcp ships a
copy of them.

`clients/hc-tui` is Rust but a separate repo too, with its own lockfile.
The workspace `Justfile` builds and checks it on its own.
`clients/hc-web-leptos` is Rust as well, and retired.

A Python, Node.js or .NET plugin points at its SDK's checkout directly:

```bash
pip install -e ../../sdks/hc-plugin-sdk-py
npm install ../../sdks/hc-plugin-sdk-js
dotnet add reference ../../sdks/hc-plugin-sdk-dotnet/HomeCoreSdk.csproj
```

All three link instead of copying (pip's `-e`, npm's directory install,
and a .NET project reference), so an SDK edit is live in the plugin
without a reinstall.

None of the SDKs is published to a package registry (crates.io, PyPI, npm
or NuGet). See
[Installing an SDK](../plugins/developing-plugins#installing-an-sdk).

## The web app (`hc-web-svelte`)

`clients/hc-web-svelte/` is the web app: a SvelteKit application plus the
small Node UI server it runs in. The UI server serves the app, passes
`/api/v1` and the event stream through to core on the same origin, and
keeps the UI's own data (pages, themes, files, displays, extensions). It
is not part of the cargo workspace and builds with `npm`. Tagged releases
publish `ghcr.io/homecore-io/hc-web-svelte`. See
[Architecture](./architecture.md#the-ui-server) for how it sits beside
core.

The other directories under `clients/hc-web-*` are retired.
`hc-web-flutter` stopped working with core v0.1.94, when core dropped the
dashboards its pages came from. `hc-web-leptos` is the Leptos/WASM admin
that core used to bake into its own binary; nothing ships it now. See the
[Web UI overview](../web-ui/overview.md).

## Crate dependency order

Changing a crate recompiles everything that depends on it. These are the
path dependencies declared in each `Cargo.toml`:

```
hc-types, hc-time, hc-notify, hc-web-admin    ← no hc-* dependencies
  │
  ├── hc-auth, hc-broker, hc-mqtt-client, hc-topic-map, hc-influx   ← hc-types
  ├── hc-logging, hc-scripting                                      ← hc-types + hc-time
  ├── hc-state                                                      ← hc-types + hc-auth
  ├── hc-api-types                                                  ← hc-auth
  ├── hc-cli                                                        ← hc-api-types + hc-auth
  ├── hc-config        ← hc-types, hc-logging, hc-notify, hc-influx
  │
  ├── hc-core          ← hc-types, hc-time, hc-notify, hc-scripting, hc-state,
  │     │                hc-mqtt-client, hc-topic-map
  │     └── hc-api     ← hc-core and most of the above, plus hc-api-types, hc-config, hc-web-admin
  │           └── homecore (binary)
  │
  └── sdk/rust (plugin-sdk-rs)   ← hc-types + hc-logging + hc-time
        ├── plugins/hc-*         ← every Rust plugin
        └── runtime-host         ← plugin-sdk-rs + hc-api-types
```

A change to `hc-api` recompiles only `hc-api` and `homecore`. A change to
`hc-types` recompiles everything, plugins included. That is intended:
`hc-types` is the plugin ABI, and this is where an incompatible change
gets caught.

## Technology stack

Versions are the `[workspace.dependencies]` entries in `core/Cargo.toml`,
declared once for every member, unless noted otherwise.

| Concern | Library | Version |
|---|---|---|
| Async runtime | `tokio` | 1 |
| Embedded MQTT broker | `rumqttd` | 0.20 |
| MQTT client | `rumqttc` | 0.25 |
| HTTP + WebSocket API | `axum` | 0.8 |
| Device registry | `redb` | 4 |
| Time-series history | `rusqlite` (bundled) | 0.40 |
| Scripting | `rhai` | 1 |
| Serialization | `serde` + `serde_json` | 1 |
| Config | `toml` | 1 |
| Rule storage | `ron` | 0.12 |
| Schema derivation | `schemars` | 1 |
| JWT auth | `jsonwebtoken` | 11 (declared in `hc-auth`) |
| Password hashing | `argon2` | 0.5 |
| OpenAPI spec | hand-maintained `core/docs/openapi.yaml` (3.1.0), checked against the router by `tests/openapi_covers_router_test.rs` | n/a |
| File watching | `notify` | 8 |
| Error handling | `anyhow` (bins) + `thiserror` (libs) | 1 / 2 |
| Logging | `tracing` + `tracing-appender` | 0.1 / 0.2 |
