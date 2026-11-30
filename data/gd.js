/*
  geometry dash tracker data.
  easiest way to edit: open gd-editor.html in your browser (straight from your computer),
  fill things in, press "download gd.js", and replace this file with it.
  or just edit this by hand.

  gddl: the level's gd demon ladder rating (gdladder.com), enjoyment: its gddl enjoyment.
    completions are ranked by gddl rating automatically, highest first:
    #1 is shown as your hardest, #1-5 as your top 5.
  recent: name of your most recent hard completion.
  grinding: the level you're grinding right now (or null).
  progress: other levels you have progress on.
  runs: your best runs, written like "0-41" or "34-100". best: best % from 0 (optional).

  difficulty is one of:
    auto, easy, normal, hard, harder, insane,
    easy demon, medium demon, hard demon, insane demon, extreme demon
*/
window.GD = {
  "username": "flvtter",
  "updated": "2026-11-30",
  "gddlAsOf": "2026-11-30",
  "stats": {
    "stars": "",
    "moons": "",
    "demons": "",
    "userCoins": "",
    "secretCoins": ""
  },
  "recent": "Sleepless",
  "completions": [
    { "name": "Future Funk II", "creator": "JonathanGD", "id": 59626284, "difficulty": "insane demon", "gddl": 17.85, "enjoyment": 7.27, "attempts": "~7.1k" },
    { "name": "FFFFFF", "creator": "Vlacc", "id": 68983167, "difficulty": "insane demon", "gddl": 16.11, "enjoyment": 8.44, "attempts": "~5k" },
    { "name": "Sleepless", "creator": "ChaSe", "id": 61067595, "difficulty": "insane demon", "gddl": 15.92, "enjoyment": 7.76, "attempts": "~2k" },
    { "name": "Windy Landscape", "creator": "WOOGI1411", "id": 4957691, "difficulty": "insane demon", "gddl": 15.78, "enjoyment": 7.31, "attempts": "~4.5k" },
    { "name": "Future Funk", "creator": "JonathanGD", "id": 44062068, "difficulty": "hard demon", "gddl": 12.95, "enjoyment": 7.60 }
  ],
  "grinding": { "name": "Robi", "creator": "robianny", "id": 88172786, "difficulty": "extreme demon", "gddl": 21.14, "enjoyment": 6.57, "runs": ["66-100", "62-94"] },
  "progress": [
    { "name": "Thanatophobia", "creator": "ARtu", "id": 62809982, "difficulty": "insane demon", "gddl": 19.85, "enjoyment": 7.24, "runs": ["39-100"] },
    { "name": "niwa", "creator": "Teno", "id": 87425029, "difficulty": "extreme demon", "gddl": 20.81, "enjoyment": 7.54, "runs": ["79-100"] }
  ]
};
