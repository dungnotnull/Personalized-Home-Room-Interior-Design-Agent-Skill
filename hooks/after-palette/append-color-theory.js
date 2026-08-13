'use strict';

function appendColorTheory(ctx) {
  if (!ctx || !ctx.input || !ctx.input.result) {
    throw new Error('append-color-theory: ctx.input.result is required.');
  }
  const result = ctx.input.result;
  const note = `Color theory: scheme '${result.scheme}'; finish tone '${result.finishTone}'. See references/color-theory.md.`;
  if (Array.isArray(result.notes)) {
    result.notes.push(note);
  } else {
    result.notes = [note];
  }
  ctx.state.colorTheoryAppended = true;
  return ctx;
}

module.exports = { default: appendColorTheory, run: appendColorTheory };
