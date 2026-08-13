'use strict';

function checkConstraints(ctx) {
  if (!ctx || !ctx.input || typeof ctx.input !== 'object') {
    throw new Error('check-constraints: ctx.input is required.');
  }
  const input = ctx.input;
  const room = input.room || {};
  if (typeof room.widthM !== 'number' || typeof room.lengthM !== 'number') {
    throw new Error('check-constraints: room.widthM and room.lengthM are required numbers.');
  }
  if (room.widthM <= 0 || room.lengthM <= 0) {
    throw new Error('check-constraints: room dimensions must be positive.');
  }
  if (room.widthM < 1.2 || room.lengthM < 1.2) {
    ctx.warnings.push({ at: new Date().toISOString(), message: 'Room is below 1.2m in one dimension; layout will be tight.' });
  }
  if (!Array.isArray(input.requiredFunctions) || input.requiredFunctions.length === 0) {
    throw new Error('check-constraints: requiredFunctions must be a non-empty array.');
  }
  ctx.state.constraintChecked = true;
  return ctx;
}

module.exports = { default: checkConstraints, run: checkConstraints };
