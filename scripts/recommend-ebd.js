'use strict';

const fs = require('fs');
const path = require('path');
const disclaimer = require('./lib/disclaimer');
const citations = require('./lib/citations');
const logger = require('./lib/logger');

const EBD_INTERVENTIONS = {
  'window-view': {
    id: 'window-view',
    label: 'Provide a sightline to nature from primary seated and recumbent positions.',
    pattern: 'Visual connection with nature (Browning P1)',
    evidence: 'Ulrich (1984) found surgical patients with a window view of trees used fewer strong analgesics and had shorter stays than matched patients whose window faced a brick wall.',
    outcomes: ['stress-reduction', 'pain-management', 'length-of-stay'],
    priority: 'P0',
    appliesTo: ['sleep', 'relax', 'guest-sleep', 'study', 'hobby', 'work']
  },
  'nature-imagery': {
    id: 'nature-imagery',
    label: 'Where a real window view is unavailable, hang large-format nature photography or mural-scale art.',
    pattern: 'Visual connection with nature, indirect (Browning P2)',
    evidence: 'Kaplan (1995) showed that even photographic nature exposure restores directed attention and softens stress responses (ART). Herzog (1997) confirmed preferential ratings for "nature-like" familiar scenes over urban ones.',
    outcomes: ['stress-reduction', 'cognitive-restoration'],
    priority: 'P1',
    appliesTo: ['work', 'study', 'relax', 'sleep', 'hobby', 'guest-sleep']
  },
  'daylight-access': {
    id: 'daylight-access',
    label: 'Keep primary activity zones within 2.5m of a window; use light-filtering (not light-blocking) window treatments.',
    pattern: 'Circadian daylight exposure',
    evidence: 'Lockley, Brainard & Czeisler (2003) established high sensitivity of the human circadian system to short-wavelength daylight. Daylight-deprived rooms destabilize sleep-wake cycles.',
    outcomes: ['sleep-quality', 'mood-regulation', 'alertness'],
    priority: 'P0',
    appliesTo: ['sleep', 'work', 'study', 'guest-sleep', 'hobby']
  },
  'acoustic-comfort': {
    id: 'acoustic-comfort',
    label: 'Add soft furnishings, rugs, and acoustic panels to bring reverberation time below 0.6 s in bedrooms and below 0.8 s in living rooms.',
    pattern: 'Acoustic comfort (non-stimulating soundscapes)',
    evidence: 'Ulrich (1991) identified uncontrolled noise as one of the strongest negative stressors in healthcare environments, with carry-over effects on sleep, blood pressure, and analgesic use.',
    outcomes: ['stress-reduction', 'sleep-quality'],
    priority: 'P1',
    appliesTo: ['sleep', 'guest-sleep', 'relax', 'work', 'study']
  },
  'prospect-refuge': {
    id: 'prospect-refuge',
    label: 'Arrange seating so the occupant can see the door and window (prospect) while seated in a sheltered corner or with a solid wall behind (refuge).',
    pattern: 'Prospect and refuge (Appleton 1975; Browning P9-P10)',
    evidence: 'Appleton (1975) and subsequent environmental psychology research (Kaplan & Kaplan 1989) found that environments affording a view without exposing the back are persistently rated as safer and more restorative.',
    outcomes: ['stress-reduction', 'sense-of-security'],
    priority: 'P1',
    appliesTo: ['relax', 'entertain', 'sleep', 'guest-sleep', 'study', 'work']
  },
  'air-quality': {
    id: 'air-quality',
    label: 'Specify low-VOC finishes, MERV-13 filtration where HVAC allows, and at least one air-remediating plant per 10 sqm of floor area.',
    pattern: 'Non-visual connection with nature (Browning P3) + indoor air quality',
    evidence: 'Allen et al. (2016) found cognitive function scores dropped meaningfully as CO2 and VOC levels rose in office environments. Wargocki et al. (2000) linked higher outdoor air supply to lower symptom reporting.',
    outcomes: ['cognitive-function', 'respiratory-health'],
    priority: 'P0',
    appliesTo: ['sleep', 'work', 'study', 'relax', 'play', 'hobby']
  },
  'social-support': {
    id: 'social-support',
    label: 'Create one seating cluster sized for 2-4 people at comfortable conversation distance (1.2-2.4 m face-to-face).',
    pattern: 'Social support layout (EBD principle)',
    evidence: 'Ulrich (1991) reviewed evidence that socially supportive layouts reduce patient anxiety and improve family integration during recovery.',
    outcomes: ['mood-regulation', 'social-wellbeing'],
    priority: 'P2',
    appliesTo: ['relax', 'entertain', 'dine']
  },
  'wayfinding-clarity': {
    id: 'wayfinding-clarity',
    label: 'Use color cues, lighting accents, or a single visual anchor to mark transitions between functional zones.',
    pattern: 'Wayfinding clarity (EBD principle)',
    evidence: 'Mallgrave (2011) and Eberhard (2007) review neuroarchitecture findings showing that ambiguous layouts elevate cortisol in vulnerable occupants (cognitive decline, dementia, post-surgical confusion).',
    outcomes: ['cognitive-function', 'sense-of-security'],
    priority: 'P2',
    appliesTo: ['storage', 'bath', 'relax', 'entertain']
  }
};

function selectInterventions(roomFunction, targetOutcomes) {
  const matches = [];
  Object.values(EBD_INTERVENTIONS).forEach((intervention) => {
    if (intervention.appliesTo.indexOf(roomFunction) === -1) return;
    const outcomeOverlap = (targetOutcomes || [])
      .filter((o) => intervention.outcomes.indexOf(o) !== -1);
    if (outcomeOverlap.length === 0 && targetOutcomes && targetOutcomes.length > 0) return;
    matches.push({ intervention, weight: outcomeOverlap.length });
  });
  matches.sort((a, b) => b.weight - a.weight);
  if (matches.length === 0) {
    Object.values(EBD_INTERVENTIONS).forEach((intervention) => {
      if (intervention.appliesTo.indexOf(roomFunction) !== -1) {
        matches.push({ intervention, weight: 0 });
      }
    });
  }
  if (matches.length === 0) return [];
  return matches.slice(0, 6).map((m) => m.intervention);
}

function recommendEbd(input) {
  const startedAt = Date.now();
  logger.info('recommendEbd.start', { roomFunction: input && input.roomFunction });
  if (!input || typeof input.roomFunction !== 'string') {
    throw new Error('recommendEbd: input.roomFunction is required.');
  }
  const knownFunctions = ['sleep', 'cook', 'dine', 'work', 'relax', 'entertain', 'study', 'play', 'bath', 'storage', 'guest-sleep', 'hobby'];
  if (knownFunctions.indexOf(input.roomFunction) === -1) {
    throw new Error(`recommendEbd: unknown roomFunction '${input.roomFunction}'.`);
  }
  const targetOutcomes = Array.isArray(input.targetOutcomes) ? input.targetOutcomes : [];
  const selected = selectInterventions(input.roomFunction, targetOutcomes);
  if (selected.length === 0) {
    throw new Error(`recommendEbd: no interventions apply to roomFunction '${input.roomFunction}'.`);
  }
  const population = Array.isArray(input.population) ? input.population : ['general'];
  const recommendations = selected.map((i) => ({
    id: i.id,
    label: i.label,
    pattern: i.pattern,
    evidence: i.evidence,
    priority: i.priority
  }));
  const mappedOutcomes = Array.from(new Set(selected.flatMap((i) => i.outcomes)))
    .filter((o) => targetOutcomes.length === 0 || targetOutcomes.indexOf(o) !== -1);
  const rationale = composeRationale(input.roomFunction, population, targetOutcomes, selected);
  const elapsed = Date.now() - startedAt;
  logger.info('recommendEbd.complete', { count: recommendations.length, elapsedMs: elapsed });
  return citations.attach(disclaimer.attach({
    recommendations,
    mappedOutcomes,
    population,
    rationale
  }), 'evidence-based-design-advisor');
}

function composeRationale(roomFunction, population, targetOutcomes, selected) {
  const outcomeLine = targetOutcomes && targetOutcomes.length > 0
    ? `Target outcomes: ${targetOutcomes.join(', ')}.`
    : 'No target outcomes specified; selected broad-impact interventions.';
  const popLine = `Population: ${population.join(', ')}.`;
  const interventionLine = `Applied ${selected.length} evidence-based interventions for room function '${roomFunction}'.`;
  return `${interventionLine} ${popLine} ${outcomeLine}`;
}

function main(argv) {
  if (!Array.isArray(argv) || argv.length < 3) {
    process.stderr.write('Usage: node recommend-ebd.js <path-to-input-json>\n');
    return 1;
  }
  const inputPath = path.resolve(argv[2]);
  if (!fs.existsSync(inputPath)) {
    process.stderr.write(`Input file not found: ${inputPath}\n`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = recommendEbd(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = {
  recommendEbd,
  selectInterventions,
  EBD_INTERVENTIONS,
  main
};
