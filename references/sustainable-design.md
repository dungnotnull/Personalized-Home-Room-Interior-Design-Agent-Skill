# Sustainable Interior Design

Source basis: Berge, *The Ecology of Building Materials*; McLennan, *Green Building*; GREENGUARD, FSC, OEKO-TEX, Energy Star specifications.

## Why this matters

Interior design choices have a long environmental tail. Paints and adhesives off-gas for months. Fast furniture ends up in landfill in five years. Incandescent lighting draws 5x the power of LED. The skill prioritizes low-VOC, FSC-certified, second-hand-first, and Energy-Star-aligned choices whenever sustainability is signaled.

## Material Hierarchy (circular economy)

When selecting any material, prefer in this order:

1. **Already owned** — keep what you have.
2. **Second-hand / vintage** — extend the life of an existing piece.
3. **Refurbished / remanufactured** — certified refurbished.
4. **New, certified sustainable** — FSC-certified wood, OEKO-TEX textiles, GREENGUARD Gold finishes.
5. **New, conventional** — last resort.

## VOC Standards Reference

| Standard | Surface | Notes |
|---|---|---|
| GREENGUARD Gold | Paint, adhesives, finishes | Strictest; suitable for nurseries and healthcare |
| GREENGUARD | Paint, adhesives | Standard residential |
| FloorScore | Resilient flooring | LVP, linoleum, rubber |
| CARB Phase 2 | Composite wood (plywood, MDF) | California standard, widely adopted |
| OEKO-TEX Standard 100 | Textiles | Limits harmful substances |

## Wood Certification

- **FSC (Forest Stewardship Council)** — strictest; chain-of-custody verified. Required by this skill when low-VOC is required and solid wood is selected.
- **PEFC (Programme for the Endorsement of Forest Certification)** — second-tier.
- **SFI (Sustainable Forestry Initiative)** — third-tier; less rigorous.

## Textiles

| Fiber | Sustainability notes |
|---|---|
| Wool | Renewable; naturally flame retardant; biodegradable |
| Linen | Lower-impact flax; biodegradable |
| Hemp | Fast-growing; pesticide-tolerant |
| Cotton (organic) | Renewable; choose GOTS-certified organic |
| Recycled polyester | Diverts plastic from landfill; not biodegradable |
| Conventional polyester | Virgin petroleum; not biodegradable |

## Lighting

- LED-only. Use 60-80% less energy than incandescent.
- Energy Star certified for residential fixtures.
- CRI >= 90 (full-spectrum color).
- Right-color-temperature: 2700-3000 K for living areas.

## Paints and Coatings

- Specify low-VOC or zero-VOC interior latex (GREENGUARD Gold).
- Avoid alkyd (oil-based) paints for indoor use.
- For nurseries and chemical sensitivities, allow 7+ days of ventilation before occupancy.

## Appliances

- Energy Star certified.
- Right-sized. A 30 cu ft fridge for two people wastes energy.
- Heat-pump dryers and induction cooktops are the lowest-energy choices.

## Furniture

- Second-hand first (extend life of an existing piece).
- FSC-certified solid wood second.
- Avoid furniture that cannot be repaired (glued construction, no replacement parts).
- Avoid furniture with polyurethane foam unless certified low-VOC (Certipur-US, OEKO-TEX).

## How this skill uses these

- `sustainability-advisor` (handler: `scripts/audit-room.js::auditSustainability`) emits a prioritized recommendation list per surface (paint, flooring, textiles, lighting, furniture, appliances).
- The material-advisor's `sustainabilityNote` field surfaces certification requirements at the material level.

## Standing Rule

When the profile constraint includes `low-voc-required` (allergies, infants, chemical sensitivities), the sustainability-advisor runs as P0 alongside the material-advisor. The skill refuses to recommend conventional-VOC paint or non-FSC composite wood in that case.

## Common Pitfalls

- **Greenwashing.** "Eco-friendly" without certification is meaningless. Insist on FSC, GREENGUARD, OEKO-TEX, Energy Star.
- **Bamboo floors = sustainable.** Often true, but the adhesives can off-gas. Specify low-VOC.
- **Fast furniture.** A $200 dresser replaced every 3 years costs more (and wastes more) than a $700 dresser kept for 15.
