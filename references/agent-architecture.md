# Agent Architecture — Router + Specialized Sub-Advisors

## Why a router instead of a single big prompt

A single monolithic interior-design prompt has three failure modes:

1. **Token waste** — every reference (color theory, lighting, materials, accessibility, sustainability) is loaded into context even when only one applies.
2. **Inconsistency** — without structure, the model can drift between sessions, producing different advice for the same input.
3. **Lack of auditability** — there is no way to inspect which methodology was applied, so the reasoning is not testable.

This skill solves all three by using a **chain-of-thought router** with **specialized sub-advisors**. Each sub-advisor has:

- a single responsibility,
- one or two reference files it is grounded in,
- a deterministic script that produces a structured basis,
- an output schema in `tools/registry.json`.

## Router Responsibilities

The router is the entry point. It does four things:

1. **Intent classify** — semantic match against the sub-advisor descriptions in `tools/registry.json`.
2. **Extract constraints** — household, function, room dimensions, light condition, budget, accessibility / sustainability signals, conflicts.
3. **Order sub-advisors** by dependency. The order is encoded in `tools/registry.json -> advisorOrder` and reproduced below.
4. **Validate** the merged output against the relevant `outputSchema` in `tools/registry.json`. On validation failure, the responsible sub-advisor is re-invoked with the validation errors as feedback.

## Sub-Advisor Order

```
1. personalization-advisor  (run first if mixed signals)
2. style-advisor            (produces the style direction downstream advisors need)
3. color-palette-advisor    (parallel after style)
4. space-planning-advisor   (parallel after style)
5. lighting-advisor         (after space-planning; placement depends on zones)
6. material-advisor         (after style + color)
7. budget-advisor           (after material; cost depends on choices)
8. accessibility-advisor    (final overlay)
9. sustainability-advisor   (final overlay)
```

## Progressive Disclosure

The router inlines **at most three reference files** per response (`config/llm.json -> contextBudget.maxInlineReferences`). When more references would be useful, the router names them in the response without inlining, so the user can request a deeper dive.

This matters for two reasons:

- Token budget is finite. Inlining every reference every time would crowd out the model's reasoning space.
- The user does not need every reference every time. A user asking about color does not need the full lighting-design reference inline.

## Reproducibility

Two principles keep responses reproducible:

1. **Deterministic scripts first.** Where a deterministic computation exists (weighted MCDA, color palette generator, floor-plan zoning, budget allocation, room audit), the router runs the script first and uses its output as the structured basis for the prose. Same input -> same script output -> same structured basis.
2. **Schema validation.** Every sub-advisor output is validated against its `outputSchema`. On failure, the sub-advisor is re-invoked with the errors as feedback. This means the structure of the response is enforced, not just suggested.

## Hook Layer

The router does not run alone. Hooks fire before and after each advisor (see `hooks/registry.json`):

- `before-*` hooks normalize inputs, validate constraints, and resolve feature flags.
- `after-*` hooks validate outputs against the schema, attach the standing disclaimer, and emit state changes for telemetry.
- `on-error` hooks log structured errors and decide whether to continue.
- `on-state-change` hooks emit JSON-line telemetry (silent by default).

This separation means the deterministic logic in scripts/ never has to handle lifecycle concerns (logging, validation, disclaimers). It just computes.

## Anti-Patterns the Architecture Avoids

- **One mega-prompt.** Avoided via sub-advisors.
- **Hard-coded if/else routing.** Avoided via `tools/registry.json` descriptions + semantic matching.
- **Silent assumptions.** Avoided via explicit `assumptions` field in every output.
- **Undisciplined references.** Avoided via the 3-reference inline cap.
- **Non-reproducible prose.** Avoided by routing the deterministic basis through scripts before the prose is written.
