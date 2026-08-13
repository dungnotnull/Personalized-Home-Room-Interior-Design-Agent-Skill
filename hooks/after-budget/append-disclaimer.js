'use strict';

function appendDisclaimer(ctx) {
  if (!ctx || !ctx.input || !ctx.input.result) {
    throw new Error('append-disclaimer: ctx.input.result is required.');
  }
  const result = ctx.input.result;
  const note = `Affordability flag: ${result.affordabilityFlag}. Prices and item splits are illustrative; verify current local pricing before purchase.`;
  if (Array.isArray(result.notes)) {
    result.notes.push(note);
  } else {
    result.notes = [note];
  }
  ctx.state.budgetDisclaimerAppended = true;
  return ctx;
}

module.exports = { default: appendDisclaimer, run: appendDisclaimer };
