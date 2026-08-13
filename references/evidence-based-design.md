# Evidence-Based Design (EBD) Reference

This advisor applies findings from peer-reviewed healthcare and environmental-psychology research to residential and small-commercial interiors. EBD is most useful when the household includes someone in recovery, aging, caregiving, or chronically stressed: those populations show measurable physiological response to the room where the general population may not.

## What this advisor is (and is not)

- **Is**: a translation layer that maps a room function + a target outcome to specific, in-room design interventions that have published empirical backing.
- **Is not**: medical advice, occupational therapy, or a substitute for clinical environmental design (hospitals, behavioral health facilities, dementia care). The standing disclaimer still applies.

## Foundational studies

### Ulrich, R. S. (1984) — View through a window may influence recovery from surgery
- Setting: suburban Pennsylvania hospital, matched surgical gallbladder patients.
- Finding: Patients whose window faced trees used fewer moderate-to-strong analgesics and had statistically shorter post-op stays than matched patients whose window faced a brick wall.
- Application: never block a window view with storage or furniture that sits above sill height in bedrooms, recovery rooms, or offices where occupants sit for long stretches.

### Ulrich, R. S. (1991) — Effects of health facility interior design on wellness
- Synthesis of healthcare design research identifying noise, daylight deprivation, and lack of nature exposure as primary negative stressors.
- Application: acoustic comfort, daylight access, and nature views are P0/P1 in any room where someone recovers, sleeps, or cares for others.

### Kaplan, S. (1995) — The restorative benefits of nature: Toward an integrative framework
- Formulates Attention Restoration Theory (ART): directed-attention fatigue is restored by environments high in "soft fascination" (nature, gentle movement, water).
- Application: photographic or window nature views in cognitive-heavy rooms (offices, study, hobby) measurably restore focus.

### Herzog, T. R., Black, A. M., Fontaine, A. M., & Knotts, D. J. (1997)
- Familiar natural landscapes dominate urban scenes on every preference and restorative rating.
- Application: when photographic art is used in place of a window, choose familiar nature (local forests, fields) over abstract or unfamiliar nature.

### Allen, J. G., et al. (2016) — Cognitive function and indoor environmental quality
- Office-worker cognitive scores (strategy, crisis response) declined as CO2 and VOC concentrations rose, even at levels commonly considered acceptable.
- Application: low-VOC finishes, ventilation, and air-remediating plants are evidence-based, not aesthetic.

### Wargocki, P., et al. (2000) — Outdoor air supply, SBS symptoms, and productivity
- Higher outdoor air supply reduced symptom reporting and improved typing/proofreading performance.
- Application: ventilation decisions are EBD decisions.

## Intervention catalog (mapped to room functions)

| Intervention id | Summary | Primary evidence | Functions |
|---|---|---|---|
| window-view | Sightline to nature from seated + recumbent positions | Ulrich 1984 | sleep, relax, guest-sleep, study, hobby, work |
| nature-imagery | Large-format nature photography where no window view exists | Kaplan 1995; Herzog 1997 | work, study, relax, sleep, hobby, guest-sleep |
| daylight-access | Activity zones within 2.5 m of window; light-filtering treatments | Lockley 2003 | sleep, work, study, guest-sleep, hobby |
| acoustic-comfort | RT60 below 0.6 s (bed) or 0.8 s (living); rugs + soft goods | Ulrich 1991 | sleep, guest-sleep, relax, work, study |
| prospect-refuge | Seat can see door + window with a solid wall behind | Appleton 1975; Kaplan & Kaplan 1989 | relax, entertain, sleep, guest-sleep, study, work |
| air-quality | Low-VOC finishes, MERV-13 where possible, one air plant per 10 sqm | Allen 2016; Wargocki 2000 | sleep, work, study, relax, play, hobby |
| social-support | One 2-4 person seating cluster at 1.2-2.4 m face-to-face | Ulrich 1991 | relax, entertain, dine |
| wayfinding-clarity | Color/light cues to mark zone transitions | Mallgrave 2011; Eberhard 2007 | storage, bath, relax, entertain |

## Outcome vocabulary

The advisor accepts and returns outcomes from this controlled vocabulary:
- stress-reduction
- sleep-quality
- pain-management
- length-of-stay
- cognitive-restoration
- cognitive-function
- mood-regulation
- alertness
- respiratory-health
- sense-of-security
- social-wellbeing

## How the advisor selects interventions

1. Filter by `appliesTo(roomFunction)`.
2. If `targetOutcomes` is non-empty, prefer interventions whose `outcomes` overlap.
3. Rank by overlap count, then by static priority.
4. Return the top 6.

## Honest limits

- Studies were performed on clinical or office populations. Residential inferences are well-grounded but not directly replicated.
- EBD does not substitute for clinical assessment, occupational therapy, or accessible-design specification (see accessibility-advisor).
- Where a target outcome is supported by a single study, that limitation is named in the intervention's `evidence` string.
