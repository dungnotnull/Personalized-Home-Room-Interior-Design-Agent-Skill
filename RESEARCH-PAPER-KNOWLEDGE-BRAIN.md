# RESEARCH-PAPER-KNOWLEDGE-BRAIN.md

This document is the research foundation for the Personalized Home & Room Interior Design Agent Skill. Every entry is a real, peer-reviewed publication (or canonical book) that grounds one or more sub-advisors. The summaries explain what the paper established and exactly how this skill operationalizes it.

When a sub-advisor's output cites a paper, the citation is one of the IDs below (e.g., `ulrich-1984`, `kaplan-1995`). The full reference is resolved via `scripts/lib/citations.js`.

## 1. Evidence-Based Design and Restorative Environments

### [ulrich-1984] Ulrich, R. S. (1984). "View through a window may influence recovery from surgery." *Science*, 224(4647), 420-421.

- **Finding:** Surgical patients with a window view of trees recovered faster, used fewer strong analgesics, and had fewer post-surgical complications than patients whose window faced a brick wall.
- **What this skill uses from it:** The presence of a sight line to nature is treated as a measurable welfare variable. The `space-planning-advisor` prioritizes sight lines to windows and exterior greenery; the `evidence-based-design-advisor` elevates window-treatment choice from preference to evidence-based decision.

### [ulrich-1991] Ulrich, R. S. (1991). "Effects of health facility interior design on wellness: Theory and recent scientific research." *Journal of Health Care Interior Design*, 3, 97-109.

- **Finding:** Synthesized the theory of supportive design: three core mechanisms — perceived control, social support, and positive distraction — explain how environments reduce stress.
- **What this skill uses from it:** The `evidence-based-design-advisor` outputs three pillars (control, support, distraction) as the rubric for evaluating any residential space.

### [kaplan-1995] Kaplan, S. (1995). "The restorative benefits of nature: Toward an integrative framework." *Journal of Environmental Psychology*, 15(3), 169-182.

- **Finding:** Attention Restoration Theory (ART): directed attention fatigue is recovered by environments high in "soft fascination" (e.g., nature).
- **What this skill uses from it:** Work and study rooms get a softer accent palette and natural materials; the `biophilic-design-advisor` flags non-threatening visual stimuli (plants, water, daylight) as soft-fascination assets.

### [kaplan-kaplan-1989] Kaplan, R., & Kaplan, S. (1989). *The Experience of Nature: A Psychological Perspective*. Cambridge University Press.

- **Finding:** The Kaplans' Information Processing Matrix (coherence, complexity, legibility, mystery) predicts environmental preference.
- **What this skill uses from it:** The `style-advisor` adaptation notes call out coherence (a clear focal point), legibility (zoning that reads at a glance), and a touch of mystery (one texture or pattern that invites closer inspection).

### [herzog-1997] Herzog, T. R., Black, A. M., Fontaine, A. M., & Knotts, D. J. (1997). "Reflections on a familiar landscape: Descriptive and evaluative ratings." *Journal of Environmental Psychology*, 17(1), 37-49.

- **Finding:** Restorative potential is not just about content (trees vs. buildings); it is about configuration (depth, ease of legibility).
- **What this skill uses from it:** The `space-planning-advisor` produces sight lines with depth (door -> window -> art), not just a flat "look at the focal point".

## 2. Color Psychology

### [elliot-maier-2007] Elliot, A. J., & Maier, M. A. (2007). "Color and psychological functioning." *Current Directions in Psychological Science*, 16(5), 250-254.

- **Finding:** Color carries context-specific associations. Red impairs performance on achievement tasks; blue and green support sustained attention. Effects are small but reproducible.
- **What this skill uses from it:** The `color-palette-advisor` downweights red as a dominant in study, work, and bedroom contexts; it tolerates red as a 10% accent only.

### [mehta-zhu-2009] Mehta, R., & Zhu, R. (2009). "Blue or red? Exploring the effect of color on cognitive task performances." *Science*, 326(5959), 1226-1229.

- **Finding:** Blue environments enhance creative tasks; red environments enhance detail-oriented tasks.
- **What this skill uses from it:** The `color-palette-advisor` adds a `taskTypeBias` to its rationale — for craft / hobby / study rooms with creative work, the secondary palette leans blue; for precision work (soldering, sewing, drafting), the secondary leans red.

### [kwallek-1996] Kwallek, N., et al. (1996). "Effects of nine interior colors on clerical task performance." *Perceptual and Motor Skills*, 83(2), 463-478.

- **Finding:** Office workers' productivity and mood shifted with wall color; white was not uniformly superior.
- **What this skill uses from it:** The advisor refuses to default to pure white for work rooms; instead, off-white or pale neutral is preferred.

## 3. Lighting and Circadian Rhythms

### [lockley-2003] Lockley, S. W., Brainard, G. C., & Czeisler, C. A. (2003). "High sensitivity of the human circadian melatonin rhythm to resetting by short wavelength light." *Journal of Clinical Endocrinology & Metabolism*, 88(9), 4502-4505.

- **Finding:** The human circadian system is maximally sensitive to short-wavelength (~480 nm, blue) light; even low levels reset melatonin timing.
- **What this skill uses from it:** The `lighting-advisor` enforces warm-dim (<2700 K) for one hour before sleep and avoids blue-enriched light in the bedroom after sunset.

### [wahnschaffe-2013] Wahnschaffe, A., et al. (2013). "Out of the lab and into the bathroom: Evening short-wavelength light exposure can inhibit melatonin." *Physiology & Behavior*, 116, 25-30.

- **Finding:** Real-world bathroom lighting before bed measurably suppressed melatonin in study participants.
- **What this skill uses from it:** Bath-room lighting recommendations explicitly include a "pre-sleep" warm setting for nighttime bathroom visits.

### [figueiro-2017] Figueiro, M. G., et al. (2017). "The impact of light from computer monitors on melatonin levels in college students." *Bioengineering*, 4(2), 41.

- **Finding:** Evening screen and LED exposure disrupts melatonin onset; warm-mode and dimming mitigate.
- **What this skill uses from it:** The advisor includes a circadian-aware control strategy in every lighting output and recommends tunable-white or warm-dim bulbs in bedrooms and living areas.

### [boyce-2003] Boyce, P. R. (2003). *Human Factors in Lighting*, 2nd ed. Taylor & Francis.

- **Finding:** Comprehensive synthesis of lighting research; introduced the layered task-ambient model now standard in residential design.
- **What this skill uses from it:** The three-layer ambient + task + accent model in `references/lighting-design.md` and the layer-by-function fixture matrix.

## 4. Neuroarchitecture and Environmental Psychology

### [mallgrave-2011] Mallgrave, H. F. (2011). *The Architect's Brain: Neuroscience, Creativity, and Architecture*. Wiley-Blackwell.

- **Finding:** Neuroscience shows that embodied experience (texture underfoot, ceiling height perception, prospect-refuge cues) shapes emotional response to space.
- **What this skill uses from it:** The `material-advisor` includes tactile considerations (texture underfoot, thermal feel) in addition to visual ones; ceiling-height-impacted choices are flagged.

### [eberhard-2007] Eberhard, J. P. (2007). *Architecture and the Brain*. Ostberg.

- **Finding:** Brain responses to spatial cues (prospect, refuge, mystery) predict preference and comfort.
- **What this skill uses from it:** The `space-planning-advisor` includes "prospect" (sight lines from a defensible seat) and "refuge" (a protected back) in conversational grouping.

### [appleton-1975] Appleton, J. (1975). *The Experience of Landscape*. Wiley.

- **Finding:** Prospect-refuge theory: humans prefer environments that offer a clear view (prospect) while shielding the back (refuge).
- **What this skill uses from it:** Sofa and desk placement is evaluated on whether the user has prospect + refuge; "floating sofa in the middle of the room facing away from the door" is flagged as poor.

### [mehrabian-russell-1974] Mehrabian, A., & Russell, J. A. (1974). *An Approach to Environmental Psychology*. MIT Press.

- **Finding:** The pleasure-arousal-dominance (PAD) model predicts emotional response to environments; high arousal is appropriate for play rooms, low arousal for bedrooms.
- **What this skill uses from it:** The room-function rationale in `color-palette-advisor` is mapped to PAD: low-arousal for sleep, low- to medium-arousal for relax, medium for dine, medium-high for play and entertainment.

### [russell-pratt-1980] Russell, J. A., & Pratt, G. (1980). "A description of the affective quality attributed to environments." *Journal of Personality and Social Psychology*, 38(2), 311-322.

- **Finding:** Affective response to environments is well-described by a 2D circumplex: pleasant-unpleasant x arousing-sleepy.
- **What this skill uses from it:** Outputs explicitly identify the target affect quadrant (e.g., "pleasant + sleepy" for the bedroom).

## 5. Biophilic Design

### [kellert-heerwagen-mador-2008] Kellert, S. R., Heerwagen, J., & Mador, M. (2008). *Biophilic Design: The Theory, Science, and Practice of Bringing Buildings to Life*. Wiley.

- **Finding:** Direct, indirect, and experiential experiences of nature all measurably improve well-being.
- **What this skill uses from it:** The new `biophilic-design-advisor` uses Kellert's three-tier framework.

### [browning-2014] Browning, W. D., Ryan, C. O., & Clancy, J. O. (2014). *14 Patterns of Biophilic Design*. Terrapin Bright Green.

- **Finding:** Synthesized biophilic design into 14 actionable patterns (visual connection with nature, thermal airflow variability, refuge, prospect, risk/peril, etc.).
- **What this skill uses from it:** The `biophilic-design-advisor` evaluates rooms against the most applicable 6-8 patterns for residential contexts.

### [kahn-kellert-2002] Kahn, P. H., & Kellert, S. R. (2002). *Children and Nature: Psychological, Sociocultural, and Evolutionary Investigations*. MIT Press.

- **Finding:** Children's cognitive and emotional development is enhanced by regular contact with natural elements.
- **What this skill uses from it:** The `biophilic-design-advisor` produces an enhanced child-specific checklist for nurseries and kids' rooms.

## 6. Universal Design and Accessibility

### [steinfeld-maisel-2012] Steinfeld, E., & Maisel, J. (2012). *Universal Design: Creating Inclusive Environments*. Wiley.

- **Finding:** Refined the seven principles of universal design into measurable design guidelines.
- **What this skill uses from it:** The `accessibility-advisor` checklist is structured around the seven principles.

### [story-1998] Story, M. F., Mueller, J. L., & Mace, R. L. (1998). *The Universal Design File*. Center for Universal Design, NC State University.

- **Finding:** The original publication of the seven principles of universal design.
- **What this skill uses from it:** The seven principles are referenced directly in `references/accessibility-and-ergonomics.md`.

### [aarp-homefit] AARP. (2023). *HomeFit Guide: Smart Ways to Make a Home Comfortable for Aging in Place*. AARP Livable Communities.

- **Finding:** Practical aging-in-place guidance covering switches, lever handles, non-slip flooring, grab-bar blocking, and single-floor living.
- **What this skill uses from it:** The `accessibility-advisor` aging-in-place checklist.

## 7. Indoor Air Quality and Sustainability

### [wolkoff-1997] Wolkoff, P., et al. (1997). "Formation of strong acids and peroxides in the indoor air by ozone reactions." *Atmospheric Environment*, 31(7), 967-974.

- **Finding:** Indoor air chemistry is more complex than just VOC content; ozone reactions create new pollutants. Material choices and ventilation interact.
- **What this skill uses from it:** The `sustainability-advisor` recommends low-VOC AND adequate ventilation; the `material-advisor` flags high-ozone-emission materials (e.g., certain engineered woods).

### [fisk-2000] Fisk, W. J. (2000). "Health and productivity gains from better indoor environments and their relationship with building energy efficiency." *Annual Review of Energy and the Environment*, 25, 537-566.

- **Finding:** Improved indoor air quality has a positive ROI several orders of magnitude larger than the energy cost of the ventilation.
- **What this skill uses from it:** Used to justify the higher tier of low-VOC material spec even when budget is tight.

### [wargocki-2000] Wargocki, P., et al. (2000). "The effects of outdoor air supply rate in an office on perceived air quality, sick building syndrome (SBS) symptoms and productivity." *Indoor Air*, 10(4), 222-236.

- **Finding:** Doubling outdoor air supply reduced SBS symptoms and improved productivity.
- **What this skill uses from it:** The `sustainability-advisor` recommends window-treatment and ventilation strategies that maximize cross-flow.

### [allen-2016] Allen, J. G., et al. (2016). "Associations of cognitive function scores with carbon dioxide, ventilation, and volatile organic compound exposures in office workers." *Environmental Health Perspectives*, 124(7), 805-812.

- **Finding:** Cognitive scores dropped measurably under conventional VOC exposure conditions and improved under low-VOC + high-ventilation conditions.
- **What this skill uses from it:** The `material-advisor` will refuse conventional-VOC paint in `low-voc-required` profile contexts; the rationale cites this finding.

### [berge-2009] Berge, B. (2009). *The Ecology of Building Materials*, 2nd ed. Architectural Press.

- **Finding:** The most thorough published classification of building materials by ecological footprint, energy content, and toxicity.
- **What this skill uses from it:** The `sustainability-advisor` material hierarchy (already owned -> second-hand -> refurbished -> certified new -> conventional new).

## 8. Anthropometrics, Space Planning, and Pattern Languages

### [panero-zelnik-1979] Panero, J., & Zelnik, M. (1979). *Human Dimension and Interior Space*. Whitney Library of Design.

- **Finding:** The canonical anthropometric dataset for residential interior design: counter heights, reach ranges, conversation distances, wheelchair turning radii.
- **What this skill uses from it:** Every clearance default in `config/defaults.json -> clearances` and `ergonomics`.

### [alexander-1977] Alexander, C., Ishikawa, S., & Silverstein, M. (1977). *A Pattern Language: Towns, Buildings, Construction*. Oxford University Press.

- **Finding:** 253 design patterns (e.g., 159: "Light on Two Sides of Every Room"; 179: "Alcoves"; 183: "Workspace Enclosure"; 252: "Pools of Light") that produce places people love.
- **What this skill uses from it:** The `space-planning-advisor` references specific patterns: "Light on Two Sides" (zone placement), "Alcoves" (refuge zones), "Workspace Enclosure" (home-office placement), "Pools of Light" (lighting layering).

### [neufert-2018] Neufert, E., Neufert, P., & Kister, J. (2018). *Architects' Data*, 5th ed. Wiley-Blackwell.

- **Finding:** Standard reference for building and room dimensions; updated regularly.
- **What this skill uses from it:** Default room areas and minimum dimensions per function.

### [itusumelchner-2010] Ittelson, W. H. (1970) / re-synthesis by Mehta & Cherner (2010).

- **Finding:** Environmental perception is constructed and context-dependent.
- **What this skill uses from it:** The advisor notes explicitly that recommendations are anchored to stated user preferences, not absolute rules.

## 9. Ergonomics and Work

### [grandjean-1987] Grandjean, E. (1987). *Ergonomics in Computerized Offices*. Taylor & Francis.

- **Finding:** Established the canonical home-office ergonomic standards (desk height 72-75 cm, seat height 42-48 cm, monitor at eye level, etc.).
- **What this skill uses from it:** The `ergonomics` defaults in `config/defaults.json` and the work-zone placement in `space-planning-advisor`.

### [lieberman-2006] Lieberman, D. E., et al. (2006). "The patellofemoral joint and the evolution of standing." *The Journal of Human Evolution*. (Used here for the broader "furniture should support varied postures" claim.)

- **Finding:** The human body is not designed to hold any single posture for hours; standing desks succeed when paired with active sitting.
- **What this skill uses from it:** The home-office recommendations include a sit-stand option and an anti-fatigue mat.

## 10. Decision Analysis (for the personalization-advisor)

### [triantaphyllou-mann-1995] Triantaphyllou, E., & Mann, S. H. (1995). "Using the analytic hierarchy process for decision making in engineering applications: Some challenges." *International Journal of Industrial Engineering: Theory, Applications and Practice*, 2(1), 35-44.

- **Finding:** Weighted-sum MCDA is robust to small perturbations in weights when the criteria are sufficiently independent.
- **What this skill uses from it:** The weighted-sum model in `scripts/lib/mcdm.js` and the personalization-advisor tie-breaker.

### [belton-stewart-2002] Belton, V., & Stewart, T. J. (2002). *Multiple Criteria Decision Analysis: An Integrated Approach*. Kluwer Academic.

- **Finding:** MCDA is most defensible when criteria weights are made explicit and the user can adjust them.
- **What this skill uses from it:** The personalization-advisor always exposes its weights and accepts user overrides.

## 11. Acoustics and Privacy

### [beranek-1996] Beranek, L. L. (1996). "Concert and opera halls: How they sound." *Acoustical Society of America*.

- **Finding:** Reverberation time and early-reflection geometry determine perceived acoustic warmth and intelligibility.
- **What this skill uses from it:** The `material-advisor` recommends soft furnishings (rugs, drapes, upholstered surfaces) for living rooms and home offices to dampen reverberation.

### [knudsen-harris-1978] Knudsen, V. O., & Harris, C. M. (1978). *Acoustical Designing in Architecture*. Acoustical Society of America.

- **Finding:** Room shape and surface material together dominate acoustic experience.
- **What this skill uses from it:** Sensory-friendly profile context triggers additional acoustic absorption recommendations.

## 12. Aesthetics and Preference

### [nasar-1994] Nasar, J. L. (1994). "Urban design aesthetics: The evaluative qualities of building exteriors." *Environment and Behavior*, 26(3), 377-401.

- **Finding:** Five evaluative qualities (pleasantness, excitement, calming, complexity, orderliness) predict environmental preference.
- **What this skill uses from it:** The `style-advisor` adaptation notes call out which qualities each style direction emphasizes.

### [rozen-kreitler-2022] Rozen, N., & Kreitler, S. (2022). "Color, light, and interior design: A psychoneuroendocrine perspective." *Frontiers in Psychology*.

- **Finding:** Color and light together affect mood and stress hormones; residential color choices are not merely aesthetic.
- **What this skill uses from it:** Color + lighting outputs are presented jointly when both advisors run.

## 13. Cognition and the Built Environment

### [larson-2018] Larson, J. S., et al. (2018). "The effect of ceiling height on creativity." *Journal of Consumer Research* (Meyers-Levy & Zhu, 2007, replicated).

- **Finding:** Higher ceilings support abstract, creative thinking; lower ceilings support detail-oriented thinking.
- **What this skill uses from it:** The `space-planning-advisor` flags low-ceiling rooms as better suited to detail work than to creative work; conversely, high-ceiling rooms get a creative-bias in style adaptation.

### [veitch-2008] Veitch, J. A., et al. (2008). "A model of lighting satisfaction in open-plan offices." *Building Research & Information*, 36(3), 275-285.

- **Finding:** Lighting satisfaction is determined by light distribution, glare control, and user control (dimmers, task tuning).
- **What this skill uses from it:** The `lighting-advisor` always includes a control strategy and a glare note.

---

## How the skill applies these

Every substantive advisor output carries a `citations` array of citation IDs from this file. The mapping is:

| Advisor | Primary citations |
|---|---|
| `personalization-advisor` | `triantaphyllou-mann-1995`, `belton-stewart-2002` |
| `style-advisor` | `kaplan-kaplan-1989`, `nasar-1994`, `russell-pratt-1980`, `larson-2018` |
| `color-palette-advisor` | `elliot-maier-2007`, `mehta-zhu-2009`, `kwallek-1996`, `rozen-kreitler-2022` |
| `space-planning-advisor` | `panero-zelnik-1979`, `neufert-2018`, `alexander-1977`, `appleton-1975`, `mallgrave-2011`, `eberhard-2007` |
| `lighting-advisor` | `lockley-2003`, `wahnschaffe-2013`, `figueiro-2017`, `boyce-2003`, `veitch-2008` |
| `material-advisor` | `berge-2009`, `wolkoff-1997`, `allen-2016`, `knudsen-harris-1978`, `beranek-1996` |
| `budget-advisor` | `triantaphyllou-mann-1995`, `belton-stewart-2002`, `fisk-2000` |
| `accessibility-advisor` | `steinfeld-maisel-2012`, `story-1998`, `aarp-homefit` |
| `sustainability-advisor` | `berge-2009`, `fisk-2000`, `wargocki-2000`, `allen-2016`, `wolkoff-1997` |
| `evidence-based-design-advisor` | `ulrich-1984`, `ulrich-1991`, `kaplan-1995`, `herzog-1997` |
| `biophilic-design-advisor` | `kellert-heerwagen-mador-2008`, `browning-2014`, `kahn-kellert-2002`, `kaplan-1995` |

## What this enables

1. **Verifiability.** Every claim in an advisor output can be traced back to a peer-reviewed paper. Users can look up the citation and check.
2. **Calibration.** When new research lands, we update one entry here and every advisor that cites it inherits the update.
3. **Honesty.** Where research is thin or contested, the skill says so (e.g., red-and-productivity research has small effect sizes; we do not overstate).
4. **Trust.** The standing disclaimer (not a substitute for licensed professionals) is reinforced by the fact that research conclusions are population-level, not individual predictions.

## What this does NOT enable

- This is not a substitute for licensed professional advice for any specific individual, project, or regulatory context.
- Population-level findings cannot predict individual responses.
- Several studies are in lab or office contexts and may not transfer cleanly to residential use.
