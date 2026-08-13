# scripts/ — Deterministic Tools

These Node.js scripts produce the structured basis that the sub-advisors reference in their prose. Every script is deterministic: same input -> same output.

## Prerequisites

- Node.js >= 14.0.0
- No external npm dependencies. Only Node built-ins are used.

## Files

| File | Purpose |
|---|---|
| `lib/load-config.js` | Loads + caches every `config/*.json` file, validating each against `config/schema.json`. |
| `lib/validate.js` | Minimal JSON Schema (Draft 7 subset) validator used by load-config and tests. |
| `lib/mcdm.js` | Weighted-sum MCDA for the personalization-advisor. |
| `lib/color.js` | Color conversions, LRV estimation, scheme builder. |
| `lib/floor-plan.js` | Floor-plan zoning, traffic-flow, clearance checks. |
| `lib/budget.js` | Tiered budget allocation and itemized worksheet. |
| `lib/mood-board.js` | Mood-board aggregator. |
| `lib/logger.js` | Structured JSON logger. |
| `lib/disclaimer.js` | Standing disclaimer + professional-review flag. |
| `recommend-design.js` | Main router-driven design recommendation. |
| `build-palette.js` | Color palette generator (60-30-10, LRV-aware). |
| `propose-floor-plan.js` | Floor-plan + layered lighting generator. |
| `estimate-budget.js` | Tiered budget estimator. |
| `audit-room.js` | Room audit + accessibility + sustainability audit. |
| `build-mood-board.js` | Mood-board metadata generator. |
| `seed-references.js` | Bootstrap a local cache of the config for offline use. |

## Usage

Every script supports both a programmatic API (`require(...)`) and a CLI mode (run with `node <script> <input.json>`).

### Recommend design

```bash
node scripts/recommend-design.js examples/recommend-design.input.json
```

### Build palette

```bash
node scripts/build-palette.js examples/build-palette.input.json
```

### Propose floor plan / lighting

```bash
node scripts/propose-floor-plan.js floor-plan examples/propose-floor-plan.input.json
node scripts/propose-floor-plan.js lighting examples/propose-lighting.input.json
```

### Estimate budget

```bash
node scripts/estimate-budget.js examples/estimate-budget.input.json
```

### Audit room / accessibility / sustainability

```bash
node scripts/audit-room.js room examples/audit-room.input.json
node scripts/audit-room.js accessibility examples/audit-accessibility.input.json
node scripts/audit-room.js sustainability examples/audit-sustainability.input.json
```

### Build mood board

```bash
node scripts/build-mood-board.js examples/build-mood-board.input.json
```

### Seed local cache

```bash
node scripts/seed-references.js
```

## Programmatic Use

```js
const { recommendDesign } = require('./scripts/recommend-design');
const { buildPalette } = require('./scripts/build-palette');

const design = recommendDesign({
  profile: { household: ['solo'], functions: ['sleep', 'work'], constraints: ['renter-no-paint', 'low-light'] },
  preferences: { warmAffinity: 0.6, decorDensity: 'balanced', statedStyleIds: ['scandinavian'] },
  room: { widthM: 3, lengthM: 4, windowPositions: ['north'] },
  mustIncludePieces: ['queen bed', 'desk', 'sofa']
});

const palette = buildPalette({
  styleId: 'scandinavian',
  roomFunction: 'sleep',
  lightCondition: 'low-light',
  warmAffinity: 0.6
});
```

## Reproducibility

Every script:

1. Loads config from disk (cached after first load).
2. Validates inputs in code (with clear error messages).
3. Produces a JSON object that conforms to the schema in `tools/registry.json`.
4. Attaches the standing disclaimer and a `requiresProfessionalReview` flag where appropriate.
5. Logs structured JSON to stdout / stderr.

To reset the config cache between runs, call `loadConfig.clearCache()`.
