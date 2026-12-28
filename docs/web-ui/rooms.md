---
id: rooms
title: Rooms
sidebar_label: Rooms
description: A room in the Console, with Room on and Room off, a tab for each kind of device, light faders and scenes, and the room's audio.
---

import Shot from '@site/src/components/Shot';

# Rooms

Each room has a page of its own, with its picture lit by its lights and a tab for each kind of thing in it: lights, media, climate, doors, water and sensors. Open a room from its tile on [Home](./home.md) or from the sidebar, and use the ‹ › arrows beside its name to step through the house.

<Shot
  src="/img/screens/room-living.webp"
  width={2720}
  height={1720}
  alt="The Living Room in the Console: its picture with Room on and Room off, a chip for the lights on, Hue faders with the group's scenes, switches, and a Lutron keypad, all on one page."
  pins={[
    [1, 91.5, 18],
    [2, 19.3, 24],
    [3, 20.2, 35.6],
    [4, 20.2, 72.5],
    [5, 56.4, 35.6],
    [6, 74.2, 35.6],
    [7, 81, 18],
  ]}
  legend={[
    ['Room on and Room off.', 'Switch every light in the room, and bring them back the way they were.'],
    ['Chips and pills.', 'The temperature, how many lights are on and what\'s playing, then the room\'s locks and doors: green when locked or closed, red when not.'],
    ['Light faders.', 'One column per lighting system, starting with an All fader for the group. Drag a fader to dim.'],
    ['Scenes.', 'A Hue group\'s scenes sit under its faders. All shows the rest.'],
    ['Switches.', 'Lights and plugs that only switch on and off.'],
    ['Keypads.', 'A Lutron keypad drawn with its buttons. Press one here as you would on the wall.'],
    ['Customize.', 'Favorites, what shows and in what order, and whether the room is one page or tabs.'],
  ]}
/>

## Room on and Room off

**Room off** remembers which lights were on, how bright, their color and any scene that was running, then turns them all off. **Room on** brings back exactly that: the scenes first, then the lights. With nothing saved, Room on turns every light in the room fully on.

homeCore keeps the saved state in core, so it works from any screen, from the API (`POST /api/v1/areas/{id}/on` and `/off`) and from [automations](../rules/actions.md). It survives a restart and stays after Room on; the next Room off that finds a light on saves a new one.

Room on and Room off reach the room's lights. They leave camera spotlights, light groups and scenes alone. They need the `devices:command` permission.

## The header

Under the room's name, chips show the temperature, how many lights are on and how many things are playing. Pills follow for the room's locks and doors:

- A lock pill says **Locked** or **Unlocked**. Tap it to lock at once. Unlocking may ask first, if the household set that up.
- A door pill says **Open** or **Closed**. Tap it to open the tab the door is on.

**Customize** changes how the room is laid out (see [below](#customize-a-room)).

## One page or tabs

A room shows everything on one page where it all fits the screen: a panel for each kind of device, with lights and switches together. A room too big for the screen shows one kind at a time behind tabs instead, so the same room can be one page on a desktop and tabbed on a tablet. Customize has **Show the room as** to keep a room one way: Fit the screen (the default), One page, or Tabs. Phones have their own room layout.

### A room with very little in it

A room with one or two things, such as an attic with a light and a sensor, would leave most of the screen empty. It gets a taller picture instead, and an **In this room** panel that lists everything the room has, each row opening its device. On a tablet it stays one page, and a phone gets the same taller picture and list.

<Shot
  src="/img/screens/room-sparse.webp"
  width={2720}
  height={1720}
  alt="The Attic in the Console: a tall picture of the room, its one light as a fader with its scenes, a temperature and humidity reading, and an In this room panel listing everything it has."
  caption="A room with little in it shows a taller picture and lists what it has"
/>

On a phone a room is one column: its picture, Room on and Room off, then a tab for each kind of thing.

<Shot
  src="/img/screens/phone-room.webp"
  width={780}
  height={1688}
  alt="A room on a phone: its picture, Room on and Room off, a Lights tab, four faders, and the group's scenes as chips."
  phone
/>

## The tabs

A room opens on **Lights**, or on **Doors** when the room has a door that opens, like a garage. The household can move any device to another tab, and Customize can reorder or hide tabs.

| Tab | What's on it |
|---|---|
| **Lights** | A column per lighting system (Hue, Lutron, switches, keypads), each with an **All** fader, a fader per lamp and the group's scenes. Lamps that only switch get a switch. |
| **Switches** | Lights and plugs that only switch, when Lights would be too crowded. A numbered set gets **All on** and **All off**. Plugs show their power draw. |
| **Media** | TVs and streaming players with power, apps, a home button and a remote, then speakers. One to three speakers show as cards with their artwork; four or more become a mixer. |
| **Climate** | Thermostats as dials, with the switch each one runs, and fans with their speeds. |
| **Doors** | Garage doors drawn large with **Open door** and **Close door**, then other doors and locks. Opening and unlocking ask first; closing and locking act at once. |
| **Water** | Leak sensors (**Dry** or **Water!**) and valves. **Shut off water** acts at once; **Turn water on** asks first. |
| **Sensors** | Temperatures with humidity, a **Watching** list for motion and contact sensors, and batteries. Nothing here switches. |
| **Cameras** | The room's cameras, with one large and live, and the day's events under **Here today**. |
| **Timers** | The room's timer helpers. |

### Lights and scenes

Drag a fader to dim; the number above it is the level. The **All** fader moves the whole group. Under a Hue group, its scenes show as chips, and the caption names the one that's on. **All** shows every scene, and **Fewer** folds them again.

Tap a lamp's name to aim the scenes at that lamp alone. The caption changes to "Scene for" the lamp, with **Details** to open it.

The **⋯** beside a device lets someone who may change the console move it to another **Room** or **Tab**, or **Put back** where it came from. That change is for the whole household, and the device is tagged "moved here".

## Room audio

When a room has media, a bar runs along the bottom with what's playing and its controls. **Plays through** chooses the room's audio device: one of the room's screens or speakers, a device elsewhere in the house, or **None**. Volume has mute, down, up and a slider. A Roku reports no level, so it steps up and down instead.

## Customize a room

**Customize** shows the room with outlines on what can change:

- favorites: drag to reorder, unpin, or **Pin a favorite**
- show the room as: Fit the screen, One page or Tabs
- tabs and panels: reorder or hide them; the ★ picks the tab the room opens on
- the Lights tab: reorder its columns and hide single lights

A side panel sets the room's audio device, its picture (**Drawn**, **Photo** or **Plain**), which locks and doors show as header pills, and your own controls style.

If you may change the household's layout, choose **Everyone** to change it for the whole house or **Just me** to change it for yourself. Everyone else changes only their own. **Undo** steps back as far as you need, and **Done** leaves.

:::tip Pick your own faders and switches
The menu under your picture has **Faders and switches**: faders come as **Machined**, **Glass pill** or **Light bar**, and switches as **Precision**, **Keypad** or **Off · On**. Your choice follows you to every screen you sign in to.
:::
