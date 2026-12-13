---
id: quickstart
title: Quick Start
sidebar_label: Quick start
sidebar_position: 2
---

# Quick Start

This walkthrough runs homeCore and builds a working automation through the
API in about ten minutes. It uses a virtual switch, so you don't need any
hardware.

:::tip Setting up a real house?
Use the [Docker stack](./docker.md) instead. It runs core with the web app, and
you do everything below from the app: helpers in **Settings › Helpers**, rules in
**Settings › Automations**. This page is for seeing how the API works.
:::

## 1. Start the server

From a clone of the homeCore repository, build the server and give it a
scratch home directory with the example config:

```bash
cd /path/to/homeCore
cargo build -p homecore

mkdir -p ~/hc-quickstart/config
cp config/homecore.toml.example ~/hc-quickstart/config/homecore.toml
./target/debug/homecore --home ~/hc-quickstart
```

If you installed a [binary release](./binary-releases.md), run
`./bin/homecore --config config/homecore.toml` from your `homecore/`
directory instead. The rest of the steps are the same.

The scratch home keeps the walkthrough's data out of the repository. The
repository's own `config/homecore.toml` is a real house's config that
declares plugins, so running from the repo root without `--home` would try
to start them.

Watch for the first-start banner:

```
WARN homecore:   Default admin account created.
WARN homecore:   Username : admin
WARN homecore:   Password : AbCdEf12GhIj34Kl
WARN homecore:   Saved to : /home/you/hc-quickstart/INITIAL_ADMIN_PASSWORD
INFO hc_api: homeCore API server starting addr=0.0.0.0:8080
```

The password is also in `~/hc-quickstart/INITIAL_ADMIN_PASSWORD`. Core
creates the account only on the first start, when no users exist.

On first run, homeCore creates its working files under the home directory,
including:

- `data/state.redb`: device registry, users and other state
- `data/history.db`: time-series history
- `config/modes.toml`: the built-in `core.mode_night` and `core.mode_day` modes

## 2. Log in and get a token

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"AbCdEf12GhIj34Kl"}' | jq -r .token)

echo $TOKEN   # should print a JWT string
```

Access tokens last 24 hours by default (`[auth].token_expiry_hours`). To
sign in again more easily, keep the password in a file for the session:

```bash
echo 'export HC_PASS="AbCdEf12GhIj34Kl"' > /tmp/hc-dev.env
```

Then get a new token with:

```bash
source /tmp/hc-dev.env
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"$HC_PASS\"}" | jq -r .token)
```

## 3. Check the system

```bash
# API health (no token needed)
curl http://localhost:8080/api/v1/health

# List devices (no plugin devices yet on a fresh home)
curl -s http://localhost:8080/api/v1/devices \
  -H "Authorization: Bearer $TOKEN" | jq

# System status
curl -s http://localhost:8080/api/v1/system/status \
  -H "Authorization: Bearer $TOKEN" | jq
```

## 4. Create a virtual switch

Helpers (the API calls them glue devices) are virtual devices that live
inside core. Create a switch to experiment with:

```bash
curl -s -X POST http://localhost:8080/api/v1/glue \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type": "switch", "id": "core.switch_quickstart", "name": "Quickstart Switch"}' | jq
```

The id is the device ID in full: `core.`, the kind, and a name of your own.
It has an `on` attribute that starts as `false`. Check that it appeared:

```bash
curl -s http://localhost:8080/api/v1/devices \
  -H "Authorization: Bearer $TOKEN" | jq '.[].device_id'
```

## 5. Watch the live event stream

In a second terminal (install `websocat` once with `cargo install websocat`):

```bash
websocat "ws://localhost:8080/api/v1/events/stream?token=$TOKEN"
```

Leave it running. Events show up here as you work through the next steps.

## 6. Create your first automation rule

This rule fires when `core.switch_quickstart` turns on and writes a line to the
log:

```bash
RULE_ID=$(curl -s -X POST http://localhost:8080/api/v1/automations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Quickstart switch on",
    "enabled": true,
    "priority": 10,
    "trigger": {
      "DeviceStateChanged": {
        "device_id": "core.switch_quickstart",
        "attribute": "on",
        "to": true
      }
    },
    "conditions": [],
    "actions": [
      {
        "action": {
          "LogMessage": {
            "message": "Quickstart switch turned on!",
            "level": "Info"
          }
        }
      }
    ]
  }' | jq -r .id)

echo "Created rule: $RULE_ID"
```

Core assigns the rule's id and saves the rule as a RON file in `rules/`.

## 7. Trigger the rule

Turn the switch on:

```bash
curl -s -X PATCH http://localhost:8080/api/v1/devices/core.switch_quickstart/state \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"on": true}'
```

The event stream shows a `device_state_changed` event and then
`rule_fired`. The server log shows the message from the `LogMessage`
action.

## 8. Check the rule's history

```bash
curl -s http://localhost:8080/api/v1/automations/$RULE_ID/history \
  -H "Authorization: Bearer $TOKEN" | jq
```

This returns the rule's last 20 firings, with the condition and action
trace for each.

## 9. Dry-run the rule

```bash
curl -s -X POST http://localhost:8080/api/v1/automations/$RULE_ID/test \
  -H "Authorization: Bearer $TOKEN" | jq
```

The response says whether the conditions pass and which actions would run,
without running any of them.

## Next steps

- [Configuration reference](./configuration.md): every config option
- [Rules overview](../rules/overview.md): triggers, conditions and actions
- [Connect a real device](../plugins/overview.md): Hue, YoLink, Z-Wave and more
- [Virtual devices](../devices/virtual-devices.md): timers, switches and modes for bigger automations

## Starting over

```bash
# Stop the server (Ctrl-C), then remove the scratch home
rm -rf ~/hc-quickstart
```

Set it up again as in step 1. The next start makes a new admin password.
