---
id: community-plugins
title: Listing a Plugin in homeCore Community Plugins
sidebar_label: Listing in homeCore community plugins
sidebar_position: 5
---

import Shot from '@site/src/components/Shot';

# Listing a Plugin in homeCore Community Plugins

The homeCore community plugins, [plugins.homecore.io](https://plugins.homecore.io),
is where authors outside the project list their plugins. You build the
plugin, release it on GitHub, and register it once. After that every new
release in your repository is listed by itself, within the hour.

<Shot
  src="/img/screens/community-plugins-list-your-plugin.png"
  width={1280}
  height={1000}
  alt="The List your plugin page of homeCore community plugins: four steps (build it, release it on GitHub, register once, keep releasing) beside the whole registration file for an example plugin."
  caption="The site's own page has the same steps, and is the reference for every key."
/>

The site holds no packages. Yours stay on your repository's release page;
the site lists where they are and their sha256, and signs that list. Nobody
at homeCore reads, tests or approves your code, and every listing says so:
"not reviewed by homeCore". What people running a house see is on
[Plugin sources](./sources).

:::tip Three small plugins to copy from
Each is released with the workflow for its language and listed on the site:
[hc-example-plugin](https://github.com/homeCore-io/hc-example-plugin) (Rust),
[hc-example-plugin-node](https://github.com/homeCore-io/hc-example-plugin-node) (Node.js) and
[hc-example-plugin-python](https://github.com/homeCore-io/hc-example-plugin-python) (Python).
The site's [List your plugin](https://plugins.homecore.io/list-your-plugin/index.html)
page has the manifest written out by hand, if you would rather write your own
release job.
:::

## The four steps

1. **Build it.** Start from [Developing plugins](./developing-plugins) and the
   plugin template, in Rust, Node.js or Python. Choose an id of the form
   `plugin.<name>`: lowercase letters, digits and dashes, 32 characters at
   most. It must not be an id homeCore's own registry has, and neither the id
   nor the name may contain "homecore" or "official".
2. **Release it on GitHub**, from a public repository (also when the plugin
   is closed source: every house downloads the packages from it). A release
   has the packages, a manifest named `homecore-plugin.json`, and your icon
   if you have one. The [workflows below](#release-workflows) make all three.
3. **Register once.** Open a pull request on
   [homeCore-io/community-plugins](https://github.com/homeCore-io/community-plugins)
   adding one file, [`plugins/<name>.toml`](#the-registration). Checks run by
   themselves; a maintainer approves that the listing is honest and follows
   the [rules](https://plugins.homecore.io/rules/index.html).
4. **Keep releasing.** Tag a new version. The site looks at every registered
   repository once an hour. No pull request per version and no waiting
   period.

A listed version is never replaced: if a package was wrong, release a new
version. When a release is not listed, the site's
[status page](https://plugins.homecore.io/status/index.html) says why and what
to do.

## The registration

```toml
# plugins/shelly.toml
id          = "plugin.shelly"
name        = "Shelly Dimmer"
description = "Shelly Dimmer Gen3 on your network, with changes made at the wall."
category    = "Lighting"
repo        = "dana/hc-shelly"
source      = "open"
license     = "MIT"
contact     = "https://github.com/dana/hc-shelly/issues"
```

| Key | What goes in it |
|---|---|
| `name` | 2 to 40 characters. What the plugin drives, not "homeCore plugin for…" |
| `description` | One sentence, 10 to 160 characters |
| `category` | Lighting, Climate, Energy, Media, Security, Sensors, Hubs, Weather, Tools or Other |
| `repo` | `owner/name` of the GitHub repository that holds the releases |
| `source` | `open` when anyone can read the code there, else `closed`. Open is preferred; closed is allowed and labeled |
| `license` | Required when the source is open: its SPDX name, such as `MIT` |
| `contact` | An `https://` address or an email address, shown on your plugin's page |

<Shot
  src="/img/screens/community-plugins-plugin.png"
  width={1280}
  height={640}
  alt="A plugin's page in homeCore community plugins: its icon, name and author, a note that it is listed by its author and not reviewed by homeCore, its versions with their checksums, and a panel with its source, license, id, what it asks for and a contact."
  caption="Your listing on the site. homeCore's Catalog shows the same facts."
/>

## Release workflows

Each is a shared workflow in `homeCore-io/hc-scripts`. Add one as
`.github/workflows/release.yml`, set the version, and push a tag `v<version>`.
The tag must match the version. A run that is not from a tag builds
everything and stops, so you can prove the pipeline first.

### Rust

```yaml
name: Release
on:
  push:
    tags: ['v*']
  workflow_dispatch:
permissions:
  contents: write
jobs:
  release:
    uses: homeCore-io/hc-scripts/.github/workflows/community-plugin-release.yml@main
    with:
      binary_name: hc-shelly
```

It builds a static binary for x86_64 and aarch64 Linux and packs each with
`plugin.toml` and your `ui/`. The details come from `Cargo.toml`:

```toml
[package.metadata.homecore]
id        = "plugin.shelly"     # default: plugin.<binary name without hc->
name      = "Shelly Dimmer"
min_core  = "0.3.26"            # the oldest homeCore it runs on
devices   = ["/dev/ttyUSB0"]    # device files it opens
listen    = [8765]              # TCP ports it listens on
icon      = "icon.svg"
icon_dark = "icon-dark.svg"
cache     = [".tile-cache"]     # left out of backups
```

### Node.js

```yaml
jobs:
  release:
    uses: homeCore-io/hc-scripts/.github/workflows/community-node-release.yml@main
    with:
      plugin_dir: .
```

It builds one package of pure JavaScript, with `node_modules` installed from
your lock, and starts it once the way a runtime would. The details come from
the `"homecore"` block of `package.json`:

```json
"homecore": {
  "id": "plugin.shelly",
  "name": "Shelly Dimmer",
  "entrypoint": "dist/index.js",
  "min_core": "0.3.26",
  "listen": [8765],
  "devices": ["/dev/ttyUSB0"],
  "icon": "icon.svg",
  "icon_dark": "icon-dark.svg"
}
```

### Python

```yaml
jobs:
  release:
    uses: homeCore-io/hc-scripts/.github/workflows/community-python-release.yml@main
    with:
      plugin_dir: .
      sdk_ref: v0.5.19     # the SDK tag pinned in pyproject.toml
```

It builds one package per CPU, holding your plugin, the SDK and every
dependency as wheels, and installs and starts the x86_64 one offline. The
details come from `pyproject.toml`:

```toml
[tool.homecore]
id         = "plugin.enphase"
name       = "Enphase"
entrypoint = "hc_enphase.main"   # the module a runtime runs
min_core   = "0.3.26"
listen     = [8765]
devices    = ["/dev/ttyUSB0"]
icon       = "icon.svg"
icon_dark  = "icon-dark.svg"
```

## The manifest

`homecore-plugin.json` tells the site what a release holds. The workflows
write it and upload it last, after the packages and icons.

```json
{
  "manifest": 1,
  "id": "plugin.shelly",
  "version": "0.1.0",
  "min_core": "0.3.26",
  "runtime": "native",
  "asks": { "devices": [], "listen": [] },
  "artifacts": [
    { "os": "linux", "arch": "x86_64",
      "file": "plugin.shelly-0.1.0-linux-x86_64.tar.zst",
      "sha256": "…64 hex digits…", "size": 2107349 },
    { "os": "linux", "arch": "aarch64",
      "file": "plugin.shelly-0.1.0-linux-aarch64.tar.zst",
      "sha256": "…64 hex digits…", "size": 2098113 }
  ],
  "icon": { "file": "icon.svg", "sha256": "…64 hex digits…" }
}
```

| Key | Meaning |
|---|---|
| `id`, `version` | Must match the registration, the package's `plugin.toml` and the tag |
| `min_core` | The oldest homeCore the version runs on. Optional |
| `runtime` | `native` for a program homeCore starts itself (Rust), `node` or `python` for one a [plugin runtime](./runtimes) hosts |
| `abi` | For `node` and `python`: what it was built for, such as `node24-glibc_2_28` or `cp313-manylinux_2_28` |
| `asks` | What the plugin needs beyond its own folder and the network; see [What a plugin asks for](#what-a-plugin-asks-for) |
| `artifacts` | One entry per package: its file name on the release, sha256 and size. 128 MiB at most each |
| `single_instance` | `true` for a plugin that can run only once per homeCore. Optional |
| `engines` | For `node` and `python`, optional: programs from homeCore's own registry the plugin runs beside itself |
| `icon`, `icon_dark` | Optional; see [Icons](#icons) |

The site downloads each package once to work out the sha256 itself, and
lists the version only when it matches. It never unpacks or runs anything.
Drafts and pre-releases are not listed.

## What a plugin asks for

Every plugin from homeCore community plugins runs
[contained](./sources#containment): kept to its own folder, free to use the
network. Two things have to be asked for, and at most eight of each:

- **`listen`**: TCP ports the plugin accepts connections on, each by its
  number, 1 to 65535. "Any free port" (port 0) cannot be asked for.
- **`devices`**: device files under `/dev`, each named in full, such as
  `/dev/ttyUSB0`.

The person installing sees the list and says yes to it, and homeCore keeps
the plugin to it. Ask for nothing you do not need: an update that asks for
more says so on every house before it is installed. A package whose
`plugin.toml` asks for more than the manifest listed is refused.

## Writing for containment

A plugin built on an SDK needs no changes: its logs, device list, saved files
and settings already land in its own folder. If you write files yourself:

| What | Where |
|---|---|
| Anything you keep | `HOMECORE_PLUGIN_DATA`, or beside your settings file |
| Temporary files | `TMPDIR`, which is `tmp/` in your folder and is emptied at each start |
| Logs | The SDK's logger, which writes to `logs/` in your folder |
| `HOME` | Points at your folder too |

What does not work while contained:

- Reading or writing anywhere else: `/tmp`, the home folder, `/proc`, `/sys`,
  homeCore's own files, or another plugin's. You get "permission denied".
- Changing your own program.
- Listening on a port, or opening a device, you did not ask for. That covers
  every TCP `bind`, port 0 included: see
  [Binding a port](#binding-a-port).
- Reading homeCore's environment. You get `PATH`, the time zone, the locale
  and the certificate settings, and nothing else: no keys, tokens or proxy
  settings.

Connecting out is not limited, and UDP works, so discovery does too.

Test it before you release. `plugins/hc-plugin-template/tests/contained.rs`
in the homeCore repository runs the template contained with no homeCore and
no broker; copy it. The
[development guide](https://github.com/homeCore-io/homeCore/blob/main/docs/plugin-development.md)
shows how to run any program contained by hand.

### Binding a port

A contained plugin cannot bind a TCP socket to any port it did not ask for,
and "any free port" (port 0) is a port it did not ask for. The bind fails
with "permission denied" (`EACCES`), and a plugin that does not expect that
exits at start.

Your own code rarely does this by accident. Libraries do:

- A client library that binds its socket before connecting out. paho-mqtt
  does (`bind(("", 0))`), which is why the Python SDK connects another way
  from 0.5.20 on; build against that or later.
- A library that makes a wake-up pair by listening on `127.0.0.1:0` and
  connecting to itself. Use `socket.socketpair()` or a pipe.
- A web server or debug port opened "on any free port" for a callback or a
  health check. Ask for a numbered port, or do without.

Connecting out needs no bind and is not limited. UDP is not limited either.

When it happens on a plugin runtime, the plugin's page in homeCore says it
keeps exiting, with its last lines of output, and that a plugin kept to its
own folder cannot open a port it did not ask for; its full output is on the
runtime's page, under Logs. On homeCore's own computer the page says it
keeps stopping, and the error is in the plugin's log.

### Caches

Name the files and folders in your data folder that you can fetch or make
again, such as downloaded tiles or icons:

```toml
cache = [".tile-cache"]
```

It goes with the other details (`[package.metadata.homecore]`,
`[tool.homecore]` or `"homecore"`). One plain name each, no paths. Backups
leave them out, which keeps a house's backups small. Never name something the
user made or that cannot be fetched again.

## Node.js and Python: everything inside the package

A runtime installs your package with no network and runs no install script
of yours.

- **Node.js**: the package carries its `node_modules`, installed from your
  lock with `npm ci --omit=dev --ignore-scripts`. Pure JavaScript only: a
  dependency that builds native code at install cannot be used.
- **Python**: the package carries your plugin and every dependency as
  **wheels** in `wheelhouse/`. A dependency with no wheel for the platform
  cannot be used, and anything in `wheelhouse/` that is not a wheel (a source
  archive that would have to be built) refuses the install.
- **The interpreter is homeCore's**, the one its own registry has for the series
  in your `abi`. A package cannot bring or name its own.
- **Install steps run contained too**, with the same short environment.

People need a runtime of version 0.2.13 or later to install your plugin;
homeCore tells them when theirs is older.

## Icons

Put the file in your repository and name it with `icon` (and `icon_dark` for
dark backgrounds, used only beside an `icon`). The workflow uploads it and
lists it in the manifest.

| | Rule |
|---|---|
| **Format** | SVG or PNG, told from the file's content |
| **PNG** | Square, 128 to 512 px a side, 200 KB at most |
| **SVG** | 100 KB at most. A drawing only: no scripts, no event handlers, no DOCTYPE, nothing loaded from outside the file. Export "plain SVG" and convert text to paths |
| **Design** | Draw it for a 40 px tile, on a neutral background that may be light or dark. One simple shape reads better than small text |
| **Dark variant** | Ship `icon_dark` when the usual icon disappears on a dark tile |

A refused icon never stops a release from being listed: the listing keeps the
icon it had, or shows none, and the status page says why.

:::note Trademarks
The icon must be yours to use, or a mark used only to name the product your
plugin works with. It must not suggest that the product's maker made or
endorses the plugin, and it is removed when the mark's owner asks. The plugin
stays listed.
:::

## Changing or leaving

- **Name, description, category, license or contact**: a pull request
  changing your file.
- **Another repository or a new owner**: register again under a new id.
  Installs are tied to the repository they came from, so houses are never
  moved to a new publisher without being asked.
- **Withdrawing** a version or the plugin: ask through the site's
  repository. Houses that have it see the reason; homeCore neither stops nor
  removes it there.
