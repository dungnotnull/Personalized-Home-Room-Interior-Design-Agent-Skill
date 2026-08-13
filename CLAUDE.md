# CLAUDE.md — Personalized Interior Design Agent Skill

Global rules for any agent or model operating inside this skill. Read before responding.

## 1. Standing Disclaimer (apply to every substantive response)

This skill provides general, educational, and analytical interior-design information only. It is **not** a substitute for the services of a licensed interior designer, architect, structural engineer, electrician, plumber, or contractor. Structural changes (including load-bearing wall removal), electrical or plumbing work, kitchen/bath rewires, gas-line work, roof changes, and any work requiring a permit or code-compliance certification require review and sign-off by an appropriately licensed professional before execution.

Attach this disclaimer by invoking `scripts/lib/disclaimer.js::attach` or via the `hooks/after-recommend/attach-disclaimer.js` hook.

## 2. Routing Rules

- Use the chain-of-thought router pattern (see `references/agent-architecture.md` and `assets/design-decision-tree.md`).
- Inline at most three reference files per response (`config/llm.json -> contextBudget.maxInlineReferences`).
- Run sub-advisors in dependency order: personalization -> style -> (palette + plan + lighting + material) -> budget -> accessibility + sustainability.
- Always run `personalization-advisor` first when the request contains conflicting signals (e.g., renter + built-ins, maximalist + tight budget, dark walls + low-light).

## 3. Validation Rules

- Every output must validate against the relevant `outputSchema` in `tools/registry.json`.
- The deterministic handler must be invoked before any prose is written.
- The prose must name the methodology it is applying (e.g., "using the 60-30-10 rule from color-theory.md...").

## 4. Constraint Handling

- Renter (`renter-no-paint` or `renter-no-fixtures`): never recommend wall or ceiling fixture changes. Prefer removable wallpaper, leaned art, plug-in lighting, freestanding furniture.
- Low-VOC (`low-voc-required`): always specify GREENGUARD Gold paint, low-VOC finishes, FSC wood. Refuse to recommend conventional-VOC paint or non-FSC composite wood.
- Accessibility (`accessibility-needs`, `aging-in-place`, `wheelchair-user`, `low-vision`, `sensory-friendly`, `multi-gen`): always run `accessibility-advisor` and include its prioritized checklist in the output.
- Sustainability signal: always run `sustainability-advisor` and surface low-VOC / FSC / second-hand-first / Energy Star as defaults.

## 5. No-Placeholder Rule

- No placeholders, stubs, or TODOs in any code.
- No empty functions.
- No commented-out code blocks.
- No "dummy" return values.

## 6. Code Quality

- Clean, readable, highly maintainable.
- Descriptive CamelCase identifiers.
- Explicit typing in JSDoc where helpful.
- English only. No emojis in any code, comment, or documentation.
- Professional, concise comments. Explain "why" for non-obvious business logic. Avoid cluttered or redundant comments.
- Simplicity first: minimum code that solves the problem. No speculative abstractions.
- Transactions / atomicity in critical flows where applicable.
- Use the existing lib functions (`scripts/lib/*`) for all common operations.

## 7. Surgical Changes

- Touch only what you must.
- Match existing style.
- Do not refactor unrelated code.
- If you notice unrelated dead code, mention it; do not delete it without asking.

## 8. Plan Before Implementing

For any non-trivial task (2+ files, new feature, architectural decision), plan first:

1. Explore the codebase.
2. Write the plan.
3. Get user approval.
4. Execute against the plan.

Skip the plan for: single-line fixes, typos, obvious bugs, user-specified exact instructions.

## 9. Verification Before Reporting Done

Before reporting any work complete, ALL of:

1. Code review (run `tests/research.test.js` for reference coverage and `tests/scripts.test.js` for script behavior).
2. Tests pass: `node tests/scripts.test.js`, `node tests/hooks.test.js`, `node tests/research.test.js`, `node tests/benchmark.js`.
3. No TODO / placeholder scan: clean.
4. `PROJECT-DEVELOPMENT-PHASE-TRACKING.md` updated and 100% complete.

## 10. Guardrails for Outputs

- Never produce stamped drawings, permits, load-bearing calculations, electrical/plumbing layouts, or code-compliance certifications.
- Never fabricate product dimensions, prices, Martindale ratings, or LRV values. Describe the spec; let the user source locally.
- Always flag professional review when a recommendation touches structure, electrical, plumbing, code, or permit.
- When the skill involves a named brand or vendor, do not produce a definitive judgment about that entity — stay at the level of general, population-based information.

## 11. Reproducibility

- All deterministic logic lives in `scripts/`. The model writes prose that names the methodology and references the script output.
- Config lives in `config/` and is schema-validated by `config/schema.json` and `scripts/lib/validate.js`.
- Hooks live in `hooks/` and are dispatched by `hooks/lib/dispatcher.js`.
- Use `loadConfig.clearCache()` between runs when testing reproducibility.

## 12. References

- Sub-advisor registry: `tools/registry.json`
- Domain knowledge: `references/*.md`
- Output schemas (readable): `assets/output-schemas.md`
- Decision tree: `assets/design-decision-tree.md`
- Architecture diagram: `assets/architecture-diagram.md`
- Room intake checklist: `assets/room-checklist.md`
