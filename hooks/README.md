# hooks/ — Lifecycle Hooks

Hooks are JavaScript modules that run at well-defined lifecycle events around the deterministic scripts. Each hook is a function `(ctx) -> ctx`. Hooks are dispatched by `hooks/lib/dispatcher.js` based on the registration in `hooks/registry.json`.

## Hook Events

| Event | When | Hooks |
|---|---|---|
| `before-recommend` | Before `recommendDesign` runs. | `before-recommend/parse-context.js` |
| `after-recommend` | After `recommendDesign` returns. | `after-recommend/validate-schema.js`, `after-recommend/attach-disclaimer.js` |
| `before-palette` | Before `buildPalette` runs. | `before-palette/normalize-palette-brief.js` |
| `after-palette` | After `buildPalette` returns. | `after-palette/append-color-theory.js` |
| `before-plan` | Before `proposeFloorPlan` / `proposeLighting`. | `before-plan/check-constraints.js` |
| `after-plan` | After `proposeFloorPlan` returns. | `after-plan/validate-clearances.js` |
| `before-budget` | Before `estimateBudget` runs. | `before-budget/normalize-budget-brief.js` |
| `after-budget` | After `estimateBudget` returns. | `after-budget/append-disclaimer.js` |
| `on-error` | Whenever a hook or script throws. | `on-error/handle-error.js` |
| `on-state-change` | Every lifecycle event for telemetry. | `on-state-change/emit-state.js` |

## Context Shape

```ts
type Context = {
  input: any;
  options?: { [key: string]: any };
  state: { [key: string]: any };
  log: Array<{ at: string; message: string; payload?: any }>;
  warnings: Array<{ at: string; message: string }>;
  errors: Array<{ at: string; message: string }>;
};
```

## Authoring a New Hook

1. Create a file under the appropriate event directory (e.g., `hooks/before-recommend/my-hook.js`).
2. Export a function `(ctx) -> ctx` either as the default export or named `run`.
3. Register the file path in `hooks/registry.json` under the appropriate event's `hooks` list (order matters).
4. Return `ctx` (or a new context object) from the hook.

## Error Model

- Hooks throw to abort the chain.
- The dispatcher catches errors, runs `on-error` hooks, and re-throws unless:
  - the error has `continuable: true`, OR
  - the registry's `config.continueOnError === true`.
- A hook that throws a `ContinuableError` signals "warn but continue".

## Telemetry

`on-state-change/emit-state.js` emits a JSON line per lifecycle event to stdout when the `INTERIOR_HOOK_TELEMETRY=on` environment variable is set. This is silent by default to avoid noise.

## Usage

```js
const dispatcher = require('./hooks/lib/dispatcher');

const ctx = dispatcher.dispatch('before-recommend', input);
// ... call recommendDesign(ctx.input)
ctx.input.result = design;
const after = dispatcher.dispatch('after-recommend', ctx.input, ctx.options);
```
