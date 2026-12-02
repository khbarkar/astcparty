# ASTC History Buff

A mobile-first quiz on the First and Second World Wars and the geography they changed. Live at [astc.party](https://astc.party).

Plain static site, no build step: HTML, CSS and vanilla JavaScript, with an animated film-grain canvas layer.

## Structure

```
index.html        app shell
css/styles.css    all styles
js/app.js         quiz engine (rounds of 10, shuffled answers, ranks, seen-question tracking)
js/grain.js       film-grain canvas overlay
data/*.js         questions, one file per category
img/              black-and-white photos (hero, western, eastern, pacific, italy, anzac, homefront, interwar, map, results)
```

## Adding questions

Each data file pushes objects onto `window.QUESTIONS`. The **first** answer is the correct one; answers are shuffled at runtime.

```js
{ id: 'w021', cat: 'western', tag: 'Ypres · 1917', q: 'Question text?', a: ['Correct', 'Wrong', 'Wrong', 'Wrong'], fact: 'Two or three sentences shown after answering.' }
```

IDs must be unique. Categories: `western`, `eastern`, `pacific`, `med`, `commonwealth`, `homefront`, `interwar`, `geo`.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Deploy

Cloudflare Pages, connected to this repo. No build command; output directory is `/`.
