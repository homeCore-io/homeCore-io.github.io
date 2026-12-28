---
id: rotations
title: Rotations
sidebar_label: Rotations
sidebar_position: 9
---

import Shot from '@site/src/components/Shot';

# Rotations

A rotation is a list of things one device can play: WLED presets, playlists,
effects or palettes; Sonos playlists, favorites or inputs; Roku channels or
inputs. A rule plays it with one step, and homeCore picks the choice, so what
plays changes on its own. Use one in place
of a rule that always starts the same preset at sunset, or the same favorite
in the bathroom.

<Shot
  src="/img/screens/settings-rotations.webp"
  width={2720}
  height={1720}
  alt="Settings › Rotations: each rotation drawn as a strip of its choices with the one playing now and the next one marked, and Play and Skip."
  caption="Settings › Rotations"
/>

<Shot
  src="/img/screens/rotation.webp"
  width={2720}
  height={1720}
  alt="One rotation: its device, its choices in order with when each may play, and how it moves on."
  caption="One rotation"
/>

Rotations need homeCore v0.1.130 and app v0.1.93.

## Making one

**Settings › Rotations › New rotation**, or **make a rotation** on the page
of a device that has presets or playlists.

1. **Device.** Only devices with something to choose among are listed.
2. **What it plays from.** The device's own lists, as it has them now: tick
   the choices you want. Their order is the order they play in, and can be
   changed under **In this order**.
3. **Order:**
   - **In turn**: first to last, then round again.
   - **Shuffled**: each once, in a new order every round.
   - **Random**: any of them, but never the same one twice running.
4. **Moves on:**
   - **Each time**: every play is the next one.
   - **Every so often**: every N hours, days or weeks. Until then every play
     is the same choice, for example one playlist all morning however often
     someone walks in.
   - **On a schedule**: when a cron schedule comes round, written with the
     seconds first, as for rules. `0 0 8 * * Mon-Fri` is weekday mornings.

Rotations are shared. Making and changing them needs permission to change
automations. Playing one needs permission to command devices.

## Only at some times

A choice can be limited to certain modes (**when Night is on**), certain
times (**between 22:00 and 06:00**, which runs past midnight), or certain
days. Every limit you set must hold. A choice outside its limits is passed
over.

Within a period, for example under **every week**, a choice that isn't
allowed right now gives way to the next one that is, just for now. The
period's own choice is back as soon as it is allowed again. A week with
"daytime" and "night" choices plays one of each, all week.

A choice's limits hold wherever the rotation is played from. This replaces
the day and night branches that rules used to need.

## Playing it from a rule

Add the step **Play from a rotation**, choose the rotation, and choose what
it does:

- **Play the next** plays the choice for now on the rotation's device. Under
  **On** it can play on another device of the same plugin instead, for
  example the bathroom rotation on the kitchen speaker. Both devices share
  one place in the list.
- **Move it on without playing** goes to the next choice, so the next play
  is the new one. It goes to the next choice allowed now if there is one.

In a rule file, the rotation is named by its ID:

```ron
RuleAction(action: PlayFromRotation(rotation_id: "6f1c2d3e-4b5a-4c6d-8e7f-901234567890")),
RuleAction(action: AdvanceRotation(rotation_id: "6f1c2d3e-4b5a-4c6d-8e7f-901234567890")),
```

The fields are in [Actions](./actions.md#playfromrotation--advancerotation).

**Scenes** can play from a device's list as a step too, so a scene can set
the lights and start the music together.

## When a choice is gone

A choice the device no longer lists, such as a deleted playlist or a removed
preset, is skipped. Its rotation is marked so you can see which choice is
missing, and the choice plays again if the device lists it again. A device
that hasn't filled in its lists yet, such as a Sonos that is still starting
up, counts as having everything.

If every choice is missing, nothing plays and the rule logs a warning. A rule
that plays from a deleted rotation does the same. If no choice is allowed at
this time, nothing plays either. In each case the rest of the rule still runs.

## Elsewhere

- **The rotation's page** shows what plays now and next, with **Play now** to
  try it.
- **hc-tui** has a Rotations screen with play and skip.
- **The Assistant** and MCP clients have `list_rotations`, `play_rotation`
  and `skip_rotation`. A rotation for a lock or door needs `security` allowed,
  as any change to one does.
- **The API:** `GET/POST /api/v1/rotations`,
  `GET/PUT/DELETE /api/v1/rotations/{id}`, and `POST …/play` and
  `POST …/advance`. Changes arrive on the event stream as
  `rotation_changed`, `rotation_removed` and `rotation_advanced`.
