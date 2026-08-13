'use strict';

const disclaimer = require('../../scripts/lib/disclaimer');

function attachDisclaimer(ctx) {
  if (!ctx || !ctx.input || !ctx.input.result) {
    throw new Error('attach-disclaimer: ctx.input.result is required.');
  }
  const result = ctx.input.result;
  if (!result.disclaimer) {
    ctx.input.result = disclaimer.attach(result);
  }
  ctx.state.disclaimerAttached = true;
  return ctx;
}

module.exports = { default: attachDisclaimer, run: attachDisclaimer };
