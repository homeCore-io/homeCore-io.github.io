---
id: overview
title: Web UI overview
sidebar_label: A tour of the app
sidebar_position: 1
---

import Gallery from '@site/src/components/Gallery';

import Shot from '@site/src/components/Shot';

# Web UI overview

hc-web-svelte is homeCore's web app. It is built with Svelte 5 and SvelteKit and published as the `ghcr.io/homecore-io/hc-web-svelte` image. It works on phones, tablets, desktops and wall displays, in a light and a dark theme. The household uses it to run lights, scenes and rooms. Admins use the same app for devices, automations, plugins, people and backups.

<Shot
  src="/img/screens/console-home.webp"
  width={2720}
  height={1720}
  alt="The Console's Home: the Everywhere views and rooms down the side, the weather, the scenes row, and a tile for each room lit by its lights."
  caption="Home in the Console, the look a new house starts with"
/>

<Gallery
  tiles={[
    {src: '/img/screens/room-living.webp', alt: 'A room with faders, scenes, switches and a keypad', title: 'Rooms', text: 'Each room lit by its lights, with everything in it.', to: '/docs/web-ui/rooms'},
    {src: '/img/screens/everywhere-security.webp', alt: 'Every lock and door in the house as drawn tiles', title: 'Everywhere', text: 'One kind of thing across the whole house.', to: '/docs/web-ui/everywhere'},
    {src: '/img/screens/settings-scenes.webp', alt: 'Scenes as cards showing their colors', title: 'Scenes', text: 'Yours and every plugin\'s, drawn in their colors.', to: '/docs/devices/scenes'},
    {src: '/img/screens/rule-view.webp', alt: 'An automation written as When, Only if and Do', title: 'Automations', text: 'Rules you can read, test and watch run.', to: '/docs/rules/editor'},
    {src: '/img/screens/settings-devices.webp', alt: 'Devices drawn by kind and by plugin', title: 'Devices', text: 'What the house has, and what needs a look.', to: '/docs/devices/overview'},
    {src: '/img/screens/plugin-hue.webp', alt: 'The Hue plugin drawing each room and its lamps', title: 'Plugin pages', text: 'Each plugin draws what it runs.', to: '/docs/plugins/overview'},
  ]}
/>

Core serves the API and nothing else, so the app runs in its own container. That container runs a small Node server (the UI server) that:

- serves the app,
- passes `/api/v1/*` and the event stream through to core on the same origin (core sends no CORS headers, so the API has to share the app's origin),
- keeps your sign-in in `HttpOnly` cookies,
- plays live camera video through go2rtc, when you set it up, and
- stores the app's own data in `/data`: pages, each person's Home, displays, looks, pictures, UI extensions and preferences.

homeCore holds the house itself, and the UI server holds how it is shown. Everything the app does to the house is a documented REST or WebSocket call, so [hc-tui](../tools/hc-tui.md), [hc-mcp](../tools/hc-mcp.md), a script or a voice assistant can do the same things.

## Getting it

The [Docker stack](../getting-started/docker.md) runs core and the app together. It is the recommended install. The [binary release](../getting-started/binary-releases.md) tarball holds core only. To run the stack:

```sh
mkdir homecore && cd homecore
curl -fsSLO https://raw.githubusercontent.com/homeCore-io/docker/main/compose.yml
mkdir homecore-data
docker compose up -d
```

Open `http://<host-ip>:3001` and sign in as `admin` with the password in `homecore-data/INITIAL_ADMIN_PASSWORD`.

To run the app on its own, beside a homeCore you already have:

```sh
docker run -d --name hc-web-svelte --restart unless-stopped \
  -p 3001:3000 \
  -e HC_CORE_URL=http://homecore:8080 \
  -v hc-web-svelte-data:/data \
  ghcr.io/homecore-io/hc-web-svelte:latest
```

Keep `/data` on a volume. homeCore's own backup doesn't include it; save it with **Save a copy** in **Settings › Data & backups**, under "This app's pages, Homes and pictures". `GET /ui/health` answers `{"ok":true}`.

### UI server settings

The UI server reads these from its environment:

| Variable | Default | What it does |
|---|---|---|
| `HC_CORE_URL` | `http://127.0.0.1:8080` | How the UI server reaches core: a compose service name, or the host's address such as `http://192.168.1.50:8080`. |
| `HC_DATA_DIR` | `./data` (`/data` in the image) | Where the app keeps its own data. |
| `PORT` / `HOST` | `3000` / `0.0.0.0` | Where the production server listens. |
| `HC_GO2RTC_URL` | unset | Your go2rtc address as the UI server reaches it, for live camera video. Unset, cameras show snapshots. See [Reolink](../plugins/reolink.md). |
| `HC_EXTENSIONS_INDEX`, `HC_REGISTRY_PUBLIC_KEY` | homeCore's registry | Where the Catalog finds UI extensions. See [UI extensions](./extensions.md#settings). |
| `HC_UPDATE_CHECK` | on | The UI server asks GitHub every six hours whether a newer core or app is out, and **Settings › System** says so. Set `off` to stop it. |

From source you need Node: `npm install`, then `npm run dev` serves the app on port 5180. For production, `npm run build && npm start`. Neither server reads a `.env` file, so set the variables in the shell: `HC_CORE_URL=http://192.168.1.50:8080 npm run dev`.

## Signing in

Sign in with a username and password. The UI server holds the session in cookies the page's scripts can't read, refreshes it as needed, and sends you back to the sign-in page when it ends.

- Changing a password ends every session that user has, in every browser (see [Users & authentication](../administration/users-auth.md)). Changing your own password signs out your other tabs and devices too.
- The UI server never passes on a request that carries no credential, except for signing in, refreshing a session, `/api/v1/health`, and a `POST` to a webhook. The rule is there because homeCore treats whitelisted addresses as admin without a token, and every request through the UI server comes from the UI server's address.
- homeCore allows each caller five sign-ins a minute, and every sign-in through the UI server comes from the UI server's address. The UI server tells homeCore the address each request came from (`X-Forwarded-For`), and homeCore counts by it once the UI server's address is in [`[auth] trusted_proxies`](../getting-started/configuration.md#auth). Without that, one person's wrong passwords lock everyone out for a minute.
- **Me › Signed in** lists where you are signed in and can end those sessions.

## Looks and frames

How the house is drawn is a [look](./looks.md). Three come with the app:

- **Console**, a desktop app with rooms down the side, faders, and switches. A house that chooses nothing gets the Console.
- **Classic**, cards of one size with a switch on each.
- **Lit**, which draws each room as a lit room you drag to dim.

The house has a look (**Settings › Look**), and each person can pick their own. Classic and Lit share one frame, and Console has a frame of its own. Each frame has its own way of getting around.

### Getting around in Classic and Lit

On a wide screen, a sidebar holds Home, Pages, Scenes and Alerts, then an Everywhere group and your rooms, with Settings and Me at the foot. Ctrl+\ (⌘\ on a Mac) folds it to icons. The header has Search, the alert count, Edit on pages you can arrange, and **Ask** when the Assistant is installed.

On a phone, a bar along the bottom holds **Home · Scenes · Alerts · More** by default. Each person can choose their own bar on Me, with rooms and pages in it. An admin sets the household's default bar in **Settings › Look**.

### Getting around in Console

The toolbar across the top has Search, the alert count, Ask, the gear and your picture.

- The gear opens the household settings menu: Rooms, Devices, Scenes, Plugins, Automations, People, Units and region, System, and All settings.
- Your picture opens your own menu. Your name at its top opens Me (theme, units including a 12- or 24-hour clock, PIN, password, API keys and sessions); below it: Picture, Look, Temperature, how faders and switches look, Switches and timers as rows or tiles, the sidebar open or folded, what this screen opens on (for a wall panel), Customize the room, and Sign out.

The sidebar has Whole home, the Everywhere views, Cameras (when the house has cameras) and your rooms.

On a tablet held upright (761 to 900 pixels wide), the sidebar folds to a rail of icons and slides over the page when you open it. Below 700 pixels wide, Console switches to a phone layout with four tabs along the bottom: Home, Rooms, Everywhere and Cameras. Your picture at the top right opens your settings in a sheet. Customize and arranging need a wider screen.

### Search

Search (Ctrl+K or ⌘K) finds rooms, devices, scenes, pages and, for people who can change them, automations. A device opens its details over the page you're on. Settings has its own search over every setting ("Find a setting").

## Home and rooms

### In Classic and Lit

Home is built from the house: your rooms and the devices in them, live. Controls act at once (tap a light's switch and it turns on), and tapping a card opens the device's details. Each room has a page that works the same way.

Every page is one grid, 12 columns wide (4 on a phone). Edit offers two ways to arrange it:

- **Just for me** changes the page for you alone.
- **For everyone** changes the shared page. Only people allowed to edit the house's pages get it.

While arranging, drag a card to move it. The cards it lands on move aside, and nothing overlaps. Drag a card's corner to resize it. The keyboard works too: Space picks a card up, the arrows move it, and Shift with the arrows sizes it. **Tidy** closes up gaps. A room's Layout menu goes back to the look's layout, copies this room's layout to other rooms, or starts from another room's.

**Add** opens a sheet beside the page (under it on a phone) with two tabs. One lists things in the house that aren't on the page yet. The other lists cards: Heading, Text, Worth knowing, Playing, Weather, Chart, Stack, Title, Divider, Space, Picture, Link to a page and Clock, plus any cards plugins bring. Each device card has its own settings for size, main reading, what else it shows, what a tap does, and its symbol.

A summary chip on Home, such as the lights that are on, opens a page of just those things so you can deal with them there.

### In Console

Home shows your rooms as tiles lit the way their lights are, with what needs attention at the top and a button to fix each one. Under that is a row of favorites and scenes, starting with **Every light off**. Edit on that row sets the house's row (Everyone) or your own (Just me). A weather band shows the conditions now, the next 24 hours and a three-day forecast. The band's **From** menu, or **Settings › System › Units and region**, picks where the current conditions come from: automatic, the weather service, or one outdoor sensor. The band hides when there's no weather source.

A room opens with its picture across the header, lit by its lights, and Room on and Room off beside it. Its devices sit in tabs: Lights, Switches, Timers, Media, Climate, Doors, Water, Sensors, and Cameras when it has any. The Lights tab has faders by group, scene chips, switches and keypads. Tap a Hue lamp's label to run a scene on that lamp alone. The room's audio sits in a bar along the bottom.

**Customize**, in each room's header, shows what you can change with dashed outlines: favorites, which tabs show and which one the room opens on, the Lights tab's columns, the room picture, and header pills for camera events. Just me changes what you see. Everyone changes it for the household and needs the right to change household settings. The ⋯ beside a device moves it to another room or tab for everyone.

A room's picture can be a drawing or a photo. On a photo, each light gets a spot that glows when it's on.

### Everywhere and Cameras

The Everywhere views show the whole house at once: Lights, Media, Climate, Security and Water. The sidebar shows each view's status, such as "2 open" or "1 offline". Security lists locks, doors and anything else that counts for security. Each device's Security setting (in **Settings › Devices**) decides whether it counts.

Cameras is a camera wall: live video for the camera you pick, snapshots of the others, and recent events. Live video needs `HC_GO2RTC_URL` on the app's container. Video plays only while it's on screen. Spotlight, siren and PTZ controls are there too, and sounding a siren asks first.

## Pages

Pages (in Classic and Lit) lists the house's pages, then your own. A new page starts empty or as a copy of Home or a room, for everyone or just you, and you arrange it the same way as Home. Only people who edit the house's pages can make one for everyone; anyone can make their own.

## Scenes and alerts

**Scenes** runs scenes grouped by room, with the modes beside them. **Settings › Scenes** lists every scene, homeCore's own and every plugin's (Hue, Lutron, Caséta), with what provides each one. There you pick which scenes go on Home's scenes row.

**Alerts** lists what needs attention: something open, wet or offline, a low battery, or an alert from a plugin or one of your time rules. A picture at the top shows them by kind, by where they come from and by age. Alerts with one cause are grouped into one row. Mark one Seen, a group with **Seen, all of them**, or Mark all seen. An admin can also ignore a kind of alert for a while or for good.

## Pictures

**Settings › Pictures** holds the household's pictures and videos and your own. Upload them, name them, share them with everyone or keep them yours, sort them into albums, and see where each is used. They show up in room photos, Picture cards, a display's picture frame, and your own picture (**Me › Picture**, or Picture in the Console menu). Pictures live in the UI server's data, never in core.

## Ask

When the [Assistant](../plugins/assistant.md) plugin is installed, an **Ask** button appears on every page. On a wide screen it opens a panel beside the page. On a tablet the panel sits over the page, and on a phone it opens a page of its own. You can ask what's on, why something happened, or for a new automation. It never does more than you are allowed to do. Unless an admin turns it off, every change waits on a card that says what it will do until you confirm it.

## Displays

A display is a screen of its own, such as a kitchen panel or a hall tablet, that isn't signed in as a person. Nothing is typed on the tablet to add one:

<Shot
  src="/img/screens/display-add.webp"
  width={2720}
  height={1720}
  alt="Add a display: the three steps, the tablet's address as a QR code, and Use this screen with a name and the pages it shows."
  caption="Settings › Displays › Add a display"
/>

1. On the tablet, open the app's `/display` page (the sign-in page links to it: **Set this screen up as a display**). It shows a six character code such as `K7M 4QX` and a QR code. A code is good for ten minutes; **Get a new code** makes another.
2. On your phone or computer, signed in as an admin, open **Settings › Displays**, or scan the tablet's QR code to go straight there. The tablet appears under **A screen is waiting** with its code, browser and address.
3. Check the code matches, give the display a name, choose its pages and press **Add this display**. **Not mine** turns away a screen you don't recognize.

The tablet becomes the display by itself a few seconds later and opens on the pages chosen, with no sign-in. It shows tabs along the bottom, a clock, the alert count and a lock.

**Add a display** on that page explains the same steps and shows the tablet's address as a QR code. It has two more ways:

- **Use this screen**: when you are signed in as an admin on the very screen you are mounting, name it, choose its pages and press **Make this screen a display**. You are signed out there and it becomes the display. The tablet's `/display` page offers the same to a signed-in admin.
- **Other ways**: make a key (shown once, Copy the key) and paste it on the tablet under **Other ways › Display key**. This is how displays were added before, and it still works.

Codes are held by the app's server in memory, so restarting the app ends any that are waiting. One address can ask for six codes in ten minutes, and twenty screens can wait at once.

<Shot
  src="/img/screens/settings-displays.webp"
  width={2720}
  height={1720}
  alt="Settings › Displays: a card for a display with a small drawing of the tablet and its pages, Set up and Delete."
  caption="A display's card"
/>

Each display has its own settings:

- its pages, in order (Home, Cameras, Scenes, Alerts, the Lights, Climate, Security and Media views, rooms or pages),
- its look,
- Keep the screen on, Dark while Night Mode is on, and Reload every day at a set time,
- what it does at rest after 2 to 30 minutes untouched: a picture frame from an album, a clock, or dark.

A person can unlock the full app on a display for five minutes with a PIN they set on Me. It locks again after a minute and a half untouched. A display's key is an API key, so deleting the display signs it out at once.

## Me

**Me** holds your own preferences: appearance (light or dark, which follows the device unless you choose), your look, theme, units (temperature, and pressure, wind and rain), your phone bar, your PIN for displays, where you are signed in, your API keys and your password. In Console, your picture's menu covers the everyday ones and links to the rest.

## Settings

Settings opens on the house in figures: devices and how many are offline, alerts, automations, plugins running and the last backup, each opening its page. Settings has two groups. You see only the sections your role can use.

<Shot
  src="/img/screens/settings-home.webp"
  width={2720}
  height={1920}
  alt="Settings: tiles for devices, alerts, automations, plugins and the last backup, then the House and System sections, each with a line on how things stand."
/>

House: Devices · Devices over MQTT · Rooms · Scenes · Rotations · Modes · Helpers · Automations · Alerts · Displays · Asking first · Pictures · Look

System: Plugins · Extensions · People & access · Configuration · Notifications · Data & backups · Logs · Events · Audit · System

| Section | What it is |
|---|---|
| Devices | A band of the house's devices by kind and by plugin (press a kind to list only that kind), then every device with its state, history and settings: name, room, name in rules, Security, how it's shown, button names, the hardware, which device it sits behind, and what uses it. Filters for problems such as no room, battery low and offline, and bulk actions. A mode reads **System** where a room would be. |
| Devices over MQTT | Tasmota, Shelly, Zigbee2MQTT and other devices that talk MQTT, with no plugin: whether the broker is open to them, each ecosystem and its devices, device logins, and the profiles' files. Admins only. See [Devices that speak MQTT](../devices/mqtt-devices.md). |
| Rooms | Each room with its picture, what is in it, and its place on Home; names, order, icons and photos. |
| Scenes | A card for every scene, drawn in its colors, with what provides it; which are on Home, new scenes, and import and export. |
| Rotations | Lists of WLED presets or Sonos playlists and favorites that a rule plays one at a time, so what plays changes on its own. A device's page links to its rotations. See [Rotations](../rules/rotations.md). |
| Helpers | Timers as rings with the time left, switches as rockers, counters and other [virtual devices](../devices/virtual-devices.md). |
| Automations | Rules written out in words, with when each last ran, groups by tag, dry runs and history. The editor builds a rule as sentences in three parts (When, Only if, Do). Its advanced mode edits the rule as JSON. |
| Alerts | Your time rules, such as a door left open at night, then every plugin's kinds of alert by plugin: alert, quiet or off, the channel, and an automation to run. |
| Asking first | Which commands ask for confirmation before they go. |
| Look | The house's [look](./looks.md), the look editor, the house's theme and the household's phone bar. |
| Plugins | Installed plugins with Start, Stop, Restart and Update. A banner at the top says when updates are ready and updates one or all of them. Each plugin's [page](#plugin-pages) has an Overview, its devices, its settings in a form the plugin describes, its actions, its log level and its live log. **Add a plugin** opens the Catalog, which installs new plugins from the [signed registry](../plugins/overview.md) and has a UI extensions tab. **Runtimes** adds and manages [runtimes](../plugins/runtimes.md) for Python and Node.js plugins. |
| Extensions | The [UI extensions](./extensions.md) installed, where each came from, and Remove. |
| People & access | A card for each person, what each role allows, and API keys. |
| Configuration | `homecore.toml` as a form, with the raw TOML and a restart button. |
| Notifications | Notification channels, a test send, and the automations that use each. |
| Data & backups | Back up now, kept backups, Restore, rules and scenes on their own, calendars, and the app's own data. |
| Logs | The live log from core and every plugin, filtered by level and module. |
| Events | Everything the house reports, live. |
| Audit | Who changed what and when, written as sentences. |
| System | Version, health, storage, log level, Units and region (the household's temperature unit and the weather source), and whether a newer core or app is out. |

### A plugin's page {#plugin-pages}

Each plugin's page in **Settings › Plugins** has the tabs Overview, Devices, any tabs the plugin adds, Settings, Log and About. Settings shows to people who may change plugins and Log to admins. Nothing is on both Overview and Devices.

<Shot
  src="/img/screens/settings-plugins.webp"
  width={2720}
  height={2000}
  alt="Settings › Plugins: a card for each plugin with its version, whether it is running, a dot for each device colored by how it is, and counts of devices, scenes and trouble."
  caption="Settings › Plugins"
/>

**Overview** answers "is it working, and what needs me?":

- Figures at a glance. A count tile opens the Devices tab.
- What needs a look, each with a button that opens the device, the setting or the narrowed list.
- The hub, bridge, controller, gateway or account: how it is connected, and signing in or pairing it.
- Things you run, such as scenes and favorites.
- Upkeep for the whole plugin: reading everything again, a backup, rebuilding routes.

It never lists devices.

**Devices** is every device the plugin has, each once. Adding, pairing, finding and removing are here, and what you do to one device (Forget, Remove, Restart, Identify) is on that device's row or card. A device that is part of another, such as a camera's spotlight and siren or an ESPHome board's sensors, is shown inside its parent, and is still counted and found as a device. Every row or card opens the device.

Every Devices tab has the same toolbar:

- **Search** looks at the name, room, kind and model, and often more (an address, a serial number). Every word you type must match.
- **Sort** starts at Trouble first: not answering, then alerts, then low batteries. Name, Kind, Room and Last heard are always there, and a plugin adds its own, such as Battery, Signal or Group. In a table, pressing a column heading sorts by it too.
- **Chips** filter the list, each with its count: the plugin's kinds of device first, then trouble in red: Offline and Low battery. A chip with nothing in it is left out.

What you searched, the chip and the sort are kept in the page's address, so a link or a bookmark opens the same list. Your browser also remembers the sort you last chose.

A plugin with no screens of its own gets the app's Overview (its notices and its actions) and the app's table on Devices: name, kind, room and what it says now, plus Battery, Signal and Model when its devices report them, with the same toolbar. A plugin with no devices and no device screen, such as the Assistant, has no Devices tab.

### Plugin screens

A plugin can bring its own screens: the Overview and Devices tabs of its page in **Settings › Plugins**, a panel for its devices, a form in the automation editor, its devices' cards, and cards of its own to add to a page. See [Plugin Screens and Cards](../plugins/plugin-screens.md).

## What each role sees

The app hides what the API would refuse. For example, someone who can read automations but not change them can still open Automations to look. See [Users & authentication](../administration/users-auth.md) for the roles.

## Other clients

- [hc-tui](../tools/hc-tui.md): a terminal UI.
- [hc-mcp](../tools/hc-mcp.md): an MCP server for driving homeCore from Claude Desktop or another LLM client. It is also the Assistant plugin.
- [hc-cli](../tools/hc-cli.md): a command-line tool for scripts and administration. It's in the core image and release archive, and has its own small release for other machines.

## Earlier web UIs

Two earlier clients are retired. Core used to bundle a Leptos admin client. The Flutter app, hc-web, came next. It stopped working with core v0.1.94, which removed the dashboard endpoints its pages used.

The `[web_admin]` config section still exists. With `enabled = true` it serves a folder of static files at core's root path. The standard install leaves it off.
