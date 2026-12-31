---
id: stores
title: Plugin Stores
sidebar_label: Plugin stores
sidebar_position: 7
---

import Shot from '@site/src/components/Shot';

# Plugin Stores

A store is a signed list of plugins at a web address. The Catalog shows every
plugin from every store you have added, and installs them the same way.

homeCore's own store is always there. Its plugins are built, signed and
reviewed by homeCore. Any other store is run by someone else, and its plugins
are **not reviewed by homeCore**: nobody at homeCore has read, tested or
approved them. You add another store when you trust who runs it, and you
install a plugin from it when you trust who made it.

<Shot
  src="/img/screens/stores.png"
  width={1360}
  height={1000}
  alt="Settings › Plugins › Stores: tiles counting stores, plugins from other stores, installed ones and stores that need a look, then a card for homeCore's own store, one for an added store with its address, signing key and buttons, and the community store, not added."
  pins={[
    [1, 21.5, 35.8],
    [2, 21.5, 45],
    [3, 22.5, 57.2],
    [4, 86.5, 68],
    [5, 21.5, 75.8],
  ]}
  legend={[
    ['homeCore\'s own store.', 'Always on. It cannot be turned off or removed.'],
    ['A store you added.', 'Its name, who runs it and its rules, in the store\'s own words. The tag on the right says whether its list is up to date.'],
    ['Signing key.', 'The first part of the fingerprint of the key the store signs its list with. homeCore accepts only lists signed with it.'],
    ['Turn off and Remove.', 'Both keep the store\'s plugins installed and running. They stop getting updates.'],
    ['The community store.', 'Known to homeCore but not added until you add it.'],
  ]}
/>

Stores are managed in **Settings › Plugins › Stores**, by an admin. Every
change there is written to the [audit log](../administration/audit-log.md).

:::note Needs homeCore 0.3.26
Stores, containment and the one-folder-per-plugin layout all arrive with
homeCore 0.3.26. Upgrading moves each plugin's files once; see
[One folder per plugin](#one-folder-per-plugin).
:::

## The stores

| Store | Who runs it | Reviewed by homeCore | Added |
|---|---|---|---|
| **homeCore** | homeCore | Yes | Always |
| **homeCore community store** ([store.homecore.io](https://store.homecore.io)) | homeCore hosts the list; each author lists their own plugin | No | When you add it |
| Any other store | Whoever runs it | No | When you add it |

The community store is where plugin authors outside the project list their
work. homeCore checks that a listing is honest (the name, the repository, the
license) and never looks at the code. Its
[rules](https://store.homecore.io/rules/index.html) say what may be listed and
how a plugin is withdrawn. Authors: see
[Listing a plugin in the community store](./community-store).

A store holds no programs. Each package stays on its author's release page;
the store lists where it is and its checksum, and signs that list. homeCore
checks the signature, then checks every package it downloads against the list.

## Add a store

1. Open **Settings › Plugins › Stores** and choose **Add a store**. For the
   community store, choose **Look at it** on its card instead.
2. Paste the store's address (it must be `https`) and choose **Look at it**.
   homeCore reads the list and shows the store's name, who runs it, its
   rules, how many plugins it has and its **signing key**.
3. Check the signing key. If whoever runs the store gave you its key's
   fingerprint, it should start with the characters shown.
4. Choose **Add this store**.

<Shot
  src="/img/screens/stores-add.png"
  width={1360}
  height={900}
  alt="Add a store: the address field, the store's name with its plugin count and links to who runs it and its rules, its signing key fingerprint, a warning that homeCore does not run the store, and Add this store."
/>

Adding a store pins its key. From then on homeCore accepts that store's list
only when it is signed with that key, so nobody who takes over the address
can swap the list for another.

:::warning Add a store only if you trust who runs it
homeCore does not run other stores and has not looked at what is in them.
Adding one installs nothing: its plugins appear in the Catalog, each marked
with its store.
:::

## In the Catalog

Every card names its store, and a row of chips filters by store. A plugin
from another store shows its author, whether its source is open or closed,
and its license.

When two stores list the same plugin id, homeCore's own wins; between two
other stores, the one you added first. The Stores page counts the plugins a
store lists that the Catalog does not show, and says why for each.

## Install a plugin from another store

The install screen says where the plugin comes from, where it will run and
what it can do, then asks once.

<Shot
  src="/img/screens/stores-install.png"
  width={1360}
  height={1000}
  alt="The Catalog with a plugin from another store selected: a warning that it is not made or reviewed by homeCore, where it comes from, what it can do, the Run without containment switch, and the Install button."
  pins={[
    [1, 57, 36.5],
    [2, 57, 42.5],
    [3, 57, 49.4],
    [4, 57.5, 66],
    [5, 57, 84.4],
  ]}
  legend={[
    ['Not made or reviewed by homeCore.', 'Which store lists it. Install it only if you trust who made it.'],
    ['Where it comes from.', 'The repository it was released from, the version, and whether the source is open or closed.'],
    ['What it can do.', 'Kept to its own folder, can reach your network and the internet, and anything more it asks for: a port to listen on, a device such as a USB stick.'],
    ['Run without containment.', 'Off unless you turn it on. Leave it off unless the author says the plugin needs it.'],
    ['Version.', 'The latest, or an older one.'],
  ]}
/>

What a plugin **asks for** comes from the store's signed list, not from the
package. A package that asks for more than its listing said is refused.

Once installed, the plugin is tied to that store and that publisher. An
update must come from the same place; one from anywhere else is refused until
you remove the plugin and install it again.

## Containment

A plugin from another store runs **contained**: kept to its own folder.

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
  src="/img/screens/stores-plugin-contained.png"
  width={1360}
  height={1000}
  alt="A plugin's About tab: under Where it comes from, the store that lists it, Contained with a Run without containment button, the port its package asks for, and Can reach your network and the internet."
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
[plugin runtime](./runtimes), and so does one from another store. The Catalog
says **Needs a Node.js runtime** (or Python) when you have none, and asks
which to use when you have several.

- homeCore downloads the package, checks it against the store's list and
  hands it to the runtime. The runtime is never given an address to fetch.
- The package carries everything it needs. Nothing is fetched from the
  internet while it installs, and no install script of the plugin's runs.
- It runs on the interpreter homeCore supplies, not one of its own.
- The runtime keeps it to its own folder there, and the plugin's page says
  so. **Run without containment** works the same way.

:::note The runtime must be 0.2.13 or later
An older runtime cannot install a store's plugin safely, so homeCore gives it
none and names the runtime to update. Pull the newer image and restart its
container; its plugins and key stay.
:::

## Updates

Plugins from other stores are **never updated automatically**. A plugin with
an update says **Update ready** on its page and in the Plugins list.

An update that asks for more than the version you run says so before you
confirm.

<Shot
  src="/img/screens/stores-update-asks-more.png"
  width={1360}
  height={760}
  alt="The update dialog for a plugin from another store: where it downloads from, that it is not reviewed by homeCore, and a line saying this version asks for more, a port and a device."
/>

## Withdrawn plugins

A store can withdraw a plugin, or one version of it, and give a reason. If
you have it installed, its page shows the store's reason and when.

<Shot
  src="/img/screens/stores-withdrawn.png"
  width={1360}
  height={760}
  alt="A plugin's page with a red notice: the store withdrew this plugin, the date and the store's reason, and that homeCore has not stopped or removed it."
/>

homeCore neither stops nor removes a withdrawn plugin. That is your decision:
read the reason, then keep it or remove it. A withdrawn plugin or version is
installed nowhere new.

## Turn off or remove a store

**Turn off** keeps the store in the list and stops reading it. **Remove**
takes it out of the list. Either way:

- its plugins leave the Catalog;
- the ones you installed stay installed and keep running;
- they get no more updates, and say **Store removed** in the Plugins list.

Adding the same store again, with the same key, brings the updates back.

## When a store has trouble

A store that fails says so on the Stores page and in the log. homeCore keeps
showing its last good list, and one store's trouble never hides the others.

| The store says | What happened | What to do |
|---|---|---|
| **New key to confirm** | Its list is now signed with a different key | Nothing new from it is used. Choose **Trust the new key** only if whoever runs the store says the key changed |
| **Needs attention**: an older list | It served a list older than the one homeCore already accepted | The list is refused. If the store really took something back, choose **Accept its list as it is** |
| **Needs attention**: cannot be reached | The address did not answer | Nothing. homeCore tries again; **Refresh** tries now |
| **Needs attention**: bad signature or list | The list is not signed by the store's key, or cannot be read | Nothing from it is used. Tell whoever runs the store |
| **Out of date** | No list has been accepted for three days | Check the reason on its card |

<Shot
  src="/img/screens/stores-key-changed.png"
  width={1360}
  height={1000}
  alt="The Stores page with one store marked New key to confirm: a red notice gives the new key's fingerprint, says nothing new from the store is used until an admin confirms it, and offers Trust the new key."
/>

## Stores in `homecore.toml`

A house set up from files can list its stores in
[`homecore.toml`](../getting-started/configuration.md):

```toml
[[stores]]
url        = "https://plugins.example.net/index.json"
name       = "Sam's plugins"          # optional: the store's own name otherwise
public_key = "<base64 of the store's pubkey.txt>"
enabled    = true
```

`public_key` is the key the store is pinned to. A store written here is
changed here, not in the app; its card says **Written in homecore.toml**.

Stores added in the app are saved in `config/plugins/stores.json`, with the
key each is pinned to. [Backups](../administration/backup-restore.md) carry
that file.

## One folder per plugin

From homeCore 0.3.26 every plugin homeCore installs keeps everything in one
folder of its own, whichever store it came from:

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
