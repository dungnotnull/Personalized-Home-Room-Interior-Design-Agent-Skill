'use strict';

const loadConfig = require('../../scripts/lib/load-config');

function normalizePaletteBrief(ctx) {
  if (!ctx || !ctx.input || typeof ctx.input !== 'object') {
    throw new Error('normalize-palette-brief: ctx.input is required.');
  }
  const brief = { ...ctx.input };
  brief.styleId = typeof brief.styleId === 'string' ? brief.styleId.toLowerCase() : undefined;
  if (!brief.styleId) throw new Error('normalize-palette-brief: styleId is required.');

  const styles = loadConfig.get('styles').styles;
  if (!styles.some((s) => s.id === brief.styleId)) {
    throw new Error(`normalize-palette-brief: unknown styleId '${brief.styleId}'.`);
  }

  brief.roomFunction = typeof brief.roomFunction === 'string' ? brief.roomFunction : 'relax';
  brief.lightCondition = ['bright', 'neutral', 'low-light'].indexOf(brief.lightCondition) !== -1 ? brief.lightCondition : 'neutral';
  brief.warmAffinity = typeof brief.warmAffinity === 'number' && brief.warmAffinity >= 0 && brief.warmAffinity <= 1
    ? brief.warmAffinity
    : 0.5;

  ctx.input = brief;
  return ctx;
}

module.exports = { default: normalizePaletteBrief, run: normalizePaletteBrief };
