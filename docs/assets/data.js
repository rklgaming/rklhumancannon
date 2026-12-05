/* made by tools/gen_data.py from the script's config.lua - do not edit by hand */
window.SC = {
 "version": "1.0.0",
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
   "QBCore": {
    "admin": true,
    "god": true
   },
   "AllCommands": true,
   "SharedAces": [
    "rklpropplacer.admin",
    "rklpolaroid.admin",
    "rklspawnmonster.admin",
    "rkltattoo.admin"
   ],
   "Groups": {
    "owner": true,
    "god": true,
    "admin": true,
    "superadmin": true
   },
   "Ace": "rklstuntcannon.admin"
  },
  "Commands": {
   "Board": "cannonboard",
   "Check": "cannonadmincheck",
   "List": "cannonlist",
   "Remove": "cannonremove",
   "Admin": "cannonadmin",
   "Place": "cannonplace"
  },
  "Boards": {
   "Model": "rklsc_board",
   "Enabled": true,
   "Max": 40,
   "UseRadius": 2.6,
   "Name3D": 12.0,
   "Show": 10,
   "Label": "Cannon Records"
  },
  "Interact": {
   "Mode": "both",
   "Key": 38
  },
  "StreamDistance": 160.0,
  "Fee": {
   "Amount": 0,
   "Account": "money",
   "Label": "$"
  },
  "Cooldown": {
   "Cannon": 4000,
   "Player": 0
  },
  "KeyNames": {
   "Fast": "SHIFT",
   "Down": "S",
   "Left": "A",
   "Power": "SPACE",
   "Right": "D",
   "Up": "W",
   "Roll": "SPACE",
   "Camera": "C",
   "Leave": "F",
   "Cancel": "BACKSPACE",
   "Combo": "ARROWS"
  },
  "Power": {
   "AdminMax": 3.0,
   "Perfect": 0.93,
   "AutoStop": 6.0,
   "PerfectBonus": 1.05,
   "MinPower": 0.08,
   "AdminMin": 0.3
  },
  "AimPreview": true,
  "Gravity": 9.81,
  "MaxFlight": 15.0,
  "AirSteer": 2.5,
  "FlightPoses": {
   "Enabled": true,
   "Dict": "rklsc_flight",
   "BallMax": 1.6,
   "Blend": 6.0,
   "BallMin": 0.5,
   "BraceTime": 0.5,
   "FallPitch": -32.0,
   "Clips": {
    "flip_f": "flipf",
    "pitch": "pitch",
    "ball": "ball",
    "guitar": "guitar",
    "flip_b": "flipb",
    "star": "star",
    "fall": "fall",
    "fly": "fly",
    "screw_r": "screwr",
    "brace": "brace",
    "screw_l": "screwl"
   },
   "OpenSpeed": 6.0
  },
  "AirCombo": {
   "Enabled": true,
   "Retry": 0.8,
   "Seconds": {
    "flip_f": 0.6,
    "flip_b": 0.6,
    "star": 0.8,
    "screw_l": 0.6,
    "pitch": 0.8,
    "guitar": 0.8,
    "screw_r": 0.6
   },
   "Finishers": [
    "star",
    "guitar",
    "pitch"
   ],
   "Land": {
    "stunt": 2.0,
    "ground": 0.5,
    "wall": 0.5,
    "water": 1.0
   },
   "RowBonus": 500,
   "Moves": {
    "right": "screw_r",
    "left": "screw_l",
    "up": "flip_f",
    "down": "flip_b"
   },
   "Points": [
    150,
    250,
    400,
    600
   ],
   "RowSize": 4,
   "StepWindow": 1.2,
   "Lock": 1.3,
   "Names": {
    "flip_f": "Front Flip",
    "flip_b": "Back Flip",
    "star": "Star Spread",
    "screw_l": "Corkscrew",
    "pitch": "Fastball",
    "guitar": "Air Guitar",
    "screw_r": "Corkscrew"
   },
   "BlendIn": 8.0
  },
  "Landing": {
   "RollWindow": 0.8,
   "RollLockout": 1.0,
   "RagdollMs": 2400,
   "Safe": true,
   "Cue": {
    "Lead": 1.6,
    "Enabled": true,
    "Sound": true
   },
   "InvincibleMs": 3000,
   "HurtSpeed": 18.0,
   "DamagePerMs": 6
  },
  "Carrier": {
   "Cull": 600.0,
   "Models": [
    "bmx",
    "veto"
   ],
   "Enabled": true,
   "Wait": 1500
  },
  "Records": {
   "OnlyStandardPower": true,
   "Enabled": true,
   "Keep": 10
  },
  "GizmoMaxDist": 80.0
 }
};
