# Materials, Finishes, and Textile Selection

Source basis: Riggs, *Materials and Components of Interior Architecture*; GREENGUARD Certification specifications; Janka hardness and Martindale abrasion standards.

## Why this matters

Materials and finishes decide whether a room survives the household. A beautiful linen sofa fails in a home with three cats. A wide-plank oak floor fails in a kitchen with frequent spills. The skill picks materials that match the household's durability need, the user's VOC preference, and the style direction.

## Durability Standards

### Flooring (Janka Hardness)

Higher = harder. Rule of thumb: pet + kid households need >= 1290 (red oak).

| Species | Janka |
|---|---|
| Eastern White Pine | 380 |
| Douglas Fir | 660 |
| Western Hemlock | 850 |
| Walnut | 1010 |
| Cherry | 950 |
| Red Oak | 1290 |
| White Oak | 1360 |
| Hard Maple | 1450 |
| Hickory | 1820 |
| Brazilian Cherry (Jatoba) | 2350 |

### Upholstery (Martindale Rubs)

Higher = more abrasion-resistant. Rule of thumb:

| Martindale | Use |
|---|---|
| < 10,000 | Light decorative only |
| 10,000-15,000 | Occasional use (guest room) |
| 15,000-25,000 | Light domestic |
| 25,000-30,000 | General domestic (Scandi natural fiber) |
| 30,000-50,000 | Heavy domestic |
| 50,000+ | Contract / high-traffic with pets and kids |

### VOC Emissions

VOC = Volatile Organic Compound. Lower = healthier indoor air.

| Standard | What it means |
|---|---|
| GREENGUARD Gold | Strictest. Suitable for schools and healthcare. Recommended for nurseries and low-VOC-required households. |
| GREENGUARD | Strict residential. |
| FloorScore | Resilient flooring low-VOC standard. |
| CARB Phase 2 | California Air Resources Board composite wood standard. |

## Material Decision Tree

The material-advisor (`scripts/recommend-design.js::recommendMaterials`) follows this logic per surface:

```
For each surface:
  if high-traffic-pets-kids -> choose durability tier 50,000+ rubs / white oak + or quartz
  elif low-voc-required -> choose GREENGUARD Gold paint, natural hardwax oil on wood
  else -> per-style default from config/style-catalog.json
```

## Surface-Specific Notes

### Flooring
- **Solid wood** — renewable, refinishable; sensitive to humidity. Avoid in wet zones.
- **Engineered wood** — dimensionally stable; suitable for basements and over radiant heat. Wear layer >= 2mm recommended.
- **LVP (luxury vinyl plank)** — water- and scratch-resistant; choose FloorScore-certified for low VOC.
- **Tile** — natural stone or porcelain; durable but hard underfoot.
- **Carpet** — soft and quiet; choose natural fiber (wool) or low-VOC synthetic.

### Walls
- **Eggshell latex** — washable; standard for living areas.
- **Matte latex** — hides imperfections; not washable.
- **Limewash plaster** — mineral-based, no off-gassing; touch-up friendly.
- **Wallpaper** — prepasted, removable for renters; verify low-VOC.

### Textiles
- **Linen** — breathable, beautiful; low Martindale; spot clean.
- **Performance velvet** — Martindale 50,000+; suitable for pets and kids.
- **Wool** — naturally flame retardant; renewable; great for rugs.
- **Cotton** — washable; lower durability for upholstery.

### Hardware
- **Solid brass** — hard-wearing; develops patina; recyclable.
- **Brushed nickel** — contemporary; durable.
- **Chrome** — high-gloss; water-spot-prone.
- **Matte black** — popular; shows dust.

### Countertops
- **Quartz composite** — non-porous; stain- and heat-resistant.
- **Granite** — natural; must be sealed.
- **Marble** — beautiful; etches with acid.
- **Butcher block (FSC)** — refinishable; warm; food-safe with oil finish.

## How this skill uses these

- `material-advisor` (handler: `scripts/recommend-design.js::recommendMaterials`) selects materials per surface using the durability / VOC / style logic.
- The output includes a `spec` field (e.g., "Wear layer >= 2mm; FSC-certified") and a `sustainabilityNote` so the user can verify certification when sourcing.

## Common Pitfalls

- **Choosing materials by look only.** A velvet sofa in a cat household is destroyed in months.
- **Ignoring VOC in nurseries.** Crib sheets, paint, and rugs all off-gas. Specify GREENGUARD Gold.
- **Mixing undertones.** A cool-gray floor with warm oak furniture reads muddy.
- **Skipping samples.** Colors change radically between showroom lighting and the actual room.
