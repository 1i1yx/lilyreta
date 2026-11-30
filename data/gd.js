/*
  geometry dash tracker data.
  easiest way to edit: open gd-editor.html in your browser (straight from your computer),
  fill things in, press "download gd.js", and replace this file with it.
  or just edit this by hand.

  id: the level id. thumbnails come from it automatically (levelthumbs.prevter.me).
  gddl / enjoyment: the level's gd demon ladder rating and enjoyment (gdladder.com).
    completions are ranked by gddl rating automatically, highest first:
    #1 is shown as your hardest, #1-5 as your top 5.
  showcase: youtube video id of a showcase (the part after watch?v=). gddl lists one per level.
  recent: name of your most recent hard completion.
  grinding: the level you're grinding right now (or null).
  progress: other levels you have progress on.
  goals: levels you want to beat.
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
    { "name": "Future Funk II", "creator": "JonathanGD", "id": 59626284, "difficulty": "insane demon", "gddl": 17.85, "enjoyment": 7.27, "attempts": "~7.1k", "showcase": "r1I6cEwi4Us" },
    { "name": "FFFFFF", "creator": "Vlacc", "id": 68983167, "difficulty": "insane demon", "gddl": 16.11, "enjoyment": 8.44, "attempts": "~5k", "showcase": "fs5m-HJbWBM" },
    { "name": "Sleepless", "creator": "ChaSe", "id": 61067595, "difficulty": "insane demon", "gddl": 15.92, "enjoyment": 7.76, "attempts": "~2k", "showcase": "SLVyuBRrLAs" },
    { "name": "Windy Landscape", "creator": "WOOGI1411", "id": 4957691, "difficulty": "insane demon", "gddl": 15.78, "enjoyment": 7.31, "attempts": "~4.5k", "showcase": "hTX0Ch5bgMw" },
    { "name": "Future Funk", "creator": "JonathanGD", "id": 44062068, "difficulty": "hard demon", "gddl": 12.95, "enjoyment": 7.60, "showcase": "2CZM4Oi_hdA" }
  ],
  "grinding": { "name": "Robi", "creator": "robianny", "id": 88172786, "difficulty": "extreme demon", "gddl": 21.14, "enjoyment": 6.57, "runs": ["66-100", "62-94"], "showcase": "dpbkvzPepyc" },
  "progress": [
    { "name": "Thanatophobia", "creator": "ARtu", "id": 62809982, "difficulty": "insane demon", "gddl": 19.85, "enjoyment": 7.24, "runs": ["39-100"], "showcase": "-PClYRMzE6c" },
    { "name": "niwa", "creator": "Teno", "id": 87425029, "difficulty": "extreme demon", "gddl": 20.81, "enjoyment": 7.54, "runs": ["79-100"], "showcase": "Ze3c5kRvBLU" }
  ],
  "goals": [
    { "name": "Wasureta", "creator": "HelpegasuS", "id": 64658786, "difficulty": "extreme demon", "gddl": 30.50, "enjoyment": 7.32, "showcase": "ipZl9Kvckc4" },
    { "name": "Wild Roses", "creator": "cherryteam", "id": 145494348, "showcase": "scgRvNP_OBM", "note": "not rated yet" },
    { "name": "RUST", "creator": "neigefeu", "id": 71912451, "difficulty": "extreme demon", "gddl": 32.98, "enjoyment": 7.29, "showcase": "q25Y6Ix6VWw" },
    { "name": "Sunset Sandstorm", "creator": "crohn44", "id": 55547703, "difficulty": "extreme demon", "gddl": 29.75, "enjoyment": 7.47, "showcase": "5ary4apA0WA" },
    { "name": "Tenth Circle", "creator": "DeniPol", "id": 62592746, "difficulty": "extreme demon", "gddl": 24.86, "enjoyment": 6.30, "showcase": "bQAO5z4sYRw" },
    { "name": "Mizureta", "creator": "dutchiee", "id": 95764848, "difficulty": "extreme demon", "gddl": 20.79, "enjoyment": 8.03, "showcase": "rzYdxyNCNZA" },
    { "name": "Zodiac", "creator": "BIANOX", "id": 52374843, "difficulty": "extreme demon", "gddl": 33.98, "enjoyment": 5.83, "showcase": "HCQK_y8JutU" },
    { "name": "Black Blizzard", "creator": "KrmaL", "id": 34057654, "difficulty": "extreme demon", "gddl": 27.17, "enjoyment": 7.20, "showcase": "lsT5TjQ1Ubc" },
    { "name": "Congregation", "creator": "Presta", "id": 68668045, "difficulty": "extreme demon", "gddl": 31.56, "enjoyment": 6.17, "showcase": "k3ebBTBeUTg" }
  ]
};
