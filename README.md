# Pyxelplot website (`pyxelplot-webs`)

The introduction site for [Pyxelplot](https://github.com/Pyxelplot/pyxelplot.github.io), served at https://pyxelplot.github.io/home/. It also provides sign up, sign in and feedback.

Plain HTML, CSS and JavaScript, with no framework and no build step.

## Pages

Pages are switched by the URL hash, without reloading.

| Hash | Content |
|---|---|
| `#overview` | Hero, interactive sample plans, steps and questions |
| `#how` | How generation works, room-size slider, wall thickness |
| `#help` | Four-step user guide and troubleshooting |
| `#about` | The team: Mudit Gupta and Bhavya Diwakar |
| `#feedback` | Form that e-mails the team |

Old links (`#idea`, `#rooms`, `#manual`, `#info`) are redirected to the new pages.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page shell and sign-in dialog |
| `app.js` | Hash router, page content, theme, accounts, feedback |
| `fx.js` | Drafting-guide cursor, scroll bar and animations |
| `plans.js` | Pre-drawn SVGs of the four sample plans |
| `style.css` | Light and dark styling |

## How it works

**Routing.** `route()` reads `location.hash` and renders the matching entry of `PAGES` into `<main>`.

**Cursor readout.** The mouse position is converted to plot metres with the inverse of the SVG's screen transform (`getScreenCTM().inverse()`). The guide lines ease towards the pointer, covering 16% of the remaining distance each frame: `x += 0.16 (target - x)`. Reduced-motion settings turn the easing off.

**Sign in.** Two steps: e-mail and password, then a 6-digit e-mail code. The returned token is kept in `localStorage` as `pp_token`.

**Embedded sign-in.** The planner opens `/home/?embed=1` in an iframe when a signed-out user downloads a PNG. Closing it sends a `pp-close` message to the parent page.

## Run locally

Paths are absolute (`/home/...`, `/map-genre/...`), so opening `index.html` directly will not work. Clone it next to the planner and start the planner's server:

```bash
git clone https://github.com/Pyxelplot/pyxelplot.github.io
git clone https://github.com/Pyxelplot/pyxelplot-webs
python3 pyxelplot.github.io/backend/server.py
```

Open http://127.0.0.1:8002/home/. On `localhost` the site uses the local API; otherwise it uses `https://pyxelplot-backend.onrender.com`.

## Deployment

The public `/home/` copy is assembled by the workflow in **`pyxelplot.github.io`**. After pushing here, run that workflow to publish the change.

This repo also has its own Pages workflow, which deploys the folder on its own. Because of the absolute paths, that copy is unlikely to load its styles and scripts correctly. Consider removing the workflow, and the committed `.DS_Store`.
