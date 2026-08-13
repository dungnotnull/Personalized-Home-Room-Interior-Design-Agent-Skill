'use strict';

const fs = require('fs');
const path = require('path');
const disclaimer = require('./lib/disclaimer');
const citations = require('./lib/citations');
const logger = require('./lib/logger');

const BIOPHILIC_PATTERNS = {
  'visual-nature-direct': {
    id: 'visual-nature-direct',
    pattern: 'P1 Visual Connection with Nature',
    tier: 'nature-in-the-space',
    label: 'Bring living plants, a window view of greenery, or a small water feature into the room.',
    benefit: 'Reduces sympathetic nervous system activation; supports attention restoration (Kaplan 1995).',
    exposure: 'direct',
    cost: 'low',
    appliesTo: ['home', 'office', 'bedroom', 'kitchen', 'bathroom', 'institution']
  },
  'visual-nature-indirect': {
    id: 'visual-nature-indirect',
    pattern: 'P2 Natural Analogues / Biomorphic Forms',
    tier: 'nature-in-the-space',
    label: 'Use furniture, textiles, or wallpaper that mimics natural motifs (leaf veneer, botanical prints, curvature).',
    benefit: 'Kellert et al. (2008) report measurable preference and stress reductions even for representational nature.',
    exposure: 'indirect',
    cost: 'medium',
    appliesTo: ['home', 'office', 'bedroom', 'institution']
  },
  'non-visual-nature': {
    id: 'non-visual-nature',
    pattern: 'P3 Non-Visual Connection with Nature',
    tier: 'nature-in-the-space',
    label: 'Introduce scent (cedar, eucalyptus), sound (water trickling, birdsong), or texture (moss wall, raw wood).',
    benefit: 'Multi-sensory engagement amplifies restorative effect (Kaplan & Kaplan 1989).',
    exposure: 'direct',
    cost: 'medium',
    appliesTo: ['home', 'bedroom', 'bathroom', 'office']
  },
  'thermal-airflow': {
    id: 'thermal-airflow',
    pattern: 'P4 Thermal & Airflow Variability',
    tier: 'nature-in-the-space',
    label: 'Provide operable windows or a fan with variable speeds to recreate micro-fluctuations in temperature and air movement.',
    benefit: 'Mimics natural variability tied to alertness and comfort; supports circadian rhythm (Figueiro 2017).',
    exposure: 'indirect',
    cost: 'low',
    appliesTo: ['home', 'office', 'bedroom', 'institution']
  },
  'water-features': {
    id: 'water-features',
    pattern: 'P5 Presence of Water',
    tier: 'nature-in-the-space',
    label: 'Include a tabletop fountain, aquarium, or visible water view.',
    benefit: 'Browning (2014) rates water features as one of the highest-capimpact elements for stress reduction.',
    exposure: 'direct',
    cost: 'high',
    appliesTo: ['home', 'office', 'institution']
  },
  'dynamic-light': {
    id: 'dynamic-light',
    pattern: 'P6 Dynamic & Diffuse Lighting',
    tier: 'nature-in-the-space',
    label: 'Use warm-dim or tunable-white fixtures that shift across the day toward cooler, brighter light in the morning and warmer, dimmer light in the evening.',
    benefit: 'Lockley et al. (2003): short-wavelength morning light is the dominant circadian zeitgeber.',
    exposure: 'indirect',
    cost: 'medium',
    appliesTo: ['home', 'office', 'bedroom', 'institution']
  },
  'prospect': {
    id: 'prospect',
    pattern: 'P9 Prospect',
    tier: 'natural-analogues',
    label: 'Open the layout so seated occupants get a wide, unobstructed view across the room or to the outdoors.',
    benefit: 'Appleton (1975): prospect reduces vigilance load and supports perceived safety.',
    exposure: 'spatial',
    cost: 'low',
    appliesTo: ['home', 'office', 'institution']
  },
  'refuge': {
    id: 'refuge',
    pattern: 'P10 Refuge',
    tier: 'natural-analogues',
    label: 'Create a sheltered reading nook, window seat with side walls, or a high-backed chair backing onto a solid wall.',
    benefit: 'Pairs with prospect; refuge supports recovery from cognitive fatigue (Kaplan 1995).',
    exposure: 'spatial',
    cost: 'low',
    appliesTo: ['home', 'bedroom', 'office', 'institution']
  },
  'organic-forms': {
    id: 'organic-forms',
    pattern: 'P11 Natural Materials',
    tier: 'nature-of-the-space',
    label: 'Prioritize solid wood, stone, linen, wool, and unglazed ceramic over synthetic, monolithic surfaces.',
    benefit: 'Browning (2014) classifies natural materials as a primary tactile biophilic channel.',
    exposure: 'direct',
    cost: 'medium',
    appliesTo: ['home', 'office', 'bedroom', 'institution']
  },
  'complexity-order': {
    id: 'complexity-order',
    pattern: 'P14 Risk & Peril (controlled)',
    tier: 'nature-of-the-space',
    label: 'Include one element of mild visual complexity (patterned rug, gallery wall) bounded by an organizing frame.',
    benefit: 'Kaplan & Kaplan (1989): coherent but information-rich scenes sustain interest without overload.',
    exposure: 'indirect',
    cost: 'low',
    appliesTo: ['home', 'office', 'bedroom', 'institution']
  },
  'biomimicry': {
    id: 'biomimicry',
    pattern: 'P7 Biomorphic Forms & Patterns',
    tier: 'natural-analogues',
    label: 'Choose pendants, hardware, or tile whose geometry references shells, fronds, honeycomb, or branching.',
    benefit: 'Kellert (2008) ties biomorphic form to environmental preference and reduced anxiety.',
    exposure: 'indirect',
    cost: 'medium',
    appliesTo: ['home', 'office', 'institution']
  },
  'age-nature': {
    id: 'age-nature',
    pattern: 'P8 Age, Change, and the Patina of Time',
    tier: 'natural-analogues',
    label: 'Welcome natural patina: oiled wood, lime-washed plaster, brass that tarnishes gracefully.',
    benefit: 'Signals authenticity and slows the perceived pace of the room.',
    exposure: 'indirect',
    cost: 'low',
    appliesTo: ['home', 'office', 'institution']
  }
};

const EXPOSURE_RANK = { direct: 3, indirect: 2, spatial: 1 };

function selectPatterns(setting, budget, exposureTarget, avoidList) {
  const avoid = Array.isArray(avoidList) ? avoidList : [];
  const budgetRank = { low: 1, medium: 2, high: 3 };
  const budgetLimit = budgetRank[budget] || 2;
  let matches = Object.values(BIOPHILIC_PATTERNS).filter((p) => {
    if (avoid.indexOf(p.id) !== -1) return false;
    if (p.appliesTo.indexOf(setting) === -1) return false;
    if (budgetRank[p.cost] > budgetLimit) return false;
    return true;
  });
  if (exposureTarget) {
    matches = matches.filter((p) => p.exposure === exposureTarget);
  }
  if (matches.length === 0) {
    matches = Object.values(BIOPHILIC_PATTERNS).filter((p) => p.appliesTo.indexOf(setting) !== -1 && budgetRank[p.cost] <= budgetLimit);
  }
  matches.sort((a, b) => EXPOSURE_RANK[b.exposure] - EXPOSURE_RANK[a.exposure]);
  return matches.slice(0, 6);
}

function recommendBiophilic(input) {
  const startedAt = Date.now();
  logger.info('recommendBiophilic.start', { setting: input && input.setting });
  if (!input || typeof input.setting !== 'string') {
    throw new Error('recommendBiophilic: input.setting is required.');
  }
  if (!['home', 'office', 'bedroom', 'kitchen', 'bathroom', 'institution'].includes(input.setting)) {
    throw new Error(`recommendBiophilic: unknown setting '${input.setting}'.`);
  }
  const budget = ['low', 'medium', 'high'].includes(input.budget) ? input.budget : 'medium';
  const exposureTarget = ['direct', 'indirect', 'spatial'].includes(input.exposureTarget) ? input.exposureTarget : null;
  const selected = selectPatterns(input.setting, budget, exposureTarget, input.avoidList);
  if (selected.length === 0) {
    throw new Error(`recommendBiophilic: no patterns apply to setting '${input.setting}' with budget '${budget}'.`);
  }
  const recommendations = selected.map((p) => ({
    id: p.id,
    pattern: p.pattern,
    tier: p.tier,
    label: p.label,
    benefit: p.benefit,
    cost: p.cost
  }));
  const exposurePlan = composeExposurePlan(selected);
  const rationale = composeRationale(input.setting, budget, exposureTarget, selected);
  const elapsed = Date.now() - startedAt;
  logger.info('recommendBiophilic.complete', { count: recommendations.length, elapsedMs: elapsed });
  return citations.attach(disclaimer.attach({
    recommendations,
    exposurePlan,
    rationale
  }), 'biophilic-design-advisor');
}

function composeExposurePlan(selected) {
  const byExposure = { direct: [], indirect: [], spatial: [] };
  selected.forEach((p) => { byExposure[p.exposure].push(p.pattern); });
  return [
    { exposure: 'direct', count: byExposure.direct.length, patterns: byExposure.direct },
    { exposure: 'indirect', count: byExposure.indirect.length, patterns: byExposure.indirect },
    { exposure: 'spatial', count: byExposure.spatial.length, patterns: byExposure.spatial }
  ].filter((e) => e.count > 0);
}

function composeRationale(setting, budget, exposureTarget, selected) {
  const exposureLine = exposureTarget
    ? `Filtered for ${exposureTarget} exposure.`
    : 'Mixed exposure plan (direct + indirect + spatial).';
  const tierCounts = selected.reduce((acc, p) => { acc[p.tier] = (acc[p.tier] || 0) + 1; return acc; }, {});
  const tierLine = Object.entries(tierCounts).map(([k, v]) => `${k}:${v}`).join(', ');
  return `Selected ${selected.length} biophilic patterns for setting '${setting}' on a '${budget}' budget. ${exposureLine} Tier coverage: ${tierLine}.`;
}

function main(argv) {
  if (!Array.isArray(argv) || argv.length < 3) {
    process.stderr.write('Usage: node recommend-biophilic.js <path-to-input-json>\n');
    return 1;
  }
  const inputPath = path.resolve(argv[2]);
  if (!fs.existsSync(inputPath)) {
    process.stderr.write(`Input file not found: ${inputPath}\n`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = recommendBiophilic(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = {
  recommendBiophilic,
  selectPatterns,
  BIOPHILIC_PATTERNS,
  main
};
