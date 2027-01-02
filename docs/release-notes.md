---
id: release-notes
title: Release Notes
sidebar_label: Release notes
sidebar_position: 99
toc_max_heading_level: 2
---

import ReleaseFilter from '@site/src/components/ReleaseFilter';

# Release Notes

Detailed history of homeCore releases. Each entry summarizes what
operators see: UI changes, stability fixes, configuration updates,
and any flags that affect upgrade. Per-component git tags and CI
state are tracked separately on the
[ci-glance dashboard](https://homecore-io.github.io/ci-glance/).

Component releases follow **per-component SemVer**; the `0.1.x`
cohort moves roughly together but not all components ship in every
patch round. The release matrix for each version below lists which
components were tagged.

**Every core release has an entry here**, including the rounds where
nothing an operator would notice changed; those say so. An entry is
written as part of cutting the release, because a tag with no entry is
a release nobody outside the workspace can find out about.

<ReleaseFilter />

---

## homeCore 0.3.30: two fixes to install soon, 2027-01-02

Update homeCore to **0.3.30**. It has two fixes and nothing else.

- **Scheduled backups could run without a pause.** homeCore makes one backup
  before it moves your plugins to folders of their own (on the first start of
  0.3.26 or later). A day after that it took that backup for the newest one,
  and made a new backup as soon as the last was done. Each pushed out an
  older one, until every backup kept was minutes old. Now a backup is made
  only when it is due, and never straight after another.
- **homeCore's memory grew for as long as it ran.** The built-in MQTT broker
  kept the messages it had already delivered, up to 1 GB for each
  subscription. On a busy house that was about 90 MB an hour. It now keeps at
  most 8 MB for each.

### Upgrade notes

- **Look at your backups** under **Settings › Data and backups**. If they are
  all minutes apart, your older ones are gone. Copies you made elsewhere are
  not affected. The daily backups fill up again from now on.
- **Can't update yet?** Rename the file
  `homecore-backup-before-plugin-folders-….zip` in the backups folder so that
  its name no longer starts with `homecore-backup-`. The nonstop backups end
  within a minute, without a restart. Restarting homeCore frees the memory
  until it grows again.
- An MQTT client that falls more than 8 MB behind on what it subscribed to now
  misses the oldest messages, and homeCore's log says so. Before, it could be
  about 1 GB behind.
- The app and the plugins are unchanged.

| Component | Version |
|---|---|
| homeCore | 0.3.30 |

---

## Plugins follow a replaced device, 2027-01-01

Update homeCore to **0.3.29**, the app to **0.1.140**, and the Thermostat,
ESPresense and Matter plugins.

- **Replacing a device now reaches plugins too.** A thermostat's sensors and
  its switch, the devices shared with other apps through the Matter bridge,
  and the modes ESPresense's times of day follow all move to the new device.
  Before, you had to change those by hand and nothing told you so. See
  [Devices named in a plugin's settings](/docs/devices/overview#devices-named-in-a-plugins-settings).
- **The Matter bridge keeps the device's identity**, so the other app should
  keep its room and automations. That works when both devices are the same
  kind. We tested it with a Matter controller, not yet with Apple Home,
  Google Home or Alexa themselves.
- **You see what plugins use** in a device's **Used by** list, in the preview
  and result of a replacement, and before you delete a device or a mode. A
  plugin that is stopped or doesn't answer is listed as **Could not be
  asked**, so nothing is missed without a word.
- **Deleting a heater's switch no longer leaves the heater on.** When a plugin
  says it controls a switch and the switch is on, homeCore turns it off and
  waits for it to report off before deleting it. If it can't confirm that,
  nothing is deleted until you answer a second question.

### Upgrade notes

- Update homeCore first, then the app, then the plugins. The three plugins
  need homeCore 0.3.29, and the Catalog offers them once you have it.
- **Using the API or hc-tui:** deleting a switch that may still be on answers
  409 (`may_still_be_on`) with the reason. Send `may_stay_on=true` to delete
  it anyway. Running a scene while one of its devices is being deleted
  answers with that device under `not_sent`; the app doesn't show this yet.
- **Thermostats set up in `thermostat.toml`:** a replacement is kept the way a
  change on the thermostat's page is. If you edit that entry in the file
  later, put the new device's id there too, or it goes back to the old one.
  The log says so when it happens.
- **Plugin authors.** A plugin that stores other plugins' device ids can take
  part by answering two requests; see
  [the plugin guide](/docs/plugins/developing-plugins#when-one-of-those-devices-is-replaced-or-deleted).

| Component | Version |
|---|---|
| homeCore | 0.3.29 |
| App | 0.1.140 |
| hc-thermostat | 0.2.10 |
| hc-espresense | 0.1.26 |
| hc-matter | 0.2.10 |

---

## Matter 0.2.9, 2027-01-01

Update the Matter plugin to **0.2.9**.

- A security update to the WebSocket library the plugin carries (`ws`
  8.23.4): a crafted message could stall or overload the plugin. The plugin
  uses it only to connect to its own Matter server and to your homeCore, so
  the risk to a house was low; this keeps the package current.

### Upgrade notes

- Nothing to change.

| Component | Version |
|---|---|
| hc-matter | 0.2.9 |

---

## Replacing a device, 2027-01-01

Update homeCore to **0.3.28** and the app to **0.1.139**.

- **Replace one device with another.** On a device's page, **Use another
  device instead** moves everything that uses it to a device you pick:
  automations, rotations, scenes, alert rules, ignored alerts, helper groups
  and thresholds, and the app's favorites, room sources and "ask first"
  choices. The new device can take the old one's name and room; the old one
  is then named "(replaced)". See
  [Replacing a device](/docs/devices/overview#replacing-a-device).
- **A preview first.** It lists every place that will change, and warns when
  something in use is missing on the new device, such as a reading an
  automation waits for. You can go ahead anyway.
- **A device's page says what uses it**, from homeCore itself, including
  scripts and MQTT topics that name it.
- **Deleting a device tidies up.** The delete shows what uses the device
  first. Scenes, helper groups and ignored alerts let go of it, and an alert
  rule that watched only that device is turned off and says why. A threshold
  helper that followed it is marked as having lost its device and keeps its
  last state until you give it another. Before, those kept pointing at a
  device that was gone.

### Upgrade notes

- Nothing to change. Update homeCore before the app.
- **Not carried over:** the old device's history stays with it. Scripts and
  MQTT topics that name the old device are listed for you to change by hand,
  and plugin settings that name it are not changed. That includes the
  thermostat plugin's sensors and the devices you share with other apps
  through the Matter bridge: change those on the plugin's page.
- Tidying up runs when a person deletes a device, not when a plugin drops
  one, since that device can come back.

| Component | Version |
|---|---|
| homeCore | 0.3.28 |
| App | 0.1.139 |

---

## Plugin logos, and plugins that say when they stop, 2027-01-01

Update homeCore to **0.3.27** and the app to **0.1.138**, then update every
plugin.

- **Every official plugin has its logo.** Hue, Lutron, Sonos, Roku and the
  rest show their maker's mark; Weather, Thermostat and Assistant have
  homeCore's own. The marks only name the product a plugin works with.
- **Logos lead.** The logo is larger on **Settings › Plugins**, in the
  Catalog and on a plugin's own page, on a white plate so it reads the same
  in light and dark themes. A plugin whose author ships a second icon for
  dark themes keeps its own pair.
- **A plugin's device count is current.** After an install or a change, a
  plugin reports its devices within a few seconds. It used to take up to a
  minute, and a fresh install showed no devices until then.
- **Two copies of one plugin.** When one of two copies stops, the plugin and
  its devices stay online and the "copies are running at once" problem
  clears at once. Before, the whole plugin and all its devices showed
  offline for up to a minute.

### Upgrade notes

- Nothing to change. Update homeCore first, then the app, then the plugins.
- The logos and the quicker reports arrive with each plugin's update, so a
  plugin not yet updated keeps its category's symbol.
- **Plugin authors.** Build against the new SDKs to get both changes; there
  is nothing to change in your code. An icon without a dark file now sits on
  a white plate; see [Its icon](/docs/plugins/developing-plugins#its-icon).

| Component | Version |
|---|---|
| homeCore | 0.3.27 |
| App | 0.1.138 |
| Rust SDK | 0.6.22 |
| Python SDK | 0.5.21 |
| Node.js SDK | 0.4.20 |
| .NET SDK | 0.4.19 |
| hc-caseta | 0.2.9 |
| hc-ecowitt | 0.2.9 |
| hc-espresense | 0.1.25 |
| hc-hue | 0.3.15 |
| hc-isy | 0.2.4 |
| hc-lutron | 0.2.9 |
| hc-mysa | 0.2.9 |
| hc-nuheat | 0.2.9 |
| hc-reolink | 0.2.10 |
| hc-roku | 0.2.10 |
| hc-sonos | 0.2.9 |
| hc-thermostat | 0.2.9 |
| hc-weather | 0.2.10 |
| hc-wled | 0.2.15 |
| hc-yolink | 0.2.13 |
| hc-zwave | 0.2.11 |
| hc-matter | 0.2.8 |
| hc-zigbee | 0.1.4 |
| hc-mcp (Assistant) | 0.2.9 |
| hc-esphome | 0.1.9 |

---

## Plugins from other sources, 2026-12-31

Update homeCore to **0.3.26**, plugin runtimes to **0.2.13** and the app to
**0.1.137**.

- **Plugin sources.** **Settings › Plugins › Sources** adds a list of plugins
  by its address. homeCore shows the fingerprint of the key the list is signed
  with before you add it, and refuses the list if that key ever changes. See
  [Plugin sources](/docs/plugins/sources).
- **homeCore community plugins.** [plugins.homecore.io](https://plugins.homecore.io)
  is a list anyone can register a plugin in. Its plugins are listed by their
  authors, **not reviewed, tested or vouched for by homeCore**, and every
  install says so and asks you to accept that.
- **Containment.** A plugin from another source is kept to its own folder: it
  cannot read homeCore's settings, database or other plugins, and can only
  listen on a port or open a device its listing asked for. An admin can turn
  this off for one plugin; its page then says who did and when.
- **Node.js and Python plugins** from a source install onto a plugin runtime,
  on homeCore's own interpreter, with nothing fetched from the internet by
  the plugin's package, and are contained there too.
- **One folder per plugin.** Every plugin's settings, logs and saved files now
  live in its own folder.
- **Small things.** A plugin installed on a runtime has its page from the
  moment it is placed, and says why if it keeps exiting. A fresh install no
  longer shows one restart. homeCore keeps a checked interpreter instead of
  downloading it again for every install.

### Upgrade notes

- **Files move at the first start**, before any plugin runs, and homeCore
  saves a backup first. Nothing to do; see
  [One folder per plugin](/docs/plugins/sources#one-folder-per-plugin).
- **Update plugin runtimes to 0.2.13.** An older runtime keeps running what it
  has, but a plugin from another source cannot be installed on it.
- **Containment needs Linux with Landlock.** Elsewhere a plugin from another
  source is not started until an admin chooses to run it without.
- Update homeCore before the app.
- **Plugin authors.** [Listing a plugin](/docs/plugins/community-plugins) has
  the steps and three small plugins to copy from. Python plugins need
  **Python SDK 0.5.20** to run contained: earlier versions bind a port while
  connecting, which containment refuses.
- homeCore's own plugins and the official Catalog are unchanged.

| Component | Version |
|---|---|
| homeCore | 0.3.26 |
| Plugin runtimes | 0.2.13 |
| App | 0.1.137 |
| Python SDK | 0.5.20 |

---

## Plugins can carry their own icon, 2026-12-31

Update homeCore to **0.3.25** and the app to **0.1.136**.

- A plugin's author can give it an icon. The Catalog shows it before you
  install the plugin, and **Settings › Plugins** shows it after. A plugin
  without one keeps its category's symbol.
- homeCore checks every icon before showing it: a plain drawing or a small
  picture, nothing that can run or load anything. A plugin whose icon fails
  the check installs without it, and the install says why.
- **No plugin ships an icon yet**, so the lists look the same today. Icons
  for homeCore's own plugins come in a later round.

### Upgrade notes

- Nothing to change. Update homeCore before the app: the app asks homeCore
  for the icons.
- **Plugin authors.** Add `icon` (and `icon_dark` for dark themes) to the
  plugin's metadata; the release workflows carry it from there. See
  [Its icon](/docs/plugins/developing-plugins#its-icon).

| Component | Version |
|---|---|
| homeCore | 0.3.25 |
| App | 0.1.136 |

---

## A reliability round: a full review of homeCore, and its fixes, 2026-12-30

Update homeCore to **0.3.24**, the app to **0.1.135**, and every plugin from
**Settings › Plugins** (**Update all**). Nothing new to learn: this round
makes what is there behave.

**Automations**

- A **Restart** automation whose second firing did not pass its conditions
  no longer cuts the first run short. That could drop a motion rule's
  "off" step and leave lights on.
- 20 and 20.0 are the same number in conditions and triggers.
- A quick restart of homeCore no longer runs a time trigger a second time,
  and a late clock tick still fires the times it passed.
- One automation with a script error no longer stops the others that the
  same event starts. The failure is in that automation's history.
- A script that waits reads devices as they are after the wait, not before.
- An automation held off because a device is missing shows why in the list,
  and runs once the device is there. **Turn on** for several at once turns
  on what can run and names what cannot.
- Alerts that were standing before a restart do not run their automations
  again or notify again. A "for 30 minutes" count that was running carries
  on from when it began.

**Devices and plugins**

- When a plugin stops, its devices go offline at once and come back when it
  does. They used to keep their last state and look alive.
- One device that does not answer is no longer reported as its plugin
  failing.
- Renaming a device while it reports no longer loses the name or the
  report.
- A plugin whose program is missing after a restore says **install it
  again from the Catalog** on its page, instead of quietly retrying.
- Commands a plugin could not send while its connection was down are sent
  when it is back.
- A profile under **Settings › Devices over MQTT** that uses the same name
  as an installed plugin is refused, with the plugin named. It used to mix
  the two sets of devices and send commands twice.

**Backup and restore**

- A restore is all or nothing. If it fails or homeCore stops partway,
  everything is put back as it was, and the archive is kept as
  `restore-failed.zip`.
- A backup now carries each plugin's settings file, the device groups and
  the MQTT profiles.

**Security**

- The address whitelist no longer lets a page from another website use
  homeCore through your browser.
- PIN changes are limited to five tries in 15 minutes.
- Someone who is not an admin cannot save an automation that reaches an
  admin-only device action.
- Sign-in tries can be counted per person rather than for everyone behind
  the web app. See the upgrade notes.

**Logs**

- `hc-cli logs -f` no longer misses lines that arrive together. The Logs
  page and the terminal app say "312 lines skipped" when they fall behind.

### Upgrade notes

- **Sign-in limit behind the web app.** homeCore sees every sign-in as
  coming from the app's server, so one person's wrong passwords could lock
  out the house. To count per person, set
  [`[auth] trusted_proxies`](/docs/administration/users-auth) to the address
  homeCore sees the app connect from. Nothing changes until you do.
- **Zigbee2MQTT profile users.** The example profile's devices are now
  `z2m.<name>`. A copy you already made keeps working, but if you also run
  the Zigbee plugin, homeCore will warn that the two share a name: give the
  profile another `instance`.
- **Calendar addresses** are shown only to people who may edit automations.
- **Going back to 0.3.23** is possible, but standing alerts may notify once
  more: the older version cannot read the new record of them.
- **Plugin authors.** Python needs paho-mqtt 2.2.0 or newer. A message over
  256 KiB is refused (Python and .NET raise, Node.js returns false). All
  four SDKs have a helper for a plugin that saves to its own config file;
  see [Developing plugins](/docs/plugins/developing-plugins).

| Component | Version |
|---|---|
| homeCore | 0.3.24 |
| App | 0.1.135 |
| `hc-cli` | 0.1.6 |
| Terminal app (`hc-tui`) | 0.1.12 |
| Plugin SDKs | Rust 0.6.21, Python 0.5.19, Node.js 0.4.19, .NET 0.4.18 |
| Plugins | Caséta 0.2.8, Ecowitt 0.2.8, ESPresense 0.1.24, Hue 0.3.14, ISY 0.2.3, Lutron 0.2.8, Mysa 0.2.8, NuHeat 0.2.8, Reolink 0.2.9, Roku 0.2.9, Sonos 0.2.8, Thermostat 0.2.8, Weather 0.2.9, WLED 0.2.14, YoLink 0.2.12, Z-Wave 0.2.10 |

---

## Weather page: a Refresh button, and it shows when it is fetching, 2026-12-29

Update the Weather plugin to **0.2.8** from **Settings › Plugins**. The app
and homeCore do not change.

**Refresh from the page.** The Weather page has a **Refresh** button beside
the places. It reads the weather, the warnings and the map's pictures now
instead of on their next turn.

**You can see it working.** While the plugin is asking a service, the
"updated 3 min ago" line becomes a spinner with "Refreshing" or "Fetching
map pictures". While map pictures are arriving, a line across the top of the
map fills and the count is under it ("Fetching pictures, 5 of 13"), so a map
that is still filling after an install or a restart says so.

**Fixed.** The Clouds button was missing until the radar pictures had all
arrived. Both are there from the start.

| Component | Version |
|---|---|
| Weather (`hc-weather`) | 0.2.8 |

---

## A full Weather page, with live radar, 2026-12-29

Update the app to **0.1.134** and the Weather plugin to **0.2.7** (from
**Settings › Plugins**). homeCore itself does not change.

**Everywhere has a Weather page.** With the Weather plugin installed,
**Weather** appears in the sidebar under Everywhere, and in the Everywhere
switcher on a phone. It shows one place at a time, chosen at the top from the
places in the plugin's settings:

- warnings in force, with the full text behind **Read it**
- the weather now as a moving sky, with how it feels, the high, the low and
  the chance of rain
- a map you can pan and zoom, with live radar or satellite clouds over the
  streets, and a play button and slider for the last two hours
- the next 24 hours as a temperature curve over rain chance, and seven days
- wind, air quality, humidity, UV, pressure and its trend, rain and snow,
  and the sun's path with sunrise and sunset

**Displays can show it.** Weather is one of the pages a display can be given,
in **Settings › Displays**.

**What to know before you rely on the map.** Radar is NOAA's and covers the
continental United States; clouds are NASA's, cover the Americas and run
about an hour behind. A place outside them gets its weather and a line saying
there is no picture for it. The plugin fetches the pictures itself (about
6 MB a place, old ones deleted) and asks those services for the area around
each place. **Radar and clouds for the Weather page** in the plugin's
settings turns that off. The streets under the pictures come to your browser
from OpenFreeMap; with no way out to the internet the pictures still show, on
a plain ground.

**New readings.** Each place's device now carries `sunrise` and `sunset`.

**For plugin authors.** A plugin can add a page under Everywhere (the
`app.page` slot) and can use the app's map in its screens (`<hc-map>`). Both
are in the [plugin guide](https://github.com/homeCore-io/homeCore/blob/develop/docs/plugin-development.md).

**Not in this release.** Temperature and wind layers on the map, and radar
outside the United States.

| Component | Version |
|---|---|
| App (`hc-web-svelte`) | v0.1.134 |
| Weather (`hc-weather`) | 0.2.7 |

---

## ESPresense: quicker room changes, and no detours through rooms you walk past, 2026-12-29

Update ESPresense to **0.1.23** from **Settings › Plugins**. Nothing else
changes, and there is nothing to set.

**Leaving a room is noticed sooner.** When a node stops hearing someone
while another node hears them, the plugin now gives the room up after one
and a half of that node's longest recent gaps between readings, and never
sooner than 6 seconds. It used to wait four of its usual gaps: 8 seconds for
a node that reports every 2, and 16 or more for a slower one. In a replay of
a walk out of a bathroom, the wait fell from 17 seconds to 6.

**Walking past a room no longer puts you in it.** A node that hears someone
once, near the edge of its reach, moves nobody until it hears them a second
time. Before, one such reading could take someone for several seconds, and
the room they were walking to then had to wait its turn.

**What it costs.** Walking into a room whose first reading lands at the edge
of the node's reach waits for the second reading, about 2 seconds. And a
node that misses two reports in a row while another node hears the same
phone can now lose that person for a moment.

**Unchanged:** the settings and their values, how rooms are compared (0.5 m
nearer, held, median over 6 s), and how long someone stays in a room no node
hears them in.

| Component | Version |
|---|---|
| hc-espresense | 0.1.23 |

---

## Installs you can watch, and pairing that says what is happening, 2026-12-28

Update homeCore to **v0.3.23** and the app to **v0.1.133**, pull the runtime
image again (runtime 0.2.12), then update Zigbee to **0.1.3** from
**Settings › Plugins**.

**Installing on a runtime shows its steps.** Installing a plugin that runs
in a runtime, such as Zigbee or Matter, used to show "Waiting for…" until
it was running, which with a first download of Node.js and Zigbee2MQTT can
be minutes. The Catalog now lists the steps: sent to the runtime, the
interpreter, the engine (Zigbee2MQTT), the plugin, setting up, starting.
The download under way shows its size, how much has arrived and about how
long is left.

- A step that fails is marked, with the reason, and the runtime tries
  again at its next check-in. Before, the reason was only in the runtime's
  log and the page waited without saying anything.
- On **Settings › Plugins**, an update on its way to a runtime names its
  step ("Updating to 0.1.3 · Zigbee2MQTT 2.14.4, 6.2 MB of 11.5 MB").
- The time left is for the download under way, not the whole install.
- This needs all three: homeCore 0.3.23, the app 0.1.133 and runtime
  0.2.12. With an older runtime the install works as before and the page
  keeps its old wording, so **pull the runtime image and restart its
  container** to see the steps.
- Plugins that run in homeCore itself are a few megabytes and are
  unchanged.

**Zigbee: pairing as it happens.** The Overview and Devices pages share a
pairing panel. While pairing is open it shows the time left and says
plainly when no device has tried to join yet. Each device that does gets a
row with three steps, Found, Read and Added, and a line about what is
happening: that Zigbee2MQTT is reading it, that it has gone quiet and
needs its button pressed, that it could not be read, or what it was added
to homeCore as. The rows stay for five minutes after pairing closes, with a
count of what was added. The pages refresh every 1.5 seconds while pairing
is open.

**Zigbee: signal figures that add up.** The Signal tile on the Overview
counted only "good" devices, so three devices with one fair link read
"2 good". It now counts good, fair and weak, says how many devices it
covers and how many have sent no reading yet. The chart's bars now match
those words; before, a fair device could sit in a red bar.

Unchanged: how installs, pairing and signal readings themselves work.
Nothing to change in any config file.

---

## A second Zigbee network, and rooms that read their thermostat, 2026-12-28

Update homeCore to **v0.3.22** and the app to **v0.1.132**, then update the
plugins from **Settings › Plugins**. Released together: hc-zigbee 0.1.2,
hc-zwave 0.2.9, hc-matter 0.2.7, hc-espresense 0.1.22, hc-hue 0.3.13,
hc-wled 0.2.13, hc-reolink 0.2.8, hc-roku 0.2.8, hc-sonos 0.2.7,
hc-weather 0.2.6 and hc-thermostat 0.2.7.

**A second Zigbee network.** One copy of the Zigbee plugin runs one adapter
and one network. With homeCore 0.3.22 you can add the plugin again for
another network: it installs as "Zigbee 2", with its own page, settings,
backups and devices (`zigbee-2.…`). Before, homeCore refused a second copy.
Give each copy its own adapter. See
[A second Zigbee network](/docs/plugins/zigbee#a-second-zigbee-network).

- Each copy's Zigbee2MQTT speaks under its own MQTT topics
  (`zigbee2mqtt-2`), which homeCore's broker gives to that copy alone.
- A copy's page port defaults to one up from the first (8486). If another
  program holds the port, Zigbee still runs: the page stays closed and a
  notice names the port. Before, Zigbee2MQTT kept failing to start.

**Rooms read their thermostat.** A room's temperature now comes from its
thermostat when it has one, then from its temperature sensors. Rooms whose
only thermometer is a NuHeat thermostat showed no temperature at all; they
do now. A room with both a thermostat and sensors will show the
thermostat's reading from this release on.

- Each room has a **Temperature from** choice, in **Settings › Rooms** and in
  the room page's Customize panel: Automatic, any device in the room that
  reports a temperature, or Don't show.
- Humidity follows the same device when it reports one.

**Runtimes are no longer in the Plugins list.** A Node.js or Python runtime
showed as a plugin card. They are on **Runtimes**, where they belong.

**Plugins that serve everything from one copy install once.** Hue, WLED,
Reolink, Roku, Sonos, Weather, Thermostat and ESPresense no longer offer
**Add another**: one copy already handles every bridge, controller, camera
or speaker, and a second listed each device twice. Copies you already have
keep running. Z-Wave, Zigbee, Matter, Lutron, Caséta, Ecowitt and the
account plugins still install more than once.

**Z-Wave.** A second copy of the plugin starts with no server address and a
notice asking for one. Before, it connected to the default address, which is
usually the first copy's server, and listed every node twice.

**Matter.** A second copy's bridge no longer offers the first copy's Matter
devices, and it has its own serial and name ("homeCore 2"), so two bridges
in one home are two accessories. The first copy's bridge is unchanged.

**Upgrade notes.**

- Add a second Zigbee network only after homeCore is on 0.3.22; an older
  homeCore refuses it.
- If a room now shows a different temperature than you expect, pick its
  source in **Settings › Rooms**.

---

## App v0.1.131: plugin updates you can't miss, 2026-12-28

Update the app image. homeCore is unchanged.

**Settings › Plugins** now raises an amber banner whenever an update is
ready, for one plugin as much as for several. It names what is ready
and carries the button: **Update** for one, **Update all** for more.
Before, a single update showed only as a small chip on its card.

While updating, the banner names the plugin being installed, counts it
off and shows a bar, and that plugin's card is outlined with a spinner.
The result stays until you dismiss it: green when everything updated,
red with the reason when something did not. A plugin's own page lights
its update notice the same way and shows a spinner while it installs.

## hc-ecowitt 0.2.7: sensors go offline when readings stop, 2026-12-28

Update the Ecowitt plugin from Settings › Plugins. Nothing to change.

When a gateway dropped off the network, the plugin raised a notice and
marked the gateway offline, but its sensors kept showing as available
with readings from hours before. A sensor that misses three reports in
a row is now marked offline, and comes back with its next reading. With
the gateway's usual 60 second uploads that is about three minutes; the
plugin measures the pace from the reports themselves, and never waits
less than 90 seconds. This also catches one sensor whose battery has
died while the rest keep reporting.

The "gateway is silent" notice appears after three minutes instead of
ten. After a restart, the notice says no upload has arrived since the
plugin started, where it used to say none had ever arrived.

Expect this on upgrade: if a gateway is down, its sensors go offline a
few minutes after the plugin starts, and alerts or automations that
watch for offline devices will see that.

## homeCore v0.3.21: stopping has a limit, 2026-12-28

Update the homeCore image. Nothing to change in your settings.

- **A stop always ends.** homeCore gives its plugins 7 seconds to stop
  and its last saves 10 seconds. Past that it logs which limit was
  reached and exits, instead of waiting until something kills it. The
  log now says what it is waiting on at each step.
- **A second stop signal ends it at once.** It used to be ignored, so a
  stuck stop could only be ended with a hard kill. The log says what may
  not have been saved.
- **Nothing a plugin started is left behind.** If a plugin starts other
  programs (a wrapper script, an engine) and they outlive it, homeCore
  asks them to stop, then ends them after 2 seconds. To do this each
  plugin now runs in its own process group. If you run homeCore in a
  terminal, Ctrl-C now reaches homeCore alone, which then stops its
  plugins itself.

## App v0.1.130: pages no longer stall after several reloads, 2026-12-28

Update the app image. homeCore is unchanged for this, and there is
nothing to change.

- **The stall.** Over plain http a browser allows six connections to
  one address. A page you left by reloading or typing an address was
  kept by the browser for the Back button, still holding its live
  connection. After five of those the next page had none left: it sat on
  "Reading from the plugin", or did not load, for about 30 seconds. A
  page now lets go of its connections when you leave it and picks up
  what it missed if you come back. Plugin pages reached on the app's
  plain http port were the ones most affected; https through hc-proxy
  never had the limit.
- **A slow plugin screen says so.** A plugin's screen that has not
  appeared after 5 seconds says it is still loading, and a load that
  failed is tried again by itself.

## App v0.1.129: modes are in System, 2026-12-27

Update the app image. homeCore is unchanged, and so is hc-proxy: this
is the first app release that does not publish a new proxy with it.

A mode is homeCore's own and belongs to the house, but Settings listed
it as a device missing a room. A mode now reads **System** where a room
would be: in the Devices list, on its own page, and in the device
pickers on Alert rules, Asking first and Helpers. Modes no longer count
under the **No room** chip or appear on the No room page, a mode's page
no longer offers a room, and moving several devices to a room skips any
modes among them and says so.

Timers and switches made on the Helpers page can still be given a
room, so one without a room still says No room.

## hc-proxy keeps its own version, 2026-12-27

Nothing to update. The https proxy (`ghcr.io/homecore-io/hc-proxy`) used
to get a new version with every app release, whether or not it had
changed, so most of its versions from 0.1.112 to 0.1.128 are the same
proxy under a new number. From now on it gets a new version only when
the proxy itself changes, and its own entry here when it does.

If your compose file uses `hc-proxy:latest`, as the ones homeCore ships
do, nothing changes for you: `latest` stays on 0.1.128 until the proxy
next changes. If you pinned the proxy to the app's number, stop doing
that; an app release no longer publishes a proxy with the same number.

## App v0.1.128: pages that draw the house, 2026-12-27

Update the app image. homeCore is unchanged. Many of the app's own
pages now draw what they used to list.

**Everywhere**

- **Security.** Each door and lock is a tile with a drawing: a door
  shut or swung open, a padlock closed or lifted, red when it needs
  attention, dashed when it does not answer.
- **Water.** A drop per leak sensor, ticked when dry and unmistakable
  when wet, and the valve drawn with water running while it is open.
- **Media.** A card per player with its artwork, or a drawn screen or
  speaker when it has none.
- **Climate.** Every temperature sensor is a tile with its last 24
  hours.
- **Lights.** A light that reports a color shows it.

**Alerts**

- **Alerts with one cause are one card**: several automations broken
  by the same removed device, or three or more devices of one plugin
  not answering. The card counts them, **Show all** lists each with
  its own actions, and the card's actions apply to all of them.
- **A picture of what is open** at the top: by kind, where from, and
  for how long. Press a bar to see only those.
- **Settings › Alerts** folds the plugins' alerts under a header per
  plugin, with a mark for error, warning or information on each row.

**Settings**

- **Plugins** is a card per plugin, with a dot per device in the color
  of its state.
- **Devices** has a band above the list: devices by kind and by
  plugin, how many answer, and low batteries. Press a part to see only
  those devices.
- **Settings and System** draw their figures, and System shows what
  the disk holds.
- **Rooms** shows each room's picture, as Home draws it.
- **Scenes** is a card per scene: its colors, the devices a homeCore
  scene sets, or the keypad button of a plugin's scene.
- **Helpers** draws a timer as a ring with the time left, and a switch
  as a switch.
- **Rotations** shows each rotation's choices in a row, with the one
  that is on now and the next one marked.
- **People and access** is a card per person, and the roles table
  uses ticks in place of Yes and No.
- **Asking first** has an icon per kind of device.
- **Devices over MQTT** draws its figures and a dot per device.
- **Displays** is a card per display with a small drawn screen and the
  pages it carries.

**Rooms and cameras**

- **A room with very little in it** gets a taller picture and a list of
  what it has, on every size of screen.
- **A camera event with no picture says why**: no still was taken, it
  is no longer kept, or it could not be loaded. Tiles no longer go
  blank.

**What behaves differently**

- **Settings › Scenes** sorts from a **Sort by** picker; there are no
  column headers to press.
- A leak sensor's tile on **Water** opens the sensor.
- A kind in the Devices band is a filter of its own, shown as a chip
  you can clear.
- A browser tab left hidden lets go of its live connection after 30
  seconds and takes it up again when shown, so many open tabs no
  longer hold the house's connections.

**Upgrade notes.** Nothing to change.

**Release matrix.** App v0.1.128. homeCore stays at v0.3.20.

## hc-wled 0.2.12: the lights, drawn, 2026-12-27

Update the plugin from **Settings › Plugins**. homeCore is unchanged.

- **Overview opens with The lights now**: a card per controller with
  its strip drawn segment by segment in the colors it shows, glowing at
  its brightness. A running effect moves over its palette; this is a
  sketch of the effect, not its exact pattern. Off is dark, and a
  controller that does not answer is crossed.
- Each card says what runs, how bright, how many LEDs and segments,
  the firmware, and when an update waits. Tap a card to open the
  controller.
- If a controller's palettes cannot be read, the page says so, draws
  plain colors and asks again each minute.

**Upgrade notes.** Nothing to change.

**Release matrix.** hc-wled 0.2.12.

## Plugin pages you can read at a glance, 2026-12-27

Update the plugins from **Settings › Plugins**. homeCore and the app
are unchanged. Each plugin's **Overview** tab now draws what it looks
after instead of counting it, and updates as the house changes.

- **Z-Wave 0.2.8.** A live map of every device's route to the
  controller. Hover or tap a device to light its path. Tiles draw
  signal, batteries and hops, and the controller shows its traffic and
  the radio noise around it.
- **Reolink 0.2.7.** Each camera's newest still, with what it sees now,
  and the last 24 hours as a row per camera with a mark at each
  sighting.
- **Hue 0.3.12.** A bar per light in its color and brightness, a card
  per room and zone with each light as a swatch and its scenes as
  palettes, what each sensor says now, and each bridge drawn with its
  controls.
- **Lutron 0.2.7 and Caséta 0.2.7.** The repeater or Smart Bridge drawn
  with its connection, and every light, switch, fan and shade drawn
  room by room as it is. A room whose sensor sees someone says so.
- **Roku 0.2.7.** Each Roku drawn as its screen: the channel or input
  that is on, and how far through.
- **YoLink 0.2.11.** The hub drawn with its live feed, a signal bar and
  a battery cell per device, each door, lock and leak sensor as it is
  with how long it has been so, and each temperature sensor with its
  last day. "Not set up" and "Water at…" are now said by the top panel.
- **Thermostat 0.2.6, NuHeat 0.2.7 and Mysa 0.2.7.** A dial per
  thermostat: the temperature now, the target, lit while it heats or
  cools, over its last 24 hours. NuHeat says whether a floor follows its
  schedule or holds. Mysa shows how many days its sign-in has left.
- **ESPHome 0.1.8.** Each board drawn with a light for its link, its
  model and firmware, and what each device it provides says now.

Tap anything drawn to open that device.

**Fixed.** When NuHeat or Mysa answered the page with something it could
not read, the page said "Not signed in"; Thermostat showed nothing
skipped. All three now say the plugin did not answer and ask again every
30 seconds.

**Upgrade notes.** Nothing to change. No setting, device or automation
is affected.

**Release matrix.** hc-zwave 0.2.8 · hc-reolink 0.2.7 · hc-hue 0.3.12 ·
hc-lutron 0.2.7 · hc-caseta 0.2.7 · hc-roku 0.2.7 · hc-yolink 0.2.11 ·
hc-thermostat 0.2.6 · hc-nuheat 0.2.7 · hc-mysa 0.2.7 · hc-esphome 0.1.8.
homeCore stays at v0.3.20 and the app at v0.1.127.

## App v0.1.127: pages hold still, 2026-12-27

Update the app image. homeCore and the plugins are unchanged.

- **Device pages no longer flicker.** A device's chart was fetched and
  redrawn every time any device in the house reported, which showed as
  flicker and jumping on a device's sheet and its page under
  **Settings › Devices**. It is now read once, and again only when what
  it shows changes.
- **Cameras no longer hits an internal error** while devices update.
- **Fewer requests.** Room reading lines and comparison charts no
  longer ask homeCore for history on every change in the house.
- **Readings keep their width**, so a changing number does not nudge
  what is beside it.

## hc-zigbee 0.1.1: network adapters, 2026-12-27

Update the plugin from **Settings › Plugins**. homeCore and the app are
unchanged. See [Adapters](./plugins/zigbee.md#adapters).

- **Adapters on your network are found for you.** With **Run it here**,
  Settings lists the Zigbee adapters announcing themselves, each with
  its name, maker, chip, address and serial number. Pick one and its
  address and type are filled in. **Check** says whether an address
  answers before you save.
- **The adapter type is worked out.** Left on automatic, the type comes
  from what the adapter announces. In 0.1.0, automatic with a network
  address kept Zigbee2MQTT from starting; if you set `ember` to get
  going, nothing changes for you. An adapter that does not announce
  itself needs the type chosen, and the plugin now says so.
- **Overview shows the adapter.** Its name, serial number, radio
  firmware, channel and a link to its own page. SMLIGHT adapters
  (SLZB-OS) also show model, firmware, temperature, uptime, Ethernet or
  Wi-Fi, and each radio with its mode, with a Restart button and a
  notice when a radio is not in coordinator mode. If the adapter's page
  has a password, enter it under **Adapter login**.
- **Tested on** a SONOFF Dongle Max. SMLIGHT support follows SMLIGHT's
  published interface and has not yet run on a real adapter.
- **Unchanged:** one Zigbee network per house. Adapters are not found
  when the plugin's runtime is in a bridged container network; enter
  the address.

## Zigbee, 2026-12-27

homeCore v0.3.20, app v0.1.126 and the new hc-zigbee 0.1.0. Zigbee
devices come into homeCore through Zigbee2MQTT. See
[Zigbee](./plugins/zigbee.md).

- **A Zigbee plugin.** Install **Zigbee** on a Node.js runtime. It
  pairs, names and removes devices, makes groups and scenes, draws a
  live map of the network, updates device firmware, and holds all of
  Zigbee2MQTT's settings and backups in its own pages.
- **homeCore can run Zigbee2MQTT for you.** Choose **Run it here** in
  the plugin's Settings and give the address of a Zigbee adapter on
  your network. homeCore delivers Zigbee2MQTT to the runtime and the
  plugin starts it. Or choose **Use my own** to connect to a
  Zigbee2MQTT you already run.
- **Zigbee2MQTT updates when you say.** homeCore checks for new
  Zigbee2MQTT releases daily. **Settings › Plugins › Runtimes** shows
  the version each plugin runs and an **Update** button when a newer
  one is ready. Nothing updates by itself.
- **Zigbee2MQTT's own page, if you want it.** Off by default. Turned
  on in the plugin's Settings, an administrator opens it with one
  button and is signed in.
- **For plugin authors:** a runtime plugin can name an *engine*, a
  program homeCore delivers for it to start beside itself, and MQTT
  topic branches of its own. Plugin pages can add their own tabs, a
  settings screen and a section on a device's page. See the plugin
  development guide.

### Upgrade notes

- Nothing to change for houses that do not install the Zigbee plugin.
- To use it, update homeCore and the app, then pull the newer Node.js
  runtime image and restart its container. A runtime from before this
  release runs the plugin but cannot receive Zigbee2MQTT.
- Run it here starts a new Zigbee network. Devices on another
  Zigbee2MQTT stay there until paired again.

### Release matrix

**Tagged:** `v0.3.20` (homeCore, with plugin runtime host 0.2.11); `v0.1.126` (app); `v0.1.0` (hc-zigbee); `zigbee2mqtt-2.14.4` (the engine, in homeCore-io/interpreters).

---

## Commands without homeCore's own keys, 2026-12-26

homeCore v0.3.19, hc-matter 0.2.6, hc-wled 0.2.11, hc-hue 0.3.11 and
the plugin SDKs. homeCore adds two keys of its own to every command,
`_hc` and `correlation_id`, so it can tell who sent a command and
whether it was done. Two places treated them as something to set.

- **Mapped devices no longer receive them.** A device connected
  through an ecosystem profile (Zigbee2MQTT, Shelly, Tasmota or your
  own) was sent `_hc` and `correlation_id` along with the command, as
  if they were settings. It now gets only what the command asks.
- **Matter commands no longer answer "Ignored correlation_id".**
  Every command to a Matter device sent through the API logged a
  warning and added that note to its result. It was harmless and is
  gone.
- **Clearer refusals from WLED and Hue.** A command with nothing in
  it that the device takes is refused with a list of what was sent.
  That list no longer includes homeCore's own keys.
- **For plugin authors:** each SDK has a helper that gives a command
  without homeCore's keys: `command_fields` (Rust, Python),
  `commandFields` (Node.js) and `CommandFields` (.NET), with the list
  itself as `COMMAND_METADATA_KEYS`. Use it before reporting or
  refusing keys a device does not take, or before passing a command
  on to a device.

### Upgrade notes

- Nothing to change for most houses. Commands are still stamped,
  tracked and confirmed exactly as before.
- A profile's own transform script no longer sees `_hc` or
  `correlation_id` in the command it is handed. None of the profiles
  that ship with homeCore read them.
- The SDK helper is an addition. Plugins built on an older SDK keep
  working.

### Release matrix

**Tagged:** `v0.3.19` (homeCore); `hc-wled-v0.2.11`, `hc-hue-v0.3.11`; `v0.2.6` (hc-matter); SDKs Rust 0.6.20 (in homeCore), `v0.5.18` (Python), `v0.4.18` (Node.js), `v0.4.17` (.NET).

The app is unchanged at v0.1.125.

---

## Plugin pages: one device list, 2026-12-26

App v0.1.125 and every plugin. A plugin's page used to list its devices
on Overview and again on Devices. Now each tab has one job. See
[A plugin's page](./web-ui/overview.md#plugin-pages).

- **Overview says whether it is working.** Figures at a glance, what
  needs a look, the hub, bridge, controller, gateway or account with
  its sign-in or pairing, the things you run (scenes, favorites), and
  upkeep for the whole plugin. It no longer lists devices; a count
  tile opens the Devices tab.
- **Devices is the plugin's own device screen.** Every device, once,
  with adding, pairing, finding and removing. Forget, Remove, Restart
  and Identify moved from Upkeep to the device they act on.
- **Search, sort and filter, the same everywhere.** Every Devices tab
  has a search box (name, room, kind, model and more; every word must
  match), a Sort menu (Trouble first to begin with, Name, Room, Last
  heard, and the plugin's own such as Battery or Signal; table
  headings sort too) and chips with counts, trouble in red. The view
  is kept in the page's address, so a link opens the same list, and
  the browser remembers your sort.
- **Parts stay with their device.** A Reolink camera's spotlight and
  siren, an ESPHome board's devices and a Matter device's parts are
  shown inside their parent, and are still counted and found.
- **Lists that are new.** Hue lists every light, sensor and switch
  (model, battery, software, last heard), grouped by room when sorted
  by Room, beside **Rooms and zones**. Lutron lists every switch,
  dimmer, fan, shade, occupancy group and timeclock event beside its
  keypads and remotes. Caséta includes occupancy sensors. YoLink's
  table gains Model, and Ecowitt's Signal and Model.
- **What moved to Devices.** Reolink's camera tiles, Sonos's speaker
  cards, Roku's cards, Thermostat's panels and **Add a thermostat**,
  Mysa's and NuHeat's thermostats, Matter's pairing and paired
  devices, Z-Wave's **Add a device** and **Remove a device**, WLED's
  controllers with finding and adding, ESPHome's boards, and
  ESPresense's Rooms, People and things tracked, Nodes and Seen
  nearby, with **Enroll a phone or watch**.
- **What Overview gained.** Reolink has **Live video**, **Recent
  detections** and **Addresses**. Sonos has count tiles. Weather
  shows now and the next 24 hours for each place, and its Devices
  tab says how fresh each reading is and where it comes from.
  ESPresense keeps **Times of day** and **Set up a node** and gains
  **Needs a look**.
- **Plugins without screens of their own** get the same toolbar on
  the app's table, with Battery, Signal and Model columns when their
  devices report them. The Assistant, which has no devices, has no
  Devices tab.
- **For plugin authors:** a `plugin.devices` slot beside
  `plugin.page`, the app's `<hc-list-tools>` element, and
  `manufacturer`, `model` and `parent_device_id` on a `host` device.
  See [Screens and Cards](./plugins/plugin-screens.md#the-plugins-page-overview-and-devices).

### Upgrade notes

- Update the app with the plugins, or before them. An older app
  doesn't know a plugin's device screen and shows its own plain table
  on Devices. Nothing goes out of reach: on an older app each plugin
  draws its device screen at the foot of its Overview, without the
  toolbar.
- Nothing to change. Devices, ids, settings, automations, cards and
  panels are as they were. Only where things sit on a plugin's page
  changed.
- A hub's actions stayed on Overview: YoLink's **Check every device
  now**, Hue's **Refresh everything**, Lutron's **Read the repeater's
  layout**, Z-Wave's **Rebuild routes** and backup.
- YoLink's Upkeep gains **Read the device list again**, for a device
  paired or renamed in the YoLink app. Weather's **Refresh now** is
  under Upkeep on Overview.

### Release matrix

**Tagged:** `v0.1.125` (app); `hc-yolink-v0.2.10`, `hc-zwave-v0.2.7`, `hc-ecowitt-v0.2.6`, `hc-wled-v0.2.10`, `hc-lutron-v0.2.6`, `hc-caseta-v0.2.6`, `hc-hue-v0.3.10`, `hc-mysa-v0.2.6`, `hc-nuheat-v0.2.6`, `hc-thermostat-v0.2.5`, `hc-weather-v0.2.5`, `hc-sonos-v0.2.6`, `hc-roku-v0.2.6`, `hc-reolink-v0.2.6`, `hc-espresense-v0.1.21`; `v0.2.5` (hc-matter); `hc-esphome-v0.1.7`.

homeCore itself is unchanged at v0.3.18.

---

## hc-yolink 0.2.9, 2026-12-25

- **Names and models with a local hub.** A local hub's device list has
  no model numbers and keeps the name a device had when it was paired,
  so a rename in the YoLink app never reached homeCore. Fill in
  **YoLink cloud account** (UAID and secret key) beside the local hub
  and both now come from your YoLink account, at each device list
  check or **Rescan devices**.
- **Still local.** Readings and commands keep going through the hub,
  and the house works without the internet. If the cloud can't be
  reached, each device keeps the name it has and the plugin says so in
  a notice.

### Upgrade notes

- Update YoLink. Nothing changes until you add the cloud account in
  its Settings; a cloud-only setup is unchanged.
- A name you set in homeCore itself still wins over YoLink's.

### Release matrix

**Tagged:** `hc-yolink-v0.2.9`. Core and the app are unchanged.

---

## App v0.1.124 and plugin screens, 2026-12-25

A review of every page in Safari and Firefox.

- **Menus keep your click in Safari.** On a Mac, Safari closed a menu
  before the choice landed: moving a device to another tab, the **⋯**
  menus on alerts and Security, and the You menu. They work now.
- **A room follows a moved device.** After you move a device to
  another tab, the room opens that tab.
- **Downloads save in Safari.** The events and devices CSV files, MQTT
  files, and WLED backups and presets.
- **Importing automations works over plain http.** A file whose
  automations had no ids failed to import, in every browser.
- **Sign-in tabs open in Safari.** Mysa and NuHeat's "sign in in a new
  tab" opened nothing.
- **Smaller fixes.** WLED quick colors go to the color you picked, not
  always Primary. The Reolink spotlight slider no longer jumps back
  while dragged. Matter backups download over plain http. In the
  Assistant, Enter no longer sends mid-word with a Japanese, Chinese
  or Korean keyboard. Dialogs dim the page behind them in older
  Safari. Camera full screen works on an iPhone. Tall Sonos and Z-Wave
  sheets fit an iPhone screen. Timer tiles no longer poke out of their
  panel in a one-page room.

### Upgrade notes

- Update the app and the plugins below; nothing to change.
- Checked in Firefox and WebKit on every page. Not yet confirmed on an
  iPhone or iPad: faders by touch and arranging cards by drag.

### Release matrix

**Tagged:** `v0.1.124` (app), `hc-wled-v0.2.9`, `hc-zwave-v0.2.6`,
`hc-mysa-v0.2.5`, `hc-nuheat-v0.2.5`, `hc-sonos-v0.2.5`,
`hc-reolink-v0.2.5`, `hc-espresense-v0.1.20`, `v0.2.4` (hc-matter),
`v0.2.8` (hc-mcp). Core is unchanged.

---

## App v0.1.123, 2026-12-25

- **A room shows on one page where it fits.** A room with few devices
  no longer spreads them over tabs: each kind gets a panel on one page,
  with lights and switches together. A room too big for the screen it
  is on keeps its tabs, so the same room can be one page on a desktop
  and tabbed on a tablet.
- **You choose per room.** Customize has **Show the room as**: Fit the
  screen (the default), One page, or Tabs, for just you or for
  everyone. Panels follow the tab order you already arrange there.
- **Cameras fits a display.** On a tablet in landscape the Cameras
  page no longer needs scrolling to reach the controls and the tabs,
  and the live picture is larger.

### Upgrade notes

Nothing to change. Rooms switch to one page on their own where they
fit; set a room to Tabs in Customize to keep it as it was. Phones are
unchanged. Core and the plugins are unchanged.

### Release matrix

**Tagged:** `v0.1.123` (app).

---

## App v0.1.122, 2026-12-25

- **Sign out works again.** Sign out did nothing: the app's server
  refused the request and the app did not say so. It is fixed, and if
  signing out ever fails the sign-in page now says you are still
  signed in.
- **A display goes back to being a display.** The same fault stopped
  the "lock again" button after a PIN unlock, so a tablet a person had
  signed in on stayed as that person. Signing out or locking now
  returns it to its pages.
- **Removing things cleans up fully.** Deleting a person, display,
  extension or picture now also removes what the app itself kept for
  it.

### Upgrade notes

Nothing to change. Core and the plugins are unchanged. A tablet stuck
showing a person's Home: sign out on it after the upgrade.

### Release matrix

**Tagged:** `v0.1.122` (app).

---

## App v0.1.121, 2026-12-25

- **A display can show the cameras.** Cameras joins the pages you can
  give a display, along with the Lights, Climate, Security and Media
  views across every room. Choose them when you add the display, or
  under its Set up, and put the one it should open on first.

### Upgrade notes

Nothing to change. Core and the plugins are unchanged.

### Release matrix

**Tagged:** `v0.1.121` (app).

---

## App v0.1.120, 2026-12-25

Adding a tablet or display no longer means typing a long key on it.

- **Pair by a short code.** Open the app on the tablet and choose to
  set it up as a display. It shows a six-character code and a QR code.
  On your phone or computer, Settings › Displays shows "A screen is
  waiting" with that code: name it, choose its pages and add it. The
  tablet becomes the display by itself, and nothing is typed on it.
- **Check before you add.** The waiting screen lists the tablet's
  browser and address beside the code, and "Not mine" turns it away. A
  code lasts ten minutes and works once.
- **Use this screen.** An admin signed in on the tablet itself can make
  it a display in one step, under Add a display.
- **The address as a QR code.** Add a display shows the app's address
  to scan, so a tablet with a camera needs nothing typed at all.
- **The key still works.** Typing or pasting a display's key is under
  "Other ways", for kiosk browsers set up by script.

### Upgrade notes

Nothing to change. Displays already set up keep working. Core is
unchanged.

### Release matrix

**Tagged:** `v0.1.120` (app).

---

## App v0.1.119, 2026-12-25

Refinements after the first round, and five things the settings pages
were missing.

- **Try an alert rule before you trust it.** "Try it now" in the rule
  form and on each rule says whether it would raise an alert right now,
  and for which devices, without raising anything.
- **Alert rules only in a mode.** A rule can apply only while a mode is
  on, or only while it is off.
- **Quiet alerts.** A plugin's alert kind can be Alert, Quiet or Off.
  A quiet alert stays in the list, dimmed, but out of the bell, Home and
  every channel.
- **Signed in, on System.** Admins see every browser and app holding a
  sign-in and can sign any of them out.
- **Runs per day, on Automations.** A 14-day chart, failed runs in red.
- **A plugin's Devices tab is a table**, with search and a filter per
  kind. Scenes stay out of the way until you ask for them.
- **A plugin's About tab reads as words.** What the plugin reports about
  itself is laid out as rows, not raw text; its Log no longer repeats
  lines.
- **The automation editor is tidier.** Add buttons look like buttons,
  "More options" is laid out as a form, and times follow your 12 or 24
  hour clock ("at 11:00 PM").
- **Events show readings as values**, each with an arrow for the way it
  moved.
- **The catalog is a grid of cards.** Plugins and extensions open on
  cards with an Install button.
- **Smaller things.** Devices draws 100 at a time; a device without a
  room gets "Set room" on phones too; Scenes has Import or export; older
  backups fold away; Configuration lists each unsaved change; the
  Diagnostics button carries a count; the alert list, the device sheet
  and the editors use the same buttons as the rest of the app.

### Upgrade notes

Try it now, In a mode, Quiet, Signed in and Runs per day need core
v0.3.18; on an older core the app leaves them out. Update core first,
then the app, then the plugins.

### Release matrix

**Tagged:** `v0.1.119` (app).

---

## v0.3.18 and plugin screens, 2026-12-25

What the app's new alert and system features stand on, and a second
pass over every plugin's screens.

- **Alert rules can be tried and limited to a mode.** homeCore answers
  whether a rule would raise an alert now, and a rule can name a mode it
  applies in. A rule naming a mode that no longer exists raises nothing.
- **Quiet alert kinds.** A plugin's alert kind set to Quiet is still
  recorded but never sent to a notification channel.
- **All sign-ins, for admins.** An admin can list every sign-in and end
  one; each sign-out is in the audit log.
- **Automation runs per day**, counted from the run history. History
  keeps 500 runs for each automation, so one that runs more than about
  35 times a day is undercounted.
- **Plugin screens, second pass.** WLED's device panel and automation
  step use the app's controls; Sonos and Ecowitt say "Who can reach it"
  in place of "Bind address"; Ecowitt and Thermostat say "Not reported"
  or "No reading" where they showed a dash. The Assistant, ESPHome and
  Matter pages take the shared frame the other plugins got in the last
  round, and ESPHome's "finding boards" is a switch.

### Upgrade notes

Nothing to change. Existing alert rules and alert kinds behave as
before until you set a mode or choose Quiet.

### Release matrix

**Tagged:** `v0.3.18` (core), and in the plugin registry: `hc-caseta-v0.2.5`, `hc-ecowitt-v0.2.5`, `hc-espresense-v0.1.19`, `hc-hue-v0.3.9`, `hc-lutron-v0.2.5`, `hc-mysa-v0.2.4`, `hc-nuheat-v0.2.4`, `hc-reolink-v0.2.4`, `hc-roku-v0.2.5`, `hc-sonos-v0.2.4`, `hc-thermostat-v0.2.4`, `hc-weather-v0.2.4`, `hc-wled-v0.2.8`, `hc-yolink-v0.2.8`, `hc-zwave-v0.2.5`,
the Assistant `v0.2.7` (hc-mcp), `hc-esphome-v0.1.6` and Matter `v0.2.3`.
ISY and the SDKs are unchanged.

---

## App v0.1.118, 2026-12-24

One look for every settings page and every plugin's page.

- **A new settings sidebar.** Settings are grouped under House and
  System, with a search field, and the sidebar folds to icons.
- **Settings pages share one frame.** Each has its title, a state tag,
  a line of facts and its main action in the same place, with the same
  buttons, tables, fields and tags throughout.
- **System shows the house at a glance.** Plugins running, devices,
  alerts, memory with its trend, and the last backup with its time and
  size. A house-wide 12 or 24 hour clock sits beside the temperature
  unit.
- **Data and backups shows what is kept.** The week of backups with any
  missed day marked, how much disk they use and how much is free, and a
  reminder that automatic backups stay on the house.
- **Configuration is grouped and plainer.** Sections sit under headings
  such as Reaching homeCore and Keeping things. Who can reach homeCore
  is three choices (this machine only, the whole network, one address),
  the port says whether it is free and where homeCore is reached, and
  the page counts changes not yet saved.
- **Events are grouped by minute**, with a search field and Export. A
  row opens its device.
- **Automations are grouped by tag**, with plain headings and the tag
  itself beside them.
- **Devices and Scenes** have Export and a room choice in place for
  devices without a room.
- **Every plugin's page has the same frame.** Name, state, Stop and
  Restart, then Overview, Devices, Settings, Log and About. Version,
  connection and the rarely used actions (turn off, remove devices,
  uninstall) moved to About.
- **A plugin's page says it is reading** until its screen has drawn,
  instead of sitting blank.
- **Smaller things.** Empty values read as words, not dashes; buttons
  no longer end in dots; "color" and "favorite" are spelled the
  American way.

### Upgrade notes

Update the app before the plugins below: their new screens use parts
this version brings. System's memory, disk and address figures and the
port check need core v0.3.17; on an older core those tiles are simply
absent. Home, rooms and the three looks are unchanged.

### Release matrix

**Tagged:** `v0.1.118` (app).

---

## v0.3.17 and plugin screens, 2026-12-24

Core reports more about the machine it runs on, and fifteen plugins'
screens take the app's new look.

- **System figures.** homeCore reports its memory use, the disk its
  data sits on, and the address it is reached at. The app's System and
  Data and backups pages show them.
- **Port check.** Before you save a new port in Configuration, homeCore
  says whether it is free.
- **Plainer configuration wording.** Section names and descriptions
  drop the jargon ("Who can reach it" in place of "Bind address").
- **Plugin screens redrawn.** Caséta, Ecowitt, ESPresense, Hue, Lutron,
  Mysa, NuHeat, Reolink, Roku, Sonos, Thermostat, Weather, WLED, YoLink
  and Z-Wave: each page opens on what matters (a row of figures, then
  its devices and actions) in the app's shared look, with states as a
  dot and a word. Reolink gains a page of its own.
- **For plugin authors: a style guard.** Beside the phone guard,
  `sdk/ui/style-guard.js` flags colors, fonts and sizes that are off the
  app's named values. See Plugin screens.

### Upgrade notes

Update the app to v0.1.118 first, then the plugins; on an older app the
new plugin screens draw without their styling. Nothing in how devices,
automations or settings behave has changed.

### Release matrix

**Tagged:** `v0.3.17` (core), and in the plugin registry:
`hc-caseta-v0.2.4`, `hc-ecowitt-v0.2.4`, `hc-espresense-v0.1.18`,
`hc-hue-v0.3.8`, `hc-lutron-v0.2.4`, `hc-mysa-v0.2.3`,
`hc-nuheat-v0.2.3`, `hc-reolink-v0.2.3`, `hc-roku-v0.2.4`,
`hc-sonos-v0.2.3`, `hc-thermostat-v0.2.3`, `hc-weather-v0.2.3`,
`hc-wled-v0.2.7`, `hc-yolink-v0.2.7`, `hc-zwave-v0.2.4`. ISY, Matter,
ESPHome, the Assistant and the SDKs are unchanged.

---

## v0.3.16 and plugin updates, 2026-12-24

A slow device's answer now settles its own command. Core, every Rust
plugin and the SDKs, released together.

- **Fixed: a late answer marked the wrong command.** When a device was
  slow, its answer could arrive after homeCore had sent it another
  command, and homeCore took it as the answer to whichever command was
  oldest. A Roku, Sonos or YoLink device could then show a command as
  done that had failed, or failed that had worked. Now each command has
  its own id and a plugin's answer names it, so it settles exactly that
  command, or nothing if homeCore has stopped waiting on it.
- **Automations and the unconfirmed list are right.** An automation's
  run history and the list of commands a device hasn't confirmed reflect
  what each device actually did, even when it answers late.
- **Every plugin names its commands.** Caséta, Ecowitt, ESPresense, Hue,
  ISY, Lutron, Mysa, NuHeat, Reolink, Roku, Sonos, Thermostat, Weather,
  WLED, YoLink and Z-Wave, including commands they queue, merge or hold
  back. WLED now also reports a command that finished after homeCore
  stopped waiting.

### Upgrade notes

Nothing to change. Core and the plugins can be updated in either order:
a plugin that doesn't name its commands yet is answered as before, and a
new plugin on an older core works as it did.

### Release matrix

**Tagged:** `v0.3.16` (core, with the Rust SDK 0.6.19), and in the plugin
registry: `hc-caseta-v0.2.3`, `hc-ecowitt-v0.2.3`, `hc-espresense-v0.1.17`,
`hc-hue-v0.3.7`, `hc-isy-v0.2.2`, `hc-lutron-v0.2.3`, `hc-mysa-v0.2.2`,
`hc-nuheat-v0.2.2`, `hc-reolink-v0.2.2`, `hc-roku-v0.2.3`,
`hc-sonos-v0.2.2`, `hc-thermostat-v0.2.2`, `hc-weather-v0.2.2`,
`hc-wled-v0.2.6`, `hc-yolink-v0.2.6`, `hc-zwave-v0.2.3`. The Python SDK
`v0.5.17`, Node.js SDK `v0.4.17` and .NET SDK `v0.4.16` carry command ids for
plugins written in those languages; they are tagged only. The app,
Matter, ESPHome and the Assistant are unchanged.

---

## hc-wled v0.2.5, 2026-12-24

Commands a controller drops are sent again.

- **Fixed: a WLED light that didn't turn on.** On 2026-12-23 the front
  WLED didn't turn on at sunset. The controller took the command's
  connection and closed it without answering, and the plugin tried only
  once. Now a command the controller drops, refuses the connection for,
  times out on or answers busy for is sent again, and each retry is
  logged.
- **Retries are a setting.** A new Commands section in the WLED plugin
  settings has Retries (`wled.command_retries`, default 3, 0 to 10) and
  the first wait (`wled.command_retry_delay_ms`, default 500 ms). The
  wait doubles each time, up to 10 seconds.
- **No double flips.** A toggle, a relative step or a restart is sent
  again only when it certainly never reached the controller.
- **Commands keep their order.** Commands to one controller go one at a
  time, in order, so a retried "on" can't land after a later "off".
  Different controllers still run in parallel. Identify holds that
  controller's commands for its 3 second flash.
- **No late surprises.** A command that waited more than 30 seconds
  behind others (the controller is down) is dropped unsent instead of
  played late. A command that takes over 5 seconds shows as "didn't
  report back in time" in homeCore; its real outcome is in the plugin
  log.
- **Busy isn't offline.** A busy controller is no longer marked offline
  when its live connection drops.

### Upgrade notes

Update WLED from the Catalog. Nothing to change; the defaults apply.
Raise Retries for a controller on weak Wi-Fi.

### Release matrix

**Tagged:** hc-wled `v0.2.5`. Core, the app and the other plugins are
unchanged.

---

## v0.3.15, 2026-12-21

A fix for automations that check a new helper.

- **A new helper works in automations straight away.** A helper made
  while homeCore was running (a switch, counter, number and so on) was
  invisible to automation conditions until its value first changed or
  homeCore restarted: a check on it failed with "not found" and the
  automation didn't run. Conditions now see a helper the moment it is
  made.

### Upgrade notes

Update the homeCore image. Nothing to change. If you worked around this
by flipping a new helper once, that does no harm and is no longer needed.

### Release matrix

**Tagged:** core `v0.3.15`. The app and the plugins are unchanged.

---

## hc-espresense v0.1.16, 2026-12-19

A new look for the plugin page.

- **At a glance.** Tiles at the top say who is home, which rooms are in
  use, how many nodes are online and the time of day.
- **Times of day as a timeline.** Today's times of day are a coloured band
  with a marker for now, and each one lists its starts (weekdays, weekends,
  by the sun). The editor shows the same band as you change it; days are
  toggles in a row, a start is at a time or by the sun, and before or
  after the sun is its own choice.
- **Rooms, people and nodes as cards.** A room shows who is in it and
  whether its scenes are on. A person shows their room, how near they are
  to its node, and Rename, Calibrate and Stop tracking. A node shows how
  long it has been up, what it hears and its reach. People and scenes,
  Calibrate and a node's Settings open under their card.
- **Setting up.** Enrolling a phone and setting up a node are numbered
  steps. Seen nearby lists the nearest twelve, with Show all for the rest.

### Upgrade notes

Update ESPresense from the Catalog. Nothing to change; how presence works
is unchanged.

### Release matrix

**Tagged:** in the plugin registry `hc-espresense-v0.1.16`. Core, the app
and the other plugins are unchanged.

---

## hc-espresense v0.1.15, 2026-12-19

Leaving a room is seen in seconds.

- **Walking out of a room.** A phone's distance jumps, so the last reading
  a node sends as someone walks out can be well inside its reach, and the
  plugin kept them in the room they had left for the whole timeout (30 s,
  close to a minute in all). Now a node that usually reports someone every
  couple of seconds and goes quiet for four of those gaps (6 s at least),
  while another node still hears them, has stopped hearing them: the room
  they walked into takes them at once. A missed reading or two doesn't
  move anyone.
- **Says why.** The move is logged with how long their room's node had
  been quiet.

### Upgrade notes

Update ESPresense from the Catalog. Nothing to change.

### Release matrix

**Tagged:** in the plugin registry `hc-espresense-v0.1.15`. Core, the app
and the other plugins are unchanged.

---

## hc-espresense v0.1.14, 2026-12-19

A bug hunt: presence holds steadier, nodes are kept through restarts, and
the plugin page catches mistakes before they are sent.

- **Nodes kept through a restart.** A node unplugged while homeCore
  restarts is kept and shown offline until it comes back, instead of having
  its node and room devices removed (with their names and rooms).
- **Steadier near a node's reach.** A node that reports someone less often
  than every 5 s no longer drops them between two readings and moves them
  next door.
- **Rooms emptied cleanly.** Two people leaving a room together empty it,
  without handing it to the second for a moment and running their scene. A
  rotation queued behind a scene no longer plays after the room has moved
  on.
- **Last seen kept.** A person's last seen stays once they are away.
- **Fewer false alarms.** Sending a node a value it already runs no longer
  warns that it may have hung; a node missing a phone's pairing is
  restarted at most three times, not every hour.
- **Clocks going back.** The repeated hour no longer changes the time of
  day back and forth.
- **Rotations on the room.** A room device shows its last rotation and any
  problem playing it, as the plugin page does.
- **Safer page.** An empty calibration can't be saved (it sent 0 dBm),
  node settings are checked against their range first, a node that hasn't
  confirmed a setting says so, and saving a room only runs its scene when
  its choices changed. A slow plugin shows its error instead of freezing
  the page, and the day buttons fit on a phone.
- **Clearer logs.** Moves name the person and say why: first heard, their
  room's node stopped hearing them, or another node read nearer.

### Upgrade notes

Update ESPresense from the Catalog. Nothing to change.

### Release matrix

**Tagged:** in the plugin registry `hc-espresense-v0.1.14`. Core, the app
and the other plugins are unchanged.

---

## hc-mcp v0.2.6, 2026-12-19

The Assistant knows ESPresense's smoothing.

- **Someone flipping between two rooms.** The ESPresense tuning skill now
  spots a person flipping between rooms while sitting still from their room
  history, and fixes it in order: update ESPresense to 0.1.13, even out the
  nodes, smooth over longer, and only then raise the switching margin.
- **All the timing settings.** It knows Smooth distances over and the
  edge-of-reach timeout, with their defaults.

### Upgrade notes

Update the Assistant (hc-mcp) from the Catalog.

### Release matrix

**Tagged:** hc-mcp `v0.2.6`. Core, the app and the other plugins are
unchanged.

---

## hc-espresense v0.1.13, 2026-12-19

Someone sitting where two nodes hear them stays in their room.

- **Smoothed distances.** Rooms are now compared by each node's middle
  reading over the last few seconds, not its latest one alone. A phone's
  signal jumps a metre or so while it lies still, and one such reading used
  to move someone sitting between two rooms to the other one and back a few
  seconds later, dozens of times an hour.
- **Walking in stays quick.** Walking into a room whose neighbour's node
  still hears you moves you at most one reading (about 2 s) later; walking
  out of a node's reach moves you as soon as before.
- **New setting.** Settings › Smooth distances over, 6 s by default; 0
  compares the latest reading alone.

### Upgrade notes

Update ESPresense from the Catalog. Nothing to change: smoothing is on with
the new default.

### Release matrix

**Tagged:** in the plugin registry `hc-espresense-v0.1.13`. Core, the app
and the other plugins are unchanged.

---

## hc-roku v0.2.2, 2026-12-18

Start a YouTube video from an automation.

- **Play a YouTube video.** A new automation step takes a YouTube link
  (watch, youtu.be, Shorts, live or embed) or a video id, turns the Roku on
  if it's off, and opens that video in the YouTube channel (never YouTube TV
  or YouTube Kids). Anything that isn't a YouTube video is refused with a
  note saying what it takes.
- **Deep links for other channels.** Open a channel has two optional
  fields, Content id and Media type, for a channel's own deep links.
- **A launch right after turning on goes through.** A Roku TV says it is
  on a moment before it takes requests again, and a channel opened then was
  lost. A launch that gets no answer is now tried again after 2, 3 and 5 s.

### Upgrade notes

Update Roku from the Catalog. YouTube can take a while to open on a cold
start; the video plays once it has.

### Release matrix

**Tagged:** in the plugin registry `hc-roku-v0.2.2`. Core, the app and the
other plugins are unchanged.

---

## hc-espresense v0.1.12, 2026-12-18

A room can play a rotation as well as set a scene.

- **Scene and rotation together.** Every choice a room makes (each
  person's, the empty room's, and those by time of day) can now hold a
  rotation beside its scene, or either one alone: set the lights and put on
  the TV's next playlist when someone arrives. The scene goes first, then
  the rotation plays its pick for now. Pick it under the scene, in "Also
  play". A rotation with nothing for this time of day is noted, not an
  error. Room setups from before load unchanged.
- **Automations on arriving.** A room's setup points to triggering an
  automation on the person's room, with a New automation link.

### Upgrade notes

Update ESPresense from the Catalog. It now asks to command devices, which
playing a rotation needs: approve it when homeCore asks, or rotations fail
with a note saying so.

### Release matrix

**Tagged:** in the plugin registry `hc-espresense-v0.1.12`. Core, the app
and the other plugins are unchanged.

---

## hc-espresense v0.1.11, 2026-12-18

Arriving in a room shows sooner after leaving one whose node has a short
reach.

- **A reading at the edge of a node's reach expires in 5 s.** A node stops
  reporting someone who walks out of its reach, and its last reading used to
  count for 30 s. Leaving a small room (a bathroom node with a 1 m reach,
  last heard at 0.9 m), that stale reading kept beating the next room's
  fresh one, and arriving there showed up to 30 s late. Now a last reading
  at 80 % or more of the node's reach counts for 5 s once the node goes
  quiet. Someone no other node hears still stays in their room as before,
  and readings well inside a node's reach keep the full 30 s. The log says
  when someone moved because they left a node's reach. Change it with
  `edge_timeout_secs` under ESPresense's Settings; 0 turns it off.

### Upgrade notes

Update ESPresense from the Catalog. For quicker arrivals in every room,
`switch_hold_secs` (how long another room must stay nearer before someone
moves, default 5 s) can also go down to 2 or 3 s once the nodes are evened
out.

### Release matrix

**Tagged:** in the plugin registry `hc-espresense-v0.1.11`. Core, the app
and the other plugins are unchanged.

---

## hc-espresense v0.1.10, hc-mcp v0.2.5, 2026-12-18

homeCore's Assistant can troubleshoot and tune ESPresense room presence with
you, the way it is done by hand.

- **The Assistant knows how.** It ships a new guide, ESPresense tuning, and
  reads it when someone asks why they show in the wrong room, keep flipping
  between rooms, or an automation on presence didn't run. It works with you
  one step at a time: you move the phones, it reads the nodes. It checks each
  phone's calibration 1 m from a node, evens out the nodes' receivers with
  offsets, looks at placement and reach, checks people where they really sit,
  and saves the settings on the nodes once they work. It asks before
  changing anything.
- **ESPresense: readings for tuning.** A new read-only action averages each
  phone's signal at each node over the last 30 s (a single reading swings by
  a few dBm), and counts each person's room changes in the last hour.
- **ESPresense: a node that has hung is spotted.** A setting sent to a node
  that it doesn't confirm within 20 s is listed under the node and logged,
  saying to power cycle it.

### Upgrade notes

Update ESPresense and the Assistant from the Catalog.

### Release matrix

**Tagged:** in the plugin registry `hc-espresense-v0.1.10`; hc-mcp `v0.2.5`
(the Assistant). The skills repo has the new `espresense-tuning` skill.
Core and the app are unchanged (v0.3.14, v0.1.117).

---

## App v0.1.117, hc-espresense v0.1.9, 2026-12-18

No more sideways scrolling on an iPhone after tapping a field, and a node's
ESPresense settings show what it is really running.

- **iPhone: pages stay at their size.** Safari zooms in when a text field
  smaller than 16 px is tapped, and doesn't zoom back out, so every page
  after that scrolled sideways. On a touch screen every text field, search
  box and dropdown is now at least 16 px, on plugin screens too.
- **ESPresense: a node's settings show what it runs.** A setting changed
  from the plugin (reach, receiver offset) is used by the node at once but
  not saved on it, and the node's settings form showed the old saved value.
  The form now shows the value in use; where the node has something else
  saved, it says so, since a restart brings that back. Use now applies a
  change at once; Save and restart keeps it on the node, together with any
  other value in use it hadn't saved.

### Upgrade notes

Update the app, and ESPresense from the Catalog. If you changed a node's
reach or receiver offset from the plugin before, open its settings: where
it says the saved value differs, press Save and restart to keep it.

### Release matrix

**Tagged:** `v0.1.117` (app and hc-proxy images); in the plugin registry
`hc-espresense-v0.1.9`. Core is unchanged (v0.3.14).

---

## App v0.1.116, hc-wled v0.2.4, hc-yolink v0.2.5, hc-ecowitt v0.2.2, 2026-12-18

Nothing scrolls sideways on a phone any more, on homeCore's own pages or a
plugin's.

- **Tables turn into cards on a phone.** On plugin pages (Hue bridges,
  WLED controllers, YoLink and Ecowitt sensors, ESPresense) and the MQTT
  page, each row of a table becomes a card on a phone: its name on top, and
  each value under its column's heading. Before, the table scrolled
  sideways inside the page.
- **Filter chips wrap.** On Devices, Scenes, Automations and Add a card the
  chips go onto a second line instead of scrolling sideways.
- **Settings files wrap.** homeCore's and each plugin's settings file wrap
  long lines on a phone.
- **Rows that scroll on purpose still do:** the Console's favorites, room
  tabs, camera filters, and a plugin page's tabs.
- **For plugin authors:** a table with `class="hc-table"` becomes cards on
  a phone by itself; `hc-table keep` stays a grid. The plugin screen README
  has a new Phones section, and core's CI now fails a plugin screen with a
  fixed width wider than a phone or a table that stays wide.

### Upgrade notes

Update the app. Hue and ESPresense tables become cards with the app alone;
update WLED, YoLink and Ecowitt from the Catalog for theirs.

### Release matrix

**Tagged:** `v0.1.116` (app and hc-proxy images); in the plugin registry
`hc-wled-v0.2.4`, `hc-yolink-v0.2.5`, `hc-ecowitt-v0.2.2`. Core is
unchanged (v0.3.14).

---

## hc-espresense v0.1.8, 2026-12-18

People stay in their room while their phone is quiet, and a calibration
that would lose them is pointed out.

- **Kept in their room while no node hears them.** A phone lying still can
  go quiet for a minute or more, and its owner dropped out of the room.
  Now someone heard by no node stays in the room they were last in for two
  minutes more, unless another room's node hears them. Change it under
  Rooms, "When no node hears them, kept in their room for"; 0 is the old
  way. It never lasts past "Away after".
- **A calibration far from a phone's is pointed out.** A phone held right
  against a node while calibrating reads about -46 dBm instead of about
  -60 at 1 m. Its distances then read about three times too long, and
  nodes stop reporting it past their reach. The calibrate panel now says
  to hold it 1 m from the node, warns when the value is louder than -50 or
  quieter than -80 dBm, and a person saved like that shows "check its
  calibration". If someone often drops out of rooms, calibrate their phone
  again at 1 m.

### Upgrade notes

Update ESPresense from the Catalog. The new setting starts at 120 seconds.

### Release matrix

**Tagged:** in the plugin registry `hc-espresense-v0.1.8`. Core is
unchanged (v0.3.14), and so are the app and the other plugins.

---

## App v0.1.115, 2026-12-18

Editing automations and scenes: parts stay open, saving closes the form,
scenes can be copied, and a round of fixes in both editors.

- **Parts of a rule stay open while you fill them in.** Choosing a device
  in a trigger, check or step no longer closes it, and adding or moving a
  step no longer closes the others. A part opens when added or pressed and
  closes only when you close it.
- **Saving closes the form.** Saving a scene or a rotation goes back to its
  list. On a phone, saving a helper or a notification channel does too.
- **Copy a scene.** Copy… in a scene's editor starts a new scene from it,
  named after it ("Movie night copy"), with any changes not yet saved. The original stays
  as it was saved.
- **Scene fixes.** A device removed from homeCore can be taken out of a
  scene, and Try it carries on past a device that fails, saying which. An
  off light is captured as off, without its colour (which turns many bulbs
  on). "Set to how they are now" keeps settings beyond the first few. A
  setting such as mute can be left as it is. A device with nothing to set
  can't be saved. Sorting by last run keeps scenes never run last, and
  acting on several scenes acts only on those still shown.
- **Automation fixes.** Saving a rule someone deleted while you edited it
  makes it again. JSON typed in the JSON tab can be saved, and Discard asks
  before throwing it away. A sunrise or sunset trigger can be set to before
  at 0 minutes. An empty "Otherwise, if", a scene not chosen and a by-mode
  step not set yet are each named before saving. A draft left on an older
  version of a rule is offered rather than dropped. A step's on/off stays
  with it when it moves.

### Upgrade notes

Update the app. Nothing to change in settings.

### Release matrix

**Tagged:** app `v0.1.115` (with hc-proxy `v0.1.115`). Core is unchanged
(v0.3.14), and so are the plugins.

---

## App v0.1.114, 2026-12-18

A faster app on a busy house, and less sent over the network.

- **Busy houses stay smooth.** One device changing used to make the app
  work out the whole page again. Now only what that device shows is
  redrawn. With 300 devices changing ten times a second, Home went from
  keeping the browser busy almost all the time to about a sixth of it.
- **The house is sent once at start.** The device, room, scene and alert
  lists come with the live connection, no longer downloaded a second time
  beside it. A homeCore too old to send them that way still gets them as
  before.
- **Tabs left in the background let go.** A tab hidden for five minutes
  stops listening to the house and catches up at once when shown again.
  Settings pages that check for changes every few seconds wait while
  hidden. A plugin's log fetches only its new lines.
- **Reconnecting is spread out.** When homeCore restarts, screens no longer
  all reconnect at the same moment.
- **https is compressed.** Through hc-proxy, the app's pages, homeCore's
  answers and plugins' screens are compressed: a house's device list is
  about eight times smaller. Live events, video and pictures are passed
  through as they were.
- **Camera thumbnails are fetched at their own size.** The console's
  camera thumbnails ask go2rtc for a picture as wide as they are, no longer
  the camera's full picture every eight seconds. A go2rtc too old to resize
  sends the full picture, as before. The big view does the same at its size
  when live video isn't playing.
- **Smaller fixes.** A running timer counts down every second in its
  details. UI extension files are fetched again only when they change.

### Upgrade notes

Update the app. If you use https, update hc-proxy too
(`ghcr.io/homecore-io/hc-proxy`) to get compression; the previous one
still works with this app. Nothing to change in settings.

### Release matrix

**Tagged:** app `v0.1.114` (with hc-proxy `v0.1.114`). Core is unchanged
(v0.3.14), and so are the plugins.

---

## v0.3.14, hc-zwave v0.2.2, hc-yolink v0.2.4, 2026-12-17

Security updates to the libraries homeCore is built from. Nothing changes
in how homeCore works.

- **Restore uses the current ZIP library.** Restore already skipped any
  archive entry that would land outside its folder; that is unchanged, and
  checked again against crafted archives.
- **A password with accents or other non-ASCII letters can't upset the
  login check.** Before, such a password could crash the check instead of
  being refused.
- **Current TLS libraries throughout.** homeCore's connections out (weather,
  calendars, email) and the built-in broker's TLS code are on current
  versions, all on one crypto library. Sign-in tokens use the same one,
  which removes an RSA library with an open advisory. homeCore never signed
  with RSA.
- **No MQTT-over-TLS code in core or plugins.** Nothing in homeCore used
  it, and it carried an old certificate library.

### Upgrade notes

Update core, then Z-Wave and YoLink from the Catalog. Sign-ins, settings,
devices and automations are as before.

### Release matrix

**Tagged:** `v0.3.14` (core, with the Rust SDK 0.6.18), and in the plugin
registry `hc-zwave-v0.2.2` and `hc-yolink-v0.2.4`. The app and other
plugins are unchanged.

---

## App v0.1.113, hc-espresense v0.1.7, hc-wled v0.2.3, 2026-12-17

Time and date pickers that match the app, and a choice of 12- or 24-hour
clock.

- **The app's own time and date pickers.** Times and dates are typed
  (`6`, `630`, `6:30pm`, `noon`, `today`, `12/25`) or picked from a
  popover in the app's colours: hours, minutes and AM/PM, or a month.
  Arrow keys step them. They replace the browser's grey boxes in Alerts,
  Audit, automations, displays, rotations and the rule editor, and in
  ESPresense's times of day and WLED's timers.
- **6:00 PM or 18:00.** Choose under Units, on your own page or in the
  You menu. It starts from your browser's language, and every time the app
  shows follows it, ESPresense's times of day included.
- **Plugin screens match the app.** Their dropdowns and text fields take
  the app's style, and plugins can use the app's pickers.
- **ESPresense: the room's scenes fit the page.** The people-and-scenes
  grid has a row per time of day and a column per person, so adding times
  of day no longer pushes the page off the right edge. On a phone each
  time of day is stacked. A start now reads "Start time" or "By the sun".

### Upgrade notes

Update the app, then ESPresense and WLED from the Catalog. Plugins
updated before the app still work, with the browser's own time inputs.
Nothing to change in settings.

### Release matrix

**Tagged:** app `v0.1.113`; in the plugin registry `hc-espresense-v0.1.7`
and `hc-wled-v0.2.3`. Core is unchanged (v0.3.13).

---

## v0.3.13 and plugin updates, 2026-12-17

The log says what happened, to what, and why. Core, every plugin and the
SDKs, released together.

- **Every line names what it is about.** A device, bridge, camera,
  plugin, rule, file or address is named in the message itself, not only
  in its details.
- **Every warning and error says why, and what happens next.** For
  example, "Failed to load config" now reads "Could not load the settings
  file … : (the reason). The plugin stops; fix the file and start it
  again". Lines say whether something is tried again, and when, or what to
  do about it.
- **Plugin restarts say why.** The log says which plugin stopped, with its
  exit code or signal in words (for example "killed: out of memory, or by
  someone"), how long it ran, and when it starts again. A plugin restarted
  on purpose, or after its settings changed, is no longer a warning.
- **The broker's lines name the client and its address.** A refused login
  says whose and why, as a warning. A client that disconnects or drops off
  is ordinary information, no longer an error. Bookkeeping such as each
  new connection and subscription is no longer in the normal log.
- **Levels fit.** A command a device refused, or a broker hiccup while
  homeCore restarts, is no longer an error. Z-Wave battery devices going
  to sleep and waking are no longer in the normal log; a node that goes
  dead is a warning.
- **No secret links in the log.** A calendar's link, and the address a
  rule or script calls, are logged by host only, since a private link
  carries its key.

### Upgrade notes

Update core first, then the plugins from the Catalog. Nothing else
changes: settings, devices and automations are as before. Scripts or
alerts that match on the exact text of a log line may need their pattern
updated.

### Release matrix

**Tagged:** `v0.3.13` (core, with the Rust SDK 0.6.17), and in the plugin
registry: `hc-caseta-v0.2.2`, `hc-ecowitt-v0.2.1`, `hc-espresense-v0.1.6`,
`hc-hue-v0.3.6`, `hc-isy-v0.2.1`, `hc-lutron-v0.2.2`, `hc-mysa-v0.2.1`,
`hc-nuheat-v0.2.1`, `hc-reolink-v0.2.1`, `hc-roku-v0.2.1`,
`hc-sonos-v0.2.1`, `hc-thermostat-v0.2.1`, `hc-weather-v0.2.1`,
`hc-wled-v0.2.2`, `hc-yolink-v0.2.3`, `hc-zwave-v0.2.1`, and hc-matter
`v0.2.2`. The Python SDK `v0.5.16` and .NET SDK `v0.4.15` are tagged
only. The app, ESPHome and the Assistant are unchanged.

---

## hc-hue v0.3.5, 2026-12-17

- **Hue starts even when it can't find the bridge on the network.** A
  bridge added on the plugin's page is remembered by homeCore with its
  address and key. If the plugin's search found nothing at start (the
  network search came up empty, and Philips' lookup was refusing), it
  stopped before using that remembered bridge, and restarted every two
  minutes with Hue down. It now runs the bridges it remembers.
- **No bridge at all is said on the page.** The plugin keeps running and
  shows "No Hue bridge yet", so one can be added there.
- **Hue devices are kept when no bridge is running.** Until a bridge has run
  since the plugin started, it never removes Hue devices. Removing a bridge
  on the page still removes its devices.

### Upgrade notes

Update the Hue plugin from the Catalog.

### Release matrix

**Tagged:** `hc-hue-v0.3.5` in the core repository, in the plugin registry
as `plugin.hue`. Core, the app and the other plugins are unchanged by this
tag.

---

## hc-esphome v0.1.5, 2026-12-17

- **Asks for the Device Builder's sign-in when it needs one.** If the Device
  Builder wants a sign-in the plugin doesn't have, its card on the plugin's
  page now opens the username and password fields and says why. That covers
  a password added since it was set up, a wrong one, or too many wrong
  tries. Before, the card showed an error and the fields stayed behind its
  **Sign in** button.

### Upgrade notes

Update the ESPHome plugin from the Catalog.

### Release matrix

**Tagged:** `hc-esphome-v0.1.5` in hc-plugins-py. Core, the app and the other
plugins are unchanged by this tag.

---

## App v0.1.112, 2026-12-17

homeCore opens over https from the start.

- **https on port 8443.** A new container, `hc-proxy`, serves the app at
  `https://<this machine>:8443` with a certificate homeCore makes for itself.
  - It holds the machine's name, `.local` names and addresses, and is remade
    when the machine gets a new address.
  - It can only vouch for homeCore, not for other sites.
  - Browsers warn until a device trusts it. The proxy's log gives its
    fingerprint to check, and the certificate downloads from
    `https://<this machine>:8443/.well-known/homecore/certificate.crt`.
  - `http://<this machine>:3001` keeps working.
- **A certificate every device trusts, renewed on its own.** Set a domain and
  your DNS provider (Cloudflare, DuckDNS, deSEC, Porkbun or Route 53) in
  `.env`, and the proxy gets one from Let's Encrypt. Nothing has to reach
  your house from the internet. Your own certificate files work too.
- **ESPHome's Device Builder behind the same certificate.**
  `HC_PROXY_ROUTES=6443=127.0.0.1:6052` serves it over https on port 6443,
  for installing on a board over USB from the browser. This replaces the
  separate Caddy and its own certificate authority in `compose.esphome.yml`.

See [HTTPS](getting-started/https.md).

### Upgrade notes

- Download `compose.yml` (or `compose.host.yml`) again: the `proxy` service
  is new. Then `docker compose up -d`.
- The proxy uses host networking and port 8443. Set `HC_HTTPS_PORT` in `.env`
  if 8443 is taken.
- If you ran `compose.esphome.yml` with `--profile https`, first run
  `docker rm -f esphome-https`, since it holds port 6443. Then add
  `HC_PROXY_ROUTES=6443=127.0.0.1:6052` to the `.env` beside `compose.yml`.
  Devices that trusted the old ESPHome certificate need homeCore's instead.
- Not yet in the app: a page showing the certificate and any renewal
  problem. Until then, `docker logs hc-proxy` shows both.

### Release matrix

**Tagged:** `v0.1.112` (app), which publishes `ghcr.io/homecore-io/hc-web-svelte`
and the new `ghcr.io/homecore-io/hc-proxy`. The compose files in
homeCore-io/docker add the proxy. Core, plugins, the SDKs, Matter, the
Assistant and hc-tui are unchanged.

---

## App v0.1.111, 2026-12-17

Copy buttons work when homeCore is reached over plain http.

- **Copy works on the home network.** Browsers only let a page copy over
  https, or on the computer it runs on. On a house reached at its plain
  http address, the Copy buttons for a new API key, a display's key, an
  MQTT device login's password and an automation's webhook address copied
  nothing, and the API key's even said Copied. They now copy there too, and
  if the browser still won't, they say so and ask you to select the text
  and copy it by hand.
- **Updates under the hood.** Vite 8.3.8, which fixes a reported security
  issue in the build tool, and the app's image is built from Google's
  mirror of Docker Hub.

### Upgrade notes

Nothing to change. An API key copied with the old button may not have been
copied at all: if a key doesn't work, give it a new secret in **Settings ›
People › API keys** and copy that.

### Release matrix

**Tagged:** `v0.1.111` (app). Core, plugins, the SDKs, Matter, the
Assistant and hc-tui are unchanged by this tag.

---

## hc-mcp v0.2.4 (the Assistant), 2026-12-17

- **Clearer when an admin key is refused.** Pasting something that isn't a
  homeCore API key is refused at once and says so, and a revoked or expired
  key is told apart from one homeCore doesn't know.

### Upgrade notes

Update the Assistant from the Catalog.

### Release matrix

**Tagged:** `v0.2.4` in hc-mcp. Core and everything else are unchanged by
this tag.

---

## hc-mcp v0.2.3 (the Assistant), 2026-12-17

Admins' chats can read what homeCore keeps to admins.

- **Admin API key.** homeCore never makes the Assistant's own access an
  admin's, so its chat couldn't read homeCore's logs, who is connected to
  the broker, the plugin runtimes or the backups. An admin can now paste an
  admin API key on the Assistant's settings page, under **Admin access**.
  The Assistant checks it with homeCore before saving it, and keeps it like
  the Claude API key: in its own data folder, never sent back to a browser.
  An admin's chat uses it and can then answer questions such as "what's in
  the log about Z-Wave?". A household member's chat never uses it. See
  [Admin access](./plugins/assistant.md#admin-access).
- Without the key, those admin tools are no longer offered in a chat,
  where they could only fail.

### Upgrade notes

Update the Assistant from the Catalog. The admin key is optional: without
it, the Assistant works as before.

### Release matrix

**Tagged:** `v0.2.3` in hc-mcp. Core and everything else are unchanged by
this tag.

---

## v0.3.12, 2026-12-17

Plugins whose settings file has no broker password are given one, so they
can still sign in once the broker asks for logins.

- **No plugin is locked out of the broker.** A plugin set up before
  homeCore gave each plugin its own broker password, or set up by hand,
  could have none in its settings file. While the broker only listened on
  homeCore's own machine with no logins, that never showed. Once the broker
  asks for logins, for example after opening it to the network for
  ESPresense nodes, such a plugin was refused and restarted over and over.
  homeCore now gives any installed plugin without a password its own, when
  homeCore starts and when the plugin is reinstalled, and keeps the rest of
  its settings as they are.

### Upgrade notes

Nothing to change. Update core as usual: a plugin that was being refused
signs in after the update.

### Release matrix

**Tagged:** `v0.3.12` (core). The plugins, the SDKs, Matter, the Assistant
and hc-tui are unchanged by this tag.

---

## hc-espresense v0.1.5, 2026-12-17

Fixes from a review of the whole plugin. Needs core v0.3.11, as before.

- **Settings survive a power cut.** The plugin's setup (people, rooms,
  times of day) is written to disk safely, so a power cut while saving
  can't leave it empty. Only homeCore's own user can read the file, since
  it holds the phones' pairing keys.
- **Late times of day start on the right day.** A time of day set to start
  after midnight, such as sunset plus 4 hours on Fridays only, began a day
  early.
- **Holding a room works everywhere.** An automation's **Hold as is** now
  also holds rooms set to follow the time of day, and the hold ends when
  someone comes or goes, as described.
- **No stale scenes.** When the plugin checked whether a room was changed by
  hand, it could then run a scene that no longer applied, for someone who
  had already left. It now checks again first.
- **Stopping tracking someone tidies up.** They leave every room's time of
  day scenes too, so the room can still be saved.
- **Node settings.**
  - A setting stored on a node outside the range the page takes no longer
    blocks saving the others.
  - Two quick saves to the same node can't undo each other.
- **Pairing check.**
  - A node that misses a newly paired phone gets help again.
  - A node with no known address says so on the page.
  - Forgetting a node clears its warning.
- **Time of day changes are never missed** when the plugin is busy.
- **The plugin page.**
  - **Stop** ends pairing on the node it started on.
  - Errors reading homeCore's modes, or checking a node's pairings, are
    shown.
  - The answer to an action stays in view at the top of the page.
  - The calibration list keeps its order while open.
  - A node whose state isn't known can be forgotten.
  - On a phone, wide tables scroll on their own.

---

## hc-espresense v0.1.4, 2026-12-17

Nodes that miss a pairing are caught, and automations can use rooms,
people and times of day by name. Needs core v0.3.11, as before.

- **Nodes that don't recognise a phone are fixed for you.** Every few
  minutes, and after a node starts or a pairing changes, the plugin
  asks each node which pairings it holds. When one is missing it sends
  the pairing again. If that doesn't take, it restarts the node, and if
  the node still doesn't recognise the device, the Nodes list says so
  and a notice tells you what to do.
- **Rooms and people are lists in automations.** A person's room, and
  who is in a room, are now picked from a list of your rooms and
  people, so a trigger reads "John's phone room becomes Living Room"
  and a condition "room is Living Room", with no names to type.
- **A Time of day device.** It shows the current time of day from your
  plugin settings, so an automation can trigger when it becomes
  Evening, or check that it is Night.
- **Rooms take actions.** An automation step can ask a room to run the
  scene it would pick for who is there now, to stop or start following
  people, or to hold its lights as they are and release them again.

---

## hc-espresense v0.1.3, 2026-12-16

A small change to the plugin page. Needs core v0.3.11, as before.

- **Set up a node is easier to find.** The section where you make a
  node's login now comes right after the list of nodes, above **Seen
  nearby**. Before, it sat at the very bottom of the page, below the
  long list of Bluetooth devices.

Nothing else changed.

---

## hc-espresense v0.1.2, 2026-12-16

Fixes from setting up nodes on a real house. Needs core v0.3.11, as
before.

- **A node's login is easy to copy.** After **Make a login**, the page
  shows Server, Port, Username and Password, each in its own box with its
  own Copy button. Copy now works when homeCore is reached over plain http
  on the home network; before, it did nothing there. The port shown is the
  one the plugin uses to reach homeCore's broker, not always 1883.
- **A newly enrolled phone is known to every node.** The node a phone
  pairs with didn't always recognise it until that node restarted. The
  plugin now sends the phone's details to all nodes again 10 seconds
  after it is enrolled.

## hc-espresense v0.1.1, 2026-12-16

Rooms can run different scenes by time of day. Needs core v0.3.11, as
before.

- **Times of day.** The plugin's page sets the house's periods (Morning,
  Evening, Night, or your own). Each starts at a clock time, or at sunrise
  or sunset with an offset, and the starts can differ by day of the week:
  a later morning at weekends, say. A period can instead follow one of
  homeCore's modes, and is current while the mode is on.
- **Scenes by period.** A room's people and "Empty" each get a scene for
  any time and, where wanted, one per period. A period can also leave the
  room as it is. Rooms already set up keep their scenes as the any-time
  ones.
- **When the period changes with someone in the room.** By default the
  room changes to the new period's scene unless someone changed its lights
  by hand since its last scene; then it is left alone until someone comes
  or goes. A room can instead always change, or wait for the next person
  to come in.
- **New permissions.** The plugin now asks homeCore to read scenes and
  devices as well as run scenes, to tell whether a room was changed by
  hand. homeCore grants them when the plugin starts.

## App v0.1.110, 2026-12-16

Scenes can set a light's colour and run a plugin's own scenes, and a
plugin's restart no longer looks like two copies running.

- **Colour in scenes.** A colour light in a scene now has its colour as a
  setting, picked from the same swatches as the light's own panel, or left
  as it is. A light taken into a scene keeps the colour it shows, or its
  white when it's in white, not both.
- **A plugin's scenes in your scenes.** A scene a plugin brings, such as a
  Hue scene, can be added to a homeCore scene, which then runs it as the
  plugin has it set.
- **No false "copies running" warning.** Right after a plugin restarts, the
  plugin's checks no longer warn that two copies of it are running. This
  needs core v0.3.11; with an older core the check works as before.

### Upgrade notes

Nothing to change.

### Release matrix

**Tagged:** `v0.1.110` (app). Core, plugins, the SDKs, Matter, the
Assistant and hc-tui are unchanged by this tag.

---

## hc-espresense v0.1.0, 2026-12-16

A new plugin: room presence from [ESPresense](https://espresense.com/)
nodes, small ESP32 boards placed one per room that listen for phones,
watches and Bluetooth tags. Needs core v0.3.11.

- **Who is in which room.** Each tracked phone or watch becomes a person
  in homeCore, placed in the room whose node hears it nearest, with home
  or away. Moving between rooms takes a few seconds; how near another
  room's node must be, and for how long, are settings.
- **Nodes made and set up from the plugin's page.** Make each node's login
  on the page, then enter it on the node with homeCore's address. Each
  node shows whether it is up, how many devices it hears, and its
  firmware; Restart and Update are followed in its row until it is back.
  A node that loses power is shown offline within about 30 seconds.
- **Every node setting from homeCore.** A node's Settings opens everything
  on its own Settings page: reach, how often it reports, signal smoothing,
  filtering, counting and calibration. Reach, absorption, receiver offset
  and the node's beacon level take effect at once; the rest are saved on
  the node, which restarts to take them. Wi-Fi, the broker login and the
  room's name stay on the node's own page, which the plugin links to.
- **Phones and watches enrolled from the page.** An iPhone or Apple Watch
  hides its address; enrolling from the page lets the nodes know it.
  Android phones are tracked by the companion app's beacon.
- **Calibration against a node you choose.** Every node's signal to a
  phone is listed, and you say which node it's beside.
- **Rooms follow their people.** Rank who has each room, let someone take
  it from anyone ranked lower, and choose a scene for each person and for
  when the room empties. The room runs the scene of whoever holds it.
- **Distances in metres** on the plugin's page, whatever the home's units.

### Setting up

Turn off Home Assistant discovery on each node: homeCore doesn't read it.
There is no MQTT topic to set; ESPresense always uses `espresense/`. For
the quickest room changes, report each device at most every 2000 ms and
smooth the signal over 4000 ms (the nodes' defaults are 5000 and 15000);
both are in a node's Settings.

### Release matrix

**Tagged:** `hc-espresense-v0.1.0`.

---

## v0.3.11, 2026-12-16

Plugins that speak their devices' own MQTT topics, such as ESPresense, can
now own them, and a plugin's restart no longer counts as two copies.

- **A plugin can own an MQTT topic branch.** A plugin whose package declares
  a branch (ESPresense's `espresense/`) gets that branch on homeCore's
  broker, and only it does; its devices sign in with device logins, which
  may use anything outside `homecore/`. Installing a second plugin that
  wants a branch already taken, by an installed plugin or one listed in
  `homecore.toml`, is refused with the name of the one that has it. A
  plugin installed a moment ago is no longer refused its own topics while
  the broker catches up.
- **Copies running together.** A plugin's details now say which of its
  copies are running at the same time, so a plugin restarting is no longer
  reported as two copies. The app uses it from v0.1.110.
- **Rust plugin SDK 0.6.16.** A plugin can subscribe and publish in the
  topic branch it owns, and hears each message with whether it was a
  retained one.

### Upgrade notes

Nothing to change. Update core as usual.

### Release matrix

**Tagged:** `v0.3.11` (core, with Rust SDK 0.6.16 in the same repo). The
other plugins, the other SDKs, Matter, the Assistant and hc-tui are
unchanged by this tag.

---

## hc-yolink v0.2.2, 2026-12-15

Fixes from a bug hunt, and commands that no longer wait on each other.

### Fixed

- **A lock's "How" after a restart.** An unlock or lock that came with no
  method used to keep the method from before the restart, so a lock could
  say "button" for a change nobody made at the lock. It is now cleared.
- **No limit is shown as no limit.** A temperature sensor with no alarm
  limit set showed −1000° or 1000°. Those are YoLink's way of saying "none",
  and are now shown and published as no limit.
- **Changes made in the YoLink app show at once.** A plug switched or a
  setting changed in the YoLink app used to reach homeCore only at the
  hourly check. It now arrives straight away, marked as a change from
  outside homeCore, so automations waiting for one start.
- **Every failed command is shown.** The same error twice now shows twice,
  with when it happened (`last_command_failed_at`), and the device's card
  shows it even when small. A lock setting that fails goes back to the
  lock's real value.
- **The live feed is checked properly.** It counts as connected only once
  the hub accepts its subscription. A feed that stays connected with
  nothing arriving for three hours raises a warning; on a local hub that is
  usually a wrong Network ID.
- **A refused sign-in says why**, in YoLink's words.
- **Devices homeCore can't bridge yet** are listed on the plugin page
  instead of being skipped silently.
- **Leftover devices** from an earlier run are removed at the next device
  list if the first try fails.
- **The screens say when something couldn't be read** instead of waiting
  forever, and the leak card never says "Not wet" while a sensor is wet.

### Faster

- **Commands to different devices run side by side.** A plug or valve
  command no longer waits for a lock to answer, which takes a few seconds,
  or for a device out of range, which could take about 50 seconds. Each
  device's own commands still run in order.
- **Rescan devices and newly paired devices don't wait** for a full check
  of every device to finish.
- **A device the hub can't reach is tried once per check**, not three
  times, until it answers again, so a few flat sensors no longer make the
  hourly check minutes long.
- **The plugin page re-reads only the vibration sensor that changed.**

### Upgrade notes

Nothing to change. Update YoLink from the Catalog. If an automation
compares a sensor's limit with −1000 or 1000, compare it with "no value"
instead.

---

## hc-hue v0.3.4, 2026-12-15

A performance round for Hue: less work for homeCore and the bridge, and
commands that no longer wait behind reads or room changes.

- **Commands answer sooner.** Reads of the bridge now run in the
  background, so a command sent while a slow read is out goes to the
  bridge straight away. Events that arrive during a read are held and
  applied after it, so older read data cannot overwrite them.
- **Lights don't wait behind rooms.** Each bridge has one queue for
  lights and one for rooms and scenes. Each device's own commands still
  run in order. Scene recalls are now paced like room commands.
- **Less history written.** A device's state is sent again only when it
  changes, with a full resend on every tenth read in case a message was
  lost. How long a command took is no longer part of the device's state,
  so repeating a command no longer writes history.
- **Fewer reads.** Battery reports, firmware update progress and lamps
  repeating that they are still connected no longer start a read of the
  whole bridge.
- **One message per device** for each batch of events from the bridge,
  instead of one per event.
- **Timers don't catch up in a burst** after the plugin was busy.

### Upgrade notes

Nothing to change. Update Hue from the Catalog. If a message to homeCore
is ever lost, a device can now take up to ten reads (ten minutes with the
default read interval) to be corrected.

### Release matrix

**Tagged:** `hc-hue-v0.3.4`, in the plugin registry as `plugin.hue`, built
with Rust SDK 0.6.15. Needs core 0.3.7. The other plugins, the app and the
SDKs are unchanged.

---

## hc-hue v0.3.3, 2026-12-15

A large round of fixes for Hue, from several passes over the whole plugin:
devices whose online or offline is right in more cases, commands that
always get an answer, steadier pairing and removal, and many fixes on the
plugin's screens.

- **Online and offline you can trust.** A lamp or sensor the bridge cannot
  reach stays offline. Before, commanding its room, or its battery or
  temperature reading arriving, could show it online again until the next
  check. A single failed read while the bridge is clearly still there no
  longer takes all its devices offline; two in a row do. A sensor with
  only its motion switched off stays online. A sensor that only sends
  (one way) is no longer shown as out of reach.
- **Every command is answered.** Each bridge now sends its commands from
  its own queue, so a burst on one bridge no longer holds up the others or
  their updates. A command to a bridge that is not answering fails at once
  instead of waiting out its time. Commands waiting when a bridge is
  removed, or when the plugin stops, are answered rather than left
  hanging, and none is sent after the plugin stops. A command a light
  cannot do is refused with the bridge's own words, not raw text.
- **Pairing.** Pairing from the bridge's device answers straight away, and
  pairing a bridge that has refused homeCore's key works. Pairing on the
  plugin's page keeps trying through a dropped request, says when the key
  could not be saved instead of showing "paired", and no longer freezes on
  "Waiting for the button" when Cancel and the button meet. A bridge
  re-paired at a new address moves there at once.
- **Removing a bridge.** Remove takes the bridge out of the plugin's
  settings too (with app v0.1.109 and core 0.3.10), stops any pairing of
  it, and a pairing that finishes just as it is removed no longer brings
  it back.
- **Addresses.** An address changed in the plugin's settings file now wins
  over one homeCore learned earlier, including for a bridge listed by
  address alone. Setting a wrong address says so within the page's wait.
- **Effects.** The effect speed slider works on newer lamps, and their
  speed shows correctly; it read 0 while an effect ran.
- **Names and rooms.** Bridges show their own name, with their address
  added when the name is the generic "Hue Bridge". A room named with
  symbols ("Mom & Dad") is found by its plain form, and rooms and zones
  with the same name are kept apart.
- **Less writing.** No second read after a burst, no repeated writes of
  the bridge's live status, and a failed catch-up read no longer marks a
  successful command as failed.
- **Finding bridges** is quicker: the Philips lookup is only asked when
  the network search finds nothing, and with searching turned off the page
  says so.
- **The plugin's screens:**
  - The colour wheel works by keyboard and sends once per change.
  - Automation steps offer only what the device can do, keep their tab,
    and read correctly in the automation's sentence.
  - The light and sensor panels start fresh on another device, and a
    change still waiting goes to the light it was made on.
  - Room switches on the plugin's page hold a quick second flip.
  - A scene tap is not sent twice, and its error clears on the next tap.
  - A failed bridge search can be retried, and old errors clear.
  - Selected choices are announced to screen readers.

### Upgrade notes

Nothing to change. Update Hue from the Catalog; your bridges, settings,
devices and automations carry over. It still needs core 0.3.7 or newer.
Taking a removed bridge out of the settings needs core 0.3.10 and app
v0.1.109; with older ones, Remove says where to take it out by hand.

### Release matrix

**Tagged:** `hc-hue-v0.3.3`, in the plugin registry as `plugin.hue`, built
with Rust SDK 0.6.15. Needs core 0.3.7; Remove's settings change needs
core 0.3.10 and app v0.1.109. The other plugins and the SDKs are unchanged.

---

## App v0.1.109, 2026-12-15

- **A plugin's page can take an entry out of its settings.** The Hue page's
  Remove now takes the bridge out of the plugin's settings too, so it does
  not come back when the plugin restarts. Before, the page could only say
  where to take it out by hand.

### Upgrade notes

Nothing to change. Update the app as usual. Use it with core 0.3.10, which
keeps each entry's own key when such a list is saved.

### Release matrix

**Tagged:** `v0.1.109` (app). Core, the plugins, the SDKs, Matter, the
Assistant and hc-tui are unchanged by this tag.

---

## v0.3.10, 2026-12-15

- **Each device keeps its own key when a plugin's settings list is saved.**
  When a list in a plugin's settings is saved (several Hue bridges, for
  example), homeCore puts back each entry's hidden key or password itself.
  Two entries with the same name, such as two bridges both called "Hue
  Bridge", could end up with the first one's key, and two bridges that had
  swapped addresses could swap keys. Each entry now gets its own back.
- **Plugin screens can rewrite a settings list.** A plugin's own page can
  now replace a whole list in its settings, which the Hue page uses to take
  a removed bridge out of its settings. This needs app v0.1.109.

### Upgrade notes

Nothing to change. Update core as usual.

### Release matrix

**Tagged:** `v0.3.10` (core). The Rust SDK, plugins, the SDKs, the app,
Matter, the Assistant and hc-tui are unchanged by this tag.

---

## hc-hue v0.3.2, 2026-12-15

A round of fixes for Hue: devices that tell the truth when a bridge goes
away, far less needless writing to history, commands that keep up with a
busy house, and a set of fixes on the plugin's own screens.

- **A bridge that stops answering takes its devices offline with it.** Its
  lights, rooms, scenes and sensors now show offline once, and come back
  online with every reading when the bridge returns. Before, they kept
  showing online. A lamp switched off at the wall, or a sensor that is
  disabled or out of range, now shows offline and stays that way, instead
  of flipping between online and offline on every check.
- **Quieter history.** Sensors, remotes and the bridge no longer rewrite
  their state on every routine check, so history and activity no longer
  fill with repeated rows that changed nothing.
- **Gentler on the bridge.** homeCore reads the bridge once at startup
  instead of three times. A live event connection that has died is
  noticed within about a minute, and one that is simply quiet is no longer
  reopened (with a full read of the bridge) every 2 minutes, only after 30.
  Changes in Hue automations, geofencing, HomeKit or Matter no longer make
  homeCore read the whole bridge again.
- **Commands keep up with bursts.** When many rules or screens send
  commands at once, homeCore spaces them to what the bridge accepts, so
  none are dropped. If the bridge says it is busy, the command is sent once
  more a moment later.
- **Signals, effects and gradients.** A colour signal (blinking between
  colours) now sends its colours, and a light is offered only the signals
  it can do. Effects work for the newest Hue effects too, and a scene's
  effect keeps its own colour and speed. Setting a gradient light to one
  colour or a white ends its gradient. A command a light cannot do is
  refused with a message saying why, rather than failing at the bridge.
- **More controls.** Lights and rooms offer a brightness step (brighter or
  dimmer by an amount). A motion sensor can be turned on or off, and its
  sensitivity set, from homeCore.
- **Pairing.** Pairing a bridge talks to it over HTTPS only, so its key
  never crosses the network in the clear. The pairing countdown now matches
  the real time left to press the bridge's button, and Cancel works even if
  pressed at the last moment.
- **Sensors and remotes.** A remote shows its latest button press, not an
  older one. A contact sensor's tamper alarm shows as soon as it changes,
  and a motion sensor's reading is marked valid or not correctly.
- **Automations.** A light's scene step offers only scenes that include that
  light, and applies the scene to that light alone. Devices of a bridge
  that has no key yet are no longer removed at startup.
- **The plugin's screens:**
  - "All off" on the Scenes card turns off a zone's lights, not just a
    room's.
  - The light panel's White, Colour and Gradient tab follows the light.
  - The battery card no longer shows "NaN %".
  - The motion panel's count and "last seen" keep up while it is open.
  - The Scenes card can be set to show no scenes.
  - A bridge's Refresh button says when it fails.
  - A light's large card shows the light's own scene, not its room's.
  - A room or zone with no scenes can save its first one.

### Upgrade notes

Nothing to change. Update Hue from the Catalog; your bridges, settings,
devices and automations carry over as they are. It still needs core 0.3.7
or newer.

### Release matrix

**Tagged:** `hc-hue-v0.3.2`, in the plugin registry as `plugin.hue`, built
with Rust SDK 0.6.15. Needs core 0.3.7. Core, the app, the SDKs and the other
plugins are unchanged.

---

## App v0.1.108, 2026-12-14

- **A firmware install asks in the plugin's own words.** Installing firmware
  from the System page's firmware list showed the same question for every
  device, including a line about backups that only fits WLED. It now asks
  what the device's plugin says about its own install: for an ESPHome board,
  that the build may take several minutes and the board is offline for a
  minute or so.

### Upgrade notes

Nothing to change. Update the app as usual.

### Release matrix

**Tagged:** `v0.1.108` (app). Core, the plugins, the SDKs, Matter, the
Assistant and hc-tui are unchanged by this release.

---

## hc-esphome v0.1.4, 2026-12-14

- **Install firmware from homeCore.** When the plugin uses ESPHome's Device
  Builder, each board the Device Builder has shows its firmware: up to date,
  a newer ESPHome available, or its configuration changed since it was last
  installed. **Install firmware**, on the plugin's page, on the System page's
  firmware list or from the alert, builds the board's firmware in the Device
  Builder and installs it over the network. You watch the build as it goes,
  and the board comes back on its own a minute or so later. If the build
  fails, the message names the line that went wrong. Only an admin can
  install firmware.
- **Update entities.** A board that declares an ESPHome `update` component
  shows its installed and newest versions, and gets **Install update** and
  **Check for update** actions.
- **Boards and their parts go together.** Each board now says its maker,
  model and ESPHome version, and the lights, switches and sensors on it are
  listed under it.
- **Plainer names.** Labels taken from a board's entity names write
  acronyms the usual way: "Flash LED", "Wi-Fi Signal".

### Upgrade notes

Update the ESPHome plugin from the Catalog. Firmware installs need the
Device Builder set up on the plugin's page; nothing changes without it.
Update core to 0.3.9 as well: on older cores, anyone who may use devices can
start an install from the device itself.

### Release matrix

**Tagged:** `hc-esphome-v0.1.4` (in hc-plugins-py), in the plugin registry as
`plugin.esphome`, for x86_64 and aarch64, built with Python SDK v0.5.15. Needs
core 0.3.7; core 0.3.9 keeps installs for admins. Core, the app and the other
plugins are unchanged.

---

## v0.3.9, 2026-12-14

- **Installing firmware is for admins.** A plugin can mark a device action
  as admin only, as ESPHome does for installing firmware. Until now any
  member of the household could still run one, because homeCore never
  checked the mark. It does now. Someone who isn't an admin can't run such
  an action from a device, a scene or an alert's button, and can't save an
  automation or scene that runs it. An admin can do all of these as before.
  Every other device action works as it did for everyone who may use
  devices.

### Upgrade notes

Nothing to change. Update core as usual. An automation or scene already
saved that runs an admin-only action keeps running. Only an admin may
change, copy or import one now, and only an admin may activate a scene
like it by hand.

### Release matrix

**Tagged:** `v0.3.9` (core). The Rust SDK, plugins, the SDKs, the app,
Matter, the Assistant and hc-tui are unchanged.

---

## v0.3.8, 2026-12-14

- **Tools on homeCore's admin socket can follow what they start.** Following
  a plugin action's progress, the event and log streams, metrics, sign-in and
  a runtime's check-in all failed with an error on the admin socket
  (`auth.admin_uds`), so `hc-cli` and scripts using it couldn't watch an
  action they had just run, or the logs. They work there now. On the socket
  you are an admin, as for every other request there; a user the socket
  doesn't allow (`allowed_uids`) is refused. Sign-ins over it are still
  limited against guessing, on their own count. Nothing changes over the
  network.

### Upgrade notes

Nothing to change. Update core as usual.

### Release matrix

**Tagged:** `v0.3.8` (core). The Rust SDK, plugins, the SDKs, the app,
Matter, the Assistant and hc-tui are unchanged.

---

## hc-esphome v0.1.3, 2026-12-14

- **A warning about a Device Builder with no password.** The ESPHome
  plugin now checks whether the Device Builder it uses asks for one. If it
  doesn't, the plugin's page shows **No password** beside its address and a
  notice says what's at stake: anyone on your network can open it, read every
  board's API key and your Wi-Fi password, and install firmware on your
  boards.
- **Clearer messages when the Device Builder can't be reached.** They say
  what went wrong as seen from the machine the plugin runs on (nothing
  answering, no answer in time, a name it can't look up, an HTTPS certificate
  it doesn't trust) and which address to give instead. The plugin needs the
  Device Builder's plain address, not its HTTPS one.
- **The address fills itself in.** When no Device Builder is set and one
  answers on the plugin's own machine, the page offers
  `http://127.0.0.1:6052`.
- **Keep the Device Builder off the network.** In the docker repository's
  `compose.esphome.yml`, `ESPHOME_LISTEN=127.0.0.1` keeps the Device Builder,
  and its remote-build link on port 6055, to that one machine. With the
  `https` profile, your browser uses HTTPS only and the plugin
  `http://127.0.0.1:6052`, so the password never crosses the network
  unencrypted. See [ESPHome's Device Builder](plugins/esphome.md#esphomes-device-builder).

### Upgrade notes

Update the ESPHome plugin from the Catalog. A Device Builder without a
password now shows a warning: give its container `ESPHOME_USERNAME` and
`ESPHOME_PASSWORD`, restart it, then give the same on the plugin's page with
**Sign in**. Boards already added are unaffected.

### Release matrix

**Tagged:** `hc-esphome-v0.1.3` (in hc-plugins-py), in the plugin registry as
`plugin.esphome`, for x86_64 and aarch64, built with Python SDK v0.5.15. Needs
core 0.3.7. The docker repository's `compose.esphome.yml` is updated (on
`main`, not tagged). Core, the app and the other plugins are unchanged.

---

## hc-esphome v0.1.2 and SDKs, 2026-12-14

- **A board's own actions in homeCore.** Each action in a board's
  `api: actions:` is now an action on its device, with its arguments as
  fields, for automations and the app. One that reports how it went shows a
  failure in homeCore.
- **Events from a board.** `homeassistant.event` in a board's YAML sends an
  `esphome_board_event` with the board, the event and its data.
- **Boards can control homeCore devices, when you allow it.** A board's
  `homeassistant.action` can turn devices on or off, toggle them, or send any
  command (`homecore.command`). It's off for every board until you press
  **Let it control devices** under the board on the plugin's page. A board
  that asks without it is refused, with a notice saying which action it
  wanted.
- **homeCore values on a board.** A `homeassistant` sensor in a board's YAML
  follows a homeCore device: `entity_id` is the device's id, `attribute` one
  of its attributes. The board gets the value when it connects and every
  change after. The page lists what each board reads.
- **The house's time zone on boards that keep time.** A board using
  `time: platform: homeassistant` now gets homeCore's time zone, not the zone
  of the machine the plugin runs on.
- **Readings in units homeCore can't convert keep their own names.** Wind in
  km/h used to show as the same number in m/s, and pressure in psi as hPa.
  Wind and pressure now convert from their usual units, and a reading in any
  other unit keeps its own name and unit.
- **Fixes:** `on: false` sent with a brightness now leaves a light off; a
  command sent while a board reconnects after an address change says the
  board isn't connected; a board can't be moved onto another board's address;
  a damaged board list is kept aside instead of stopping the plugin.
- **SDKs:** a plugin following another plugin's device now hears its partial
  updates too, in Python (`on_state_partial`), JavaScript (`onStatePartial`)
  and .NET (`OnStatePartial`), as Rust plugins already did. The Python SDK
  also takes the house's time zone (`time_zone`, `on_time_zone`).

### Upgrade notes

Update the ESPHome plugin from the Catalog. Nothing changes for boards
already added until their YAML uses the new features. A board whose
`homeassistant.action` should run needs **Let it control devices** on the
plugin's page; allow it only for boards whose YAML you wrote. A wind or
pressure reading in an unconvertible unit moves from the shared name to its
own when the board reconnects. See [The board and
homeCore](plugins/esphome.md#the-board-and-homecore).

### Release matrix

**Tagged:** `hc-esphome-v0.1.2` (in hc-plugins-py), in the plugin registry as
`plugin.esphome`, for x86_64 and aarch64, built with Python SDK v0.5.15. Needs
core 0.3.7. SDKs `v0.5.15` (Python), `v0.4.16` (JavaScript), `v0.4.14`
(.NET). Core, the app and the other plugins are unchanged.

---

## hc-esphome v0.1.1, 2026-12-13

- **Sign in to a Device Builder that has a password.** The ESPHome plugin's
  page now takes the Device Builder's username and password with its
  address, checks it can sign in before saving, and shows who it's signed in
  as. **Change sign-in** replaces them. The password is kept with the boards'
  keys and never shown again. A Device Builder without a password still
  works, but give it one: unprotected, anyone on your network can read every
  board's keys and Wi-Fi password and install firmware on your boards.
- **Running the Device Builder beside homeCore.** The docker repository has
  `compose.esphome.yml`, which runs it with a password. Its `https` profile
  puts it on `https://<machine>:6443`, which Chrome needs before it lets you
  install on a new board over USB from the browser. The same HTTPS front can
  be one service in a compose stack you already have. See [ESPHome's Device
  Builder](plugins/esphome.md#esphomes-device-builder).

### Upgrade notes

Update the ESPHome plugin from the Catalog. To use a Device Builder with a
password, give its username and password on the plugin's page (**Sign in**).
Boards already added are unaffected.

### Release matrix

**Tagged:** `hc-esphome-v0.1.1` (in hc-plugins-py), in the plugin registry
as `plugin.esphome`, for x86_64 and aarch64. Needs core 0.3.7, as 0.1.0 did.

---

## hc-esphome v0.1.0, 2026-12-13

- **ESPHome boards in homeCore.** The new ESPHome plugin connects straight to
  each board over ESPHome's native API, with nothing going through the cloud.
  Their lights, switches, fans, covers, valves, locks and thermostats become
  devices, and their sensors, settings, buttons and events show on the
  board's own device. See [ESPHome](plugins/esphome.md).
- **Add boards by address and key,** or from ESPHome's Device Builder: give
  its address on the plugin's page and add its boards with one click, with
  no keys to copy. homeCore tries the board before saving it, and says in
  words what's wrong when it can't connect (wrong key, no key set, port
  closed, another board at that address).
- **Readings use homeCore's shared names** (`temperature` in °C, `open`,
  `motion`, `power_w`, `rssi`, `battery_pct`), so automations and cards treat
  them like any other device's. Button presses set `press` (single, double,
  long) with the time in `press_at`.
- **Offline in under a minute.** Each board is checked every 10 seconds, and
  one that loses power or Wi-Fi shows as offline after about 45 seconds. The
  interval is a setting (`keepalive_secs`, 5 to 60).
- **Boards follow their YAML.** Flash a board with new entities and they
  appear. Removed entities leave homeCore, and so does a reading you rename
  or remove.

### Upgrade notes

- Needs homeCore v0.3.7 and a Python plugin runtime. Install it from the
  Catalog (Devices).
- Each board needs an API encryption key in its YAML (`api: encryption:
  key:`), which ESPHome requires since 2026.1.
- Not yet shown in homeCore: media players, alarm panels, sirens, dates and
  times, cameras and Bluetooth or voice features. The plugin's page lists any
  a board has. Flashing and updating firmware stay in ESPHome's own tools.

### Release matrix

**Tagged:** `hc-esphome-v0.1.0` (in hc-plugins-py), in the plugin registry as
`plugin.esphome`, for x86_64 and aarch64. Built with Python SDK v0.5.14.

---

## v0.3.7, plugins 0.2.1 (Hue 0.3.1) and SDKs, 2026-12-13

Signal strength now has one name across plugins. A plugin can also report a
value it can't read right now without that value vanishing from homeCore.

- **One name for signal strength.** `rssi` is a device's radio signal
  strength in dBm, and `signal` says how good its link is in words (`good`,
  `fair`, `poor`, `unknown`). Both are shared names, like `battery_pct`, so
  automations, cards and alerts can use them the same way on any device.
  `wifi_rssi` and `signal_dbm` count as old spellings: the vocabulary check
  (`GET /system/vocabulary-check`, or ask the Assistant) lists any automation,
  scene or device still using them.
- **WLED reports `rssi`** instead of `wifi_rssi`, and removes `wifi_rssi`
  from each controller's state when it starts. YoLink's own page shows the
  same reading, now under the same name.
- **"Can't read it right now" stays visible.** When a plugin sends an update
  saying a value is unknown (`null`), homeCore now keeps the value as
  unknown. Before, it removed the value altogether, as though the device
  had never had it, so the value dropped off cards and automations until
  the next reading.
- **Removing a value is now explicit.** A plugin that retires a name lists
  it in its update (`{"_hc": {"remove": ["old_name"]}}`). Hue, Caseta,
  Lutron and WLED retire their old names this way. Each SDK has a helper
  that builds it: `removal_patch` (Rust, Python), `removalPatch` (JavaScript)
  and `PluginClient.RemovalPatch` (.NET).
- Room lighting treats a light whose on/off state is unknown the same as
  one that doesn't report it: it goes by the light's brightness.

### Upgrade notes

Update core to v0.3.7 first, then WLED, Caseta, Lutron, YoLink and Hue from
the Catalog. These five need core 0.3.7. No other plugin changed.

- **WLED:** an automation, card or alert that uses `wifi_rssi` should use
  `rssi` instead. The reading is the same, in dBm.
- **Plugin developers:** in a partial state update, a `null` is now kept as
  a null; it no longer removes the key. To remove a key, send it in
  `_hc.remove`, which is what the new SDK helpers build. A plugin that
  sent `null` to make homeCore forget a name keeps that name, as unknown,
  until it switches to the helper. Full state updates are unchanged.
- **SDKs:** Python 0.5.14, JavaScript 0.4.15, .NET 0.4.13 and Rust 0.6.15
  add the removal helper. Nothing else in them changed.

### Release matrix

**Tagged:** `v0.3.7` (core, with Rust SDK 0.6.15), `hc-caseta-v0.2.1`,
`hc-hue-v0.3.1`, `hc-lutron-v0.2.1`, `hc-wled-v0.2.1`, `hc-yolink-v0.2.1`,
SDKs `v0.5.14` (Python), `v0.4.15` (JavaScript), `v0.4.13` (.NET). The app,
Matter, the Assistant, hc-tui and the other plugins are unchanged.

---

## v0.3.6, App v0.1.107, Matter v0.2.1 and hc-mcp v0.2.2, 2026-12-13

The Assistant can now see and change most of the house, not only devices and
automations. Its check on locks and doors now reaches everything a change
can affect. And the code that carried v0.3.5's one-time move of homeCore's
own devices to `core.…` IDs is gone, now that every install has made it.

- **The Assistant sees much more.** It can read your modes (and whether
  each is on), your helpers (switches, timers, counters and the rest) and
  what each scene sets. It can also read events coming up in your calendars,
  your alert rules and the alerts you've hidden, your automation groups, and
  the devices you removed.
- **Rotations, in order.** The Assistant sees each rotation's choices by
  name, in order, and what plays after the current one. For a shuffled
  rotation that's the rest of the current shuffle. So it can now answer
  "do the deck and front holiday lights play the same presets in the same
  order?"
- **The Assistant does more for you:**
  - turn a mode on or off;
  - start, pause, cancel or extend a timer;
  - run an automation now;
  - turn a whole automation group on or off.
- **A new switch: "Change the house setup"** (Settings > Plugins >
  Assistant). With it on, the Assistant can:
  - rename a device or move it to another room;
  - bring back a removed device;
  - create, change or delete scenes, rotations, helpers, alert rules and
    hidden alerts.

  It's on by default. As with every change the Assistant makes, it shows
  you a card first and waits for your yes. Turn the switch off to keep the
  setup as it is.
- **The locks-and-doors check reaches further.** With "Locks, doors and
  security" off, the Assistant is also refused when a change would reach a
  lock or door another way:
  - through an automation that another automation runs;
  - through a lock named inside a script, a web address or an MQTT topic;
  - through an automation that an alert starts (hiding smoke alerts would
    stop "on smoke, unlock the front door");
  - through a scene or rotation that sets or plays on a lock;
  - by renaming a device to a name a lock answers to.
- **Rotations in the API.** `GET /rotations` now gives each choice's name as
  its device lists it (`now.names`), and what plays after now, in order
  (`now.upcoming`, `now.upcoming_names`). A choice you skipped to by hand
  is shown as next.
- **Fixes:**
  - A timer created with a length and repeat kept neither, so a start
    without its own length had none.
  - The Assistant's upcoming calendar events missed today's all-day events,
    such as bin day.
  - Deleting an alert rule that starts automations always failed from the
    Assistant. It now asks whether to turn those automations off or delete
    them.
- **Old IDs are no longer followed.** `GET /devices/renamed` and the
  `device_renamed` event are gone. The app and Matter no longer follow
  renamed devices. They already followed v0.3.5's move, and Matter keeps
  your bridged devices as they are in Apple Home and the like. A link saved
  before v0.3.5, such as `/settings/devices/mode_night`, no longer
  redirects, and an old ID pasted into search no longer finds the device.

### Upgrade notes

Update core to v0.3.6, then the Assistant, Matter and the app from the
Catalog. No plugin changed.

- **An install older than v0.3.5 must update to v0.3.5 first** and start it
  once, so that it moves homeCore's own devices to `core.…`. Then update to
  v0.3.6. Skipping v0.3.5 leaves those devices under their old IDs, which
  homeCore no longer accepts: each mode and helper left out raises a
  **config** alert naming the ID to use.
- **The Assistant gets its new permissions (changing devices and scenes) on
  its first start.** Nothing to do.
- **Using hc-mcp as an MCP server** (Claude Desktop and the like)? A key made
  by an older `hc-mcp setup` lacks `devices:write` and `scenes:write`, which
  the house-setup tools need. Make a new key with `hc-mcp setup`. Allow
  those tools with `house_setup` in `HC_MCP_ALLOW_WRITE`.

### Release matrix

**Tagged:** `v0.3.6` (core), `v0.1.107` (app; image
`ghcr.io/homecore-io/hc-web-svelte`), `v0.2.1` (Matter), `v0.2.2` (hc-mcp).
Plugins, SDKs and hc-tui are unchanged.

---

## v0.3.5, plugins 0.2.0, App v0.1.106, Matter v0.2.0 and hc-mcp v0.2.1, 2026-12-12

The move to device IDs with an instance (`hue.…`, `lutron.…`), begun in
v0.3.0, is finished: the code that kept the old IDs working is gone from
core, every plugin, all four SDKs, the app and Matter. homeCore's own devices
now follow the same rule, and then a third bug hunt went through everything
the change touched.

- **homeCore's own devices are `core.…` now.** Modes, timers, switches and
  other helpers move to `core.mode_night`, `core.timer_bathroom` and so on.
  The first start of v0.3.5 does it once: it makes a backup, moves each
  device with its history, scenes, rotations, room lights and alert rules,
  and rewrites every automation that names one, the IDs inside scripts
  (`device_state("core.mode_night")`) included, plus `modes.toml` and
  `glue.toml`. The app and Matter follow the new IDs by themselves, so your
  cards, favourites and bridged devices stay as they are. Later starts do
  nothing.
- **homeCore's own devices are on MQTT like a plugin's.** Their state,
  availability and schema are kept on `homecore/devices/core/…`, and every
  command to one is answered. A plugin such as the thermostat can now use a
  helper switch or sensor, and an automation's trace shows whether a mode or
  timer command really took.
- **One shape for everything.** Device topics are only
  `homecore/devices/<instance>/<id>/…`, each command is sent once, and an ID
  without an instance is refused wherever homeCore needs a device. A plugin
  that still registers old IDs gets the **"plugin refused"** alert naming
  them.
- **Problems in config files are alerts.** A mode in `modes.toml` or a helper
  in `glue.toml` that homeCore has to leave out (an old ID, an unknown type, a
  file that doesn't parse) raises a **config** alert saying what to change.
  It clears once the file is fixed.
- **Deleting a mode** turns off the automations that use it, with the same
  alert a removed device gives, instead of leaving them on and never firing.
- **Backups no longer load everything into memory.** A backup is written
  straight to its file, so making one (every scheduled backup too) no longer
  holds the whole history in memory: the peak in our tests went from about
  300 MB to 80 MB. `glue.toml` is now in backups, and a backup can be
  restored by upload up to 8 GiB.
- **Devices over MQTT:** a profile names its own instance (`instance`,
  default its `name`) instead of `prefix`; its devices are
  `<instance>.<device>`. Commands to a device whose topic has capital letters
  (Shelly) go to the right topic straight after a restart.
- **Matter:** pairing and managing Matter devices is on the Matter plugin's
  own page. Core's old Matter endpoints, which no longer did anything, are
  gone, and so is the app panel that used them.
- **Fixes:**
  - The Assistant's security switch could be bypassed by naming a lock
    instead of giving its ID; names are now checked the way core resolves
    them.
  - .NET plugins stopped hearing the devices they follow after a reconnect.
  - Uninstalling a plugin left its devices on an external broker, which
    brought them back as ghosts at the next start.
  - Mode commands sent in the first seconds after a start were lost.
  - Changing a solar mode's offset deleted modes from `modes.toml` that
    homeCore had left out.
  - A text helper could crash every helper when a long text ended on an
    accented character.
  - A repeating timer that was removed while running never stopped.
  - A removed device stayed in what automations read until a restart.
  - Weather and Ecowitt refuse commands at once instead of leaving them to
    time out. WLED accepts a hand-typed MAC address in any form.

### Upgrade notes

Update core to v0.3.5 first, then every plugin from the Catalog (Matter and
the Assistant included), then the app to v0.1.106. The plugins need core
0.3.5 and won't install on an older one.

- **The first start moves homeCore's own devices** (see above) and logs one
  line per device and per file it rewrites. Afterwards, look at Home for any
  alert. homeCore can't rewrite what it doesn't own: an ID in
  `homecore.toml`, in an outside script or in another program (Node-RED,
  say) has to be changed by hand to `core.…`; homeCore warns about the ones
  in `homecore.toml`. A script that builds an ID from pieces is warned
  about, not rewritten.
- **Devices over MQTT:** a profile that still has `prefix` no longer loads.
  Replace the line with `instance = "<name>"`, or take homeCore's copy
  again; its devices then get new IDs, so point automations at them.
- **Plugin developers:** the SDKs (Python 0.5.13, JavaScript 0.4.14,
  .NET 0.4.12, Rust 0.6.14) drop the old-ID support. `previous_id` /
  `previousId` / `previously` are gone; an ID that isn't
  `<instance>.<id>` is refused when registering or subscribing, and a topic
  in the old shape is ignored with a warning. Plugins built on these SDKs
  need core 0.3.5.
- **API:** `/plugins/matter/*` is gone (use the plugin's own actions), and
  every device route answers 400 for an ID without an instance (404 stays
  for an unknown one). `GET /devices/renamed` lists this release's move and
  goes in a later release.

### Release matrix

**Tagged:** `v0.3.5` (core, with Rust SDK 0.6.14), `hc-caseta-v0.2.0`,
`hc-ecowitt-v0.2.0`, `hc-hue-v0.3.0`, `hc-isy-v0.2.0`, `hc-lutron-v0.2.0`,
`hc-mysa-v0.2.0`, `hc-nuheat-v0.2.0`, `hc-reolink-v0.2.0`, `hc-roku-v0.2.0`,
`hc-sonos-v0.2.0`, `hc-thermostat-v0.2.0`, `hc-weather-v0.2.0`,
`hc-wled-v0.2.0`, `hc-yolink-v0.2.0`, `hc-zwave-v0.2.0`, `v0.1.106` (app;
image `ghcr.io/homecore-io/hc-web-svelte`), `v0.2.0` (Matter), `v0.2.1`
(hc-mcp), `v0.1.11` (hc-tui), SDKs `v0.5.13` (Python), `v0.4.14`
(JavaScript), `v0.4.12` (.NET).

---

## v0.3.4, App v0.1.105, Matter v0.1.6 and hc-mcp v0.1.16, 2026-12-11

A bug hunt through every plugin, in two rounds: about 240 fixes, most with a
test that failed before them. The rule for this round was **no silent
errors**: a command that fails says so, a connection that dies is noticed and
reconnected, and a failure is logged or shown instead of dropped.

- **Commands report how they really went.** Across the plugins, a command
  that failed used to be answered "ok", or not at all, so an automation
  waited out its timeout. Now every command gets an answer, and a refused
  value is refused with the reason instead of being quietly changed or
  dropped.
- **Thermostat (hc-thermostat):** a switch that won't turn off is no longer
  given up on after three tries. It is asked again until it confirms, and the
  new **"Thermostat's switch won't turn off"** alert is raised. That alert is
  shown above warnings on Home and sent to the house's alert channel
  without any setup; turn that off under Settings → Alerts if you don't want
  it. A switch turned on by hand still stops at the thermostat's longest run.
  A °F sensor is no longer converted twice, and two thermostats reading one
  sensor no longer share a reading.
- **Hue:** the live event stream reconnects when it drops or goes quiet for
  2 minutes, backing off up to a minute, and reads the bridge in full after
  each reconnect. Colour temperature uses each lamp's own range, motion
  sensitivity the sensor's own scale, and a write the bridge answers with an
  error fails instead of reporting ok. Removing and re-adding a bridge no
  longer doubles every event (which ran automations twice).
- **Lutron:** a command is answered once the repeater has worked through it,
  so a refusal reaches the command that caused it. The keepalive asks the
  time, which the repeater always answers, so a quiet house no longer drops
  its connection about once a minute. Keypad presses now start Button
  automations, a reconnect no longer turns active scenes off and on, and a
  garage pulse sent while the repeater was away no longer goes out minutes
  later.
- **Caseta:** an error is no longer blamed on the wrong command (which marked
  a zone offline), and a command during login is refused at once instead of
  going out late.
- **Z-Wave:** commands to one device arrive in the order they were sent.
  Replacing a failed lock includes the new one securely (S2, or S0 for an
  S0-only lock). Writes are checked against the device, and a device that
  didn't take one says so. CO alarms now raise the carbon monoxide alert.
- **Matter:** the bridged thermostat's minimum heat/cool gap is 2 °C (it was
  0.2 °C), a mode a device can't take no longer blocks its other updates, a
  failed restore puts the previous pairings back, and both of the bridge's
  connections notice a peer that went quiet.
- **Sonos and Roku:** stream links with `&` play, leftover subscriptions
  from before a restart are ignored and cancelled, a speaker that moved is
  found again, and each Roku copy keeps its own channel icons.
- **WLED and Reolink:** saving a playlist can no longer wipe your other
  presets, an unreadable settings file is never overwritten, and identify
  puts the light back as it was. The Reolink panel shows new stills and
  failed controls, and a slow snapshot no longer holds up doorbell events.
- **YoLink:** Siren and MultiOutlet (power strip) commands now follow
  YoLink's API; before, a power strip never reported its state. An empty
  account no longer restarts the plugin over and over, and a new device is
  picked up without waiting an hour.
- **Ecowitt:** the gateway is tied to its MAC address, so another console
  at its old address isn't taken for it. Batteries report the same way
  polled or uploaded, and a numbered channel no longer merges every sensor
  into one.
- **Mysa, NuHeat and Weather:** one unreadable thermostat no longer stops
  the others, logins no longer renew on every call, Weather follows a
  house location set or moved after it started, and a storm warning lasts
  until the hazard ends instead of until its message expires.
- **Assistant (hc-mcp):** event tools only show what the person may see
  (lock codes were visible), and automations that reach a lock through a
  scene need confirming like any other lock change.
- **App:** a plugin page whose request homeCore refused now shows the error
  instead of empty data.

### Upgrade notes

Update core to v0.3.4 and the app to v0.1.105, then every plugin from the
Catalog, Matter and the Assistant included. No settings change.

- **Ecowitt:** `gateway_username` is no longer used (the console's login
  takes only a password). An old setting is ignored; remove it at leisure.
- **Lutron:** after updating, check that Lutron commands still answer
  promptly. A repeater that doesn't answer the time query falls back to the
  old behaviour and logs a warning.
- **YoLink Siren and power strip, Z-Wave secure replace:** built from the
  manufacturers' documentation and not yet tried on those devices here.
  Please report anything odd.

### Release matrix

**Tagged:** `v0.3.4` (core, with Rust SDK 0.6.13; runtime host unchanged at
0.2.10), `hc-caseta-v0.1.26`, `hc-ecowitt-v0.1.36`, `hc-hue-v0.2.18`,
`hc-isy-v0.1.24`, `hc-lutron-v0.1.35`, `hc-mysa-v0.1.10`, `hc-nuheat-v0.1.11`,
`hc-reolink-v0.1.15`, `hc-roku-v0.1.24`, `hc-sonos-v0.1.31`,
`hc-thermostat-v0.1.32`, `hc-weather-v0.1.12`, `hc-wled-v0.1.35`,
`hc-yolink-v0.1.30`, `hc-zwave-v0.1.31`, `v0.1.105` (app; image
`ghcr.io/homecore-io/hc-web-svelte`), `v0.1.6` (Matter), `v0.1.16` (hc-mcp).

---

## v0.3.3 and App v0.1.104, 2026-12-11

A round of bug fixing across core and the plugins: about 30 fixes, each with
a test that failed before it.

- **A command made while homeCore has lost its broker fails instead of
  going out late.** Before, it waited and was carried out whenever the
  broker came back, minutes later if need be (a light toggled long after
  you asked), and a long outage held up automations and the app. Now a
  device command waits up to 3 seconds for the connection, then fails: the
  app says "Not sent, try again", and an automation's step fails with the
  reason in its history.
- **Renaming devices is all-or-nothing.** A rename that fails part-way is
  finished the next time, instead of leaving scenes, rooms or alerts on the
  old id. History written during a rename follows the device, rules and
  modes catch up with a rename they missed, and an old id can no longer come
  back as a ghost device.
- **Plugin configuration files are readable by homeCore only.** They hold a
  plugin's broker password and often its cloud login; they were readable by
  every user on the machine. New and rewritten files are now private. See
  the upgrade notes for existing ones.
- **Plugins that could freeze:** Hue and WLED (WLED with about 33 devices
  or more) could stop altogether on a machine with one CPU while answering
  an action, and Sonos the same way when refreshing or grouping. Sonos also
  reads its favourites from every speaker at once, so a sleeping speaker no
  longer slows it, and a copy that can't get its API port checks its
  speakers once a minute instead of sending their events to another
  program.
- **Plugin logs:** every Rust plugin's log rotation could delete its own live
  log after a long stop, overwrite an older log after a restart, or stop
  logging if its file was deleted. All fixed.
- **Installing plugins:** two "Add another" at once no longer pick the same
  copy, a package can't install over another package's copy or reach
  another plugin's files, ids that would share another plugin's devices
  (`plugin.core`, a bare `hue`) are refused, and a plugin that runs once
  updates the copy already there.
- **Device ownership:** a device belongs to the plugin its id names, for
  registering, removing and renaming alike. homeCore's own switches, timers
  and modes no longer also act on a plugin device whose id happens to look
  like theirs (`hue.switch_1`). Every homeCore plugin now reports how a
  command went in the way another plugin can't imitate, so no plugin can
  mark theirs done or failed.
- **External Mosquitto:** a homeCore restart no longer disconnects every
  plugin (it sends only what changed), a logins file that won't parse no
  longer deletes every device login, a login the broker missed is tried
  again, and a plugin's login is pinned to its own client id.
- **History on a slow disk** no longer holds up homeCore's other writes;
  history is written by a thread of its own.

### Upgrade notes

Update core to v0.3.3 and the app to v0.1.104, then every plugin from the
Catalog. No settings change.

Plugin configuration files written before this version keep their old
permissions until homeCore next rewrites them. To make them private now, on
the machine running homeCore: `chmod 600 config/plugins/*.toml` (in the
homeCore data folder).

On an external Mosquitto, the first start of v0.3.3 updates each plugin's
login once (to record what it set), which reconnects each plugin once. Later
starts change nothing that hasn't changed.

### Release matrix

**Tagged:** `v0.3.3` (core, with Rust SDK 0.6.12; runtime host unchanged at
0.2.10), `hc-caseta-v0.1.25`, `hc-ecowitt-v0.1.35`, `hc-hue-v0.2.17`,
`hc-isy-v0.1.23`, `hc-lutron-v0.1.34`, `hc-mysa-v0.1.9`, `hc-nuheat-v0.1.10`,
`hc-reolink-v0.1.14`, `hc-roku-v0.1.23`, `hc-sonos-v0.1.30`,
`hc-thermostat-v0.1.31`, `hc-weather-v0.1.11`, `hc-wled-v0.1.34`,
`hc-yolink-v0.1.29`, `hc-zwave-v0.1.30`, `v0.1.104` (app; image
`ghcr.io/homecore-io/hc-web-svelte`).

---

## Sonos v0.1.29, 2026-12-11

- **Refresh favourites and playlists.** The Favourites section of the Sonos
  page has a Refresh button that reads your Sonos favourites and playlists
  again straight away. Before, a favourite added in the Sonos app showed up
  at the next read, up to five minutes later. Rules and the Assistant can do
  the same with the plugin's new "Refresh favourites and playlists" action.
- **Favourites and Playlists show even when empty.** Each says where its
  items come from. Playlists are the ones saved in the Sonos app; a Spotify or
  Apple Music playlist shows once it's saved there, or as a favourite.

### Upgrade notes

Update Sonos from the Catalog. No settings change.

### Release matrix

**Tagged:** `hc-sonos-v0.1.29`.

---

## v0.3.2, App v0.1.103, Matter v0.1.5 and hc-mcp v0.1.15, 2026-12-11

- **A plugin can be installed more than once.** Two Z-Wave networks, two
  Lutron processors, a second Matter fabric: in the Catalog, an
  installed plugin has **Add another**, which installs a second copy beside
  the first. The copy gets its own id (`plugin.zwave-2`), its own settings,
  login, devices and log file, and starts out named "Z-Wave 2". Rename it on
  its Settings tab. A removed copy's id is never handed out again. See
  [More than one of the same plugin](plugins/overview.md#more-than-one-of-the-same-plugin).
- **Updates go to the copy you're looking at.** Updating one copy, from its
  page or with Update all, leaves the others alone.
- **A plugin from another publisher with the same name installs beside
  yours** as a copy, never over it. The Catalog offers "Install beside it";
  replacing the publisher is still the separate step it was.
- **Some plugins run only once.** The Assistant doesn't offer Add another.
- **Ports.** A copy that can't get its port says so in a notice naming the
  setting to change, rather than restarting over and over: Matter's bridge
  (`bridge_port`, new, default 5541), Sonos's `api_port` and Ecowitt's
  `receiver_port`.
- **Plugin replies no longer wait behind device registrations.** homeCore
  handled a plugin's heartbeat, settings replies and notices in the same line
  as device updates. While v0.3.0 moved devices to their new ids, a slow move
  held everything behind it for seconds at a time. They now go separately,
  and a renamed device's history moves in the background.

### Upgrade notes

Update core to v0.3.2 and the app to v0.1.103, then the plugins from the
Catalog (every Rust plugin, Matter and the Assistant have a new version).
Update the plugin runtime's image too (runtime host 0.2.10) before placing a
second copy of a plugin on a runtime. Nothing changes for a plugin you run
once, and no settings change. Add another needs core 0.3.2; the app hides
it on an older core.

### Release matrix

**Tagged:** `v0.3.2` (core, with runtime host 0.2.10 and Rust SDK 0.6.11),
`hc-caseta-v0.1.24`, `hc-ecowitt-v0.1.34`, `hc-hue-v0.2.16`,
`hc-isy-v0.1.22`, `hc-lutron-v0.1.33`, `hc-mysa-v0.1.8`, `hc-nuheat-v0.1.9`,
`hc-reolink-v0.1.13`, `hc-roku-v0.1.22`, `hc-sonos-v0.1.28`,
`hc-thermostat-v0.1.30`, `hc-weather-v0.1.10`, `hc-wled-v0.1.33`,
`hc-yolink-v0.1.28`, `hc-zwave-v0.1.29`, `v0.1.103` (app; image
`ghcr.io/homecore-io/hc-web-svelte`), `v0.1.5` (hc-matter, in the plugin
registry as `plugin.matter`), `v0.1.15` (hc-mcp, in the plugin registry as
`plugin.mcp`, single-instance).

---

## v0.3.1, App v0.1.102 and hc-mcp v0.1.14, 2026-12-10

Fixes for what the first start of v0.3.0 turned up.

- **Restart works for a plugin on a plugin runtime.** The Assistant (and any
  plugin placed on a runtime) has a Restart button on its page now; homeCore
  asks the runtime, which stops it and starts it again. There is still no
  Stop: a runtime runs what is placed on it.
- **A busy homeCore no longer strands a plugin without house access.** On
  v0.3.0's first start, homeCore was moving every device to its new id and
  answered plugins slowly. It gave up handing the Assistant its access key
  after 40 seconds and withdrew it, so every question about the house failed
  with "invalid API key" until the Assistant restarted. homeCore now keeps
  trying for about 8 minutes.
- **The Assistant no longer blames your Claude key** when homeCore refuses its
  own key. It says which key it is, and that restarting the Assistant fixes it.
- **Thermostats read a quiet sensor from homeCore at start.** A YoLink sensor
  only sends changes, which the broker doesn't keep, so a thermostat starting
  up said "no reading" until the sensor's next report, up to an hour later.
  It now reads the sensor's last reading from homeCore, with its real age, so
  a sensor that reported 20 minutes ago counts straight away and still goes
  stale on time. The thermostat asks for one more permission for this,
  `devices:read`, which homeCore grants by itself.

### Upgrade notes

Update core to v0.3.1 and the app to v0.1.102, then the Thermostat and the
Assistant from the Catalog. Update the plugin runtime's image too (runtime
host 0.2.9): the Restart button needs it, and a runtime still on 0.2.8 says
it can't. No settings change.

### Release matrix

**Tagged:** `v0.3.1` (core, with runtime host 0.2.9), `hc-thermostat-v0.1.29`,
`v0.1.102` (app; image `ghcr.io/homecore-io/hc-web-svelte`), `v0.1.14`
(hc-mcp, in the plugin registry as `plugin.mcp`).

---

## Matter v0.1.4 and Node.js SDK v0.4.13, 2026-12-10

Goes with core v0.3.0: Matter 0.1.4 needs it, and the Catalog says so.

- **Matter devices get v0.3.0's ids** (`matter.<uid>_<endpoint>`, from
  the device's own Matter unique id as before). Each device moves to its new
  id the first time 0.1.4 starts, keeping its name, room, history and
  automations.
- **Devices shared through the Matter bridge stay shared.** A device that
  v0.3.0 gave a new id (a Hue light, say) stays on the bridge, and stays
  the same device in Apple Home, Google Home or Alexa, with its room and
  automations there. This also covers renames made while the plugin was
  stopped.
- **Node.js SDK v0.4.13:** a plugin written as an ES module can import
  everything the SDK offers by name again. 0.4.12 offered such a plugin only
  `PluginBase`, so Matter would not have started on it.

### Upgrade notes

Update core to v0.3.0 first, then Matter from the Catalog. Nothing to do
in Apple Home, Google Home or Alexa.

### Release matrix

**Tagged:** `v0.1.4` (hc-matter, in the plugin registry as
`plugin.matter`, `min_core` 0.3.0), `v0.4.13` (Node.js plugin SDK).

---

## App v0.1.101 and hc-mcp v0.1.13, 2026-12-10

Goes with core v0.3.0: update the app together with core.

- **Pages and cards follow your devices to their new ids.** When a plugin
  moves its devices to v0.3.0's ids, the app rewrites the ids saved in your
  pages, favourites, room layouts and card settings (a scenes card's
  chosen scenes, for example). Your own pages are updated when you sign in;
  the shared house pages when someone who may edit them signs in. An open
  device page follows the device.
- **About this device.** A device's details have a folded "About this
  device" with its id (with a copy button), the plugin it belongs to, who
  published that plugin, and the hub or bridge it sits behind. Search finds
  a device by its id, old or new.
- **Who published a plugin** is on its page and in the Catalog. A package
  from another publisher than the installed plugin's is refused and the app
  says so, naming both; replacing the publisher is a separate, deliberate
  step that warns it keeps the plugin's settings, login and devices.
- **Uninstalling a plugin shows what it breaks first:** the devices it
  deletes and the automations it turns off.
- **Automations that lost a device** raise an alert with "Choose another
  device" and "Delete"; the editor shows the device as removed rather than
  as an id, with the same fix. A `refused` alert says a plugin tried to use
  another plugin's device.
- **hc-mcp (the Assistant):** its guide to writing plugins builds device
  ids the v0.3.0 way.

### Upgrade notes

Update the app with core v0.3.0 (the app works with older cores too,
without the new screens' data). Update the Assistant from the Catalog.

### Release matrix

**Tagged:** `v0.1.101` (app; image `ghcr.io/homecore-io/hc-web-svelte`),
`v0.1.13` (hc-mcp, in the plugin registry as `plugin.mcp`).

---

## v0.3.0, 2026-12-10

A device's id now says which plugin it belongs to, and every plugin can
reach only its own devices. That closes the gaps in how plugins were kept
apart, and fixes the external Mosquitto problem from v0.2.1. Each device
moves to its new id by itself, with its automations, history and scenes,
the first time its updated plugin starts.

- **Device ids carry their plugin.** `lutron_72` becomes `lutron.72`,
  `yolink_d88b…` becomes `yolink.d88b…`. Ids are built from something that
  doesn't change, so a renamed speaker or camera is no longer a new device:
  - Hue: the bridge and the light's own id (shorter than before).
  - Sonos: the speaker's id, not its room name.
  - Reolink: the camera's serial number, not its name or address.
  - WLED: the controller's MAC address.
  - Roku: its serial number (never its address).
  - Lutron and Caséta scenes: the keypad button they're on, not their name.
  - Ecowitt: no prefix setting any more (`ecowitt.temp_1`).
- **Devices move by themselves.** When an updated plugin starts, it tells
  homeCore each device's old id. homeCore renames the device and everything
  that names it: automations, mode definitions, history, scenes, rotations,
  saved room lights and alert rules. Names and rooms you set stay.
- **A plugin can't touch another plugin's devices.** With broker logins (any
  `[[broker.clients]]`, as every LAN install has), the built-in broker now
  checks what each plugin publishes and subscribes to, and homeCore refuses
  a plugin registering another plugin's device. Either raises a `refused`
  alert naming both.
- **External Mosquitto: no more disconnects.** Each plugin gets fixed
  permissions for its own devices, so a device coming or going changes
  nothing in Mosquitto. homeCore leaves alone any Mosquitto login it didn't
  make, and keeps retrying if Mosquitto isn't ready when it starts.
- **Removing a device or plugin turns off what used it, visibly.** An
  automation that used a removed device is turned off with an `automation`
  alert, instead of failing when it runs; choose another device for it or
  delete it. A rule waiting on such a device stops rather than waiting
  forever.
- **A plugin package from another publisher is refused** rather than taking
  over the installed plugin's login and devices, unless you replace the
  publisher on purpose.
- **Thermostat** switches its heater or cooler through homeCore, so it no
  longer needs its own broker entry; its commands show in the log like any
  other.
- **API:** `GET /devices/renamed` (old id → new id), `GET /plugins/{id}/removal`
  (what an uninstall would break), `publisher` on `GET /plugins`, alert kinds
  `refused` and `automation`, event `device_renamed`.
- **For plugin developers:** build device ids with the SDK (Rust
  `device_id(local)`, Python `device_id()`, JS `deviceId()`, .NET
  `DeviceId()`); topics follow the id, in `homecore/devices/<plugin>/<id>/`.
  See [Developing plugins](plugins/developing-plugins.md#device-ids).

### Upgrade notes

1. **Back up first** (Settings → Data & backups). The move to new ids rewrites
   automations and history.
2. **Update core first, then the plugins.** The plugins need core v0.3.0;
   the Catalog won't offer them to an older core. Update the app to
   v0.1.101 with core.
3. **Update every plugin.** Each device moves the first time its plugin
   starts. Expect:
   - **Reolink** needs each camera's serial number: a camera that doesn't
     report one isn't added, and a `no_serial` alert says so. Its old
     go2rtc streams (`reolink_<name>`) are no longer used; remove them in
     go2rtc if you like.
   - **WLED** asks each controller for its MAC address, rewrites its
     settings and restarts once. A controller that's off waits until it
     answers.
   - **Roku**: a TV that hasn't said its serial number yet is added when
     it does.
   - **Ecowitt**'s "device ID prefix" setting is only used to find the old
     ids; it doesn't change anything else any more.
4. **Scripts and other tools that use device ids** need the new ids: the
   old ones stop working once a device has moved. `GET /api/v1/devices/renamed`
   lists every old id and its new one.
5. **External Mosquitto:** the first start removes the old permission
   roles, which disconnects each plugin once. Plugins built on SDKs older
   than this round (Rust 0.6.10, Python 0.5.12, JS 0.4.12, .NET 0.4.11)
   only work with the built-in broker.
6. **glue.toml:** an entry with `override_from_config` that names a device
   by its old id needs the new id written in.
7. Matter isn't updated in this round; it keeps working with its current
   ids.

### Release matrix

**Tagged:** `v0.3.0` (core, with runtime host 0.2.8 and Rust SDK 0.6.10),
`hc-caseta-v0.1.23`, `hc-ecowitt-v0.1.33`, `hc-hue-v0.2.15`,
`hc-isy-v0.1.21`, `hc-lutron-v0.1.32`, `hc-mysa-v0.1.7`,
`hc-nuheat-v0.1.8`, `hc-reolink-v0.1.12`, `hc-roku-v0.1.21`,
`hc-sonos-v0.1.27`, `hc-thermostat-v0.1.28`, `hc-weather-v0.1.9`,
`hc-wled-v0.1.32`, `hc-yolink-v0.1.27`, `hc-zwave-v0.1.28`, every plugin
needing core 0.3.0; Python SDK `v0.5.12`, JS SDK `v0.4.12`, .NET SDK
`v0.4.11`. Images `hc-runtime-python:0.3.0` and `hc-runtime-node:0.3.0`.
hc-matter is unchanged.

---

## v0.2.1, 2026-12-09

Fixes found by a review of the v0.2.0 speed work. Nothing changes in how
you use homeCore.

- **Device state survives a failed save.** Device readings are saved once
  a second. If one save failed (a full disk, a disk error), those devices'
  newest readings were never saved later, and a restart brought back
  older ones. They are now saved at the next try. A reading arriving at
  the same moment a device was renamed could also be left unsaved; that
  is fixed too.
- **Readings are saved however homeCore stops.** If homeCore's API stopped
  with an error, homeCore exited without saving the last second of
  readings and up to a minute of "last heard" times. It now saves them
  first.
- **A refused subscription stays on the plugin's page.** v0.2.0 added the
  `subscription_refused` notice. A plugin that replaces its whole list of
  notices (the Thermostat does) hid it until the plugin next reconnected,
  and a reconnect could name the wrong topic. Both are fixed in every
  SDK, so plugins built on them show it correctly.
- **Plugin keys:** homeCore no longer keeps a growing record of every plugin
  key it has checked; the record is capped, so memory stays bounded however
  often plugins restart.
- **For plugin developers (Rust SDK):** a service that runs its own MQTT
  session should subscribe to its own topics with `session.subscribe`, so
  the broker's answers are matched to the right topics. A service that
  homeCore started now stops when homeCore stops, as plugins do.

### Known issue: external Mosquitto

With an external Mosquitto (not the default embedded broker), each new
device a plugin registers makes Mosquitto briefly disconnect every other
plugin. They reconnect within seconds, but messages in flight at that
moment can be lost. This mostly shows when a plugin with many devices is
first installed, and once for every plugin when homeCore starts. A fix is
being worked out. The embedded broker is not affected.

### Upgrade notes

Update core and the plugins from the Catalog. Nothing to change in your
settings. Plugin developers: update to Rust SDK 0.6.9, Python SDK 0.5.11,
JS SDK 0.4.11 or .NET SDK 0.4.10. Nothing else in their APIs changes.

### Release matrix

**Tagged:** `v0.2.1` (core, with runtime host 0.2.8 and Rust SDK 0.6.9),
`hc-caseta-v0.1.22`, `hc-ecowitt-v0.1.32`, `hc-hue-v0.2.14`,
`hc-isy-v0.1.20`, `hc-lutron-v0.1.31`, `hc-mysa-v0.1.6`,
`hc-nuheat-v0.1.7`, `hc-reolink-v0.1.11`, `hc-roku-v0.1.20`,
`hc-sonos-v0.1.26`, `hc-thermostat-v0.1.27`, `hc-weather-v0.1.8`,
`hc-wled-v0.1.31`, `hc-yolink-v0.1.26`, `hc-zwave-v0.1.27`; Python SDK
`v0.5.11`, JS SDK `v0.4.11`, .NET SDK `v0.4.10`. Images
`hc-runtime-python:0.2.1` and `hc-runtime-node:0.2.1`. The app and hc-mcp
are unchanged.

---

## hc-mcp v0.1.12 and Python SDK v0.5.10, 2026-12-09

- **Python SDK:** a plugin that follows another plugin's devices
  (`subscribe_state`) now keeps hearing them after a reconnect, wherever it
  asked. Before, only a call made from `on_connect` was asked for again
  after the connection dropped. A call made before `run()` now takes effect
  when it connects.
- **hc-mcp (the Assistant)** moves from Python SDK 0.5.6 to 0.5.10. Its
  connection to homeCore is sturdier: it retries more slowly when its login
  is refused, and its plugin page says so, or says when another client
  took its place on the broker. An action that fails still sends an answer. It shows a `subscription_refused`
  notice if the broker refuses one of its subscriptions, and its messages
  are no longer held back in batches.

### Upgrade notes

Update the Assistant from the Catalog. Nothing to change in its settings.
Plugin developers using the Python SDK no longer need to call
`subscribe_state` from `on_connect`; calls made there still work.

### Release matrix

**Tagged:** `v0.1.12` (hc-mcp), in the plugin registry as `plugin.mcp`;
Python SDK `v0.5.10`. Core, the app and the other plugins and SDKs are
unchanged.

---

## v0.2.0, 2026-12-09

Core moves to a 0.2 version line with this release. It is mostly about
speed: automations, the API, and how messages travel between devices,
plugins and homeCore.

- **Automations react in under a millisecond, however many there are.**
  homeCore used to look at every automation for every device report, and
  copy every device's state each time one ran. Now it looks only at the
  automations that name the device that changed. With 5,000 automations a
  device report took about 5 seconds to reach the command its automation
  sends, and under load most runs were lost; now it takes under 1 ms with
  any number.
- **Messages no longer wait in 40 ms batches.** When messages came faster
  than about 20 a second (a scene, a busy sensor, several plugins at once),
  the embedded broker held them in batches up to 40 ms apart. It now sends
  each at once: from a report to its automation's command took 22–30 ms at
  100 reports a second, and now about 0.9 ms. Plugins and homeCore's own
  connection do the same.
- **Time-of-day, sunrise/sunset and cron automations run on the minute.**
  They could run up to a second late.
- **API keys are fast.** Every request with an API key (plugins, scripts,
  hc-mcp) spent about 45 ms checking the key. The check is now remembered:
  `GET /devices` with a key went from 59 ms to 7 ms, and most other
  requests from 33–50 ms to under 10 ms. Revoking or rotating a key still
  takes effect at once.
- **Bursts of device reports are no longer lost.** homeCore saved each
  report to disk on its own, and when the disk was slow it fell behind and
  dropped reports, even at a steady 250 a second. Device state is now kept
  in memory and saved once a second. A burst of 20,000 reports is now
  taken in whole (before, most of it was dropped), and homeCore uses about
  half the CPU for the same work.
- **The app loads devices faster.** Loading every device with its schema
  went from 59 ms to 18 ms, and the live event stream's first snapshot
  from 73 ms to 39 ms.
- **Glue groups and thresholds follow their members again.** A group or
  threshold device never recalculated when its members changed.
- **External Mosquitto is now the recommended broker, and homeCore manages
  it.** With `[broker] external_url`, homeCore now adds every installed
  plugin, runtime and device login to Mosquitto itself, and removes them
  when they go. Each plugin may use only its own topics and may not report
  or receive commands for another plugin's devices. You no longer add a
  `[[broker.clients]]` entry per plugin. See
  [MQTT Broker](./administration/broker#external-mosquitto-deployment).
- **A plugin says when the broker refuses one of its subscriptions.** It
  then never hears what it asked for (commands, for example). The plugin
  page shows a `subscription_refused` notice naming the topics, in plugins
  built with any of the four SDKs.
- **Hue cleans up removed lights even when one bridge is unreachable.**
  With several bridges, one that didn't answer stopped removed lights on
  every bridge from ever being cleaned up. Now only that bridge's devices
  wait.
- For plugin developers: the Rust SDK can run homeCore's protocol on an
  MQTT session your service drives itself (`Session`, `start_mqtt`); see
  its README.

### Upgrade notes

- Device state changes are saved once a second. If homeCore crashes, up
  to the last second of readings can be lost; plugins send them again. New
  devices and renames are still saved at once.
- **External Mosquitto:** regenerate the Mosquitto files with
  `hc-cli broker generate-mosquitto-config` and redeploy. They now load
  Mosquitto's dynamic-security plugin, give `internal.core` every topic and
  `$CONTROL/dynamic-security/#`, and set `set_tcp_nodelay true`. Keep
  Mosquitto's data volume: it holds the logins homeCore makes. Per-plugin
  `[[broker.clients]]` entries can be removed. Runtime keys and device
  logins made before this release aren't in Mosquitto (homeCore keeps only
  a hash of them): homeCore names them in a warning at start; give each a
  new key or password once. A native install needs the dynamic-security
  plugin's path changed; see
  [Systemd Deployment](./administration/systemd-deployment).
- If you run your own `mosquitto.conf`, add `set_tcp_nodelay true`:
  without it, automations wait about 25 ms instead of under 1 ms.
- `hc-cli broker generate-mosquitto-config` now refuses topic patterns
  with `+` or `#` inside a level, such as `homecore/devices/zigbee_+/state`.
  Mosquitto reads those literally and they matched nothing; use whole
  levels (`homecore/devices/+/state`). The generated `passwd.setup.sh`
  and the example compose file now use `sh`; with `bash` they failed in
  the Mosquitto image.
- JS SDK: topics given to `subscribeState` are subscribed again on every
  connect, and a call made before `run()` now takes effect when it
  connects.

### Release matrix

**Tagged:** `v0.2.0` (core, with runtime host 0.2.7 and Rust SDK 0.6.8),
`hc-caseta-v0.1.21`, `hc-ecowitt-v0.1.31`, `hc-hue-v0.2.13`,
`hc-isy-v0.1.19`, `hc-lutron-v0.1.30`, `hc-mysa-v0.1.5`,
`hc-nuheat-v0.1.6`, `hc-reolink-v0.1.10`, `hc-roku-v0.1.19`,
`hc-sonos-v0.1.25`, `hc-thermostat-v0.1.26`, `hc-weather-v0.1.7`,
`hc-wled-v0.1.30`, `hc-yolink-v0.1.25`, `hc-zwave-v0.1.26`; Python SDK
`v0.5.9`, JS SDK `v0.4.10`, .NET SDK `v0.4.9`. Images
`hc-runtime-python:0.2.0` and `hc-runtime-node:0.2.0`. The app (`v0.1.100`)
and hc-mcp are unchanged.

---

## App v0.1.100, 2026-12-07

- **A refused sign-in is dropped, not retried.** When homeCore refused a
  browser's saved sign-in (for example after it expired or was signed out
  elsewhere), the app kept sending it about every 30 seconds, filling the
  audit log with `auth.refresh.reuse`. The app now clears it the first
  time it is refused, and the browser signs in again as usual.

### Upgrade notes

Nothing to change. A browser left open on an old sign-in is asked to sign
in again once.

### Release matrix

**Tagged:** `v0.1.100` (hc-web-svelte).

---

## v0.1.137, 2026-12-07

- **Far less disk writing.** homeCore was writing gigabytes a day, most of
  it from devices re-sending unchanged state (Hue scenes do this every
  minute or so) and plugins repeating that a device is online. Each of
  those saved the whole device again. homeCore now keeps "last heard" in
  memory for such reports and saves them together once a minute and at
  shutdown. Real changes, and a device going offline or coming back, are
  still saved at once. In testing this cut writes by between 1.7 and 3
  times, more the more repetitive the devices.
- **History is written more efficiently.** `history.db` now uses SQLite's
  write-ahead log, which writes about a third as much per save. A power
  cut can lose the last few readings but not damage the file.
- **History shrinks after old readings are deleted.** When `history.db`
  is mostly empty space, homeCore compacts it at startup. Since v0.1.134
  deletes history older than the retention period, a file that grew large
  before then now shrinks to the size of what is kept.
- **Smaller, lighter backups.** Backups contain a compacted copy of
  history, including readings not yet merged into the main file, rather
  than the raw file. Restoring a backup removes leftover write-ahead files
  from the database it replaces.

### Upgrade notes

The first start after updating may compact `history.db`, which can take a
minute or two for a file of several gigabytes. It needs free disk about
the size of the history being kept (roughly 5 MB a day at a typical
house); if there isn't enough, homeCore starts normally and tries again at
the next start. "Last heard" times can be up to a minute behind after a
crash.

### Release matrix

**Tagged:** `v0.1.137` (core). Plugins, the plugin SDKs, the runtime host
and hc-mcp are unchanged. Images `hc-runtime-python:0.1.137` and
`hc-runtime-node:0.1.137`. Ships with app `v0.1.100`.

---

## v0.1.136, 2026-12-07

- **A rule you create no longer runs twice.** Since v0.1.134, a rule created,
  imported or cloned in the app could be held twice by homeCore when the
  disk was busy, and then ran twice on every trigger until homeCore
  restarted. For something that toggles, such as a garage door opener
  pulsed through a Lutron output, the second run undoes the first. A rule
  is now held once however the save and the file watcher fall out.

### Upgrade notes

Restarting clears any rule held twice, and this update restarts homeCore.
Nothing to change.

### Release matrix

**Tagged:** `v0.1.136` (core). Plugins, the plugin SDKs, the runtime host,
the app and hc-mcp are unchanged. Images `hc-runtime-python:0.1.136` and
`hc-runtime-node:0.1.136`.

---

## App v0.1.99, 2026-12-07

- **Charts say when history has been deleted.** A chart reaching further
  back than homeCore keeps history now says "homeCore keeps 30 days of
  history; older readings are deleted", instead of just being empty there.
- **A device's History stops at what's kept.** "Earlier" is no longer
  offered once nothing earlier is left.
- **Settings › System › Storage** says how much history is kept and opens
  the setting. Change it in Settings › Configuration › Storage, under
  "History retention" (0 keeps everything); search finds it under history
  or retention.

### Upgrade notes

Needs core v0.1.135 to know how much history is kept. With an older core
nothing changes.

### Release matrix

**Tagged:** `v0.1.99` (hc-web-svelte).

---

## v0.1.135, 2026-12-07

- `GET /api/v1/system/status` now includes `history_retention_days`: how
  many days of device history are kept, `0` for all of it. Anyone signed
  in can read it, so the app can say why an older chart is empty.

### Upgrade notes

None. Nothing else changed since v0.1.134.

### Release matrix

**Tagged:** `v0.1.135` (core). Plugins, the plugin SDKs, the runtime host
and hc-mcp are unchanged at the versions released with v0.1.134. Images
`hc-runtime-python:0.1.135` and `hc-runtime-node:0.1.135`.

---

## App v0.1.98, 2026-12-07

- **Settings › Configuration** no longer shows passwords and tokens when you
  edit `homecore.toml` itself: they read `__redacted__`. Leave one as it is
  to keep it. The warning before editing the file says so.

### Upgrade notes

Needs core v0.1.134, which hides them. With an older core the file still
shows them, and the warning reads as if they were hidden.

### Release matrix

**Tagged:** `v0.1.98` (hc-web-svelte).

---

## v0.1.134, 2026-12-07

A bug-hunting round across core, its plugins and the plugin SDKs: about
seventy fixes, most of them to things that went wrong quietly. Plus a limit
on how much device history is kept, and secrets hidden in more places.

- **Device history is kept for 30 days** by default, instead of forever.
  Set `history_retention_days` under `[storage]` (Settings › Configuration)
  to change it; `0` keeps everything. Older readings are deleted at startup
  and then hourly, in batches, so a big first clean-up doesn't hold
  homeCore up. Rule history and the audit log aren't affected.
- **Secrets stay hidden.** `GET /api/v1/system/config`, and so Settings ›
  Configuration, shows `jwt_secret`, broker passwords and notification
  tokens as `__redacted__`; saving with the placeholder keeps the stored
  value. Secrets are now masked in syslog, the log files and the console
  too, including on spans, not only in the live log.
- **Warnings are kept on disk whatever the log level.** With the level at
  `error`, warnings used to stop reaching `logs/warn.jsonl`.
- **Plugins:**
  - Starting a plugin that was already running launched a second copy, and
    the two pushed each other off homeCore. It no longer does.
  - homeCore waits for its plugins to stop before it exits.
  - Uninstalling a plugin that was down clears its "down" alert.
  - A plugin whose command handler crashes now answers with an error
    instead of leaving the app waiting.
- **homeCore kept listening after a broker hiccup.** If the broker went
  away while homeCore had a lot to send, homeCore could come back
  connected but deaf to every device. Fixed.
- **Rules:**
  - Time triggers no longer run twice after a restart.
  - "Every N minutes" triggers no longer sometimes skip a beat.
  - "For N seconds" triggers fire once, only after the state has held for
    the whole time.
  - Switching a rule off, or deleting it, stops its runs in progress, such
    as a "turn off in 10 minutes".
  - A rule renamed in the app no longer vanishes until a restart, and a
    fixed or deleted broken rule file drops its `[BROKEN]` entry.
  - Rule files are written in one step, so homeCore never reads half of one.
  - A run that crashes is recorded as an error and lets the rule run again.
  - New rules start with their declared variables.
  - A missing scene is a warning on its step, not a silent "ok".
  - Timers keep their usual length after an extend and a restart.
  - Counters stop at their limit instead of crashing.
- **Devices and data:**
  - A sensor sending `nan` no longer deletes that reading.
  - Topic maps name a device the same way every time, instead of now and
    then splitting it in two.
  - History records each reading at the time it arrived.
  - One unreadable record no longer hides every device, rule, scene, room
    or user.
  - A newline in a name no longer loses a whole batch sent to InfluxDB.
- **Security:**
  - A display's PIN lockout can't be beaten by sending guesses all at once.
  - A refresh token used twice at the same moment is honoured only once.
    The second use signs that session out, as a reuse already did.
  - A display key can't see or end the sessions of the person who made it.
  - Changes from a whitelisted address are audited as `ip_whitelist`.
  - The Telegram bot token no longer appears in error messages.
  - An absurd API key expiry is refused instead of crashing the request.
- **Logs and notifications:**
  - A slow or vanished syslog server can no longer freeze homeCore's
    logging.
  - Startup clean-up no longer deletes the active log file.
  - A deleted log file no longer stops logging.
  - Weekly log files no longer split at New Year.
  - Pushover and Telegram give up after 30 seconds instead of stalling
    alerts.
- **Live updates** drop a client that stops reading, instead of keeping its
  connection forever.
- **Plugin fixes:**
  - **Lutron:** a stray byte from the processor silenced every event after
    it, and a short line could crash the plugin.
  - **WLED and ISY:** a controller that accepted the connection but never
    finished it hung that device forever.
  - **Z-Wave:** no longer reconnects in a tight loop.
  - **Thermostat:**
    - An old sensor reading redelivered after a reconnect no longer counts
      as fresh.
    - With `on_stale = "hold"`, `max_run_secs` now still turns the heat off.
- **Plugin runtimes** no longer miss a stop request (runtime host 0.2.6).

### Upgrade notes

- **Device history older than 30 days is deleted on the first start.** To
  keep it, set `history_retention_days = 0` under `[storage]` before
  upgrading. The first start also adds an index to the history database.
  That took about 4 seconds on a million readings.
- **`[broker] host`** must be an IPv4 address or `localhost`. Anything else
  now stops homeCore with an error, where it used to open the broker on
  every network address.
- **`current_weekday()`** in rule scripts returns the full name
  (`"Saturday"`), as the docs always said; it returned `"Sat"`.
- **The raw config editor** shows secrets as `__redacted__`. Leave one as
  it is to keep it. A `__redacted__` with no stored value behind it is
  refused rather than saved.
- **Plugin authors:**
  - Every SDK replies with an error when a handler fails:
    `the plugin failed while handling <action>: <reason>`. An action's
    existing `action failed: …` reply is unchanged.
  - State callbacks can tell a broker's retained copy from a live report:
    - Rust: `run_managed_with_state_retain`.
    - Python: a `retain` parameter on `on_state`.
    - Node.js: a third argument to `onState`.
    - .NET: `OnStateWithRetain`.

### Release matrix

**Tagged:** `v0.1.134` (core, with runtime host 0.2.6 and the Rust plugin
SDK 0.6.7), `hc-hue-v0.2.12`, `hc-caseta-v0.1.20`, `hc-ecowitt-v0.1.30`,
`hc-isy-v0.1.18`, `hc-lutron-v0.1.29`, `hc-mysa-v0.1.4`,
`hc-nuheat-v0.1.5`, `hc-reolink-v0.1.9`, `hc-roku-v0.1.18`,
`hc-sonos-v0.1.24`, `hc-thermostat-v0.1.25`, `hc-weather-v0.1.6`,
`hc-wled-v0.1.29`, `hc-yolink-v0.1.24`, `hc-zwave-v0.1.25`. Images
`hc-runtime-python:0.1.134` and `hc-runtime-node:0.1.134`. Plugin SDKs:
Python `v0.5.8`, Node.js `v0.4.9`, .NET `v0.4.8`. hc-mcp is unchanged at
`v0.1.11`.

---

## App v0.1.97, 2026-12-06

- **Settings › System › Diagnostics** shows what's wrong in one place: a
  plain-language summary first, then plugins that aren't well, connections
  the broker keeps pushing off, commands that didn't work, rule steps with
  trouble, devices gone quiet, restarts homeCore made, and recent warnings.
  From there you can **refuse a stray connection** at the broker for a
  while. See [When something's wrong](./administration/troubleshooting.md).
- **A plugin's page shows its connection**: which copy is running (process
  id), how often it reconnected or was pushed off, commands it couldn't
  take, what homeCore did about it, and the plugin's own diagnostics.
- **Rule history shows whether each command worked**: confirmed, no
  response, or failed with the plugin's reason. A step waits a few seconds
  as "pending" while homeCore listens for the answer.
- When you command a device whose plugin isn't well, the app says so.
- The **Events** page says when a command got no response or failed, and
  the **Audit** page says who refused or let back a connection at the broker.

### Upgrade notes

Needs core v0.1.133 for Diagnostics, connections and command results. With
an older core the Diagnostics entry is hidden and the rest shows nothing new.

### Release matrix

**Tagged:** `v0.1.97` (hc-web-svelte).

---

## hc-mcp v0.1.11, 2026-12-06

- Ask the Assistant **"what's wrong?"**: its new `whats_wrong` tool reads
  homeCore's Diagnostics and answers from it.
- It can list who is connected to the broker (`broker_connections`) and,
  when you allow broker changes (`HC_MCP_ALLOW_WRITE` with `broker`),
  refuse a stray connection for a while (`broker_deny`).
- Log tools can search (`q`) and read the warnings kept on disk across a
  restart (`persisted`); `log_summary` counts what has been logged by kind
  and by plugin.
- Rule run answers say which steps' commands got no response or failed, and
  which are still waiting.

### Upgrade notes

Update the Assistant from the Catalog. The new tools need core v0.1.133;
with an older core they fall back to what it has.

### Release matrix

**Tagged:** `v0.1.11` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## v0.1.133, 2026-12-06

This round is about finding out, quickly and without a shell on the box,
why something in the house isn't working, and fixing the Hue problem that
started it: a second connection inside the Hue plugin that kept pushing the
first off homeCore, so Hue lights ignored commands while rules said "ok".

- **The Hue double connection is fixed** (hc-hue 0.2.11). A failed bridge
  refresh no longer starts a second connection; every plugin SDK now
  refuses to connect twice under one plugin id in one process.
- **homeCore checks that commands work.** After a command to a plugin's
  device, homeCore waits up to 5 seconds for the device to report what the
  command changed, or for the plugin to say it acted (or couldn't, and
  why). A command that gets neither is reported as having no response.
  Commands that change nothing homeCore can see, such as turning on a light
  that's already on, aren't waited on. Rule history, the Events page and
  plugin health all use this; a plugin whose commands keep going unanswered
  becomes degraded, then failing, with an alert.
- **Diagnostics** (`GET /api/v1/diagnostics`): one view of everything
  wrong, starting with plain sentences. The app and the Assistant use it.
- **Who's connected to the broker** (`GET /api/v1/broker/connections`):
  every connection with its address, and recent ones that closed and why,
  so a stray copy of a plugin can be found from anywhere.
- **The broker deny list** (`/api/v1/broker/deny`): refuse a client id
  and/or address for a while. It's kept on disk, so it outlasts a restart.
  It works when the broker asks for logins; it never refuses homeCore
  itself, nor an address-only entry for homeCore's own machine.
- **More plugin health problems**: two copies of a plugin running at once
  (naming both process ids), a plugin whose devices have gone silent though
  commanded, and commands not working. One cause raises one alert, however
  its signs come and go. A plugin you stopped is never restarted for you.
- **Logs**: search with `q=`, a summary by kind and plugin
  (`/logs/summary`), and warnings and errors kept on disk in
  `logs/warn.jsonl`, readable after a restart with `persisted=true`. Secrets
  are masked in every log line before anyone can read it. Python plugins'
  warnings now count as warnings.
- **Rule runs are saved as soon as they finish**, and updated when their
  commands settle, so a restart can't lose one.
- **Plugins report more about themselves**: which copy is running, how
  often they reconnected or were pushed off, commands they had to drop
  (now answered "busy" rather than silence), and a wrong broker password as
  "login refused" instead of retrying quietly forever.
- **Plugin runtimes withdraw a "keeps exiting" warning** once the plugin
  has recovered (runtime host 0.2.5). Before, it could stay up for days.
- New docs page: [When something's wrong](./administration/troubleshooting.md).

### Upgrade notes

- Update the plugins from the Catalog to get their new reports; they work
  with an older core, and an older plugin works with this core (it just
  reports less).
- Plugin alerts about a connection problem now share one id per plugin,
  `plugin_health:<plugin>:connection`. An automation that matched the old
  `…:knocked_off` or `…:duplicate_instance` ids needs updating.
- Plugin authors: the .NET SDK now targets .NET 10 (it was .NET 8). Each SDK
  has a `cmd/result` helper to say how a command went; see
  [Developing plugins](./plugins/developing-plugins.md).

### Release matrix

**Tagged:** `v0.1.133` (core, with runtime host 0.2.5 and the Rust plugin
SDK 0.6.6), `hc-hue-v0.2.11`, `hc-caseta-v0.1.19`, `hc-ecowitt-v0.1.29`,
`hc-isy-v0.1.17`, `hc-lutron-v0.1.28`, `hc-mysa-v0.1.3`,
`hc-nuheat-v0.1.4`, `hc-reolink-v0.1.8`, `hc-roku-v0.1.17`,
`hc-sonos-v0.1.23`, `hc-thermostat-v0.1.24`, `hc-weather-v0.1.5`,
`hc-wled-v0.1.28`, `hc-yolink-v0.1.23`, `hc-zwave-v0.1.24`. Images
`hc-runtime-python:0.1.133` and `hc-runtime-node:0.1.133`. Plugin SDKs:
Python `v0.5.7`, Node.js `v0.4.8`, .NET `v0.4.7`.

---

## App v0.1.96, 2026-12-05

- **Plugins show their health.** Each plugin's page, the plugin list and
  the System tile now show what homeCore found wrong with a plugin, such as
  "keeps being knocked off homeCore", above the plugin's own messages.
  Before, a plugin could be failing while it still showed as running.
- **Rule history says when a command may not arrive.** A step that sent a
  command to a device whose plugin can't act on it now reads "sent, but …
  can't act on it", and the run reads "Ran, but a command may not arrive".
  Before, those runs showed as plain successes.

### Upgrade notes

Needs core v0.1.132 for plugin health. With an older core, nothing changes.

### Release matrix

**Tagged:** `v0.1.96` (hc-web-svelte).

---

## hc-mcp v0.1.10, 2026-12-05

- When devices ignore commands, the Assistant now reads each plugin's
  **health** rather than its running status, so it finds a plugin that runs
  but can't act.

### Upgrade notes

Update the Assistant from the Catalog. Needs core v0.1.132.

### Release matrix

**Tagged:** `v0.1.10` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## v0.1.132, 2026-12-05

- **homeCore notices when a plugin can't do its job.** Each plugin now has
  a health: ok, degraded or failing. A plugin is failing when it has stopped,
  when it raises an error of its own (such as "Cannot reach the Hue bridge"),
  or when **something else keeps connecting under its name** and pushing it
  off homeCore. In that case most commands to its devices are lost while the
  plugin still looks connected. Before, nothing showed it: rules reported
  success while the lights stayed off. See
  [Plugin alerts](./plugins/plugin-alerts.md).
- **A failing plugin raises an alert** that says what to look for. It shows
  in the alert bell and goes to your notification channel, unless the
  plugin already raises its own alert for the same problem.
- **Rule history marks commands that may not arrive.** A step that sent a
  command to a device of a failing plugin is shown as a warning, with the
  reason.
- **A plugin homeCore runs that keeps being pushed off is restarted**, at
  most once an hour. If the other connection was the plugin's own, that ends
  it. If not, the alert stays up.
- `health` is on the plugin endpoints of the API, for scripts and the
  Assistant.
- **hc-hue 0.2.10:** the "Cannot reach the Hue bridge" message now gives
  the bridge's full answer, including its HTTP status, instead of only "the
  Hue bridge refused the request".

### Upgrade notes

None. Plugins need no update for health; the Hue update only improves its
message.

### Release matrix

**Tagged:** `v0.1.132` (core), `hc-hue-v0.2.10`. Images
`hc-runtime-python:0.1.132` and `hc-runtime-node:0.1.132`.

---

## hc-wled v0.1.27, 2026-11-29

- **Fixed: after a controller restarted, homeCore kept showing its old
  state.** A controller that restarts or loses power never closes its live
  connection, so the plugin waited on a dead one and heard nothing more. A
  controller that came back lit with its power-on preset still showed Off.
  The plugin now checks the connection every 30 seconds and reconnects
  after 75 seconds of silence. When it sees that a controller restarted, it
  reads its state again at once.

### Upgrade notes

Update WLED from the Catalog.

### Release matrix

**Tagged:** `hc-wled-v0.1.27`.

---

## hc-mcp v0.1.9, 2026-11-29

- **Fixed: the second message in a chat failed** with "Invalid `signature`
  in `thinking` block". The Assistant's instructions to Claude included the
  time, so they changed with every message, and Claude's earlier reasoning
  is only accepted under the same instructions. The time now goes with each
  message, and the instructions stay the same for the whole chat. If an
  admin changes the Assistant's settings mid-chat, the earlier reasoning is
  left out rather than refused. Chats that already hit the error work again.
- **A reply that looked things up but said nothing** is now asked for its
  answer once, and says so if there still isn't one. Before, only the step
  chips showed.
- Instructions that stay the same also mean more of each request is cached,
  so a long chat costs less.

### Upgrade notes

Update the Assistant from the Catalog.

### Release matrix

**Tagged:** `v0.1.9` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## App v0.1.95, 2026-11-29

- **Plugin updates show where you look for them.** Each plugin on a plugin
  runtime's card now shows **Update to …** when the registry has a newer
  version, and the tag opens the plugin's page to update it. Before, only the
  plugin's own page said so.
- **The Plugins list notices new versions while it's open.** It checked the
  registry once, when it opened, so a version released while it was open
  never showed. It checks again every five minutes and when you come back to
  the tab.

### Upgrade notes

None.

### Release matrix

**Tagged:** `v0.1.95` (hc-web-svelte).

---

## App v0.1.94, 2026-11-28

- **What's new opens these release notes**, rather than a GitHub release
  page, from the update notice and the System page.
- In Settings › System, the whitelist is now labelled **Addresses signed in
  as Admin**, and its help says it takes single addresses only. A range was
  always skipped; the old label said it took one.

### Upgrade notes

None.

### Release matrix

**Tagged:** `v0.1.94` (hc-web-svelte).

---

## v0.1.131, 2026-11-28

- **Fixed: a "device changed" trigger with several devices and a minimum
  time checked the wrong device.** Its "for at least" check always looked at
  the first device listed. A rule such as "either door open for 5 minutes"
  never fired for the second door, and could fire for it while the first
  door was the one open. It now checks the device that changed. See
  [Triggers](./rules/triggers.md).
- **The audit log records more:** rotations being created, changed, deleted
  and skipped, and every change in Settings › Devices over MQTT, including
  device logins and password resets (never the password itself). Playing a
  rotation is a use, like running a scene, and isn't recorded. See
  [Audit log](./administration/audit-log.md).
- The whitelist setting's label and help, as in App v0.1.94.

### Upgrade notes

None. A rule with one device in its trigger behaves as before.

### Release matrix

**Tagged:** `v0.1.131` (core), `hc-isy-v0.1.16`. Images
`hc-runtime-python:0.1.131` and `hc-runtime-node:0.1.131`.

---

## hc-isy v0.1.16, 2026-11-28

- The username defaults to `admin` when the config file leaves it out,
  matching the settings form and the example config.

### Upgrade notes

None.

### Release matrix

**Tagged:** `hc-isy-v0.1.16`.

---

## hc-mcp v0.1.8, 2026-11-28

- **How to set it up**, on the Assistant page, opens the
  [hc-mcp docs](./tools/hc-mcp.md#the-mcp-server) instead of the GitHub
  README.
- The Assistant's built-in guides are up to date with the docs.

### Upgrade notes

Update the Assistant from the Catalog.

### Release matrix

**Tagged:** `v0.1.8` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## hc-mcp v0.1.7, 2026-11-28

- **Fixed: on a large house the Assistant couldn't find many devices.**
  Its device list was cut partway through: with 203 devices it saw 96. A
  question about a device past the cut, such as a camera, led it to search
  until the chat failed. Now:
  - `list_devices` narrows by words in a name, id, room or type, by room,
    or by device type;
  - a list too long to show whole names every device, without its
    attributes, and says how to narrow it;
  - any other long answer is cut at a whole entry and says how many it
    left out.
- **Long questions cost less.** Each request to Claude is cached, so a
  look-up over several steps no longer re-sends, and re-bills, the whole
  chat each time. That also makes the API key's per-minute limit much less
  likely to stop a chat.
- **A chat that stops says why in homeCore's log**: a failed call to
  Claude, a tool that failed, or the step limit. Before, it was only shown
  in the chat.

### Upgrade notes

Update the Assistant from the Catalog. It includes v0.1.6's security fix.

### Release matrix

**Tagged:** `v0.1.7` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## App v0.1.93, 2026-11-28

- **Rotations: presets and playlists that change on their own.** In
  Settings › Rotations, pick a device, tick the WLED presets, playlists or
  effects, or the Sonos playlists or favorites, to choose among, and say in
  what order (in turn, shuffled, random) and how often it moves on (each
  time, every N hours, days or weeks, or on a schedule). A rule plays it with
  the new step **Play from a rotation**. See [Rotations](./rules/rotations.md).
- **A choice can be limited to some times, days or modes**: a calmer
  playlist only at night, a preset only at weekends. Outside its limits it
  is passed over, and the period's own choice comes back when it is allowed
  again.
- **Scenes for music and lights together.** A speaker joins a scene as a
  step that plays a favorite or playlist, rather than as its volume and
  mute. Saving or trying a scene with a step left unfinished says which step.
- **In a step's command list, what a device plays comes first.** A
  speaker's favorites and playlists are a list to pick from, not a box to
  type a name into.
- A device's page links to its rotations, or offers to make one.
- **Fixed** (none of these were released):
  - the rotation editor asks before you leave with unsaved changes, and
    **Play now** says it plays what's saved;
  - a deleted mode a choice was limited to can be unticked; before, the
    rotation couldn't be saved;
  - a Sonos still starting up no longer shows every choice as gone;
  - a favorite listed twice under one title no longer breaks the page;
  - rotations stay current after the live connection drops and comes back.

### Upgrade notes

Rotations need homeCore v0.1.130.

### Release matrix

**Tagged:** `v0.1.93` (hc-web-svelte).

---

## v0.1.130, 2026-11-28

- **Rotations.** A shared list of commands for one device, such as WLED
  presets or Sonos playlists and favorites, that a rule plays one at a time.
  homeCore picks what plays: in turn, shuffled or at random, moving on each
  time, every N hours, days or weeks, or on a cron schedule. New rule steps
  `PlayFromRotation` (on its own device, or another of the same plugin) and
  `AdvanceRotation` (skip). New API `/api/v1/rotations`, and events
  `rotation_changed`, `rotation_removed` and `rotation_advanced`, which need
  `automations:read`. See [Rotations](./rules/rotations.md).
  - A choice can be limited to modes, a time range or days. Within a period,
    another choice stands in while it isn't allowed.
  - A choice the device no longer lists (a deleted playlist, a removed
    preset) is skipped and flagged, and plays again if the device lists it
    again.
  - A play whose command can't be sent leaves the rotation where it was.
  - Saving refuses a choice its device has no command for.
- **Repointing a replaced device** (`POST /automations/repoint`) moves its
  rotations too, and the answer lists them in `rotations`.
- `GET /automations?device_id=` now also lists rules that play a rotation on
  that device.

### Upgrade notes

None. Existing rules and devices are unchanged.

### Release matrix

**Tagged:** `v0.1.130` (core). Images `hc-runtime-python:0.1.130` and
`hc-runtime-node:0.1.130`.

---

## hc-mcp v0.1.6, 2026-11-28

- **Fixed: an id could reach a device the security check never saw.** Ids
  were put into request paths as given, so an id such as
  `light.lamp/../lock.front` reached the lock while the check, which compares
  ids, saw no lock. Ids now travel as one escaped path segment, and `.` and
  `..` are refused. This affected the Assistant and MCP clients alike.
- **Rotations:** `list_rotations` (with what plays now and next, and any
  choice that's missing), `play_rotation` and `skip_rotation`. Playing a
  rotation for a lock or door needs `security`, as any change to one does.

### Upgrade notes

Update even if you don't use rotations: the fix covers every tool that names
a device, scene, automation or plugin. Rotations need homeCore v0.1.130.

### Release matrix

**Tagged:** `v0.1.6` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## hc-tui v0.1.10, 2026-11-28

- **A Rotations screen**, under Settings: each rotation, with what plays now
  and next and any choice that's missing. Play or skip from there.

### Upgrade notes

Rotations need homeCore v0.1.130.

### Release matrix

**Tagged:** `hc-tui v0.1.10`.

---

## v0.1.129, 2026-11-27

- **Fixed: after a restart, core heard at most 100 of the broker's retained
  messages.** The rest (device states, availability, plugin manifests) were
  dropped, so a larger house came back with stale devices and plugins with no
  actions and no REST access until they published again. Core now hears
  them all.
- **Automations:**
  - rule text with a character such as `°` or `—` could stop every rule until
    homeCore restarted;
  - a time of day fired twice when clocks go back and never when they go
    forward; a sun time for another date used today's UTC offset;
  - a wait for one attribute resumed on any report from the device; delays
    sharing a cancel key were not all cancelled; a restarted or exited run
    left a fade or wait running; conditions kept reading an attribute a
    device stopped reporting; the catch-up of time rules at startup could be
    lost;
  - a °C device that once sent a stray °F hint was converted until restart;
    color temperatures and temperature offsets are no longer converted.
- **Security:**
  - anything on the broker could get a REST key by publishing a manifest for
    any plugin id; only plugins installed or configured in homeCore get one;
  - a runtime's page could be pointed at another homeCore; it now takes a new
    key only once the old homeCore refuses the old one;
  - plugin config redaction missed inline tables, multi-line strings and
    secret lists;
  - the log stream and plugin action streams let a whitelisted address in as
    admin even with a user's token, and the log stream stayed open after
    sign-out; one plugin's stream could be read through another's URL;
  - a key that may only read devices sees commands sent to them with codes,
    PINs and passwords masked;
  - runtime logins are verified once and then recognized, with at most two
    slow checks at once.
- **Plugins and settings:**
  - stopping or uninstalling a crash-looping plugin restarted it;
  - a plugin installed onto a second runtime stayed on the first too;
    removing a runtime could leave plugins placed on it;
  - setting the temperature unit, or saving an invalid value in
    Configuration, could start homeCore on default settings; two saves at
    once could lose one; a plugin config that isn't valid TOML is refused;
  - a plugin config save keeps a section it empties, with its comments;
  - the runtime host retries a failed broker login instead of exiting.
- The "Unknown device_type" warning no longer appears for a device whose
  plugin sends its own schema.

### Upgrade notes

A plugin that asks for REST access gets it only if homeCore knows it: listed
in `homecore.toml`, installed from the registry or placed on a runtime, or
given its own `[[broker.clients]]` login. A plugin you run yourself without
one of those no longer gets a key; give it a `[[broker.clients]]` entry.

### Release matrix

**Tagged:** `v0.1.129` (core). Images `hc-runtime-python:0.1.129` and
`hc-runtime-node:0.1.129`.

---

## App v0.1.92, 2026-11-27

- **An ecosystem's Devices, Logins and Profile tabs share one header**: the
  ecosystem's name, a link back to Devices over MQTT, and the tabs in the same
  place on each, at one width. The Profile tab was titled "… profile" and led
  back to the ecosystem.
- **Smaller refinements** in Settings › Devices over MQTT:
  - a device without a name of its own shows its id once;
  - the **Need a type** filter hides when no device needs one;
  - on a phone, a device that needs a type says so in the warning color;
  - the broker card's **Open it** link stays on one line.

### Upgrade notes

None.

### Release matrix

**Tagged:** `v0.1.92` (hc-web-svelte).

---

## App v0.1.91, 2026-11-27

- **Several devices' type can be set from a phone.** On an ecosystem's page,
  **Select several** turns the rows into checkboxes for **Set type**.
- **Settings › Devices over MQTT lists the profiles' warnings**, such as a
  topic two profiles both claim.
- **Fixed:**
  - a profile's file with unsaved changes was lost without a word on leaving
    the page; the app now asks first;
  - saving a new file under the name of one that already exists overwrote it;
  - clearing a profile's file in the editor made the editor disappear;
  - going from one ecosystem's page to another's kept showing the first one's
    devices, and a slow answer could overwrite a newer one;
  - a type sheet sent the device's name back even when it was not changed;
  - a drag that ended outside a sheet or dialog closed it;
  - a broker whose state homeCore could not tell was shown as closed;
  - being signed out showed a bare error rather than saying to sign in again.

### Upgrade notes

The warnings list needs homeCore v0.1.128.

### Release matrix

**Tagged:** `v0.1.91` (hc-web-svelte).

---

## v0.1.128, 2026-11-27

- **Fixed: every MQTT message reached core twice** since v0.1.126, so a
  command to a device that speaks MQTT was relayed twice. Core no longer
  subscribes to overlapping topics.
- **Devices over MQTT**, fixes from a bug hunt:
  - a message a profile maps to nothing, or an empty one, no longer clears a
    device's state; a profile's state now merges into what the device had
    unless the profile says `partial = false`;
  - a value a coercion can't read (an `ON`/`OFF` field that says something
    else) is skipped rather than failing the whole message;
  - a command without the attribute a topic sends is dropped rather than
    published empty; a command to some devices could stop core;
  - an ecosystem's online/offline topic now covers the devices it speaks for
    and never creates a device;
  - devices that belong to a plugin are left alone by profiles;
  - the devices of a profile that is removed or turned off are marked offline;
  - topics two profiles both claim are reported in the log and in the
    overview's new `warnings`;
  - topics core relays commands to are no longer listed as heard;
  - the preview of an ecosystem looks at the last 15 minutes of messages.
- **Broker logins:**
  - a removed or reset device login pushes its connection off;
  - a device login can't take a client id that a `[[broker.clients]]` entry
    or a plugin uses, and a configured client's id is its own;
  - a device that reconnects is recognized without the slow password check
    each time, and at most two such checks run at once;
  - a `logins.toml` that can't be read is left alone rather than rewritten.

### Upgrade notes

None. On the embedded broker a device login can still read and publish any
topic; use an external Mosquitto to limit it per login.

### Release matrix

**Tagged:** `v0.1.128` (core). Images `hc-runtime-python:0.1.128` and
`hc-runtime-node:0.1.128`.

---

## App v0.1.90, 2026-11-26

- **A device's page says which ecosystem it comes in through** (for a device
  that speaks MQTT), with a link to change what it is, or to say what it is
  when no type has been given.
- **A copy of a shipped profile that differs from homeCore's says so.** In
  Settings › Devices over MQTT, the profile's file can be compared with
  homeCore's, and homeCore's taken in its place; the devices you said what
  they are stay as you said.
- **Fixed:** on a device's page, the History period buttons (24 h, 7 d, 30 d)
  never marked the chosen period as selected for screen readers.

### Upgrade notes

The ecosystem link and comparing with homeCore's copy need homeCore
v0.1.127.

### Release matrix

**Tagged:** `v0.1.90` (hc-web-svelte).

---

## v0.1.127, 2026-11-26

- **`GET /api/v1/mqtt/devices/{id}`** says which ecosystem a device comes in
  through, and what the profile says it is.
- **A copy of a shipped profile that differs from homeCore's is reported as
  such (`differs_from_shipped`, devices aside), and a POST to
  `/api/v1/mqtt/files/{file}/shipped` takes homeCore's copy in place of
  yours, keeping the devices you described.

### Upgrade notes

None.

### Release matrix

**Tagged:** `v0.1.127` (core). Images `hc-runtime-python:0.1.127` and
`hc-runtime-node:0.1.127`.

---

## App v0.1.89, 2026-11-26

- **Settings › Devices over MQTT** (admins; homeCore v0.1.126). Tasmota,
  Shelly, Zigbee2MQTT and other devices that talk MQTT, managed from the app:
  - whether the house is ready: the broker open to the network, the device
    type catalog (added with one button), devices without controls;
  - turning an ecosystem on, after a preview of the devices it would take in,
    and off again, keeping its profile;
  - each ecosystem's devices: what they report and what they are, with
    Zigbee2MQTT's own suggestions (types and names) used all at once, a type
    for several at once, or one device's type and name in a sheet that says
    what the type gives it;
  - a login for each device, its password shown once with what to type in;
  - a profile's file, checked as you type and tried on a message before it
    is saved;
  - an ecosystem of your own, drafted from a topic the broker carried, a
    template or a shared file;
  - **Heard, but not taken in**: what the broker carries that no ecosystem
    takes in, and which one would.

### Upgrade notes

Needs homeCore v0.1.126; with an older one the page says so.

### Release matrix

**Tagged:** `v0.1.89` (hc-web-svelte).

---

## v0.1.126, 2026-11-26

- **Devices that speak MQTT get their controls.** A device an ecosystem
  profile takes in used to arrive with readings only: no type, so no schema
  and no controls in the app. A profile can now say what its devices are (a
  `device_type` and `name` on a topic, or `[ecosystem.devices]` for one
  device), and they get that type's schema from the device type catalog. The
  shipped Tasmota and Shelly profiles say it for relays, lights, covers and
  sensors.
- **Profiles change while homeCore runs.** Turning an ecosystem on or off,
  saying what a device is, and editing a profile apply at once, from the app
  or the API (`/api/v1/mqtt`). Turned on, an ecosystem takes in what the
  broker already carried for it. A profile that doesn't load is reported with
  its line, and the rest still load.
- **Logins for devices**, made in the app, kept hashed in `logins.toml` in the
  profiles folder, and checked by the broker as devices connect.
- **Zigbee2MQTT's device list** suggests each device's type and name.
- homeCore hears every topic on the broker, so it can show what no ecosystem
  takes in. The shipped profiles are built in, so a Docker install has them.
- **Fixed:** in the shipped Tasmota profile, a dual relay's readings and its
  commands went to two different devices (the readings lacked the
  `tasmota_` prefix).

### Upgrade notes

- If you copied `tasmota.toml` and use dual relays, replace your copy (or
  turn Tasmota off and on in the app) and delete the old `<name>_relay1` and
  `<name>_relay2` devices.
- For devices from a profile to get controls, the device type catalog must be
  in the profiles folder; homeCore says so at startup when it isn't, and the
  app adds it with one button.
- Update the app to v0.1.89 for Settings › Devices over MQTT.

### Release matrix

**Tagged:** `v0.1.126` (core). Images `hc-runtime-python:0.1.126` and
`hc-runtime-node:0.1.126`.

---

## hc-ecowitt v0.1.28, 2026-11-26

- **Devices for sensors you no longer have are removed.** Until now a device
  stayed forever once the gateway stopped reporting it, such as a "Rain
  Sensor" left over from before the piezo gauge got a device of its own. Once
  an hour the plugin now reads the gateway's list of paired sensors. It
  removes a device only when no sensor has been paired in any slot that could
  feed it for a whole day, and the device hasn't reported since the plugin
  started.
- **A quiet sensor keeps its device.** A sensor still paired on the gateway
  (a flat battery, say) is never removed, so its room and rules survive a
  battery change. Re-pairing takes minutes, well inside the day.
- **Unchanged:** the gateway's own device, the weather station and the indoor
  sensor are never removed automatically, nor is any sensor the gateway's list
  doesn't show. Remove one of those in Settings → Devices.

### Release matrix

**Tagged:** `hc-ecowitt-v0.1.28`.

---

## hc-matter v0.1.3, 2026-11-26

- **Back up the pairings.** The Matter page has *Download a backup* and
  *Restore from a backup*. Every pairing (the devices paired here, and the
  apps the bridge is paired with) is kept on the runtime, not in homeCore's
  own backup, so losing the runtime meant pairing everything again. A backup
  is one small file; Matter pauses for a few seconds while it is made.
  Restoring keeps what was there aside and restarts the plugin. A notice says
  when the pairings have never been backed up, or some are newer than the last
  backup.
- **Buttons and remotes.** A Matter remote is one homeCore remote with
  numbered buttons, and its presses, holds and double-presses work in
  automations' button triggers, as Lutron Picos do.
- **Smoke and CO alarms** raise homeCore's critical smoke and carbon monoxide
  alerts, and have a *Test the alarm* action. **Air quality sensors** report
  their rating, PM2.5 and PM10.

### Upgrade notes

- The carbon monoxide alert needs homeCore v0.1.125. On an older homeCore the
  alarm still reports `co_detected`, but no alert is raised.
- Restoring a backup needs homeCore v0.1.87 or later (it is sent as an upload).
- Back up once after upgrading: until then the plugin's card says the
  pairings aren't backed up.

### Release matrix

**Tagged:** `v0.1.3` (hc-matter), in the plugin registry as
`plugin.matter`, for x86_64 and aarch64. Uses the Node.js plugin SDK v0.4.7.

---

## hc-tui v0.1.9, 2026-11-26

- Carbon monoxide alerts are named, and a device reporting `co_detected`
  shows *Carbon monoxide*.

### Upgrade notes

Nothing to change.

### Release matrix

**Tagged:** `hc-tui v0.1.9`.

---

## App v0.1.88, 2026-11-26

- **Carbon monoxide alerts** are shown as smoke alerts are: in the alert list
  and its filter, on the device's card and its room, as urgent on the home
  console, and in automation wording.

### Upgrade notes

Nothing to change. The alert needs homeCore v0.1.125.

### Release matrix

**Tagged:** `v0.1.88` (app).

---

## v0.1.125, 2026-11-26

- **A carbon monoxide alert.** A device reporting `co_detected` raises a
  critical *Carbon monoxide* alert, homeCore's own, as smoke and water do.
  Automations can start on it (*kind* `carbon_monoxide`).
- Shared names for `smoke`, `co_detected` and `air_quality` (good, fair,
  moderate, poor, very poor, extremely poor). `smoke_detected` is `smoke`'s
  old spelling.
- The Node.js plugin SDK v0.4.7 takes files sent to a plugin's actions, as the
  Rust SDK does.

### Upgrade notes

Nothing to change. Update the app to v0.1.88 (and hc-tui to v0.1.9) to see
carbon monoxide alerts by name.

### Release matrix

**Tagged:** `v0.1.125` (core). Images `hc-runtime-python:0.1.125` and
`hc-runtime-node:0.1.125`. Node.js plugin SDK `v0.4.7`.

---

## hc-matter v0.1.2, 2026-11-26

- **Admins only** for pairing, sharing a device to another app, removing a
  device or another app from it, firmware, Wi-Fi and Thread settings, and
  everything on the bridge. Before, anyone allowed to manage plugins could
  do them, including sharing a lock with an outside app.
- **A settings form** for the plugin, in three sections, instead of editing
  its file.
- **The bridge:** opening, closing and stopping blinds and garage doors from
  the other app now works; renaming a shared device keeps it the same device
  in the other app (with its room and automations); a bridge that fails to
  start says why on the page and as a notice; Reset works while it is off.
- **Fixed:** with the Matter server's log level at warn or error, the plugin
  never connected. Stopping the plugin no longer cuts the Matter server off
  mid-shutdown. A command a device can't act on is reported instead of
  silently ignored. CO₂ reads correctly from sensors that report ppb.
- The Matter server's routine log lines are now debug, not info, so the
  plugin's log shows what matters.

### Upgrade notes

Nothing to change. A user who isn't an admin no longer gets the pairing and
sharing actions.

### Release matrix

**Tagged:** `v0.1.2` (hc-matter), in the plugin registry as
`plugin.matter`, for x86_64 and aarch64.

---

## hc-matter v0.1.1, 2026-11-26

- **Share homeCore devices with Apple Home, Google Home and Alexa.** Turn on
  *Share with other apps* on the Matter page, pair "homeCore" in the other app
  with the code it shows, and choose the devices to share: lights, switches,
  locks, blinds and covers, thermostats, fans, and contact, occupancy,
  temperature, humidity, leak and light sensors. Nothing is shared until you
  choose it. Changes go both ways. See
  [Sharing homeCore devices with other apps](plugins/matter.md#sharing-homecore-devices-with-other-apps).
- **Locks and garage doors** can be shared only after a warning that the other
  app, and its voice assistant, could then unlock or open them.
- **Firmware updates as alerts.** A new *Firmware update available* alert,
  off until you turn it on, says when a paired Matter device has newer
  firmware, with a button that installs it.

### Upgrade notes

- The bridge is not a certified Matter product: Apple Home warns before adding
  it, and Google Home may need it set up in Google's developer console.
- The bridge uses UDP port 5541 on the runtime's host, beside the
  controller's 5540.
- Needs homeCore v0.1.124, as 0.1.0 did. The plugin now asks for its own API
  key (`devices:read`, `devices:command`), which homeCore mints on start.

### Release matrix

**Tagged:** `v0.1.1` (hc-matter), in the plugin registry as
`plugin.matter`, for x86_64 and aarch64.

---

## hc-matter v0.1.0, 2026-11-26

- **Matter devices in homeCore.** homeCore becomes a Matter controller of its
  own: lights, plugs, locks, blinds, thermostats, fans and sensors from any
  maker, over Wi-Fi, Ethernet or Thread. A device can be in homeCore and in
  Apple Home, Google Home or Alexa at once. Share it from that app and pair
  the code here. See [Matter](plugins/matter.md).
- **A page of its own** (Settings › Plugins › Matter): pair with a setup code
  and watch it go. Then for each paired device: share it to another app with
  a QR code, see and remove the apps it is shared with, check for and install
  firmware, read it again, or remove it.
- A device keeps its homeCore id when it is paired again, so its name, room,
  history and automations come back with it.
- It is a rewrite on the Open Home Foundation's Matter server, the one Home
  Assistant uses. The earlier hc-matter was never released, and nothing of it
  is kept.

### Upgrade notes

- Needs homeCore v0.1.124 and a Node.js plugin runtime using the host's
  network on a host with IPv6 (`compose.runtime-node.yml` in the docker
  repository). Matter can't reach devices from a bridged container network.
- Pairing is over the network. A brand-new device that has to be set up over
  Bluetooth must be set up in its own app first, then shared.

### Release matrix

**Tagged:** `v0.1.0` (hc-matter), in the plugin registry as `plugin.matter`,
for x86_64 and aarch64. (A `0.3.0` was published by mistake for about an hour
the same day and withdrawn; nothing should have installed it.)

---

## hc-tui v0.1.8, 2026-11-26

- **Runtimes for any language.** Adding a runtime asks which language it is
  for, from the ones homeCore offers (Python, and Node.js from v0.1.124);
  up and down change it. `U` updates a runtime's interpreter, whichever
  language it is.

### Upgrade notes

Nothing to change. With homeCore v0.1.123 or older it offers Python alone.

### Release matrix

**Tagged:** `hc-tui v0.1.8`.

---

## App v0.1.87, 2026-11-26

- **Runtimes for any language.** Settings › Plugins › Runtimes › Add offers
  the languages homeCore can run plugins in (Python, and Node.js from
  v0.1.124) and names the runtime after the one chosen. Interpreter updates
  say which language they are for ("Node.js update").

### Upgrade notes

Nothing to change. With homeCore v0.1.123 or older it offers Python alone.

### Release matrix

**Tagged:** `v0.1.87` (app).

---

## v0.1.124, 2026-11-26

- **Plugins in Node.js.** A new runtime image, `hc-runtime-node`, runs
  plugins written in Node.js the way `hc-runtime-python` runs Python ones.
  homeCore gives each plugin the Node.js it was built for (24 or 26, for
  x86_64 and aarch64), from the plugin registry. The first is
  [Matter](plugins/matter.md). See
  [A runtime for Node.js plugins](plugins/runtimes.md#a-runtime-for-nodejs-plugins).
- **Runtimes for any language.** homeCore no longer has a list of languages.
  A runtime says which it hosts when it is added, and its platform when it
  first connects. `GET /api/v1/plugin-runtimes/kinds` lists the languages the
  registry has interpreters for, plus any already added.
- **Fixed: a runtime plugin's settings showed its broker password.** Reading
  the settings of a plugin running in a runtime returned its file as the
  plugin had it, password included. Saving an edit changed only the
  runtime's copy, which homeCore then replaced, and the plugin didn't
  restart. homeCore's own copy is now read (password hidden) and written, and
  the runtime restarts the plugin within seconds.

### Upgrade notes

- `POST /api/v1/plugin-runtimes` now requires `kind` (`python`, `node`, …).
  The app from v0.1.87 and hc-tui from v0.1.8 send it; update them with this
  release. Runtimes already added are unchanged.
- Only someone who could edit plugins could see the password, and it gives
  access to the broker as that plugin alone.

### Release matrix

**Tagged:** `v0.1.124` (core). Images `hc-runtime-python:0.1.124` and
`hc-runtime-node:0.1.124`. Interpreters `node-24.22.3` and `node-26.13.1`.

---

## hc-mcp v0.1.5, 2026-11-24

- **Twenty-one more tools over MCP.** Diagnosis (plugin health, alerts,
  the audit log, paused automations, automations naming missing devices,
  variables, orphaned devices, versions, runtimes, backups), scenes and
  rooms, room lights, acknowledging an alert, resuming an automation, and
  starting, stopping or restarting a plugin. Most are in the Assistant too.
- **The log tools work.** `core_logs`, `plugin_logs` and
  `find_recent_errors` never connected; they now read homeCore's log
  history. They need an admin's key (`users:write`).
- **`correlation_trace` finds the command it is asked about**, and
  `device_state` includes the device's schema.
- **Locks, doors and security apply over MCP too.** A change that touches
  such a device needs `security` in `HC_MCP_ALLOW_WRITE`, as well as its
  own category. The check, shared with the Assistant, now also covers
  plugin actions, resuming an automation, and the automation an edit
  replaces, and refuses when it can't look the automation up.
- An automation can be tried before it is saved, and tried as of a time.
- `hc-mcp setup` gives its key the scopes the write categories need.

### Upgrade notes

- If an MCP client controls locks, doors or other security devices, add
  `security` to its `HC_MCP_ALLOW_WRITE` (`all` already includes it).
- The Assistant now runs on Python 3.15 (it was 3.12). homeCore v0.1.119
  and later fetch it for the runtime. On an older homeCore the Catalog keeps
  offering 0.1.4; update homeCore first. Runtimes are x86_64 only for now.
- A key made by an earlier `hc-mcp setup` lacks the scopes for device
  commands, scenes and automations. Run `hc-mcp setup --rotate` for a new
  one, then revoke the old key.

### Release matrix

**Tagged:** `v0.1.5` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## App v0.1.86, 2026-11-21

- **Your name opens Me.** In the menu under your picture (top right), your
  picture and name at the top now open Me, where your theme, units, PIN,
  password, API keys and sessions are. The "Everything else about you" row
  is gone, since it went to the same page.
- The app's image runs on Node 26.

### Upgrade notes

Nothing to change.

### Release matrix

**Tagged:** `v0.1.86` (hc-web-svelte).

---

## hc-tui v0.1.7, 2026-11-21

- **Where a plugin's alerts are sent.** On Alerts, Plugin kinds, `n`
  chooses where a kind of alert goes: not sent, one of homeCore's
  notification channels, or all of them. Only where it's sent changes; on
  or off stays. A channel that's no longer in `homecore.toml` is still
  listed, marked as not configured. Needs core v0.1.123.
- **A runtime's name and plugin limit.** On Plugins, Runtimes, `e`
  (admins) changes a runtime's name and how many plugins it may hold. Leave
  the limit empty for no limit. Lowering it removes nothing; it only stops
  new plugins going there.
- **Fixes.** The kinds table said "default channel" for a kind with no
  channel, but such alerts are shown and not sent; it now says "not sent".
  Tab moves between the add-runtime form's address and name, so the address
  it starts with can be changed.

### Upgrade notes

Nothing to change. Choosing where alerts are sent needs core v0.1.123;
with an older core, hc-tui says so.

### Release matrix

**Tagged:** `hc-tui v0.1.7`.

---

## v0.1.123, 2026-11-21

- **homeCore lists its notification channels.** `GET
  /api/v1/notify/channels` returns the names a rule's Notify action or an
  alert's `notify` can send to, from `[[notify.channels]]`. Names only:
  tokens, chats and addresses are never sent. Anyone who can read
  automations can list them. hc-tui uses it to choose where a plugin's
  alerts are sent.

### Upgrade notes

Nothing to change.

### Release matrix

**Tagged:** `v0.1.123` (core). Image `hc-runtime-python:0.1.123`.

---

## hc-tui v0.1.6, 2026-11-21

- **Python updates for plugin runtimes.** A runtime's detail on the
  Plugins Runtimes tab lists each Python version its plugins run on, and
  says whether a newer patch is out and which plugins updating would
  restart, or that the version gets no more fixes. The list marks a
  runtime with an update waiting. Admins press `U` to move it to the newest
  patch, after a confirm that names the plugins it restarts.

### Upgrade notes

Nothing to change. Python updates need core v0.1.119 or later.

### Release matrix

**Tagged:** `hc-tui v0.1.6`.

---

## v0.1.122, 2026-11-21

- **Clearing the temperature unit no longer stops the next start.** Setting
  the temperature unit back to the default (`PUT
  /api/v1/system/temperature-unit` with `null`) on a `homecore.toml` with no
  `[location]` left an empty `[location]` behind. Without a latitude and
  longitude it doesn't load, so the next start fell back to default settings.
  A settings change that leaves a section empty now removes it.
- **The API reference shows how rules are really written.** It said a
  trigger, condition or action carries a `type` field, but homeCore refuses
  one. Each is written with its kind as the only key, holding its fields:
  `{"DeviceState": {"device": "kitchen.lamp", "attribute": "on", "op": "Eq",
  "value": true}}`. A kind with no fields is just its name, such as
  `"ManualTrigger"`. Each of a rule's actions is `{"action": {...},
  "enabled": true}`. The examples in the developer notes are corrected the
  same way. The OpenAPI spec (`GET /api/v1/openapi.json`) is now also valid
  OpenAPI 3.1, so code generators and validators read it without errors.
- Unused libraries removed from the build. Nothing else changes.

### Upgrade notes

- Nothing to change. If an earlier start fell back to defaults after the
  temperature unit was cleared, delete the empty `[location]` line from
  `homecore.toml`, or add your latitude and longitude under it.
- If you generated a client from the spec, generate it again: rules from
  the old schema were refused.

### Release matrix

**Tagged:** `v0.1.122` (core). Image `hc-runtime-python:0.1.122`.

---

## hc-tui v0.1.5, 2026-11-21

More of what the app does, and fixes for what had fallen behind core. See
[hc-tui](tools/hc-tui.md) for every key.

- **History.** `h` on a device shows any of its readings over 1 hour to
  30 days: a line of bars with the lowest, highest and latest, or each
  change of an on/off reading and when.
- **Automations and modes.** `v` shows the hub variables automations have
  set, live. A criteria mode says what turns it on, and `d` shows when it
  goes on and off.
- **Alerts.** A Plugin kinds tab turns a plugin's kind of alert off or on.
  Deleting an alert rule that alone starts automations names them and asks
  whether to keep them, turned off, or delete them too.
- **Rooms.** `s` shows what Room on would bring back. `M` merges a room
  into another.
- **Devices no plugin manages.** `o` lists them with when each was last
  seen. They are homeCore's best guesses, so nothing is marked for you.
- **Plugins.** `f` runs an action with a file from your computer, such as
  WLED's firmware install. The Runtimes tab says which Python each plugin
  runs on, and admins can add and remove runtimes.
- **People.** A Displays tab makes and deletes displays. `P` sets your own
  PIN for them. `e` changes an API key's label or what it may do.
- **System.** `c` checks automations, scenes and devices against what
  devices take. Admins can switch the household between °C and °F and send
  a test notification. Audit's `f` filters the whole log.
- **Calendars.** Add one from a web address; `Enter` lists what's coming.
- **Fixes.** A device's controls follow a schema change instead of staying
  as they were until hc-tui restarted. Read-only plugin actions work for
  people without plugin write access. Plugin changes (a new action, going
  offline, registering again) show without `r`.

### Upgrade notes

Nothing to change.

### Release matrix

**Tagged:** `hc-tui v0.1.5`.

---

## v0.1.121, 2026-11-21

- **A command to a device homeCore doesn't know is refused.**
  `PATCH /api/v1/devices/{id}/state` with an id that isn't a device answers
  `404` and sends nothing. Before, it published the command anyway and
  answered "accepted", so a mistyped id looked like it had worked.
- **A command says what to follow.** The `202` reply now carries the
  `correlation_id` that the command, the state change it causes and
  anything that follows from it carry in the event log (`GET /events`).
  hc-mcp's `correlation_trace` uses it.
- **Topic-mapper Rhai transforms work.** A profile's `transform` named a
  Rhai function, but homeCore loaded no scripts, so every such topic failed
  with "no script loaded". Every `.rhai` file in the profiles directory now
  loads at startup. A script that doesn't compile is skipped and logged,
  and a `transform` naming no loaded function is warned about once at
  startup. See [Rhai transforms](development/topic-mapper.md#rhai-transforms).
- **The Tasmota example profile's commands.** A relay's command for
  `tasmota_<name>_relay1` went to `cmnd/<name>_relay1/POWER` instead of
  `cmnd/<name>/POWER1`, and the dimmer entry never ran. Relays now come
  first, and a single relay or dimmer gets one Backlog message through the
  new `custom-transforms.rhai` example.
- **Images** are built with Rust 1.100. `hc-runtime-python` is on Debian
  13 (trixie, glibc 2.41) and uv 0.13.9; it takes the same
  `manylinux_2_28` wheels as before.
- `docker build .` from the core repository works again; it had stopped at
  "failed to load manifest" since the plugins joined the workspace. The
  release images were never affected.

### Upgrade notes

- A script or integration that commands devices now gets a `404` for an id
  homeCore doesn't have. Check the id instead of retrying.
- If you copied `tasmota.toml` from the examples, copy it again along with
  `custom-transforms.rhai`, or move your relay entries above the general
  `tasmota_{device}/cmd` one. Without the script, its single-relay and
  dimmer commands are not translated (homeCore says so at startup).

### Release matrix

**Tagged:** `v0.1.121` (core). Image `hc-runtime-python:0.1.121`.

---

## v0.1.120, 2026-11-19

- **A runtime updated in place starts again.** Tools that update a container
  in place, such as Portainer, Unraid and Watchtower, keep the old image's
  settings, so `HC_RUNTIME_ABI=cp312-manylinux_2_28` overrode the new
  image's and the runtime stopped at once with "this image says it hosts
  python cp312-manylinux_2_28 but its adapter is python manylinux_2_28".
  Runtime host 0.2.4 uses the platform part of that value and logs a warning
  saying to remove it.

### Upgrade notes

If a runtime stopped with that error after v0.1.119, pull
`hc-runtime-python:latest` again, or remove `HC_RUNTIME_ABI` from the
container's settings. Either one is enough.

### Release matrix

**Tagged:** `v0.1.120` (core). Image `hc-runtime-python:0.1.120`.

---

## App v0.1.85, 2026-11-19

- **Python updates on the runtime's card.** When the registry has a newer
  patch of a Python a runtime's plugins use, the card says so, lists the
  plugins it would restart and offers **Update Python**, which asks first.
  A Python that no longer gets fixes gets a note. Each plugin row shows the
  Python it runs on.
- **The Plugins page counts them.** **Plugin runtimes** is tagged
  **Python update**, and so is each plugin it would restart. Update all
  still covers plugin versions only.
- The Catalog matches Python plugins to runtimes by platform, as homeCore
  v0.1.119 expects.

### Upgrade notes

Needs homeCore v0.1.119. With an older core, the Catalog says no runtime can
run a Python plugin.

### Release matrix

**Tagged:** `v0.1.85` (hc-web-svelte).

---

## v0.1.119, 2026-11-19

Python plugins now bring their own Python. Before, every plugin in a runtime
ran on the Python inside its image, 3.12. See
[Which Python a plugin runs on](plugins/runtimes.md#which-python-a-plugin-runs-on).

- **Pythons from the registry.** The registry publishes Python 3.12, 3.13
  and 3.14 for x86_64, signed like plugins, from the new
  [interpreters](https://github.com/homeCore-io/interpreters) repository.
  Each is about 13 MB.
- **Each plugin runs on the Python it was built for.** homeCore records one
  for each plugin in a runtime and serves it to the runtime after checking
  it. The runtime keeps one copy of each and builds every plugin's
  environment on it with uv.
- **Python updates wait for an admin.** `GET /plugin-runtimes/interpreters`
  lists what each runtime uses and any newer patch, and
  `POST /plugin-runtimes/{id}/interpreters/update` moves a runtime's plugins
  to it. Nothing updates Python by itself. The update is in the audit log as
  `plugin_runtime.interpreter_updated`.
- **A smaller runtime image.** `hc-runtime-python` is Debian with uv and the
  runtime host 0.2.3, and no Python. A runtime keeps the current install of
  each plugin and the one before it, and leaves a plugin's own files alone.
- **Plugin authors choose their Python.** hc-scripts' `python-release.yml`
  takes `python_version` per plugin (3.14 when left out) and tests the
  package on the registry's own build of it. See
  [Choosing a Python](plugins/developing-plugins.md#choosing-a-python).

### Upgrade notes

Replace each runtime's container with the new image:

```sh
docker pull ghcr.io/homecore-io/hc-runtime-python:latest
```

then recreate the container with the same volume. Its plugins come back by
themselves, now on Python 3.12.16, and nothing needs to be installed again.
If a tool updates the container in place and keeps its old settings, remove
`HC_RUNTIME_ABI` from them, or use v0.1.120's image, which ignores the old
value.
The old image is turned away when it connects, with a note on its page; its
plugins keep running until you replace it.

### Release matrix

**Tagged:** `v0.1.119` (core). Image `hc-runtime-python:0.1.119`.
**Also released:** `python-3.12.16`, `python-3.13.18`, `python-3.14.10`
(homeCore-io/interpreters).

---

## hc-cli v0.1.5, 2026-11-18

`hc-cli` is now a tool for scripts as well as for administration, and its
first release on its own. See [hc-cli](tools/hc-cli.md).

- **Connect with an API key.** `--url` and `--token`, or `HOMECORE_URL` and
  `HOMECORE_TOKEN`, reach core from any machine. Before, the only way to
  give it a token was a password login saved in its config file.
- **Devices, scenes, rules and modes.** `device list|get|attr|set`,
  `scene list|activate`, `rule list|get|enable|disable|run` and
  `mode list|get|set`, each by id or by name.
- **Logs.** `hc-cli logs` prints core's and plugins' recent lines, and `-f`
  follows them, filtered by level, plugin, source or time.
- **Events.** `events list` prints recent events, and `events watch` prints
  them live.
- **For scripts.** `-o json` on every command, with one object per line for
  logs and events, and exit codes for unreachable (3), not allowed (4) and
  not found (5).

### Release matrix

**Tagged:** `hc-cli-v0.1.5` (a static Linux x86_64 binary).

---

## v0.1.118, 2026-11-18

- **hc-cli ships with core.** The `hc-core` image and the core release
  archive now include `hc-cli`, so `docker exec homecore hc-cli ...` works,
  for example to generate a Mosquitto config. Nothing else changed.

### Release matrix

**Tagged:** `v0.1.118` (core). Image `hc-runtime-python:0.1.118`.

---

## App v0.1.84, 2026-11-18

- **Fans off asks first.** In Everywhere › Climate, **Fans off** turns off
  every fan in the house, so it now asks before it acts, like the other
  house-wide buttons.

### Release matrix

**Tagged:** `v0.1.84` (hc-web-svelte).

---

## App v0.1.83, 2026-11-18

- **The Console is the default look.** A house that hasn't chosen a look,
  and a person who hasn't chosen their own, now get the Console in place of
  Classic. A screen opening for the first time starts in the Console's dark
  frame, unless the person chose light. Anyone who picked Classic keeps it.

### Upgrade notes

A house with no look set changes to the Console. To keep Classic, choose it
in **Settings › Look**.

### Release matrix

**Tagged:** `v0.1.83` (hc-web-svelte).

---

## hc-tui v0.1.4, 2026-11-18

A rebuild of the terminal UI. It now uses the app's screens and names, and
covers most of what the app can do. See [hc-tui](tools/hc-tui.md).

- **The app's screens.** Home, Rooms, Devices, Scenes, Modes, Helpers,
  Automations, Alerts and Plugins, then People, Data & backups, Logs,
  Events, Audit and System under Settings. Each person sees only the
  screens their role can use.
- **Home.** Pin rooms, devices, scenes, modes, helpers and automations
  under headings you name, and switch them from one screen. Home is kept
  per server and per person.
- **Devices.** Controls built from each device's schema, a 24-hour
  sparkline, the app's tabs, and editing of name, room and Security.
- **Helpers work again.** hc-tui uses `/glue` for every kind of helper,
  in place of the `/switches` and `/timers` endpoints core removed.
- **Automations.** Run now, dry run at a time, resume, point a missing
  device's place at another device, groups and marking several at once.
- **Plugins.** Installed, Catalog, Runtimes and Matter, with each
  plugin's settings form, actions with parameters, notices and live log.
- **People, Data & backups and System.** People and roles, API keys,
  sessions, backups with restore, calendars, core's log level and
  restart.
- One key table per screen: the footer shows the main keys and `?` lists
  them all. `x` deletes everywhere, after a `y` confirmation.
- Sessions are refreshed before they expire, and `L` signs out. The live
  stream reconnects with backoff and reloads after a reconnect.
- Config and cache follow XDG (`~/.config/hc-tui`, `~/.cache/hc-tui`).
  Every file hc-tui writes is 0600 and every folder 0700. A
  `./config/config.toml` is still read when it is the only config.

### Upgrade notes

Move `./config/config.toml` to `~/.config/hc-tui/config.toml` when you
can. Cached data starts fresh in `~/.cache/hc-tui`.

### Release matrix

**Tagged:** `hc-tui v0.1.4`.

---

## hc-reolink v0.1.7, 2026-11-17

- **Camera passwords stay out of alerts and logs.** When go2rtc couldn't
  take the cameras' streams, the alert could include the stream address with
  the camera's user name and password in it, and every role can read alerts.
  Errors from snapshots and camera answers could also carry the camera's
  session token. Alerts and logged errors now hide addresses, tokens and
  passwords.

### Release matrix

**Tagged:** `hc-reolink-v0.1.7`.

---

## v0.1.117, 2026-11-17

Security fixes. Update soon.

- **A plugin's settings no longer reach event readers.** When core asked a
  plugin for something, such as its settings, the answer went out as an
  event. Anyone who could read events could see it through the events
  history and the live stream, passwords and keys included. These answers now
  stay inside core. Core keeps its event history in memory only, so updating
  (which restarts core) clears what was already there.
- **Each caller gets only the events they may read.** The live event stream
  used to send every event to any signed-in caller or API key, and the events
  history needed only `devices:read`. Each kind of event now needs the same
  read scope as the matching screen: device events need `devices:read`,
  automation and webhook events `automations:read`, rooms `areas:read`,
  scenes `scenes:read`, and plugin details `plugins:read`. Events core can't
  place, such as an automation's own custom events, go to admins only. The
  built-in roles still get everything the app shows them.
- The live event stream now closes when its sign-in expires or is revoked
  (within 30 seconds), and clients sign in again.
- **Saving a stopped plugin's settings no longer starts it.** A plugin that is
  turned off or stopped stays that way and reads the new settings when it
  next starts. A running plugin still restarts to use them.

### Upgrade notes

An API key with narrow scopes now sees fewer events, on the stream and in
`GET /api/v1/events`. Give it the read scope for what it needs.

### Release matrix

**Tagged:** `v0.1.117` (core). Image `hc-runtime-python:0.1.117`.

---

## App v0.1.82, 2026-11-17

- An automation's **Recent runs** no longer says homeCore forgets them when
  it restarts. It keeps each rule's last 20 runs across restarts.

### Release matrix

**Tagged:** `v0.1.82` (hc-web-svelte).

---

## hc-ecowitt v0.1.27, 2026-11-17

- **A gateway that is only polled no longer gets "no reports received".**
  A successful poll now counts as a report, and the notice says which address
  is polled when it does go quiet.

### Release matrix

**Tagged:** `hc-ecowitt-v0.1.27`.

---

## hc-sonos v0.1.22, 2026-11-17

- **The speaker control API answers only the homeCore machine.** It had no
  sign-in and listened on every network interface, so anyone on the network
  could play, pause or change the volume. Requests from this machine,
  including homeCore rules that call it, work as before. The speakers' own
  event callbacks still reach it from the network.

**Upgrading:** if a script, another system or a browser on a different
computer calls the API on port 5005, it now gets 403. Turn on **Allow control
from other machines** in the plugin's settings to allow it again.

### Release matrix

**Tagged:** `hc-sonos-v0.1.22`.

---

## hc-caseta v0.1.18, 2026-11-17

- The **Default fade** help says what happens: only dimmers fade; shades,
  fans and switches change without one.

### Release matrix

**Tagged:** `hc-caseta-v0.1.18`.

---

## hc-lutron v0.1.27, 2026-11-17

- **One device row without a Kind no longer stops the plugin loading.** The
  row is skipped, the log says why, and a notice names each row it skipped.
- A scene without a main repeater ID uses 1, as the settings page shows.

### Release matrix

**Tagged:** `hc-lutron-v0.1.27`.

---

## hc-isy v0.1.15, 2026-11-17

- **The plugin reconnects on its own.** When the connection to the ISY drops,
  it marks the devices unavailable, raises a notice and tries again (2
  seconds, doubling to a minute), then reloads everything when it's back.
  Before, it quit and waited for homeCore to restart it.
- **A connection that goes quiet counts as dropped.** If nothing arrives for
  three of the ISY's heartbeats (5 minutes before it says how often), the
  plugin reconnects instead of showing stale state.
- If the ISY refuses the login, the plugin says so in a notice and stops, so
  homeCore restarts it on its usual schedule.

### Release matrix

**Tagged:** `hc-isy-v0.1.15`.

---

## v0.1.116, 2026-11-17

- **Changing a plugin's log level no longer restarts it.** The level reaches
  the running plugin at once and is still saved for its next start. A change
  to a plugin's settings file that only touches comments or spacing no longer
  restarts it either.
- **Devices named by name work in every part of a rule.** Battery triggers,
  a notification's picture, alert filters and the steps inside "for each
  alert" and "if the alert doesn't clear" now accept a device's name, like
  everywhere else. Before, those never matched.
- Deleting or repointing a device now finds it in every part of a rule,
  including "last changed" checks.

### Release matrix

**Tagged:** `v0.1.116` (core). Image `hc-runtime-python:0.1.116`.

---

## v0.1.115, 2026-11-17

### Fixed

- **Any API key could list who is connected.** `GET /ws/connections`, which
  shows each open connection's address and user, checked a role that every
  API key carries as a placeholder, so a display's key or any other key
  could read it. It now needs an admin, like the other admin pages.

### Changed

- The product is spelled homeCore everywhere people see it, including the
  default alert title ("homeCore Alert") and the service description. Code
  names are unchanged.

### Release matrix

**Tagged:** `v0.1.115` (core). Image `hc-runtime-python:0.1.115`.

---

## App v0.1.81, 2026-11-17

- When the runtime installs a plugin at once (homeCore 0.1.114 and runtime
  0.2.2), the Catalog and the plugin page say it is installing it now instead
  of promising a wait of up to a minute.

### Release matrix

**Tagged:** `v0.1.81` (hc-web-svelte).

---

## v0.1.114, 2026-11-17

- **A plugin runtime installs a change in seconds.** After you install, update
  or uninstall a plugin that runs in a runtime, homeCore asks that runtime to
  check in right away, so it starts on the change at once instead of on its
  next check-in, up to 30 seconds later. Updating the Assistant took about 20
  seconds from the click, most of it building its Python environment.
- Runtime host 0.2.2 adds a **Check in now** action to the runtime's own
  plugin page. Pull `hc-runtime-python:0.1.114` and restart the container to
  get it; an older runtime keeps working and checks in on its schedule.

### Fixed

- **A revoked API key could come back.** If a key was in use at the moment
  it was revoked, homeCore's "last used" stamp could write it back unrevoked,
  and editing or rotating a key just after it was deleted brought it back.
  Revoking is now final, a deleted key stays deleted, and rotating a revoked
  key is refused (make a new one instead). Display keys are API keys too, so
  removing a display now always signs it out.

### Release matrix

**Tagged:** `v0.1.114` (core). Image `hc-runtime-python:0.1.114` (runtime host
0.2.2).

---

## App v0.1.80, 2026-11-17

- **Saving a plugin's settings says what happens next.** homeCore restarts a
  plugin it runs as soon as its settings file changes, so the app now says
  "homeCore restarts it to use them" instead of asking you to restart it,
  which restarted it a second time. For a plugin in a runtime it says the
  settings were sent there.

### Release matrix

**Tagged:** `v0.1.80` (hc-web-svelte).

---

## hc-mcp v0.1.4, 2026-11-17

- Built on the Python SDK 0.5.6, which keeps one heartbeat after the
  Assistant reconnects to homeCore. Before, each reconnect added another.
- The plugin-development guide says the Rust SDK now answers `api_access`
  itself.

### Release matrix

**Tagged:** `v0.1.4` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## v0.1.113, 2026-11-17

- **Rust plugin SDK 0.6.5 catches up with the others.** It answers
  homeCore's `api_access` itself and keeps the grant (`api_access()`,
  `wait_for_api_access`, `with_api_access_handler`), passes the caller to
  streaming actions (`ctx.caller()`), offers `Role::SignedIn` for device
  actions, sends `data` with progress and questions, and keeps stream events
  in order. Rust plugins pick it up when they are next released.
- **The example config, comments and docs use made-up addresses** (192.168.1.x)
  and say current things: rules are RON files, `v5_port = 0` turns the v5
  listener off, the app is hc-web-svelte, and plugins come from the Catalog.
- The plugin guide covers the Assistant slot, who called, a plugin's own REST
  access, packaging per language and how a plugin gets listed.

If you run from `homecore.dev.toml`, its `[auth]` and `[metrics]` whitelists
now hold an example address. Put your own in a local config if you relied on
them.

### Release matrix

**Tagged:** `v0.1.113` (core). Image `hc-runtime-python:0.1.113`.

---

## hc-plugin-sdk-dotnet v0.4.6, 2026-11-17

- **A plugin reconnects after a dropped connection.** The SDK retries (1 second,
  doubling up to 30), then subscribes again and fires `OnConnected`, so the
  plugin registers its devices again. The new `OnDisconnected` event says the
  connection went. Before, a plugin kept running without a connection until
  homeCore noticed the missing heartbeats.
- `EnableManagementAsync` keeps one heartbeat loop however often it is called.
- The README shows a plugin homeCore can start (a published executable), how
  to read `[homecore]` from the config file, and the logging package to add.

### Release matrix

**Tagged:** `v0.4.6` (hc-plugin-sdk-dotnet). Not published to NuGet.

---

## hc-plugin-sdk-js v0.4.6, 2026-11-17

- **`set_log_level` works.** It changes the forwarding threshold, refuses a
  level it doesn't know, and calls the new `onLogLevel(level)` hook.
- `enableManagement` keeps one heartbeat timer, even when called from
  `onConnect` on every reconnect.
- The README shows how to read `[homecore]` from the config file and an entry
  file homeCore can start; the examples leave stopping to the SDK.

### Release matrix

**Tagged:** `v0.4.6` (hc-plugin-sdk-js). Not published to npm.

---

## hc-plugin-sdk-py v0.5.6, 2026-11-17

- **One heartbeat across reconnects.** paho reconnects by itself and calls
  `on_connect` again, and each call to `enable_management` started another
  heartbeat thread. Now there is one, and `stop()` ends it.
- The README's first plugin reads its config file with `from_config()`.

### Release matrix

**Tagged:** `v0.5.6` (hc-plugin-sdk-py). Not published to PyPI.

---

## hc-mcp v0.1.3, 2026-11-17

- **The Assistant knows homeCore's how-to guides.** Asked how to install or
  upgrade homeCore, add a plugin, a runtime or a person, set up a development
  environment or write a plugin, it reads the guide that covers it and follows
  it, naming the screen for each step.
- MCP clients such as Claude Desktop see each guide as a prompt, can read its
  files as `homecore-skill://` resources, and get `list_skills` and
  `read_skill` tools. The guides are the [homeCore skills](tools/skills).

### Release matrix

**Tagged:** `v0.1.3` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## hc-plugin-sdk-dotnet v0.4.5, 2026-11-17

Catches up with the Python SDK 0.5.5, so a .NET plugin can offer the same
kind of chat or helper the Assistant does.

- **Who called.** Every action carries the person homeCore verified made it,
  as a `Caller` (uid, username, role, scopes, kind). Set `OnActionWithCaller`
  to get it; a streaming action reads `ctx.Caller`. Plugins that set only
  `OnAction` work as before.
- **`RequiresRole.SignedIn`** opens an action to anyone signed in, household
  members included. Every other level still needs an admin.
- **REST access from homeCore.** List `ApiScopes` in the capabilities and
  homeCore mints the plugin its own key on every start. It arrives in
  `OnApiAccess` and `ApiAccess`, or await `WaitForApiAccessAsync`.
- `ProgressAsync` and `AwaitingUserAsync` take `data` for a plugin's own
  screen, and stream events are always in order.

Plugins built against 0.4.4 run unchanged with this version.

### Release matrix

**Tagged:** `v0.4.5` (hc-plugin-sdk-dotnet). Not published to NuGet.

---

## hc-plugin-sdk-js v0.4.5, 2026-11-17

Catches up with the Python SDK 0.5.5.

- **Who called.** `onAction(action, params, ctx, caller)` gets the person
  homeCore verified made the request (uid, username, role, scopes, kind); a
  streaming action also has `ctx.caller`. Handlers with three parameters work
  as before.
- **`RequiresRole.SIGNED_IN`** opens an action to anyone signed in, household
  members included. Every other level still needs an admin.
- **REST access from homeCore.** Pass `apiScopes` in the capabilities and
  homeCore mints the plugin its own key on every start. It arrives in
  `onApiAccess` and `apiAccess`, or await `waitForApiAccess()`.
- `progress` and `awaitingUser` take `data` for a plugin's own screen, and
  stream events are always in order.

### Release matrix

**Tagged:** `v0.4.5` (hc-plugin-sdk-js). Not published to npm.

---

## App v0.1.79, 2026-11-17

- **The Catalog lists only what you can add.** Installed plugins are hidden;
  **Show installed** brings them back, and the browser remembers which you
  chose. A plugin opened from its own link still shows its card.
- The Plugins page no longer has **Also in the registry**, which repeated the
  Catalog.

### Release matrix

**Tagged:** `v0.1.79` (hc-web-svelte).

---

## App v0.1.78, 2026-11-16

- **Updating a plugin in a runtime shows that it's on its way.** Update used to
  send the new version to the runtime and leave the page as it was, with no
  status and Update still there to press. Now the plugin's page says it's
  updating in its runtime until the plugin is running the new version (usually
  within a minute), then says so. The Plugins list shows **Updating to x** for
  it and leaves it out of **Update all**, and Update all says which plugins
  went to a runtime.

### Release matrix

**Tagged:** `v0.1.78` (hc-web-svelte).

---

## App v0.1.77, 2026-11-16

**Security:** SvelteKit 3.2.0 and its Node adapter 6.0.2.

- SvelteKit fixes four advisories in 3.1.0 and earlier: a server-only module
  could be inlined into the browser bundle, a protocol-relative import during
  server route resolution, and two in features the app doesn't use (remote
  form parsing and batched queries).
- The Node adapter could crash while passing some requests through `fetch`,
  which is how the app reaches homeCore.

No other changes.

### Release matrix

**Tagged:** `v0.1.77` (hc-web-svelte).

---

## hc-mcp v0.1.2, 2026-11-16

- **No more "Waiting for homeCore to give the assistant access" after
  installing.** homeCore sends that access a second after the Assistant
  starts, but the notice went up first and stayed in the app until a reload.
  It now appears only if access is still missing after 15 seconds, and the
  Assistant's settings page updates by itself once access arrives.
- The Catalog lists it as **Assistant**, with a description written for the
  people using it.

### Release matrix

**Tagged:** `v0.1.2` (hc-mcp), in the plugin registry as `plugin.mcp`.

---

## App v0.1.76, 2026-11-16

- **Installing a Python plugin waits for its runtime.** After Install, the
  button says it's waiting for the runtime, and the page opens the plugin once
  it's running, usually within a minute. Coming back to the Catalog before then
  shows it's still on its way instead of offering Install again.
- **The version you already have reads "Reinstall"**, as a quiet button,
  instead of "Install".
- **A plugin in a runtime offers only Uninstall** on its page. Its runtime
  starts and stops it, so Turn off, Start, Stop and Restart aren't offered.
- **Each runtime shows where its own page is**, and **Open its page** opens it
  in a new tab (runtime image 0.1.112 or later). A runtime on the same machine
  as homeCore uses the address you reach homeCore at; elsewhere, set
  `HC_RUNTIME_PAGE_URL` on the runtime if the address shown isn't right.
- The Assistant is named Assistant in plugin lists.
- A device's details now load the first time one is opened, and the home
  page's size budget is 250 KB (it was 200 KB).

There is no app v0.1.75: its image build stopped at the old size budget, so
the tag was removed. Everything meant for it is in v0.1.76.

Needs core v0.1.112.

### Release matrix

**Tagged:** `v0.1.76` (hc-web-svelte).

---

## v0.1.112, 2026-11-16

- **A runtime tells homeCore where its page is**: its port, and the address
  set in `HC_RUNTIME_PAGE_URL` if any. The app links to it from the Runtimes
  list. Runtime host 0.2.1; older runtimes still connect, without the link.

### Release matrix

**Tagged:** `v0.1.112` (core). Image `hc-runtime-python:0.1.112`.

---

## v0.1.111, 2026-11-16

### Fixed

- **Plugins in a runtime showed as "Turned off but still running"**, with a
  Turn on button. homeCore took "turned on" from homecore.toml, where runtime
  plugins never appear. A plugin placed on a runtime, and the runtime's own
  connection, now read as on; turning one off is refused with what to do
  instead (uninstall it).

### Release matrix

**Tagged:** `v0.1.111` (core). Image `hc-runtime-python:0.1.111`.

---

## hc-mcp v0.1.1, 2026-11-16

**Theme:** the Assistant, a chat about the house inside homeCore.

- **hc-mcp is now also a homeCore plugin, "Assistant".** Install it from the
  Catalog into a Python runtime. It adds an **Ask** button to the app: ask
  what's on, why something happened, or to set up an automation, and it
  answers from the house as it is now. It uses the Claude API; an admin adds
  the API key and picks the model in **Settings › Plugins › Assistant**.
- **It never does more than the person asking may do.** A household member can
  ask questions and turn things on and off but can't change automations. Every
  change waits on a card that says what it will do, unless an admin turns that
  off. Locks, doors and other devices marked Security need their own switch,
  which is off by default.
- **A new automation is shown before it's saved**, as When / Only if / Do, with
  Save and turn on, Save turned off, or a reply asking for changes.
- **Chats belong to the person who had them**, kept by the Assistant for 30
  days by default (7 days or not at all are the other choices). homeCore
  doesn't store them.
- Without an API key, or before homeCore has given it access, the Assistant
  keeps running and the chat says what's missing.
- The MCP server for Claude Desktop and Claude Code works as before, with the
  same tools.

Needs core v0.1.110, app v0.1.74 and a Python runtime.

### Release matrix

**Tagged:** `v0.1.1` (hc-mcp), in the plugin registry as `plugin.mcp`
(Assistant) for x86_64 and aarch64. The release workflow couldn't notify the
registry, because GitHub refuses a dispatch with more than 10 fields and a
Python plugin's had 12, so this version was published to it by hand. The
workflow now nests those fields, and the registry reads both shapes.

---

## App v0.1.74, 2026-11-16

**Theme:** the Ask button.

- **An Ask button on every page** when a plugin offers an assistant (the
  Assistant does). On a wide screen it opens a panel beside the page; on a
  tablet the panel sits over it; on a phone it opens a full page. The panel
  remembers whether it was open, and Escape closes it.
- **Plugin screens can stream an action, answer its questions and know who is
  using them** (`host.stream`, `host.respond`, `host.user`).
- Plugin actions meant for everyone (`signed_in`) stay off a plugin's admin
  action list.

Needs core v0.1.110.

### Release matrix

**Tagged:** `v0.1.74` (hc-web-svelte).

---

## hc-plugin-sdk-py v0.5.5, 2026-11-16

- **Who called.** An action's handler gets the verified caller (user, role,
  scopes): `ctx.caller` for a streaming action, a `caller=` keyword for an
  immediate one if the handler accepts it.
- **`RequiresRole.SIGNED_IN`**, for an action anyone signed in may call.
- **REST access from homeCore.** Declare `api_scopes` in the capabilities and
  homeCore sends the plugin a key on every start: `on_api_access`,
  `plugin.api_access` and `wait_for_api_access()`.
- `progress()` and `awaiting_user()` take a `data=` dict, and every stream
  event's timestamp is later than the one before.

### Release matrix

**Tagged:** `v0.5.5` (hc-plugin-sdk-py). Not published to PyPI.

---

## v0.1.110, 2026-11-16

**Theme:** plugins that work for everyone in the house.

### What changed

- **Plugins learn who is asking.** homeCore adds the verified caller (user,
  role, scopes) to every plugin action and replaces any caller a client sends.
- **A plugin action can be open to anyone signed in**, when the plugin declares
  it `signed_in`. Only the person who started such an action, or an admin, can
  read its progress, answer it or cancel it. Every other action still needs an
  admin, as before.
- **A plugin can ask homeCore for API access.** A plugin that lists the access
  it needs gets its own key on every start; the previous key is deleted, and so
  is the key when the plugin is removed. A plugin key can never manage users or
  other keys, and one for a plugin running on the homeCore machine only works
  from that machine. Plugin keys show in the API keys list under their plugin.
- **The Python plugin runtime image is published** with every core release:
  `ghcr.io/homecore-io/hc-runtime-python`, tagged with core's version and
  `latest`. The docker repository has a compose file for it,
  `compose.runtime-python.yml`, and `compose.yml` now publishes the broker
  port, which answers only once the broker is opened to the network.

### Fixed

- A plugin's progress stream no longer drops events that share a timestamp.

### Release matrix

**Tagged:** `v0.1.110` (core). Image `hc-runtime-python:0.1.110`.

---

## hc-plugin-sdk-dotnet v0.4.4, 2026-11-16

- **A stopped plugin's devices go offline at once.** After `ConnectAsync`,
  SIGTERM (how homeCore and a plugin runtime stop a plugin) and Ctrl-C run
  `StopAsync()`: the plugin's `OnStop` (1 second), every registered device
  offline, the plugin offline, a disconnect, and then the process exits.
  Called directly, `StopAsync()` ends `RunAsync()` and leaves the process
  running.

### Release matrix

**Tagged:** `v0.4.4` (hc-plugin-sdk-dotnet). Not published to NuGet.

---

## hc-plugin-sdk-js v0.4.4, 2026-11-16

- **A stopped plugin's devices go offline at once.** Once `run()` is called,
  SIGTERM and Ctrl-C call `stop()`: the plugin's `onStop()` (1 second, may
  return a promise), every registered device offline, the plugin offline, a
  disconnect once those are sent, and then the process exits.

### Release matrix

**Tagged:** `v0.4.4` (hc-plugin-sdk-js). Not published to npm.

---

## hc-zwave v0.1.23, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-zwave-v0.1.23`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-yolink v0.1.22, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-yolink-v0.1.22`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-wled v0.1.26, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-wled-v0.1.26`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-weather v0.1.4, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-weather-v0.1.4`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-thermostat v0.1.23, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.
- Leaving every zone safe now happens in that same step, before its zones
  are marked offline.

### Release matrix

**Tagged:** `hc-thermostat-v0.1.23`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-sonos v0.1.21, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-sonos-v0.1.21`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-roku v0.1.16, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-roku-v0.1.16`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-reolink v0.1.6, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.
- Turning off a siren it started and signing out of each camera now happens
  in that same step, with the sign-outs done at the same time so they fit.

### Release matrix

**Tagged:** `hc-reolink-v0.1.6`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-nuheat v0.1.3, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-nuheat-v0.1.3`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-mysa v0.1.2, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-mysa-v0.1.2`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-lutron v0.1.26, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-lutron-v0.1.26`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-isy v0.1.14, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-isy-v0.1.14`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-hue v0.2.9, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-hue-v0.2.9`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-ecowitt v0.1.26, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-ecowitt-v0.1.26`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## hc-caseta v0.1.17, 2026-11-16

- **Its devices read offline as soon as it stops.** When homeCore stops or
  restarts it, the plugin now marks each of its devices offline, reports
  itself offline and disconnects before it exits. Its devices used to keep
  reading online with their last state until something noticed. Works with
  any core; core v0.1.109 or later also shows the plugin offline at once.

### Release matrix

**Tagged:** `hc-caseta-v0.1.17`. Built on plugin-sdk-rs 0.6.4, whose run loop now
answers SIGTERM and Ctrl-C this way; a plugin's own last steps go in
`with_stop_handler`.

---

## App v0.1.73, 2026-11-15

**Theme:** plugin runtimes, the rest of the way.

- **The Catalog says what a Python plugin needs before you install it.**
  Such plugins are marked "Runs in a Python runtime", and the card says what
  is missing: no runtime yet (with a link to add one), one that hasn't
  connected, one on another architecture, or one that's full. Install stays
  off until a runtime can take it.
- **A plugin limit per runtime.** Set it when adding a runtime or with
  **Change limit** on its card; blank means no limit. A few plugins suit a
  Raspberry Pi; a large server takes many.
- **Outdated runtimes say so**, on their card and in the Catalog before you
  install into one, with what to do: pull the newer image and restart the
  container.

Needs core v0.1.109.

### Release matrix

**Tagged:** `v0.1.73` (hc-web-svelte).

---

## hc-plugin-sdk-py v0.5.4, 2026-11-15

- **A stopped plugin's devices go offline at once.** On SIGTERM (how homeCore
  and a plugin runtime stop a plugin) or Ctrl-C, the SDK runs the plugin's
  `on_stop()` hook, marks every device offline, reports the plugin offline and
  disconnects. They used to keep reading online with their last state.
  `stop()` can also be called directly.

### Release matrix

**Tagged:** `v0.5.4` (hc-plugin-sdk-py). Not published to PyPI.

---

## v0.1.109, 2026-11-15

**Theme:** plugin runtimes you can see into.

### What changed

- **A plugin that says it's going offline reads offline at once**, instead of
  after its heartbeat times out about 90 seconds later. A plugin homeCore
  counts as starting, or that was stopped on purpose, is left as it is.
- **A per-runtime plugin limit.** A full runtime takes no new plugin, and
  install says which one is full; updates to plugins already on it always go
  through. An update now goes to the runtime the plugin already runs on.
- **homeCore says when a runtime is too old**: the oldest it works with is
  0.2.0, the first that connects with a key.
- **The runtime's own page shows logs**: the last 500 lines from the runtime
  and from each plugin, including what a plugin prints before it reaches
  homeCore. A crash notice in homeCore now includes the plugin's last output.
  Passwords and keys are masked.

### Also

- The registry now keeps the newest three versions of each plugin; older
  versions can no longer be installed. Old GitHub releases were pruned the
  same way. Their git tags remain.

### Release matrix

**Tagged:** `v0.1.109` (core). No plugin changes.

---

## App v0.1.72, 2026-11-15

**Theme:** adding a plugin runtime.

- **Settings › Plugins › Runtimes** has a new layout. **Add runtime** asks
  for a name, the language (Python 3.12) and the address the runtime reaches
  homeCore at, filled in from the one you're using. It then shows the
  runtime's **connection key** once, with Copy, the two ways to use it, and
  **Show details**: the homeCore address, broker, username and password, for
  setting a runtime up by hand.
- Each runtime shows whether it has connected, what runs in it, Show details,
  **Reset login** (a new key; the old one stops at once) and **Remove**.
- When homeCore's broker answers only on its own machine, the page says so,
  with a button that opens it to the network and restarts homeCore.
- Copy works on a page served over plain http on the home network.
- The waiting list, codes and tokens for runtimes asking to join are gone.

Needs core v0.1.108.

### Release matrix

**Tagged:** `v0.1.72` (hc-web-svelte).

---

## v0.1.108, 2026-11-15

**Theme:** plugin runtimes you add yourself.

A plugin runtime is a container you run that holds plugins written in Python.
See [Plugin Runtimes](plugins/runtimes.md).

### What changed

- **You add a runtime in homeCore** and paste its key into the runtime,
  instead of the runtime asking to join and waiting for approval. The key
  holds everything the runtime needs; homeCore keeps only a hash of its
  password. Reset login and Remove take effect at once: the runtime is pushed
  off the broker in the same request, and so are its plugins on Remove.
- **The broker accepts the logins homeCore makes.** With `[[broker.clients]]`
  set, the broker used to accept only those, so runtimes and the plugins
  placed on them could not log in. It now also accepts each runtime's login
  and the login in each installed or placed plugin's config, checked when
  they connect. A broker with no `[[broker.clients]]` still asks for no login.
- **You can open the broker to the network from the app.** It sets
  `[broker].host = "0.0.0.0"` and adds a login for homeCore itself if there
  is none.
- **A broker port that is already in use stops homeCore at startup** with an
  error naming the port. It used to run on with no broker, retrying forever
  without starting its API or plugins.
- **SIGTERM works while homeCore waits for its broker.** That wait used to be
  the one place it couldn't be stopped except by killing it.
- A Python runtime image is built from this repo
  (`docker/Dockerfile.runtime-python`). It is not published yet.

### Upgrade

- `[plugin_runtimes]` is now just `enabled`. The old `mode`,
  `whitelist_only` and pending and denial settings are ignored and can be
  deleted.
- Runtimes added under the old joining flow are not carried over. None were
  in use; add them again.

### Release matrix

**Tagged:** `v0.1.108` (core). No plugin or SDK changes this round.

---

## App v0.1.71, 2026-11-15

**Theme:** the iPad.

- **Portrait:** from 761 to 900 px wide, an iPad held upright, the sidebar
  is the rail of icons and pages get the whole width. Home shows three
  columns of rooms and the weather band side by side. Tap Rooms or the
  sidebar button and the sidebar slides over the page; it closes on the
  next tap elsewhere or when you open another page. Your saved sidebar choice on a
  desktop is unchanged.
- **Cameras:** on a screen taller than wide, the live picture runs across
  the top with the snapshots in rows under it. Beside the picture, two
  snapshots across are at least 228 px each, so their names fit, and the
  controls sit right under the picture.
- **Room media bar:** on a tablet, Plays through sits beside its picker,
  so the bar takes two rows instead of three.
- **By touch:** a scene chip's menu button stands beside the chip, since
  there is no hover to bring it up. The small dots menus take a larger
  tap. The Everywhere views scroll as one page, as on a phone. Ctrl K is
  no longer shown in the search bar.
- **Weather band:** the conditions stay on one line.

No core change needed.

### Release matrix

**Tagged:** `v0.1.71` (hc-web-svelte).

---

## hc-plugin-sdk-dotnet v0.4.3, 2026-11-15

- A plugin started by homeCore stops when that homeCore is gone. See core
  v0.1.107. Plugins started any other way are unaffected.

### Release matrix

**Tagged:** `v0.4.3` (hc-plugin-sdk-dotnet). Not published to NuGet.

---

## hc-plugin-sdk-js v0.4.3, 2026-11-15

- A plugin started by homeCore stops when that homeCore is gone. See core
  v0.1.107. Plugins started any other way are unaffected.

### Release matrix

**Tagged:** `v0.4.3` (hc-plugin-sdk-js). Not published to npm.

---

## hc-plugin-sdk-py v0.5.3, 2026-11-15

- A plugin started by homeCore stops when that homeCore is gone. See core
  v0.1.107. Plugins started any other way are unaffected.

### Release matrix

**Tagged:** `v0.5.3` (hc-plugin-sdk-py). Not published to PyPI.

---

## hc-zwave v0.1.22, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.

### Release matrix

**Tagged:** `hc-zwave-v0.1.22`.

---

## hc-yolink v0.1.21, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- The Catalog lists it under Hubs.

### Release matrix

**Tagged:** `hc-yolink-v0.1.21`.

---

## hc-wled v0.1.25, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- Its manifest names its Catalog category.

### Release matrix

**Tagged:** `hc-wled-v0.1.25`.

---

## hc-weather v0.1.3, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- A failed read says why: a refused connection, a timeout and the like,
  where it used to say only "no answer". The address it asked is left out,
  since it holds the house's latitude and longitude.

### Release matrix

**Tagged:** `hc-weather-v0.1.3`.

---

## hc-thermostat v0.1.22, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.

### Release matrix

**Tagged:** `hc-thermostat-v0.1.22`.

---

## hc-sonos v0.1.20, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- Its manifest names its Catalog category.

### Release matrix

**Tagged:** `hc-sonos-v0.1.20`.

---

## hc-roku v0.1.15, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- Its manifest names its Catalog category.

### Release matrix

**Tagged:** `hc-roku-v0.1.15`.

---

## hc-reolink v0.1.5, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.

### Release matrix

**Tagged:** `hc-reolink-v0.1.5`.

---

## hc-nuheat v0.1.2, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- Its manifest names its Catalog category. It is named Nuheat Signature,
  after the thermostats it serves.

### Release matrix

**Tagged:** `hc-nuheat-v0.1.2`.

---

## hc-mysa v0.1.1, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- Its manifest names its Catalog category.

### Release matrix

**Tagged:** `hc-mysa-v0.1.1`.

---

## hc-lutron v0.1.25, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.

### Release matrix

**Tagged:** `hc-lutron-v0.1.25`.

---

## hc-isy v0.1.13, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- Its manifest names its Catalog category.

### Release matrix

**Tagged:** `hc-isy-v0.1.13`.

---

## hc-hue v0.2.8, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.

### Release matrix

**Tagged:** `hc-hue-v0.2.8`.

---

## hc-ecowitt v0.1.25, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.

### Release matrix

**Tagged:** `hc-ecowitt-v0.1.25`.

---

## hc-caseta v0.1.16, 2026-11-15

- **Stops when homeCore does.** If the homeCore that started it is killed
  or crashes, it now exits within a few seconds. It used to keep running
  beside the copy the next homeCore starts, and the two knocked each other
  off the broker every few seconds. Needs core v0.1.107 or later, which
  tells it who started it.
- Its manifest names its Catalog category.

### Release matrix

**Tagged:** `hc-caseta-v0.1.16`.

---

## v0.1.107, 2026-11-15

**Theme:** plugins don't outlive the homeCore that started them.

### What changed

- Core sets `HOMECORE_SUPERVISED` to its own process id on each plugin it
  starts. A plugin built on this round's SDKs watches for that process and
  exits once it is gone. Core already stopped its plugins when it shut
  down normally. This covers core being killed or crashing, after which the
  old plugins used to keep running beside the next core's copies.
- Under systemd the service's plugins are stopped with it anyway; this
  matters most when homeCore is run by hand.

### Upgrade

- Nothing to change. Plugins pick it up as each is updated to its release
  of this round.

### Release matrix

**Tagged:** `v0.1.107` (core).

---

## App v0.1.70, 2026-11-15

- **Home has a weather band.** It shows the current conditions, the next
  24 hours and a three-day forecast, with a link to show more days. It
  works on desktop, tablet and phone layouts.
- **The weather source is a setting.** Settings › System › Units and
  region picks the source: automatic, the weather service, or a single
  outdoor sensor. Temperatures and wind follow the household units. When
  no weather source exists, the band is hidden.
- **The favorites and scenes row fits the screen.** With a mouse or
  trackpad the row wraps onto more lines. On a touch screen it scrolls
  sideways with no scroll bar, and an edge fades only while more items
  lie past it.

No core change needed.

### Release matrix

**Tagged:** `v0.1.70` (hc-web-svelte).

---

## hc-reolink v0.1.4, 2026-11-14

- **Spotlights follow the camera.** A spotlight turned on or off by
  anything other than homeCore (the camera's own motion lighting or
  schedule, its timer, Reolink's app) now shows in homeCore within a
  second or two: the plugin listens for the camera's light message on the
  push connection, as it already did for sirens. Each spotlight is also
  read again with every poll, every 30 s while push is up, as a backstop.

### Release matrix

**Tagged:** `hc-reolink-v0.1.4`.

---

## App v0.1.69, 2026-11-14

- **Scenes is in the gear menu,** between Devices and Plugins, so the new
  Scenes page is one click from anywhere. No core change needed.

### Release matrix

**Tagged:** `v0.1.69` (hc-web-svelte).

---

## App v0.1.68, 2026-11-14

**Theme:** every scene in one place, and the ones you choose on Home.

### What you'll notice

- **Settings › Scenes lists every scene.** homeCore's own and every
  plugin's (Lutron phantom buttons and keypad scenes, Hue, Caséta), the
  way Devices lists devices: search by name, room or what provides it,
  filters for On Home, Active and No room, a From picker, and every
  column sorts. From says what provides each one, such as "Lutron ·
  Phantom button 78". A Hue scene that several rooms share is one row
  that opens to list each room's copy. Select several to put them on
  Home, take them off, or move them to a room. New scene, Export and
  Import are still here.
- **A scenes row on Home.** The scenes you choose sit next to "Every
  light off", in your order. One tap runs a scene. A scene that can tell
  when it's active, like a keypad LED, lights up while it is. On a phone the row is
  two across.
- **Yours or the house's.** Edit on the row sets the house's row
  (Everyone) or your own (Just me), which follows you to every screen you
  sign in to. Reorder by dragging or with the arrows, remove one, or add
  any scene, Hue rooms included.

### Release matrix

**Tagged:** `v0.1.68` (hc-web-svelte).

### Upgrade notes

- No core change needed. The rows are kept with the app's household and
  personal settings. Classic and Lit keep their own Scenes & modes section
  on Home.

---

## App v0.1.67, 2026-11-14

**Theme:** update every plugin at once.

### What you'll notice

- **Update all.** With two or more plugin updates waiting, Settings ›
  Plugins offers Update all. It lists each plugin with its current and
  new version first, then updates them one at a time so they don't all
  restart together. A plugin on a plugin runtime stays there. One that
  fails doesn't stop the rest, and the page says how each went.

### Release matrix

**Tagged:** `v0.1.67` (hc-web-svelte).

### Upgrade notes

- No core change needed. Works with core v0.1.106.

---

## App v0.1.66, 2026-11-14

**Theme:** choose which devices count for security, and a few readability fixes.

### What you'll notice

- **Security is your choice, per device.** A device's page has a new
  Security setting under Identity: as its type says (locks, doors and
  windows count), Counts for security, or Not for security. It is kept in
  homeCore, so every screen and app sees the same choice. An interior door
  set to Not for security leaves Everywhere › Security, the sidebar's count,
  its room's header and tile, and Home's list of what needs a look. It
  stays on its room's tabs and in rules.
- **Anything can be watched.** A motion sensor, a gate contact or a shed
  light set to Counts for security shows with the locks and doors, and
  needs a look while it is active (motion, open, wet or on) or offline.
- **Quicker from Security.** Each pill in Everywhere › Security has a ⋯
  menu with Not for security, for people who can edit devices.
- **Easier to read.** A keypad's unnamed buttons and the red Shut off and
  Close buttons are darker. On a phone in Classic or Lit, the glow at the
  top of Everywhere reaches the screen's edges.

### Release matrix

**Tagged:** `v0.1.66` (hc-web-svelte).

### Upgrade notes

- Needs core v0.1.106 for the Security setting. With an older core the
  setting can't be saved and everything counts by type, as before.

---

## v0.1.106, 2026-11-14

**Theme:** a security choice on every device.

### What changed

- Devices have a `security` field: absent follows the device's type,
  `true` counts it for security, `false` never counts it. Set it with
  `PATCH /api/v1/devices/{id}` and `{"security": true | false | null}`;
  `null` clears it. Any other value gets 422. Plugins re-registering a
  device never change it, and live clients hear the change as
  `device_metadata_changed`.

### Release matrix

**Tagged:** `v0.1.106` (core).

---

## hc-weather v0.1.2, 2026-11-14

- Its readings are read only. They were marked writable because the
  schema was built on a default that allows writes.

---

## hc-ecowitt v0.1.24, 2026-11-14

- Every reading has a proper name: UV index, Dew point, Rain today,
  PM2.5, Wind gust, and the gateway's settings, which used to show as
  raw keys like "Uvi". The UV index no longer claims a unit.
- Messages, action descriptions and the plugin page no longer use long
  dashes.

---

## hc-thermostat v0.1.21, 2026-11-14

- Yes/no readings read positively: Readings current or missing, Switch
  connection online or offline, Switch report confirmed or waiting.
  Attribute names and values are unchanged, so rules keep working.
- Reasons, messages and the plugin page no longer use long dashes, for
  example "Waiting (short-cycle guard)" and "Off: no reading".

---

## v0.1.105, 2026-11-14

**Theme:** small API corrections.

### What changed

- Plugins that aren't running now report their installed version when
  core can tell it from the install record or the version folder, so the
  Catalog can say what's installed. A plugin configured by hand outside
  an install folder still reports none.
- Every automation endpoint answers 404 for a rule that doesn't exist.
  Before, saving one answered 422, its history 503 and resuming it 200. An id
  that isn't one gets a JSON 400.

### Release matrix

**Tagged:** `v0.1.105` (core).

---

## App v0.1.65, 2026-11-14

**Theme:** settings where you expect them, and plainer wording.

### What you'll notice

- **The gear and your picture are on every page.** In the Console look,
  Settings and Me now open in the same frame as Home, so the gear
  (household settings) and your picture (your own settings) stay at the
  top right everywhere. Settings and You are gone from the foot of the
  sidebar. On a phone, Settings keeps the tab bar.
- **Everywhere's On keeps Room on's choice.** Turning a room's lights on
  from Everywhere brings back only the lights that were on, as Room on
  does, instead of turning on every other light in the room too.
- **Plugins follow core's rules.** The Catalog needs only the right to
  manage plugins, and a plugin's admin actions need that right and the
  admin role, which is what core checks.
- **Signing out starts clean.** The next person to sign in on the same
  screen no longer sees the last person's settings on Me. Changing your
  password signs you out the same way.
- **Wording.** Labels, hints and messages no longer use long dashes. For
  example, the settings search reads "Find a setting: backup, port,
  pushover", and a paused speaker shows "Paused: ALT Radio".

### Release matrix

**Tagged:** `v0.1.65` (hc-web-svelte).

### Upgrade notes

- No core change needed. Works with core v0.1.104.

---

## App v0.1.64, 2026-11-14

**Theme:** a deep check of the whole app: counts that agree, the phone
layout refined, the light theme readable, Settings honest about what it
knows, and the keyboard.

### What you'll notice

- **Counts agree everywhere.** Home, the sidebar, room headers and
  Everywhere use one rule for lights, one for what's playing and one for
  security. A camera's spotlight isn't a light: Room on, Room off and All
  off leave it alone, and Lit shows it with its camera. An offline light
  counts as off. An unlocked lock is called unlocked, not open.
- **Temperatures.** Readings already in °F are no longer converted a second
  time in Lit, charts and the weather's feels-like. A room's temperature
  comes from its air readers only, never a leak sensor, freezer probe or
  heated floor. Home leaves out an outside temperature that hasn't been
  reported in the last hour.
- **No more blank page at start.** The app shows the homeCore mark and
  Opening homeCore… until it is ready, and asks a busy core again before
  sending anyone to sign in. Leaving Cameras no longer leaves core busy:
  events and stills load a few at a time and only near the screen.
- **On a phone:** Back closes an open sheet. The Media tab is one column.
  The You sheet shows only what a phone uses, and Picture and Me open in
  the phone layout. A room keeps up to seven switches on its Lights tab.
  Every control is at least 44 pixels.
- **Light theme.** Green, blue, amber and purple status text is darker in
  the light theme, so Locked, Closed, humidity, No room, cooling and
  Playing are easy to read. The red alert buttons have white words.
- **Settings.** Pages say Loading… while they load instead of claiming
  homeCore is too old, and say why when a request is refused. The Catalog
  says when an installed version is unknown. System counts plugins that
  need a look instead of saying All well. A plugin turned off but still
  running says so. Admin pages show only what the sign-in can use.
- **Keyboard and screen readers.** Every page has its own tab title, a
  Skip to content link, and focus on the page after moving. Menus close
  with Escape and return focus. Room tabs take Home and End. Search is a
  proper combobox.
- **Classic and Lit** have an Everywhere group in the sidebar. Lit says
  Couldn't send when a command fails, and uses its own scene buttons.
- **Smaller things.** "No room" is the one name for devices in no room.
  Names that repeat are told apart, as in Test Door (44). Weather readings
  are read only, with an empty state when the service has sent nothing. An
  off light says Off. A paused timer offers Resume. Long names wrap to two
  lines.

### Release matrix

**Tagged:** `v0.1.64` (hc-web-svelte).

### Upgrade notes

- Works best with core v0.1.104, which leaves camera spotlights out of
  Room on and Room off.

---

## hc-ecowitt v0.1.23, 2026-11-14

### What you'll notice

- The station's panel and cards label each reading in the unit it was
  written in, then show it in your units. A station still holding °F, mph
  and inHg from an older plugin version reads 57.7°F, not 57.7 °C, and its
  wind and pressure show instead of m/s and a dash.

### Release matrix

**Tagged:** `hc-ecowitt-v0.1.23`.

---

## v0.1.104, 2026-11-14

### What you'll notice

- Room on and Room off leave a camera's spotlight alone, wherever the
  camera is, so turning on a room never lights its cameras' floodlights.

### Release matrix

**Tagged:** `v0.1.104` (core).

### Upgrade notes

- None.

---

## App v0.1.63, 2026-11-13

**Theme:** the console on a phone.

### What you'll notice

- **A phone layout for the Console look.** On a screen narrower than 700
  pixels, the console switches to a layout made for one hand. Four tabs
  along the bottom: Home, Rooms, Everywhere and Cameras. Your picture at the
  top right opens your own settings in a sheet.
- **Home** greets you with the date and the outside temperature, lists what
  needs attention with a button to fix each one, then your favorites and
  every room as a lit tile, two across.
- **A room** opens with its picture lit by its lights, then Room on and Room
  off, your favorites and the tabs as chips. The chips follow the room's
  Customize choices. The room's audio sits in a slim bar at the bottom that
  opens into a sheet. The ⋯ button has Previous room and Next room.
- **A sheet for each lamp.** Tap a lamp's name for a brightness bar, a warm
  to cool strip, its scenes and Where it shows. Tap All for the same sheet
  for the whole group. Swipe down or press Escape to close it.
- **Everywhere** puts its five views behind a segmented control.
- **Cameras** shows one camera live on top, snapshots of the others two
  across, and the day's events below.
- Everything you tap on the phone layout is at least 44 pixels.

### Known limits

- Customize needs a screen at least 700 wide; the phone says so.
- A room's Cameras tab on the phone leaves out spotlight, siren and PTZ;
  they're in each camera's Details.
- Edit, search and the per-screen "opens on a room" setting aren't on the
  phone yet.

### Release matrix

**Tagged:** `v0.1.63` (hc-web-svelte).

### Upgrade notes

- None. Desktop screens and the Lit and Classic looks are unchanged.

---

## App v0.1.62, 2026-11-12

**Theme:** a Hue scene in one lamp, and keypad buttons by name.

### What you'll notice

- **A scene for one lamp.** In a room's Lights tab, tap a Hue lamp's label
  under its fader to select it. The scenes line then reads "Scene for Floor
  Lamp", and a scene chip gives that lamp only its part of the scene. A chip
  is grayed out when the scene doesn't set that lamp. With All selected, a
  chip runs the whole scene as before.
- **Which scene is on.** The scenes line names the scene the group shows, and
  its chip is outlined. A lamp showing a different scene has the name under
  its label. Chips are colored from the scene's own colors where Hue reports
  them.
- **Keypad buttons show their names.** A drawn Lutron keypad shows each
  button's name: the household's own, else the engraving. People who can
  change devices get **Rename buttons**: type a name, or clear it to go back
  to the engraving.
- **The bathroom drawing** now looks like a bathroom: an oval mirror, sink,
  toilet, towel, shower and tub.

### Release matrix

**Tagged:** `v0.1.62` (hc-web-svelte). Released the same day:
`hc-hue-v0.2.7`, `hc-lutron-v0.1.24`.

### Upgrade notes

- One-lamp scenes need hc-hue v0.2.7, and keypad names and renaming need
  hc-lutron v0.1.24. With older plugins the console works as before.

---

## hc-lutron v0.1.24, 2026-11-12

**Theme:** name your keypad buttons.

### What you'll notice

- **Every keypad, Pico and VCRX publishes `button_names`,** each button's
  name keyed by its number. A name is the household's own label if one is
  set, else the engraving from the DbXML import, else what the button does
  ("Lower", "On").
- **Anyone who can use the device can rename a button** with
  `{"action": "set_button_name", "button": 1, "name": "Movie"}`. An empty
  name goes back to the engraving. Names are kept in the plugin's saved
  state, so one rename never overwrites another, and nothing is sent to the
  repeater.
- `available_buttons`, the button display names and `last_button_name` use
  the same names.

### Release matrix

**Tagged:** `hc-lutron-v0.1.24`. Released the same day: `hc-hue-v0.2.7`,
app `v0.1.62`.

### Upgrade notes

- Nothing to change. Keypads already known get the new action after the
  plugin restarts on upgrade.

---

## hc-hue v0.2.7, 2026-11-12

**Theme:** scenes light by light.

### What you'll notice

- **A scene says what it sets each light to.** Scene devices have a `lights`
  attribute listing, for each light, on or off, brightness, color temperature
  (kelvin), color and effect, with only what the scene sets.
- **One light's part of a scene:** a light's new `apply_scene` action,
  `{"action": "apply_scene", "scene_id": "<scene>"}`, sends that light only
  what the scene sets for it. `transition_ms` is optional.
- **Which scene a light shows.** Each light reports `scene` and `scene_name`
  when its state matches a scene's setting for it, and null otherwise. Rooms
  and zones report their active scene the same way. Matching allows small
  differences in brightness and color.

### Release matrix

**Tagged:** `hc-hue-v0.2.7`. Released the same day: `hc-lutron-v0.1.24`,
app `v0.1.62`.

### Upgrade notes

- Nothing to change. Lights already known get `apply_scene` after the plugin
  restarts on upgrade.

---

## App v0.1.61, 2026-11-12

**Theme:** customize a room in the Console look, give it a photo, and pick
your own picture.

### What you'll notice

- **Customize a room.** A Customize button in each room's header (or
  "Customize the room" in your name menu) shows the room with dashed outlines
  on what you can change:
  - favorites: reorder, unpin, or add more with Pin a favorite
  - tabs: reorder, hide, and star the one the room opens on
  - the Lights tab: reorder its columns and hide single lights or switches
  - room audio, the room picture, header pills and your control styles, in
    a side panel

  **Just me** changes only what you see. **Everyone** changes it for the
  household and needs the right to change household settings. Your own
  changes win over the household's. Undo works on every change until Done,
  and each layer has a button to go back to where it started. Items move by
  dragging, with their arrow buttons, or with the arrow keys.
- **Header pills** for camera events are now chosen in Customize. The old
  pills button in the room header became the Customize button.
- **Room photos.** A room's picture can be a photo instead of the drawing.
  It fills the header and the room's Home tile, and each light glows on it
  when it's on. Light spots start where the drawing had them. Move a spot by
  picking it and clicking the photo, or with the arrow keys, and pick its
  device and glow size. A drawing's spots can be linked to a device by hand
  too. Photos are kept in the app's picture library, never in core.
- **Your picture.** You › Picture offers a photo, initials on a color (the
  default) or an icon on a color. It shows in the toolbar, People, rule
  history, a device's recent activity, and Customize. Others see only your
  picture and name.
- **The ⋯ placement picker** now also reaches scene chips, the camera
  snapshots below the big camera, a big door's sensor that has an opener, and
  a thermostat's run switch.

### Release matrix

**Tagged:** `v0.1.61` (hc-web-svelte).

### Upgrade notes

None. Works with core v0.1.103. Room photos and pictures use the app's
existing data directory (`HC_DATA_DIR`).

---

## App v0.1.60, 2026-11-12

**Theme:** the Console look gets its Home page, Everywhere views and room
pictures, and you choose where each device shows.

### What you'll notice

- **Home in the Console look.** Your rooms are tiles lit as their lights are,
  in a fixed order, with what needs attention at the top. An open or offline
  lock or door counts as needing attention. Your favorites row is Every light
  off plus your own favorites. How many things are playing links to
  Everywhere › Media.
- **Everywhere › Lights, Media, Climate, Security and Water** are built. Lights
  counts the same lights Home does, including switches named as lights. The
  sidebar shows each view's status, such as "2 open" or "1 offline".
- **A room's header shows its drawing** across the whole header, lit by its
  lights. The header's light count includes switches named as lights.
- **Fans off** turns every fan off at once. Water shutoff still asks first.
- **A homeCore virtual switch is a switch,** whatever it's called. A virtual
  switch named "Garage Door" no longer shows as a door, and one named "Porch
  Light" is no longer counted as a light.
- **Timers show as small countdown clocks** with the time left, plus Start and
  Cancel.
- **Switches and timers as Rows or Tiles.** Each person chooses this in the
  menu under their name. Rows is the default.
- **Put any device on any tab.** The ⋯ beside a device in a room picks its
  room and its tab, and Put back returns it to where it sorts by itself. A
  moved device shows "moved here". The same choice is on the device's page in
  Settings › Devices, as Console tab. The choice applies to the whole
  household, and only people who can change the household's console settings
  see the ⋯.
- Long switch names take a second line instead of being cut short.

### Release matrix

**Tagged:** `v0.1.60` (hc-web-svelte).

### Upgrade notes

None. Works with core v0.1.103.

---

## App v0.1.59, 2026-11-12

**Theme:** the Console look, rooms first.

### What you'll notice

- **A third built-in look, Console.** It puts the app in its own frame for a
  desktop or wall screen: a toolbar, a sidebar of Everywhere views and your
  rooms, and each room's devices in tabs. It's dark unless you chose light.
  Each person picks their own sidebar, fader style and switch style, from six
  styles.
- **Lights** shows faders by group, sized to the window, with scene chips
  (past two lines they fold behind All), switches and keypads beside them.
  **Room on** and **Room off** are in each room's header.
- **Media** shows each screen with its apps and remote, then its speakers led
  by their artwork. Four or more speakers get a mixer. A room's audio sits
  along the bottom of the console.
- **Climate, Doors, Water, Sensors and Switches** tabs. A thermostat's switch
  sits with it in Climate. A water valve driven by a relay reads shut when the
  relay is on. Switches are grouped by where they come from, show their power
  draw where they report it, and have All on and All off.
- **Cameras.** Everywhere › Cameras is a camera wall: live video for the
  camera you pick, snapshots of the others and a paged strip of recent events.
  A room with cameras gets a Cameras tab, with the selected camera large and
  the others in a roll below. A camera's events can be pills in a room's
  header or on Home. Video plays only while it's on screen. Controls cover
  spotlight, PTZ and siren. Sounding the siren asks first, and stopping it
  doesn't.
- **Rules can use Room on and Room off** as steps, with a room picker.

Still to come in the Console look: its own Home page (for now Home is the
page the other looks have) and Everywhere › Lights, Media, Climate, Security
and Water, which show as coming soon.

The Console look is built for screens at least 1280 wide. Other looks are
unchanged.

### Release matrix

**Tagged:** `v0.1.59` (hc-web-svelte). Released the same day:
`hc-reolink-v0.1.3`.

### Upgrade notes

- Room on and Room off, in rooms and in rules, need core v0.1.103.
- Live camera video needs `HC_GO2RTC_URL` on the app's container, as on the
  [Reolink page](plugins/reolink#screens-and-cards). The Stop button for a siren needs
  hc-reolink v0.1.3; with an older plugin a siren can't be stopped.

---

## hc-reolink v0.1.3, 2026-11-12

**Theme:** sirens you can stop.

### What you'll notice

- **A siren sounds until you turn it off.** `{"on": true}` used to play the
  siren three times, and `{"on": false}` did nothing. Now on starts it and off
  stops it, using Reolink's manual mode, the same way Home Assistant's
  Reolink library does.
- **It stops itself.** A siren that's been on for `siren_max_secs` (60 seconds
  unless changed, 5 to 600) is turned off, and so is any siren still sounding
  when the plugin stops. A stop the camera refuses is tried again, and the
  siren keeps reading on until a stop succeeds.
- **`on` shows what the camera says.** Where a camera pushes its siren's
  status, the plugin publishes it as it comes.
- **The camera panel's siren button stops a sounding siren** without asking.
  Sounding one still asks first.
- The `sound` action still plays the siren a few times. Firmware that refuses
  the manual mode gets that instead when the siren is turned on.

### Release matrix

**Tagged:** `hc-reolink-v0.1.3`. Released the same day: app `v0.1.59`.

### Upgrade notes

- New setting `siren_max_secs` (default 60). Nothing to change unless you
  want sirens to sound longer or shorter.
- Rules that turned a siren on expecting three short plays now sound it until
  it's turned off or the time limit passes. Use the `sound` action for the
  old behavior.

---

## v0.1.103, 2026-11-11

**Theme:** Room on and Room off.

### What you'll notice

- **Room off remembers the room.** `POST /api/v1/areas/{id}/off` saves which
  of the room's lights are on, at what level and color, and any Hue scene
  that's active, then turns them all off. `POST /api/v1/areas/{id}/on` brings
  it back: the scene as a scene, then the lights it doesn't cover. Lights that
  were off stay off. With nothing saved, every light comes on full.
- **What counts as a light:** every light in the room, plus switches you've
  marked as lights in the app. Hue's room groups aren't counted twice.
- **The saved state lasts.** It survives a restart and a hand change. Room off
  replaces it only when at least one light is on, so pressing Room off twice
  doesn't lose it. `GET /api/v1/areas/{id}/saved-lights` shows what's saved.
  Deleting a room drops its saved state; merging rooms combines them.
- **Rules can do it too,** with the new Room on and Room off actions, which
  name a room by its name, id or slug.
- **Each press is logged** as a `room_lights_changed` event and in the audit
  log (`area.lights_on`, `area.lights_off`).
- **Every device says which room it's in.** Device JSON from the API and the
  live stream now has a `room` field: the room you set by hand, otherwise the
  one the plugin reports. `area` and `area_override` are unchanged.

### Release matrix

**Tagged:** `v0.1.103` (homecore).

### Upgrade notes

- Nothing to change. The app's Room on and Room off buttons come with the
  Console look in a later app release. Until then, Room on and Room off
  are available through the API and rules.

---

## App v0.1.58, 2026-11-11

**Theme:** temperatures in the household's unit.

### What you'll notice

- **The household picks a temperature unit.** Settings › System has a new
  Units and region card: Each browser's, °F or °C. Everyone reads in that
  unit until they pick their own, and alert messages use it too. Each
  browser's keeps today's behavior: the browser's language decides, so
  English (US) reads °F. Only an admin can change it. Needs core v0.1.102;
  with an older core, the card cannot save and each browser decides.
- **Your own choice still wins.** On your own settings page, the units
  section says when your temperatures are following the household's unit.
- **A thermostat with no unit shows its number as sent.** It used to take an
  unlabeled setpoint for °C and convert it. It now shows the number with a
  plain "°".

### Release matrix

**Tagged:** `v0.1.58` (hc-web-svelte). Released the same day: core
`v0.1.102`, `hc-zwave-v0.1.21`, `hc-thermostat-v0.1.20`.

### Upgrade notes

- Nothing to change.

---

## hc-thermostat v0.1.20, 2026-11-11

**Theme:** a sensor in °F is read as °F.

### What you'll notice

- **A thermostat checks its sensor's unit.** It used to take every reading
  as °C, so a sensor reporting 77 °F looked far too hot. It now reads the
  sensor's declared unit and converts °F (or kelvin) before comparing it
  with the setpoint. Sensors that already report °C, which is all current
  plugins, behave as before.

### Release matrix

**Tagged:** `hc-thermostat-v0.1.20`. Released the same day: core `v0.1.102`,
`hc-zwave-v0.1.21`.

### Upgrade notes

- Nothing to change.

---

## hc-zwave v0.1.21, 2026-11-11

**Theme:** every Z-Wave temperature is °C.

### What you'll notice

- **Thermostats and sensors that report in °F read right.** A setpoint or
  temperature without a standard name (the ones that appear as `cc67_…` and
  `cc49_…`) used to pass through in whatever scale the device used, with no
  unit, so a °F thermostat's 68 could be taken for 68 °C. The plugin now
  converts these to °C from the device's own scale and says °C in the schema.

### Release matrix

**Tagged:** `hc-zwave-v0.1.21`. Released the same day: core `v0.1.102`.

### Upgrade notes

- Nothing to change.

---

## v0.1.102, 2026-11-11

**Theme:** every temperature is °C inside homeCore, and the household has a unit.

### What you'll notice

- **A household temperature unit.** An admin can set °F or °C for the whole
  house, or leave it unset. It's what everyone reads in until they pick their
  own, and what alert messages use: an alert now reads "temperature above
  14 °F" in the household's unit instead of a bare "-10". Read and change it
  with `GET` and `PUT /api/v1/system/temperature-unit`. `chosen` is false
  while it's unset; alert text then uses °C, and the app goes by each
  browser's language. `PUT` with `null` clears it. The app's System page
  sets it from app v0.1.58.
- **Readings in °F or K are stored in °C.** Every plugin is meant to send °C.
  If one sends °F or kelvin, and says so in its schema or in a
  `<name>_unit` value beside the reading, core converts it before storing it.
  Rules, history and every screen then see °C. Each conversion is listed in
  `GET /api/v1/system/vocabulary-check` under `conversions`, and as a `unit`
  finding, so the plugin can be fixed. A temperature with no unit at all is a
  finding too.
- **Plugin SDK:** a plugin can follow another device's schema
  (`subscribe_schema`), which is how a thermostat learns its sensor's unit.
  The SDK's conformance checks now include temperatures.

### Release matrix

**Tagged:** `v0.1.102` (homecore). Plugins whose behavior changed ship on
their own tags: hc-zwave v0.1.21 and hc-thermostat v0.1.20.

### Upgrade notes

- Nothing to change. Leave the household unit unset to keep today's
  behavior, where each browser's language decides.
- Optional, in `homecore.toml`: `temperature_unit = "°F"` under
  `[location]`. The System page writes the same line.

---

## App v0.1.57, 2026-11-10

**Theme:** less empty space.

### What you'll notice

- **Pages take only the room their cards need,** in every look. A page used
  to be laid out in rows of a fixed height, so a section title held a whole
  row, the room's header and an empty "needs attention" card held several,
  and the column beside the main one waited for its rows. Each card now sits
  right under whatever is above it in its columns, at the height it's drawn.
  Cards side by side in a section end level. While you arrange a page, the
  grid of cells comes back, so dragging and sizing work as before.
- **Switches sit on the page like lights and scenes.** The box with a border
  around them is gone.
- **A stack is no taller than what it holds.**
- **The sidebar's rows are closer together.**
- **A player's card has no Remote button under it.** Open the card for its
  details, which hold the remote.

### Release matrix

**Tagged:** `v0.1.57` (hc-web-svelte).

### Upgrade notes

- Nothing to change.

---

## v0.1.101, 2026-11-10

**Theme:** a plugin that isn't working never looks like it is.

### What you'll notice

- **A plugin is "Running" only once it has been heard from.** Before, a
  plugin showed as running as soon as a registration for it arrived, even
  a saved copy from its last run. A plugin that started but never connected
  looked fine, with no log line and no alert. On one house, Lutron and
  Caséta sat like that for an hour after an upgrade: their screens were
  gone and their scenes did nothing.
- **A plugin that doesn't connect is restarted, and says why.** If one
  hasn't sent a heartbeat within 2 minutes of starting, or goes 5 minutes
  without one, homeCore logs its last output, shows it as **Not
  responding** and starts it again. It stays "Not responding" until it is
  heard from.
- **What a plugin prints before it connects is in its log.** Those lines
  used to reach only the container's console (`docker logs`). They now show
  on the plugin's Log tab and in Settings › Logs.
- **A plugin that is down raises an alert.** After a minute exited or not
  responding, an alert says so, for example "Lutron isn't running: started,
  but hasn't connected to homeCore". It goes wherever offline alerts go. A
  plugin someone stopped isn't down.

The app shows "Not responding" from v0.1.56 on.

### Release matrix

**Tagged:** `v0.1.101`. Released the same day: app `v0.1.56`.

### Upgrade notes

- Nothing to change. A plugin built on an SDK without heartbeats would now
  be restarted every two minutes; every homeCore SDK has sent them since
  the management protocol arrived.

---

## App v0.1.56, 2026-11-10

**Theme:** pages without gaps.

### What you'll notice

- **Pages pack their columns.** Once a page had been rearranged, its cards
  kept their saved places even after those went stale. A section that now
  sits above the grid (Needs attention) left an empty band, and cards saved
  beside the doors sat above their own column's title, pushing that whole
  column down. Each card now sits right under whatever is above it in its
  columns, and a side column's cards follow their title. Columns and order
  are kept.
- **A running timer counts down every second.** "6:23 left" used to stand
  still for half a minute at a time.
- **A plugin that isn't responding says so** on the Plugins page: "Not
  responding, restarting it" (homeCore v0.1.101).

### Release matrix

**Tagged:** `v0.1.56` (hc-web-svelte). Released the same day: homeCore `v0.1.101`.

### Upgrade notes

- Nothing to change. A page with a very tall card across both columns keeps
  the room beside it.

---

## App v0.1.55, 2026-11-10

**Theme:** a plugin's log that says what went wrong, and tabs that survive an upgrade.

Needs nothing new from homeCore.

### What you'll notice

- **A plugin's Log tab shows each line's details.** It used to print only
  the message, so a line like "can't connect" didn't say which camera or why.
  The details now follow the message, as `host: driveway`,
  `error: ...`. Settings › Logs already showed them when you clicked a
  line.
- **A tab left open across an upgrade loads the new app.** It used to keep
  running the old one, and buttons whose code loads when first pressed, such
  as Style and Add, did nothing. Now the page reloads itself the first time
  that happens.

### Release matrix

**Tagged:** `v0.1.55` (hc-web-svelte). Released the same day: `hc-reolink-v0.1.2`.

### Upgrade notes

- Nothing to change.

---

## hc-reolink v0.1.2, 2026-11-10

**Theme:** one Duo, and errors you can act on.

### What you'll notice

- **A camera on its own is always one camera.** A Duo joins its lenses into
  one picture, but a camera that reported two channels used to become a
  camera per lens. Now it's one camera with one spotlight and siren. The
  Duo 3 was already one camera; this covers models that report two
  channels.
- **"can't connect" says why.** The error names the address and whether it
  timed out or was refused, and says to try the row's HTTPS switch. Before,
  it said only "not answering".
- **The go2rtc stream fields explain what names to put in.** The
  [Reolink page](plugins/reolink#live-video) has the full walkthrough with
  a go2rtc.yaml example.

Seeing an error's details on the plugin's own Log tab needs app v0.1.55.

### Release matrix

**Tagged:** `hc-reolink-v0.1.2`. Released the same day: app `v0.1.55`.

### Upgrade notes

- A standalone camera that was split per lens loses its `_1` and `_2`
  devices and gets one `reolink_<name>` device instead. Point any rules or
  cards that used the per-lens devices at the new one.

---

## App v0.1.54, 2026-11-09

**Theme:** plugin settings that keep what you type.

Needs nothing new from homeCore.

### What you'll notice

- **A plugin's settings page no longer resets while it sits open.** Every
  half minute or so it threw away whatever you were typing, as if the
  plugin had restarted. It hadn't; the page misread a heartbeat as a
  restart. Now only a real restart reloads the form.
- **Rows in a plugin's settings explain themselves.** Each field in a row
  (a Reolink camera's ports, say) shows its help underneath, and fields
  that don't apply stay out of the way until they do.

### Release matrix

**Tagged:** app `v0.1.54`. Released the same day: homeCore `v0.1.100` and
`hc-reolink-v0.1.1`.

### Upgrade notes

- Nothing to change.

---

## hc-reolink v0.1.1, 2026-11-09

**Theme:** a settings page that says what it wants.

### What you'll notice

- **A new camera or NVR row starts filled in** with what the plugin uses
  anyway: user name `admin`, HTTPS on, RTSP port 554, push port 9000.
- **Every field says what it's for,** with examples for the name, the
  address and go2rtc's address. Usually only the name, address, user name
  and password need filling in.
- **The go2rtc stream lists appear only when you need them,** when "Add the
  cameras' streams to go2rtc" is off.
- **Each row is titled by its name.**

Field help inside a row needs app v0.1.54; with an older app the defaults
still show.

### Release matrix

**Tagged:** `hc-reolink-v0.1.1`. Released the same day: homeCore
`v0.1.100` and app `v0.1.54`.

### Upgrade notes

- Nothing to change. A camera's name still makes its device ids, so
  renaming a row later gives its cameras new ids, as before.

---

## v0.1.100, 2026-11-09

**Theme:** a health check, and a steady start time for plugins.

### What you'll notice

- **The container has a health check.** Docker asks homeCore's
  `/api/v1/health` every 30 seconds and shows the container as healthy or
  not, as it already did for the app.
- **A plugin's start time holds still.** homeCore worked it out afresh from
  each heartbeat, so it moved by a fraction of a second every time, and the
  app took that for a restart. It now changes only when the plugin
  restarts.
- **The image is now based on Alpine 3.24.4.** v0.1.99's image already had
  its fixed packages (OpenSSH and apk-tools), and OpenSSH isn't in the
  image.

### Release matrix

**Tagged:** `v0.1.100` (core). Released the same day: `hc-reolink-v0.1.1`
and app `v0.1.54`.

### Upgrade notes

- **If you moved homeCore off port 8080**, the built-in health check asks
  8080 and will report unhealthy. Give the `homecore` service its own
  `healthcheck:` in compose with your port; it replaces the built-in one.

---

## App v0.1.53, 2026-11-08

**Theme:** cameras, and pictures that upload again.

Live video needs go2rtc and `HC_GO2RTC_URL` (below). Pictures with a
notification need homeCore v0.1.99.

### What you'll notice

- **Pictures and videos upload again.** In the Docker image of v0.1.52, a
  picture over 8 MB and nearly every video failed to upload. They now go up
  to the limits v0.1.52 promised: 20 MB for a picture, 200 MB for a video.
- **Cameras.** A camera's card is large by default and plays live, or shows
  its newest snapshot. In Lit, cameras get a Cameras section of their own in
  each room. Cameras come from the [Reolink](./plugins/reolink) plugin.
- **A notification can carry a picture.** A Notify step in the rule editor
  has **With a picture from**: choose a camera, and a fresh snapshot goes
  with the message to Telegram, Pushover or email.
- **A doorbell rings.** The rule editor offers "Front door doorbell rings"
  as a moment, for a camera with a doorbell.
- **The backup holds your pictures.** Settings › Data now saves a `.tar` with
  the app's settings and pages and every picture and video. Putting one back
  adds the pictures this app doesn't have and leaves the ones it has alone.
  A `.json` backup from before still restores.
- **A display at rest shows the temperature outside**, beside the date, from
  your weather station.
- **Deleting a display deletes its settings** in the app too. Settings ›
  Displays clears out settings left behind by displays deleted before.
- **The picture picker's "where it sits" squares** are easy to see in both
  light and dark.
- **Settings forms:** a list inside a table row (an NVR's stream names, say)
  takes the row's full width, and a password field you're typing into for
  the first time stays open.

### Release matrix

**Tagged:** app `v0.1.53`. Released the same day: homeCore `v0.1.99` and
`hc-reolink-v0.1.0`.

### Upgrade notes

- **Live video:** set `HC_GO2RTC_URL` on the app's container to your
  go2rtc's address as the app reaches it (for example
  `http://127.0.0.1:1984` on host networking). The app plays video from its
  own address at `/video`, only for people signed in, and passes on only
  go2rtc's addresses for watching. Without it, cameras show snapshots.
- A backup made with v0.1.52 or earlier holds no pictures. Make a new one
  after upgrading.

---

## hc-reolink v0.1.0, 2026-11-08

**Theme:** Reolink cameras, NVRs and Home Hubs.

Needs homeCore v0.1.99 for the camera detections and pictures in
notifications, and app v0.1.53 for live video and the Cameras card.

### What you'll notice

- **Cameras on their own, and NVRs or Home Hubs** with their cameras as
  channels. A two-lens camera (a Duo) is a camera per lens.
- **Detections as they happen,** by Reolink's push: motion, person, vehicle,
  animal and package, with a snapshot of each. Asking every 30 seconds stays
  behind push in case one is missed.
- **Spotlights and sirens** are lights and sirens of their own, for cards,
  rules and scenes. **PTZ** cameras turn and go to their presets.
- **A doorbell's press** is a button press, for the button trigger.
- **Live video** through go2rtc: the plugin adds and keeps current its own
  `reolink_` streams, and never touches any other.
- **Its own screens:** a camera card and panel, and a **Cameras** card
  showing several cameras in one, four of them live.
- **An account that may only watch** gets only what it may use, and an
  alert saying so. After a refused sign-in the plugin waits ten minutes, so
  it can't lock the account.

See [Reolink](./plugins/reolink) for the details.

### Release matrix

**Tagged:** `hc-reolink-v0.1.0`. Released the same day: homeCore `v0.1.99`
and app `v0.1.53`.

---

## v0.1.99, 2026-11-08

**Theme:** cameras in rules, and pictures in notifications.

### What you'll notice

- **A notification can carry a picture.** `Notify` takes `picture_from`, a
  camera: homeCore asks it for a fresh snapshot, waits up to 8 seconds, and
  otherwise sends the newest it has. It goes as a photo on Telegram, an
  attachment on Pushover (up to 5 MB) and by email. A channel that can't
  send pictures, or a picture that can't be had, still sends the words. See
  [Notify](./rules/actions#notify).
- **Camera detections are shared names:** `person_detected`,
  `vehicle_detected`, `animal_detected` and `package_detected`, beside
  `motion`, so any camera plugin reads the same in rules.

### For plugin authors

- `host.rive.play` in the UI SDK lends a plugin's own code the app's Rive
  runtime (app v0.1.47 and later), and `ExtensionHost` types what a UI
  extension's code is given.
- A device with a `snapshot` reading and a `take_snapshot` action can be a
  Notify picture's source. homeCore fetches the file from the plugin's files
  folder.

### Release matrix

**Tagged:** `v0.1.99` (core). Released the same day: `hc-reolink-v0.1.0` and
app `v0.1.53`.

### Upgrade notes

- Nothing to change. Rules without `picture_from` work as before.

---

## App v0.1.52, 2026-11-08

**Theme:** any card anywhere, at any size, and your own pictures and videos.

Needs nothing new from homeCore.

### What you'll notice

- **Every page is one grid.** Rooms, Home, the pages you made and what
  displays show: 12 columns wide (4 on a phone), and every card has a place
  and a size. Anything can sit beside anything, a stack included, and a gap
  stays where you leave it until **Tidy** closes it up.
- **Arranging by cells.** Drag a card and it shows where it will land; the
  cards it covers move aside or down, and nothing overlaps. Its corner sizes
  it to any width and height its drawing can take, with the size shown as
  you go. The keyboard works too: Space picks a card up, the arrows move it,
  Shift and the arrows size it.
- **No more sections.** A heading is now just a title over what you put
  under it, and hiding it hides only the title. "New section" is **Add a
  title**. Move to offers the page's stacks.
- **Widgets for laying out a page**, in Add › Cards: a title, a divider, an
  empty space, a picture, a link to another page or room, and a clock.
- **A look draws its own areas.** In the look editor's Rooms tab, an author
  lays out rows of named areas and says what starts in each. Lit keeps its
  shape: across the top, then main and beside.
- **A room's Layout menu**, while arranging: back to the look's layout, copy
  this room's layout to other rooms, or start from another room's.
- **New things land with their kind.** A device that joins an arranged room
  goes beside the last one like it, or on the line under them, and never
  past another title.
- **Phones and tablets read in order**, one area at a time, each title on
  its own line.
- **Your pictures and videos, in Settings › Pictures.** Upload them (or drop
  them on the page), name them, share them with everyone or keep them yours,
  put them in albums, see where each one is used, and delete them. Deleting
  one that's in use says where, and takes it off those places.
- **One picker everywhere.** Choose from your pictures or upload new. Where
  words sit over a picture, choose which part stays in view and how dark it
  goes behind them.
- **Room photos.** Settings › Rooms gives a room a photo, behind its header
  and its box on Home. A video plays there, silent.
- **Your own picture**, chosen on Me, in place of your initial.
- **A display at rest.** Settings › Displays: after a few minutes untouched,
  a picture frame from an album, a clock, or dark, with the time over the
  pictures if you like. A touch wakes it.

### Release matrix

**Tagged:** app `v0.1.52`. No core, plugin or extension release.

### Upgrade notes

- **Pages keep how they look.** Each page starts on the grid in the order
  its sections had, with your own moves still applied; nothing is placed
  until someone arranges it.
- **A section you hid before still hides its cards** until you show it
  again. A heading's list or panel layout you chose before is kept; on a
  page it's no longer offered, as the look decides it.
- **Pictures already on Picture cards** join the library as everyone's,
  added by nobody in particular. People who edit the house's pages can
  rename or delete them.
- **Back up the UI server's data volume** to keep pictures and videos: they
  live in its `pictures` folder. The backup in Settings › Data saves the
  app's settings and pages but not the picture files yet.
- A picture can now be up to 20 MB (it was 8 MB), and a video up to 200 MB.

---

## App v0.1.51, 2026-11-07

**Theme:** stacks sized the way you want, beside other cards.

Needs nothing new from homeCore.

### What you'll notice

- **Wider stacks.** A stack is one to four cards wide, and its things go in
  one column or two, so long names fit. With two cards or more to a column,
  a thing's whole state shows ("Closed · 8 d ago").
- **Its corner sizes it both ways.** Drag across for its width and down for
  its height, one to six cards; a label shows the size as you go. A click on
  the corner fits it to its things again.
- **Beside other cards.** A stack in "Also here" can share its rows with the
  things there; that section's things and cards now share one grid.
- **Nothing hidden under the sheet.** While Add or a stack's settings is
  open, the page makes room for it, so every card can still be reached,
  moved and dragged.

### Release matrix

**Tagged:** app `v0.1.51`. No core, plugin or extension release.

### Upgrade notes

- Nothing to change. A stack made two wide in v0.1.50 stays two wide, with
  its things in two columns, until you change it.

---

## App v0.1.50, 2026-11-07

**Theme:** stacks, one tall card holding several things.

Needs nothing new from homeCore.

### What you'll notice

- **Stacks.** While arranging, Add › Cards › Stack puts one tall card in
  any section, in any look. Its settings choose what it holds: this room's
  things first, anything in the house by search or kind. Switches, lights,
  sensors, locks and scenes mix, each with its own control, and a lock still
  asks before unlocking where it's set to.
- **Five ways to draw one:** a list, pills, rockers, a keypad, or what's on
  or open first with the rest folded. One card wide or two; as tall as its
  things, or two or three cards tall, scrolling inside. Its heading counts
  what's on and open, with All off for its switches.
- **On the page once.** A thing in a stack leaves its own card, and gets it
  back when taken out.
- **Dragging.** A card dropped on a stack goes in; a line dragged out
  becomes a card where it's let go. A card's Move to lists the page's stacks.
- **Looks can make them.** In the look editor's Rooms tab, a section can
  start "in a stack from" a number of things.

### Release matrix

**Tagged:** app `v0.1.50`. No core, plugin or extension release.

### Upgrade notes

- Nothing to change. Pages look as they did until someone adds a stack, or
  a look's section asks for one.

---

## App v0.1.49, 2026-11-03

**Theme:** the Catalog only offers what this app can install.

Needs nothing new from homeCore.

### What you'll notice

- **Extensions that need a newer app say so.** A version made for a newer
  app isn't offered. When none of an extension's versions fit, the Catalog
  says which app it needs instead of Install, and an older app won't install
  it from a file either. hc-gauge, which is code, needs v0.1.47.
- **A preview says Loading…** while the app fetches and checks it, instead of
  an empty box.

### For extension authors

- `min_app` in `extension.json` is the oldest app that can use it; a
  release sends it to the registry.

### Release matrix

**Tagged:** app `v0.1.49`. No core, plugin or extension release; hc-gauge's
entries in the registry now say it needs app v0.1.47.

### Upgrade notes

- Nothing to change.

---

## App v0.1.48, 2026-11-03

**Theme:** see an extension before installing it, and choose how its drawing
behaves.

Needs nothing new from homeCore.

### What you'll notice

- **Previews in the Catalog.** Choosing a UI extension shows how it looks,
  a picture or a short looping video, before you install it. The app's
  server fetches it and shows it only if it matches the Catalog's signed
  list. Settings › Extensions shows a small one beside each installed
  extension. Someone who asks for less motion sees a video paused on its
  first frame.
- **Options for drawings.** A plugin's or an extension's drawing can offer
  on-or-off choices, shown under it in the look editor once a look chooses
  it, and the look keeps them. The animated thermostat's first is **Pulse
  while it works**. The look editor's What changed list includes any
  option you change.
- **The animated thermostat is drawn once.** It was rebuilt, reloading its
  file, each time its card recomputed; now it stays and is told what changed.

### For plugin and extension authors

- An element, or a plugin's `look.drawing`, may declare `options`
  (`{ "id": "pulse", "label": "Pulse while it works", "type": "boolean",
  "default": true }`). A Rive file gets each as a view model boolean of the
  same name; code gets them as `options`.
- An extension's manifest may name a `preview`; a release uploads it and
  the registry keeps its checksum.
- Extension files are served with byte ranges, so a video in one plays in
  Safari.

### Release matrix

**Tagged:** app `v0.1.48`, with `hc-thermostat-v0.1.1` and
`hc-gauge-v0.1.1`. No core or plugin release.

### Upgrade notes

- Nothing to change.

---

## hc-thermostat v0.1.1, 2026-11-03

**Theme:** heat that looks like heat.

### What you'll notice

- **Heat shimmers up** from the gap at the foot of the ring while it heats,
  instead of round embers that looked like bubbles, and it stays clear of
  the temperature and target.
- **No stray ember.** One on the far left rose and fell back each loop; every
  wisp now only rises.
- **Pulsing is an option.** The dial's breathing while it works can be
  turned off in the look editor (Pulse while it works, app v0.1.48). With
  an older app it stays on, as before.
- **A preview** in the Catalog: the thermostat heating, then cooling.

---

## hc-gauge v0.1.1, 2026-11-03

A preview in the Catalog. The gauge itself is unchanged.

---

## hc-gauge v0.1.0, 2026-11-03

**Theme:** readings drawn as a gauge, and the first UI extension made of code.

A UI extension on its own, from `hc-extensions`. It needs app v0.1.47.

### What you'll notice

- **A gauge for readings.** Once installed from the Catalog and chosen in a
  look's Drawings (Readings › Gauge), a temperature or humidity reading is
  drawn on a dial, in your units. Tapping it opens the device.

### For people who make extensions

- It's the example of an extension made of code: one module, `gauge.js`,
  defining a custom element, with no build step. See
  [Making a UI extension](/docs/web-ui/making-extensions).

---

## App v0.1.47, 2026-11-03

**Theme:** extensions made of code, and Rive from code.

Needs nothing new from homeCore; v0.1.98 is still needed for plugins'
drawings.

### What you'll notice

- **UI extensions can be code.** Besides Rive animations, an extension can
  bring a web component that draws any kind of thing: lights, switches,
  scenes, doors, readings, sensors, players or thermostats. The first is
  hc-gauge. When you add an extension from a file, the Catalog says which of
  its drawings are code, and warns that code runs in the browser of everyone
  who sees a look that uses it. As before, only people who may install
  plugins can install one.
- **Temperatures in drawings are in °C, as documented.** A drawing made in
  the look editor that reads `temperature` was given the device's raw
  reading, so a sensor that reports in °F gave a °F number and every other
  sensor a °C one. It is now always °C. If you made a drawing that shows
  `temperature` and your sensors report in °F, show `state` instead, which
  is in your units.
- **American spelling where it was still British:** Customizing, Favorites,
  and "Add to favorites" on a card.

### For plugin and extension authors

- `host.rive.play(canvas, options)` plays a Rive file with the app's
  runtime, following the look's motion. Plugins' screens and extensions'
  code both have it. See
  [Plugin Screens](/docs/plugins/plugin-screens#rive-from-code).
- An extension's code is given its own `host`: who is looking, their
  units, the look, Rive and `fileUrl(path)` for its own files, and nothing
  that reaches a device. Its files are served by relative path, so a module
  can import its own styles, pictures and `.riv` files.

### Release matrix

**Tagged:** app `v0.1.47`, with `hc-gauge-v0.1.0`. No core or plugin release.

### Upgrade notes

- Nothing to change, apart from the note on temperatures above if you made
  drawings in the look editor.

---

## App v0.1.46, 2026-11-03

**Theme:** looks. How the house is drawn becomes something you choose,
change and make.

Needs homeCore v0.1.98 for plugins' drawings; everything else works with
v0.1.97.

### What you'll notice

- **Two looks to choose from.** Settings › Look picks the house's look,
  and each person can pick their own under Me. *Classic* is the app as it
  was. *Lit* draws each room as a lit room:
  - lights you drag across to dim, and switches as rockers;
  - scenes as swatches of their colors;
  - doors, garage doors and locks drawn as what they are;
  - readings with their day, and quiet sensors in a Watching list.

  A house that chooses nothing stays Classic.
- **Each look keeps its own arrangement.** Moving a card in Lit doesn't
  move it in Classic.
- **Arranging by dragging,** in every look: cards and sections, from the
  Add sheet, and by keyboard. A card can be resized by dragging its corner.
- **Make your own look** in the look editor, starting from Classic or Lit.
  - *Tabs:* Drawings, Feel (spacing, corners, type size, motion), Colors,
    Frame, Rooms, Home, Displays, and where it reaches.
  - *Previews:* every choice is shown with the house's own things.
  - *What changed:* lists how it differs from the look it came from.
  - *Sharing:* a look can be exported to a file and imported again.
- **Drawings made in the editor,** from parts and expressions
  (`level + "%"`, `round(temperature, 1) + "°"`), by anyone who may make a
  look.
  Admins can also give a drawing its own HTML, CSS and JavaScript, which
  runs walled off from the page.
- **New ways to draw things:**
  - lights, switches and readings as chips or rows;
  - a reading with its usual range for the week;
  - a room's batteries in one list, with all of them under Alerts ›
    Batteries;
  - a player's artwork while it plays, with a remote pad for TVs and
    players;
  - a chart comparing several sensors;
  - the time above the weather;
  - a section joined into one card.
- **Lit opens a room over Home** instead of leaving the page. Back closes
  it. This is a Frame choice, off in Classic.
- **Thermostats can be animated.** Drawings › Thermostats offers the dial,
  or an animated thermostat once one is installed (below).
- **The Catalog.** Settings › Plugins › Catalog replaces "Add a plugin".
  It has a tab for Plugins and one for UI extensions, each grouped by
  category (Lighting, Climate, Media, Hubs, Weather). Everything in it is
  free.
- **UI extensions:** drawings and cards made outside the app, which looks
  can choose.
  - *Installing:* from the Catalog, or by an admin from a file.
  - *Managing:* Settings › Extensions lists what's installed and where it
    came from, with Remove.
  - *Removing:* things that used its drawings are drawn as Classic draws
    them again.
  - *The first one:* hc-thermostat, an animated thermostat drawn with Rive.

### For plugin authors

- A plugin can offer drawings, frame pieces and symbols to the looks:
  slots `look.drawing`, `look.piece` and `look.symbol`, documented in
  the plugin development guide. These need homeCore v0.1.98.
- A `look.drawing` can be a Rive file (`"rive": "dial.riv"`) instead of
  code. The app fills its view model by name and runs it as the look's
  motion allows.

### Release matrix

**Tagged:** app `v0.1.46`. Released with homeCore `v0.1.98`.

### Upgrade notes

- Nothing to change. The UI server installs extensions into
  `extensions/` in its data directory, so keep that on its volume as
  before. To use the Catalog it needs to reach `homecore.io` and GitHub's
  release downloads; adding an extension from a file works offline.
- Home's JavaScript budget is now 200 KB, from 150 KB, to make room for the
  looks. Rive's runtime loads only where an animated drawing is on screen.

---

## v0.1.98, 2026-11-03

**Theme:** plugins can draw for the looks.

### What you'll notice

- Nothing on its own. With app v0.1.46, plugins can offer drawings, frame
  pieces and symbols that the looks can choose.

### For plugin authors

- New UI slots: `look.drawing`, `look.piece` and `look.symbol`.
- homeCore now passes a plugin's UI slots on to the app as written,
  fields it doesn't know included. It checks only what keeps a UI safe to
  load: a dotted slot name, custom element names, and a module inside its
  bundle. The app decides what a slot means and ignores what it doesn't
  know. A plugin built with an older SDK loses fields the SDK doesn't know;
  rebuild to pass them on.
- A plugin's manifest can name its Catalog `category` under
  `[package.metadata.homecore]`, and releases send it to the registry.
  Every plugin in the registry already has one.

### Release matrix

**Tagged:** `v0.1.98` (core). No plugin release: the plugins' names and
categories in the registry were updated without new versions.

### Upgrade notes

- Nothing to change.

---

## hc-thermostat v0.1.0, 2026-11-03

**Theme:** the first UI extension, an animated thermostat.

A UI extension on its own, from the new `hc-extensions` repo. homeCore, the
app and the plugins are unchanged. Installing it needs an app with the
Catalog and looks, which hasn't been released yet.

### What you'll notice

- **A thermostat card drawn with Rive.** Once a look chooses it (Drawings ›
  Thermostats › Animated), the card's dial becomes an animation: orange with
  a warm glow while heating, blue with frost while cooling, gray when idle
  and dimmed when off. A new target eases into place, and with the look's
  motion set to lively, embers rise and frost falls while it works. The
  card's − and +, modes and schedule are as before.
- **It follows your units.** Readings and targets show as the card shows
  them, in whole °F or half °C.

### For people who make extensions

- An extension is a folder with an `extension.json`; `pack.sh` packs it,
  and a tag `<id>-v<version>` releases it to the registry's own signed
  extensions index. The thermostat is made with Rive's CLI from markup, so
  its file needs no signing.

---

## App v0.1.45, 2026-11-02

**Theme:** a new plugin opens where it needs you.

An app release on its own: homeCore and the plugins are unchanged.

### What you'll notice

- **A plugin you just installed opens on its own page, if it has one.**
  Installing from Settings › Plugins › Add always opened the new plugin's
  Settings tab. NuHeat and Mysa are set up by signing in, and their
  **Link** button is on their own page, so you had to find it. Now the
  page says "Starting…" for a few seconds while the plugin starts, then
  opens its own page (NuHeat, Mysa, Ecowitt, Thermostat, Weather) or, for
  any other plugin, its Settings as before.

### Release matrix

**Tagged:** `hc-web-svelte` v0.1.45 only. No homeCore or plugin release.

### Upgrade notes

- Nothing to change.

---

## hc-mysa 0.1.0, 2026-11-02

**Theme:** Mysa thermostats in homeCore.

A new plugin: homeCore and the app are unchanged.

### What you'll notice

- **Mysa thermostats show up as homeCore thermostats.** Each one reports
  its temperature, humidity, mode and targets, and has whichever of fan,
  swing, keypad lock and display brightness its model has. It uses the
  app's standard thermostat card. Thermostats with a schedule can hold a
  target until the next change, or go back to the schedule.
- **Sign in on Mysa's own site.** Press **Link Mysa account** on the
  plugin's page; homeCore never sees your Mysa password. If the page is
  open at a home-network address, Mysa sends you straight back to it
  through homecore.io. From anywhere else you paste an address back.
  Mysa registered homeCore's client and both return addresses, so there
  is nothing to set up.
- **Sign in again every 30 days.** Mysa ends a sign-in 30 days after it
  starts. The plugin's page shows the date, and the plugin reminds you
  five days before. Two homeCores on one Mysa account sign each other
  out.
- **Checked once a minute.** Mysa has no way to tell homeCore about a
  change, so the plugin reads every thermostat in one call each minute,
  as Mysa asks. Changes from homeCore go out straight away.

See [Mysa](./plugins/mysa) for the details.

### Release matrix

**Tagged:** `hc-mysa-v0.1.0` only. No homeCore or app release.

### Upgrade notes

- Install it from Settings › Plugins. Mysa doesn't say whether a
  thermostat is heating at this moment, so the card doesn't show it.

---

## App v0.1.44, 2026-11-02

**Theme:** adding to a page puts things where you want them.

An app release on its own: homeCore and the plugins are unchanged.

### What you'll notice

- **Add right where you want it.** In Edit or Customise, a **+** sits in
  the gap before each card, and after the last card of a section. Tap
  one and Add opens at that spot, with "Goes here" marking it on the
  page. Before, everything you added went to the end of its section,
  often below the bottom of the screen, so it looked like nothing
  happened.
- **The Add sheet says where things go.** At its top are the section and
  the spot ("At the start", "After Holiday Lights 1", "At the end").
  Change either there, or tap another **+** on the page.
- **Add stays open.** Each thing you add goes after the last one, is
  marked "Added" in the list, and is brought into view on the page with
  a brief highlight. **Done adding** closes the sheet. A note, heading
  or chart still closes it, so its settings can open.
- **The page stays usable while you add.** On a wide screen the sheet
  sits beside the page and the page moves over to make room. On a
  phone it fills the bottom half of the screen, and the page above
  still scrolls.
- **One-row bars on a phone.** Edit's and Customise's bars took three
  rows on a phone. They now take one, with the buttons shown as symbols,
  and shrink to a single line while Add is open. Wide screens are
  unchanged.
- **A change that fails to save is no longer lost.** If saving a page
  change failed, the change disappeared from the screen even though the
  message said it was kept. It now stays and is saved with your next
  change. Edit saves as you press Done, and a failure there is now shown
  on the page.

### Release matrix

**Tagged:** `hc-web-svelte` v0.1.44 only. No homeCore or plugin release.

### Upgrade notes

- Nothing to change. Pages and their arrangements carry over as they
  are.

---

## v0.1.97, 2026-11-02

**Theme:** fixes found while checking the docs against the code.

### What you'll notice

- **Restarting from the app or API brings homeCore back under systemd.**
  homeCore used to exit with status 0, which systemd's
  `Restart=on-failure` takes as a deliberate stop, so it stayed down. It
  now exits with 75 and is started again. This works with a unit
  installed from an older template, with nothing to change. A
  `systemctl stop` still stops it.
- **Restoring a backup keeps the settings of every plugin.** Settings for
  plugins installed from the Plugins page, and for every plugin on a
  fresh machine, used to be skipped, even though the check before the
  restore listed them. They are restored now, and the check matches
  what happens.
- **An external MQTT broker works.** `[broker] external_url =
  "mqtt://host:1883"` (also under Settings, MQTT broker, "External broker")
  makes homeCore use a Mosquitto or EMQX instead of its own broker, which
  it then doesn't start. The setting was documented before but did
  nothing. TLS to the broker (`mqtts://`) isn't supported, and homeCore
  says so at start.
- **Automations behave as described:**
  - *Repeat until* runs its steps, then checks, so it always runs at
    least once and up to the number of times you set. It used to check
    first and stop one short.
  - *Repeat until* and *Repeat while* see devices change while they
    loop. Before, they saw the devices as they were when the automation
    started, so a loop waiting for a door to close ran to its limit.
  - An automation set to start over if it runs again ("Restart") now
    stops the earlier run. Before, it cut the earlier run's wait
    short and let it carry on, so "turn off in 5 minutes"
    turned the light off at once.
  - An automation that queues its runs ("Queued") runs them one at a
    time, in order. Before, it ran up to the queue size at the same time.
  - "Goes offline", held for 5 minutes, fires only if the device is still
    offline after 5 minutes.
  - A "stop lower-priority rules from running" step that is switched off
    no longer stops anything.
  - Automations that run each other stop after 10 levels instead of
    running until something breaks.
- **`systemctl reload homecore` no longer stops homeCore** on a unit made
  from the new template. homeCore has no reload; use `systemctl restart`.

### For integrators

- `POST /system/restart` exits with status 75 (EX_TEMPFAIL). A stop by
  signal exits 0.
- The Tasmota example profile (`config/profiles/examples/tasmota.toml`)
  has one entry per topic. Two entries for `tele/{device}/SENSOR` and two
  for `stat/{device}/RESULT` meant only the first of each was used, so
  temperature, humidity and dimmer fields were never published. The
  router uses the first pattern that matches a topic.

### Release matrix

**Tagged:** `v0.1.97` (core). No plugin or app release.

### Upgrade notes

- Nothing to change. If you copied `homecore.service` or
  `homecore-mosquitto.service` from an older release, you can delete its
  `ExecReload=` line so that `systemctl reload`
  can't stop homeCore.
- If you use "Restart" or "Queued", or *Repeat until*, check that
  the automation still does what you want: these now behave as their
  names say, which may differ from what you tuned them to.

---

## hc-nuheat 0.1.1, 2026-11-02

**Theme:** NuHeat sign-ins no longer end after 30 days.

A plugin release on its own: homeCore and the app are unchanged.

### What you'll notice

- **No more signing in again every 30 days.** NuHeat removed the 30-day
  limit on homeCore's sign-ins. A sign-in now lasts while homeCore keeps
  running; NuHeat ends it only if it goes unused for 15 days. The plugin's
  page no longer shows a "Sign in again by" date or raises a reminder five
  days before. It shows when you signed in instead.
- **When a hold ends is always in UTC.** NuHeat confirmed that a hold's end
  time is in UTC. The thermostat's `hold_until` now always ends in `Z`
  (`2026-11-02T19:32:33Z`), however NuHeat writes it.

### Release matrix

**Tagged:** `hc-nuheat-v0.1.1` only. No homeCore or app release.

### Upgrade notes

- Nothing to change. On 0.1.0, a "Sign in again by" reminder appears
  five days before the old 30-day date; 0.1.1 drops it. If NuHeat ever
  does end a sign-in, the plugin says it isn't signed in, as before.

---

## hc-weather 0.1.1, 2026-11-01

**Theme:** a weather card that moves, and readings to automate on.

A plugin release on its own: homeCore and the app are unchanged.

### What you'll notice

- **A new card, "Weather, animated".** Add it to any page from Add ›
  Cards. It shows the weather now as a moving scene: drifting clouds, rain
  or snow that falls harder when it rains harder and slants in the wind,
  sun rays by day, a moon and stars at night, and lightning in a storm. On
  it are the temperature, a red ribbon for a warning (amber for a watch),
  "Rain in 20 min" when rain is due, the next few hours, and five days at
  the large size. It comes in compact, standard and large, and its
  settings choose the place and the name shown. It stops moving when it is
  off screen and stays still for anyone whose device is set to reduce
  motion.
- **New readings for automations.** Rain in the next hour and how many
  minutes until it starts, with "rain within 30 minutes" as on or off (close
  the skylight); tonight's low and whether it will freeze (cover the
  plants); tomorrow's high and low; snow expected today; the dew point; and
  the air quality as a category, from Good to Hazardous. Each forecast day
  also has its snow and its strongest gust.
- **Warnings in full.** The plugin's page shows each warning's
  description, what the weather service says to do, and when it ends. An
  alert in homeCore now shows when the warning began. When the US weather
  service updates a warning, only the update is listed.
- **The plugin's page** also has a line on what's coming (rain soon,
  tonight's low, tomorrow), the next 24 hours, and whole-degree
  temperatures.
- **Forecast days are right across a clock change.** Each day used to
  take today's UTC offset, so days after the clocks changed began an hour
  off midnight. Each day now uses its own.
- **After a failed read** the plugin tries again within a minute, then
  backs off, rather than waiting a full 15 or 30 minutes.

### Release matrix

**Tagged:** `hc-weather-v0.1.1` only. No homeCore or app release.

### Upgrade notes

- Nothing to change. Existing readings keep their names and units; the
  new ones start empty and fill on the plugin's next read.

---

## v0.1.96, 2026-11-01

**Theme:** NuHeat thermostats, and a thermostat card worth looking at.

### What you'll notice

- **A new NuHeat plugin, `hc-nuheat` 0.1.0,** for NuHeat Signature
  thermostats. Install it from the Plugins page, press "Link NuHeat
  account" on its page and sign in on NuHeat's own site; you come back
  through homecore.io to your homeCore, signed in. There is no client id
  to request or paste: the plugin signs in as homeCore's NuHeat client.
  Each thermostat on the account appears with its temperature, its
  target, whether it is heating, and whether it follows its schedule. You
  can hold a target until the schedule changes, for some hours or until
  you change it, and hand it back to the schedule. NuHeat ends a sign-in
  after 30 days; the plugin's page shows when, and a notice reminds you
  five days before.
- **App v0.1.43: a thermostat card.** A dial shows the temperature now,
  the target, and fills orange while it heats or blue while it cools.
  − and + under it change the target; on a thermostat with a schedule they
  hold it until the schedule changes (each card can choose 1 or 2 hours,
  or until changed), and the card says so with a Resume button. Large
  cards add the schedule, the hold length and, for heat and cool
  thermostats, the mode. Temperatures on the card are whole degrees.
- A device added while a page is open no longer shows as offline, with
  its controls off, until the page is reloaded. Fixed on both sides: the
  app now treats any report from a device as it being online, and
  homeCore says so when a new device first reports.

### For integrators

- When a device's first state report brings it up, homeCore now emits
  `device_availability_changed` with `available: true`. Before, the
  report set it available without an event.
- `hc-nuheat` uses homeCore's registered NuHeat client (authorization code
  with PKCE, no secret) and the relay page at
  `https://homecore.io/oauth/nuheat/callback`, which sends the browser
  back to the homeCore page that started the sign-in. Its readings use
  the shared names: `temperature`, `setpoint`, `hvac_mode`, `hvac_action`
  and `schedule_mode`.

### Release matrix

**Tagged at v0.1.96:** `homeCore` (core) and `hc-nuheat-v0.1.0` (the
plugin, on the same commit). **App:** `hc-web-svelte` v0.1.43.

### Upgrade notes

- Nothing to change. The thermostat card replaces the plain card for
  every thermostat, including homeCore's own thermostat plugin.

---

## v0.1.95, 2026-11-01

**Theme:** weather for the house, with the forecast and severe weather
warnings, from a new plugin.

### What you'll notice

- **A new Weather plugin, `hc-weather` 0.1.0.** Install it from the
  Plugins page. It needs no account or key. With nothing set up it gives
  the weather where the house is, from the location in homeCore's
  settings; you can add other places by postal code, place name or
  coordinates. Each place is a device with the current temperature,
  feels like, humidity, pressure, wind and gusts, UV, cloud and air
  quality, a 7-day forecast and the next 24 hours. Forecasts come from
  Open-Meteo (data under CC BY 4.0, credited on the plugin's page).
- **Severe weather warnings become alerts.** In the US they come from the
  National Weather Service, in Europe from MeteoAlarm (set the place's
  MeteoAlarm region). A warning is an error and a watch is a warning,
  both on by default; advisories are info and off until you turn them
  on. Each clears by itself when it's withdrawn or runs out. Automations
  can use the place's `alert_level`, `wind_gust` and the rest like any
  other reading.
- **App v0.1.42.** The Weather card picks a place with a forecast before
  a weather station, shows each day's sky with its icon, and says
  temperatures and wind in whole numbers with their unit ("58°F",
  "2 mph"). On a phone, Home's one alert line leads with the most serious
  alert, such as a weather warning, and still shows how many there are.
- An alert from a plugin keeps its title's capitals ("Home weather: Severe
  Thunderstorm Warning…").

### For integrators

- homeCore publishes the house's coordinates on the retained topic
  `homecore/system/location` (`{"lat": …, "lon": …}`) beside
  `homecore/system/tz`, and the Rust SDK reads it. If `[location]` was
  never set, it is homeCore's built-in default, the same point sunrise
  and sunset use.
- A new device type, `weather`. Its readings use the shared names and
  units (°C, hPa, m/s, mm). `forecast` is a list of days, each
  `{time, high, low, condition, precipitation_probability,
  precipitation_mm}`, with `time` at local midnight and its offset.

### Release matrix

**Tagged at v0.1.95:** `homeCore` (core) and `hc-weather-v0.1.0` (the
plugin, on the same commit). **App:** `hc-web-svelte` v0.1.42.

### Upgrade notes

- Nothing to change. An older homeCore doesn't publish its location, so
  hc-weather raises a notice until you add a place in its settings. An
  older copy of the app shows a weather place as a plain device; reload
  it.

---

## v0.1.94, 2026-10-28

**Theme:** homeCore stops carrying the old Flutter app's pages. The app
keeps its own pages, themes and pictures; homeCore keeps the house.

### What you'll notice

- Nothing in the current app changes. Its pages, Homes, themes and
  pictures already live in the app's own server.
- **The old Flutter app (hc-web) is retired.** Its pages came from
  homeCore's dashboards, which are gone, so it no longer works against this
  version. Remove it from your stack when you upgrade (below).

### For integrators

- Removed from the API: `/dashboards` and everything under it (templates,
  vocabulary, import, export, access, default), `/skins`, and `/assets`
  (including the public `GET /assets/{id}`). They now answer 404.
- Plugin manifests' dashboard `widgets` are no longer read (no plugin sent
  them), and `GET /plugins` no longer has a `widgets` field. The
  `dashboard.card` screen slot for plugins' own cards is unchanged.
- The permissions `dashboards:read`, `dashboards:write`, `skins:read` and
  `skins:write` are retired. Keys and accounts that hold them keep working;
  the old permissions are ignored, aren't shown, and are dropped if a
  client asks for them when making or changing a key.

### Release matrix

**Tagged at v0.1.94:** `homeCore` (core). No plugin or app change.

### Upgrade notes

- **Remove the Flutter service** (the one on port 3002) from
  `compose.host.yml` before running `up -d --remove-orphans`, so it is
  stopped and removed rather than left failing.
- Saved dashboards and skins stay on disk where they were
  (`data/dashboards.json`, `data/skins.json`, the `assets/` folder and an
  `assets` table in `state.redb`). homeCore no longer reads them; delete
  them if you like, or leave them; they're harmless and backups still
  include them.

**App v0.1.33 and `hc-yolink` 0.1.19 (2026-10-28)**, no core change. The
app no longer offers the retired dashboard and skin permissions when you
make or change a key. On YoLink's screens, a temperature limit's saved
wording now writes the degree sign against the number ("30°C", not
"30 °C"), like the rest of the app. Update YoLink from the Plugins page.

**`hc-zwave` 0.1.19 (2026-10-28)**, no core or app change. **Z-Wave low
batteries reach Alerts again.** Since Z-Wave JS 15.10 a device's own
"battery low" warning arrives as an event rather than a value, and the
plugin was still waiting for the value, so no Z-Wave device has raised a
low-battery alert from its own warning since the controller was upgraded.
It now listens for the event, and also for the "recharge or replace" and
Power Management battery readings some devices send instead. **A lock's
battery is low at 30 % or below**, earlier than homeCore's line for
everything else, because locks stop answering well before they read empty;
the lock's screen already said so, and Alerts now agrees. A warning clears
once the battery reads above 30 % (new batteries). Update Z-Wave from the
Plugins page; a lock already at or below 30 % shows in Alerts as soon as
the plugin restarts.

**App v0.1.34, `hc-hue` 0.2.6 and `hc-zwave` 0.1.20 (2026-10-29)**, no
core change. **A plugin's screens now say a battery is low exactly when
Alerts does.** Before, each plugin's screens had their own idea: Hue's
called a battery low at 15 % while Alerts said 20 %, so a Hue sensor at
16 to 20 % was in Alerts but not on its page. Screens can now read homeCore's
alerts, and Hue's and Z-Wave's do: the line you set in Settings, and an
alert you chose to ignore, apply on their pages too. Hue's cards now show a
low battery on switches and contact sensors as well as motion sensors.
Update the app, then Hue and Z-Wave from the Plugins page. With an older
app, the updated screens use homeCore's default line (20 %) instead.

**`hc-yolink` 0.1.20 and `hc-ecowitt` 0.1.22 (2026-10-29)**, no core or
app change. YoLink's and Ecowitt's screens now follow Alerts for low
batteries too, so every plugin screen that shows a battery agrees with
Alerts: ignore a low-battery alert and the warning goes from the plugin's
page, panels and cards as well. On YoLink's screens a battery at 1 of 4
now reads "A quarter"; "Low — change soon" appears when homeCore says the
battery is low. Update YoLink and Ecowitt from the Plugins page (app
v0.1.34 or later; an older app keeps the plugins' own judgment).

**`hc-thermostat` 0.1.19 (2026-10-29)**, no core or app change. **A
thermostat's hold, a hand-flip override, its short-cycle guard and today's
figures now survive a homeCore restart.** Before, restarting homeCore (an
upgrade, a reboot) dropped a running hold back to the usual target, forgot
when the switch last changed (so an AC could start again before its
minimum off time) and zeroed today's run time. Restarting just the plugin
was already fine. When adding a thermostat, each sensor now says how long
ago it last reported, so a quiet one is easy to skip. Update Thermostat
from the Plugins page.

**App v0.1.35 (2026-10-31)**, no core or plugin change. **Home's sections
can be moved, hidden and renamed.** In Customise (just you), each section
heading has up and down arrows and Hide; you can put Scenes above Rooms, or
hide "What's going on". In Edit (everyone), there's also a pencil to rename a
section for the whole household. A hidden section shows only its heading
and a Show button while you're arranging, and Needs attention always stays
first. Room pages get the same tools. In Edit, an empty Favourites section
now shows, so the household can choose where it goes. Your saved
arrangements, pins and added cards carry over unchanged. **After
updating, reload the app everywhere it's open** (wall panels, phones,
other tabs): an older copy of the app that is still open forgets section
changes if someone presses Done in Edit.

**App v0.1.37 (2026-10-31)**, no core or plugin change. (v0.1.36 was tagged but never published: its build stopped at the size check. v0.1.37 is the same app with the customising sheets loading when opened.) **Home can show
your rooms as boxes, and you choose what each box shows.** In Customise
(just you) or Edit (everyone), pick a style: **room field** (boxes sized by
what's in each room), **room tiles** (every room the same size), **rooms in
the sidebar** (each room's temperature and status beside its name, on wide
screens), or the room list you have today. Tap a room's box to choose its big
number (temperature, humidity, lights on or none), where its temperature
comes from (any sensor in the house, or an average of the ones you tick),
what it shows (lights, locks, music, someone here, fans, timers, batteries)
and whether it has an "All off" button. "Every room's box" sets the same for
all rooms at once; a room set on its own keeps its own settings, and "Use
these instead" puts it back. An open door, a leak or an offline device
always shows on its room's box. **The big numbers** (Inside, Outside,
Lights on, Playing, Open, Someone here, Humidity) can be shown across the
top of Home, chosen and put in order; Inside and Outside take any sensor or
an average. **Nothing changes until someone picks a style**: Home looks as
before after the update. Also: a temperature from an older plugin that
labeled its reading in °F next to a °C schema now reads correctly
everywhere. **After updating, reload the app everywhere it's open**: an
older copy still open forgets the big numbers' settings if someone presses
Done in Edit.

**App v0.1.38 (2026-10-31)**, no core or plugin change. **Add anything to
any section of Home, make your own sections, and move cards between
them.** While arranging, every section that takes cards has **Add here**:
pick something in the house (a light, a scene, a lock…) or a new kind of
card: **Heading**, **Text** (a note for the household), **Worth knowing**
(doors left open, locks left unlocked), **Playing** (every speaker that's
on), **Weather** (your weather station's readings now; a forecast appears
once a weather source publishes one) and **Chart** (a temperature or
humidity over the last day). **New section** makes a section of your own,
with a name, a layout (grid, row or list) and a place on the page. Each
card's tools now have **Move to**, to put it into another section. Pinned
is an ordinary section now: your pins stay, and it can take a layout. All
of this works in Customise (just for you) and in Edit (for everyone), and
on room pages too. **Nothing changes until someone adds or moves
something.** **After updating, reload the app everywhere it's open**: an
older copy still open forgets your own sections and the new cards' settings
if someone presses Done in Edit.

**App v0.1.39 (2026-10-31)**, no core or plugin change. **Each device's
card has its own settings.** While arranging, a card's settings button opens
a sheet with a preview: its **size**; its **main reading** (what the card
leads with, such as a motion sensor's light level or a light's brightness);
what else it shows (a Large light card's brightness and warmth sliders,
battery, a door's state, when it last changed and how, such as "by
fingerprint"); **tapping the card** (as before, the switch acts and the rest
opens the device; or the whole card switches or locks it, a big target for
wall panels, with an arrow and "Open details" on a long press to open it);
and a **symbol** for that card only, so a switch that runs a fan can show a
fan. **Same for every light card…** (or lock, sensor…) sets them for every
card of that type, and a card's own settings win. Works in Customise (just
for you) and Edit (for everyone). Cards drawn by a plugin offer their size
only. **Nothing changes until someone sets something**, and an older copy
of the app still open keeps these settings when it saves; reload it to see
them.

**App v0.1.40 (2026-11-01)**, no core or plugin change. **Pages of your
own.** Pages lists the house's pages, then yours. New page starts empty or
as a copy of Home or of a room, for everyone in the house or just you. A
copy is a snapshot, so a device added later won't appear on it by itself.
Only people who edit the house's pages can make one for everyone; anyone
can make their own. A page is arranged like Home, with the same Add and
sections: the house's pages in Edit, your own in Customise, and each person
can still hide or move things on a house page for themselves. A page's
"This page" sheet renames it, changes its symbol, puts it in your phone bar
in place of Pages, and removes it. Pages joins the default phone bar once a
page exists. Settings → Displays now offers the house's pages, never a
personal one, and a page put on a display becomes the one it rests on.
Also: a display opened at its home address now goes to its first page,
which changes displays already set up whose first page isn't Home. A device
card's sheet no longer offers the same reading twice (a lock's "Lock" beside
"As usual"). A section made in Customise or Edit stays where it was put
when more are made after it. An older copy of the app still open keeps
pages when it saves, shows Pages as still to come, and skips a page named
in a bar or on a display; reload it to see them.

**App v0.1.41 (2026-11-01)**, no core or plugin change. **The Room field
style looks like its design.** Home in that style has the day and mode
above the title, the big numbers (Inside and Outside now say °F or °C, as
cards do), then the rooms as a grid where the busiest rooms are tall as
well as wide and quiet ones are small squares with one short line. Beside
the rooms is a column: Needs attention first, then Pinned, Worth knowing,
Playing, and Scenes & modes as chips. Favourites start under the rooms. In
Customise or Edit each of these sections can go "Beside the rooms" or
"Under the rooms" and move up and down; the alerts stay first. The sidebar
lists no rooms in this style. On a phone the alerts are one line after the
numbers, the rooms are four across, and the other sections follow. Playing
shows what's playing, its room, and a pause button, and never a speaker's
own id (a Sonos on its line-in). Room tiles, the room list and rooms in the
sidebar are unchanged. An older copy of the app still open ignores the
column choice, and its Edit → Done drops the household's changes to Worth
knowing and Playing; reload it.

---

## v0.1.93, 2026-10-21

**Theme:** the thermostat plugin is made safe and gets its own screens.
Plugins are now asked to stop before they are killed.

### What you'll notice

- **The Thermostat page**: a card for each thermostat with the room
  temperature, its target and mode, what it is doing and why, its sensors,
  switch, today's run and its guards, with Open, Turn off and Remove. A
  "needs you" count and outline point at one that has a problem.
- **Add a thermostat** from the page: pick what it runs (an AC, a heater,
  or a fan or other), the plug or switch, the sensors and the target. Safe
  guards for that kind are filled in for you. Plugs already run by a
  thermostat are marked, and lights, locks and other thermostats are not
  offered.
- **The thermostat panel**: the room temperature, target ± and the modes
  that kind can do (an AC only Cool and Off, a heater only Heat and Off),
  "Doing now" with the reason in words, one-tap holds ("66° for 2 h",
  "until 7 AM") and "Back to usual", today's chart from homeCore's
  history, and its sensors, switch and guards, each with "Change ›".
- **Cards** in three sizes, and **an automation step** to set the target,
  set the mode, hold a target for a while, or go back to usual.
- **A sensor that goes quiet turns the switch off.** After 2 hours with
  no reading (changeable) a sensor no longer counts; with none left the
  AC, heater or fan is turned off and an alert says so. Before, a dead
  sensor's last reading was trusted forever.
- **Every on and off is checked.** If the plug doesn't confirm within 30 s,
  or is offline, an alert says so and the command is tried again.
- **A switch flipped by hand is left alone for 1 hour** (or until the
  target or mode changes, or you press "Take over now"). An optional alert
  can tell you when it happens.
- **Heaters are turned off** when the plugin stops, when a thermostat is
  removed or moved to another plug, and after their longest run (4 h
  unless changed), with an alert.
- **Nothing is switched at startup** until the plugin knows its state, so
  an AC no longer flicks on and off on a restart.
- **One bad thermostat no longer stops the plugin.** It is skipped with a
  notice and an alert; the rest run. A target that looks like °F (46 to 110)
  gets a "Make it 68 °F (20 °C)" button.
- **Plugins get 2 seconds to stop.** homeCore now asks a plugin to stop
  (SIGTERM) and only kills it if it is still running after 2 s, so a
  plugin can leave what it controls safe.
- A plugin notice and its fix on a plugin's page now have a space between
  them.

### For integrators

- Rust SDK 0.6.3: `subscribe_availability` and
  `ManagementHandle::with_availability_handler`, to hear whether another
  plugin's devices are online.
- Rust SDK 0.6.3 fixes a hang on reconnect: a plugin with many
  subscriptions that started before the broker could stop reading messages
  for good after core restarted. Every Rust plugin built on 0.6.3 has the
  fix as it is next released.
- A thermostat's command (`set_actuator`) can no longer be used to send an
  arbitrary command to another device: the new switch must be a plain
  on/off device, and custom on/off payloads come only from the config
  file.

### Release matrix

**Tagged at v0.1.93:** `homeCore` (core), `hc-thermostat` 0.1.18. App:
`hc-web-svelte` v0.1.29.

### Upgrade notes

- Update core, the app (0.1.29) and `hc-thermostat` (0.1.18) together.
  The house has no thermostats set up today, so nothing changes until one
  is added.
- A config entry with a target such as `setpoint = 68` used to stop the
  plugin. Now that thermostat alone is skipped until you press "Make it
  68 °F (20 °C)" on the Thermostat page or fix the file.
- New in config: `kind` (`ac`, `heater` or `fan`; an entry without one
  follows its mode), `max_run_secs`, `sensor_timeout_secs`, `on_stale`
  (`off` by default, `hold` to keep the old behavior) and
  `override_secs`. New thermostats get their kind's guards (AC 3 min on /
  5 min off). An AC with no guards gets a notice; very large swings and
  guards are capped.
- **Off now means off and left alone**: one OFF is sent, then the switch
  is not touched. **No current reading now turns the switch off** (it used
  to hold it).
- Attributes: `actuator_last_error` → `last_command_error`;
  `last_update` removed. New: `kind`, `reason`, `sensor_readings`,
  `actuator_confirmed`, `actuator_online`, `on_since`, `hold_setpoint`,
  `hold_until`, `override_until`, today's run figures (`run_secs_today`,
  `cycles_today`, `longest_run_secs_today`, `today_from`) and the new
  settings above. `hvac_mode` offers only the kind's modes.
- Actions: `hold`, `resume`, `start_now` and `resync` are new; the
  plugin's `reload_config` is gone (homeCore already restarts a plugin
  when its file changes).
- Holds, hand-flip overrides and the compressor guard's timer survive a
  plugin restart but not a core restart.
- Not yet tried against the real plugs: real Z-Wave and YoLink confirm
  timing, and a heater plug's own auto-off. Set a heater plug's auto-off a
  little longer than the thermostat's longest run.

**App v0.1.30 (2026-10-28)** follows with no core change. It is a polish pass
across the whole app, from a walkthrough of every screen:

- **Numbers that agree.** Settings, System, Devices and Plugins count the
  same way: plugin scenes go with scenes ("1 scene · 81 from plugins"), and
  a plugin turned off on purpose isn't counted as trouble. "Last backup"
  goes by calendar day.
- **Times, dates and units said one way.** Your own 12- or 24-hour clock
  everywhere, never "02:04 PM"; "Today" and "Yesterday"; "12 d ago", not
  "285 h ago"; degrees against the number ("70.7°F"). Device pages say
  times, named values ("Lock failed", a WLED effect's name) and colors
  instead of raw data.
- **Offline looks offline.** A card for a device that's offline drops its
  switch and controls and says "Offline", the same word on every card.
- **One Edit button** on Home and each room: "Just for me" (the old
  Customise) or "For everyone".
- **Alerts:** each alert is one card with its buttons inside, always in the
  same order; the quieter choices are behind "⋯"; a count and "Mark all
  seen".
- **Wording:** "Delete…" for anything that destroys, "Remove" only for
  taking something out of a list, "Uninstall…" for plugins.
- **The automation editor:** triggers, checks and steps are all added from
  the same picker; an unfinished part reads "(choose a device)"; a new
  automation's to-do list waits for its first Save.
- **On a phone:** More lists your rooms; nothing scrolls over the header;
  Devices' filters scroll in one row; the "devices may be gone" banners
  fold into one line.
- **Pages** is out of the menus until it's built.
- Plugin cards hold their place while they load instead of swapping in, and
  their names wrap to two lines.

**Plugins' cards, same day, no core change:** `hc-hue` 0.2.4 (the
card laid out as the app's own, with its symbol, switch and color bar; a
switched-off light's switch no longer dims), `hc-wled` 0.1.24 and
`hc-sonos` 0.1.18 (an offline controller or speaker says "Offline" with
nothing to press), `hc-zwave` 0.1.18 and `hc-roku` 0.1.14 ("Offline", not
"Not answering"), `hc-yolink` 0.1.18 (the cold limit shows an example, not
a dash). Update the app first; the plugins' cards follow it.

**App v0.1.31, `hc-sonos` 0.1.19 and `hc-hue` 0.2.5 (2026-10-28)**, no core
change:

- **Sonos playlists.** The plugin always read your Sonos playlists; now its
  screens show them: under Favourites on its page (pick, choose speakers,
  Play), as a Playlists tab on a speaker's panel, and as "Play a playlist"
  in automations.
- **Restarting or updating a plugin.** "…is restarting" and "…installed and
  starting" now clear once it's running again, instead of staying up. A
  plugin updated while the app is open keeps its own screens and offers
  "Reload to see its new screens"; it used to fall back to the general
  plugin page. The Settings tab reads its form again after a restart.
- **Panels.** A light that's off shows its last brightness, faded, not
  "0%". Sonos's panel fills its dialog, shows a music note where there's no
  artwork, and an offline speaker shows nothing to press. Hue's light panel
  no longer repeats "Off".
- **Smaller things.** "For everyone" no longer opens with a note about
  changes to things that are gone (Done tidies them away). A rule's page
  doesn't say the rule twice. Automations: one link style, "Show them all"
  on an empty search, a tidier phone layout. Add a person says a short
  password as you type. Me labels its unit rows. A plugin's custom log rule
  is shown instead of an empty box.

**App v0.1.32 (2026-10-28)**, no core change, the last of the polish pass:
System shows a person's identical connections once ("× 6"); Alert rules
say what "Add rule" still needs, give their times in your clock ("between
11:00 PM and 5:00 AM") and write "14°F"; the settings search runs full
width; choosing a backup file is no longer a red button (the warning comes
at Restore); a plugin's "Delete all its devices…" is an ordinary button;
Add a plugin says "Update to …" for a newer version; and Add a card's
filters show there are more to scroll to.

---

## v0.1.92, 2026-10-21

**Theme:** Roku gets its own screens, with every channel's real icon, and
the Roku plugin is reworked.

### What you'll notice

- **Open a channel by its icon.** Each Roku's panel starts with "Open a
  channel": its channels with their own icons from the Roku, most used
  first, and the one playing lit. "All 43 ›" opens every channel, A to Z, with
  a search. Icons are kept by the plugin, so they show at once and survive
  a restart.
- **The Roku panel**: what is on (channel and position, an input, or off),
  a power button, the remote (arrows, OK, Back, Home, replay, options,
  rewind, play/pause, fast-forward, volume, mute, typing on the screen, and
  "Find my remote" where the Roku has it), and on TVs an Inputs tab with
  the inputs named as you named them on the TV.
- **The Roku page**: each Roku with its channel strip, room, model,
  address, network, Roku OS, whether phone control is allowed, and how many
  channels and inputs it has, plus "Open the remote", "Refresh channels",
  and "Forget it" for a found Roku that is gone for good.
- **Cards**: a Roku card with play/pause, volume and power, and in large
  size its four most used channels. A TV that is off has "Turn on".
- **In automations**: open a channel (picked by its icon), switch input,
  turn on or off, or press a button a number of times. Opening a channel
  on a TV that is off turns it on first.
- **Remote presses arrive in order.** A burst of presses no longer jumbles
  or drops, and the Roku is checked once afterwards instead of after every
  press.
- **A Roku that refuses control says so.** If "Control by mobile apps" is
  off, the device shows why and an alert gives the fix (on the Roku:
  Settings › System › Advanced system settings › Control by mobile apps ›
  Network access: Default). It clears on the next command that works.
- **A TV that is off keeps its channels and inputs**, including after a
  restart, so the 65" TV's panel is never empty. A TV on an input reads
  "On · HDMI 1" rather than "playing", and one that is off shows no input.
- **A Roku that stops answering** stops showing what it was playing; it is
  never removed. One that changes address is found again by its serial
  number and keeps its id, name, room and automations.
- **A TV fully off can be woken after a restart**: the plugin remembers its
  network address for Wake-on-LAN.
- Settings no longer re-register every few seconds, and a Roku's state no
  longer carries its network name and hardware addresses.

### For integrators

- `GET /plugins/{id}/files/{file}`: a picture a running plugin keeps
  (png, jpg, webp, gif; up to 4 MiB), passed through and cached for good;
  a plugin gives a file a new name when it changes. The plugin side is the
  Rust SDK's `with_files_dir`; plugin screens get the address from the new
  optional `host.fileUrl(path)`.
- Rust SDK 0.6.2: `with_files_dir` and `with_async_handler` (plugin actions
  that run without holding up the others).

### Release matrix

**Tagged at v0.1.92:** `homeCore` (core), `hc-roku` 0.1.13. App:
`hc-web-svelte` v0.1.28.

### Upgrade notes

- Update core, the app (0.1.28) and `hc-roku` (0.1.13) together; channel
  icons need all three. On an older app the screens show colored name
  tiles instead.
- Roku device ids are unchanged. No house automations use Rokus.
- Removed from Roku state: `device_info`, `model_name`, `model_number`,
  `software_version`, `friendly_name`, the MAC addresses and the network
  name. Renamed: `supports_wake_on_lan` → `supports_wake_on_wlan`. `state`
  is `idle` on an input (was `playing`) and when off (was `stopped`);
  `source` is empty when off (was "Home"); a TV with its screen off
  ("DisplayOff") counts as on.
- Actions: `next` / `previous` became `rewind` / `fast_forward`;
  `app_icon` is gone; `forget_device` and `status` are new. New
  attributes: `media_position_updated_at`, `last_command_error`, and
  `icon` and `launches` on each channel.

---

## v0.1.91, 2026-10-21

**Theme:** an alert can start automations, and they stay tied to it, for
every kind of alert and every plugin.

### What you'll notice

- **"Do something…" on every alert** (Alerts page): choose what it covers:
  this device, any device like it (any YoLink leak sensor, including ones
  you add later), or every alert of its kind. Then choose when: it happens, it
  ends, or it's still on after 10 minutes. The automation editor opens with
  that trigger filled in, a banner saying which alert starts it, and a few
  steps to start from. The alert's words can go in any message as
  `{alert.message}`.
- **Settings › Alert rules shows what each alert starts.** Under every alert
  rule, every plugin alert type, and a new "homeCore's own" section (wet,
  smoke, offline, jammed, low battery) is a "When it happens:" line naming its
  automations, with "+ Do something…". Automations you wrote by hand that
  start from an alert are found and listed too.
- **Alerts and their automations are looked after together.**
  - Turn an alert rule off, set a plugin alert to "Show it: Off", or ignore
    an alert, and the automations it starts wait (their cards say so) and
    come back when you turn it on again.
  - Deleting an alert rule that starts automations asks first: delete them
    too, or keep them turned off. An automation that also has another
    trigger keeps running on that one; only the deleted rule's trigger goes.
    A kept automation says its alert was deleted and runs again once you
    give it another trigger.
  - Deleting an automation leaves its alert alone.
- **Automations list:** each card started by an alert says which ("Started by
  the alert “Freezer warming up”"), and a "Started by alerts" filter shows
  just those. Sentences name the alert ("When the alert “Garage door left
  open” is raised", "When an offline alert from YoLink is raised").
- Turning on an automation that can't run is now refused before anything is
  saved (before, it was saved and then failed).

### What is deliberately unchanged

- Alerts still notify on their own ("Tell" / "Also send to"); automations are
  for everything else.
- "When it ends" also runs when an alert is withdrawn (its rule turned off
  or the alert ignored), so clean-up automations still run.
- Automations that watch a device directly (like "Water Valve Off" on the
  leak sensors) aren't tied to an alert and aren't listed under one.

### For integrators

- `GET /alerts/automations`: every automation with an alert trigger, what can
  raise it, and whether it is waiting (`off`, `ignored`, `deleted`).
- `GET /alert-rules/{id}/automations`: what deleting the rule would touch.
- `DELETE /alert-rules/{id}?automations=delete|disable`. Without the choice,
  a rule that starts automations is refused with 409 and the list; a rule
  that starts nothing is deleted as before (204).
- An alert filter's `plugin_id` now also matches homeCore's own kinds on that
  plugin's devices (`{kind: "wet", plugin_id: "plugin.yolink"}`). A filter
  with only `plugin_id` set therefore also matches that plugin's devices
  going offline or wet.

### Release matrix

**Tagged at v0.1.91:** `homeCore` (core). App: `hc-web-svelte` v0.1.25.

### Upgrade notes

- Update the app to 0.1.25 with core. On an older core the app still works,
  without these screens.
- No configuration changes. Existing automations are unchanged.

**YoLink gets its own screens, and leak sensors are read right (2026-10-21)**:
`hc-yolink` 0.1.17 and app `hc-web-svelte` 0.1.26. No core change needed.

- **"Water Valve Off" will start working.** It only runs on changes from
  YoLink itself, and the plugin never marked them that way, so it has never
  fired. From 0.1.17 a leak sensor getting wet runs it and turns the Water
  Valve switch **on**, as the automation says. Check that "on" is the way
  round you want before upgrading.
- **A leak stays a leak.** The hourly check and the check after a restart
  read a wet sensor as dry; now they read it right.
- **The mouse trap's vibration sensor works** (it could never report
  shaking), and so do YoLink motion sensors.
- **Power is right**: the power-meter plug showed 37 W for 3.7 W. Plugs
  without a meter (Office Humidifier Plug, Water Valve) no longer show a
  made-up 0 W.
- **A low lock battery is an alert now.** YoLink's lowest level read as
  25% and never alerted; it now raises the low-battery alert.
- **A sensor that goes quiet goes offline** after 9 hours with nothing, so
  a leak sensor with dead batteries is never shown as dry.
- **Locking and unlocking the Laundry Room Lock from homeCore** sends the
  request newer YoLink locks expect.
- **The live feed from the hub no longer drops** when its sign-in renews,
  catches up after a reconnect, and the hourly check no longer holds up
  leak alerts or lock commands.
- **The YoLink page**: water (all 7 leak sensors), temperatures with what
  each one alerts on, doors, locks, switches, batteries lowest first (in
  YoLink's quarters), and sensors that have gone quiet.
- **A lock opens with Lock and History tabs**: lock or unlock (unlocking
  asks first), the door, the battery, the last problem, auto-lock and beep
  volume, and how it was last locked or unlocked (fingerprint, app, button,
  by itself, homeCore). A lock that fails to lock raises an alert that
  clears on the next success.
- **The freezer opens with "Tell me when"**: warmer than a temperature for a
  while makes an alert rule ("Garage Freezer warming up"), so "Do
  something…" works on it. Leak sensors show when they were last wet, their
  check-in and any sensor fault.
- **Cards**: a lock card, a freezer card, and a "Water" card for the
  dashboard. Room temperature sensors, doors and switches keep the app's
  own cards.
- **In automations**: lock, unlock, change auto-lock, and beep volume.
- The app (0.1.26) lets a plugin's card apply to some of its devices only
  (the freezer gets YoLink's card, room sensors keep the app's).

**Upgrade:** update the app to 0.1.26 with or before `hc-yolink` 0.1.17. No
longer published: `energy_kwh`, the freezer probe's `humidity`, and
`power_w` on plugs without a meter. `power_w` on the metering plug is now
a tenth of what it was. New: `battery_low`, `last_seen`, the lock's
`last_lock_action` / `last_lock_method`, `last_alert_at` /
`last_alert_source`, a leak sensor's `temperature`, `probe_fault`,
`freeze_warning`, and the temperature sensors' own limits. Device ids are
unchanged.

**Caséta gets its own screens, and every Pico press counts (2026-10-21)**:
`hc-caseta` 0.1.15, `hc-lutron` 0.1.22 and app `hc-web-svelte` 0.1.27. No
core change needed.

- **Every Pico press reaches your automations.** A press used to be lost
  whenever the release before it was missed, so pressing the same button
  again did nothing. That is likely why your Pico showed button 5 stuck "pressed".
  Buttons now reset after each press and after a reconnect, holds are
  reported, and the "button pushed / held / released" trigger works for
  Caséta Picos.
- **Picos know their buttons.** One with none set up is the usual 5-button
  Pico (On, Favorite, Off, Raise, Lower); a 4-button scene Pico is learned
  from its first press; a 2-button one is set in Settings, where buttons
  and their names can now be edited. Re-importing the bridge's integration
  report fills in what's missing without touching what you set by hand.
- **A Pico opens exactly like a Lutron Pico**: the same drawn Pico with the
  last press lit, what each button starts (with "+ Make one"), and the last
  press. The app no longer adds its own button readings, chart and raw
  presses under it, for Lutron Picos and keypads too.
- **A silent bridge is noticed** within a couple of minutes (it took about 15),
  a wrong password says so instead of "unreachable" every 5 seconds, and
  reconnects back off.
- **Commands are honest**: one the bridge rejects shows why on the device,
  one sent while the bridge is unreachable is refused at once instead of
  running whenever it comes back, and scenes go offline with the bridge.
- **The Caséta page**: connection, lights and plugs with how each works
  (from Settings) and a "dims — set it to Dimmer?" hint when a light set
  to on/off reports a part level, the Picos and what their buttons do, the
  bridge scenes with Run and how many automations use each, and anything
  the bridge mentions that isn't set up.
- **Cards**: a "Caséta scenes" card for the dashboard (choose which and
  their order) and a small Pico card with its last press.
- **In automations**: run a bridge scene, or press a Pico button (it does
  whatever the button is paired to in the Lutron app).
- A malformed line from the bridge no longer restarts the plugin; renaming
  a scene keeps its automations.
- `hc-lutron` 0.1.22: its Pico panel also lists automations using the
  "button pushed" trigger.

**Upgrade:** update the app to 0.1.27 with or before `hc-caseta` 0.1.15
and `hc-lutron` 0.1.22. Device and scene ids are unchanged. Automations on
`button_N` becoming "press" now fire on every press, not just the first.
`available_buttons` becomes a list of `{number, name}`. New on Picos:
`pushed`, `held`, `released`, `last_button`, `last_button_name`; new on
devices and scenes: `last_command_error`. "Holiday Lights Remote 1"
becomes a 5-button Pico. Devices read offline until the plugin is
connected.

**Lutron notices a silent repeater (2026-10-21)**: `hc-lutron` 0.1.23. When
the main repeater lost power or dropped off the network without closing the
connection, all Lutron devices stayed "online" and commands went nowhere for
about 15 minutes. Now the plugin expects an answer to its keepalive and
reconnects within about a minute. Nothing else changes; no upgrade steps.

---

## v0.1.90, 2026-10-20

**Theme:** readings in each person's own units, and the topic-mapper
profiles in the shared names: step six of the device vocabulary.

### What you'll notice

- **Units are yours.** *Me → Units* chooses °F or °C, and inHg · mph · in or
  hPa · m/s · mm. Until you choose, your browser's language decides (a US
  browser gets °F and US). Cards, device details, history charts, setpoint
  sliders, scenes, automation sentences and fields, and alert levels all show
  your units; what you type is sent to homeCore in °C and metric (70 °F is
  kept as 21.111 °C and shows as 70 again). Each person chooses for
  themselves.
- **Plugin screens follow it too**: the Ecowitt page and cards and the Hue
  sensor panel show your units (needs hc-ecowitt 0.1.21 and hc-hue 0.2.3).
- **The thermostat's "Set the target temperature"** is in your unit
  (hc-thermostat 0.1.17).
- Number fields on a device's actions no longer round to a whole number;
  21.5 was sent as 22.

### Topic mapper (Zigbee2MQTT, Shelly, Tasmota)

- The example profiles report and take the shared names: `brightness_pct`
  (Zigbee's 0 to 254 converted), `color_temp` in kelvin, `open`, `occupied`,
  `battery_pct`, `tampered`, `heat_setpoint`, `hvac_mode`, `hvac_action` in
  words, `locked`; commands take `color_rgb`, `transition_ms` and
  `{"action": "toggle"}`. Shelly's door contact and radiator-valve
  `window_open` read the right way round (both were inverted).
- New coercions: `pct254_to_100`, `pct100_to_254`, `invert_bool`,
  `lock_to_bool`, `bool_to_lock`, `hvac_action_words`, `uppercase`,
  `ms_to_secs`, `secs_to_ms`. A failed coercion now keeps the raw reading
  instead of the whole message.

### What is deliberately unchanged

- homeCore stores °C and metric, as since v0.1.89; only the display changed.
  History recorded in °F before the plugins moved still reads as it was
  stored, so older chart points can look too high.
- An alert rule's label is saved in the words of whoever wrote it ("above
  86 °F").

### For plugin authors

- `host.units` (optional): the person's choice, `show(value, unit)`,
  `toCore(value, unit)` and `subscribe`. Without it (an app before 0.1.21)
  show the schema's unit.
- The SDK READMEs and example lights use `brightness_pct`, the last level
  for `{"on": true}`, and `{"action": "toggle"}`.

### Release matrix

**Tagged at v0.1.90:** `homeCore` (core), `hc-ecowitt-v0.1.21`,
`hc-hue-v0.2.3`, `hc-thermostat-v0.1.17`. App: `hc-web-svelte` v0.1.21.

### Upgrade notes

- **Using a profile copied from `config/profiles/examples/`?** Your copy keeps
  the old names until you copy the new example over it. Mapped devices then
  report the new names. Automations reading `brightness`, `contact`,
  `occupancy`, `battery`, `target_temp` on them need the new names (the
  vocabulary check lists them).
- Update the app and the three plugins together with core; nothing else to
  change.

**Lutron gets its own screens (2026-10-20)**: `hc-lutron` 0.1.21 and app
`hc-web-svelte` 0.1.22. No core change needed.

- **The Lutron page** shows the repeater connection, your scenes (phantom
  buttons) grouped by room with the light that shows which is on (tap one
  to run it), the keypads with their lit buttons and last press, the Picos
  and visor receivers, and how many switches, dimmers, fans and occupancy
  groups there are. Keypad buttons that still read "Button 5" are pointed
  out.
- **A keypad opens as the keypad on the wall**: pick a button to press it or
  set its light (off, on, slow or fast flash), with its last presses and the
  automations that start on it. **A Pico** is drawn from the buttons it has
  (2-button or 5-button); **a visor receiver** shows its buttons and its
  contact inputs.
- **Cards**: a keypad card in three sizes, and a "Lutron scenes" card for a
  dashboard; choose which scenes and in what order.
- **In automations**, "Press a button" or "Set a light" is picked on the
  drawn keypad.
- Buttons with no engraving are named for what they are: a keypad's raise
  and lower buttons read Raise and Lower, a Pico's On, Favorite, Off, Raise
  and Lower.
- The app (0.1.22) keeps a plugin's panel open while the device's readings
  change (a keypad no longer forgets the button you picked after a press)
  and gives a plugin's automation step a full row. Hue's screens benefit
  too.

**Upgrade:** update the app to 0.1.22 with or before `hc-lutron` 0.1.21.

**Sonos gets its own screens, and grouping works (2026-10-20)**: `hc-sonos`
0.1.17 and app `hc-web-svelte` 0.1.23. No core change needed.

- **The Sonos page** shows your speakers with what each is playing, a
  play/pause button and its volume, your Sonos favorites (pick one, pick
  the speakers, Play), your alarms with a switch each, and which speakers
  aren't answering.
- **Grouping is fixed.** A group shows within seconds of changing, not up to
  five minutes later. Play, pause, skip and favorites go to the group
  whichever speaker you touched. Before, pausing a grouped speaker reported
  success and did nothing. Grouped speakers show the group's music.
- **Play together**: tick the speakers, choose which one the music plays
  from, and the plugin makes the whole group in one go and says speaker by
  speaker what happened ("Living Room didn't answer — try again"). A group
  is one card with a volume for the group and each speaker's own under it.
- **A speaker opens as a player**: artwork, progress (or "Live" for a
  station), transport and volume, with tabs for Favourites, Group and Sound
  (bass, treble, loudness, crossfade, a sleep timer, and on a soundbar
  night mode, speech enhancement and switching to TV or line-in).
- **Cards**: a speaker card in three sizes, and "Sonos speakers" and "Sonos
  favourites" cards for a dashboard.
- **In automations**: play a favorite (optionally at a volume), set the
  volume, pause, or group speakers; the group step names the speakers and
  makes exactly that group.
- **A speaker that stops answering is no longer deleted.** It used to be
  removed after three minutes, losing its room and breaking the automations
  that used it. It now shows offline and comes back on its own; a new
  "Forget" button removes one deliberately. Its id stays the same through
  renames, restarts and a new IP address.
- Also fixed: stereo pairs and surround speakers no longer appear as extra
  speakers; renames in the Sonos app carry through without a restart; Sonos
  playlists and album favorites play (they failed with error 714); a
  command that fails says why on the speaker; a station no longer shows the
  last track's length; one sleeping speaker no longer slows the rest.
- New setting `ssdp` (default on): turn it off to use only the addresses in
  `manual_hosts`.
- The app (0.1.23) leaves out its own artwork, buttons and volume when a
  media player's plugin draws its own panel, so they aren't shown twice.

**Upgrade:** update the app to 0.1.23 with or before `hc-sonos` 0.1.17.
Existing speakers keep their ids.

**Z-Wave gets its own screens, and locks report correctly (2026-10-20)**:
`hc-zwave` 0.1.17 and app `hc-web-svelte` 0.1.24. No core change needed.

- **A lock that said "locked" when it wasn't is fixed.** Several of a lock's
  states (unlocked with a timeout, the inside or outside handle free)
  were reported as locked. Only fully locked now reads locked, and a lock
  that doesn't know says so instead of guessing.
- **The Z-Wave page** lists every device with what it's doing now, its
  power or battery, how good its signal is and when it was last heard,
  warns about a low lock battery, and shows the controller. From it you can
  add a device (pairing, the security PIN for S2 devices, then a name and
  room), remove one, rebuild the network's routes, and download a backup of
  the controller.
- **A lock opens with Lock, Codes and History tabs.** Codes: name each slot,
  add, change, clear, or turn a code off and back on. Codes go straight to
  the lock; homeCore never shows, stores or logs them. History: who locked
  or unlocked it and how (keypad and which code, by hand, by itself,
  homeCore and which automation), wrong codes and jams.
- **Every device gains Health and Settings tabs**: whether it's answering,
  its signal, ping, rebuild its routes, re-interview it, and for one that's
  gone, remove it from the network or replace it keeping its name, room and
  automations. Settings shows the device's own settings by name with their
  ranges and choices.
- **Cards**: a lock card (with a compact size) and a "Z-Wave network" card
  for a dashboard listing only the devices that need something.
- **In automations**: lock, unlock, or turn a code on or off (e.g. the
  cleaner's code only on Tuesdays). New lock readings for triggers: who and
  how it was last locked or unlocked, the code slot used, and jammed.
- **Removing a device now takes it out of homeCore**; before, it stayed
  behind. A device that stops answering, or a lost connection to Z-Wave JS,
  shows offline and is never deleted. Before, a bad reply could remove
  every device.
- **A command sent while Z-Wave JS is unreachable fails and says so** within
  5 seconds. Before, it waited and ran when the connection came back, so an
  unlock could happen hours later.
- Also fixed: S2 devices can be added (only S0 worked); door sensors that
  report "open" in their newer form are read as open; an outlet whose switch
  is on its first endpoint works; a device that refuses a command says so on
  the device; a hung Z-Wave JS server is noticed within a minute; startup no
  longer wakes battery devices and locks.
- The app (0.1.24) leaves out its own lock button and readings when a lock's
  plugin draws its own panel, and names power, energy and current readings
  properly.

**Upgrade:** update the app to 0.1.24 with or before `hc-zwave` 0.1.17.
These attributes are no longer published, so check any automation that uses
them: `name`, `location`, `bolt_status`, `latch_status`, `door_status` (now
`open`), and the raw `cc…_` ones (user codes, alarm type/level, and the
like). Node ids are unchanged. A device removed from Z-Wave while homeCore
was off now stays until you remove it from the Z-Wave page.

---

## v0.1.89, 2026-10-20

**Theme:** one name and one unit for each meaning. This is the core half of the plugins'
move to one set of names (the plugin releases are listed under v0.1.88).

### What you'll notice

- **Timers, modes and homeCore's other own devices take actions** the way
  every plugin's devices do: an automation step is `{"action": "start",
  "duration_secs": 600}`. They now say which actions they take (*Start*,
  *Pause*, *Cancel*, *Add time* on a timer; *Count up* on a counter; *Turn on*
  on a mode), so the automation editor offers them instead of raw JSON. The
  old `{"command": "start"}` still works.
- **A vocabulary check**, `GET /api/v1/system/vocabulary-check`: every
  automation step and every device compared with what the device takes and
  with the shared names. It lists steps that call something the device doesn't
  have, old names, and units that differ from the standard, with what to
  write instead. It only reports; nothing is blocked.

### For plugin authors

- The shared names and units live in `hc-types` (`device_vocabulary`) and
  in the plugin guide's *Names and units*: `brightness_pct` 0 to 100,
  `color_temp` kelvin, `transition_ms`, `open`, `battery_pct`, temperatures
  in °C, and the two command shapes: write an attribute, or call a declared
  action. Convert from the device's own scale inside the plugin.

### Release matrix

**Tagged at v0.1.89:** `homeCore` (core). The plugins moved in the same round
were tagged separately (see v0.1.88).

### Upgrade notes

- **Update core**, then rewrite the timer steps to the new form:
  `core/scripts/vocabulary-rewrite.py --url http://HOST:8080 --user admin
  --phase core` shows them; add `--apply` to write. Nothing breaks if you
  don't; the old form still works.

---

## v0.1.88, 2026-10-19

**Theme:** plugins' own cards on Home and the rooms.

### Cards

- **Devices get their plugin's own card.** Wherever a WLED controller or an
  Ecowitt weather station appears (a room, Home's Pinned, your favorites),
  it now has a card made for it:
  - a WLED controller: on and off, its look as a strip of its colors, what
    it runs and how bright; at the large size, its presets to tap;
  - a weather station: the temperature, humidity, wind and today's rain; at
    the large size, the wind on a compass, UV and pressure.
- **Cards of a plugin's own, added to a page.** Edit → "Add a card" now
  offers plugins' cards beside the house's devices and scenes:
  - **Weather now** (Ecowitt): the weather at a glance, with the pressure
    trend; large, also UV, lightning and sensors with low batteries;
  - **Quick presets** (WLED): the presets you choose, on the controllers you
    choose, each found by name on every controller; set up from the card's
    Settings in Edit.
  Each one added is its own card, with its own settings on that page, kept
  by the web app, not by homeCore.

### For plugin authors

- Two new places for a plugin's screens: `device.card` (its devices' card)
  and `dashboard.card` (a card of its own, with a name for "Add a card", the
  sizes it can be and an optional settings element). The `hc-tile` class
  gives a card the app's own frame. See `@homecore/plugin-ui` (`core/sdk/ui`).
- The SDKs (Rust 0.6.1, Python 0.5.1, Node.js 0.4.1, .NET 0.4.1) now pass a
  plugin's slots through as declared (homeCore decides which exist), so a
  plugin is no longer held back from a newer slot by an older SDK. The
  slot-filtering helpers the non-Rust SDKs had (`validated()` and their slot
  lists) are gone.

### Release matrix

**Tagged at v0.1.88:** `homeCore` (core), `hc-wled` 0.1.20, `hc-ecowitt`
0.1.19. The Rust plugin SDK is 0.6.1. The web app,
`ghcr.io/homecore-io/hc-web-svelte`, is released separately as v0.1.19.
Python SDK v0.5.1, Node.js SDK v0.4.1, .NET SDK v0.4.1.

### Upgrade notes

- **Update core, the web app, WLED and Ecowitt** to see the cards. In any
  other order nothing breaks: a device keeps its generic card until its
  plugin carries one.
- Nothing about pages changes on its own: plugins' cards appear only where
  someone adds them, and devices' own cards replace the generic ones in place.

**App v0.1.20 (2026-10-19)** follows with no core change:

- **Add a card is sorted.** Chips along the top narrow it to a kind of thing
  (lights and switches, sensors, scenes, media, locks and doors, modes and
  timers, hubs and remotes, plugins' cards), each with a count that follows
  the search. Everything is grouped under its room, so a hub's scenes that
  share a name in every room ("Bright", "Bright", "Bright") are told apart,
  and each says what it is ("Scene · Hue", "Temperature sensor"). Plugins'
  cards come first, with what they show.
- **The sidebar folds** to its icons for more room: its button at the top,
  or Ctrl+\ (⌘\ on a Mac). Each screen remembers its own choice.
- **homeCore has its mark:** the roofline over a dot from the old web app, in
  the app's colors: brown in light, amber in dark, and a household's own
  palette when it has one. It is the browser tab's icon, the sidebar's and
  the sign-in page's, and the icon on a phone's home screen.
- Fixed: Edit mode on a phone was wider than the screen and scrolled
  sideways.

**hc-hue 0.2.0 (2026-10-19)** follows with no core change. Philips Hue gets
its own screens, and a faster, steadier plugin under them:

- **Its screens.** Its page lists each bridge (live, or checked every
  minute), adds a bridge (homeCore looks for it, you press its button), and
  shows every room and zone, which ones are devices of their own (switch it
  there), and what needs a look. A light's panel has white across the lamp's
  own range, a color wheel, a gradient lamp's color points, Hue's effects
  with their speed, and its room's scenes as swatches of their colors. A
  room's panel applies its scenes (colors moving or still, with a fade) and
  sets all its lights at once. A motion sensor shows the day's motion; a
  switch shows each button and how it was last pressed.
- **Cards.** Hue lights glow in their own color on Home and the rooms; a
  room's card shows each of its lights; large cards carry the room's scenes.
  **Hue scenes** is a card to add yourself: the scenes of the rooms you
  choose, and All off.
- **Automations.** A Hue step applies a scene, sets a look (white, color,
  effect, brightness or a step brighter or dimmer), flashes the lights and
  puts them back (for a doorbell or a leak), or turns them on or off, each
  with a fade. A Hue switch's buttons are told apart: start on "Brighter
  held", not on any press.
- **Faster and steadier.** Reading a bridge takes one request instead of
  about twenty, and a command is no longer followed by a full read; changes
  made close together are no longer lost; button and dial presses now reach
  homeCore. **With two bridges, every device of one was dropped and added
  back about once a minute: fixed.** Pairing from the bridge's device no
  longer stalls every light while it waits for the button.
- **Alerts:** a bridge or a light not answering, and a software update
  waiting in the Hue app (off unless wanted). A light the bridge cannot
  reach now shows as unavailable.

**Upgrade:** update the plugin. Rooms and zones stay devices or not as they
were set (`publish_grouped_lights_for`); turn others on from its page.
Automations keep working; a room's device now also takes color and white.

**hc-hue 0.2.1 (2026-10-19)** follows, again with no core change:

- **Smart scenes** (Hue's ones that change through the day, like *Natural
  light*) are scenes in homeCore now, to apply like any other.
- **Your own scenes from a room's panel:** save how its lights are now as a
  new scene, rename a scene, or delete one from the bridge.
- **Changes in the Hue app follow.** A light renamed or moved to another
  room, and a scene added, renamed or deleted, reach homeCore within seconds;
  before, a rename never did and a deletion could take a minute.
- **A bridge's address can be changed** on the plugin's page. homeCore first
  checks the new address answers as that same bridge, so a typo cannot point
  it at another one.
- **A room's panel lists the zones** its lights are also in.

**Upgrade:** update the plugin; nothing to change. Entertainment areas are
deliberately unchanged: starting one needs an app streaming colors over
Hue's own protocol, which homeCore does not speak.

**hc-wled 0.1.21 (2026-10-19)**, no core change: an automation step written
before WLED had its own step form (a preset, playlist or look with
`"on": true` beside it) now opens in that form instead of as JSON, and
keeps the `"on"` when saved. These automations always ran; only the editor
could not show them. **Upgrade:** update the plugin; nothing to change.

**hc-wled 0.1.22 (2026-10-19)**, no core change: a WLED step that applies a
preset now has a **Power** choice (*as the preset has it* or *turn it on*)
and says under it whether the chosen preset turns the strip on by itself.
A WLED preset turns the strip on only when it was saved with *Include
brightness*; one saved without leaves a strip that is off, off. Check your
"on at sunset" automations. **Upgrade:** update the plugin.

**hc-zwave 0.1.15, hc-thermostat 0.1.15, hc-caseta 0.1.13 and hc-sonos 0.1.15
(2026-10-19)**, no core change. Fixes for things that did nothing or said too
much, found by an audit of how every plugin names what devices report:

- **Z-Wave locks no longer publish their door codes.** A lock's User Code
  slots were published as device attributes in the clear, readable by anyone
  who could read devices, and kept in history. They are never published now,
  and updating the plugin clears them from current state on its first start.
  **They stay in history and in any backup taken before.** Delete them from
  `history.db` with
  `DELETE FROM state_history WHERE attribute LIKE 'cc99_usercode%' OR attribute LIKE 'cc99_admincode%' OR attribute LIKE 'cc99_mastercode%';`
  and, since they were exposed, consider changing the codes.
- **Z-Wave** no longer reports what a switch, dimmer or lock was *told* as
  what it *did*; only the device's own report counts. A thermostat's heating
  setpoint is read and written where zwave-js keeps it, and color lights are
  polled on the right command class.
- **Virtual thermostat:** setting the target temperature or mode from the app
  or an automation did nothing; it works now. A change also no longer
  restarts the plugin (and re-sends its switch command): changes are kept by
  homeCore, and a later edit to the config file still wins.
- **Caséta:** scene and shade buttons did nothing from the app or an
  automation; they work now.
- **Sonos:** *Group with…* always failed; it works now.

**Upgrade:** update the plugins. Nothing to change.

**The plugins move to one set of names (2026-10-20)**: `hc-hue` 0.2.2,
`hc-wled` 0.1.23, `hc-zwave` 0.1.16, `hc-isy` 0.1.12, `hc-lutron` 0.1.20,
`hc-caseta` 0.1.14, `hc-yolink` 0.1.16, `hc-ecowitt` 0.1.20,
`hc-thermostat` 0.1.16, `hc-sonos` 0.1.16, `hc-roku` 0.1.12. No core change
needed. Every plugin now reports and takes the same idea under the same name,
in the same unit: light level is `brightness_pct` (0 to 100) everywhere, white
warmth is `color_temp` in kelvin, fades are `transition_ms`, a door is `open`,
a battery is `battery_pct`, and **temperatures are °C** whatever the device
or its own setting says. The list is in the plugin guide, *Names and units*.
**This renames what devices report, so automations that use an old name stop
matching**; see the upgrade steps.

- **Hue:** `color_temp` in kelvin only (`color_temp_mirek` is gone);
  temperature always °C and light level always lux, as `illuminance`; a
  contact sensor reports `open`; fades are `transition_ms`. The *Temperature
  in* and raw-light settings are gone. Rooms and zones declare *Activate a
  scene*, and stop offering color and white they never reported. A
  brightness above 0 turns a light on.
- **WLED:** `brightness_pct` only (the 0 to 255 `brightness` is gone);
  `color_temp` in kelvin replaces `cct`; the main color is `color_rgb`
  `{r, g, b}`; fades are `transition_ms`; `led_power_mw` was really
  milliamps and is now `led_current_ma`. A preset, effect and palette are
  `preset_id`, `effect_id`, `palette_id`; *Restart* is the one restart.
- **Z-Wave:** dimmers report `brightness_pct` (from Z-Wave's 0 to 99) and `on`;
  `on: true` brings back the last level. `contact_open` → `open`, `tamper` →
  `tampered`, `battery` → `battery_pct`. Sensors are read in the unit the
  device reports and converted (°C, hPa, lux, W). Thermostats report
  `heat_setpoint` / `cool_setpoint`, `hvac_mode`, `hvac_action` in words and
  `fan_mode`. Covers report `position` (100 = open) from the right command
  class; a garage door opener is a cover with `open`, no longer a lock.
- **ISY:** `brightness_pct` only, read in the scale each device reports;
  `on: true` brings back the last level. Thermostats in °C with
  `heat_setpoint` / `cool_setpoint`; writing a setpoint no longer sends ten
  times the value. Sensors report `temperature`, `humidity` … by their unit.
  Barrier doors read 0 or 100; leak sensors read the same from events as from
  a full read.
- **Lutron and Caséta:** `brightness_pct` only; `occupied` only (`occupancy`
  is gone); fades are `transition_ms`, sent in fractions of a second. `on:
  true` brings back the last level rather than 100 % (and Caséta fans no
  longer go to 50 %). A Lutron scene reports `active` instead of `on`; a
  contact input reports `cci_N_open` true/false instead of `cci_N`
  "open"/"closed". Caséta no longer reports unknown occupancy as vacant.
- **YoLink:** `battery` → `battery_pct`, `humidity_pct` → `humidity`, a
  lock's `door_open` → `open`; temperatures °C (the plugin's temperature-unit
  setting is gone). A temperature-only probe now reports.
- **Ecowitt:** the same reading has one name whether polled or pushed, in
  °C, hPa, m/s and mm (`rain_daily_mm`, `wind_gust` …); solar radiation is
  `solar_radiation` in W/m²; soil moisture `soil_moisture_pct`; leaks
  `water_detected`. An unreadable value is skipped instead of reported as 0.
  Some sensors keep one device id on both paths now, so a few get a new one.
- **Virtual thermostat:** `temperature`, `hvac_mode` and `hvac_action`
  (*heating*, *cooling*, *idle*, *off*); `sensors_stale` says the sensors went
  quiet. `setpoint` and `hvac_mode` can be written directly. **In °C.**
- **Sonos:** `media_title`, `media_artist`, `media_album`, `media_position`,
  `media_duration`; it reports *stopped*; `volume` and `muted` can be written
  directly. **Roku:** *muted* sets mute instead of toggling it.

Each plugin clears its old names from homeCore on its first start, so an
automation reading one fails visibly instead of reading a frozen value.

**Upgrade:**

1. **Before updating the virtual thermostat, change its config to °C**:
   for example `setpoint = 21.7` and `hysteresis = 0.5` for 71 °F and 1 °F.
   It refuses a setpoint outside −40 to 45 °C and will not start with a °F
   one.
2. **Before or after:** `core/scripts/vocabulary-rewrite.py --url
   http://HOST:8080 --user admin --phase now` shows the automation steps that
   can move to the new form with today's plugins (Lutron LED and scene steps,
   WLED's `preset`); add `--apply` to write them.
3. **Update the plugins.**
4. **Straight after:** run it again with `--phase plugins` for the renamed
   attributes (`humidity_pct` → `humidity`, a Lutron scene's `on` →
   `active`, …), then `--apply`. It never converts a temperature threshold;
   it lists any automation comparing one, to check by hand, since those were
   in °F.
5. Devices whose id changed (a few Ecowitt sensors) stop updating; remove the
   old ones.
6. The web app shows temperatures in °C until a release that converts to the
   unit you choose.

---

## v0.1.87, 2026-10-19

**Theme:** WLED's screens now come with WLED, and plugins' screens can do more.

### WLED

- **Nothing to relearn.** WLED's plugin page, a controller's panel and the
  automation editor's WLED step look and work as they did. They now come
  with the WLED plugin itself, so they update with it, not with the app.
- **Names everywhere.** Each controller now tells homeCore the names of its
  presets, playlists, effects and palettes, so automations say "Halloween 1"
  everywhere they are shown: in the moments (Eaves lights' preset becomes
  "Halloween 1"), the checks and the steps.
- **Firmware from a file** goes to the plugin through homeCore now; the
  plugin backs the controller up, sends the file and waits for it to come
  back, as before. A file that isn't a firmware image is turned away before
  anything happens to the controller.

### For plugin authors

- A plugin's screens can now also be the automation editor's form for steps
  on its devices (`rule.step`), and word those steps in automation sentences.
- `host` gained `upload` (send a file to one of the plugin's actions,
  `POST /plugins/{id}/upload/{action}`, up to 32 MiB), `store` (documents
  the app keeps for the plugin's screens), `fetch` (homeCore's API as the
  viewer) and each device's firmware version.
- A plugin that names a device's numbers in its schema (`options` on an
  integer attribute) gets those names in every picker and sentence with no
  screen of its own.
- The Python (0.5.0), Node.js (0.4.0) and .NET (0.4.0) SDKs can serve a
  plugin's own screens, like the Rust SDK (now 0.6.0, which also receives
  files sent to actions).

### Release matrix

**Tagged at v0.1.87:** `homeCore` (core), `hc-wled` 0.1.19. The Rust plugin
SDK is 0.6.0. The web app, `ghcr.io/homecore-io/hc-web-svelte`, is released
separately as v0.1.18. Python SDK v0.5.0, Node.js SDK v0.4.0, .NET SDK v0.4.0.

### Upgrade notes

- **Update core, the web app and WLED together.** The app no longer contains
  WLED's screens: with an older WLED, its controllers show the generic
  screens until WLED 0.1.19 is installed (Plugins → WLED → Update). An older
  core drops WLED's automation step form and can't take a firmware file.
- Automations, presets and controllers are untouched.

---

## v0.1.86, 2026-10-19

**Theme:** plugins can bring their own screens. Ecowitt is the first.

### Ecowitt has its own page

- **The Ecowitt plugin's page** now shows:
  - whether the gateway is reporting, and where its uploads go (it says so
    when they go to a port the plugin isn't listening on, and offers to point
    them here);
  - the weather now: outside, the wind on a compass, rain, and sky and air;
  - every sensor with its reading, its battery in the right terms for its
    kind (OK/low, volts or level), and when it was last heard;
  - "What the gateway hears": each paired sensor's signal, on demand;
  - the plugin's settings.
- **The weather station's panel** (open the station from any page) shows the
  weather now, the last day of temperature, wind and pressure, and the other
  sensors on the same gateway.

### For plugin authors

- A plugin can carry web components (a page for itself, a panel for its
  devices) beside its program, and serve them itself. homeCore passes the
  files to the web app and keeps none, so the screens are always the ones the
  running plugin carries, however it was installed (registry, file, source
  build, plugin runtime). Rust SDK 0.5.0: `with_ui_dir`. The `host` interface
  the app hands each component is described by `@homecore/plugin-ui`
  (`core/sdk/ui`); `plugins/hc-ecowitt/ui` is a complete example.
- A plugin's release packs its `ui/` folder into its package when it has one.

### Release matrix

**Tagged at v0.1.86:** `homeCore` (core), `hc-ecowitt` 0.1.18. The Rust
plugin SDK is 0.5.0. The web app, `ghcr.io/homecore-io/hc-web-svelte`, is
released separately as v0.1.17, which shows plugins' own screens.

### Upgrade notes

- **Update core, the web app and Ecowitt together** for the new screens.
  Any one alone changes nothing you can see: an older app or an older core
  shows the screens as before, and an older Ecowitt carries none.
- Nothing about Ecowitt's readings, devices or automations changes.

---

## v0.1.85, 2026-10-18

**Theme:** WLED controllers in full, plugins that raise alerts, and
automations that act on alerts.

### WLED

- **Changes made outside homeCore now show up.** With newer WLED firmware,
  the plugin couldn't read the controller's description at start, took it for
  unreachable and polled every 30 seconds. It also never read the live
  connection it should have used. Both are fixed, so a change made in WLED's
  app, on a button or by another WLED reaches homeCore at once.
- **Everything WLED does, from its device page:** every segment (split, join,
  add, delete, their LEDs, grouping, direction, white temperature), each
  effect with only the controls it uses (named as WLED names them), colors
  and palettes drawn in their colors, presets and playlists by name (save,
  rename, delete, the preset at power-on), nightlight, sync with other WLEDs,
  live data, sound, the controller's own timers and LED outputs, backups,
  restoring them, and copying presets between controllers.
- **Firmware updates.** homeCore looks for new firmware for each controller's
  own board (daily, from WLED's GitHub releases, on the channel you choose),
  shows it on the System page, and installs it (from GitHub or a file you
  choose), backing the controller up first and checking it came back on the
  new version. "Update all" goes one controller at a time.
- **Several controllers:** the plugin page lists them with the address each
  is reached at (which can now be changed there), finds new ones on the
  network, adds one by address, and removes one.
- **Rules name presets and playlists** ("when the eaves start preset
  Halloween 1", "only if the garage is running Halloween Solid"), and a WLED
  step sets a preset, a playlist, a look, the nightlight, power or sync, on
  one controller or several (a preset is matched by name on each).
- **Reboot from the plugin page reaches one controller** when you say which;
  it used to restart every one.

### Alerts

- **Plugins raise alerts about their devices.** WLED's: a firmware update
  is out, one is being installed, one failed, a controller restarted by
  itself. Each kind is listed in Settings › Alerts, to turn off or send to a
  notification channel. An alert can carry a button ("Update…"), and a single
  one can be skipped ("skip 17.0.0") without silencing its kind. A plugin's
  alert is never critical.
- **Automations can start on, check and act on alerts:** when one is raised,
  clears, is seen or has lasted a while; only if one is (or none is) active;
  and press its button, wait for it to clear, mark it seen, skip it, or
  ignore alerts like it for a while (for each such alert, one at a time).
  `{alert.device}`, `{alert.key}` and friends fill in a message.

### Plugins

- **A plugin's action no longer stalls the plugin** while it runs. A long one
  (a firmware install waiting for its controller) used to stop the plugin
  hearing anything, keep-alives included.
- **Read-only plugin information is open to anyone who can see devices**
  (`POST /plugins/{id}/query`), so a household member's screen shows a WLED's
  effect names as an admin's does.

### Release matrix

**Tagged at v0.1.85:** `homeCore` (core), `hc-wled` 0.1.16. The Rust plugin
SDK is 0.4.2 (alerts). The web app, `ghcr.io/homecore-io/hc-web-svelte`,
is released separately as v0.1.14, which uses all of the above.

**App v0.1.15 (2026-10-19)** follows with no core change: the WLED plugin's
page now leads with its controllers instead of a list of the plugin's raw
actions, lists the backups the plugin keeps (put a controller's presets or
settings back, or download one), and has the plugin's few settings
(where the effect catalog lives, polling, which firmware to offer, and
controllers on other networks) on the page itself.

**hc-wled 0.1.17 and app v0.1.16 (2026-10-19)** follow, again with no core
change. Update WLED from the registry, then the app:

- **Install WLED updates by itself, at night**: a choice on the WLED plugin
  page and in Settings › Alerts. It writes an ordinary automation, *Install
  WLED updates at night*, which you can open and change: at 03:00 it installs
  each waiting update in turn, and stops and tells you if a controller doesn't
  come back within ten minutes. It turns on the "Firmware update available"
  alert, which it acts on. Off unless you turn it on.
- **A controller's own setup, in full:** sound (gain, ignore-below, automatic
  gain, smoothing, sound sync, the microphone); timers at a time or at
  sunrise/sunset with an offset, on chosen days and dates; buttons (what a
  press, long press and double press do), the IR remote; its name and
  address on the network, moving it to another Wi-Fi network, its own access
  point; and its clock. Hardware and network changes restart the controller
  and ask first: a wrong address or Wi-Fi password takes it off the network
  until it is fixed from its own access point.
- **Segments:** drag a boundary on the strip, or move it with the arrow keys.
- **Presets:** copy one preset to another controller, or duplicate it.
- The IR receiver's and microphone's pins were shown hidden, as if secret;
  they are now shown and can be changed.

The plugin SDKs for Python (0.4.0), Node.js (0.3.0) and .NET (0.3.0) can now
raise alerts, as the Rust SDK has since 0.4.2.

### Upgrade notes

- **Update WLED to 0.1.16 with core**, from the registry as usual. Older
  plugins work with this core unchanged.
- **WLED's "firmware update available" alert is off until you turn it on**
  (Settings › Alerts); the System page lists updates either way.
- Rules that set a WLED's preset, effect or palette by number keep working.
- If you put the web app behind your own proxy, let requests of a few
  megabytes through to it, for installing firmware from a file.

---

## v0.1.84, 2026-10-18

**Theme:** Keys and sign-outs that mean what they say, rules that can ask
more, and plugins that say what's dangerous.

### Security

- **An API key can't make or change keys anymore** unless it was given
  `api_keys:admin`. Before, any key (a wall tablet's display key included)
  could make itself a new key with everything its owner's role allows, widen
  itself, or drop its address fence. A key made by anyone also never gets
  more than the person or key making it holds.
- **Logs are for admins** (`GET /logs`, `/logs/stream`). Before, any
  signed-in person or key, a display included, could read them.

### Signing in

- **Signing out ends the session in homeCore, at once** (new
  `POST /auth/logout`, used by the app). Before, signing out only forgot the
  browser's cookies, and the session kept working.
- **Ending a session from another device takes effect at once**, not when its
  access token ran out (up to a day). This holds across a restart.
- **The sessions list marks the one you're using** (`current`).

### Automations

- **An if/otherwise can ask anything a rule's own checks can**: a calendar, a
  house value, a private boolean, time since a change, who changed it last.
- **Testing a rule answers house-value and calendar checks** instead of
  saying no; a private boolean says it can't be told in a test.
- **Rules paused by another rule can be seen and resumed**
  (`GET /automations/paused`, `DELETE /automations/{id}/pause`).
- **"Use the value that started it" works.** A step sent the bare reading
  (`true`) as the whole command, which a device couldn't use; it now sends it
  under the step's setting (`{"on": true}`), so one device can follow another.
- **Starting a timer keeps its own length and its "start again"** unless the
  start says otherwise. A rule's longer start no longer replaces the timer's
  own length.
- **Every calendar moment of a rule counts**, not only the first.
- **A threshold helper is re-checked when its line changes**, not at the next
  reading.

### Notifications, backups, the broker

- **Pushover "Emergency" works.** It needs how often to repeat and when to
  stop, which homeCore never sent, so every emergency message failed. New
  `retry` (default 60 s) and `expire` (default 1 h) on a Pushover channel.
- **A kept backup can be put back where it is**
  (`POST /system/backups/{name}/restore`; Data & backups › Put back…),
  without downloading and uploading it.
- **The MQTT v5 listener can be turned off**: `[broker] v5_port = 0`. The
  form said "empty = off", but empty meant 1884.
- The "Serve the bundled UI" switch is gone from the form: it did nothing
  without a folder the form doesn't offer. `homecore.toml` still takes both.

### Live updates

- **A screen that falls behind is brought up to date.** One too slow to keep
  up used to miss changes silently until it reconnected; it is now sent the
  house as it stands.

### Plugins

- **A plugin can mark an action dangerous**, and a screen asks first. Marked:
  WLED's reboot (every strip), Ecowitt's gateway reboot, Z-Wave's exclude,
  Hue's unpair and clean-up, Roku's forgetting stale devices.
- **WLED effects and palettes by name.** WLED publishes their names and
  offers "Choose an effect" / "Choose a palette".
- **The thermostat's actions start from its current setpoint and mode.**

### Release matrix

**Tagged at v0.1.84:** `homeCore` (core), `hc-wled` 0.1.15,
`hc-thermostat` 0.1.14, `hc-ecowitt` 0.1.17, `hc-hue` 0.1.18, `hc-roku`
0.1.11, `hc-zwave` 0.1.14. The web app, `ghcr.io/homecore-io/hc-web-svelte`,
is released separately (v0.1.13 uses the above, and also: a password reset
for someone else works again, readers of the audit and plugins can open
them, calendars for anyone who makes rules, house values on the automations
list, and plugin fields keep their names and help).

### Upgrade notes

- **Anything that read logs without being an admin** gets 403 now. Use an
  admin's key for it.
- **A script whose key makes or changes keys** needs `api_keys:admin` on it.
- **Sessions signed in before the upgrade** can't be ended at once: they
  carry no session id. They still end when their access token runs out;
  signing in again gives a session that can.
- Plugins update from the registry as usual; core works with the old ones.

---

## v0.1.83, 2026-10-18

**Theme:** Backups homeCore makes by itself, a list of where you're signed
in, and a newer Rust toolchain.

### Backups

- **homeCore backs itself up once a day.** Each backup is the same file
  **Back up now** gives you, kept in `backups/` in homeCore's home
  (`/homecore/backups` in the container, so on the `homecore-data` volume).
  The newest 7 are kept, and older ones are deleted. How often, how many
  and the folder are under Configuration › Backups (`[backup] every_hours`,
  `keep`, `dir`). `every_hours = 0` turns the schedule off.
- **A restart doesn't add a backup.** The next one is due a full interval
  after the newest one already in the folder.
- **Each one counts as a backup**: it's in the audit like one you take, so
  "Last backup" on Data & backups includes it.
- **The kept backups can be listed and downloaded** (`GET /system/backups`,
  `GET /system/backups/{name}`; Settings › Data & backups). Admins only.
- They sit on the same disk as homeCore. Keep a copy somewhere else as well.

### Signing in

- **See where you're signed in** (`GET /auth/sessions`; Me › Signed in):
  each browser or app, since when, and when it was last used.
- **Sign one out** (`DELETE /auth/sessions/{id}`), or **sign out
  everywhere** (`POST /auth/sessions/end-all`). Signing out everywhere ends
  every session of yours at once, including the one you're using. Both are
  recorded in the audit.
- Sessions started before this release don't know their browser or start
  time. They show what they can until they next sign in.

### Under the hood

- **Rust 1.99.** CI, the container and the release binaries (core and
  plugins) are all built with Rust 1.99 now. Before, CI and the container
  used 1.95, and release binaries used whatever was newest that day. The
  container's base is Alpine 3.24 (was 3.23).
- No other change you'd see.

### Release matrix

**Tagged at v0.1.83:** `homeCore` (core). The web app,
`ghcr.io/homecore-io/hc-web-svelte`, is released separately. App v0.1.12
uses the above: the backup schedule and list on Data & backups, and Signed
in on Me. It also, by itself:

- tells an admin on the System page when a newer homeCore or app is out.
  The app's server asks GitHub at most every six hours; homeCore never
  does. `HC_UPDATE_CHECK=off` on the app's container turns this off.
- offers every option a device action takes.
- adds number and color controls (WLED).
- lists a plugin's own devices in its settings.
- keeps screens up to date as they change.
- shows each person only what their role lets them use.

### Upgrade notes

- **Backups start by themselves.** The first is made when homeCore starts
  after the upgrade, then one a day. Each is about the size of the state and
  history files together, times the 7 kept. Set `[backup] every_hours = 0`
  if you don't want them.
- Nothing else to do.

---

## v0.1.82, 2026-10-18

**Theme:** Removed devices stay removed, helpers and modes that can be
changed fully, and the old ways of making timers and switches gone.

### Devices

- **A plugin device you delete stays deleted.** It used to come back the
  next time its plugin reported it. homeCore now remembers it: its plugin
  reporting it again (registering it, its state, its availability) doesn't
  bring it back. A new list (`GET /devices/removed`; Settings › Devices ›
  Removed) has **Bring back**, after which it returns on its plugin's next
  report, with its recorded history. Helpers and modes aren't remembered;
  nothing reports them.
- **Replace a device in every rule at once** (`POST /automations/repoint`):
  for a sensor swapped for a new one, or one deleted. Rules turned off only
  because the old device was deleted are turned on again.

### Helpers and modes

- **A schedule's blocks can be changed** after it's made. They're checked
  (days, and two times) and the schedule is worked out again at once.
- **Changing a helper is announced** like any device change, so every open
  screen shows it as it now is.
- **Deleting a helper** (`DELETE /glue/{id}`) turns off the rules that name
  it and says which, as deleting a device does. It now refuses anything
  that isn't a helper; before, it would delete any device and leave its
  rules as they were.
- **Helpers and modes have their name for rules as soon as they're made**,
  not after the next restart.
- **A sun-following mode's events can be changed** (`PATCH /modes/{id}`:
  `on_event`, `off_event`, offsets), and new ones made without editing
  `modes.toml`. Moving an offset now updates the mode's on and off times at
  once, rather than at the next sunrise or sunset.

### Automations

- **Hub variables can be listed** (`GET /automations/variables`).
- **The audit can pick out a kind**: `event_type=auth.*` is every sign-in
  kind and `!auth.*` everything else.

### Plugins

- **Turning on a plugin that has stopped running starts it.** Before, a
  plugin that crashed while on stayed down unless restarted.
- **A plugin version needing a newer homeCore isn't installed**
  (homeCore says which it needs), and installing with no version picks the newest
  that runs here.

### Settings file

- A new notification channel is written with its name and type first,
  rather than its fields in alphabetical order, and homeCore no longer
  writes an empty `[notify]` section of its own.

### Removed

- **The `core.timer` and `core.switch` kinds, and the `/timers` and
  `/switches` endpoints.** Timers and switches are helpers, made and listed
  with `/glue` (`{"type": "timer", …}`), as they have been since helpers
  were added; the startup step that converted old switches is gone with
  them. `hc-tui`'s timer and switch screens used those endpoints and no
  longer work; it is being rewritten.

### Release matrix

**Tagged at v0.1.82:** `homeCore` (core). The web app,
`ghcr.io/homecore-io/hc-web-svelte`, is released separately (v0.1.11 uses
the above: removed devices, schedule editing, mode sun events, repointing,
the audit's kinds, hub variable suggestions, starting a stopped plugin).

### Upgrade notes

- **Anything that made timers or switches with `/timers` or `/switches`**
  must use `/glue`. Nothing in the house's apps but `hc-tui` did.
- **A device deleted before this release** isn't remembered. If its plugin
  still reports it, it's back already; delete it again to keep it out.
- Nothing else to do.

---

## v0.1.81, 2026-10-18

**Theme:** Alerts you can answer, rules you can run, and displays that only
use the house.

### Alerts

- **Seen.** Anyone who may use the house (a display included) can mark an
  alert as seen. It stays, marked with who and when, until its condition
  ends; if it comes back, it's new again. homeCore keeps this in memory, so
  after a restart an alert that is still true shows as unseen.
- **Ignore.** An admin can stop showing some alerts: one kind on one device
  (low battery on the hall sensor), every one of a kind (every low battery),
  everything about a device, or one rule's, for good or until a time. What
  an ignore covers clears at once, isn't raised while it lasts, and isn't
  sent anywhere; a low battery it covers isn't sent by `[battery]
  notify_channel` either. Ignores are kept, and listed until removed.
- **Notifications.** A time rule can name a channel (or `all`) to tell when
  one of its alerts is raised. Something wet, smoky, jammed or offline is
  sent to the new **`[alerts] notify_channel`** (in Configuration › Alerts);
  a low battery still goes to `[battery] notify_channel`. Nothing is sent on
  homeCore's first look after it starts, so a restart doesn't resend every
  alert that is already true.
- **Readings over or under a line.** A time rule can watch a number (a
  freezer above −10 °C, humidity above 80 %) as well as a state, and can say
  "isn't". "For at least" counts from when the reading first crossed the line.

### Automations

- **Run a rule now**, as if its moment came, even while it's off, paused or
  resting. Its checks still decide unless you ask to skip them. The run is in
  its history as a manual run, with who asked.
- **Test a rule at another time.** A dry run can judge the checks as if it
  were, say, 22:30 tomorrow: time windows and "how long" checks move to then,
  devices and modes stay as they are now, and a script still reads the real
  clock (the result says so).

### Modes, displays, timers

- **A mode can be renamed.** Its id (and so every rule that uses it) stays.
- **A display can be renamed.** Its key, and the tablet using it, carry on.
- **A timer can be given more time** while it runs or is paused
  (`{"command": "extend", "duration_secs": 300}`); a repeating timer's next
  cycle is its usual length.

### Plugins

- **A plugin's log level stays changed.** Setting it is now written to
  `[logging] level` in the plugin's own settings, so it starts at that level
  next time. (A plugin running on another runtime keeps its file there; for
  it, the change still lasts until it restarts.)
- homeCore now sends **`plugin_offline`** when a plugin goes offline. The
  event existed but was never sent.

### Fixed

- **A timer that was paused and resumed** worked out how much time it had
  left from its full length, so it read wrong (and came back wrong after a
  restart) until it finished.

### Security

- **Displays can no longer rename, move or delete devices**, or restart
  homeCore. They were given more than they needed (`devices:write`); they now
  hold `devices:command`; they still control devices and run scenes. This
  applies to displays made before this release too, without remaking them.

### Release matrix

**Tagged at v0.1.81:** `homeCore` (core). The web app,
`ghcr.io/homecore-io/hc-web-svelte`, is released separately (v0.1.10 uses the
above: seen and ignored alerts, readings and channels in alert rules, run
now, test at a time, renaming modes and displays, more time on a timer).

### Upgrade notes

- **A display that renamed, moved or deleted devices** (none of the house's
  apps do) is refused now (403).
- To have wet, smoke, jammed and offline alerts sent somewhere, set
  **Configuration › Alerts › Notify channel**. Until then they're shown, not
  sent, as before.
- Nothing else to do.

---

## v0.1.80, 2026-10-17

**Theme:** API keys kept to where they're used, and the last settings the
form couldn't reach.

### API keys limited by address

A key could always be given a list of addresses it may be used from, but
homeCore never checked it. It does now: a key with a list is refused (403)
from anywhere else, on the API and on the live event and log streams. A
list homeCore can't read refuses the key rather than letting it through, and
an entry that isn't an address or a network (`192.168.1.0/24`, `192.168.1.7`)
is turned down when the key is made or changed.

The address is the one homeCore sees. A program that reaches homeCore through
the web app is seen at the web app's address.

### Settings

- **Per-module log levels** (`[logging.targets]`, e.g. `hc_core = "debug"`)
  are in the settings form, under Logging → Per module. Before, they could
  only be changed in the file.
- **A setting can be taken out** through the API: a patch that sends `null`
  for a key removes it from the file (homeCore's settings and plugins'
  alike). It's how the form removes a per-module level.

### Calendars

- The calendar list says **how often a fetched calendar is fetched again**.
- **Deleting a calendar names every rule that uses it**: rules that only
  check "is there an event now?" as well as those it starts. Before, only the
  second kind were listed.

### Fixed

- A calendar fetched through the API said it was never fetched again until
  homeCore restarted, though it was.

### Documentation

- The API reference now says webhooks need no sign-in (the address is the
  secret) and answer 200, which is what they have always done.

### Release matrix

**Tagged at v0.1.80:** `homeCore` (core). The web app,
`ghcr.io/homecore-io/hc-web-svelte`, is released separately (v0.1.8 uses the
above: address limits on keys, per-module log levels, calendar refresh).

### Upgrade notes

- **Check any API key that has an address list.** It was ignored before and
  is enforced now; a key used from an address not on its list stops working.
  A key without a list is unaffected. `hc-cli` shows a key's list.
- Nothing else to do.

---

## v0.1.79, 2026-10-17

**Theme:** Calendars that repeat the way they're written.

### Repeating calendar events

homeCore used to repeat only **yearly** events (holidays). A weekly bin day, a
school day or a recycling pickup every two weeks was kept only at its first
date, so rules asking "is there a calendar event now?" or waiting for one
missed every later occurrence.

Now every repeat in an `.ics` file is followed:

- Daily, weekly, every other week, monthly (by date or "the second Tuesday")
  and yearly, with counts and end dates.
- Dates the calendar skips, extra dates it adds, and single occurrences moved
  or canceled.
- Times in their own time zone; a time with none, and all-day dates, in the
  house's. A weekly 07:00 stays 07:00 when the clocks change.

### Fixed

- **An all-day event is active all day.** A calendar reloaded after midnight
  dropped that day's all-day event, so "bin day today" stopped being true at
  00:01. Events already under way are now kept.
- **All-day events start at the house's midnight**, not midnight UTC (8 p.m.
  the evening before, in New York).

### Release matrix

**Tagged at v0.1.79:** `homeCore` (core).

### Upgrade notes

- **A calendar trigger on an all-day event fires at the house's midnight**
  (plus any offset), where before it fired at midnight UTC. Check any rule
  that runs "N minutes before" an all-day event.
- Calendars with repeating events now have many more events. Nothing to do:
  they are read again when homeCore starts or the file changes.

---

## v0.1.78, 2026-10-17

**Theme:** What the new web app needs to run the house, and a record of who
changed what.

### Automations

- **A rule can start at several moments.** Besides `trigger`, a rule may list
  more in `triggers`; any of them starts it. Its history says which one did.
- **"If / otherwise" steps can check the house directly** (a device's state,
  a mode, a time window, and And/Or/Not of those) as well as with a Rhai
  expression as before. Together these let a pair of rules ("turn on when…",
  "turn off when…") become one.
- **Changes to rules are announced** on the event stream (`rule_changed`,
  `rule_removed`), so every open screen updates when a rule is edited
  elsewhere.
- **A draft can be tested before it's saved** (`POST /automations/test`).

### Plugins

- **Turning off a plugin installed from the registry now stays off**, across
  a restart of homeCore, and through an update. Before, both turned it back on.
- homeCore now says when a plugin **comes back online**, not only when it goes
  away.
- Saving a plugin's settings from the web app changes only what changed: the
  file keeps its comments and layout, and a masked password sent back unchanged
  is left alone. Lists in a settings file (the thermostats, say) are edited in
  place.

### People and access

- **A household-member role.** Family members can use every device and run
  every scene, see alerts and set up their own Home. They can change nothing
  shared: no renaming or deleting devices, no rules, rooms, settings, plugins
  or people. It comes with a new permission, `devices:command`, for using a
  device without being able to rename or delete it.
- **Changing someone's role signs them out everywhere**, so the new role
  applies at once. Their own API keys lose anything the new role doesn't allow.
- **Removing someone revokes their API keys.** Before, a removed person's keys
  kept working. Display keys they made are the house's and stay.
- **The house always keeps an admin**: the only admin can't be demoted or
  removed.
- **An admin can clear a forgotten PIN** (`DELETE /auth/users/{id}/pin`); the
  person then chooses a new one.

### The audit records changes

The audit used to hold sign-ins, accounts and API keys. **It now records every
change made through the API to how the house works** (rules, devices,
helpers, modes, rooms, scenes, alert rules, plugins and the log level), with
who made it and what it was called at the time, so a removed rule or room can
still be told apart. Setting values are never recorded, only which settings
changed (and on/off).

### Backup and restore

- **Restore no longer writes over homeCore's databases while it runs.** That
  could leave the house half restored if anything failed partway. Now a backup
  can be checked first (`POST /system/restore?check=true` says what it would
  put back), and restoring stages it: **homeCore puts it in place at its next
  start**, before it opens anything. Restart homeCore to finish a restore.
- Backups now include **calendars**, and record when they were taken.

### Fixed

- After a calendar was added or uploaded, homeCore **reloaded the calendar
  folder five times a second for as long as it ran**, filling the log. Its
  own reading of the files set off the next reload.

### Release matrix

**Tagged at v0.1.78:** `homeCore` (core). The new web app,
`ghcr.io/homecore-io/hc-web-svelte`, is released separately.

### Upgrade notes

- **Finish a restore with a restart.** `POST /system/restore` now stages the
  backup; nothing changes until homeCore restarts. Anything that restored and
  expected the house to change at once must now restart homeCore (the Flutter
  console already says to).
- **Changing someone's role now signs them out**, on every device.
- **Removing someone revokes their API keys.** If a script runs on a key made
  by someone you remove, make it a new key first.
- Existing roles gain `devices:command` and `scenes:run` alongside what they
  had; existing API keys are unchanged.
- **Rules that use several moments or checks in if/otherwise can't be read by
  an older homeCore**; keep a backup before downgrading.
- **Update hc-tui** if anyone has the household-member role: older versions
  can't list people once one exists.
- The audit grows faster now that it records changes; `[auth]
  audit_retention_days` (default 365) still governs how long it keeps them.

---

## v0.1.77, 2026-10-16

**Theme:** A tablet on the wall that isn't anybody.

### Security: API keys are no longer admins by default

homeCore treated **every API key as an admin** in its admin-only checks
(managing users, backup and restore, reading and changing the system's
configuration, restarting), whatever scopes the key was given. A key made to
only read the house could, for example, create users.

Now a key is an admin only if it was given an admin's scopes (it holds
`users:write`). **Keys made with an admin's full scopes work as before.** A
narrower key that was being used for admin tasks will now get `403` for them;
give it the scopes it needs, or use an admin's full set.

### Displays

A kitchen panel or hall tablet can now be **its own identity** instead of
somebody's account. An admin makes a display (`POST /api/v1/displays`, or
Settings → Displays in the new web app) and is shown its key once; the tablet
is set up with that key. A display can see the house, use devices and run
scenes, and nothing else: it can never be an admin, edit anything, or manage
users or keys. Removing it (`DELETE /api/v1/displays/{id}`) stops it at once.

Running scenes now also accepts a new, narrower `scenes:run` scope, which
displays hold, so a panel can run scenes without being able to change them.
People and keys with `scenes:write` are unaffected.

### PINs

Each person can set a **PIN** (`PUT /api/v1/auth/pin`, with their password; 4
to 8 digits, and no two people can share one). At a display, a PIN unlocks
the full app as that person for **five minutes**, then the display goes back
to being itself. Only a display can be unlocked with a PIN, and five wrong
PINs in fifteen minutes make that display wait.

### Release matrix

**Tagged at v0.1.77:** `homeCore` (core).

### Upgrade notes

- **Check any API key you use for admin work** (scripts, other tools): if it
  was made with fewer than an admin's scopes, admin endpoints now refuse it.
- Nothing else to change. Nobody has a PIN until they set one, and there are
  no displays until an admin makes one.
- Whitelisted addresses (`[auth].whitelist`) are unchanged, but a display
  key is the better way to put a tablet on the wall: a whitelisted address is
  a full admin.

---

## v0.1.76, 2026-10-16

**Theme:** homeCore says what needs attention.

### Alerts

homeCore now keeps a list of what needs attention in the house, and every
client sees the same one. It is worked out by homeCore itself, so it is right
whether or not any screen is open, and it clears itself when the problem goes
away. These are always alerts:

- **something wet** or **smoke** (shown as urgent);
- **a lock jammed**, where the lock says so (`jammed`, or a last alert that
  mentions a jam);
- **a battery low**, using your `[battery]` threshold and recover band;
- **a device offline** for five minutes, long enough that a bridge
  restarting doesn't raise one for everything behind it.

**Time rules** add the ones that depend on the clock: "the garage door open
after 22:00", "the front door unlocked for 30 minutes". A rule names one or
more devices, the state that counts, optionally the hours it applies (a
window can run past midnight) and how long the state must have lasted. How
long something has been open is remembered across a restart. Rules are made
in the new web app's Settings → Alerts, or over the API.

For client authors: `GET /api/v1/alerts` lists the active alerts (most
serious first); `/api/v1/alert-rules` holds the rules; the event stream
announces `alert_raised` and `alert_cleared`, and its `?snapshot=true` frame
now includes `alerts`. Reading alerts needs `devices:read`; rules need
`automations:read` / `automations:write`, like automations.

### Release matrix

**Tagged at v0.1.76:** `homeCore` (core).

### Upgrade notes

- Nothing to change. Expect a few alerts as soon as it starts if anything is
  already wet, jammed, offline or low on battery. Devices that only report
  "battery low" without a percentage count too.
- Alerts do not send notifications. To be told on your phone, keep using an
  automation with a notify action; alerts are what screens show.
- Existing clients see no difference unless they ask for alerts.

---

## v0.1.75, 2026-10-16

**Theme:** A room stays the same room.

### Renaming a room sticks

A room used to be only its short name (`tv_room`), so renaming it made a
different room (anything that remembered it, like a pinned room in a client,
lost it), and the rename did not last: the next time the Hue bridge registered
its devices it said "Tv room" again, and they went back.

Now each room has an id that never changes, and keeps its name exactly as you
type it: "TV Room", "Kid's Room". Rename it and the devices stay in it. Its
old name keeps working behind the scenes, so a bridge that still calls it
"Tv room" puts its devices in the renamed room instead of bringing the old one
back.

A room a bridge reports that you do not have yet is still created
automatically, spelled the way the bridge spells it. Deleting such a room only
lasts until the bridge reports it again; to fold it into another room for
good, **merge** it (`POST /areas/{id}/merge`). Its devices move, and the
bridge's name for it points at the room you merged it into from then on.

### Every open screen hears about edits

Renaming a device, moving it to another room, changing its icon or display
type, adding or removing devices, and changing rooms or scenes used to be
saved without telling anybody; a wall panel kept showing the old name until
it was reloaded. They are now all announced on the event stream
(`device_added`, `device_metadata_changed`, `device_removed`, `room_changed`,
`room_removed`, `scene_changed`, `scene_removed`).

A client can also ask the stream for the whole house when it connects
(`?snapshot=true`), so after a dropped connection it catches up in one step.
Existing clients do not ask for it and see no difference.

### Fixes

- **The event stream honors who you signed in as.** From an address on the
  `[auth].whitelist`, the stream treated everybody as admin even when they had
  signed in as someone else; the REST API never did. Now a sign-in always
  counts, on both.
- **Assigning a room to several devices at once now sticks.** It was being
  undone the next time their plugin registered them.

### Release matrix

**Tagged at v0.1.75:** `homeCore` (core).

### Upgrade notes

- **Rooms are converted once, on the first start.** Every room keeps the id it
  had, and gets a readable name from its short one: `tv_room` becomes
  "Tv Room", `bathroom_2` "Bathroom 2". Where a bridge has its own spelling
  ("Master Bedroom"), that replaces the guess when the bridge next registers.
  Names you type are never replaced. Rename any you want to look different.
  **Take a backup before upgrading**, as for any change to stored data.
- `GET /areas` now returns the name as typed in `name`, plus `slug` (the
  short form devices carry), `aliases` and `named_by`. A client that treated
  `name` as the short form should use `slug`. hc-web and hc-tui show names
  much as before.
- Rules are unaffected: they refer to devices by names assigned once, which a
  room rename does not change.

---

## v0.1.74, 2026-09-10

**Theme:** How long has it been like that?

### "Clear for 40 minutes" is answerable now

Every device carried a `last_change` timestamp that looked like it said when
the device last changed. In fact it said when homeCore last *heard* from it,
which for a sensor reporting every few seconds is always "a moment ago".
An occupancy sensor clear since breakfast looked like it had just gone clear.

`attributes_changed_at` records when each reading last actually moved, and it
survives a restart, so a wall panel that rebooted overnight does not tell you
the whole house changed at 3am. It is kept **per reading**, so the same
sensor's battery percentage ticking over doesn't reset how long the room has
been clear.

The old field keeps its job of answering "what turned that on?".

Automations get the same fix. A rule saying "no motion for 20 minutes" used
to be unable to become true until 20 minutes after a restart.

### A Hue sensor's temperature said °C and meant °F

If you have your Hue bridge set to Fahrenheit, the motion sensor's temperature
was labeled °C while reporting °F, so 71 °F read as 71 °C, which is 160 °F.
The label now follows what the device says it is using.

### Release matrix

**Tagged at v0.1.74:** `homeCore` (core), `hc-hue` 0.1.17.

### Upgrade notes

- **Nothing to do.** `attributes_changed_at` fills in as devices report; a
  reading that has not moved since the upgrade simply has no entry yet, and a
  client should fall back rather than assume.
- Restart hc-hue, or press *Refresh devices*, for the temperature label.

---

## v0.1.73, 2026-09-10

**Theme:** Every device says exactly what it shows you.

This release finishes a run that started with 82 of 178 devices publishing at
least one attribute nothing described. Now none do.

**Timers** publish when they started and, if you named the countdown, that
name. Both are now labeled, and both sit with the housekeeping rather than
beside the time remaining.

**Rokus** publish eleven facts about the box itself (model, serial, firmware,
the network it is on), lifted out of a nested blob so an automation can ask
"is this a TV?" without picking through JSON. They are labeled and folded
away now, while the channel that is playing stays where you can see it.

Earlier in the run: Hue's lights, scenes and bridge (v0.1.71 and v0.1.72), Lutron's
keypads, dimmers and scenes, and Sonos's now-playing and catalogs (their own
plugin releases).

### Release matrix

**Tagged at v0.1.73:** `homeCore` (core), `hc-roku` 0.1.10.

### Upgrade notes

- **Restart hc-roku** or press *Discover devices* on it; core's own timers
  update on the next tick.
- Nothing renames and nothing disappears: the same attributes, with labels
  and with the housekeeping marked as such.

---

## v0.1.72, 2026-09-10

**Theme:** Two things v0.1.71 missed, found by running it.

**A value already stored stayed stored.** v0.1.71 stopped homeCore's own
bookkeeping arriving as a device reading, and said existing ones would clear
on the device's next report. That was only true for a plugin that publishes
its whole state each time; one that publishes changes (which is most of them,
and hc-wled since 0.1.13) would have carried it indefinitely. homeCore now
clears the keys from stored state, so any device that reports again cleans
itself.

**The Hue bridge was the one device its own fix missed.** Lights and scenes
were filled in from what they publish; the bridge is registered on a different
path and kept showing its id, kind and name with nothing to label them. It
now goes through the same filler.

### Release matrix

**Tagged at v0.1.72:** `homeCore` (core), `hc-hue` 0.1.16.

### Upgrade notes

- **Nothing to do.** Devices clean themselves as they report; the Hue bridge
  updates when the plugin restarts or *Refresh devices* is pressed.

---

## v0.1.71, 2026-09-10

**Theme:** Every value a device shows you is a value something can name.

### Attributes nothing declared

Reading the reference house back after the September schema work: **82 of 178
devices published at least one attribute their own schema never mentioned.**
An undeclared attribute still shows up, as a raw name and a raw value, with
nothing to label it, rank it, or fold it away as housekeeping.

There were two unrelated causes, and both are fixed.

**Hue's hand-written schemas covered the controls and stopped.** A light
declared four attributes and published nineteen: the bridge and resource ids,
its capability flags, the color-temperature bounds. A scene declared whether
it was active and published eight. They are all described now, and demoted
where they are not readings, so a light's page leads with brightness rather
than with the id of the bridge it is on.

**homeCore stored its own bookkeeping as if the device had reported it.** A
WLED controller carried a `correlation_id` among its readings: homeCore's
term for "which command caused this", presented as something the light strip
had said. Provenance is stripped from device state now.

### Release matrix

**Tagged at v0.1.71:** `homeCore` (core), `hc-hue` 0.1.15.

### Upgrade notes

- **Restart hc-hue**, or press *Refresh devices* on it; either republishes the
  fuller schemas. The plugin gained that ability in 0.1.14 yesterday.
- Existing `correlation_id` values already stored on a device are cleared by
  v0.1.72. This release stopped new ones arriving but left the stored ones
  alone, which showed up immediately on a plugin that publishes changes
  rather than whole states.
- Nothing that was working stops: every attribute still has the same name and
  the same value, and more of them now have a label.

---

## v0.1.70, 2026-09-09

**Theme:** A Z-Wave device stops calling itself "Z-Wave".

### Every Z-Wave node had the wrong type

Every node this plugin registered carried `device_type: "zwave"`: the
protocol it speaks, not the thing it is. A door lock, four outlets, a door
sensor and a motion sensor all arrived indistinguishable, so any client
filtering a list by type, choosing an icon, or deciding which reading to lead
with had nothing to work from.

zwave-js had been sending the answer on every node the whole time. The plugin
now reads it, and on the reference network that means:

| Node | What it registers as now |
|---|---|
| Living Room lock | `lock` |
| Four outlets and a plug | `switch` |
| Test Door Sensor | `contact_sensor` |
| Test Motion Sensor | `motion_sensor` |
| The controller itself | `gateway` |

Z-Wave describes the two sensors identically ("Notification Sensor"), so the
class alone cannot tell a door sensor from a motion sensor. When the class
runs out, the plugin looks at what the node reports: one reports a contact
and the other reports motion.

A node that has not finished its interview leaves its type empty instead of
guessing, and fills it in on the next registration.

### Modes had no type at all

The two devices in the reference house reporting no `device_type` were both
modes, the only device family registering without one. They are `mode` now,
and lead with whether they are on.

### Release matrix

**Tagged at v0.1.70:** `homeCore` (core), `hc-zwave` 0.1.13.

### Upgrade notes

- **Restart hc-zwave to see the change.** Types are set at registration, so
  nodes keep their old `zwave` type until the plugin reconnects and
  re-registers them.
- **A dashboard or rule that filters on `device_type == "zwave"` will stop
  matching.** Nothing in homeCore does this by default, but a hand-written
  filter might. Point it at the real type instead.
- Modes gaining a type is additive; nothing filtered on "no type".

---

## v0.1.69, 2026-09-09

**Theme:** A device's declaration can change, and now says so.

### For anyone building against the API

**`device_schema_changed` is a new event.** It fires when a device changes
what it *declares* (the attributes and actions it says it has) rather than
when a value changes. The event carries the names, so a client can decide
whether it cares before refetching `GET /devices/{id}/schema`.

Device schemas change, and they changed more often after the September
schema work. A Lutron phantom scene upgrades its own about a
second after the bridge connects, once its LED query is answered. The Ecowitt
plugin republishes when a sensor's set of readings changes. Hue republishes
when a sensor gains a facet, Z-Wave on a rescan. Until now nothing announced
any of it: a client showing controls built from the schema kept the old ones
until somebody reloaded the page.

**The event stream's documentation listed eight of the twenty-one types.** It
had never included `device_name_changed`, and nothing added since. All twenty-one
are listed now, checked against the code that names them, so filtering by
`?type=` can be written from the spec rather than by experiment.

### Unchanged

Operators have nothing to change, and no device behaves differently. The
addition is to the API, for people writing against it.

### Release matrix

**Tagged at v0.1.69 (1 repo):** `homeCore` (core). No plugin changed.

### Upgrade notes

- **Nothing to do.** A client that ignores the new event behaves exactly as
  it did; one that subscribes to everything sees a new `type` it can ignore
  or act on.
- Core-owned devices (timers, counters, modes) do **not** emit this event.
  They write their schemas when the device is created, which a client learns
  about by the device appearing.

---

## v0.1.68, 2026-09-09

**Theme:** An API key is a credential for the whole API.

This release fixes two things an API key could not do, both found while
working out how a wall panel should authenticate. If you only ever log in
with a password, nothing here changes what you see.

### A key opened no stream

`/events/stream`, `/logs/stream` and the media route take their
credential in a `?token=` query parameter, because a browser cannot set
a header on a WebSocket upgrade. All three validated it as a JWT, so an
API key worked for every REST call and silently failed on all three.

A display authenticated with a key would load its dashboard and then
never hear another word from the house: a frozen picture with nothing
saying why. All three now accept keys on the same terms as the header
path.

### `/auth/me` now says what the credential may do

It described the *user*: a key names its owner, so the profile and its
`role` were the owner's, while the key's real authority is the narrower
set of scopes it was issued with. Anything reading `role` and looking up
that role's rights gave a deliberately restricted key everything its
creator could do.

The response now carries `scopes`: what **this credential** may do, for
password sessions and keys alike. **If you authorize against `/auth/me`,
read `scopes` and not `role`.**

### Two smaller things that came with consolidating

- The event stream never checked token version, so a session ended by a
  password change could keep streaming. It does now, as the header path
  always has.
- The media route accepted a key in its `Authorization` header but not
  in its `?token=` parameter.

**Upgrade notes:** none, and no permissions change. A whitelisted caller
still receives `404` from `/auth/me`, which is correct: the bypass
trusts an address, not a person, so there is no profile to return.

---

## v0.1.67, 2026-09-09

**Theme:** The spec says which version it is.

Operators will notice nothing in this release.

v0.1.66 shipped with `docs/openapi.yaml` stamped `0.1.65`. The version
lives in two files (the crate manifest and the spec's `info.version`),
and only one of them was bumped, so a release described itself as its
predecessor. A test for exactly this caught it, but only after the tag had
gone out and its artifacts had been built.

This release stamps both. If you fetched the v0.1.66 spec and are
matching it against a running core, take this one instead; the described
API is identical.

**Upgrade notes:** none.

---

## v0.1.66, 2026-09-09

**Theme:** Somewhere to put what you made.

Two new scopes, `content:read` and `content:write`, and nothing else.

**No permissions change today.** Reading joins the other reads, writing
joins authoring beside `dashboards:write` and `skins:write`, so the same
four roles may write (admin, user, rule_editor, service_operator) and
the same three may not. Nobody gains or loses access on upgrade.

**What they are for.** A client is starting to keep what a household
authored: widget templates, icon rules, the images somebody uploaded.
That content lives in core today only because the previous web client
compiled ahead of time and could hold nothing itself, which is why
`/assets` and `/dashboards/templates` exist. It is moving back to the
client that makes it.

Identity stays in core. The house has one set of users, roles and
revocations, and core owns it. A client presents the caller's own
bearer, asks `/auth/me` who it belongs to and `/auth/roles` what that
role may do, and enforces the answer itself. These two scopes are the
vocabulary for that conversation.

You will find them in `GET /auth/roles` and on no operation in the API
spec. That is deliberate, since what they authorize is not part of this
API. The OpenAPI preamble says so, so a reader who notices does not go looking
for a missing endpoint.

**Upgrade notes:** none. Existing tokens keep working; a client that has
not been taught the new scopes falls back to the dashboard ones.

---

## v0.1.65, 2026-09-08

**Theme:** A chart asks for points, not rows.

Device history was returning every attribute of a device interleaved,
with no way to ask for one, so a client drawing six hours of a single
temperature fetched every reading that device had produced and threw
most of it away. On a sensor that reports a dozen attributes, a chart's
thousand-row budget could run out before reaching the one asked for, and
the chart came up empty on a device that plainly had the data.

History now takes an attribute filter and downsamples server-side.

**Upgrade notes:** none. Requests in the old form still work.

---

## v0.1.64, 2026-09-08

**Theme:** What the deployed house showed that the source did not.

A round of fixes found by running against a real 184-device house rather
than by reading code.

- **The Hue bridge declares itself**, the last device in the house with
  no capability schema. Every device now has one.
- **A WLED controller stops overwriting half of itself**, so its
  attributes no longer arrive with pieces missing.
- **A Roku stops reporting that time has passed** when nothing is
  playing, which had made it look like a device in constant motion.
- **Three filed issues closed**: an absent reading, a scale that
  misreported itself, and an advertisement a device made about a
  capability it did not have.

Also released alongside: hc-lutron 0.1.18, hc-yolink 0.1.14,
hc-zwave 0.1.12.

**Upgrade notes:** none.

---

## v0.1.63, 2026-09-08

**Theme:** Every device says what it is.

A reference house of 184 devices had 107 with a capability schema. It now
has 184. The gap had several causes: some devices had no schema
because core mis-wired its own, most because their plugin declared only
part of what it supports, and the rest because two schema fields that
already existed were set by nobody.

Between this entry and v0.1.6 the project moved to per-component
releases and shipped 56 core versions; those rounds are recorded in the
per-component tags and on the
[ci-glance dashboard](https://homecore-io.github.io/ci-glance/) rather
than here.

### What a client can do now that it could not

- **Tell a reading from a battery.** `AttributeSchema.category` marks a
  reading `diagnostic` (battery, signal, firmware, ip, model) or
  `config` (a setting). Absent means primary. The field has been in the
  schema for a while and read by the web UI for nearly as long, but no
  plugin ever set it, so a lock's battery was declared exactly as
  primary as whether it was locked, and clients kept private lists of
  attribute names to demote. One lexicon in core now backs every plugin
  that builds attributes from a name.
- **Know which reading leads.** `DeviceSchema.primary` is an ordered
  list of the readings a device exists to report. A temperature/humidity
  sensor leads with temperature; a multi-sensor that reports motion
  leads with motion. homeCore derives it from the device's own type, so
  no plugin has to declare anything, and a plugin that knows better can
  override it. Before this, "the first attribute" was not even stable
  between two reads of the same device: the attribute map has no order.
- **Render a scene, a shade, a fan or a timeclock event.** See below.
- **Show an enum value in a person's words.** An attribute's options may
  now carry a label and an icon, matching what action parameters have
  always had. Core accepts them, but nothing sends them yet: no plugin declares a label in
  this release, because a client that decodes options as plain strings
  must be updated first. An option carrying neither extra is still sent
  as the bare string it always was, so nothing changes on the wire yet.

### Added

- **Devices that declared nothing now declare themselves.** Lutron fans,
  shades, pulsed contact closures, phantom scenes, occupancy groups and
  timeclock events; every Caséta device except the Pico, which was the
  only one that had a schema before; Hue scenes, sensors and the bridge;
  the Ecowitt gateway; and core's own glue devices (timers, counters,
  groups and the rest).
- **A Lutron scene says whether its state can be trusted.** A phantom
  scene's state is its button's LED, and RadioRA 2 answers 255 (no
  state at all) for a button that has none, which is the shape a scene
  tied to a Pico has. Those scenes declare no `on`; the ones that really
  report declare it, and both publish the button and (where there is
  one) the LED behind it. A scene whose status a client cannot show can
  now say why.
- **A momentary output declares an empty attribute set**, which is a
  different statement from having no schema. A pulsed contact closure
  has nothing to read (the Integration Guide forbids querying one) and
  now says so.

### Fixed

- **Core wrote glue-device schemas from a startup sweep that raced the
  manager that creates them.** A timer added through the API got no
  schema until the next restart, and one seeded from config could miss
  it entirely. Every path that creates a core-owned device now writes
  the schema with it.
- **Hue scenes could not be activated by the id their schema declares.**
  `{"action": "activate"}` is accepted alongside the older
  `{"action": "activate_scene"}`, so one action works across Hue and
  Lutron scenes.
- **A Lutron LED event could be attributed to the wrong scene.** Phantom
  LEDs are `button + 100` and keypad LEDs are `button + 80`, and both
  subtractions land on real button numbers: component 106 is button 6's
  LED, but 106 − 80 = 26 is a button someone may have a scene on. homeCore
  now works out which reading applies instead of guessing.
- **A Lutron timeclock event ignored the attribute it publishes.** It
  reported `enabled` and accepted only `enable`, so a client echoing
  back what it had just read was silently dropped.

### Documentation

- The REST contract now describes `category`, `states`, `primary` and
  the attribute-option forms. All four were being served without being
  documented.
- [Devices → overview](./devices/overview) explains what a
  capability schema contains, rather than only how to fetch one.

### Release matrix

**Tagged at v0.1.63 (1 repo):** `homeCore` (core).

**Plugins tagged in the same round (7):** `hc-lutron` 0.1.18,
`hc-hue` 0.1.13, `hc-caseta` 0.1.12, `hc-ecowitt` 0.1.14,
`hc-yolink` 0.1.14, `hc-zwave` 0.1.12, `hc-isy` 0.1.11.

**Web UI:** `hc-web-flutter` 0.1.94, which reads `primary`, and accepts both
attribute-option forms.

**Skipped (no behavioural change):** `hc-roku` and `hc-thermostat` were
edited only to compile against the new option type; their published
schemas are byte-identical.

### Upgrade notes

- **Restart the plugins, not only core.** The two halves arrive by
  different routes: `primary` is computed by the API when it serves a
  schema, so it appears as soon as core is new enough, even for
  schemas stored by older plugins. Everything else (`category`, and
  every schema listed under *Added*) is published by the plugin as a
  retained MQTT message at registration, so a plugin that has not
  restarted is still silent.
- **A Lutron scene settles about a second after the bridge connects**,
  once its LED query is answered. Before that it declares status on the
  assumption that it has an LED, which is true of every phantom scene
  that is not tied to a Pico.
- **Nothing needs migrating and nothing needs purging.** A republished
  schema replaces the old one by device id, and every field added here
  is optional; a client that ignores them behaves exactly as it did.

---

## v0.1.6, 2026-07-26

**Theme:** One artifact per component, and devices that no plugin owns.

Two unrelated bodies of work land together, because 0.1.6 is the first
tagged round since 0.1.5 in May.

### Deployment and release (operator-visible)

homeCore now ships as **two containers**, wired together by compose:

| Image | What it is |
|---|---|
| `ghcr.io/homecore-io/hc-core` | The REST/WebSocket API and the embedded MQTT broker. |
| `ghcr.io/homecore-io/hc-web` | The web UI. nginx serves the app and proxies `/api/v1/*` to core. |

- **The appliance image is retired.** `homecore-appliance` baked core and
  every plugin into one container. Plugins install at runtime from the
  signed registry, so the merged image was a different product from the
  one being shipped. Existing appliance images stay in GHCR and keep
  working; none are published anymore. The
  `homecore-appliance-*.tar.gz` release archive is gone for the same
  reason.
- **hc-core no longer carries a web UI.** It used to bundle a Leptos WASM
  build. `hc-web` is the UI now, released for the first time at v0.1.6.
- **Repaired image tags.** `hc-core:latest`, `:0.1.5` and `:0.1.4` had all
  become unpullable: the tags existed but the amd64 child manifest each
  one referenced had been deleted in the 2026-05-11 GHCR cleanup incident,
  so `docker pull` failed with "content not found". v0.1.6 republishes a
  working `:latest`. The cleanup job now fails rather than pruning against
  an incomplete protected set, which is what allowed it.
- **amd64 only.** aarch64 tarballs and images had in practice not been
  produced for months: the matrix entry was switched off behind a
  hardcoded override while the release still advertised a multi-arch
  toggle. The pipeline now builds and advertises amd64 only. If you need arm64,
  say so; restoring it is a small change.
- **The whole plugin registry is current.** Ten plugins had shipped
  versions well ahead of what the index served (`hc-lutron` was at 0.1.10
  against a published 0.1.4). All are reconciled, and `plugin.roku` is
  published for the first time.

Upgrade: `docker compose pull && docker compose up -d`. Installed plugins
live in the data directory, not the image, so they are untouched.

### Devices that no plugin owns

**Theme:** devices that fail silently.

A keypad button that had been dead since May turned out to be pointing
at a Hue group the Hue plugin had stopped managing back in April. The
device was still listed, still accepted commands and still reported
state, but the state never changed again, and everything downstream
believed it.

This round fixes that button, deletes the devices behind it, and adds
the check that would have caught it in April.

### The failure, for anyone who might hit it

A device can outlive its plugin's interest in it. Turn off
`publish_grouped_lights` in the Hue plugin and its grouped lights stop
being registered, but homeCore's registration and retained state for
them persist. Such an **orphaned** device then fails silently in *both*
directions:

- **Commands vanish.** Plugins subscribe to command topics per-device,
  only for devices they registered. An orphan has no subscriber, so the
  broker drops its commands. Nothing logs an error, and the rule engine
  still records the action as `fired: success`.
- **State freezes.** Its attributes stay at whatever they last were,
  forever, and rule conditions keep reading them as truth.

Together those wedge a toggle permanently. The affected keypad had:

```
Btn1 "On"  — condition: group.on == false → turn on    ← could never pass
Btn1 "Off" — condition: group.on == true  → turn off   ← always passed
```

The group was frozen `on: true`, so the "On" rule never fired *once* in
two months (`condition_failed`, 9 of 9 presses), the "Off" rule fired
every time, and its command evaporated at the broker. The button looked
broken; every layer reported success.

### Added

- **`GET /api/v1/devices/orphaned`**: finds devices homeCore holds that
  their owning plugin no longer manages.

  Detection compares counts instead of using a staleness threshold. Every
  management-capable plugin self-reports `device_count`; if core holds
  more devices for that plugin than the plugin claims, the difference is
  exactly the orphan count. Flagging on `last_seen` age would be wrong:
  plugins that publish only on change leave
  healthy devices cold for months (a wall switch nobody flips is not
  orphaned), so an age rule cries wolf on exactly the quiet devices you
  care least about.

  Run it once after upgrading. On the system where this was found, it
  immediately turned up 11 more orphans in a *second* plugin, unrelated
  and unnoticed.

### Fixed

- **`hc-hue`** now reports a command sent to a Hue device it no longer
  manages (a `warn` plus a failed `plugin_command_result`) instead of
  silently discarding it as another plugin's device. (This covers a
  device pruned mid-run; a device orphaned across a restart is caught by
  `/devices/orphaned` above, since its command never reaches the plugin
  at all.)
- **`hc-hue`** warns, rather than staying quiet, when it skips the
  cross-restart reconcile that retires stale devices.
- **Plugin SDK** warns when it cannot load its published-device snapshot.
  That file is the only record of devices registered in earlier runs, so
  losing it silently disables stale-device cleanup for every plugin.

### Documentation

- **`openapi.yaml` now matches the server**: 89 of 89 routes, 124 of 124
  operations, up from 39. It had also stopped parsing entirely at some
  point (an unquoted `description:` containing `": "` reads as YAML
  mapping syntax), so nothing could consume it. Both are fixed, and the
  "adding an endpoint" checklist now includes documenting the endpoint.

### Upgrade notes

- **Orphans from before the SDK's device-snapshot mechanism cannot be
  auto-cleaned.** `reconcile_devices` computes `stale = known − live`
  from its persisted `.published-device-ids.json`; devices registered
  before that file existed were never written to it, so `known == live`
  and the stale set is empty. They are structurally invisible to the
  reconcile; running the plugin's **cleanup stale devices** action will
  never remove them and will log nothing when it doesn't.

  Delete them explicitly:

  ```
  GET    /api/v1/devices/orphaned      # review the suspects first
  DELETE /api/v1/devices/{id}
  ```

  Check `affected_rules` in the delete response: deletion cascades into
  rule files, disabling any automation that referenced the device. An
  empty list means nothing was disturbed.

---

## v0.1.5, 2026-05-07

**Theme:** Comfort fix + diagnostic toolkit + client UX cleanup.

A larger patch round than usual. It fixes a group of
operator-reported bugs and lands the WebSocket observability work
deferred from 0.1.3.

### Added

- **`GET /api/v1/logs`**: REST log-tail companion to the
  WebSocket `/api/v1/logs/stream`. Same filter semantics
  (`level`, `target` prefix), plus `since=<RFC3339>` for
  incremental polling and `limit` (default 100, cap 1000).
  From the command line, `curl ... | jq` now works without a
  WebSocket client. Same auth as the WS endpoint.
- **`GET /api/v1/ws/connections`** (admin-only): live
  registry of every active WebSocket connection (events_stream
  + logs_stream) with `connection_id`, `endpoint`, `client_id`,
  `ip`, `user`, `user_agent`, `connected_at`. When you are
  investigating a reconnect storm, it tells one looping client
  apart from many churning clients.
- **WS lifecycle Prometheus metrics**:
  `homecore_ws_connects_total{endpoint}` and
  `homecore_ws_disconnects_total{endpoint, reason}`. The
  `reason` label uses the same categories as the disconnect
  log (see Changed). Combined with `/api/v1/metrics` scraping,
  dashboards can alert on `pong_timeout` rate (network/proxy
  issues) independent of normal `client_close` churn.
- **`hc-thermostat` operator-triggered force-recalc**: the
  `recalculate_all` plugin command now accepts
  `{"force": true}` which re-issues actuator commands
  unconditionally (regardless of cached `actuator_state`).
  It recovers from the drift between cached and physical state
  that the comfort fix below is meant to prevent.

### Changed

- **WS disconnect log carries a `reason` field**: seven
  categorized strings (`client_close`, `socket_closed`,
  `recv_error`, `pong_timeout`, `ping_send_failed`,
  `event_send_failed`, `bus_closed`) replace the
  previously-indistinguishable `INFO "WebSocket client
  disconnected"`. `logs/stream` got the same treatment with
  its own four categories. Reconnect storms are now
  diagnosable from logs alone.
- **`hc-thermostat` settle gate**: after a plugin or
  appliance restart, the bridge holds command issuance until
  every configured sensor has reported at least once, then
  issues an unconditional command for the desired state.
  Fixes the case where the cached `actuator_state` (restored
  from retained MQTT) matched the desired state but physical
  reality had drifted (power blip, manual flip, dropped
  Z-Wave frame); the transition-only path never re-synced.
- **Version-banner is direction-aware** (Leptos admin): it only
  fires when the server is strictly newer than the tab. The
  prior any-mismatch trigger fired during in-flight upgrades
  too, where Reload couldn't help. The banner text was also
  rewritten ("homeCore was upgraded — server is on v0.1.5,
  this tab is still on v0.1.4. Reload to pick up the new
  client.").
- **Overview Security widget honors per-device opt-out**:
  unchecking a contact-sensor or lock on its detail page now
  actually excludes it from the Security tile. Previously the
  default-set fallback ("all locks + contact sensors when no
  tags are explicit") swept unchecked devices back in. A new
  explicit-exclude store makes the checkbox do what operators
  expect.
- **Overview widget click resets Devices-page filters**:
  clicking a Security/Climate/etc. tile now overrides
  persisted filter chips on the Devices page, instead of
  intersecting with them. Previously a stored
  `area_filter=["kitchen"]` from a prior session could
  produce an empty view when clicking through to a system
  with no Kitchen devices.

### Fixed

- **Cargo.lock metadata drift** in 9 plugin repos: the
  per-repo lockfiles' "version" line for the local crate now
  matches the `Cargo.toml` (was 0.1.2 lingering after the
  v0.1.3 ceremony due to the meta-layout workspace shadowing
  per-plugin builds). Cosmetic; release-pipeline binaries
  were already correct.
- **`/health` and `/system/status` report the binary's
  version, not hc-api's** (HEALTH-VERSION-SOURCE-1). Core's
  binary now passes `CARGO_PKG_VERSION` into AppState and
  the handlers read it from there. Removes the
  bump-all-17-workspace-crates workaround that v0.1.4 needed;
  future "tag only what changed" releases can bump just
  the top-level Cargo.toml.

### Release matrix

**Tagged at v0.1.5 (4 repos):** `homeCore` (core),
`hc-web-leptos`, `hc-thermostat`, `homeCore-io/docker`
(orchestration; triggers appliance build).

**Skipped (no tag, only branch merge for cosmetic Cargo.lock
sync):** 9 plugins (`hc-hue`, `hc-yolink`, `hc-lutron`,
`hc-sonos`, `hc-wled`, `hc-isy`, `hc-zwave`, `hc-caseta`,
`hc-ecowitt`).

**Appliance image:**
`ghcr.io/homecore-io/homecore-appliance:0.1.5` published.
Bundles core 0.1.5 + leptos 0.1.5 + thermostat 0.1.5 +
plugins still at 0.1.3.

### Upgrade notes

- **Stuck thermostat from before 0.1.5?** If you upgraded
  from 0.1.4 with an actuator that had drifted from the
  plugin's cached state (the symptom: AC outlet visibly off
  while the thermostat shows `actuator_state: true`), invoke
  the new force path:
  ```
  POST /api/v1/plugins/plugin.thermostat/command
  {"action":"recalculate_all", "force": true}
  ```
  Or flip the setpoint by ±1°F to force a transition the
  old way.

---

## v0.1.4, 2026-05-07 (hotfix)

**Theme:** `/health` version-reporting fix.

Same-day hotfix after v0.1.3. The v0.1.3 ceremony bumped only
the top-level `homecore` `Cargo.toml`, but `/health` and
`/system/status` are implemented in the `hc-api` sub-crate and
read **its** `CARGO_PKG_VERSION`, which was still at 0.1.2.
A v0.1.3 appliance image therefore reported `version: 0.1.2`
through `/health`, the Leptos sidebar, and the login page.

### Fixed

- Bumped every workspace crate (top-level `homecore` + 16
  sub-crates) to 0.1.4 in lockstep, so `hc-api`'s
  `CARGO_PKG_VERSION` lines up with the binary's. `hc-web-leptos`
  rode along to keep the WASM bundle's `client_version` in
  sync with the new server.

### Release matrix

**Tagged at v0.1.4 (3 repos):** `homeCore`, `hc-web-leptos`,
`homeCore-io/docker`. Appliance image
`ghcr.io/homecore-io/homecore-appliance:0.1.4` published.

### Upgrade notes

- The real fix ships in v0.1.5 (HEALTH-VERSION-SOURCE-1).
  From v0.1.5 on, crates no longer have to be bumped in
  lockstep.

---

## v0.1.3, 2026-05-06

**Theme:** Leptos admin reliability + automation hygiene.

The browser-side admin client got a round of reliability fixes after
field reports of disconnect storms and stale state. Three of the four
fixes are behavioral changes invisible until you look at the
WebSocket events log; the fourth is a banner that finally tells you
your tab is running old code.

### Added

- **`hc-web-leptos` first-ever release tag.** The web admin client
  has shipped through the appliance image since 0.1.0; this is its
  first standalone `v*` git tag, joining the per-component SemVer
  cohort.
- **Stale-WASM banner.** When the operator deploys a new homeCore,
  every existing browser tab keeps running the WASM it loaded
  earlier (`Ctrl+Shift+R` only reloads the active tab). The admin
  now compares its embedded `CARGO_PKG_VERSION` against
  `/api/v1/health` on connect and on every WS reconnect; on
  mismatch a "new version available — Reload" banner appears at
  the top of the viewport. It can be dismissed per server
  version, stored in `sessionStorage`.
- **Renovate digest-bump automation.** Every base-image digest
  pinned in 0.1.2 (alpine 3.23, rust 1.95-alpine3.23) now has
  Renovate watching it. Weekly Monday probe; digest + patch tag
  bumps auto-merge on green CI; minor/major land as PRs labeled
  `review-required`. Twelve repos covered.
- **CI for `hc-web-leptos`.** The crate now has a
  `.github/workflows/ci.yml` (fmt + tests via the shared
  `hc-scripts/rust-ci.yml`). It also joined the
  [ci-glance dashboard](https://homecore-io.github.io/ci-glance/).
- **Per-repo `Dockerfile` for `hc-caseta`, `hc-ecowitt`,
  `hc-thermostat`.** These three plugins missed the original
  Dockerfile copy-pass; they now match the other seven plugins, so
  `docker build .` works from each plugin's checkout.

### Changed

- **WebSocket survives navigation.** Routing between admin pages
  (Devices → Scenes → Areas, etc.) used to tear down the
  WebSocket and reopen it ~10 ms later, visible as a continuous
  disconnect/connect storm in the events log and as occasional
  missed state updates. The shared `WsContext` is now hoisted
  above the router so the connection lives for the session.
- **Cached state self-heals on reconnect.** When the WebSocket
  disconnects (real network blips, server restarts), the device
  and plugin maps now re-fetch from REST on every reconnect.
  Previously, state changes that happened during the disconnect
  window were silently lost until the next event for that device.
  In particular, the symptom "Sonos shows paused while the
  speaker is actually playing, until something nudges it" should
  no longer recur.
- **Plugins consume `plugin_sdk_rs::types::*` /
  `plugin_sdk_rs::logging::*` re-exports.** Eleven plugins
  (`hc-hue`, `hc-yolink`, `hc-lutron`, `hc-sonos`, `hc-wled`,
  `hc-isy`, `hc-zwave`, `hc-caseta`, `hc-ecowitt`,
  `hc-thermostat`, `hc-captest`) dropped their direct
  `hc-types` / `hc-logging` git deps and now consume those
  surfaces through the SDK. Each plugin now has one upstream
  homeCore dependency instead of three, and the SDK's SemVer is
  the only homeCore version a plugin needs to track.
- **Release-tag policy: tag only what changed.** Starting with
  0.1.3 the project no longer publishes a fixed N-tag table per
  release. Components with operator-impact changes get a tag;
  components whose only changes are configuration that doesn't
  affect the produced binary (e.g. `.github/renovate.json`) are
  skipped. The appliance is always retagged because it bundles
  whatever's latest.

### Fixed

- **Expired session leaves the user logged in.** Before this
  release, a JWT that expired mid-session was only detected on
  the next API write; read-only browsing of cached state stayed
  "alive" indefinitely. The admin now checks token expiry every
  30 seconds and bounces to `/login` proactively. The 401-handler
  in the API client also reliably clears the session signal now
  (a `use_context` lookup inside `spawn_local` previously
  silently failed).

### Release matrix

**Tagged at v0.1.3 (13 repos):** `homeCore` (core), `hc-web-leptos`
(first tag), `hc-hue`, `hc-yolink`, `hc-lutron`, `hc-sonos`,
`hc-wled`, `hc-isy`, `hc-zwave`, `hc-caseta`, `hc-ecowitt`,
`hc-thermostat`, `homeCore-io/docker` (orchestration; triggers
appliance build).

**Skipped (no tag, only branch merge):** `hc-captest` (dev-only
repo, not in production release flow).

**Appliance image:**
`ghcr.io/homecore-io/homecore-appliance:0.1.3` published.

### Upgrade notes

- **Hard-refresh at least one browser tab** after pulling the new
  appliance. The new banner is the long-term answer, but the
  *first* tab on the new server still needs a manual reload
  because it loaded the old WASM before the banner code existed.
- **Renovate onboarding PRs** may appear once Mend Renovate
  Cloud's first scan completes (24-48 h after the App was
  installed). They contain default config. Close them; the
  canonical `renovate.json` already shipped on `main` in each
  repo.

### Note on Phase F (the "tag only what changed" rule)

This was the first release applying our new policy of tagging
only components whose binaries differ from the prior release
(rather than the lockstep "tag everything" approach used through
0.1.2). The initial pass tagged 12 components and skipped two
(`homeCore`, `hc-captest`) whose only changes were
`.github/renovate.json`. Operators reported the appliance still
showing v0.1.2 in the Leptos sidebar, because the sidebar reads
core's `CARGO_PKG_VERSION` which was untouched. Resolved by
amending the rule: components that ship *inside* the appliance
image (today: core, plus the WASM bundled into core) ride with
the appliance tag even when their own diff is binary-irrelevant.
Core was retagged at `v0.1.3` and the appliance was rebuilt with
the new core image. Future releases follow the amended rule.

---

## v0.1.2, 2026-05-05

**Theme:** WebSocket reliability + version correctness + base
image hardening.

A targeted patch round after a 0.1.1 deploy debugging session
exposed three unrelated weaknesses: the server-side WS loop
mishandled some edge cases, the tooling couldn't tell *which*
component a heartbeat came from, and the Dockerfiles all floated
on a single `alpine:3.20` tag.

### Added

- **`GET /api/v1/system/versions`**: BOM endpoint returning
  `{appliance, core, built_at, plugins: {hc-*: version, ...}}`.
  The appliance image stamps `versions.json` at build time so
  this endpoint always serves accurate per-component versions
  even when components ship at independent SemVers.
- **Plugin heartbeat carries `sdk_version`**, auto-populated
  from the SDK crate's own `CARGO_PKG_VERSION` at compile time.
  Core's state bridge reads this on first heartbeat per plugin
  per session and warns (does not refuse) on MAJOR/MINOR
  divergence from `hc-types::PROTOCOL_VERSION`.
- **Per-tab `client_id` fingerprint.** The Leptos admin generates
  a UUID in `sessionStorage` on first connect and includes it in
  every WS/SSE URL. Server logs now correlate reconnect storms
  to a specific tab instead of `client_id="-"`.

### Changed

- **Server WebSocket loop refactored** to `select!` over
  `socket.recv()`, a 30-second ping ticker, and the event bus;
  closed clients are detected within one ping interval rather
  than waiting for the next event broadcast. The pings also
  keep connections alive through NAT and proxy idle timeouts.
- **Activity page WebSocket consolidated.** Before 0.1.2, the
  Activity page opened its own `/events/stream` socket *in
  addition* to the shared NavShell socket. Both cycled in
  lockstep, doubling the disconnect-storm signal. The page now
  subscribes to the shared `WsContext.latest_event` signal.
- **Base images digest-pinned.** Three canonical Dockerfiles in
  `homeCore-io/docker` plus eight per-plugin local Dockerfiles
  moved from `alpine:3.20` (floating) to
  `alpine:3.23@sha256:5b10f432…` (3.23.4 digest-pinned), prompted
  by a kernel CVE in the 3.20 lineage. Rust toolchain pinned to
  `1.95` across the board.
- **`apk upgrade` runs in every Dockerfile** before
  `apk add --no-cache` so CVE patches in named packages land
  even on cached layers.

### Fixed

- **Cargo.toml version-correctness sweep.** Several plugin and
  client crates had stale `version = "0.1.0"` lines despite
  shipping inside a v0.1.1 cohort. A pre-tag CI guard now
  refuses to publish if any tracked Cargo.toml's version field
  doesn't match the tag being pushed.
- **`result_large_err` boxing in `hc-api`**: the largest
  variant of the auth-middleware error type was inlined in
  every `Result<T, _>` return. It is boxed now, which shrinks
  stack frames without changing the API surface.
- **Duplicate `debug!` disconnect log** in the WS handler
  removed.

### Release matrix

14 tags total: `homeCore`, `hc-tui`, ten plugins, and
`homeCore-io/docker` all at `v0.1.2`. `hc-plugin-sdk-rs`
shipped independently at `v0.1.3` (its first independent
SemVer; the appliance pulls SDK by tag at plugin-build time).

### Upgrade notes

- The appliance image at `:0.1.2` is the first to carry
  `/etc/homecore/versions.json` and to expose
  `GET /system/versions`. Earlier appliance versions had
  inconsistent self-reported version strings.

---

## v0.1.1, 2026-05-03

**Theme:** Timezone unification, backup/restore plumbing, plugin
security hardening.

Operator-visible polish round. The most noticeable change is that
every UI timestamp now renders in your configured timezone instead
of UTC; the most consequential is that backups now actually
include plugin configs.

### Added

- **System timezone** propagates from `/api/v1/system/status`
  through every component. The Leptos admin renders timestamps
  in the configured zone; plugins receive the zone via a new
  retained MQTT topic `homecore/system/tz` and use it for log
  formatting.
- **Plugin configs included in backup archive.** `POST
  /api/v1/system/backup` now zips up `state.redb`, `history.db`,
  rules, and every plugin's `config.toml`. Restore unzips back
  in place. Body limit raised to handle realistic archive sizes.
- **Live status text during backup + restore**: the admin shows
  byte counters and stage transitions instead of a blocking
  spinner.
- **Telegram channel** added to `hc-notify`. `type = "telegram"`
  in `[[notify.channels]]`; `channel = "all"` fans out to every
  registered channel.
- **`TimeElapsed` rule condition**: `type = "time_elapsed"`
  checks ms since an attribute last changed. Per-attribute
  timestamp cache; dry-run uses `last_seen` baseline.
- **README dashboard badges** repointed at the new
  [ci-glance dashboard](https://homecore-io.github.io/ci-glance/)
  across 12 repos.

### Changed

- **Solar mode ON/OFF transitions** now fire the simultaneous
  edge correctly when the sun event lands on an exact tick
  boundary (previously dropped).
- **Plugin MQTT log forwarding** redacts secret-named fields
  (`password`, `api_key`, `token`, etc.) before publishing to
  `homecore/plugins/{id}/logs`.
- **Plugin command admin enforcement** verified end-to-end;
  `hc-web-leptos` disables the submit button for non-admin
  users.
- **`hc-ecowitt` LAN attack surface** reduced: the HTTP
  receiver binds loopback by default and accepts an
  `allowed_source_ips` allowlist when binding to a routable
  address.

### Fixed

- **Telegram `CHANGE_ME` placeholder check**: homeCore now
  refuses to start when a notification channel is configured
  with the example placeholder values, instead of silently
  failing on first dispatch.

### Release matrix

14 tags at `v0.1.1`. 12 GitHub Releases (canonical + `latest`
mirror), 12 Docker images on ghcr (`:0.1.1` + `:latest`),
appliance image + tarball.

---

## v0.1.0, 2026-04-09

Initial release. Runs a house, not yet packaged for general use.

### Core

- Rust kernel with `axum` REST + WebSocket API and embedded
  `rumqttd` MQTT broker.
- Rule engine: triggers, conditions and actions stored as RON
  files on disk, hot-reloaded.
- `redb`-backed device registry; SQLite-backed history.
- Rhai sandboxed scripting for conditions and action scripts.
- Solar event triggers computed locally (no cloud).
- Multi-user auth: JWT HS256, Argon2id passwords, 7 preset
  roles (admin / user / read_only and four mid-tier roles).
- Pushover, email, and (later) Telegram notification
  channels.

### Plugins (Rust SDK)

- `hc-hue`, `hc-yolink`, `hc-lutron`, `hc-sonos`, `hc-wled`,
  `hc-isy`, `hc-zwave`. All on the same plugin SDK with
  management protocol, heartbeat, remote config, dynamic log
  level, and MQTT log forwarding.

### Clients

- `hc-web-leptos`: Rust+WASM single-page admin. (Retired since; the web
  UI is now `hc-web`.)
- `hc-tui`: terminal UI built on `ratatui`.

### Distribution

- Per-component Docker images on `ghcr.io/homecore-io/`.
- All-in-one `homecore-appliance` image (alpine, multi-stage).
- Per-component tarballs published as GitHub Releases.

### Release matrix

14 repos tagged at `v0.1.0`; amd64-only via `FORCE_FAST` (multi-arch is a deliberate later run, tracked as
MULTIARCH-1).

---

## Looking forward

Active and deferred work for the next patch release lives in the
project's planning docs (not part of public docs). User-visible
items will appear here once they ship.
