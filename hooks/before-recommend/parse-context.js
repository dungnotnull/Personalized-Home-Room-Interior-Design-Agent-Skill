'use strict';

const loadConfig = require('../../scripts/lib/load-config');

function parseContext(ctx) {
  if (!ctx || !ctx.input || typeof ctx.input !== 'object') {
    throw new Error('parse-context: ctx.input must be an object.');
  }
  const input = ctx.input;
  const profile = input.profile || {};
  const household = Array.isArray(profile.household) ? profile.household : [];
  const functions = Array.isArray(profile.functions) ? profile.functions : [];
  const constraints = Array.isArray(profile.constraints) ? profile.constraints : [];

  if (household.length === 0) ctx.warnings.push({ at: new Date().toISOString(), message: 'No household supplied; assuming solo.' });
  if (functions.length === 0) throw new Error('parse-context: at least one room function is required.');

  const renter = constraints.indexOf('renter-no-paint') !== -1 || constraints.indexOf('renter-no-fixtures') !== -1;
  const lowVoc = constraints.indexOf('low-voc-required') !== -1;
  const structuralAllowed = constraints.indexOf('structural-changes-allowed') !== -1;

  ctx.state.profile = { household, functions, constraints };
  ctx.state.renter = renter;
  ctx.state.lowVoc = lowVoc;
  ctx.state.structuralAllowed = structuralAllowed;
  ctx.state.flags = loadConfig.get('flags').flags;
  return ctx;
}

module.exports = { default: parseContext, run: parseContext };
