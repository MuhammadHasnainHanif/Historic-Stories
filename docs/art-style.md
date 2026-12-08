# Art style guide (AI-generated panels)

Every story panel has an `art.prompt` in its YAML file (`src/content/stories/en/<id>.yaml`).
Combine it with the **shared style** below so every panel of every story looks like one series.

## Non-negotiable content rules

1. **Never depict a prophet**: no face, body, hands, silhouette, shadow or figure “from behind”.
   Show his presence through light, the scene, objects (staff, ark, tablets) and narration.
2. Do not depict the prophets’ mothers, wives or the Companions either.
3. Other people (Pharaoh, soldiers, magicians, crowds) may appear **small, faceless and stylised**.
4. No images of angels, and nothing that represents Allah. Divine speech or help is shown only as light.
5. No text, letters or calligraphy inside the generated image (the site adds all text).
6. Reject any output that breaks a rule above, even if the rest is perfect.

## Shared style (paste after each panel prompt)

```
cinematic flat illustration, graphic-novel style, painterly gradients, limited palette of deep
night blues, desert ochre and warm gold (#e8b64c) highlights, soft volumetric light, subtle film
grain, strong silhouettes, epic sense of scale, calm and reverent mood, no text, no letters,
no visible faces, people only as tiny faceless silhouettes
```

Negative prompt (if the tool supports one):
`face, portrait, close-up person, prophet, hands, text, watermark, logo, gore, blood, modern objects`

## Sizes and layers (for the parallax effect)

| Panel `shape` | Aspect | Export size |
|---|---|---|
| `square` (default) | 4:5 | 1600 × 2000 |
| `wide` | 16:9 | 2400 × 1350 |
| `tall` | 9:16 | 1350 × 2400 |
| story `cover` | 16:9 | 2400 × 1350 (keep the subject in the centre third so phones can crop it) |

Each panel can have 1–3 layers, listed back to front:

- `bg.webp` — sky and far distance (opaque)
- `mid.webp` — landscape / main scene (transparent PNG→WebP)
- `fg.webp` — closest details: reeds, crowd, flame, particles (transparent)

A single flat image also works: `layers: [/art/musa/04/full.webp]` — it just won’t have depth.
To get layers from a single generated image, cut the foreground out with a background-removal
tool and save each part separately.

Export as **WebP, quality ~80**. Put files in `public/art/<prophet-id>/<panel-number>/` and update
the `layers` paths in the story YAML. The SVG placeholders can then be deleted.
