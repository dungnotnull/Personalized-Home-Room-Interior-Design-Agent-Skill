'use strict';

const path = require('path');
const fs = require('fs');

const runner = require('./lib/runner');
const dispatcher = require('../hooks/lib/dispatcher');
const parseContext = require('../hooks/before-recommend/parse-context');
const attachDisclaimer = require('../hooks/after-recommend/attach-disclaimer');
const validateSchema = require('../hooks/after-recommend/validate-schema');
const normalizePalette = require('../hooks/before-palette/normalize-palette-brief');
const appendColorTheory = require('../hooks/after-palette/append-color-theory');
const checkConstraints = require('../hooks/before-plan/check-constraints');
const validateClearances = require('../hooks/after-plan/validate-clearances');
const normalizeBudget = require('../hooks/before-budget/normalize-budget-brief');
const appendBudgetDisclaimer = require('../hooks/after-budget/append-disclaimer');
const handleError = require('../hooks/on-error/handle-error');
const emitState = require('../hooks/on-state-change/emit-state');
const contextLib = require('../hooks/lib/context');
const errorsLib = require('../hooks/lib/errors');
const loadConfig = require('../scripts/lib/load-config');
const recommend = require('../scripts/recommend-design');
const paletteScript = require('../scripts/build-palette');

loadConfig.clearCache();

runner.test('registry.json parses and lists every event', () => {
  const reg = dispatcher.loadRegistry();
  ['before-recommend', 'after-recommend', 'before-palette', 'after-palette', 'before-plan', 'after-plan', 'before-budget', 'after-budget', 'on-error', 'on-state-change']
    .forEach((e) => runner.assertTruthy(reg.events[e], `event ${e} must be registered`));
});

runner.test('parse-context extracts renter / lowVoc / structuralAllowed flags', () => {
  const ctx = contextLib.makeContext({
    profile: { household: ['solo'], functions: ['sleep'], constraints: ['renter-no-paint', 'low-voc-required'] }
  });
  const result = parseContext.default(ctx);
  runner.assertTruthy(result.state.renter);
  runner.assertTruthy(result.state.lowVoc);
  runner.assertTruthy(result.state.structuralAllowed === false);
});

runner.test('parse-context rejects empty functions', () => {
  const ctx = contextLib.makeContext({ profile: { household: [], functions: [] } });
  runner.expectThrow(() => parseContext.default(ctx));
});

runner.test('attach-disclaimer adds disclaimer field when missing', () => {
  const ctx = contextLib.makeContext({ result: { foo: 'bar' } });
  const result = attachDisclaimer.default(ctx);
  runner.assertTruthy(result.input.result.disclaimer);
});

runner.test('attach-disclaimer is idempotent', () => {
  const ctx = contextLib.makeContext({ result: { disclaimer: 'preset' } });
  const result = attachDisclaimer.default(ctx);
  runner.assertEqual(result.input.result.disclaimer, 'preset');
});

runner.test('validate-schema passes for valid recommend output', () => {
  const input = {
    profile: { household: ['solo'], functions: ['sleep', 'work'], constraints: ['renter-no-paint'] },
    preferences: { statedStyleIds: ['scandinavian'], warmAffinity: 0.6 },
    room: { widthM: 3, lengthM: 4, windowPositions: ['north'] },
    requiredFunctions: ['sleep', 'work'],
    budget: { roomFunction: 'living room', totalAmount: 3000, currency: 'USD' }
  };
  const design = recommend.recommendDesign(input);
  const ctx = contextLib.makeContext({ result: design });
  const r = validateSchema.default(ctx);
  runner.assertTruthy(r.state.schemaValidated);
});

runner.test('normalize-palette-brief rejects unknown style', () => {
  const ctx = contextLib.makeContext({ styleId: 'unknown', roomFunction: 'sleep' });
  runner.expectThrow(() => normalizePalette.default(ctx));
});

runner.test('normalize-palette-brief defaults warmAffinity', () => {
  const ctx = contextLib.makeContext({ styleId: 'scandinavian', roomFunction: 'sleep' });
  const result = normalizePalette.default(ctx);
  runner.assertEqual(result.input.warmAffinity, 0.5);
});

runner.test('append-color-theory adds a note to palette output', () => {
  const ctx = contextLib.makeContext({ result: paletteScript.buildPalette({ styleId: 'scandinavian', roomFunction: 'sleep', lightCondition: 'low-light' }) });
  const before = (ctx.input.result.notes || []).length;
  const result = appendColorTheory.default(ctx);
  runner.assertTruthy((result.input.result.notes || []).length > before);
});

runner.test('check-constraints rejects missing room', () => {
  const ctx = contextLib.makeContext({ requiredFunctions: ['relax'] });
  runner.expectThrow(() => checkConstraints.default(ctx));
});

runner.test('check-constraints warns on very small rooms', () => {
  const ctx = contextLib.makeContext({ room: { widthM: 1, lengthM: 1.2 }, requiredFunctions: ['relax'] });
  const result = checkConstraints.default(ctx);
  runner.assertTruthy(result.warnings.length >= 1, 'small room should warn');
});

runner.test('validate-clearances warns when below primary walkway', () => {
  const layout = require('../scripts/lib/floor-plan').proposeLayout({
    room: { widthM: 0.6, lengthM: 5 },
    requiredFunctions: ['relax']
  });
  layout.clearanceCheck = { status: 'warning', violations: ['too tight'] };
  layout.trafficFlowPaths = [{ from: 'a', to: 'b', clearanceM: 0.5 }];
  const ctx = contextLib.makeContext({ result: layout });
  const result = validateClearances.default(ctx);
  runner.assertTruthy(result.warnings.length >= 1);
});

runner.test('normalize-budget-brief normalizes tier percentages', () => {
  const ctx = contextLib.makeContext({
    totalAmount: 1000,
    currency: 'USD',
    roomFunction: 'living room',
    essentialsPct: 0.65,
    upgradesPct: 0.25,
    splurgePct: 0.20
  });
  const result = normalizeBudget.default(ctx);
  const sum = result.input.essentialsPct + result.input.upgradesPct + result.input.splurgePct;
  runner.assertAlmostEqual(sum, 1.0, 1e-6);
});

runner.test('append-budget-disclaimer adds note', () => {
  const ctx = contextLib.makeContext({ result: { affordabilityFlag: 'within-budget' } });
  const result = appendBudgetDisclaimer.default(ctx);
  runner.assertTruthy(result.input.result.notes && result.input.result.notes.length === 1);
});

runner.test('on-error hook writes structured stderr', () => {
  const ctx = contextLib.makeContext({});
  contextLib.pushError(ctx, new Error('test'));
  handleError.default(ctx);
});

runner.test('on-state-change hook is a pure emission', () => {
  const ctx = { state: { event: 'before-recommend', hookPath: 'hooks/before-recommend/parse-context.js' } };
  const result = emitState.default(ctx);
  runner.assertEqual(result, ctx);
});

runner.test('dispatcher.dispatch runs before-recommend chain', () => {
  const ctx = dispatcher.dispatch('before-recommend', {
    profile: { household: ['solo'], functions: ['sleep'], constraints: ['renter-no-paint'] }
  });
  runner.assertTruthy(ctx.state.renter);
});

runner.test('dispatcher.dispatch runs after-recommend chain', () => {
  const design = recommend.recommendDesign({
    profile: { household: ['solo'], functions: ['sleep', 'work'], constraints: ['renter-no-paint'] },
    preferences: { statedStyleIds: ['scandinavian'], warmAffinity: 0.6 },
    room: { widthM: 3, lengthM: 4 },
    requiredFunctions: ['sleep', 'work'],
    budget: { roomFunction: 'living room', totalAmount: 3000, currency: 'USD' }
  });
  const ctx = dispatcher.dispatch('after-recommend', { result: design });
  runner.assertTruthy(ctx.state.schemaValidated);
  runner.assertTruthy(ctx.state.disclaimerAttached);
});

runner.test('dispatcher.dispatch runs before-palette + after-palette chain', () => {
  const ctx1 = dispatcher.dispatch('before-palette', { styleId: 'scandinavian', roomFunction: 'sleep' });
  const result = paletteScript.buildPalette(ctx1.input);
  ctx1.input.result = result;
  const ctx2 = dispatcher.dispatch('after-palette', ctx1.input);
  runner.assertTruthy(ctx2.state.colorTheoryAppended);
});

runner.test('dispatcher.dispatch runs before-budget + after-budget chain', () => {
  const ctx1 = dispatcher.dispatch('before-budget', { totalAmount: 1000, currency: 'USD', roomFunction: 'living room' });
  const result = require('../scripts/estimate-budget').estimateBudget(ctx1.input);
  ctx1.input.result = result;
  const ctx2 = dispatcher.dispatch('after-budget', ctx1.input);
  runner.assertTruthy(ctx2.state.budgetDisclaimerAppended);
});

runner.test('errors.isContinuable detects continuable errors', () => {
  const e = new errorsLib.ContinuableError('soft');
  runner.assertTruthy(errorsLib.isContinuable(e));
  const hard = new Error('hard');
  runner.assertTruthy(!errorsLib.isContinuable(hard));
});

runner.test('No TODO/placeholder tokens in hooks/', () => {
  const hooksDir = path.resolve(__dirname, '..', 'hooks');
  function walk(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (entry.name.endsWith('.js')) out.push(full);
    }
    return out;
  }
  const bad = [];
  for (const file of walk(hooksDir)) {
    const content = fs.readFileSync(file, 'utf8');
    ['TODO', 'FIXME', 'XXX', 'placeholder', 'stub return'].forEach((token) => {
      if (content.indexOf(token) !== -1) bad.push(`${file}: contains '${token}'`);
    });
  }
  runner.assertEqual(bad, [], `unexpected placeholder tokens: ${bad.join('; ')}`);
});

runner.summary();
