---
id: sources
title: Plugin Sources
sidebar_label: Plugin sources
sidebar_position: 7
---

import Shot from '@site/src/components/Shot';

# Plugin Sources

A source is a signed list of plugins at a web address. The Catalog shows every
plugin from every source you have added, and installs them the same way.

homeCore's own source is always there. Its plugins are built, signed and
reviewed by homeCore. Any other source is run by someone else, and its plugins
are **not reviewed by homeCore**: nobody at homeCore has read, tested or
approved them. You add another source when you trust who runs it, and you
install a plugin from it when you trust who made it.

<Shot
  src="/img/screens/sources.png"
  width={1360}
  height={1000}
  alt="Settings › Plugins › Sources: tiles counting sources, plugins from other sources, installed ones and sources that need a look, then a card for homeCore's own source, one for an added source with its address, signing key and buttons, and homeCore community plugins, not added."
  pins={[
    [1, 21.5, 35.8],
    [2, 21.5, 45],
    [3, 22.5, 57.2],
    [4, 86.5, 68],
    [5, 21.5, 75.8],
  ]}
  legend={[
    ['homeCore\'s own source.', 'Always on. It cannot be turned off or removed.'],
    ['A source you added.', 'Its name, who runs it and its rules, in the source\'s own words. The tag on the right says whether its list is up to date.'],
    ['Signing key.', 'The first part of the fingerprint of the key the source signs its list with. homeCore accepts only lists signed with it.'],
    ['Turn off and Remove.', 'Both keep the source\'s plugins installed and running. They stop getting updates.'],
    ['homeCore community plugins.', 'Known to homeCore but not added until you add it.'],
  ]}
/>

Sources are managed in **Settings › Plugins › Sources**, by an admin. Every
change there is written to the [audit log](../administration/audit-log.md).

:::note Needs homeCore 0.3.26
Sources, containment and the one-folder-per-plugin layout all arrive with
homeCore 0.3.26. Upgrading moves each plugin's files once; see
[One folder per plugin](#one-folder-per-plugin).
:::

## The sources

| Source | Who runs it | Reviewed by homeCore | Added |
|---|---|---|---|
| **homeCore** | homeCore | Yes | Always |
| **homeCore community plugins** ([plugins.homecore.io](https://plugins.homecore.io)) | homeCore hosts the list; each author lists their own plugin | No | When you add it |
| Any other source | Whoever runs it | No | When you add it |

homeCore community plugins is where plugin authors outside the project list their
work. homeCore checks that a listing is honest (the name, the repository, the
license) and never looks at the code. Its
[rules](https://plugins.homecore.io/rules/index.html) say what may be listed and
how a plugin is withdrawn. Authors: see
[Listing a plugin in homeCore community plugins](./community-plugins).

A source holds no programs. Each package stays on its author's release page;
the source lists where it is and its checksum, and signs that list. homeCore
checks the signature, then checks every package it downloads against the list.

## Add a source

1. Open **Settings › Plugins › Sources** and choose **Add a source**. For the
   community plugins, choose **Look at it** on its card instead.
2. Paste the source's address (it must be `https`) and choose **Look at it**.
   homeCore reads the list and shows the source's name, who runs it, its
   rules, how many plugins it has and its **signing key**.
3. Check the signing key. If whoever runs the source gave you its key's
   fingerprint, it should start with the characters shown.
4. Choose **Add this source**.

<Shot
  src="/img/screens/sources-add.png"
  width={1360}
  height={900}
  alt="Add a source: the address field, the source's name with its plugin count and links to who runs it and its rules, its signing key fingerprint, a warning that homeCore does not run the source, and Add this source."
/>

Adding a source pins its key. From then on homeCore accepts that source's list
only when it is signed with that key, so nobody who takes over the address
can swap the list for another.

:::warning Add a source only if you trust who runs it
homeCore does not run other sources and has not looked at what is in them.
Adding one installs nothing: its plugins appear in the Catalog, each marked
with its source.
:::

## In the Catalog

Every card names its source, and a row of chips filters by source. A plugin
from another source shows its author, whether its source is open or closed,
and its license.

When two sources list the same plugin id, homeCore's own wins; between two
other sources, the one you added first. The Sources page counts the plugins a
source lists that the Catalog does not show, and says why for each.

## Install a plugin from another source

The install screen says where the plugin comes from, where it will run and
what it can do, then asks once.

<Shot
  src="/img/screens/sources-install.png"
  width={1360}
  height={1000}
  alt="The Catalog with a plugin from another source selected: a warning that it is not made or reviewed by homeCore, where it comes from, what it can do, the Run without containment switch, and the Install button."
  pins={[
    [1, 57, 36.5],
    [2, 57, 42.5],
    [3, 57, 49.4],
    [4, 57.5, 66],
    [5, 57, 84.4],
  ]}
  legend={[
    ['Not made or reviewed by homeCore.', 'Which source lists it. Install it only if you trust who made it.'],
    ['Where it comes from.', 'The repository it was released from, the version, and whether the source is open or closed.'],
    ['What it can do.', 'Kept to its own folder, can reach your network and the internet, and anything more it asks for: a port to listen on, a device such as a USB stick.'],
    ['Run without containment.', 'Off unless you turn it on. Leave it off unless the author says the plugin needs it.'],
    ['Version.', 'The latest, or an older one.'],
  ]}
/>

What a plugin **asks for** comes from the source's signed list, not from the
package. A package that asks for more than its listing said is refused.

Once installed, the plugin is tied to that source and that publisher. An
update must come from the same place; one from anywhere else is refused until
you remove the plugin and install it again.

## Containment

A plugin from another source runs **contained**: kept to its own folder.

| A contained plugin can | It cannot |
|---|---|
| Read and change its own folder: its settings, logs and saved files | Read homeCore's settings, database or passwords |
| Read its own program and the system libraries it needs | Read or change another plugin's files |
| Connect to any machine on your network or the internet | Read the rest of the computer's files, or change its own program |
| Listen on the ports its listing asked for | Listen on any other port |
| Open the devices its listing asked for, such as a USB radio | Open any other device |
| | See homeCore's environment: no keys or tokens are passed to it |

:::warning Containment is not a firewall
homeCore cannot limit where a plugin connects. A plugin that talks to devices
needs your network, so every plugin can reach your network and the internet,
contained or not. Containment protects homeCore's files and your other
plugins. It does not make an untrusted plugin safe to run.
:::

The plugin's **About** tab says what is in force.

<Shot
  src="/img/screens/sources-plugin-contained.png"
  width={1360}
  height={1000}
  alt="A plugin's About tab: under Where it comes from, the source that lists it, Contained with a Run without containment button, the port its package asks for, and Can reach your network and the internet."
/>

Containment uses a feature of Linux called Landlock.

| The computer | What happens |
|---|---|
| Linux 6.7 or later | Files and listening ports are both limited |
| Linux 5.13 to 6.6 | Files are limited; ports are not, and the plugin's page says so |
| Older Linux, Landlock turned off, macOS or Windows | The plugin **is not started** and its page says why. You may then run it without containment |

A plugin is never run uncontained without you saying so.

homeCore's own plugins are not contained unless you turn it on for one.

### Turning containment off

Open the plugin's **About** tab and choose **Run without containment**, or
set the switch on the install screen. The plugin can then read everything
homeCore can, its settings and passwords and every plugin's files included.
Do this only when the author says the plugin needs it and you trust them.

A plugin that is not contained says so on its page and in the Plugins list,
with who turned it off and when. **Contain it** puts it back. Either change
takes effect when the plugin next starts, and moves no files.

## Node.js and Python plugins

A plugin written in Node.js or Python runs on a
[plugin runtime](./runtimes), and so does one from another source. The Catalog
says **Needs a Node.js runtime** (or Python) when you have none, and asks
which to use when you have several.

- homeCore downloads the package, checks it against the source's list and
  hands it to the runtime. The runtime is never given an address to fetch.
- The package carries everything it needs. Nothing is fetched from the
  internet while it installs, and no install script of the plugin's runs.
- It runs on the interpreter homeCore supplies, not one of its own.
- The runtime keeps it to its own folder there, and the plugin's page says
  so. **Run without containment** works the same way.

:::note The runtime must be 0.2.13 or later
An older runtime cannot install a source's plugin safely, so homeCore gives it
none and names the runtime to update. Pull the newer image and restart its
container; its plugins and key stay.
:::

## Updates

Plugins from other sources are **never updated automatically**. A plugin with
an update says **Update ready** on its page and in the Plugins list.

An update that asks for more than the version you run says so before you
confirm.

<Shot
  src="/img/screens/sources-update-asks-more.png"
  width={1360}
  height={760}
  alt="The update dialog for a plugin from another source: where it downloads from, that it is not reviewed by homeCore, and a line saying this version asks for more, a port and a device."
/>

## Withdrawn plugins

A source can withdraw a plugin, or one version of it, and give a reason. If
you have it installed, its page shows the source's reason and when.

<Shot
  src="/img/screens/sources-withdrawn.png"
  width={1360}
  height={760}
  alt="A plugin's page with a red notice: the source withdrew this plugin, the date and the source's reason, and that homeCore has not stopped or removed it."
/>

homeCore neither stops nor removes a withdrawn plugin. That is your decision:
read the reason, then keep it or remove it. A withdrawn plugin or version is
installed nowhere new.

## Turn off or remove a source

**Turn off** keeps the source in the list and stops reading it. **Remove**
takes it out of the list. Either way:

- its plugins leave the Catalog;
- the ones you installed stay installed and keep running;
- they get no more updates, and say **Source removed** in the Plugins list.

Adding the same source again, with the same key, brings the updates back.

## When a source has trouble

A source that fails says so on the Sources page and in the log. homeCore keeps
showing its last good list, and one source's trouble never hides the others.

| The source says | What happened | What to do |
|---|---|---|
| **New key to confirm** | Its list is now signed with a different key | Nothing new from it is used. Choose **Trust the new key** only if whoever runs the source says the key changed |
| **Needs attention**: an older list | It served a list older than the one homeCore already accepted | The list is refused. If the source really took something back, choose **Accept its list as it is** |
| **Needs attention**: cannot be reached | The address did not answer | Nothing. homeCore tries again; **Refresh** tries now |
| **Needs attention**: bad signature or list | The list is not signed by the source's key, or cannot be read | Nothing from it is used. Tell whoever runs the source |
| **Out of date** | No list has been accepted for three days | Check the reason on its card |

<Shot
  src="/img/screens/sources-key-changed.png"
  width={1360}
  height={1000}
  alt="The Sources page with one source marked New key to confirm: a red notice gives the new key's fingerprint, says nothing new from the source is used until an admin confirms it, and offers Trust the new key."
/>

## Sources in `homecore.toml`

A house set up from files can list its sources in
[`homecore.toml`](../getting-started/configuration.md):

```toml
[[sources]]
url        = "https://plugins.example.net/index.json"
name       = "Sam's plugins"          # optional: the source's own name otherwise
public_key = "<base64 of the source's pubkey.txt>"
enabled    = true
```

`public_key` is the key the source is pinned to. A source written here is
changed here, not in the app; its card says **Written in homecore.toml**.

Sources added in the app are saved in `config/plugins/sources.json`, with the
key each is pinned to. [Backups](../administration/backup-restore.md) carry
that file.

## One folder per plugin

From homeCore 0.3.26 every plugin homeCore installs keeps everything in one
folder of its own, whichever source it came from:

```
plugins/<plugin id>/
├── <version>/      # its program and screens
└── data/
    ├── config/     # its settings, device list, saved files
    ├── logs/
    └── tmp/
```

Before, all plugins shared `config/plugins/` and `config/logs/`.

### The move at upgrade

The first time homeCore 0.3.26 starts, it moves each installed plugin's files
into its folder, before any plugin runs. You don't have to do anything.

1. **A backup is made first**:
   `homecore-backup-before-plugin-folders-<time>.zip` in the backups folder.
   It holds each plugin's settings and saved files, without history, caches
   or logs. It appears in the list of kept backups.
2. Each plugin's files are copied, compared with the originals, and only then
   are the old ones removed.
3. The plugins start as usual.

The log says what is about to happen before it starts, and how long it took.

What stays where it was: `managed.toml`, and the settings of plugins you
listed by hand under `[[plugins]]` or placed on a plugin runtime.

:::tip If a plugin's move fails
That plugin keeps running on its old files and says so on its page, with the
reason. homeCore tries again at the next start. The usual cause is a file
sitting where the plugin's folder should be; its page names the file. Move or
delete it and restart homeCore.
:::

Backups made before the upgrade restore onto the new layout, and backups made
after it carry each plugin's whole `data/` folder except its logs, temporary
files and caches. Uninstalling a plugin removes its folder; with **keep
settings**, only its settings file stays.

### Going back to an older homeCore

Start the older homeCore on the same folder. It copies each plugin's settings
back to `config/plugins/` itself, so every plugin starts. Device lists are
made again by the plugins. Saved files (WLED backups, camera snapshots) and
logs stay in `plugins/<plugin id>/data/` and have to be moved back by hand if
you want them. An older homeCore contains nothing: every plugin runs
uncontained while it is in charge.
