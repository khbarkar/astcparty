# ASTC History Buff

A mobile-first quiz on the First and Second World Wars and the geography they changed. Live at **[astc.party](https://astc.party)**.

Questions cover every front, not just Western Europe: Russia and the Eastern Front, Italy and the Mediterranean, North and East Africa, China, Japan, Indochina, Burma, Australia, New Zealand, Canada, India and more. The difficulty is aimed at well-read adults: challenging, but not university-research trivia.

## Features

- **650 questions** across 17 categories, each with a short "From the archive" fact after you answer
- Rounds of 10, picked from one front or mixed across all of them
- Answers shuffled every time; questions you have already seen are skipped until a front is used up
- Military rank and per-front score at the end of each round
- Black-and-white archive-style photos and an animated film-grain layer drawn on a canvas
- Works on any phone, plus keyboard controls (A–D or 1–4)
- No build step, no framework, no tracking: plain HTML, CSS and JavaScript

## Fronts

| Category | ID | Questions |
|---|---|---|
| Western Front (WW1 and WW2) | `western` | 35 |
| Eastern Front | `eastern` | 35 |
| Pacific & Asia | `pacific` | 35 |
| Italy, the Alps and the Mediterranean | `med` | 35 |
| Australia, NZ & the Commonwealth | `commonwealth` | 30 |
| Home fronts, codebreakers and resistance | `homefront` | 30 |
| War at sea | `sea` | 45 |
| War in the air | `air` | 45 |
| Leaders and commanders | `leaders` | 20 |
| Treaties, crises and aftermath (1919–1954) | `interwar` | 30 |
| Geography: then and now | `geo` | 40 |
| World geography | `world` | 20 |
| Europe | `europe` | 50 |
| Africa | `africa` | 50 |
| Asia | `asia` | 50 |
| The Americas | `americas` | 50 |
| Oceania | `oceania` | 50 |

## Project structure

```
index.html          app shell, loads the data files and scripts
css/styles.css      all styles (mobile-first)
js/app.js           quiz engine
js/grain.js         film-grain canvas overlay
data/<front>.js     questions, one or more files per front (e.g. western.js, western2.js)
img/                photos: hero, western, eastern, pacific, italy, anzac, homefront, interwar, map, results
favicon.svg         orange square favicon (plus PNG versions for older browsers and iOS)
```

## Adding questions

Each data file pushes objects onto `window.QUESTIONS`. The **first** answer is always the correct one; the app shuffles them.

```js
{ id: 'w036', cat: 'western', tag: 'Ypres · 1917', q: 'Question text?', a: ['Correct', 'Wrong', 'Wrong', 'Wrong'], fact: 'One to three sentences shown after answering.' }
```

Rules:
- `id` must be unique across all files.
- Exactly 4 different answers, with plausible wrong options.
- A new data file must also get a `<script>` tag in `index.html`.

Check all data files before committing:

```sh
node -e 'global.window={};const fs=require("fs");for(const f of fs.readdirSync("data").filter(f=>f.endsWith(".js")))eval(fs.readFileSync("data/"+f,"utf8"));const Q=window.QUESTIONS,ids=new Set(),bad=[];for(const q of Q){if(ids.has(q.id))bad.push("dup id "+q.id);ids.add(q.id);if(q.a.length!==4||new Set(q.a).size!==4)bad.push("answers "+q.id)}console.log(Q.length,bad.length?bad:"ok")'
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then visit http://localhost:8000. Deep links: `/#fronts` opens the front list, `/#quick` starts a mixed round.

## Deploy

Hosted on Cloudflare Workers (static assets), connected to this repository. Settings live in `wrangler.jsonc`; files listed in `.assetsignore` are not published.

- Deploy command: `npx wrangler deploy`

Every push to `main` deploys automatically. The custom domain `astc.party` is set under the Worker's **Settings → Domains & Routes**.

## Photos

The photos in `img/` are AI-generated images in the style of period archive photographs. They do not show real people or events.

## License

[Apache License 2.0](LICENSE)
