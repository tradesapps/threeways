# threeways

Reference diagrams for 3-way and 4-way switch wiring. Eight layouts, using 14/2 and 14/3 only. The layouts with power and the light both at switch 1 have a pre-2011 vs current NEC era toggle. Grounds are hidden by default.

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
| 2 | `two-lightMid` |
| 3 | `two-lightEnd` |
| 4 | `four-sw1` |
| 5 | `four-lightMid` |
| 6 | `four-lightEnd` |
| 7 | `two-sw1Light-old`, `two-sw1Light-now` |
| 8 | `four-sw1Light-old`, `four-sw1Light-now` |

`old` is the pre-2011 view and `now` is the current-code view. With no keys, `node src/build.mjs` rebuilds every layout. It writes `scenes/scene-<key>.json`, `dist/v3-<key>.svg`, `dist/v3-<key>-grounds.svg`, and `apps/scenes.js`. GitHub Pages publishes `apps/` on push to `main`.

## Known issues

With grounds hidden, every view has zero crossings. With grounds shown, layouts 1–6 and the pre-2011 views of layouts 7 and 8 also have zero crossings. The layout 7 current-code view has 4 crossings, and the layout 8 current-code view has 4 crossings.

## Live page

https://cursor.com/canvas/store-dd112fd6-df29-4ab2-bcaf-f96f14654c7d/0ae0d8e9-5827-4673-85bb-bd0c63f091b9

This is a wiring reference. It is not an electrical code ruling.
