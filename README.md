# Personalized Home & Room Interior Design Agent Skill

A production-grade, open-source interior-design agent skill. It blends established design theory with the user's personal taste, household context, budget, and constraints to produce structured, schema-validated recommendations.

## Highlights

- **Chain-of-thought router + 9 specialized sub-advisors** (style, color, space-planning, lighting, material, budget, accessibility, sustainability, personalization).
- **12 curated style fingerprints** in `config/style-catalog.json`.
- **60-30-10 palette generator** with LRV estimation and 5 scheme operations (`scripts/lib/color.js`).
- **Layered ambient + task + accent lighting plans** with Kelvin, lumens, CRI, and placement matrix.
- **Weighted MCDA** for conflicting preferences (renter + built-ins, maximalist + tight budget, etc.).
- **Tiered budget** with itemized worksheet and affordability flag.
- **Room audit** scoring observations against the seven design principles.
- **Universal-design checklist** for aging-in-place, wheelchair user, low-vision, sensory-friendly, multi-gen.
- **Sustainability overlay** (low-VOC, FSC, second-hand first, Energy Star).
- **Deterministic, schema-validated scripts** (Node.js, zero external deps).
- **Hook lifecycle** for normalization, validation, disclaimer attachment, and telemetry.
- **No placeholders, no TODOs, no stubs.**

## Quickstart

### Prerequisites

- Node.js >= 14.0.0
- No external npm dependencies

### Try it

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

### Run the test suite

```bash
node tests/scripts.test.js
node tests/hooks.test.js
node tests/research.test.js
node tests/benchmark.js
```

All four should report "All N tests passed".

## Project Layout

```
Personalized Home & Room Interior Design Agent Skill/
  SKILL.md                          # Skill registry (frontmatter, sub-advisors, routing, methodologies)
  README.md                         # This file
  CLAUDE.md                         # Global rules for the skill + standing disclaimer
  PROJECT-detail.md                 # Scope, target users, success criteria
  PROJECT-DEVELOPMENT-PHASE-TRACKING.md
  COMPLETION-SUMMARY.md
  config/                           # Type-safe configuration
    schema.json                     # JSON schemas for every config file
    defaults.json                   # Clearances, lighting, color ratios, ergonomics
    design-profiles.json            # Household + function + constraint profiles
    style-catalog.json              # 12 style fingerprints
    feature-flags.json              # Feature toggles
    llm.json                        # LLM parameters + retry + context budget
  tools/
    registry.json                   # Full input + output schemas for every sub-advisor
  scripts/                          # Deterministic tools (Node.js, zero deps)
    lib/                            # Shared library (load-config, validate, mcdm, color, floor-plan, budget, mood-board, logger, disclaimer)
    recommend-design.js             # Router-driven design recommendation
    build-palette.js                # 60-30-10 palette generator
    propose-floor-plan.js           # Floor plan + layered lighting
    estimate-budget.js              # Tiered budget
    audit-room.js                   # Room + accessibility + sustainability audit
    build-mood-board.js             # Mood board metadata
    seed-references.js              # Local cache bootstrap
  hooks/                            # Lifecycle hooks
    registry.json                   # Event registration
    lib/                            # dispatcher, context, errors
    before-recommend/parse-context.js
    after-recommend/validate-schema.js
    after-recommend/attach-disclaimer.js
    before-palette/normalize-palette-brief.js
    after-palette/append-color-theory.js
    before-plan/check-constraints.js
    after-plan/validate-clearances.js
    before-budget/normalize-budget-brief.js
    after-budget/append-disclaimer.js
    on-error/handle-error.js
    on-state-change/emit-state.js
  references/                       # Domain knowledge (progressive disclosure)
    agent-architecture.md
    design-principles.md
    color-theory.md
    space-planning.md
    lighting-design.md
    material-and-finishes.md
    accessibility-and-ergonomics.md
    sustainable-design.md
    personalization-decision-framework.md
    style-catalog.md
  assets/                           # Static resources
    architecture-diagram.md
    design-decision-tree.md
    output-schemas.md
    room-checklist.md
  examples/                         # Example input fixtures for every script
  tests/                            # Test suite (zero deps)
    lib/                            # Test runner + fixtures
    scripts.test.js
    hooks.test.js
    research.test.js
    benchmark.js
```

## Architecture

See `references/agent-architecture.md` and `assets/architecture-diagram.md` for the full router + sub-advisor design.

```
User request -> before-recommend hooks -> ROUTER (classify + extract)
            -> ordered sub-advisors (style -> palette + plan + lighting + material + budget
               + accessibility + sustainability overlays)
            -> after-recommend hooks (validate + disclaimer)
            -> validated structured memo
```

## Programmatic API

```js
const { recommendDesign } = require('./scripts/recommend-design');
const { buildPalette } = require('./scripts/build-palette');
const { proposeFloorPlan, proposeLighting } = require('./scripts/propose-floor-plan');
const { estimateBudget } = require('./scripts/estimate-budget');
const { auditRoom, auditAccessibility, auditSustainability } = require('./scripts/audit-room');
const { buildMoodBoard } = require('./scripts/build-mood-board');

const design = recommendDesign({
  profile: {
    household: ['solo'],
    functions: ['sleep', 'work'],
    constraints: ['renter-no-paint', 'low-light']
  },
  preferences: {
    statedStyleIds: ['scandinavian'],
    warmAffinity: 0.6,
    decorDensity: 'balanced'
  },
  room: { widthM: 3, lengthM: 4, windowPositions: ['north'] },
  mustIncludePieces: ['queen bed', 'desk', '2.5-seat sofa'],
  budget: { roomFunction: 'sleep + work', totalAmount: 3000, currency: 'USD' },
  sustainabilityRequested: true
});
```

## Standing Disclaimer

This skill provides general, educational, and analytical interior-design information only. It is **not** a substitute for the services of a licensed interior designer, architect, structural engineer, electrician, plumber, or contractor. Structural changes, electrical or plumbing work, kitchen/bath rewires, gas-line work, roof changes, and any work requiring a permit or code-compliance certification require review and sign-off by an appropriately licensed professional before execution.

## License

Open-source. See `LICENSE` if bundled; otherwise MIT.
