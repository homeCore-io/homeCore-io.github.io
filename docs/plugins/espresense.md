---
id: espresense
title: ESPresense room presence
sidebar_label: ESPresense
sidebar_position: 8
---

import Shot from '@site/src/components/Shot';

import PluginFacts from '@site/src/components/PluginFacts';

# ESPresense room presence (`hc-espresense`)

<PluginFacts
  mark="EP"
  kind="sensors"
  summary="Knows who is in which room from ESPresense nodes, and runs each room's scene for whoever has it."
  version="0.1.25"
  runs="Under core (Rust)"
  talks="Your network (nodes sign in to homeCore's broker)"
  account="None"
  devices={["presence_node", "occupancy_sensor", "presence_sensor", "sensor"]}
  source="https://github.com/homeCore-io/homeCore/tree/develop/plugins/hc-espresense"
  setup="#install-and-set-up"
/>

<Shot
  src="/img/screens/plugin-espresense.webp"
  width={2108}
  height={1288}
  alt="The ESPresense plugin's Overview: who is home, rooms in use, nodes online, the time of day now, a node that needs a look, and the day drawn as a band of Night, Morning, Day and Evening."
  caption="The ESPresense plugin's Overview"
/>

[ESPresense](https://espresense.com/) nodes are small ESP32 boards, one per
room, that hear Bluetooth phones, watches and tags and say how far away each
one is. The nodes send their readings to homeCore's own broker. The plugin
works out who is in which room and whose room it is, and runs that room's
homeCore scene (and, if you like, a rotation) for that person.

Scenes and rotations do the commanding, so lights, Sonos and thermostats
stay with their own plugins.

## Before you start

- homeCore v0.3.11 or later.
- One ESP32 per room, flashed with ESPresense from
  [espresense.com](https://espresense.com/) and joined to Wi-Fi.
- The nodes have to reach homeCore's broker on port 1883. If the broker only
  listens on homeCore's own machine, open it to the network first: see
  [Opening the broker to the network](../administration/broker.md#opening-the-broker-to-the-network).

## Install and set up

1. Install **ESPresense** from **Settings › Plugins › Catalog**. Its page
   (**Settings › Plugins › ESPresense**) has everything else.
2. On **Overview**, under **Set up a node**, press **Make a login** for each
   node. The page
   shows the server, port, username and password, each with a Copy button.
   The password is shown once.
3. On the node's own page, under MQTT, enter that server, port and login,
   and give the node its room. There is no topic to set: ESPresense always
   uses `espresense/`. Turn off Home Assistant discovery; homeCore doesn't
   read it, and it fills the broker with entries for nothing.
4. On **Devices**, enroll phones and watches with **Enroll a phone or
   watch**. An iPhone or
   Apple Watch hides its address, and enrolling lets the nodes know it. An
   Android phone sends a beacon from its companion app: track it from **Seen
   nearby**.
5. Calibrate each phone (see [Tuning](#tuning)).
6. Under **Rooms** on Devices, rank each room's people and choose their
   scenes.

For the quickest room changes, have each node report a device at most every
2000 ms and smooth the signal over 4000 ms (the node's own defaults are 5000
and 15000). Both are in the node's **Settings**.

## The plugin's page

**Overview** is for whether it is working. Tiles at the top say who is
home, which rooms are in use, how many nodes are online and the time of day.
Below them:

- **Needs a look** lists what wants attention, such as a node that is
  offline or a phone that needs calibrating. **Show it** opens the Devices
  tab on just that.
- **Times of day** shows today as a colored band with a marker for now.
- **Set up a node** makes a node's login.

**Devices** holds everything the plugin tracks, under one
[toolbar](../web-ui/overview.md#plugin-pages). Its search finds a room,
person or node, its chips show Rooms, People and things, Nodes or Seen
nearby alone, plus Offline and Needs calibrating, and **Enroll a phone or
watch** is at its right.

- **Rooms** has a card per room with who is in it. **People and scenes**
  opens its ranking and scenes.
- **People and things tracked** has a card per person with their room and
  how near they are to its node, plus **Rename**, **Calibrate** and **Stop
  tracking**.
- **Nodes** has a card per node with its uptime, firmware, devices heard and
  reach. A node that loses power shows offline within about 30 seconds.
  **Restart** and **Update** are followed until the node is back.
- **Seen nearby** lists the nearest twelve Bluetooth devices, with **Show
  all** for the rest.

Distances are in meters, whatever the home's units.

## Who is where

Each person is in the room of the nearest node that heard them recently.
Another room takes them once its node is nearer by 0.5 m for 5 s, so someone
near a wall doesn't flicker between rooms. Distances are each node's median
over the last 6 s, since a still phone's signal jumps a meter or so.

Someone leaves a room when its node hasn't heard them for 30 s and another
node has. It is quicker when they walk out: a node that goes quiet for half
as long again as its longest recent gap between readings (6 s at least) has
lost them, and a last reading at 80 % or more of a node's reach counts for
only 5 s.

Walking past a room doesn't put someone in it. A node that hears them once
near the edge of its reach moves nobody until it hears them a second time.

A phone lying still can go quiet for a minute or more, so someone no node
hears stays in their last room for 120 s. After 300 s unheard they are away.

All of these are under the plugin's **Settings**:

```toml
[espresense]
timeout_secs      = 30    # out of a room when its node hasn't heard someone this long
stay_secs         = 120   # heard by no node: kept in their last room this much longer
edge_timeout_secs = 5     # a last reading near a node's reach counts this long (0: the timeout)
away_secs         = 300   # not home when no node has heard someone this long
switch_margin_m   = 0.5   # another room's node must be this much nearer to move someone
switch_hold_secs  = 5     # and stay nearer this long
smoothing_secs    = 6     # rooms compared by each node's median over this long (0: latest reading)
distance_step_m   = 0.5   # smaller distance changes aren't published
```

The log names each move and its reason.

## Whose room it is

Each room can rank its people; the first is its primary person.

- Whoever is in the room first has it. Someone coming in later waits their
  turn.
- When the person who has the room leaves, the best ranked of those still
  there takes it (by rank, then who came in first).
- A person marked **takes the room** takes it on coming in from anyone
  ranked lower.
- With no ranking, the first in has it, then the next.

With **scenes follow** on, the room runs that person's scene when it changes
hands, and the empty-room scene when the last person leaves. It runs none in
the first 35 seconds after the plugin starts, while it learns who is where.

### Scenes and rotations

A room's scenes are a grid: its people and **Empty** down the side, **Any
time** and each time of day across. On a phone each time of day is stacked.
A time of day's cell can name a scene, use the room's any-time scene, or
leave things as they are.

Each choice can also play a homeCore [rotation](../rules/rotations.md), such
as music or the TV's next playlist: pick it under the scene, in **Also
play**. The scene goes first, then the rotation plays its pick for now; one with
nothing for this time of day plays nothing. Rotations need the plugin's
permission to command devices, which homeCore asks you to approve.

For anything else on arrival, trigger an automation on the person's room.

## Times of day

**Times of day** sets the house's periods: Morning, Evening, Night, or
whatever suits. Each lasts until the next starts, across midnight and the
week.

- A period starts at a time, or before or after sunrise or sunset by up to
  4 hours. Sun times come from homeCore's Day Mode.
- Starts can differ by day of the week: a weekday morning at 6:30 and a
  weekend one at 8:00, say.
- A period can instead follow one of homeCore's modes: while the mode is on,
  it is the period, whatever the clock says. If several such modes are on,
  the first period in the list wins.

The editor previews the band as you change it, and times follow your 12- or
24-hour clock.

When the time of day changes with someone in the room, the room does what
its setting says:

- **Change scenes, unless changed by hand** (the default). A room whose
  devices someone changed since its last scene is left alone until someone
  comes or goes. A dimmer's rounding doesn't count.
- **Always change** to the new period's scene.
- **Leave it**, so the new period's scenes apply when someone next comes in.

## Devices

| Device | Type | What it has |
|---|---|---|
| A node per room (`node_<room>`) | `presence_node` | Online, firmware, uptime, free memory and devices heard. Its reach, absorption, receiver offset and beacon level can be changed. Actions: restart, update, enroll, stop enrolling. |
| A room per node (`room_<room>`) | `occupancy_sensor` | `occupied`, `occupancy_count`, `occupants`, `active_person` (whose room it is) and its name, `active_since`, and the last scene and rotation with any problem playing them. |
| A person per tracked device (`person_<id>`) | `presence_sensor` | `room` and `room_name`, `home`, `distance_m` (smoothed), `last_seen` (kept once they are away). |
| The time of day (`time_of_day`) | `sensor` | `period` and its name. |

A node unplugged while homeCore restarts is kept and shown offline until it
comes back, or until you forget it on the plugin page.

### In automations

A person's room, whose room it is and the time of day are picked from lists
of your own names: *when John's phone's room becomes Living Room*, *when the
time of day becomes Evening*. Automations store the id, so renaming breaks
nothing.

A room also takes these steps:

- **Run its scene now** runs what its grid picks for now, or says why there
  is none.
- **Stop following** and **Start following** flip the page's switch.
- **Hold as is** and **Release** treat the room as changed by hand, so the
  time of day leaves it alone until someone comes or goes.

## A node's own settings

An admin's **Settings** on a node shows every setting on the node's own
Settings page: scanning, querying, counting, filtering and calibration.
**Use now** applies reach, receiver offset, absorption and beacon level at
once; **Save and restart** also keeps them on the node. Other settings need
the restart, about 15 seconds. If the node has a different value saved than
the one in use, the form says so: a restart would bring it back.

The plugin only reaches nodes at private IPv4 addresses. Wi-Fi, the broker
login and the room name stay on the node's own page, which the panel links
to.

A setting the node doesn't confirm within 20 s is listed under the node and
logged: a node can hang and still look online. Power cycle it and send the
setting again.

### Phones a node doesn't recognize

A node can miss a newly enrolled phone and hear it only as an unknown Apple
device. The plugin checks each node's list every 5 minutes and after any
change, resends what is missing, and restarts the node (at most three
times) if that doesn't take. A node that still misses a phone says so on its
card.

## Tuning

Presence works best once each phone is calibrated and the nodes agree on
distances. The [Assistant](./assistant.md) can walk you through it: ask why
you show in the wrong room. It reads the nodes while you move the phones,
and asks before changing anything. By hand:

1. Hold each phone 1 m from a node, in the open, for half a minute, then
   press **Calibrate** on the person and choose that node. A phone held
   against the node reads about -46 dBm instead of -60, and its distances
   come out three times too long; the page warns outside -50 to -80 dBm.
2. Even out the nodes, which often differ by 5 dB or more. Hold a calibrated
   phone 1 m from each node; the difference from its calibration is that
   node's receiver offset (+ for a node that reads weak).
3. Set each node's reach to about 3 m.
4. Press **Save and restart** in each node's settings, or a restart loses
   the changes.

If someone flips between two rooms while sitting still, even out the nodes
first, then smooth over longer, and only then raise **Nearer by at least**.

## Actions

These plugin actions go to `POST /api/v1/plugins/plugin.espresense/command`.

| Action | Role | What it does |
|---|---|---|
| `status` | read only | Nodes with their live settings, people with their room and distance by node, rooms, the presence settings, and devices nearby. |
| `readings` | read only | Each person's signal at each node averaged over `window_secs` (30 by default, 5 to 300), with min, max, count and distance, and each person's room changes in the last hour. |
| `calibrate` | user | A phone's signal at 1 m (`id`, `rssi_at_1m`). |
| `node_command` | user | A node's live settings (`max_distance_m`, `rx_offset_rssi`, `absorption`, `tx_ref_rssi`), at once but not saved; or restart, update, enroll. |
| `node_settings`, `save_node_settings` | admin | Read or save the node's own settings page. Saving restarts it. |

## Where things are kept

People, rooms and times of day are kept in `.espresense.json` beside the
plugin's config. Only homeCore's own user can read it, since it holds the
phones' pairing keys.

Only this plugin may use `espresense/#` on the broker. The nodes sign in with
[device logins](../administration/broker.md#device-logins).

## Troubleshooting

| Problem | What to do |
|---|---|
| A node never shows up | Check its MQTT server, port and login on its own page, and that homeCore's broker is open to the network. |
| Someone shows in the wrong room | Calibrate their phone at 1 m, then even out the nodes' receiver offsets. |
| Someone keeps dropping out of rooms | Their calibration is likely too loud: calibrate again at 1 m, not against the node. |
| Someone flips between two rooms | Even out the nodes, then raise **Smooth distances over**, then **Nearer by at least**. |
| A node shows a setting as not confirmed | The node may have hung. Power cycle it and send the setting again. |
| A node doesn't recognize a phone | The plugin resends and restarts the node on its own; if its card still lists the phone, enroll it again. |

Changes between versions are in the [release notes](../release-notes.md).
