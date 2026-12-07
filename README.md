# threeways

Reference diagrams for 3-way and 4-way switch wiring. Eight power-and-switch layouts, using 14/2 and 14/3 only. The cable choice (current code or pre-2011 NEC) is enabled where the two diagrams differ. Grounds are hidden by default.

`robots.txt` is not in this project. A crawler only reads `robots.txt` from the host root (`https://tradesapps.github.io/robots.txt`), and a project site under `/threeways/` cannot publish that file. `apps/sitemap.xml` lists the page. An IndexNow key file is `apps/<key>.txt`.

https://tradesapps.github.io/threeways/

## Regenerate

From the repository root:

```bash
node src/build.mjs <layout-key>...
node src/chk.mjs
```

Layout keys:

| Layout | Key |
| --- | --- |
| 1 | `two-sw1` |
| 2 | `two-lightMid-old`, `two-lightMid-now-one`, `two-lightMid-now-all` |
| 3 | `two-lightEnd-old`, `two-lightEnd-now-one`, `two-lightEnd-now-all` |
| 4 | `four-sw1` |
| 5 | `four-lightMid-old`, `four-lightMid-now-one`, `four-lightMid-now-all` |
| 6 | `four-lightEnd-old`, `four-lightEnd-now-one`, `four-lightEnd-now-all` |
| 7 | `two-sw1Light-old`, `two-sw1Light-now` |
| 8 | `four-sw1Light-old`, `four-sw1Light-now` |

`old` is the pre-2011 view and `now` is the current-code view. With no keys, `node src/build.mjs` rebuilds every layout. It writes `scenes/scene-<key>.json`, `dist/v3-<key>.svg`, `dist/v3-<key>-grounds.svg`, and `apps/scenes.js`. GitHub Pages publishes `apps/` on push to `main`.

## Known issues

`node src/chk.mjs` prints a crossing count for every `scenes/scene-*.json`, with grounds shown and with grounds hidden. With grounds hidden, every view is zero except `four-sw1Light-now` (1). With grounds shown, the non-zero views are `two-lightMid-now-one` (2), `two-lightMid-now-all` (5), `two-lightEnd-now-one` (4), `two-lightEnd-now-all` (8), `four-lightMid-now-one` (2), `four-lightMid-now-all` (15), `four-lightEnd-now-one` (4), `four-lightEnd-now-all` (8), `two-sw1Light-now` (4), and `four-sw1Light-now` (6). Current code on the power-at-the-light layouts adds a 14/2 for the neutral (one box, or every box including the 4-way). Layouts 7 and 8 use `two-sw1Light-now` and `four-sw1Light-now` when current code is selected.

## Live page

https://cursor.com/canvas/store-dd112fd6-df29-4ab2-bcaf-f96f14654c7d/0ae0d8e9-5827-4673-85bb-bd0c63f091b9

This is a wiring reference. It is not an electrical code ruling.
