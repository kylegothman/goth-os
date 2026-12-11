# Circo dock icon — three concepts

Mockups for the Circo dock icon, in the same format as the icons in `src/components/icons/`
(a React component wrapping an inline SVG on a 160 × 160 viewBox, styled from a CSS file).
Nothing here is imported by the app; the live icon is still the placeholder ring in
`src/components/icons/Circo.tsx`.

| File | Concept | One line |
| --- | --- | --- |
| `CircoDial.tsx` | A — Dial | One ring with a sweeping clock hand and a trailing yellow arc: a Circo pad mid-loop. |
| `CircoGrid.tsx` | B — Grid | Six pad rings in two rows, one lit pink with a short hand: a slice of Circo's grid. |
| `CircoTile.tsx` | C — Tile | A fluorescent-yellow tile with a hand-drawn black loop and a pink dot where the pen lifts. |

`preview.png` shows all three at dock size (100 px wide, 72 px on short viewports), at 4×, and in
place at the bottom of the dock on the Goth OS desktop.

Original artwork: nothing is traced from the Circo logo (`src/logoPath.ts` in the circo repo),
and none of them is a smiley face.

## Wiring the chosen one

1. Replace the body of `src/components/icons/Circo.tsx` with the chosen component's JSX
   (keep the `import '../svg.css'`).
2. Move that concept's rules from `circo-icons.css` into the Circo section of
   `src/components/svg.css`, replacing the placeholder `.circo-ring` rules.
3. Delete this folder, or keep it for the record.
