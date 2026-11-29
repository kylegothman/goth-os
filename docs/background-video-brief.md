# Generating new desktop backgrounds with a video model

The converter (`convert_to_ascii.py`, outside this repo) turns any clip into an ASCII set, so the
quality of a new background is decided almost entirely by the clip. This is what works, what to ask
a video model for, and how to bring the result in.

## What converts well

- **Landscape 16:9**, 1280×720 or 1920×1080 — the desktop is wide, the old sets were portrait/square.
- **A single luminous subject on a black background.** The ramp maps brightness to glyph density, so
  black becomes space and the subject becomes text. Mid-grey backgrounds become a wall of characters.
- **Slow, smooth motion**, 5–10 s. Each frame is only 160–200 characters wide; fast motion turns into
  flicker. Camera static.
- **Simple, high-contrast shapes**, few fine details: smoke, jellyfish, planets, fish, geometric solids,
  particle fields, liquid. Faces and text read badly.
- **Seamless loop** if the tool offers it (Runway and Luma have "loop"; otherwise ask for a slow
  rotation or oscillation that returns to its start, or trim to a clean cycle).
- Colour: saturated hues on black convert best; the `--lift` flag brightens dim hues afterwards.

## Prompt template

> Dark background, pure black. A single [subject] rendered in [style], glowing [colour palette],
> slowly [motion], centred, no camera movement, high contrast, soft particles, cinematic, 16:9, seamless loop.

Six subjects that would sit well next to the existing sets:

| id (folder name) | subject | prompt |
| --- | --- | --- |
| `nebula` | slow nebula | Pure black background. A slow-drifting nebula of cyan and magenta gas, glowing filaments, fine particles, slowly rotating, no camera movement, high contrast, seamless loop, 16:9 |
| `smoke` | ink in water | Pure black background. Luminous white and amber ink blooming in dark water, slow motion, soft volumetric light, centred, no camera movement, seamless loop, 16:9 |
| `moth` | moth wings | Pure black background. A large moth with glowing amber and teal wing patterns, hovering, wings beating slowly, dust particles, centred, no camera movement, seamless loop, 16:9 |
| `orbit` | rings | Pure black background. Concentric luminous rings of a gas giant seen edge-on, slowly tilting, pale gold and violet, soft glow, no camera movement, seamless loop, 16:9 |
| `koi` | koi fish | Pure black background. Two koi fish, orange and white with glowing scales, circling each other slowly from above, ripples, no camera movement, seamless loop, 16:9 |
| `tesseract` | wireframe | Pure black background. A glowing cyan wireframe tesseract rotating slowly in four dimensions, thin bright edges, faint particles, centred, no camera movement, seamless loop, 16:9 |

## Converting

```bash
# $HOME, not ~: a tilde does not expand inside double quotes
cd "$HOME/Library/Mobile Documents/com~apple~CloudDocs/Documents/Developer/web-dev/ascii_python"
python3 convert_to_ascii.py "$HOME/Downloads/nebula.mp4" --name nebula --columns 180 --fps 24 \
  --out "$HOME/Documents/dev/goth-os/ascii-frames"

# all six at once, if the clips are saved as ~/Downloads/<id>.mp4
for n in nebula smoke moth orbit koi tesseract; do
  python3 convert_to_ascii.py "$HOME/Downloads/$n.mp4" --name "$n" --columns 180 --fps 24 \
    --out "$HOME/Documents/dev/goth-os/ascii-frames"
done
```

- `--columns 180` suits a 16:9 clip (≈ 46 rows); 200+ gives finer detail at a smaller type size.
- `--fps 24` keeps file sizes sane; 30 if the clip is very smooth.
- Then add `{ id: 'nebula', name: 'Nebula', fps: 24 }` to `src/backgrounds.ts`; `npm run dev`/`build`
  bundles it automatically.

## Tools

Any of these produce usable 16:9 clips from the prompts above: Runway Gen-4, Luma Dream Machine,
Kling, Pika, Google Veo (Gemini app / Vertex), OpenAI Sora. Download as MP4 (H.264). A locally run
model (Wan 2.1 / CogVideoX through ComfyUI) also works on Apple Silicon but is slow.
