/* made by tools/gen_data.py from the script's config.lua - do not edit by hand */
window.SC = {
 "version": "1.0.1",
 "resource": "rklstuntcannon",
 "models": "rklstuntcannon_models",
 "kinds": [
  {
   "key": "junker",
   "label": "Junkyard Pipe Cannon",
   "short": "Junker",
   "badge": "JUNK",
   "colour": "#e8731e",
   "text": "A steel culvert pipe on pallets, wired to a car battery. Quick to aim, gentle on the landing.",
   "deck": 0.3,
   "trunnion": 1.55,
   "muzzle": 2.25,
   "breech": 1.75,
   "bore": 0.84,
   "ahead": 0.6,
   "useRadius": 4.2,
   "yaw": 50,
   "pitchMin": 10,
   "pitchMax": 60,
   "pitchRest": 28,
   "aimSpeed": 30,
   "speedMin": 17.0,
   "speedMax": 31.0,
   "barSpeed": 0.9,
   "fuse": 1.0
  },
  {
   "key": "showtime",
   "label": "Showtime Stunt Cannon",
   "short": "Showtime",
   "badge": "SHOW",
   "colour": "#d8262c",
   "text": "The big-top stunt cannon: chrome rings, painted stars, and fireworks with confetti when you leave the barrel.",
   "deck": 0.66,
   "trunnion": 2.0,
   "muzzle": 2.75,
   "breech": 2.3,
   "bore": 0.9,
   "ahead": 0.7,
   "useRadius": 4.5,
   "yaw": 65,
   "pitchMin": 15,
   "pitchMax": 65,
   "pitchRest": 30,
   "aimSpeed": 26,
   "speedMin": 23.0,
   "speedMax": 42.0,
   "barSpeed": 1.15,
   "fuse": 1.2
  },
  {
   "key": "howitzer",
   "label": "Surplus Howitzer",
   "short": "Howitzer",
   "badge": "ARMY",
   "colour": "#5f6b34",
   "text": "An army-surplus field gun on a sandbag platform. Slow to turn - and it throws you the farthest.",
   "deck": 0.92,
   "trunnion": 2.2,
   "muzzle": 3.8,
   "breech": 2.55,
   "bore": 1.1,
   "ahead": 0.7,
   "useRadius": 5.4,
   "yaw": 90,
   "pitchMin": 20,
   "pitchMax": 70,
   "pitchRest": 35,
   "aimSpeed": 18,
   "speedMin": 29.0,
   "speedMax": 52.0,
   "barSpeed": 1.4,
   "fuse": 1.6
  }
 ],
 "config": {
  "Framework": "auto",
  "Admin": {
   "Groups": {
    "admin": true,
    "owner": true,
    "superadmin": true,
    "god": true
   },
   "QBCore": {
    "admin": true,
    "god": true
   },
   "SharedAces": [
    "rklpropplacer.admin",
    "rklpolaroid.admin",
    "rklspawnmonster.admin",
    "rkltattoo.admin"
   ],
   "AllCommands": true,
   "Ace": "rklstuntcannon.admin"
  },
  "Commands": {
   "Admin": "cannonadmin",
   "Place": "cannonplace",
   "Board": "cannonboard",
   "Check": "cannonadmincheck",
   "Remove": "cannonremove",
   "List": "cannonlist"
  },
  "Boards": {
   "Model": "rklsc_board",
   "Name3D": 12.0,
   "Enabled": true,
   "Label": "Cannon Records",
   "UseRadius": 2.6,
   "Show": 10,
   "Max": 40
  },
  "Interact": {
   "Mode": "both",
   "Key": 38
  },
  "StreamDistance": 160.0,
  "Fee": {
   "Label": "$",
   "Amount": 0,
   "Account": "money"
  },
  "Cooldown": {
   "Cannon": 4000,
   "Player": 0
  },
  "KeyNames": {
   "Roll": "SPACE",
   "Fast": "SHIFT",
   "Combo": "ARROWS",
   "Up": "W",
   "Right": "D",
   "Down": "S",
   "Left": "A",
   "Power": "SPACE",
   "Leave": "F",
   "Camera": "C",
   "Cancel": "BACKSPACE"
  },
  "Power": {
   "PerfectBonus": 1.05,
   "Perfect": 0.93,
   "AutoStop": 6.0,
   "AdminMax": 3.0,
   "MinPower": 0.08,
   "AdminMin": 0.3
  },
  "AimPreview": true,
  "Gravity": 9.81,
  "MaxFlight": 15.0,
  "AirSteer": 2.5,
  "FlightPoses": {
   "BraceTime": 0.5,
   "FallPitch": -32.0,
   "Clips": {
    "flip_f": "flipf",
    "ball": "ball",
    "star": "star",
    "pitch": "pitch",
    "screw_l": "screwl",
    "guitar": "guitar",
    "fly": "fly",
    "screw_r": "screwr",
    "flip_b": "flipb",
    "fall": "fall",
    "brace": "brace"
   },
   "Blend": 6.0,
   "Enabled": true,
   "BallMax": 1.6,
   "Dict": "rklsc_flight",
   "BallMin": 0.5,
   "OpenSpeed": 6.0
  },
  "AirCombo": {
   "BlendIn": 8.0,
   "Names": {
    "flip_f": "Front Flip",
    "screw_l": "Corkscrew",
    "screw_r": "Corkscrew",
    "guitar": "Air Guitar",
    "star": "Star Spread",
    "flip_b": "Back Flip",
    "pitch": "Fastball"
   },
   "Retry": 0.8,
   "Lock": 1.3,
   "Moves": {
    "up": "flip_f",
    "right": "screw_r",
    "down": "flip_b",
    "left": "screw_l"
   },
   "Seconds": {
    "flip_f": 0.6,
    "screw_l": 0.6,
    "screw_r": 0.6,
    "guitar": 0.8,
    "star": 0.8,
    "flip_b": 0.6,
    "pitch": 0.8
   },
   "Land": {
    "ground": 0.5,
    "wall": 0.5,
    "water": 1.0,
    "stunt": 2.0
   },
   "Finishers": [
    "star",
    "guitar",
    "pitch"
   ],
   "Enabled": true,
   "RowSize": 4,
   "Points": [
    150,
    250,
    400,
    600
   ],
   "RowBonus": 500,
   "StepWindow": 1.2
  },
  "Landing": {
   "RollWindow": 0.8,
   "RagdollMs": 2400,
   "InvincibleMs": 3000,
   "Safe": true,
   "DamagePerMs": 6,
   "RollLockout": 1.0,
   "Cue": {
    "Sound": true,
    "Lead": 1.6,
    "Enabled": true
   },
   "HurtSpeed": 18.0
  },
  "Carrier": {
   "Cull": 600.0,
   "Wait": 1500,
   "Models": [
    "bmx",
    "veto"
   ],
   "Enabled": true
  },
  "Records": {
   "OnlyStandardPower": true,
   "Keep": 10,
   "Enabled": true
  },
  "GizmoMaxDist": 80.0
 }
};
