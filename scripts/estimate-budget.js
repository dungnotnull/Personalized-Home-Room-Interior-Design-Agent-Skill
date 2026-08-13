'use strict';

const fs = require('fs');
const path = require('path');
const budgetLib = require('./lib/budget');
const disclaimer = require('./lib/disclaimer');
const citations = require('./lib/citations');
const logger = require('./lib/logger');

function estimateBudget(input) {
  const startedAt = Date.now();
  logger.info('estimateBudget.start', { total: input && input.totalAmount, currency: input && input.currency });
  const result = budgetLib.allocate({
    totalAmount: input.totalAmount,
    currency: input.currency,
    roomFunction: input.roomFunction,
    essentialsPct: input.essentialsPct,
    upgradesPct: input.upgradesPct,
    splurgePct: input.splurgePct
  });
  const elapsed = Date.now() - startedAt;
  logger.info('estimateBudget.complete', { flag: result.affordabilityFlag, elapsedMs: elapsed });
  return citations.attach(disclaimer.attach(result), 'budget-advisor');
}

function main(argv) {
  if (!Array.isArray(argv) || argv.length < 3) {
    process.stderr.write('Usage: node estimate-budget.js <path-to-input-json>\n');
    return 1;
  }
  const inputPath = path.resolve(argv[2]);
  if (!fs.existsSync(inputPath)) {
    process.stderr.write(`Input file not found: ${inputPath}\n`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = estimateBudget(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = {
  estimateBudget,
  main
};
