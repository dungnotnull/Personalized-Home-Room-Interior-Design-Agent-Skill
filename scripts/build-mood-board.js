'use strict';

const fs = require('fs');
const path = require('path');
const moodBoardLib = require('./lib/mood-board');
const disclaimer = require('./lib/disclaimer');
const citations = require('./lib/citations');
const logger = require('./lib/logger');

function buildMoodBoard(input) {
  const startedAt = Date.now();
  logger.info('buildMoodBoard.start', { style: input && input.styleLabel });
  const board = moodBoardLib.buildMoodBoard(input);
  const elapsed = Date.now() - startedAt;
  logger.info('buildMoodBoard.complete', { palette: board.palette.length, elapsedMs: elapsed });
  return citations.attach(disclaimer.attach(board), 'style-advisor');
}

function main(argv) {
  if (!Array.isArray(argv) || argv.length < 3) {
    process.stderr.write('Usage: node build-mood-board.js <path-to-input-json>\n');
    return 1;
  }
  const inputPath = path.resolve(argv[2]);
  if (!fs.existsSync(inputPath)) {
    process.stderr.write(`Input file not found: ${inputPath}\n`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = buildMoodBoard(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = {
  buildMoodBoard,
  main
};
