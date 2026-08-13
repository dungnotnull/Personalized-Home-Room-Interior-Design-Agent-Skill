'use strict';

const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const runner = require('./lib/runner');
const fixtures = require('./lib/fixtures');
const loadConfig = require('../scripts/lib/load-config');
const validate = require('../scripts/lib/validate');
const mcdm = require('../scripts/lib/mcdm');
const color = require('../scripts/lib/color');
const budget = require('../scripts/lib/budget');
const moodBoard = require('../scripts/lib/mood-board');
const floorPlan = require('../scripts/lib/floor-plan');
const disclaimer = require('../scripts/lib/disclaimer');
const recommend = require('../scripts/recommend-design');
const palette = require('../scripts/build-palette');
const plan = require('../scripts/propose-floor-plan');
const budgetScript = require('../scripts/estimate-budget');
const audit = require('../scripts/audit-room');
const moodBoardScript = require('../scripts/build-mood-board');
const seed = require('../scripts/seed-references');

const REGISTRY_PATH = path.resolve(__dirname, '..', 'tools', 'registry.json');
const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));

function validateAgainst(name, data) {
  const advisor = registry.advisors[name];
  if (!advisor) throw new Error(`Unknown advisor: ${name}`);
  return validate.validateAgainstDefinition(data, advisor.outputSchema, registry);
}

loadConfig.clearCache();

runner.test('config/defaults.json validates against schema', () => {
  const data = loadConfig.get('defaults');
  const schemaDoc = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'config', 'schema.json'), 'utf8'));
  const result = validate.validateAgainstDefinition(data, schemaDoc.definitions.Defaults, schemaDoc);
  runner.assertTruthy(result.ok, 'defaults.json must validate');
});

runner.test('config/style-catalog.json contains at least 12 styles', () => {
  const styles = loadConfig.get('styles').styles;
  runner.assertTruthy(styles.length >= 12, `expected >= 12 styles, got ${styles.length}`);
});

runner.test('config/design-profiles.json contains at least 8 profiles', () => {
  const profiles = loadConfig.get('profiles').profiles;
  runner.assertTruthy(profiles.length >= 8, `expected >= 8 profiles, got ${profiles.length}`);
});

runner.test('every style fingerprint has required fields', () => {
  const styles = loadConfig.get('styles').styles;
  styles.forEach((s) => {
    runner.assertTruthy(s.id && s.label, 'style must have id and label');
    runner.assertTruthy(Array.isArray(s.materials) && s.materials.length >= 3, `${s.id} materials array too small`);
    runner.assertTruthy(Array.isArray(s.keyPieces) && s.keyPieces.length >= 3, `${s.id} keyPieces array too small`);
    runner.assertTruthy(Array.isArray(s.avoid) && s.avoid.length >= 1, `${s.id} avoid array too small`);
  });
});

runner.test('mcdm.weightedSum ranks options by weighted score', () => {
  const result = mcdm.weightedSum({
    criteria: [
      { id: 'aesthetics', label: 'Aesthetics', weight: 0.4 },
      { id: 'function', label: 'Function', weight: 0.3 },
      { id: 'budget', label: 'Budget', weight: 0.3 }
    ],
    options: [
      { id: 'o1', label: 'One', scores: { aesthetics: 1, function: 0.5, budget: 0.5 } },
      { id: 'o2', label: 'Two', scores: { aesthetics: 0, function: 1, budget: 1 } }
    ]
  });
  runner.assertAlmostEqual(result.ranked[0].score, 0.7, 1e-6, 'o1 should win');
  runner.assertEqual(result.ranked[0].id, 'o1', 'o1 should rank first');
  runner.assertEqual(result.ranked[0].rank, 1, 'top rank should be 1');
});

runner.test('mcdm.weightedSum rejects weights not summing to 1', () => {
  runner.expectThrow(() => mcdm.weightedSum({
    criteria: [
      { id: 'a', label: 'A', weight: 0.5 },
      { id: 'b', label: 'B', weight: 0.6 }
    ],
    options: [
      { id: 'o1', label: 'One', scores: { a: 1, b: 0 } },
      { id: 'o2', label: 'Two', scores: { a: 0, b: 1 } }
    ]
  }), 'must sum to 1');
});

runner.test('color.hexToRgb parses 6-char hex', () => {
  runner.assertEqual(color.hexToRgb('#F5EFE7'), { r: 245, g: 239, b: 231 });
});

runner.test('color.shiftLightness darkens and lightens', () => {
  const original = '#F5EFE7';
  const darker = color.shiftLightness(original, -0.2);
  const lighter = color.shiftLightness(original, 0.05);
  runner.assertTruthy(color.estimateLrv(darker) < color.estimateLrv(original), 'darker should have lower LRV');
  runner.assertTruthy(color.estimateLrv(lighter) > color.estimateLrv(original), 'lighter should have higher LRV');
});

runner.test('color.complementaryHex rotates hue 180', () => {
  const result = color.complementaryHex('#3D7B86');
  runner.assertTruthy(result.startsWith('#'), 'complementary hex should start with #');
});

runner.test('color.warmVsCool classifies correctly', () => {
  runner.assertEqual(color.warmVsCool('#F5EFE7'), 'warm');
  runner.assertEqual(color.warmVsCool('#3D7B86'), 'cool');
});

runner.test('color.estimateLrv returns percent value', () => {
  const lrv = color.estimateLrv('#FFFFFF');
  runner.assertAlmostEqual(lrv, 100, 0.5, 'white LRV ~ 100');
});

runner.test('color.buildScheme produces 3 tokens for all 5 scheme types', () => {
  ['monochromatic', 'analogous', 'complementary', 'split-complementary', 'triadic'].forEach((scheme) => {
    const result = color.buildScheme('#3D7B86', scheme);
    runner.assertTruthy(result.dominant && result.secondary && result.accent, `${scheme} must produce 3 tokens`);
  });
});

runner.test('budget.allocate produces three tiers summing to total', () => {
  const result = budget.allocate({ totalAmount: 3000, currency: 'USD', roomFunction: 'living room' });
  runner.assertEqual(result.tiers.length, 3);
  const sum = result.tiers.reduce((acc, t) => acc + t.amount, 0);
  runner.assertAlmostEqual(sum, 3000, 0.5, 'tier sums should equal total');
});

runner.test('budget.allocate rejects negative total', () => {
  runner.expectThrow(() => budget.allocate({ totalAmount: -1, currency: 'USD', roomFunction: 'x' }));
});

runner.test('floorPlan.fitsWalkway detects tight rooms', () => {
  const result = floorPlan.fitsWalkway({ widthM: 0.6, lengthM: 5 }, 0.9);
  runner.assertEqual(result.status, 'warning');
});

runner.test('floorPlan.proposeLayout generates zones for multi-function rooms', () => {
  const layout = floorPlan.proposeLayout({
    room: { widthM: 4, lengthM: 5, windowPositions: ['north'] },
    requiredFunctions: ['relax', 'dine', 'work']
  });
  runner.assertEqual(layout.zones.length, 3);
  runner.assertEqual(layout.clearanceCheck.status, 'ok');
});

runner.test('moodBoard.buildMoodBoard returns palette and materials', () => {
  const board = moodBoard.buildMoodBoard({
    styleLabel: 'Mid-Century Modern',
    dominantColors: [{ id: 'oat', label: 'Oat', hex: '#D9C9AE' }],
    materials: ['walnut', 'boucle'],
    decorDensity: 'balanced'
  });
  runner.assertTruthy(board.palette.length === 1);
  runner.assertTruthy(board.materials.length === 2);
  runner.assertTruthy(board.patterns.length >= 1);
});

runner.test('disclaimer.attach adds standing disclaimer', () => {
  const result = disclaimer.attach({ foo: 'bar' });
  runner.assertTruthy(result.disclaimer && result.disclaimer.length > 50, 'disclaimer must be present');
});

runner.test('recommend.recommendStyle returns primary + secondary', () => {
  const result = recommend.recommendStyle({
    profile: { household: ['solo'], functions: ['sleep', 'work'], constraints: ['renter-no-paint', 'low-light'] },
    preferences: { warmAffinity: 0.6, decorDensity: 'balanced', statedStyleIds: ['scandinavian'] }
  });
  runner.assertTruthy(result.primary.id, 'primary.id required');
  runner.assertTruthy(result.secondary.id, 'secondary.id required');
  runner.assertTruthy(Array.isArray(result.adaptation), 'adaptation must be array');
});

runner.test('recommend.recommendMaterials returns flooring material recommendations', () => {
  const result = recommend.recommendMaterials({
    styleId: 'scandinavian',
    surface: 'flooring',
    durabilityNeed: 'high-traffic-pets-kids',
    vocPreference: 'low-voc-required'
  });
  runner.assertTruthy(result.recommendations.length >= 1);
  runner.assertTruthy(result.recommendations[0].durabilityNote, 'durabilityNote required');
});

runner.test('palette.buildPalette returns 60-30-10 with LRV guidance', () => {
  const result = palette.buildPalette({
    styleId: 'scandinavian',
    roomFunction: 'sleep',
    lightCondition: 'low-light',
    warmAffinity: 0.6
  });
  runner.assertTruthy(result.dominant && result.secondary && result.accent);
  runner.assertTruthy(result.lrvGuidance && typeof result.lrvGuidance.dominant === 'number');
  runner.assertTruthy(['warm', 'cool', 'neutral'].indexOf(result.finishTone) !== -1);
  runner.assertTruthy(['monochromatic', 'analogous', 'complementary', 'split-complementary', 'triadic'].indexOf(result.scheme) !== -1);
});

runner.test('palette.buildPalette rejects unknown style', () => {
  runner.expectThrow(() => palette.buildPalette({ styleId: 'made-up', roomFunction: 'sleep', lightCondition: 'neutral' }));
});

runner.test('plan.proposeFloorPlan returns validated layout', () => {
  const result = plan.proposeFloorPlan({
    room: { widthM: 4, lengthM: 5, windowPositions: ['north'], doorPositions: ['south'] },
    requiredFunctions: ['relax', 'dine'],
    mustIncludePieces: ['sofa', 'table']
  });
  runner.assertTruthy(result.focalPoint);
  runner.assertTruthy(result.zones.length === 2);
  runner.assertTruthy(result.clearanceCheck);
  runner.assertTruthy(result.disclaimer);
});

runner.test('plan.proposeLighting returns three layers with Kelvin and lumens', () => {
  const result = plan.proposeLighting({
    roomAreaSqm: 16,
    roomFunction: 'relax',
    renterConstraint: true,
    circadianPriority: true
  });
  runner.assertEqual(result.layers.length, 3);
  result.layers.forEach((l) => {
    runner.assertTruthy(l.kelvin >= 2200 && l.kelvin <= 6500, 'Kelvin in range');
    runner.assertTruthy(l.approximateLumens >= 100, 'lumens >= 100');
    runner.assertTruthy(l.cri >= 90, 'CRI >= 90');
  });
  runner.assertTruthy(result.controlStrategy);
  runner.assertTruthy(result.renterFriendlyNote);
});

runner.test('budgetScript.estimateBudget returns tiered output', () => {
  const result = budgetScript.estimateBudget({
    roomFunction: 'living room',
    totalAmount: 3000,
    currency: 'USD'
  });
  runner.assertEqual(result.tiers.length, 3);
  runner.assertTruthy(['within-budget', 'over-budget', 'under-budget'].indexOf(result.affordabilityFlag) !== -1);
});

runner.test('audit.auditRoom produces findings and prioritized list', () => {
  const result = audit.auditRoom({
    roomFunction: 'living room',
    observations: [
      { dimension: 'balance', note: 'all on one wall', severity: 'warning' },
      { dimension: 'lighting', note: 'single ceiling fixture', severity: 'critical' }
    ]
  });
  runner.assertEqual(result.findings.length, 2);
  runner.assertTruthy(result.prioritized.length >= 1);
});

runner.test('audit.auditAccessibility produces aging-in-place checklist', () => {
  const result = audit.auditAccessibility({ scope: ['aging-in-place', 'low-vision'], roomFunction: 'bath' });
  runner.assertTruthy(result.checklist.length >= 3);
  const ids = result.checklist.map((c) => c.id);
  runner.assertTruthy(ids.indexOf('lever-handles') !== -1);
});

runner.test('audit.auditSustainability returns known surfaces', () => {
  const result = audit.auditSustainability({ surfaces: ['paint', 'flooring', 'lighting'] });
  runner.assertEqual(result.recommendations.length, 3);
});

runner.test('moodBoardScript.buildMoodBoard attaches disclaimer', () => {
  const result = moodBoardScript.buildMoodBoard(fixtures.buildMoodBoardInput());
  runner.assertTruthy(result.disclaimer);
});

runner.test('recommend.recommendDesign returns full structured output', () => {
  const input = fixtures.recommendDesignInput();
  const result = recommend.recommendDesign(input);
  runner.assertTruthy(result.advisory.length >= 1);
  runner.assertTruthy(result.style && result.style.primary.id);
  runner.assertTruthy(result.layout && result.layout.zones.length >= 1);
  runner.assertTruthy(result.materials && result.materials.recommendations.length >= 1);
  runner.assertTruthy(result.budget && result.budget.tiers.length === 3);
  runner.assertTruthy(result.disclaimer);
});

runner.test('recommend.recommendDesign validates style output against schema', () => {
  const input = fixtures.recommendDesignInput();
  const result = recommend.recommendDesign(input);
  const v = validateAgainst('style-advisor', result.style);
  runner.assertTruthy(v.ok, `style output must validate: ${(v.errors || []).join('; ')}`);
});

runner.test('recommend.recommendDesign validates layout output against schema', () => {
  const input = fixtures.recommendDesignInput();
  const result = recommend.recommendDesign(input);
  const v = validateAgainst('space-planning-advisor', result.layout);
  runner.assertTruthy(v.ok, `layout output must validate: ${(v.errors || []).join('; ')}`);
});

runner.test('recommend.recommendDesign validates budget output against schema', () => {
  const input = fixtures.recommendDesignInput();
  const result = recommend.recommendDesign(input);
  const v = validateAgainst('budget-advisor', result.budget);
  runner.assertTruthy(v.ok, `budget output must validate: ${(v.errors || []).join('; ')}`);
});

runner.test('seed.seed writes cache files', () => {
  loadConfig.clearCache();
  const index = seed.seed();
  runner.assertTruthy(index.styleCount >= 12);
  runner.assertTruthy(index.profileCount >= 8);
  runner.assertTruthy(fs.existsSync(index.cacheDir));
});

runner.test('CLI: build-palette.js runs end-to-end', () => {
  const inputPath = path.resolve(__dirname, '..', 'examples', 'build-palette.input.json');
  const out = execSync(`node "${path.resolve(__dirname, '..', 'scripts', 'build-palette.js')}" "${inputPath}"`).toString();
  const parsed = JSON.parse(out);
  runner.assertTruthy(parsed.dominant && parsed.dominant.hex.startsWith('#'));
});

runner.test('CLI: estimate-budget.js runs end-to-end', () => {
  const inputPath = path.resolve(__dirname, '..', 'examples', 'estimate-budget.input.json');
  const out = execSync(`node "${path.resolve(__dirname, '..', 'scripts', 'estimate-budget.js')}" "${inputPath}"`).toString();
  const parsed = JSON.parse(out);
  runner.assertEqual(parsed.tiers.length, 3);
});

runner.test('CLI: audit-room.js accessibility runs end-to-end', () => {
  const inputPath = path.resolve(__dirname, '..', 'examples', 'audit-accessibility.input.json');
  const scriptPath = path.resolve(__dirname, '..', 'scripts', 'audit-room.js');
  const out = execSync(`node "${scriptPath}" accessibility "${inputPath}"`).toString();
  const parsed = JSON.parse(out);
  runner.assertTruthy(parsed.checklist.length >= 1);
});

runner.test('No TODO/FIXME/placeholder tokens in scripts/', () => {
  const scriptDir = path.resolve(__dirname, '..', 'scripts');
  function walk(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (entry.name.endsWith('.js')) out.push(full);
    }
    return out;
  }
  const files = walk(scriptDir);
  const bad = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    ['TODO', 'FIXME', 'XXX', 'placeholder', 'stub return'].forEach((token) => {
      if (content.indexOf(token) !== -1) bad.push(`${file}: contains '${token}'`);
    });
  }
  runner.assertEqual(bad, [], `unexpected placeholder tokens: ${bad.join('; ')}`);
});

const citations = require('../scripts/lib/citations');
const ebd = require('../scripts/recommend-ebd');
const biophilic = require('../scripts/recommend-biophilic');

runner.test('citations.forAdvisor returns the expected entries for color-palette-advisor', () => {
  const list = citations.forAdvisor('color-palette-advisor');
  runner.assertTruthy(Array.isArray(list) && list.length >= 3, 'should return at least 3 citations');
  runner.assertTruthy(list.every((c) => c.id && c.author && c.year && c.title && c.venue), 'every citation must be fully populated');
});

runner.test('citations.attach adds citations + bibliography to a response', () => {
  const attached = citations.attach({ foo: 'bar' }, 'color-palette-advisor');
  runner.assertEqual(attached.foo, 'bar');
  runner.assertTruthy(Array.isArray(attached.citations) && attached.citations.length > 0, 'citations id list should be non-empty');
  runner.assertTruthy(Array.isArray(attached.citationsBibliography) && attached.citationsBibliography.length === attached.citations.length, 'bibliography length must match');
});

runner.test('citations.attach throws on unknown id', () => {
  runner.expectThrow(() => citations.attach({ foo: 'bar' }, 'color-palette-advisor', ['does-not-exist-9999']), 'Unknown citation id');
});

runner.test('buildPalette attaches color-palette-advisor citations to output', () => {
  loadConfig.clearCache();
  const result = palette.buildPalette({
    styleId: 'scandinavian',
    roomFunction: 'sleep',
    lightCondition: 'neutral'
  });
  runner.assertTruthy(Array.isArray(result.citations) && result.citations.length > 0, 'palette output must carry citations');
  runner.assertTruthy(result.citationsBibliography && result.citationsBibliography.length === result.citations.length);
  runner.assertTruthy(result.citations.every((id) => typeof id === 'string'), 'citation entries must be id strings');
});

runner.test('recommendEbd returns interventions for sleep + recovery outcomes', () => {
  const result = ebd.recommendEbd({
    roomFunction: 'sleep',
    population: ['older-adult'],
    targetOutcomes: ['sleep-quality', 'stress-reduction']
  });
  runner.assertTruthy(result.recommendations.length >= 1);
  runner.assertTruthy(result.recommendations.every((r) => r.id && r.label && r.pattern && r.evidence));
  runner.assertTruthy(result.mappedOutcomes.indexOf('sleep-quality') !== -1 || result.mappedOutcomes.indexOf('stress-reduction') !== -1);
  runner.assertTruthy(Array.isArray(result.citations) && result.citations.length > 0, 'EBD output must carry citations');
  runner.assertTruthy(result.disclaimer, 'EBD output must carry disclaimer');
});

runner.test('recommendEbd throws on unknown roomFunction', () => {
  runner.expectThrow(() => ebd.recommendEbd({ roomFunction: 'sunbathing' }), 'unknown roomFunction');
});

runner.test('recommendEbd validates output against schema', () => {
  const result = ebd.recommendEbd({ roomFunction: 'work', targetOutcomes: ['cognitive-function'] });
  const v = validateAgainst('evidence-based-design-advisor', result);
  runner.assertTruthy(v.ok, `EBD output must validate: ${(v.errors || []).join('; ')}`);
});

runner.test('recommendBiophilic returns patterns filtered by setting and budget', () => {
  const result = biophilic.recommendBiophilic({
    setting: 'home',
    budget: 'low',
    exposureTarget: 'direct'
  });
  runner.assertTruthy(result.recommendations.length >= 1);
  runner.assertTruthy(result.recommendations.every((r) => r.id && r.pattern && r.tier && r.cost));
  runner.assertTruthy(result.exposurePlan.length >= 1);
  runner.assertTruthy(Array.isArray(result.citations) && result.citations.length > 0, 'biophilic output must carry citations');
});

runner.test('recommendBiophilic throws on unknown setting', () => {
  runner.expectThrow(() => biophilic.recommendBiophilic({ setting: 'treehouse' }), 'unknown setting');
});

runner.test('recommendBiophilic validates output against schema', () => {
  const result = biophilic.recommendBiophilic({ setting: 'office', budget: 'medium' });
  const v = validateAgainst('biophilic-design-advisor', result);
  runner.assertTruthy(v.ok, `biophilic output must validate: ${(v.errors || []).join('; ')}`);
});

runner.test('CLI: recommend-ebd.js runs end-to-end', () => {
  const inputPath = path.resolve(__dirname, '..', 'examples', 'recommend-ebd.input.json');
  const scriptPath = path.resolve(__dirname, '..', 'scripts', 'recommend-ebd.js');
  const out = execSync(`node "${scriptPath}" "${inputPath}"`).toString();
  const parsed = JSON.parse(out);
  runner.assertTruthy(parsed.recommendations.length >= 1);
  runner.assertTruthy(parsed.citations && parsed.citations.length > 0);
});

runner.test('CLI: recommend-biophilic.js runs end-to-end', () => {
  const inputPath = path.resolve(__dirname, '..', 'examples', 'recommend-biophilic.input.json');
  const scriptPath = path.resolve(__dirname, '..', 'scripts', 'recommend-biophilic.js');
  const out = execSync(`node "${scriptPath}" "${inputPath}"`).toString();
  const parsed = JSON.parse(out);
  runner.assertTruthy(parsed.recommendations.length >= 1);
  runner.assertTruthy(parsed.citations && parsed.citations.length > 0);
});

runner.test('registry.advisors includes evidence-based-design-advisor and biophilic-design-advisor', () => {
  runner.assertTruthy(registry.advisors['evidence-based-design-advisor'], 'EBD advisor must be registered');
  runner.assertTruthy(registry.advisors['biophilic-design-advisor'], 'biophilic advisor must be registered');
  runner.assertTruthy(registry.advisorOrder.indexOf('evidence-based-design-advisor') !== -1, 'advisorOrder must include EBD');
  runner.assertTruthy(registry.advisorOrder.indexOf('biophilic-design-advisor') !== -1, 'advisorOrder must include biophilic');
});

runner.summary();
