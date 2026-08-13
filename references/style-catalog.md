# Style Catalog Reference

This is the readable companion to `config/style-catalog.json`. The catalog is the single source of truth; this document explains how each style is built and how it is adapted for typical household / constraint combinations.

## Catalog Scope

The bundled styles are:

- Scandinavian
- Mid-Century Modern
- Japandi
- Modern Minimalist
- Bohemian
- Industrial
- Coastal
- Farmhouse
- Art Deco
- Maximalist
- Wabi-Sabi
- Transitional

## How a Style is Defined

Each style fingerprint has:

- `colorTone` — warm / neutral / cool distribution
- `materials` — primary materials
- `furnitureLines` — clean-straight / curved-soft / mixed / ornate / industrial-raw
- `decorDensity` — minimal / balanced / layered / maximalist
- `lightingStyle` — warm-dim / warm-layered / neutral-crisp / cool-bright / dramatic
- `keyPieces` — 3-5 pieces that anchor the style
- `avoid` — patterns and pieces that fight the style
- `references` — reference files inlined when this style is selected

## Style-to-Style Adaptation Rules

When the user asks for a hybrid (e.g., "Scandinavian with a touch of Mid-Century"), the style-advisor returns a primary and secondary. The secondary is used only as an accent layer:

- Color: take the secondary's accent color only, at 5% rather than 10%.
- Materials: take one secondary material for a single statement piece (e.g., a walnut credenza in a Scandi room).
- Decor density: keep the primary's density; do not sum.
- Lighting: keep the primary's lighting style; one fixture from the secondary is allowed.

## Per-Style Notes

### Scandinavian
- Anchor: pale oak floor, white walls (LRV 80+), linen sofa.
- Accent: dusty teal or soft black at 10%.
- Renter-friendly: excellent — uses freestanding furniture, plug-in pendants, removable wallpaper.
- Low-light: excellent — high-LRV palette bounces what little daylight exists.
- Sensory-friendly: excellent — low-contrast, low-saturation.

### Mid-Century Modern
- Anchor: walnut case goods, mustard + teal accents, geometric rug.
- Accent: brass or copper hardware at 5%.
- Renter-friendly: good — most pieces are freestanding.
- Low-light: moderate — walnut can darken a small room; add a layer of warm accent lighting.
- Durability: select performance fabrics for households with kids.

### Japandi
- Anchor: low platform furniture, raw linen, stoneware, paper shades.
- Accent: soft black at 5%.
- Renter-friendly: excellent — low furniture, freestanding, no fixed elements.
- Sensory-friendly: excellent — quiet, low-stimulus.

### Modern Minimalist
- Anchor: lacquered MDF or stainless, black + white palette, modular sofa.
- Accent: a single piece of art or sculpture.
- Renter-friendly: moderate — needs precise modular pieces.
- Low-light: moderate — pure white can read cold; warm the dominant slightly.

### Bohemian
- Anchor: rattan, kilim, macrame, layered pillows.
- Accent: brass lanterns.
- Renter-friendly: excellent.
- Durability: select darker patterned kilims to hide stains; performance velvet on seating.
- Warning: easy to over-layer; pick a focal wall to keep maximalism intentional.

### Industrial
- Anchor: blackened steel shelving, reclaimed wood, Edison bulbs.
- Renter-friendly: moderate — Edison pendants often need swag hooks.
- Low-light: poor — dark palette absorbs light. Boost the ambient layer.
- Sensory-friendly: poor — exposed surfaces and hard edges increase sensory load.

### Coastal
- Anchor: slipcovered linen sofa, sea-grass rug, rope-wrapped lamp.
- Accent: dusty teal or navy.
- Renter-friendly: excellent.
- Low-light: excellent — bright, high-LRV palette.

### Farmhouse
- Anchor: apron-front sink, shaker cabinetry, reclaimed pine.
- Accent: schoolhouse pendant.
- Renter-friendly: poor — typically requires cabinetry and sink swap.
- Durability: select performance fabric on seating.

### Art Deco
- Anchor: velvet channel-tufted sofa, marble console, brass tiered chandelier.
- Accent: lacquered black, sunburst mirror.
- Renter-friendly: poor — most pieces are heavy and fixed.
- Sensory-friendly: poor — high contrast and saturated color are stimulating.

### Maximalist
- Anchor: wallpapered accent wall, gallery wall, statement sofa, patterned rug.
- Accent: at least two saturated colors at 10% each.
- Renter-friendly: good with removable wallpaper.
- Warning: maximalism is not chaos — anchor every new piece to a clear focal point.

### Wabi-Sabi
- Anchor: live-edge wood, kintsugi ceramics, raw-plaster walls, iron floor lamp.
- Accent: rust or soft black at 5%.
- Renter-friendly: moderate — raw-plaster finish is hard to undo.
- Sensory-friendly: excellent.

### Transitional
- Anchor: roll-arm sofa, travertine coffee table, brushed-brass arc lamp.
- Accent: lacquered console.
- Renter-friendly: good — mostly freestanding.
- Family-friendly: excellent — durability without sacrificing style.

## Style Selection Logic

`scripts/recommend-design.js::pickStylesForProfile` scores each style against:

- +0.30 if style id is in user's `statedStyleIds`
- -0.20 * |style.colorTone.warm - preferences.warmAffinity|
- +0.05 * style.colorTone.neutral
- +0.12 if renter and style is in the renter-friendly set
- +0.10 if low-light and style is in the low-light-friendly set
- +0.10 if sensory-friendly profile and style is in the sensory-friendly set
- +0.05 if young children and style is in the kid-durability set
- +0.05 if style.decorDensity matches preferences.decorDensity

The top scorer is primary; the next is secondary.

## Standing Rule

A style recommendation always names:

- Primary style with rationale
- Secondary style (for an accent layer only)
- Adaptation notes specific to the user's household + constraints
- Pieces to anchor and pieces to avoid

Without these four, the recommendation is incomplete.
