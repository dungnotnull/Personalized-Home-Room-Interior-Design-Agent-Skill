'use strict';

const loadConfig = require('../../scripts/lib/load-config');

function validateClearances(ctx) {
  if (!ctx || !ctx.input || !ctx.input.result) {
    throw new Error('validate-clearances: ctx.input.result is required.');
  }
  const result = ctx.input.result;
  if (!result.clearanceCheck) return ctx;

  const cfg = loadConfig.get('defaults').clearances;
  const primaryRequired = cfg.primaryWalkwayM;

  const minObserved = (result.trafficFlowPaths || []).reduce((min, p) => Math.min(min, p.clearanceM), Infinity);
  if (minObserved < primaryRequired) {
    ctx.warnings.push({ at: new Date().toISOString(), message: `Walkway clearance ${minObserved}m below primary required ${primaryRequired}m.` });
  }

  if (result.clearanceCheck.status === 'fail' || result.clearanceCheck.status === 'warning') {
    (result.clearanceCheck.violations || []).forEach((v) => {
      ctx.warnings.push({ at: new Date().toISOString(), message: `Clearance violation: ${v}` });
    });
  }
  ctx.state.clearancesValidated = true;
  return ctx;
}

module.exports = { default: validateClearances, run: validateClearances };
