'use strict';

const path = require('path');
const fs = require('fs');

const runner = require('./lib/runner');
const fixtures = require('./lib/fixtures');
const recommend = require('../scripts/recommend-design');
const palette = require('../scripts/build-palette');
const plan = require('../scripts/propose-floor-plan');
const budget = require('../scripts/estimate-budget');
const audit = require('../scripts/audit-room');

const ITERATIONS = parseInt(process.env.BENCH_ITERATIONS || '50', 10);

function bench(label, fn) {
  const start = process.hrtime.bigint();
  for (let i = 0; i < ITERATIONS; i += 1) fn();
  const end = process.hrtime.bigint();
  const totalMs = Number(end - start) / 1e6;
  const avgMs = totalMs / ITERATIONS;
  process.stdout.write(`bench: ${label} - ${ITERATIONS} iterations, avg ${avgMs.toFixed(3)}ms\n`);
  return avgMs;
}

runner.test('benchmark: recommendDesign runs in under 50ms average per call', () => {
  const input = fixtures.recommendDesignInput();
  const avg = bench('recommendDesign', () => recommend.recommendDesign(input));
  runner.assertTruthy(avg < 50, `recommendDesign too slow: ${avg}ms`);
});

runner.test('benchmark: buildPalette runs in under 20ms average per call', () => {
  const input = fixtures.buildPaletteInput();
  const avg = bench('buildPalette', () => palette.buildPalette(input));
  runner.assertTruthy(avg < 20, `buildPalette too slow: ${avg}ms`);
});

runner.test('benchmark: proposeFloorPlan runs in under 20ms average per call', () => {
  const input = fixtures.proposeFloorPlanInput();
  const avg = bench('proposeFloorPlan', () => plan.proposeFloorPlan(input));
  runner.assertTruthy(avg < 20, `proposeFloorPlan too slow: ${avg}ms`);
});

runner.test('benchmark: proposeLighting runs in under 20ms average per call', () => {
  const input = fixtures.proposeLightingInput();
  const avg = bench('proposeLighting', () => plan.proposeLighting(input));
  runner.assertTruthy(avg < 20, `proposeLighting too slow: ${avg}ms`);
});

runner.test('benchmark: estimateBudget runs in under 20ms average per call', () => {
  const input = fixtures.estimateBudgetInput();
  const avg = bench('estimateBudget', () => budget.estimateBudget(input));
  runner.assertTruthy(avg < 20, `estimateBudget too slow: ${avg}ms`);
});

runner.test('benchmark: auditRoom runs in under 20ms average per call', () => {
  const input = fixtures.auditRoomInput();
  const avg = bench('auditRoom', () => audit.auditRoom(input));
  runner.assertTruthy(avg < 20, `auditRoom too slow: ${avg}ms`);
});

runner.test('reproducibility: same input produces identical palette twice', () => {
  const input = fixtures.buildPaletteInput();
  const r1 = palette.buildPalette(input);
  const r2 = palette.buildPalette(input);
  runner.assertEqual(JSON.stringify(r1), JSON.stringify(r2));
});

runner.test('reproducibility: same input produces identical layout twice', () => {
  const input = fixtures.proposeFloorPlanInput();
  const r1 = plan.proposeFloorPlan(input);
  const r2 = plan.proposeFloorPlan(input);
  runner.assertEqual(JSON.stringify(r1), JSON.stringify(r2));
});

runner.summary();
