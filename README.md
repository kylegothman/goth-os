# Goth OS

A retro desktop-themed portfolio site. Apps open in draggable, resizable windows over an animated ASCII background: an about page, a terminal that drives the desktop (open/close apps, change the background) with a guided tour, a web browser, Pong, 3D Space Invaders (a Three.js port of the Java/JOGL original), Quantum Canvas (a quantum circuit composer embedded from its own deployment), a calculator, a music player, and [Circo](https://kylegothman.github.io/circo/) (a clip launcher embedded from its own deployment).

**Live:** https://kylegothman.github.io/goth-os/

![The Goth OS desktop with the Bubbles ASCII background](docs/screenshots/desktop-bubbles.webp)

![The Koi background, one of the colour sets, with the dock](docs/screenshots/desktop-koi.webp)

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS 3
- react-draggable for window movement (resizing is pointer-event based, in `Window.tsx`)
- Deployed to GitHub Pages

## Getting started

```bash
git clone https://github.com/kylegothman/goth-os.git
cd goth-os
npm install
npm run dev
```

The dev server runs at http://localhost:5173/goth-os/ (the site is served under the `/goth-os/` base path to match GitHub Pages).

## Scripts

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the Vite dev server                      |
| `npm run build`     | Type-check and build to `dist/`                |
| `npm run preview`   | Serve the production build locally             |
| `npm run typecheck` | Run the TypeScript compiler without emitting   |
| `npm run deploy`    | Build and publish `dist/` to GitHub Pages      |

## Analytics (optional)

Copy `.env.example` to `.env.local` and set `VITE_GA_MEASUREMENT_ID` to a GA4 measurement ID. Analytics stay off while it is empty. `npm run deploy` builds locally, so the ID in `.env.local` is what ships.

## Backgrounds

Right-click (two-finger click) the desktop to pick an ASCII background. The frames live in `ascii-frames/<id>/` as zero-padded `.txt` files; `npm run ascii` (run automatically before `dev` and `build`) bundles each set into `public/assets/ascii/<id>.txt`, one request per background. The choice is remembered per browser.

Colour sets also carry a `colors.png` sprite sheet (one pixel per character cell) and a `colors.json`; the bundler copies them alongside and the desktop paints each glyph with its cell colour via `background-clip: text`. Sets are produced from video with `convert_to_ascii.py` (kept outside this repo), which writes the frames, the sheet and the metadata in one go. To add a set, drop its folder into `ascii-frames/` and list it in `src/backgrounds.ts`.

## Adding an app

Register it in `src/apps.config.tsx` with an id, title, dock icon, the screen component and an optional `defaultWindowSize`. Screens receive `WindowFocusContext` (true while their window is front-most) and should read the site volume from `VolumeContext` if they make sound — embedded pages get it by message, see `docs/embedded-audio.md`.

## Project layout

```
src/
  apps.config.tsx     # registry of apps shown in the dock
  assets/fonts/       # self-hosted fonts (VT323, Gotham)
  components/
    screens/          # Desktop, Navbar, SideBar
    base/             # Window, SideBarApp, GothApp
    apps/             # one file or folder per app
    icons/            # inline SVG dock icons
    utils/            # Clock, Volume, Status
ascii-frames/         # source frames for the desktop backgrounds (bundled by scripts/bundle-ascii.mjs)
public/
  assets/             # icons, window symbols (and the generated ascii/ bundles)
  files/              # resume PDF
docs/                 # content hand-off and integration notes
```

## Future plans

- Additional apps
- Ongoing UI refinements

## License

The code is licensed under the MIT License — see [LICENSE](LICENSE).

Fonts are licensed separately and are not covered by the MIT license: VT323 is under the SIL Open Font License; the Ubuntu Font Family is under the Ubuntu Font Licence 1.0 (`src/assets/fonts/ubuntu/UFL.txt`); Gotham is a commercial typeface used under its own license.
