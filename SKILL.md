---
name: personalized-interior-design
description: Personalized, evidence-grounded home and room interior design recommendations for residential rooms (living room, bedroom, kitchen, dining, home office, bathroom, entryway, nursery, kids' room, multi-purpose spaces). Use this skill whenever the user wants to design, decorate, restyle, or audit a room or home interior, pick a color palette, choose a style direction (Scandinavian, Mid-Century Modern, Japandi, Bohemian, Industrial, Coastal, Farmhouse, Art Deco, Maximalist, Minimalist, Wabi-Sabi, Transitional, Modern), plan a furniture or floor layout, design layered lighting, select materials and finishes, estimate a tiered budget, accommodate aging-in-place / wheelchair users / low-vision / sensory needs, or make sustainable low-VOC / FSC / second-hand-first choices. Trigger whenever the user says "design", "decorate", "restyle", "audit", "color palette", "furniture layout", "floor plan", "mood board", "room design", "living room", "bedroom", "kitchen", "home office", "nursery", "studio apartment", "renter-friendly", "aging in place", "low-VOC", "FSC", or describes any room-design or restyle task, even when the word "design" is not used. This skill provides a chain-of-thought router with specialized sub-advisors, 60-30-10 color palette generation with LRV-aware reasoning, layered ambient/task/accent lighting plans, weighted MCDA for conflicting preferences, tiered budget allocation, and structured output validated against JSON schemas.
---

# Personalized Home & Room Interior Design Agent Skill

A specialized skill for producing **personalized, evidence-grounded interior design recommendations** for residential rooms. The skill blends established design theory (focal point, balance, proportion, rhythm, harmony, color theory, layered lighting, ergonomics, universal design, sustainable design) with the user's personal taste, household context, budget, and constraints.

> **Standing disclaimer (applies to every substantive response):** This skill provides general, educational, and analytical interior-design information only. It is not a substitute for the services of a licensed interior designer, architect, structural engineer, electrician, plumber, or contractor. Structural changes (including load-bearing wall removal), electrical or plumbing work, kitchen/bath rewires, gas-line work, roof changes, and any work requiring a permit or code-compliance certification require review and sign-off by an appropriately licensed professional before execution.

## What This Skill Does

This skill helps you:

- **Build a personalized design profile** — household, room function, constraints, style preference, budget.
- **Recommend a style direction** — primary and secondary styles with adaptation notes.
- **Generate a cohesive color palette** — 60-30-10 rule, LRV-aware, scheme-aware, finish tone.
- **Produce a floor plan / furniture layout** — focal point, zones, traffic flow, sight lines, clearance check.
- **Design layered lighting** — ambient + task + accent with Kelvin, lumens, CRI, and placement.
- **Recommend materials and finishes** — flooring, walls, textiles, hardware, countertops with durability ratings.
- **Produce a tiered budget** — essentials / upgrades / splurge with itemized worksheet.
- **Audit an existing room** — findings + prioritized recommendations against design principles.
- **Recommend accessibility and sustainability overlays** — aging in place, wheelchair user, low vision, sensory needs; low-VOC, FSC, second-hand first.
- **Reconcile conflicting preferences** — weighted MCDA when style and constraints fight.
- **Flag professional review** — whenever a recommendation touches structure, electrical, plumbing, code, or permit.

## Skill Architecture: Router + Specialized Sub-Advisors

This skill uses a **chain-of-thought router** that classifies intent, extracts constraints, and routes to the minimum set of **specialized sub-advisors**. Each sub-advisor is single-responsibility, grounded in one or two reference files (progressive disclosure), and emits a structured output that is validated against `tools/registry.json`. Full architecture: `references/agent-architecture.md`.

### Sub-Advisor Registry

| Sub-advisor | Responsibility | Primary references | Script |
|-------------|----------------|--------------------|--------|
| `personalization-advisor` | Weighted MCDA for conflicting preferences | `references/personalization-decision-framework.md` | `scripts/lib/mcdm.js::weightedSum` |
| `style-advisor` | Primary + secondary style + adaptation | `references/design-principles.md`, `references/style-catalog.md` | `scripts/recommend-design.js::recommendStyle` |
| `color-palette-advisor` | 60-30-10 palette with LRV + scheme | `references/color-theory.md` | `scripts/build-palette.js::buildPalette` |
| `space-planning-advisor` | Floor plan, zones, traffic flow, clearance | `references/space-planning.md`, `references/design-principles.md` | `scripts/propose-floor-plan.js::proposeFloorPlan` |
| `lighting-advisor` | Layered ambient + task + accent plan | `references/lighting-design.md` | `scripts/propose-floor-plan.js::proposeLighting` |
| `material-advisor` | Materials and finishes per surface | `references/material-and-finishes.md` | `scripts/recommend-design.js::recommendMaterials` |
| `budget-advisor` | Tiered budget with itemized worksheet | `references/personalization-decision-framework.md` | `scripts/estimate-budget.js::estimateBudget` |
| `accessibility-advisor` | Universal design checklist | `references/accessibility-and-ergonomics.md` | `scripts/audit-room.js::auditAccessibility` |
| `sustainability-advisor` | Low-VOC, FSC, second-hand-first | `references/sustainable-design.md` | `scripts/audit-room.js::auditSustainability` |
| `evidence-based-design-advisor` | EBD interventions (Ulrich, Kaplan, Allen) by room function + outcome | `references/evidence-based-design.md` | `scripts/recommend-ebd.js::recommendEbd` |
| `biophilic-design-advisor` | Biophilic patterns (Browning, Kellert) filtered by setting/budget/exposure | `references/biophilic-design.md` | `scripts/recommend-biophilic.js::recommendBiophilic` |

The room-audit flow (`scripts/audit-room.js::auditRoom`) is invoked when the user asks to "audit" or "fix" an existing room.

### How Routing Works

1. **Router parses intent** and extracts constraints (household, function, room dimensions, light condition, budget, accessibility / sustainability signals, conflicting preferences).
2. **Router selects sub-advisors** and the reference files to inline (target <= 3 references per response, per `config/llm.json -> contextBudget.maxInlineReferences`).
3. **Sub-advisors execute** in dependency order (see `references/agent-architecture.md` and the decision tree in `assets/design-decision-tree.md`).
4. **Router merges** outputs into a single structured memo, deduplicates disclaimers, validates against the output schema in `tools/registry.json`, and returns.

## Skill Registry: Registration, Resolution, Execution, Validation

This `SKILL.md` is the **skill registry** for `personalized-interior-design`.

### Registration

Skills are registered declaratively in `tools/registry.json`. Each entry binds a sub-advisor id to:

- `name` — the sub-advisor identifier (kebab-case).
- `description` — single-sentence scope (used by the router for intent matching).
- `references` — the reference file(s) the sub-advisor is grounded in.
- `handler` — the script (in `scripts/`) and function that implements the deterministic portion.
- `inputSchema` / `outputSchema` — the JSON schemas against which inputs and outputs are validated.
- `disclaimer` — whether the standing disclaimer is required by default.

### Resolution

The router resolves a sub-advisor when:

1. The user intent overlaps the sub-advisor's `description` (semantic match, not keyword-only).
2. The constraints the sub-advisor needs are present or can be safely assumed with a stated assumption.
3. The sub-advisor's references are available in `references/`.
4. The feature flag for that advisor is enabled in `config/feature-flags.json`.

If multiple sub-advisors match, the router orders them by dependency (see `references/agent-architecture.md`).

### Execution

Each sub-advisor:

1. Loads its reference file(s) (progressive disclosure; only what is needed).
2. Names the methodology it is applying (e.g., "using the 60-30-10 rule from color-theory.md...") so the reasoning is visible, not just the conclusion.
3. Invokes the deterministic handler to produce the structured basis.
4. Produces a structured output matching its `outputSchema`.
5. Appends the standing disclaimer if its recommendation touches structure, electrical, plumbing, code, or permit work.

### Validation

Before returning, the router validates the merged output against the relevant `outputSchema` in `tools/registry.json` (executed by `hooks/after-recommend/validate-schema.js`). On validation failure, the responsible sub-advisor is re-invoked with the validation errors as feedback. This is what keeps responses consistent and evaluable across sessions.

## Core Methodologies

This skill operationalizes these research-backed frameworks explicitly — naming the framework in every response so reasoning is auditable:

1. **Elements and Principles of Design** (Ching; Pile; Allen) — focal point, balance, proportion, rhythm, harmony, contrast, detail. -> `references/design-principles.md`
2. **Color Theory for Interiors** (Itten; Adams; LRV standards) — 60-30-10, schemes, LRV. -> `references/color-theory.md`
3. **Space Planning and Ergonomics** (Neufert; Panero & Zelnik) — anthropometrics, traffic flow, conversation grouping. -> `references/space-planning.md`
4. **Layered Lighting Design** (Gordon; IES) — ambient + task + accent, Kelvin, CRI, lumens. -> `references/lighting-design.md`
5. **Material, Finish, and Textile Selection** (Riggs; GREENGUARD) — Janka, Martindale, VOC standards. -> `references/material-and-finishes.md`
6. **Universal Design** (Steinfeld & Maisel; AARP HomeFit) — aging in place, wheelchair, low vision, sensory. -> `references/accessibility-and-ergonomics.md`
7. **Sustainable Design** (Berge; McLennan; FSC/GREENGUARD/OEKO-TEX/Energy Star) — low-VOC, FSC, second-hand-first. -> `references/sustainable-design.md`
8. **Personalization Decision Framework** (Triantaphyllou & Mann; Belton & Stewart) — weighted MCDA. -> `references/personalization-decision-framework.md`

## Quick Start Workflows

### For a New Room Design

1. **Intake** — capture household, function, constraints, style preference, budget using `assets/room-checklist.md`.
2. **Resolve conflicts** — if the request contains conflicting signals, run `personalization-advisor` first.
3. **Style direction** — run `style-advisor` for primary + secondary + adaptation.
4. **Color palette** — run `color-palette-advisor` for 60-30-10 palette with LRV.
5. **Floor plan** — run `space-planning-advisor` for zones, traffic flow, clearance check.
6. **Lighting** — run `lighting-advisor` for ambient + task + accent layers.
7. **Materials** — run `material-advisor` per surface (flooring, walls, textiles, hardware, countertop).
8. **Budget** — run `budget-advisor` for tiered allocation and itemized worksheet.
9. **Accessibility overlay** — if signaled, run `accessibility-advisor`.
10. **Sustainability overlay** — if signaled, run `sustainability-advisor`.
11. **Flag professional review** for any structural / electrical / plumbing / code / permit touch.

### For an Existing Room (Audit)

1. Capture the room's current state (description or observations).
2. Run `room-audit` (handler: `scripts/audit-room.js::auditRoom`) for findings + prioritized recommendations.
3. Apply any of the new-room workflows above for the recommended changes.

### For a Renter-Friendly / Reversible Design

1. Add `renter-no-paint` and / or `renter-no-fixtures` to the profile constraints.
2. Every downstream advisor will prefer removable wallpaper, leaned art, plug-in lighting, and freestanding furniture.
3. No ceiling or wall fixture changes will be recommended.

## Using the Deterministic Scripts

All scripts can be invoked from the command line or imported programmatically. See `scripts/README.md` for full usage.

```bash
node scripts/recommend-design.js examples/recommend-design.input.json
node scripts/build-palette.js examples/build-palette.input.json
node scripts/propose-floor-plan.js floor-plan examples/propose-floor-plan.input.json
node scripts/propose-floor-plan.js lighting examples/propose-lighting.input.json
node scripts/estimate-budget.js examples/estimate-budget.input.json
node scripts/audit-room.js room examples/audit-room.input.json
node scripts/audit-room.js accessibility examples/audit-accessibility.input.json
node scripts/audit-room.js sustainability examples/audit-sustainability.input.json
node scripts/build-mood-board.js examples/build-mood-board.input.json
node scripts/seed-references.js
```

Programmatic:

```js
const { recommendDesign } = require('./scripts/recommend-design');
const { buildPalette } = require('./scripts/build-palette');

const design = recommendDesign({
  profile: { household: ['solo'], functions: ['sleep', 'work'], constraints: ['renter-no-paint', 'low-light'] },
  preferences: { warmAffinity: 0.6, decorDensity: 'balanced', statedStyleIds: ['scandinavian'] },
  room: { widthM: 3, lengthM: 4, windowPositions: ['north'] },
  mustIncludePieces: ['queen bed', 'desk', '2.5-seat sofa']
});

const palette = buildPalette({
  styleId: 'scandinavian',
  roomFunction: 'sleep',
  lightCondition: 'low-light',
  warmAffinity: 0.6
});
```

## Hooks Layer

Lifecycle hooks normalize inputs, validate outputs, attach the standing disclaimer, and emit telemetry. See `hooks/README.md` and `hooks/registry.json`.

```js
const dispatcher = require('./hooks/lib/dispatcher');

const ctx = dispatcher.dispatch('before-recommend', input);
const result = recommendDesign(ctx.input);
ctx.input.result = result;
dispatcher.dispatch('after-recommend', ctx.input);
```

## Output Schemas

Every substantive output conforms to a schema in `tools/registry.json`. The human-readable form is `assets/output-schemas.md`.

## Out of Scope / Guardrails

- Always include the standing disclaimer.
- Never present output as a licensed interior designer, architect, structural engineer, electrician, plumber, or contractor determination.
- Do **not** produce stamped drawings, permits, load-bearing calculations, electrical/plumbing layouts, or code-compliance certifications.
- Flag explicitly when a licensed professional should be consulted.
- Do not fabricate product dimensions, prices, Martindale ratings, or LRV values. Where a specific product would normally be referenced, describe the spec and let the user source locally.
- Do not inline more than ~3 reference files per response.
- Structural, electrical, plumbing, code-compliance, and permit-bearing decisions require licensed-professional review before execution.

## Success Criteria (from PROJECT-detail.md)

- Output correctly applies the named methodologies rather than generic reasoning.
- Output is well-structured and consistent across repeated runs on similar inputs (validated against `tools/registry.json`).
- Domain-appropriate guardrails / disclaimers are respected in every response.
- The deterministic scripts produce the same structured basis for the same inputs, so prose is reproducible.
- No placeholders, stubs, or TODOs anywhere in the implementation.
- Renter-friendly and accessibility branches produce materially different (not template-mirrored) outputs.
- The skill flags the professional-review disclaimer on every recommendation that touches structure, electrical, plumbing, code, or permit.
