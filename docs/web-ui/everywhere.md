---
id: everywhere
title: Everywhere
sidebar_label: Everywhere
description: The Console's house-wide views of lights, media, climate, security, water and cameras, each with one button for the whole house.
---

import Shot from '@site/src/components/Shot';

# Everywhere

The Everywhere views show one kind of thing across the whole house: every light, every player, every thermostat, every lock and door, every leak sensor and every camera. Each sits in the sidebar with a short status, such as "27 on", "3 playing" or "2 to check", so you can see at a glance where to look.

Each view has one button that reaches the whole house, and each asks before it acts.

| View | Lists | For the whole house |
|---|---|---|
| **Lights** | Each room's lights, lit to their level | **Turn every light off** (asks first) |
| **Media** | Every player by room, with what's playing and its volume | **Pause everything** (asks first) |
| **Climate** | Thermostats, fans, then every temperature and humidity reading | **Fans off** (asks first) |
| **Security** | What needs attention first, then each room's locks and doors | **Lock everything** (asks first) |
| **Water** | Wet sensors first, then valves and leak sensors | **Shut off all water** (asks first) |
| **Cameras** | Every camera, one large and live | |
| **Weather** | One place's weather in full, with a radar and cloud map (with the [Weather plugin](../plugins/weather.md)) | |

## Lights

<Shot
  src="/img/screens/everywhere-lights.webp"
  width={2720}
  height={1720}
  alt="Everywhere › Lights: a row for each room with its lights drawn lit to their level and in their own color, On and Off buttons, and Turn every light off."
/>

A row for each room shows its lights, each lit to its level and in its own color when it reports one. Tap a light to switch it. **On** and **Off** on each row are the room's [Room on and Room off](./rooms.md#room-on-and-room-off), so Off remembers how the room was. Lights with no room are listed last.

## Climate

<Shot
  src="/img/screens/everywhere-climate.webp"
  width={2720}
  height={1720}
  alt="Everywhere › Climate: thermostat dials with their setpoints, ceiling fans with Turn on and Turn off, and a tile for each temperature and humidity reading."
/>

Thermostats come first as dials, each with − and + to change its setpoint, and say whether they're idle, heating or cooling. Fans follow, with their speed and a button. Then every temperature and humidity reading in the house as a tile with its last 24 hours, and the room and plugin it comes from. A reading from a device with no room yet is marked **No room**.

## Security

<Shot
  src="/img/screens/everywhere-security.webp"
  width={2720}
  height={1720}
  alt="Everywhere › Security: attention pills with Show and Lock it, then each room's doors and locks as drawn tiles, green when shut or locked and red when not, and Lock everything."
/>

What needs attention leads, as pills with **Show** or **Lock it**. Under it, each room shows its locks and doors as drawn tiles: a door shut or swung open, a padlock closed or lifted, green when locked or closed, red when not, and dashed when it doesn't answer. The **⋯** on a tile offers **Not for security**, for a door that doesn't matter here, such as an indoor one.

Leak sensors aren't in Security; they have the Water view.

## Media, Water and Cameras

**Media** shows a card for every player, with its artwork (or a drawn screen or speaker), what's playing, its volume and play or pause. **Pause everything** stops them all.

<Shot
  src="/img/screens/everywhere-media.webp"
  width={2720}
  height={1400}
  alt="Everywhere › Media: a card for each TV and speaker with what it is playing, its volume and a play or pause button, one speaker playing, and Pause everything."
/>

<Shot
  src="/img/screens/everywhere-water.webp"
  width={2720}
  height={1720}
  alt="Everywhere › Water: two valves drawn open or shut with Shut off water, and a tile for each leak sensor, all dry."
/>

**Water** puts any wet sensor first, then valves and leak sensors, each drawn as it is. Tap a sensor to open it. **Shut off water** on a valve acts at once, because a leak can't wait; **Turn water on** asks first.

**Cameras** shows one camera large and live, with a rail of snapshots of the others that refreshes every 8 seconds. **Grid** shows them all as equal snapshots. The day's camera events run along the bottom. Cameras appear in the sidebar only when the house has some.

<Shot
  src="/img/screens/cameras.webp"
  width={2720}
  height={1720}
  alt="Cameras: one camera large with HD, Grid and full-screen buttons, a rail of snapshots of the others with the offline ones marked, the camera's spotlight and siren, and the day's events."
  caption="The pictures here are stand-in drawings, not a real camera's view"
/>

## On a phone

The same views sit behind tabs along the top, with the whole-house button under what needs attention.

<Shot
  src="/img/screens/phone-security.webp"
  width={780}
  height={1688}
  alt="Everywhere › Security on a phone: tabs for Lights, Media, Climate, Security and Water, attention pills, Lock everything, and the locks by room."
  phone
/>

## Weather

<Shot
  src="/img/screens/everywhere-weather.webp"
  width={2720}
  height={1720}
  alt="The Weather page: a place's weather now as an animated sky, beside a street map with live radar over it, a time slider under the map, and the next 24 hours as a temperature curve below."
  caption="Everywhere › Weather"
/>

**Weather** appears once the [Weather plugin](../plugins/weather.md) is installed; the page is the plugin's own. Pick a place at the top, and the page shows it in full:

- any **warnings** in force, with the service's full text behind **Read it**
- the weather **now** as a moving sky, with how it feels, today's high and low and the chance of rain
- a **map** you can pan and zoom, with live **radar** or satellite **clouds** over the streets. Press play to run the last two hours, or drag the slider
- the **next 24 hours** as a temperature curve over bars of rain chance, and **seven days** as bars from each day's low to its high
- wind, air quality, humidity, UV, pressure with its trend, rain and snow, and the sun's path with sunrise and sunset

**Refresh** reads everything now. While the plugin is fetching, the header says so and the map shows how many of its pictures have arrived.

Times are the place's own, with a note when its clock differs from yours. A display can be given Weather as one of its pages.

Radar covers the continental United States, and the cloud pictures cover the Americas and run about an hour behind. A place outside them says so on its map.
