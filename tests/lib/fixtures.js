'use strict';

const path = require('path');
const fs = require('fs');

const EXAMPLES_DIR = path.resolve(__dirname, '..', '..', 'examples');

function loadExample(filename) {
  const p = path.join(EXAMPLES_DIR, filename);
  if (!fs.existsSync(p)) throw new Error(`Example fixture not found: ${filename}`);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

const fixtures = {
  recommendDesignInput: () => loadExample('recommend-design.input.json'),
  buildPaletteInput: () => loadExample('build-palette.input.json'),
  proposeFloorPlanInput: () => loadExample('propose-floor-plan.input.json'),
  proposeLightingInput: () => loadExample('propose-lighting.input.json'),
  estimateBudgetInput: () => loadExample('estimate-budget.input.json'),
  auditRoomInput: () => loadExample('audit-room.input.json'),
  auditAccessibilityInput: () => loadExample('audit-accessibility.input.json'),
  auditSustainabilityInput: () => loadExample('audit-sustainability.input.json'),
  buildMoodBoardInput: () => loadExample('build-mood-board.input.json')
};

module.exports = fixtures;
