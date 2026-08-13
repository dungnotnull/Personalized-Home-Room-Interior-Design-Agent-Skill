'use strict';

function normalizeBudgetBrief(ctx) {
  if (!ctx || !ctx.input || typeof ctx.input !== 'object') {
    throw new Error('normalize-budget-brief: ctx.input is required.');
  }
  const brief = { ...ctx.input };
  if (typeof brief.totalAmount !== 'number' || brief.totalAmount <= 0) {
    throw new Error('normalize-budget-brief: totalAmount must be a positive number.');
  }
  if (typeof brief.currency !== 'string' || brief.currency.length !== 3) {
    brief.currency = 'USD';
  }
  if (typeof brief.roomFunction !== 'string' || brief.roomFunction.length === 0) {
    throw new Error('normalize-budget-brief: roomFunction is required.');
  }
  brief.essentialsPct = Number.isFinite(brief.essentialsPct) ? brief.essentialsPct : 0.65;
  brief.upgradesPct = Number.isFinite(brief.upgradesPct) ? brief.upgradesPct : 0.25;
  brief.splurgePct = Number.isFinite(brief.splurgePct) ? brief.splurgePct : 0.10;
  const sum = brief.essentialsPct + brief.upgradesPct + brief.splurgePct;
  if (Math.abs(sum - 1) > 1e-6) {
    if (sum <= 0) {
      brief.essentialsPct = 0.65;
      brief.upgradesPct = 0.25;
      brief.splurgePct = 0.10;
    } else {
      brief.essentialsPct = brief.essentialsPct / sum;
      brief.upgradesPct = brief.upgradesPct / sum;
      brief.splurgePct = brief.splurgePct / sum;
    }
    ctx.warnings.push({ at: new Date().toISOString(), message: 'Tier percentages were auto-normalized to sum 1.0.' });
  }
  ctx.input = brief;
  return ctx;
}

module.exports = { default: normalizeBudgetBrief, run: normalizeBudgetBrief };
