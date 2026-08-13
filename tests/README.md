# tests/ — Test Suite

Zero-dependency Node.js test suite. Each file is standalone and runnable with `node tests/<file>.test.js`.

## Files

| File | What it covers |
|---|---|
| `lib/runner.js` | Minimal test runner with `test`, `assertEqual`, `assertTruthy`, `expectThrow`, `summary`. |
| `lib/fixtures.js` | Loads example inputs from `examples/`. |
| `scripts.test.js` | Tests every script + helper library, including end-to-end CLI runs and a TODO/placeholder scan. |
| `hooks.test.js` | Tests every hook + the dispatcher chain. |
| `research.test.js` | Verifies reference files exist, have substantive content, and mention required concepts. |
| `benchmark.js` | Performance + reproducibility benchmarks. |

## Run

```bash
node tests/scripts.test.js
node tests/hooks.test.js
node tests/research.test.js
node tests/benchmark.js
```

All four should report "All N tests passed" (or "# passed, 0 failed, N total").

## Tuning the benchmark

```bash
BENCH_ITERATIONS=200 node tests/benchmark.js
```

Defaults to 50 iterations per benchmarked function.
