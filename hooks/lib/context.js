'use strict';

function makeContext(input, options) {
  const ctx = {
    input: input || {},
    options: options || {},
    state: {},
    log: [],
    warnings: [],
    errors: []
  };
  return ctx;
}

function mergeContext(base, patch) {
  return {
    input: patch.input !== undefined ? patch.input : base.input,
    options: patch.options !== undefined ? { ...base.options, ...patch.options } : base.options,
    state: patch.state !== undefined ? { ...base.state, ...patch.state } : base.state,
    log: base.log.concat(patch.log || []),
    warnings: base.warnings.concat(patch.warnings || []),
    errors: base.errors.concat(patch.errors || [])
  };
}

function pushWarning(ctx, warning) {
  ctx.warnings.push({ at: new Date().toISOString(), message: warning });
  return ctx;
}

function pushLog(ctx, message, payload) {
  ctx.log.push({ at: new Date().toISOString(), message, payload });
  return ctx;
}

function pushError(ctx, error) {
  ctx.errors.push({ at: new Date().toISOString(), message: error.message || String(error) });
  return ctx;
}

module.exports = {
  makeContext,
  mergeContext,
  pushWarning,
  pushLog,
  pushError
};
