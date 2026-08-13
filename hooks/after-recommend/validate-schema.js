'use strict';

const fs = require('fs');
const path = require('path');
const validate = require('../../scripts/lib/validate');
const errorsLib = require('../lib/errors');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const REGISTRY_PATH = path.join(PROJECT_ROOT, 'tools', 'registry.json');

function loadRegistryDoc() {
  return JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
}

function validateSchema(ctx) {
  if (!ctx || !ctx.input || !ctx.input.result) {
    throw new errorsLib.HookError('validate-schema: ctx.input.result is required.', 'NO_RESULT');
  }
  const result = ctx.input.result;
  const registry = loadRegistryDoc();

  const advisory = result.advisory || [];
  if (!Array.isArray(advisory)) {
    throw new errorsLib.ValidationError('advisory must be an array.', ['advisory: not array']);
  }

  if (result.style) {
    const styleSchema = registry.advisors['style-advisor'].outputSchema;
    const r = validate.validateAgainstDefinition(result.style, styleSchema, registry);
    if (!r.ok) throw new errorsLib.ValidationError('style-advisor output failed validation.', r.errors);
  }

  if (result.layout) {
    const layoutSchema = registry.advisors['space-planning-advisor'].outputSchema;
    const r = validate.validateAgainstDefinition(result.layout, layoutSchema, registry);
    if (!r.ok) throw new errorsLib.ValidationError('space-planning-advisor output failed validation.', r.errors);
  }

  if (result.budget) {
    const budgetSchema = registry.advisors['budget-advisor'].outputSchema;
    const r = validate.validateAgainstDefinition(result.budget, budgetSchema, registry);
    if (!r.ok) throw new errorsLib.ValidationError('budget-advisor output failed validation.', r.errors);
  }

  if (result.personalization) {
    const pSchema = registry.advisors['personalization-advisor'].outputSchema;
    const r = validate.validateAgainstDefinition(result.personalization, pSchema, registry);
    if (!r.ok) throw new errorsLib.ValidationError('personalization-advisor output failed validation.', r.errors);
  }

  ctx.state.schemaValidated = true;
  return ctx;
}

module.exports = { default: validateSchema, run: validateSchema };
