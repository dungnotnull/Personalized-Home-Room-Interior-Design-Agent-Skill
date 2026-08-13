'use strict';

let passed = 0;
let failed = 0;
const failures = [];

function assertEqual(actual, expected, message) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${message || 'assertEqual failed'}: expected ${e}, got ${a}.`);
  }
}

function assertTruthy(value, message) {
  if (!value) throw new Error(`${message || 'assertTruthy failed'}: value was ${value}.`);
}

function assertFalsy(value, message) {
  if (value) throw new Error(`${message || 'assertFalsy failed'}: value was ${value}.`);
}

function approxEqual(actual, expected, tolerance, message) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`${message || 'approxEqual failed'}: expected ${expected} +/- ${tolerance}, got ${actual}.`);
  }
}

function test(name, fn) {
  try {
    fn();
    passed += 1;
    process.stdout.write(`ok ${passed + failed} - ${name}\n`);
  } catch (err) {
    failed += 1;
    failures.push({ name, message: err.message, stack: err.stack });
    process.stdout.write(`not ok ${passed + failed} - ${name}\n`);
    process.stdout.write(`  ${err.message}\n`);
  }
}

async function asyncTest(name, fn) {
  try {
    await fn();
    passed += 1;
    process.stdout.write(`ok ${passed + failed} - ${name}\n`);
  } catch (err) {
    failed += 1;
    failures.push({ name, message: err.message, stack: err.stack });
    process.stdout.write(`not ok ${passed + failed} - ${name}\n`);
    process.stdout.write(`  ${err.message}\n`);
  }
}

function expectThrow(fn, message) {
  let threw = false;
  try {
    fn();
  } catch (err) {
    threw = true;
    if (message && err.message.indexOf(message) === -1) {
      throw new Error(`expected error containing '${message}', got '${err.message}'.`);
    }
  }
  if (!threw) {
    throw new Error(`${message || 'expected throw'}: function did not throw.`);
  }
}

function summary() {
  process.stdout.write(`\n# ${passed} passed, ${failed} failed, ${passed + failed} total\n`);
  if (failed > 0) {
    process.stdout.write(`\n# Failures:\n`);
    failures.forEach((f) => {
      process.stdout.write(`# - ${f.name}: ${f.message}\n`);
    });
    process.exit(1);
  }
}

module.exports = {
  test,
  asyncTest,
  expectThrow,
  assertEqual,
  assertTruthy,
  assertFalsy,
  approxEqual,
  assertAlmostEqual: approxEqual,
  summary,
  counts: () => ({ passed, failed, total: passed + failed })
};
