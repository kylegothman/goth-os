# Circo dock icon — three concepts

Mockups for the Circo dock icon, in the same format as the icons in `src/components/icons/`
(a React component wrapping an inline SVG on a 160 × 160 viewBox, styled from a CSS file).
Nothing here is imported by the app; the live icon is still the placeholder ring in
`src/components/icons/Circo.tsx`.

| File | Concept | One line |
| --- | --- | --- |
| `CircoOutline.tsx` | A — Outline | The logo's tile and hand-drawn face as white single strokes, the way the Terminal and Calculator icons are drawn. Monochrome. |
| `CircoGlitch.tsx` | B — Glitch | The face alone, large like Pong and Invaders, with the logo's chromatic offset kept as pink and cyan shadows that drift idle. |
| `CircoPlaying.tsx` | C — Playing | The outlined tile and smile, with the eyes replaced by two Circo pads mid-loop: rings, sweeping hands, yellow arcs, pink pivots. |

`preview.png` shows all three at dock size (100 px wide, 72 px on short viewports), at 4×, and in
place at the bottom of the dock on the Goth OS desktop.

All three follow the Circo logo (a hand-drawn face on a square tile) redrawn for the dock; the
paths are drawn fresh, nothing is traced from `src/logoPath.ts` in the circo repo.

## Wiring the chosen one

1. Replace the body of `src/components/icons/Circo.tsx` with the chosen component's JSX
   (keep the `import '../svg.css'`).
2. Move that concept's rules from `circo-icons.css` into the Circo section of
   `src/components/svg.css`, replacing the placeholder `.circo-ring` rules.
3. Delete this folder, or keep it for the record.
