# Color Theory for Interiors

Source basis: Itten, *The Art of Color*; Adams, *Color Design Workbook*; paint-industry LRV standards.

## Why this matters

Color is the most visible lever in interior design. It affects perceived room size, mood, sleep quality, and even appetite. A coherent color plan keeps the room from feeling accidental.

## Core Concepts

### Hue, Saturation, Value

- **Hue** — the color name (red, blue, yellow, green, etc.)
- **Saturation** — intensity; how far from gray
- **Value** — lightness or darkness on a black-to-white scale

### Light Reflectance Value (LRV)

LRV is the percentage of visible light a surface reflects. White paint is ~85-95 LRV. Black is ~0-5 LRV.

Rule of thumb:
- **Low-light rooms** — use dominant colors with LRV 65-95. Bounce what little daylight exists.
- **Bright rooms** — dominant LRV 50-85 is safe.
- **Bedrooms** — 60-85 dominant for restful contrast.
- **Home offices** — slightly cooler dominant (60-80 LRV) supports alertness.

LRV matters more than hex code when matching paint to a room.

### Warm vs Cool

- **Warm** — hues 0-70 and 280-360 on the color wheel (reds, oranges, yellows; some magentas)
- **Cool** — hues 70-200 (greens, blues)
- **Neutral** — low saturation

Warm tones advance; cool tones recede. A small room feels larger with cool tones; a cold north-facing room feels warmer with warm tones.

## Color Schemes

| Scheme | How it works | Best for |
|---|---|---|
| Monochromatic | One hue, varied value | Minimalist, calm rooms (Scandi, Japandi) |
| Analogous | Three hues within 60° of the wheel | Layered but cohesive (Coastal, Bohemian) |
| Complementary | Two hues 180° apart | Bold accents (MCM mustard + teal) |
| Split-Complementary | A hue + the two adjacent to its complement | Sophisticated contrast (Art Deco) |
| Triadic | Three hues 120° apart | High energy (Maximalist) |

## The 60-30-10 Rule

A common, durable rule:

- **60% dominant** — usually walls + ceiling + large floor area
- **30% secondary** — usually upholstery, drapery, large case goods
- **10% accent** — pillows, art, lamps, small objects

This rule prevents a palette from feeling like a patchwork. It is encoded in `config/defaults.json -> colorPalette.ratios`.

## Room Function Defaults

| Function | Direction |
|---|---|
| Sleep | Low-contrast, low-saturation, warm 60% dominant, cool or neutral accent. |
| Cook | Warm dominant (supports appetite), one cool accent for crispness. |
| Dine | Warm-dominant (flatters food and skin), low-saturation accent. |
| Work | Cooler dominant (alertness), one warm accent for focus. |
| Relax | Low-contrast, warm-dominant, soft accent. |
| Entertain | Tolerates richness and contrast; deeper accent for drama. |
| Study | Neutral-dominant, one focused accent for visual rest. |
| Play | Tolerates saturated accents but limit to 1-2 to avoid overstimulation. |
| Bath | Clean dominant (high LRV), one durable accent (often blue-green). |

## How this skill uses these

- `color-palette-advisor` (handler: `scripts/build-palette.js`) builds the palette using the rules above. The style id maps to a default scheme type and dominant; the light condition shifts the dominant's LRV; the room function contributes the rationale.
- The `complementaryHex`, `analogousHex`, and `triadicHex` helpers in `scripts/lib/color.js` implement the scheme operations.
- `estimateLrv` (also in `scripts/lib/color.js`) gives a defensible LRV estimate so the advisor can validate the dominant is in the right band for the room.

## Common Pitfalls

- **Picking the accent first.** Always start with the dominant; the accent is the last 10%.
- **Ignoring LRV.** Two "light blue" paints can be 30 LRV apart. Check LRV, not just hex.
- **Mixing undertones.** Warm whites + cool whites in the same room read dirty. Pick a single undertone direction.
- **Skipping the 10%.** Without an accent, even a sophisticated palette reads flat.

## Standing Rule

Every palette output names the dominant, secondary, and accent with their LRV, the scheme type, and the rationale. If the LRV of the dominant is below 50 in a low-light room, the rationale must call out the trade-off explicitly.
