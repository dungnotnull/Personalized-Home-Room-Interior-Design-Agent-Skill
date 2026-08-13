# Design Decision Tree — How the Router Routes

```
                    START: parse user request
                              |
                              v
                  Does the request contain
                  a conflicting pair?
                  (e.g., "I want X but Y")
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run personalization-advisor   Continue below
        (weighted MCDA)              with normal flow
                  |                         |
                  v                         v
        Is the user's style         Does the user state
        stated or implied?          a style or vibe?
                  |                         |
                  +-----------+-------------+
                              |
                              v
                  Run style-advisor
                  (primary + secondary + adaptation)
                              |
                              v
                  Is the user asking
                  about color?
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run color-palette-advisor    Skip color
        (60-30-10 + LRV + scheme)
                              |
                              v
                  Is the user asking
                  about layout, furniture
                  placement, or floor plan?
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run space-planning-advisor  Skip space-planning
        (zones + traffic flow + clearance)
                              |
                              v
                  Is the user asking
                  about lighting, or is the
                  space-planning output
                  producing zones that need light?
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run lighting-advisor         Skip lighting
        (ambient + task + accent)
                              |
                              v
                  Is the user asking
                  about materials, finishes,
                  flooring, or textiles?
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run material-advisor         Skip material
                              |
                              v
                  Did the user
                  mention money,
                  budget, or
                  affordability?
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run budget-advisor           Skip budget
        (tiered + itemized)
                              |
                              v
                  Did the user
                  signal accessibility,
                  aging in place, low
                  vision, wheelchair,
                  sensory needs, or
                  multi-gen?
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run accessibility-advisor    Skip accessibility
                              |
                              v
                  Did the user
                  signal sustainability,
                  low-VOC, FSC, second-hand,
                  Energy Star, biophilia?
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run sustainability-advisor   Skip sustainability
                              |
                              v
                  Did the user
                  ask to "audit" an
                  existing room?
                              |
                  +-----------+-----------+
                  | yes                     | no
                  v                         v
        Run room-audit flow          Continue
                              |
                              v
                  Merge outputs,
                  validate every output
                  against its schema,
                  deduplicate disclaimers,
                  attach single standing
                  disclaimer.
                              |
                              v
                          RETURN
```

## Routing Heuristics (priority order)

1. **Conflicting preferences** -> `personalization-advisor` runs first to settle trade-offs.
2. **No stated style** -> `style-advisor` runs (downstream advisors need a style id).
3. **Room dimensions available** -> `space-planning-advisor` runs.
4. **Room has zones** -> `lighting-advisor` runs (needs zones for placement).
5. **Materials or surfaces mentioned** -> `material-advisor` runs.
6. **Money mentioned** -> `budget-advisor` runs (after material so cost ties to choices).
7. **Accessibility or sustainability signal** -> respective advisor runs as a final overlay.
8. **Audit verbs ("audit", "review", "fix", "improve my room")** -> room-audit flow runs.

## Default Inline Reference Cap

`config/llm.json -> contextBudget.maxInlineReferences` is 3. The router never inlines more than this in a single response. When more references would be useful, the router names them in the response (without inlining) and the user can request a deeper dive.
