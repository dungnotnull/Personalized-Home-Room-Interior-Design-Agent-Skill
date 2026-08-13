# Layered Lighting Design

Source basis: Gordon, *Interior Lighting for Designers*; IES Lighting Handbook.

## Why this matters

A single ceiling fixture is the most common lighting mistake in residential interiors. It flattens the room, casts shadows on faces, and gives the space no character. The fix is layered lighting.

## The Three Layers

| Layer | Purpose | Typical Kelvin | Lumens target |
|---|---|---|---|
| Ambient | Base illumination so you can navigate the room | 2700-3000 K | 200 lm/m² |
| Task | Focused light on a work surface or activity | 3000-4000 K | 400 lm/m² |
| Accent | Highlight focal points (art, plants, texture) | 2700-3000 K | 150 lm/m² |

These defaults are encoded in `config/defaults.json -> lighting`.

## Color Temperature (Kelvin)

| Kelvin | Quality | Use |
|---|---|---|
| 2200-2400 | Candle warm | Bedroom night, dining mood |
| 2700 | Standard warm | Living areas, hallways |
| 3000 | Neutral warm | Kitchens, baths |
| 3500-4000 | Cool | Task lighting, work zones |
| 5000+ | Daylight | Garage, plant grow lights |

For residential interiors, stay in 2700-3000 K for ambient. Use 3000-4000 K only for dedicated task zones (kitchen counter, desk).

## Color Rendering Index (CRI)

CRI measures how faithfully a light source renders color compared to natural daylight.

- **CRI 90+** — recommended for interiors (skin tones and food look right)
- **CRI 80+** — acceptable for garages and utility rooms
- **CRI < 80** — avoid for living areas; colors will look washed

The default CRI floor in this skill is 90 (`config/defaults.json -> lighting.criMinimum`).

## Lumen Targets (per square meter)

These are starting points, not absolutes. Use them to size the ambient + task + accent layers, then dim.

| Room | Ambient | Task | Accent |
|---|---|---|---|
| Sleep | 100-200 lm/m² | 300 lm/m² (bedside) | 50-100 lm/m² |
| Cook | 200-300 lm/m² | 500 lm/m² (counter) | 100-200 lm/m² |
| Dine | 150-250 lm/m² | 400 lm/m² (table) | 100-150 lm/m² |
| Work | 200-300 lm/m² | 500 lm/m² (desk) | 100 lm/m² |
| Relax | 150 lm/m² | 300 lm/m² (reading) | 150 lm/m² |
| Bath | 250 lm/m² | 500 lm/m² (vanity) | 100 lm/m² |

## Circadian Considerations

For sleep hygiene:

- One hour before sleep, transition all lighting to <= 2700 K.
- Avoid blue light (4000 K+) in the bedroom after sundown.
- Use warm-dim bulbs in lamps, not just dimmer switches on cool fixtures.

For home offices:

- Use 3500-4000 K task lighting during the day for alertness.
- Dim and warm it after sunset.

## Fixture Types by Layer and Function

The full matrix lives in `scripts/propose-floor-plan.js::pickFixture`. The shape is:

```
matrix[layer][roomFunction] -> fixture name
```

For example: `ambient + sleep` -> `Soft-dome pendant on dimmer`.

## Renter-Friendly Lighting

When `renterConstraint` is true:

- Use plug-in pendants with a swag hook.
- Use floor and table lamps for ambient + accent.
- Use battery-operated under-cabinet LED strips for task.
- No ceiling or wall wiring changes.

## Layered Lighting Plan Output

`proposeLighting` returns:

```json
{
  "layers": [ { layer, fixture, kelvin, approximateLumens, placement, cri } ],
  "controlStrategy": "All on dimmers; allow each layer to be switched independently.",
  "renterFriendlyNote": "..."
}
```

The hook `hooks/after-plan/validate-clearances.js` does not touch lighting (clearances are spatial), but the lighting plan is appended to the floor-plan output by `proposeFloorPlan.js` when both are requested.

## Common Pitfalls

- **Recessed grid everywhere.** Flattens the room and casts shadows down faces. Mix with pendants and lamps.
- **Single switch, single fixture.** Use dimmers and independent switching per layer.
- **Wrong color temperature.** 4000 K + in living areas reads cold and institutional.
- **Under-lighting task zones.** A kitchen counter at 200 lm/m² will feel dim. Bump to 500 lm/m².
