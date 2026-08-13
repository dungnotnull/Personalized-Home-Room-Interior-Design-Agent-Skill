# Biophilic Design Reference

Biophilic design translates human preference for living systems into the built environment. The advisor in `scripts/recommend-biophilic.js` follows the Browning, Ryan & Clancy (2014) "14 Patterns" framework, grouped by Kellert's three tiers (Kellert, Heerwagen & Mador 2008). Each pattern is mapped to evidence on its restorative or stress-reduction effect.

## What this advisor is (and is not)

- **Is**: a curated catalog of biophilic interventions that fit residential and small commercial spaces, with explicit budget, exposure, and setting filters.
- **Is not**: a substitute for horticultural advice (plant survival, allergen selection) or for clinical nature-therapy programs. The standing disclaimer still applies.

## Three-tier framework (Kellert)

1. **Nature in the space** — actual living things and natural forces inside the room (plants, water, daylight, airflow).
2. **Natural analogues** — representational or evocative references to nature (biomorphology, natural materials, patina).
3. **Nature of the space** — spatial conditions humans prefer because they resemble ancestral habitats (prospect, refuge, risk-peril).

## Foundational studies

### Kellert, S. R., Heerwagen, J., & Mador, M. (2008)
The single most-cited synthesis of biophilic theory applied to architecture. Defines the three-tier framework and the case that biophilic outcomes are measurable in workplace, healthcare, school, and residential settings.

### Browning, W. D., Ryan, C. O., & Clancy, J. O. (2014) — 14 Patterns of Biophilic Design
The Terrapin Bright Green paper that operationalizes Kellert's framework into 14 named patterns. This advisor uses Browning's numbering (P1-P14) and tier assignments.

### Kaplan, R., & Kaplan, S. (1989) — The Experience of Nature
Foundational environmental-psychology text. The Kaplans' Attention Restoration Theory (ART) is the mechanism behind most biophilic benefits: nature is high in "soft fascination," which restores directed attention and reduces cortisol.

### Kaplan, S. (1995) — Restorative benefits of nature
ART formalized. The "Being Away, Extent, Fascination, Compatibility" (BENF) framework.

### Appleton, J. (1975) — The Experience of Landscape
Prospect-refuge theory: humans prefer environments that afford unobstructed view (prospect) while the body is sheltered (refuge). The basis for Browning patterns P9 and P10.

### Kahn, P. H., & Kellert, S. R. (2002) — Children and Nature
Children's developmental need for direct nature experience. Drives the recommendation that children's rooms and play spaces prioritize direct exposure patterns.

### Lockley, S. W., Brainard, G. C., & Czeisler, C. A. (2003)
Short-wavelength morning light as the dominant circadian zeitgeber. Underwrites pattern P6 (Dynamic & Diffuse Lighting).

## Pattern catalog

| Pattern | Tier | Budget | Exposure | Benefit |
|---|---|---|---|---|
| P1 Visual Connection (direct) | nature-in-the-space | low | direct | SNS deactivation, attention restoration |
| P2 Natural Analogues | nature-in-the-space | medium | indirect | Preference, mild stress reduction |
| P3 Non-Visual Connection | nature-in-the-space | medium | direct | Multi-sensory amplification |
| P4 Thermal & Airflow Variability | nature-in-the-space | low | indirect | Comfort variability, circadian support |
| P5 Presence of Water | nature-in-the-space | high | direct | Highest-rated stress reduction (Browning 2014) |
| P6 Dynamic & Diffuse Lighting | nature-in-the-space | medium | indirect | Circadian entrainment (Lockley 2003) |
| P7 Biomorphic Forms | natural-analogues | medium | indirect | Preference, reduced anxiety (Kellert 2008) |
| P8 Age, Change & Patina | natural-analogues | low | indirect | Perceived authenticity, calm |
| P9 Prospect | nature-of-the-space | low | spatial | Reduced vigilance load (Appleton 1975) |
| P10 Refuge | nature-of-the-space | low | spatial | Recovery from cognitive fatigue (Kaplan 1995) |
| P11 Natural Materials | nature-of-the-space | medium | direct | Tactile biophilic channel (Browning 2014) |
| P14 Risk & Peril (controlled) | nature-of-the-space | low | indirect | Coherent complexity sustains interest (Kaplan & Kaplan 1989) |

## Exposure model

The advisor classifies each pattern by exposure channel:

- **direct** — actual living nature or sensory contact (plants, water, daylight).
- **indirect** — representational nature (imagery, biomorphic form, patina).
- **spatial** — arrangement that affords prospect, refuge, or organized complexity.

When the user specifies `exposureTarget`, the advisor filters to that channel. When not specified, it returns a mixed-channel plan, which Browning (2014) and Kellert (2008) recommend for sufficient biophilic "dose."

## Budget model

- **low** — plants, paint rearrangement, daylight, layout changes, second-hand natural materials.
- **medium** — natural-material furniture, dynamic-light fixtures, moss walls, botanical textiles.
- **high** — installed water features, living walls, architectural glazing.

The advisor excludes patterns whose cost exceeds the stated budget so the output is shippable.

## Setting model

Admitted settings: `home`, `office`, `bedroom`, `kitchen`, `bathroom`, `institution`. Not every pattern applies to every setting (e.g., water features in bathrooms are typically impractical). Each pattern's `appliesTo` list gates selection.

## How the advisor selects patterns

1. Filter by `appliesTo(setting)`.
2. Exclude `avoidList` patterns.
3. Exclude patterns whose `cost` exceeds the stated `budget`.
4. If `exposureTarget` is specified, filter to that exposure; otherwise allow all three.
5. Sort by exposure channel (direct > indirect > spatial).
6. Return the top 6.

## Honest limits

- Biophilic benefits are real but modest: most published effects are in the 5-15% improvement range on stress/cognitive metrics, not transformative.
- Plant selection has practical constraints (light levels, allergens, pet toxicity) that this advisor does not model — defer to a horticultural reference.
- Water features need maintenance and may increase indoor humidity; not appropriate for all climates and rooms.
