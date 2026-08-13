# Contributing

Thank you for considering a contribution. This project is a deterministic agent skill,
so most contributions fall into one of four buckets: advisors, references, schemas,
or hooks. Read the section that matches your change.

## Project layout

```
.
+-- config/          # all configurable data (styles, profiles, defaults, flags)
+-- tools/           # advisor registry with JSON schemas
+-- scripts/         # deterministic Node.js handlers, one per advisor + lib/
+-- hooks/           # lifecycle hooks, dispatched by hooks/lib/dispatcher.js
+-- references/      # domain-knowledge markdown loaded by the skill on demand
+-- assets/          # static artifacts (diagrams, checklists)
+-- examples/        # one JSON fixture per script
+-- tests/           # four runners: scripts, hooks, research, benchmark
```

## How to add a new sub-advisor

1. Pick an advisor id matching `^[a-z][a-z0-9-]*[a-z0-9]$`.
2. Add an entry to `config/feature-flags.json` named `enable<AdvisorId>PascalCase>.
3. Add an entry to `tools/registry.json`:
   - Include the advisor in `advisorOrder`.
   - Add an entry to `advisors` with `name`, `description`, `references`,
     `handler` (path to script and exported function), `disclaimer: true`,
     `inputSchema`, and `outputSchema`.
4. Write the deterministic handler at `scripts/<advisor-id>.js`.
   - Export the main function and any pure helpers you want covered by tests.
   - Call `disclaimer.attach(...)` then `citations.attach(..., '<advisor-id>')`
     before returning.
5. Add a reference markdown at `references/<advisor-id>.md`.
6. Add an example input at `examples/<advisor-id>.input.json`.
7. Add tests in `tests/scripts.test.js` that exercise the happy path, an error
   path, and schema validation.
8. Update `scripts/recommend-design.js::routeAdvisors` to dispatch your advisor
   when its request flag is set, and add the request flag to `recommendDesign`'s
   destructure.
9. Update `RESEARCH-PAPER-KNOWLEDGE-BRAIN.md` with the citations your advisor
   uses, and add any missing citations to `scripts/lib/citations.js`.
10. Re-run all four test runners (`scripts.test.js`, `hooks.test.js`,
    `research.test.js`, `benchmark.js`). All must report zero failures.

## How to add a new style

Append an entry to `config/style-catalog.json` matching the `StyleFingerprint`
schema in `config/schema.json`. Add corresponding default dominant color and
default scheme entries in `scripts/build-palette.js` (`STYLE_DEFAULT_DOMINANT`
and `STYLE_DEFAULT_SCHEME`). Add a test in `tests/scripts.test.js` that builds
a palette for the new style id.

## How to add a citation

Add an entry to the `CITATIONS` dict in `scripts/lib/citations.js`. The id must
be `^[a-z][a-z0-9-]*-[0-9]{4}$` (author slug + year). Add the id to the relevant
advisor entry in `ADVISOR_DEFAULT_CITATIONS`. Run
`tests/scripts.test.js` and `tests/research.test.js` to verify.

## Code conventions

- Node.js, CommonJS, no external dependencies, no transpilation.
- Single quotes for strings. Trailing newline at end of every file. Two-space
  indentation.
- Pure functions where practical. Side effects (logging, file I/O) isolated to
  known locations.
- All log output goes to **stderr** via `scripts/lib/logger.js`. Stdout is
  reserved for the JSON result. Do not `console.log`.
- Every advisor output must be JSON-serializable and must validate against its
  schema in `tools/registry.json`.
- No emojis. No TODO/FIXME/placeholder comments. The test suite scans for these.
- Comments explain *why* (constraints, non-obvious behavior); never restate
  *what* the code does.

## Test conventions

- Tests run on `node` directly (`node tests/scripts.test.js`). No test framework.
- Each runner prints TAP-style output: `ok N - description` or `not ok N - description`.
- Runners exit non-zero on any failure.
- Use `tests/lib/runner.js` for assertions: `assertEqual`, `assertAlmostEqual`,
  `assertTruthy`, `expectThrow`.

## Disclaimer policy

Every advisor must call `disclaimer.attach()` before returning. This is enforced
by tests in `tests/scripts.test.js`. If your advisor's recommendation touches
structural, electrical, plumbing, code, or permit work, the output text must
include a trigger keyword from `scripts/lib/disclaimer.js::PROFESSIONAL_REVIEW_TRIGGERS`
so `requiresProfessionalReview` is set on the response.

## Submission checklist

- [ ] All four test runners pass with zero failures.
- [ ] No new TODO/FIXME/placeholder tokens (the test suite scans).
- [ ] Every new advisor has a reference file, schema entry, example input, and
      at least three tests.
- [ ] `RESEARCH-PAPER-KNOWLEDGE-BRAIN.md` and `CHANGELOG.md` are updated.
- [ ] Output is deterministic: same input produces byte-identical output across
      runs (the benchmark runner verifies this).

## License

By contributing you agree that your contributions are licensed under the project's
MIT LICENSE.
