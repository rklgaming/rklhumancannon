<div align="center">

# Stunt Cannon

**The human cannon for your FiveM server.** Climb into a stunt cannon, aim it, stop the swinging power bar and
**fly**, while everyone around watches. In the air, hit the arrow keys on screen for an **Air Combo** of flips,
corkscrews and finishers, then press SPACE just before the ground for a **stunt roll**. Admins place the cannons and the
**records billboards** with the mouse. No coding needed.

### [Open the interactive guide (practice range, calculators, pictures)](https://rklgaming.github.io/rklhumancannon/)

[The cannons](https://rklgaming.github.io/rklhumancannon/#cannons) ·
[Try it](https://rklgaming.github.io/rklhumancannon/#try) ·
[Riding](https://rklgaming.github.io/rklhumancannon/#ride) ·
[Air Combo](https://rklgaming.github.io/rklhumancannon/#combo) ·
[Admin](https://rklgaming.github.io/rklhumancannon/#admin) ·
[Install](https://rklgaming.github.io/rklhumancannon/#install) ·
[Settings builder](https://rklgaming.github.io/rklhumancannon/#settings) ·
[Help](https://rklgaming.github.io/rklhumancannon/#help)

<img src="docs/img/card_junker.webp" alt="Junkyard Pipe Cannon" height="190">
<img src="docs/img/card_showtime.webp" alt="Showtime Stunt Cannon" height="190">
<img src="docs/img/card_howitzer.webp" alt="Surplus Howitzer" height="190">
<img src="docs/img/card_board.webp" alt="The records billboard" height="190"><br>
<sub>The script's own 3D models: the three cannons and the records billboard.</sub>

</div>

---

## Try it in your browser

The guide has a **practice range**: the same aim, power bar, fuse, flight, Air Combo and stunt roll as in game, worked out
with the script's own numbers. Pick a cannon, fly, and see how far it throws before you place one on your server. It also
has a points calculator, an **admin check** (why am I, or am I not, an admin?), an install checklist that remembers your
ticks, and a **settings builder** that writes the `config.lua` lines for you.

## What you get

| | |
|---|---|
| **3 stunt cannons** | Junker, Showtime and Howitzer, each with its own model, turn and angle limits, speeds, fuse and effects. |
| **Aim and fire** | Turn the cannon and raise the barrel; the aim card shows where a full-power and the weakest shot land, and a dotted arc is drawn in the world. Stop the swinging bar in the yellow zone for a **PERFECT** shot (+5 % speed, about 10 % farther). |
| **A flight everyone sees** | The rider flies the exact arc and other players see it smoothly, with the cannon's trail and effects. Own flight poses: a spinning cannonball out of the barrel, flying fists first, a head-first dive, a brace before the ground. |
| **Air Combo** | A row of 4 arrow keys: front flip, back flip, corkscrews. A clean row earns a **finisher** (Star Spread, Air Guitar, Fastball) and the next row counts double, then triple ... |
| **Stunt roll** | Press SPACE just before you touch down. A cue on screen tells you when a press counts. It doubles the combo points. |
| **Safe landings** | Nobody gets hurt by default. Walls stop you, water splashes. |
| **Records billboards** | Billboards with marquee bulbs and floodlights. Players press E and read the 10 farthest flights, the 10 best air combos and their own bests, per cannon. |
| **Placed with the mouse** | `/cannonadmin`: a gizmo like a 3D editor, with the flight arcs drawn so you keep them clear of roofs. Rename, move, close, remove, and set each cannon's **Power** from 30 % to 300 %. |
| **Fair records** | The server checks every shot and every landing (distance and air time must fit what the cannon can throw). Only honest flights go on the boards. |
| **Any framework** | ESX Legacy, QBCore, Qbox or standalone, found by itself. Admins are found by themselves too. No SQL, no hard dependencies. |
| **Optional fee** | Charge per shot from cash or bank (free by default). |

<p align="center">
  <img src="docs/img/aim.webp" alt="The aim card" width="440">
  <img src="docs/img/combo_mid.webp" alt="The Air Combo row" width="440"><br>
  <sub>Left: aiming, with where a full-power and the weakest shot land. Right: the Air Combo row under the distance card.</sub>
</p>

## The cannons

At 45°, full power, on flat ground, measured from the muzzle:

| Cannon | Badge | Turn | Angle | Full power | PERFECT | Weakest | In the air |
|---|---|---|---|---|---|---|---|
| **Junkyard Pipe Cannon** (Junker) | JUNK | ±50° | 10-60° | ~102 m | ~112 m | ~37 m | ~4.6 s |
| **Showtime Stunt Cannon** (Showtime) | SHOW | ±65° | 15-65° | ~185 m | ~204 m | ~67 m | ~6.2 s |
| **Surplus Howitzer** (Howitzer) | ARMY | ±90° | 20-70° | ~282 m | ~311 m | ~103 m | ~7.7 s |

- **Junker:** a steel culvert pipe on pallets, wired to a car battery. Quick to aim, gentle on the landing.
- **Showtime:** the big-top stunt cannon: chrome rings, painted stars, fireworks with confetti.
- **Howitzer:** an army-surplus field gun on a sandbag platform. Slow to turn, and it throws you the farthest.

Each placed cannon has its own **Power** (30-300 %). The distance grows with the square of the power: 150 % throws about
2.25× as far, 300 % about 9× (a Howitzer at 300 % throws about 2.5 km). The guide's chart shows the distance for every angle.

## Install

1. Copy both folders into your resources:
   ```
   resources/[rkl]/rklstuntcannon_models
   resources/[rkl]/rklstuntcannon
   ```
   `rklstuntcannon_models` holds the models, textures and flight clips; `rklstuntcannon` is the script.
2. Start them in `server.cfg`, models first (or `ensure [rkl]`, which starts both):
   ```
   ensure rklstuntcannon_models
   ensure rklstuntcannon
   ```
3. Start (or restart) the whole server. The console says which framework it found: `[rklstuntcannon] framework: ESX`.
4. In game, `/cannonadmin` > **Place new**, pick a cannon and put it down with the gizmo.

Cannons, records and billboards are saved in `data/cannons.json`, `data/records.json` and `data/boards.json`. Keep the
`data` folder when you update.

## Riding

| Key | When | What it does |
|---|---|---|
| `E` or the target eye | near a cannon | climb in (one rider per cannon) |
| `A` `D` / `W` `S` | aiming | turn the cannon / raise and lower the barrel; hold `SHIFT` for faster |
| `C` | aiming | camera: behind, side, over the muzzle |
| `SPACE` | aiming | start the power bar |
| `SPACE` | power bar | stop it (yellow zone = PERFECT); the fuse burns, then BOOM |
| `BACKSPACE` | power bar | back to aiming |
| `F` | aiming | climb out |
| `A` `D` | flying | steer a little sideways |
| `↑` `↓` `←` `→` | flying | the Air Combo |
| `SPACE` | just before landing | stunt roll: press within 0.8 s of touching down |

<p align="center">
  <img src="docs/img/cue_ready.webp" alt="Get ready" width="290">
  <img src="docs/img/cue_now.webp" alt="Now!" width="290">
  <img src="docs/img/cue_early.webp" alt="Too early" width="290"><br>
  <sub>The SPACE cue shows 1.6 s before the ground: <b>Get ready</b>, then <b>NOW!</b> when a press counts. A press that will run out before you land turns it red: <b>Too early</b>.</sub>
</p>

## Air Combo

Once the cannonball opens, a row of 4 arrow keys shows under the distance card. Press them in order:

- **↑ Front Flip**, **↓ Back Flip**, **← / → Corkscrew**. Keys pressed while a trick plays wait their turn.
- A yellow ring runs out on the key to press: **1.2 s** for each key, counted from the end of the tricks already waiting.
- All 4 right = a **finisher**, taking turns: **Star Spread**, **Air Guitar**, **Fastball**. Then a new row comes, and it counts ×2, then ×3 ...
- A wrong or late key breaks the combo; the points so far stay, and a new row starts after 0.8 s.
- 1.3 s before the ground the row locks and the brace comes: SPACE is free for the stunt roll.

**Points:** 150, 250, 400, 600 for the keys of a row, 500 for the finisher, all times the row number. The landing multiplies
the total: **stunt roll ×2**, water ×1, ground or wall ×0.5. Two clean rows plus one key and a stunt roll = **12,300 pts**.
The guide has a calculator.

<p align="center">
  <img src="docs/img/combo_fin.webp" alt="A finisher" width="440">
  <img src="docs/img/combo_broken.webp" alt="A broken combo" width="440"><br>
  <sub>Left: a clean row earns the finisher. Right: a wrong key breaks the combo; the points so far stay.</sub>
</p>

## Admin

| Command | What it does |
|---|---|
| `/cannonadmin` | The cannon panel: **Cannons** (rename, change kind, Power 30-300 %, close / open, Go to, Move, Remove), **Place new**, **Records** (clear one cannon or all), **Boards**. |
| `/cannonplace [junker\|showtime\|howitzer]` | Opens the placing gizmo straight away. |
| `/cannonremove [id]` | Removes a cannon; with no id, the nearest one within 15 m. |
| `/cannonlist` | Prints every cannon. |
| `/cannonboard` | Opens the gizmo to place a records billboard. |
| `/cannonadmincheck` | Anyone: shows why you are or are not an admin. Server console: `cannonadmincheck <server id>`. |

**The gizmo:** click the ground to put the cannon there, or drag the arrows (blue raises it). Turn with the ring, or
`Q` / `E` for 15°. `G` drops it onto the ground, `Enter` places it, `Esc` cancels. Keep the drawn flight arcs clear of roofs and walls.

**Who is an admin** (found by itself, nothing to add to server.cfg):

- ESX: the groups `admin`, `superadmin`, `god`, `owner`.
- QBCore / Qbox: the permissions `god` and `admin` (what `/addpermission` gives). Add `mod = true` to `Config.Admin.QBCore` to let mods in.
- Admins of the other RKL scripts (their `.admin` ACE).
- Anyone allowed every command (txAdmin admins, `add_ace group.admin command allow`).
- Extra admins by ACE: `add_ace group.mod rklstuntcannon.admin allow`.
- The server console.

<p align="center">
  <img src="docs/img/admin_list.webp" alt="The cannon panel" width="440">
  <img src="docs/img/board_records.webp" alt="The records panel" width="440"><br>
  <sub>Left: the cannon panel. Right: what players see at a records billboard.</sub>
</p>

## Settings (config.lua)

The guide's **settings builder** lists every setting below with its default and writes the lines to paste at the end of `config.lua`.

| Setting | Default | What it does |
|---|---|---|
| `Config.Framework` | `'auto'` | `auto` / `esx` / `qb` (QBCore or Qbox) / `none` |
| `Config.Fee.Amount` | `0` | money per shot, paid when the cannon fires (0 = free); `Account` = `money` or `bank` |
| `Config.Cooldown.Cannon` | `4000` | the cannon's reload time, ms (`Player` = an extra wait per player) |
| `Config.Interact.Mode` | `'both'` | `both` (E prompt and ox_target eye) / `auto` / `target` / `key` |
| `Config.StreamDistance` | `160.0` | cannons show for players within this many metres |
| `Config.Power.Perfect` | `0.93` | where the yellow PERFECT zone starts on the bar |
| `Config.Power.AdminMin` / `AdminMax` | `0.3` / `3.0` | the range of the Power setting per cannon |
| `Config.MaxFlight` | `15.0` | seconds before a flight ends safely (times the cannon's Power above 100 %) |
| `Config.Landing.Safe` | `true` | nobody is hurt by a flight; `false` uses `HurtSpeed` and `DamagePerMs` |
| `Config.Landing.RollWindow` | `0.8` | seconds before touching down that a SPACE press counts |
| `Config.Landing.Cue` | on, 1.6 s | the SPACE cue on screen, with sound |
| `Config.AirCombo` | on | `StepWindow` 1.2 s, `Lock` 1.3 s, the points, the landing multipliers, the trick names |
| `Config.Records.OnlyStandardPower` | `true` | only shots from a cannon at 100 % Power go on the boards |
| `Config.Boards` | on | the billboards: `UseRadius` 2.6 m, 10 rows per list, the name floats within 12 m, max 40 boards |
| `Config.Commands` | | rename any command, e.g. `Admin = 'stuntadmin'` |

Each cannon's speeds, angles, fuse and bar speed live in `Config.Kinds`. Leave `deck`, `trunnion`, `muzzle`, `breech`
and `bore` alone: those numbers come from the models.

**Open files:** the script is protected by Cfx asset escrow, but `config.lua` (every setting) and `server/bridge.lua`
(the framework glue: ESX / QBCore / Qbox, the admin check, the money for the fee) stay open and editable.

## Requirements

- A FiveM server (OneSync)
- Optional: ESX Legacy, QBCore or Qbox (for the fee, character names and admins); it runs standalone too
- Optional: ox_target (otherwise the E key is used)
- No SQL

## Help

- **"Admins only", but I am an admin:** type `/cannonadmincheck` in game: it lists every admin rule with yes / no. Or try the [admin check](https://rklgaming.github.io/rklhumancannon/#admincheck) in the guide. The quickest fix: `add_ace group.admin rklstuntcannon.admin allow`.
- **The cannon is missing:** start `rklstuntcannon_models` before `rklstuntcannon`, and do a full server start after adding the models the first time.
- **The rider flies in a skydive pose and there are no tricks:** the flight clips in the models resource did not load. Make sure it is started and up to date, then restart the server.
- **My flight is not on the board:** only honest landings count, and with `OnlyStandardPower = true` only cannons at 100 % Power.
- **Riders crash into a roof:** move or turn the cannon (`/cannonadmin` > Move) or lower its Power. The gizmo draws the arcs.

More answers in the guide's [Help](https://rklgaming.github.io/rklhumancannon/#help).

## Changelog

**1.0.1** (2026-12-05): `config.lua` and `server/bridge.lua` stay open (editable) in the escrowed copy. No change in game.

**1.0.0** (2026-12-04): first release: 3 stunt cannons (Junker, Showtime, Howitzer) and the records billboard, all own
models; the power bar, flights everyone sees, the Air Combo with the Star Spread, Air Guitar and Fastball finishers, the
stunt roll, admin placing with the gizmo, Power per cannon up to 300 %, the records billboards; ESX, QBCore and Qbox with
admins found by themselves.

---

<div align="center"><sub>Stunt Cannon is made by <b>RKL Gaming</b>. This repository holds the guide only.<br>
The guide uses the Montserrat font (SIL Open Font License 1.1, see <code>docs/assets/fonts/FONTS-LICENSE.txt</code>).</sub></div>
