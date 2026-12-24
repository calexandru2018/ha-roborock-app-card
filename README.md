# Roborock App Card

A dashboard card for Home Assistant's [Roborock integration](https://www.home-assistant.io/integrations/roborock/), laid out like a robot vacuum app.
Choose your vacuum and it finds the rest: no scripts, helpers or entity lists.

Built with local/offline use in mind, and tested with the robot connected through a local server. With a normal Roborock cloud account it is untested, and some features may be missing.

<p><img src="images/clean.png" width="270" alt="Rooms picked on the map"> <img src="images/dock.png" width="270" alt="Dock controls"> <img src="images/care.png" width="270" alt="Maintenance, dark theme"></p>

![Wide layout](images/wide.png)

## What it does

- **Clean:** the whole home, rooms picked on the map or by name, a zone you draw, or send the robot to a spot. Cleaning mode, suction, mop level and passes. Your routines.
- **Dock:** empty the bin, wash and dry the mop, water tanks, child lock.
- **Care:** what is left of each part, with reset; last clean and totals.
- **More:** find the robot, volume, do not disturb, and an optional remote control.

It only shows what your robot has. It follows your theme, and uses Home Assistant's own translations for states and options; the card's own words are in English and Portuguese.

## Install

Needs Home Assistant 2026.12 or newer with the Roborock integration set up.

1. In the Marketplace (**Settings > Marketplace**), add this repository as a custom repository of type **Dashboard**.
2. Download **Roborock App Card** and reload the page.
3. Edit a dashboard, add the card and choose your vacuum.

By hand: copy `dist/roborock-app-card.js` to `config/www/` and add `/local/roborock-app-card.js` as a dashboard resource of type JavaScript module.

```yaml
type: custom:roborock-app-card
entity: vacuum.my_robot
name: Robot            # optional
rotation: "90"         # optional: 0, 90, 180 or 270
remote_control: false  # optional, experimental
```

## Good to know

- **Zones and "Go to"** need the robot to have been in its dock once while the card was open. That is when the card lines up the picture with the robot's coordinates.
- **Settings apply straight away.** Mode, suction and mop level are the robot's current settings, not only for the next clean.
- **Rooms with the same colour:** the card colours rooms from a palette of ten, so homes with more than ten rooms repeat a colour. Such rooms are picked by name, not on the map.
- **Order:** rooms are sent in the order you pick them, but the robot may follow its own.

### Remote control (experimental)

Off by default. Stay next to the robot and keep it away from stairs. It moves only while you hold a button, with commands that each last under a second, and stops when you let go, leave the page or lock the phone.
Commands go through Home Assistant, so expect some delay. Starting it makes the robot leave its dock.

## Tested on

| Model | What |
|---|---|
| Qrevo Edge 2 Pro | Map alignment on a real map, and single driving commands. Everything else so far only against a simulated robot |

Other models that use the same integration should work, but nobody has confirmed it yet. Please open an issue with your model and what works or doesn't.

## Development

One file, no build step. `node test/run.mjs` runs the tests in headless Chrome against a pretend robot; `node test/run.mjs --pictures` renews the pictures.

Vibe-coded with Claude. Not affiliated with, or endorsed by, Roborock. MIT licence.
