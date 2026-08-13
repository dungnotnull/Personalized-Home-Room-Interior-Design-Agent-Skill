# Architecture Diagram — Router + Sub-Advisor Design

```
                                    User request
                                          |
                                          v
                          +---------------+---------------+
                          |     hooks/before-recommend/    |
                          |     parse-context.js           |
                          +---------------+---------------+
                                          |
                                          v
                          +---------------+---------------+
                          |        Chain-of-thought        |
                          |            ROUTER              |
                          |  (intent classify + extract)   |
                          +---------------+---------------+
                                          |
            +-----------------+-----------+-----------+------------------+
            |                 |                       |                  |
            v                 v                       v                  v
  personalization-      style-advisor        color-palette-          space-planning-
     advisor            (refs: design-       advisor                 advisor
  (refs: mcdm.md)        principles,         (refs: color-           (refs: space-
  weight = 1.0           style-catalog)       theory.md)              planning.md)
            |                                                              |
            |                                                              v
            |                                                  +-----------+-----------+
            |                                                  |   lighting-advisor    |
            |                                                  |   (refs: lighting-    |
            |                                                  |    design.md)         |
            |                                                  +-----------------------+
            v
  material-advisor -----> budget-advisor --------> accessibility-advisor --------> sustainability-advisor
  (refs: material.md)    (refs: mcdm.md)         (refs: accessibility-and-         (refs: sustainable-
                                                                       ergonomics.md)         design.md)
            |                 |                       |                                  |
            +-----------------+-----------+-----------+----------------------------------+
                                          |
                                          v
                          +---------------+---------------+
                          |     hooks/after-recommend/    |
                          |  attach-disclaimer.js         |
                          |  validate-schema.js           |
                          +---------------+---------------+
                                          |
                                          v
                                  Final structured memo
                              (validated against
                               tools/registry.json)
```

## Router Behavior

1. **Intent classify** — semantic match against sub-advisor descriptions.
2. **Extract constraints** — household, function, room size, light condition, budget, constraints.
3. **Order sub-advisors** by dependency:
   - `personalization-advisor` runs first if mixed signals exist.
   - `style-advisor` produces the style direction used by downstream advisors.
   - `color-palette-advisor` and `space-planning-advisor` can run in parallel after style.
   - `lighting-advisor` runs after space planning (placement depends on zones).
   - `material-advisor` runs after style and color.
   - `budget-advisor` runs after material (costs depend on choices).
   - `accessibility-advisor` and `sustainability-advisor` run in parallel as final overlays.
4. **Progressive disclosure** — load at most 3 reference files per response (see `config/llm.json -> contextBudget.maxInlineReferences`).
5. **Validate** — every sub-advisor output is validated against its `outputSchema` in `tools/registry.json`. On validation failure, the sub-advisor is re-invoked with the validation errors as feedback.
6. **Disclaimer** — the standing disclaimer is attached by `hooks/after-recommend/attach-disclaimer.js` to every substantive response.

## When to Use Which Advisor

| Signal in user request | Sub-advisor(s) invoked |
|---|---|
| "I want X but I also need Y" (conflict) | personalization-advisor first |
| "Design me a [style] room" | style + color-palette + space-planning |
| "What color should I paint?" | color-palette-advisor |
| "Where do I put my sofa?" | space-planning-advisor |
| "How should I light this room?" | lighting-advisor |
| "What material for floors?" | material-advisor |
| "I have $X" | budget-advisor |
| "I'm aging in place" | accessibility-advisor |
| "Low-VOC, sustainable" | sustainability-advisor |
| "Audit my room" | room-audit flow |
