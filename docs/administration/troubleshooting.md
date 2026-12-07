---
id: troubleshooting
title: When Something's Wrong
sidebar_label: When something's wrong
sidebar_position: 7
---

# When Something's Wrong

homeCore keeps track of what goes wrong with its plugins, its broker and the
commands it sends, and puts it in one place. Start there. Everything on this
page works from the app, the API or the Assistant, so you don't need a shell
on the machine homeCore runs on.

Added in core 0.1.133.

## Start with Diagnostics

In the app, open **Settings › System › Diagnostics**. The top of the page
says what is wrong in plain sentences, most serious first. Below that it
lists:

- **Plugins that aren't well**, with each problem, what to do about it, and
  anything homeCore already did (such as restarting the plugin) and whether
  that helped.
- **Broker**: connections the broker pushed off because something else
  connected with the same id, and the deny list.
- **Commands that didn't work** in the last hour.
- **Rule steps** with a warning or an error in the last 24 hours.
- **Quiet devices**, grouped by plugin, when a plugin's devices stopped
  answering.
- **Recent warnings and errors** from the log.

In the Assistant, ask "what's wrong?". Its `whats_wrong` tool reads the same
view. Over the API it is `GET /api/v1/diagnostics` (admins only).

## Plugin health

Each plugin is **ok**, **degraded** (some of what it does isn't working) or
**failing**. A plugin's page in **Settings › Plugins** shows its problems.
A failing plugin also raises an alert. The problems homeCore works out for
itself are:

| Problem | What it means |
|---|---|
| Not running | The plugin isn't connected to homeCore. If homeCore runs it, homeCore keeps restarting it. If it runs somewhere else (another machine or a container), start it there. |
| Knocked off | Something else keeps connecting to the broker under the plugin's id, so the two keep pushing each other off and commands to its devices get lost. |
| Two copies running | homeCore hears from two copies of the plugin at once. The message gives the process id of each so you know which to stop. |
| Commands aren't working | Commands to its devices aren't followed by any change on the device or any reply from the plugin. See [Commands that didn't work](#commands-that-didnt-work). |
| Silent | The plugin is running and its devices were sent commands, but none of them has been heard from in 30 minutes. Change the 30 minutes with `plugin_silent_after_mins` under `[alerts]`. |

Two copies of a plugin show up in all three ways at once: homeCore sees two
copies, the broker knocks each off, and the plugin notices too. Health names
the cause once, using the most specific of the three, and raises one alert
for it however the signs come and go. While it lasts, "commands aren't
working" and "silent" still show but raise no alerts of their own, since
they follow from it.

The plugin's own warnings and errors (its notices, such as "can't reach the
hub") show here too.

When a plugin homeCore runs keeps being knocked off, homeCore restarts it
once, in case the other connection is a copy it left behind. It does this at
most once an hour, and never for a plugin you stopped. The plugin's health
then says whether the restart helped.

## Commands that didn't work

homeCore watches the commands it sends to a plugin's devices: from the app
and API, rules, scenes, room lights, alert actions and rotations. A command
counts as **confirmed** when, within 5 seconds, the device reports what the
command changed (a light that was told to turn on reports that it's on), or
the plugin says it acted on it. A command is **failed** when the plugin says
it couldn't act on it, and **unconfirmed** when nothing comes back at all.

homeCore only waits for an answer it can expect. A command that changes
nothing it can see (turning on a light that is already on, a scene button,
a remote key) isn't watched, unless the plugin is one that answers every
command itself. Several commands to one plugin at once get a little longer
each, since many plugins handle them one at a time.

- An unconfirmed or failed command appears on the **Events** page, and in
  Diagnostics for an hour.
- In a rule's history, each step that sent commands shows whether they were
  confirmed. The step is saved straight away as pending and updated once
  its commands settle.
- When the device's plugin isn't well, the API's reply to a command carries a
  `warning` saying so, so a script finds out at once.
- When many commands to one plugin go unanswered, its health shows
  "Commands aren't working".

Plugin authors: see `cmd/result` in [Developing Plugins](../plugins/developing-plugins)
to report a command's outcome straight away.

## Who is connected to the broker

`GET /api/v1/broker/connections` (admins only) lists every connection to
homeCore's built-in broker: client id, login, address and port, and when it
connected. It also lists the last 200 connections that closed, each with the
reason. A connection pushed off by another with the same id shows as
replaced, with its address. That is usually enough to find a stray copy of a
plugin. The Assistant's `broker_connections` and `broker_diagnose` tools
read the same list.

With an external broker (`[broker] external_url`), homeCore can't see its
connections, and this list isn't available.

## Refusing a connection

When something you can't stop right away keeps connecting under a plugin's
id, refuse it at the broker. In Diagnostics, use **Refuse** next to the
connection. Over the API:

```bash
curl -s -X POST http://localhost:8080/api/v1/broker/deny \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"client_id": "plugin.hue", "peer": "172.18.0.4", "duration_secs": 3600,
       "reason": "old copy in a leftover container"}'
```

- Give a `client_id`, a `peer` address, or both. Both together means only
  that client id from that address, so the plugin's real copy elsewhere
  keeps working.
- An address on its own can't be homeCore's own machine (such as
  `127.0.0.1`). Every plugin homeCore runs connects from there, so it would
  lock them all out; give the client id as well.
- `duration_secs` runs from 60 seconds to 7 days. The default is an hour.
- The broker checks the list each time something logs in. A connection
  that is already up stays up until it next reconnects. One fighting
  another copy does that within seconds.
- homeCore's own connection is never refused.
- The list only takes effect when the broker asks for logins, which it does
  once any client is listed under `[[broker.clients]]` (see
  [MQTT Broker](./broker#logins)). Otherwise the list says `enforced: false`,
  and the reply to adding an entry says that nothing will be refused.
- The list is kept on disk, in `broker_deny.json` next to the state
  database, so it stays in force after homeCore restarts. Each entry ends
  when it expires or when you remove it with
  `DELETE /api/v1/broker/deny/{id}`.
- Adding and removing entries is recorded in the [audit log](./audit-log).

## Logs

- **Search**: `GET /api/v1/logs?q=duplicate` finds lines whose message or
  fields contain the text, ignoring case.
- **Summary**: `GET /api/v1/logs/summary` counts the last hour's lines by
  kind. Numbers and ids in the message are ignored when grouping, so a line
  repeated every two seconds is one row with its count.
- **After a restart**: warnings and errors are also written to
  `logs/warn.jsonl` under homeCore's home directory, whatever the log
  level is set to. That file rotates at
  5 MB and keeps one older file. Add `persisted=true` to `/logs` or
  `/logs/summary` to read it, so the evidence is still there after a
  restart.

The Assistant's log tools take the same options, and its `log_summary` tool
reads the summary. See [Logging](./logging) for levels and outputs.
