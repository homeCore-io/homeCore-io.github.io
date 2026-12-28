---
id: plugin-screens
title: Plugin Screens and Cards
sidebar_label: Screens and Cards
sidebar_position: 4
---

# Plugin Screens and Cards

A plugin can bring its own screens to the homeCore web app: an Overview
and a device list for its page, tabs and a settings screen of its own, a
panel or a section for its devices, a form in the automation editor, its
devices' cards on Home and the rooms, cards of its own that a household adds
to a page, drawings for the looks, and a helper anyone can open from the top
bar. Every first-party plugin except ISY has some, and none of their screens
live in the app.

The plugin carries its screens and serves them. They are web components
(custom elements) in a folder that travels with the plugin, in whatever
package installs it. homeCore passes the files through to the app and keeps
none of them, so the screen you see is always the one the running plugin
carries. A plugin that is stopped, or has no screens, gets the app's generic
ones. So does one whose screen fails to load.

## Where a plugin's screens go

| Slot | Where it appears | The element is given |
|---|---|---|
| `plugin.page` | the Overview tab of the plugin's page in Settings › Plugins, in place of the generic list of actions | `host` |
| `plugin.devices` | the Devices tab of the same page, in place of the app's table of its devices | `host` |
| `plugin.tab` | a tab of its own on the same page, after Devices. Needs an `id` and a `label`; a plugin may have several | `host` |
| `plugin.settings` | the Settings tab of the same page, in place of the form made from its settings description | `host` |
| `device.panel` | a device's panel, in place of the generic controls | `host`, `deviceId` |
| `device.section` | a section of its own on a device's page, after the controls, readings and activity. Nothing is replaced | `host`, `deviceId` |
| `rule.step` | the automation editor's form for a step that sets one of its devices | `host`, `deviceIds`, `value` |
| `device.card` | its devices' card on Home, the rooms and favorites | `host`, `deviceId`, `form` |
| `dashboard.card` | a card of its own, added from Edit this page › Add | `host`, `form`, `config` |
| `look.drawing` | how a family of things is drawn, in a [look](../web-ui/looks.md) that chooses it | `host`, `thing`, `deviceId` |
| `look.piece` | a piece of a page's frame: a room's header, a display's rest view | `host`, `room` or `things` |
| `look.symbol` | symbols a person can give any device | `host`, `name` |
| `app.assistant` | a helper anyone signed in can open from any page, from a button in the app's top bar | `host`, `mode` |

Once a look chooses them, the three `look.*` slots draw any device in the
house, not only the plugin's. Each needs a `label`, its name in the look
editor.

homeCore passes every slot to the app as the plugin wrote it, including
fields it doesn't know. It drops only a slot whose `slot` isn't a dotted
lowercase name, or whose `element` (or `settings`) isn't a valid custom
element name. A UI with no valid slot left is not offered at all. The app
decides what a slot means and ignores slots and fields it doesn't know, so a
slot an older app can't use does no harm. Rules such as a `dashboard.card`
needing a `label` are the app's to enforce.

## The folder

Build your components into one ES module, with everything they need bundled
in. Nothing of the app's is shared except `host`. Then add a
`manifest.json`:

```json
{
  "host_api": 1,
  "entry": "index.js",
  "slots": [
    { "slot": "plugin.page", "element": "hc-yours-page" },
    { "slot": "plugin.devices", "element": "hc-yours-devices" },
    { "slot": "device.panel", "element": "hc-yours-panel", "device_types": ["weather_station"] },
    { "slot": "device.card", "element": "hc-yours-card", "forms": ["standard", "large"] },
    {
      "slot": "dashboard.card",
      "element": "hc-yours-glance",
      "label": "At a glance",
      "description": "a line under it in Add a card",
      "forms": ["large", "standard"],
      "settings": "hc-yours-glance-settings"
    }
  ]
}
```

- `element` is the custom element your module defines for that place. The
  name is lowercase, starts with a letter and has a hyphen.
- `device_types` limits a `device.panel`, `device.section`, `rule.step` or
  `device.card` slot to devices of those types. Without it, the slot covers all of the plugin's
  devices.
- `forms` lists the sizes a card can be: `compact` (one row), `standard`, and
  `large` (two columns). The first is a dashboard card's size when it is
  added. Without `forms`, every size is allowed.
- A `dashboard.card` needs a `label`, its name in the Add panel. `settings` names
  the element that edits its settings.

## Serving it

In Rust:

```rust
if let Some(dir) = plugin_sdk_rs::ui::find_dir(env!("CARGO_MANIFEST_DIR")) {
    mgmt = mgmt.with_ui_dir(dir, env!("CARGO_PKG_VERSION"));
}
```

`find_dir` looks at `HC_PLUGIN_UI_DIR` first, then a `ui/` folder beside the
program (where a package installs it), then `ui/dist` in your source tree.
The SDK declares the screens on the plugin's capability manifest, with a hash
of the files as their `build`, and answers homeCore's requests for the files
(`ui_file`, in pieces of 128 KiB). The Python (`with_ui_dir`, with
`ui.find_dir(__file__)`), Node.js (`withUiDir`) and .NET (`WithUiDir`) SDKs
work the same way.

The browser loads the files through homeCore at
`GET /api/v1/plugins/{id}/ui/{build}/{file}`. A given build never changes, so
the browser caches it for good, and a rebuilt UI gets a new `build`.

### Pictures the plugin keeps

A screen often wants pictures the plugin fetched from its devices while it
runs, such as a Roku channel's icon. Those can't be part of the built UI. The
plugin keeps them in a folder of its own and serves that folder with
`with_files_dir` (Rust SDK only). The browser gets
them at `GET /api/v1/plugins/{id}/files/{path}` while the plugin runs.
Only pictures pass (png, jpg, webp, gif), up to 4 MiB each. A screen builds
that address with `host.fileUrl(path)`.

A file's name is its identity. The browser caches it for good, so give a
file a new name when its contents change (hc-roku names an icon by channel
and version). Don't send pictures as data URIs over the management channel.

## The host

Every element is given a `host`, which holds everything a screen may use,
scoped to its own plugin. The types are `@homecore/plugin-ui`, at
`sdk/ui/index.d.ts` in the homeCore repository. The package is not on npm, so
use it from a checkout of that repository.

| Member | What it is |
|---|---|
| `host.devices` | the plugin's devices, live: `subscribe(f)` (called now and on every change; returns a function that stops it), `list()`, `get(id)`, `label(d)`, `history(id, attribute)`. Since app 0.1.125 a device also carries `manufacturer`, `model` and `parent_device_id` (the device it is a part of). |
| `host.alerts` | homeCore's alerts on the plugin's devices, live, as the Alerts page shows them: `subscribe(f)`, `list()`. Absent before app 0.1.34. |
| `host.command(deviceId, body)` | a command to one of its devices |
| `host.action(id, params)` / `host.query(id, params)` | one of the plugin's actions. Use `query` for read-only ones; anyone who can see devices may run those. |
| `host.stream(action, params, onEvent)` | one of the plugin's [streaming actions](./capabilities#sync-and-streaming-actions), followed as it runs. `onEvent` gets `started`, then each event the plugin sends, then the one that ends it (`complete`, `error`, `canceled`, `timeout` or `busy`). Returns `{requestId, cancel(), done}`; `done` resolves with the last event and never rejects. Absent before app 0.1.74. |
| `host.respond(requestId, response)` | answers a streaming run's `awaiting_user` question, in the shape its `response_schema` asks for. Absent before app 0.1.74. |
| `host.upload(action, file, params, name)` | a file sent to one of its actions (up to 32 MiB; see [Files sent to an action](./capabilities#files-sent-to-an-action)) |
| `host.fileUrl(path)` | the address of a picture the plugin keeps, for an `<img src>` (see above) |
| `host.config` | its settings file (admins): `get()`, `patch(section, values)`, `replaceTables(section, items)`, `restartPlugin()`. `replaceTables` replaces a whole array of tables such as `[[bridges]]`: give every row as `get()` returned it, with masked secrets left as they are (homeCore restores each from its own row); a key missing from a row is removed. `replaceTables` is absent before app 0.1.109. |
| `host.store` | JSON documents the web app keeps for its screens, up to 2 MiB each, shared by everyone in the house who can see devices: `get(key)`, `put(key, value)`, `remove(key)` |
| `host.fetch(path)` | homeCore's API (`path` under `/api/v1`) as the person using it, for anything else |
| `host.units` | the units the person reads in: `show(value, unit)`, `toCore(value, unit)`, `subscribe(f)`. Since app 0.1.113 also `clock` (`'12h'` or `'24h'`) and `time('18:30')`, which gives `6:30 PM` or `18:30`. Absent before app 0.1.21. |
| `host.ui` | the app's `confirm(...)`, `openDevice(id)`, `navigate(href)` |
| `host.me` | who is using it: `name`, `role`, `isAdmin`, `can(scope)` |
| `host.user` | the same person as homeCore names them: `username` and `role`. Absent before app 0.1.74. |
| `host.theme` | `sheet` (the app's parts as a stylesheet) and `dark()` |
| `host.rive` | Rive's runtime, lent by the app: `play(canvas, options)` and `motion()` (see [Rive from code](#rive-from-code)). Absent before app 0.1.47. |

`host` also carries `api` (always `1`), `pluginId` and `appVersion`. The
optional members (`alerts`, `units`, `fileUrl`, `rive`, `stream`, `respond`
and `user`) arrived after the first release of the interface. Check for them
before use and fall back when they are missing.

A screen runs inside the app, as the person using it, with the same trust the
plugin's own program already has. Use `host` for everything, because the
app's internals change between releases. Decide what to offer with
`host.me.can(scope)`, not the role.

Two habits keep a screen consistent with the rest of the app:

- Show readings in the person's units. homeCore's readings are °C and metric.
  Display them with `host.units.show(value, schemaUnit)` and convert what the
  person types back with `host.units.toCore`.
- Show homeCore's alerts instead of deciding again. Whether a battery is low
  is homeCore's call, based on the threshold the house set and what someone
  chose to ignore. Read `host.alerts` (`kind: 'low_battery'` on the device)
  instead of comparing `battery_pct` to a number of your own.

## The app's look

The app's colors and type are CSS custom properties, which reach into a
shadow root, so your screens follow light, dark and the household's theme.
Adopt `host.theme.sheet` into your shadow root for the app's element defaults
and its parts as classes:

- `hc-card`, `hc-head`, `hc-label`, `hc-num`, `hc-quiet`, `hc-row`, `hc-grid`
- `hc-pill` (with `go` or `danger`), `hc-field`, `hc-table`
- `hc-tag` and `hc-dot` (with `good`, `warn` or `bad`)
- for a card, `hc-tile` (with `compact` or `lit`) and `hc-tile-name` and
  `hc-tile-state`. This is the app's own card frame, so your card matches
  the app's cards around it.

```js
set host(h) {
  this.shadowRoot.adoptedStyleSheets = [h.theme.sheet];
  ...
}
```

With the sheet, a screen's dropdowns and text fields look like the app's.
On a touch screen they are at least 16 px, so an iPhone doesn't zoom in
when one is tapped.

### Time and date pickers

Since app 0.1.113, a screen can use the app's own pickers instead of the
browser's:

```html
<hc-time-input value="18:30" label="Starts" step="5"></hc-time-input>
<hc-date-input value="2026-12-17" min="2026-01-01"></hc-date-input>
<hc-datetime-input value="2026-12-17T18:30"></hc-datetime-input>
```

Each keeps its `value` as the browser's inputs do (`HH:MM`, `YYYY-MM-DD`,
`YYYY-MM-DDTHH:MM`), fires `input` and `change`, and follows the theme and
the person's 12- or 24-hour clock. They also take `optional`, `disabled`,
`min` and `max`. In an older app, check
`customElements.get('hc-time-input')` and fall back to
`<input type="time">`.

## Phones

Screens are used on phones 360 to 430 px wide, and nothing on them may make
the page scroll sideways.

- Give tables `class="hc-table"`. On a phone each row becomes a card: the
  first cell is its title and every other value sits under its column's
  heading. A table that must stay a grid, such as a schedule, takes
  `hc-table keep` and scrolls inside its own box.
- No fixed width of 400 px or more outside a `@media (min-width: …)` rule.
  Use `max-width`, `minmax(0, 1fr)`, `flex-wrap: wrap`, `.hc-row` and
  `.hc-grid`.
- Break long ids and addresses with `overflow-wrap: anywhere`, and let rows
  of chips or buttons wrap.

`node sdk/ui/phone-guard.js plugins/<yours>/ui/src` checks this, and core's
CI runs it on every plugin's screens. Something that gives way on a phone
some other way says so with `/* phone-ok: why */` after the declaration, or
`data-phone-ok` on the table.

## Named values

A plugin's screens take their colors, text sizes and corner sizes from the
app's named values (`var(--ink)`, `var(--text-body)`, `var(--r-m)`, …) and
its shared classes (`hc-btn`, `hc-panel`, `hc-table`, `hc-state`, …), so
they follow the theme and the look the house has chosen.

`node sdk/ui/style-guard.js plugins/<yours>/ui/src --baseline plugins/<yours>/ui/style-guard.baseline.json`
checks this, and core's CI runs it on every plugin's screens. It reports a
color written as a hex or `rgb()` value, a font that is not a named one, and
a text or corner size off the scale. A color that is data (a light's color,
a drawing) says so with `/* style-guard: data */`, and anything else with
`/* style-guard: ok why */`. Screens written before the guard keep a
baseline file of what was there; it may only go down. Rewrite it with
`--update-baseline` after cleaning up.

## The plugin's page: Overview and Devices

A plugin's page in Settings › Plugins has two tabs every plugin fills:
Overview and Devices. Each answers one question, and nothing appears on
both.
[A plugin's page](../web-ui/overview.md#plugin-pages) is how the household
reads them.

**Overview (`plugin.page`): is it working, and what needs me?**

- Figures at a glance (`hc-stats`), then what needs a look, each with a
  button that opens the device or the setting.
- A picture of how things stand, drawn from live state: dials, a strip's
  colors, a mesh map, a chart from `host.devices.history`. A page of
  panels and text reads as bland next to the rest of the app.
- The hub, bridge, controller or account: how it is connected, and signing
  in or pairing it.
- Things a person runs instead of manages: scenes, favorites.
- Upkeep for the whole plugin, and anything done to the hub instead of to
  a device: read everything again, check every device now, back up,
  rebuild routes.
- Never a list of devices. The count tile links to the Devices tab, and a
  trouble tile opens it narrowed, with
  `host.ui.navigate('/settings/plugins/<id>?tab=devices&show=<chip>')`.
- A notice only for what the page doesn't already say, with a next step.
  One cause is one notice, and a homeCore alert is shown once, not again
  as a row.

**Devices (`plugin.devices`): every device the plugin registers.**

- All of them, each once. A device that only shows as a count is missing.
- Everything about a device is with it. Adding, pairing, finding and
  removing are in the toolbar. Forget, Restart, Identify and editors are on
  the row or card they act on, not repeated under Upkeep.
- A device that is part of another (a camera's spotlight and siren, a
  board's entities) is drawn inside its parent. It is still counted, found
  by its own name, and opens its own page. Set `parent_device_id` when you
  register it (`DeviceHardware::behind` in Rust); the screen reads that,
  never the shape of an ID.
- A hub, bridge, gateway or controller stays on Overview, and so do its
  actions. It is the plugin's connection, not something to browse.
- Opening the tab reads what the plugin already knows (`host.query`). It
  never runs an action against the hub, and never on a timer. A plugin
  that needs the hub's answer for a column keeps it and serves it as a
  query.
- A plugin without this slot gets the app's table: name, kind, room, now,
  and battery, signal and model when its devices report `battery_pct`,
  `signal` or `rssi`, and a model. It has the same toolbar. Declare the slot
  whenever the plugin has something of its own to show or do per device.

### The toolbar: `<hc-list-tools>`

The toolbar is required, and it is the app's. Search, sort and filters look
and answer the same on every device screen, so a plugin never builds its
own.

```svelte
<hc-list-tools bind:this={tools} placeholder="Find a device" onchange={() => chose++}>
  <button class="hc-btn" onclick={add}>Add a device</button>
</hc-list-tools>
```

```js
let tools = $state();
let chose = $state(0);
$effect(() => {
  if (!tools) return;
  tools.chips = [{ id: 'doors', label: 'Doors' }, { id: 'low', label: 'Low battery', bad: true }];
  tools.sorts = [{ id: 'trouble', label: 'Trouble first' }, { id: 'name', label: 'Name' },
                 { id: 'room', label: 'Room' }, { id: 'heard', label: 'Last heard' }];
  untrack(() => chose++);
});
const rows = $derived.by(() => {
  void chose;
  // An app from before the list tools: the whole list.
  if (typeof tools?.view !== 'function') return all;
  return tools.view(all, {
    text: (d) => [label(d), kind(d), d.room, d.model],
    chips: { doors: isDoor, low: isLow },
    sorts: { trouble: rank, name: label, room: (d) => d.room, heard: (d) => -Date.parse(d.last_seen) },
    name: label
  }).rows;
});
```

- **Search** looks at what `text` returns: always the name, room, kind and
  model, plus anything else a person would look for it by (an address, a
  serial). Every word must match.
- **Sorts**: every list offers Trouble first (the default: not answering,
  then alerts, then low battery), Name, Room and Last heard, with its own
  after them (Battery, Signal, Group). A key is a number (smaller first) or
  words, and rows without one go last. In a table,
  `<th data-sort="battery">` sorts by that key when pressed.
- **Chips**: the plugin's kinds, then trouble chips (`bad: true`). The
  element counts them and leaves out an empty one. Several sections on one
  screen (rooms, people, nodes) are chips over one list, not a toolbar each.
- **Actions** for the list go inside the element, and sit at its right.
- It says "Nothing matches" itself. Draw nothing for an empty result, and
  your own empty state only when there are no devices at all.
- The search, chip and sort are kept in the address (`q`, `show`, `sort`),
  so a notice on Overview can link straight to a narrowed list.

### What a device screen shows

- **A table or cards.** Use a table when devices are compared by a reading
  (sensors, the nodes of a mesh), and cards when each has controls or a
  picture (speakers, cameras, thermostats). Either way each shows, where the
  device has them: name, room, what it says now, battery, signal, model,
  software and when it was last heard. Use the
  [shared names and units](./developing-plugins#names-and-units) and the
  same words for the same state: "Not answering", "Low, change soon", "Not
  measured".
- **Opening a device.** Every row or card opens the device's own page with
  `host.ui.openDevice`, whatever else it offers in place.
- **Empty, asking, failed.** With no devices, say what adds one, with the
  button. While still asking the plugin, say so ("Asking the hub"). A read
  that failed gets a notice with the reason and what happens next, never an
  empty list.

Before a release, check both tabs at phone width, in light and dark, and by
keyboard. hc-yolink is the example of a table, hc-sonos of cards, and
hc-espresense of several kinds of device on one screen.

`plugin.devices` and `<hc-list-tools>` need app 0.1.125 or later. An older
app ignores the slot and shows its own table on Devices, so check
`typeof tools?.view === 'function'` as above and keep the list whole without
it.

### Tabs of its own, and its own settings

Most plugins need neither. Overview, Devices and the settings form cover
them.

Add a tab (`plugin.tab`) only for something that is neither a device nor a
setting and is too big for Overview, such as a mesh network's map or its
groups:

```json
{ "slot": "plugin.tab", "element": "hc-yours-network", "id": "network", "label": "Network" }
```

`id` is the tab's name in the page's address (`?tab=network`): lowercase
letters, digits, `_` and `-`, starting with a letter, and not `overview`,
`devices`, `settings`, `logs` or `about`. `label` is what the tab says. Tabs
sit after Devices in the order declared.

Draw your own settings (`plugin.settings`) only when the form made from the
[settings description](./developing-plugins#configuration-schema-and-descriptor)
can't do the job: dozens of settings in groups, or a choice that changes
what the rest mean. The element reads and saves with `host.config`, says
when a change needs a restart, and keeps the app's patterns: save per
section, errors beside the field. Keep the description complete anyway. The
app shows its own form whenever the plugin is stopped or the element fails,
which is exactly when someone needs to fix a setting.

Both need app 0.1.126 or later. An older app shows neither, so nothing on a
tab may be reachable only there. hc-zigbee has both: Groups and Network
tabs, and its own Settings.

### A section on the device's page

`device.section` adds what only the plugin knows about a device and the
app's controls don't cover: its radio and place in a mesh, its own options,
upkeep such as reading it again or removing it. The app's controls,
readings, chart and activity stay as they are, so don't draw the device's
state or controls again. Take `device.panel` only when the controls
themselves must be yours.

The page is a narrow column, so keep to one column and no wide tables. A
section that fails to load shows nothing. It needs app 0.1.126 or later; an
older app leaves it out.

## Each slot's contract

### The page's tabs, `device.panel` and `device.section`

Draw the tab, panel or section. `plugin.page` is the Overview tab,
`plugin.devices` the Devices tab, `plugin.tab` a tab of the plugin's own and
`plugin.settings` its Settings tab (see
[The plugin's page](#the-plugins-page-overview-and-devices)). A panel or
section is told its `deviceId`. When the person moves to another device, it
is told the new ID; it is not recreated.

### `device.card`

Draw the device's card at its `form`, which may change while the card is
shown. The card replaces the generic one at the sizes it lists, and the
generic card stands in at the others. The element's class may have a static
`accepts(device)`. When it returns false for a device, that device keeps the
app's own card (hc-yolink's card takes locks and temperature probes and
leaves room sensors to the app). Open the device's panel with
`host.ui.openDevice(id)` when the card is tapped.

### `dashboard.card`

Each one added is its own card, with its own settings on that page, given as
`config` (`{}` until set). Its `settings` element is given `host` and
`config` and answers with a `change` event:

```js
this.dispatchEvent(new CustomEvent('change', { detail: { config: next } }));
```

Keep a working copy of the settings in that element. The `config` it is
given lags a moment behind its own saves, so several quick changes must build
on each other, not on `config`. The web app keeps the settings with the page;
homeCore never holds them.

### `rule.step`

The element is given `deviceIds` (one device, or several set at once) and
`value` (the step's `state` for the first). Answer with the whole step:

```js
this.dispatchEvent(new CustomEvent('change', { detail: { action: {
  SetDeviceState: { device_id: id, state: { preset_id: 14 }, track_event_value: false }
} } }));
```

When several devices are each set differently, answer with a `Parallel` of
`SetDeviceState`s. The editor accepts the step only if every device in it
belongs to the plugin. The element's class may offer two statics:

- `accepts(value)`: whether it can edit that step. When it says no, the
  generic form shows.
- `describe(host, deviceIds, value)`: the step in words, with `{devices}`
  where the devices' names go, as in `apply "Halloween 1" on {devices}`.
  Every automation sentence uses it.

### `look.drawing`

`draws` names the families it can draw: `lights`, `switches`, `scenes`,
`doors`, `readings`, `watching`, `media`, `climate` (thermostats). The
element is given `deviceId` and `thing`, the thing's values in plain names
(`name`, `on`, `level`, `color`, `state`, `room`, `temperature` in °C,
`humidity` and so on), set again whenever the thing changes. It can't command
a device, since `host` is scoped to the plugin's own. It asks for what a tap
does with an `act` event, and the app does it:

```js
this.dispatchEvent(new CustomEvent('act', { detail: { do: 'switch' } })); // or 'run', 'open'
```

### `look.piece`

`draws` is `header` (a room's header, given `room`: `{id, name, things}`) or
`rest` (a display's rest view, over the whole screen, given `things`; it may
ask to wake with a `wake` event).

### `look.symbol`

`symbols` names the symbols (lowercase, digits, hyphens). The element is
created once per symbol shown and given `name`. Draw it at `1em` in
`currentColor`. The symbols are offered in every card's Symbol choice.

If a look's drawing, piece or symbol doesn't load, the app draws the thing
the way Classic does.

### `app.assistant`

A helper anyone signed in can open from any page:

```json
{ "slot": "app.assistant", "element": "hc-yours-chat", "label": "Ask" }
```

The app puts a button with the slot's `label` in its top bar. It opens the
element in a panel at the right, beside the page on a wide screen, or as a
page of its own (`/ask`) on a phone, and tells the element which with `mode`
(`panel` or `page`). The element draws everything inside, including its
header and its way to close. The app closes it when the element sends a
`close` event (on a page, that goes back), or when Escape is pressed inside
it and the element didn't `preventDefault` the key. Each browser remembers
whether the panel was open. Only one plugin's helper is offered at a time:
the first running plugin with the slot.

A helper usually runs a streaming action with `host.stream` and answers its
questions with `host.respond`. Declare that action
`requires_role: "signed_in"` so everyone can use it, and keep what it does
within the `caller`'s scopes (see
[Who may run an action](./capabilities#who-may-run-an-action)). The slot,
`host.stream`, `host.respond` and `host.user` need app 0.1.74 or later; check
`typeof host.stream === 'function'` before using them. The
[Assistant](../tools/hc-mcp) is the working example.

### A drawing made in Rive

A `look.drawing` can be a Rive file instead of code. Name a `.riv` in the
UI's folder with `rive`, and the version of the values it expects with
`values`. The element name is then only an id.

```json
{ "slot": "look.drawing", "element": "hc-yours-dial", "label": "Dial", "draws": ["climate"],
  "rive": "dial.riv", "values": 1 }
```

The app fills the file's view model by property name and runs it as the
look's motion allows. The names for each family, and how to make the file,
are in [Making a UI extension](../web-ui/making-extensions.md#rive-drawings).
The same file works in a plugin and in an extension. A `look.drawing`, Rive
or code, can also offer `options`: on-or-off choices shown under it in the
look editor, given to a Rive file as view model booleans and to code as
`options`.

### Rive from code

Code can play a Rive file too, with the app's runtime:

```js
const player = await host.rive.play(canvas, {
  src: new URL('./dial.riv', import.meta.url).href, // a file in your UI folder
  stateMachine: 'Main',
  values: { heating: true, temperature: 21.5 },
});
player.set({ heating: false }); // plays the change as the look's motion allows
player.destroy();               // when your element is removed
```

`motion` defaults to the look's (`host.rive.motion()`). Still settles each
state at once, gentle plays a change and stops, and lively keeps the loops
running. Someone who asks for less motion always gets still. Nothing is drawn
off screen. The runtime loads the first time it is used. A file with scripts
must be signed with Rive's `--publish`; one made of markup alone needs
nothing.

## Name your numbers instead

You may not need a screen just to show names. Give an integer attribute
`options` in your device's schema:

```json
"preset_id": { "kind": "integer", "writable": true, "display_name": "Preset",
  "options": [{ "value": "14", "label": "Halloween 1" }] }
```

Every picker, trigger, check and sentence then says "Halloween 1" instead of
14. Republish the schema when the names change. See
[Name your numbers](./developing-plugins#name-your-numbers).

## Building

Anything that makes custom elements works:

- Plain JavaScript. The plugin template's `ui/` is a page and a card written
  as plain classes, with no framework and no bundler; its build script only
  copies the files into `dist/`.
- Svelte 5 with Vite, which the other plugins with screens use. Set
  `compilerOptions: { customElement: true }`, use `build.lib` with
  `formats: ['es']`, and copy `public/manifest.json` into `dist/`.
- Lit, or anything else that defines elements.

Things to watch for:

- In a Svelte custom element, a prop named `host` turns `$host()` into a store
  subscription. Write `let { host: hc } = $props()`.
- The app's global stylesheet doesn't reach a shadow root, and a CSS file
  imported from your script lands nowhere. Import it with `?inline` and adopt
  it.
- A `@container` rule that overrides others must come after them.
- Don't assume `/api/v1` is proxied. Go through `host`.

## Developing

1. Run `npm run build` in `ui/` (or keep `vite build --watch` running).
2. Restart the plugin. Its new files have a new `build`, and the app loads
   them.
3. Run the app against a test homeCore with stand-ins for the real devices,
   never against your real house. Check light and dark, and phone width.

## Releasing

For a Rust plugin, put `ui/package.json` in the plugin. The release workflow
builds it (`npm ci && npm run build`, which must write `dist/manifest.json`)
and packs `dist/` into the plugin's package as `ui/`, beside the program;
homeCore installs it there. Commit `ui/package-lock.json`.

A Python plugin carries its built `ui/` inside its wheel instead, and a
Node.js plugin lists `ui/dist` in its `package.json`. See
[Its own screens and cards](./developing-plugins#its-own-screens-and-cards).

## Examples

All but the last are in the homeCore repository:

- `plugins/hc-plugin-template/ui`: an Overview, a device list and a light's
  card in plain JavaScript, plus one of each `look.*` slot.
- `plugins/hc-yolink/ui`: `Page.svelte` (Overview) and `Devices.svelte`, a
  device list as a table with `<hc-list-tools>`.
- `plugins/hc-sonos/ui`: a device list as cards.
- `plugins/hc-espresense/ui`: several kinds of device (rooms, people, nodes)
  under one toolbar.
- `plugins/hc-ecowitt/ui`: a page, a weather station's panel and card, and
  "Weather now".
- `plugins/hc-wled/ui`: a page, a controller's panel, the automation editor's
  WLED step (with files sent to an action), a controller's card, and "Quick
  presets" with its settings.
- `plugins/hc-roku/ui`: pictures the plugin keeps (channel icons through
  `host.fileUrl`) and an automation step with its own device picker.
- `plugins/hc-thermostat/ui`: an add flow on the page, a panel that reads
  homeCore's device history (`host.devices.history`) for its chart, and a
  step whose `describe()` names what it does in the editor.
- `plugins/hc-reolink/ui`: a camera's card and panel, a dashboard card
  with its own settings, and a spotlight and siren drawn inside their
  camera on Devices.
- [hc-zigbee](https://github.com/homeCore-io/hc-zigbee)'s `ui`: tabs of its
  own (Groups, and Network with a live map of the mesh), its own Settings,
  and a section on each device's page.
