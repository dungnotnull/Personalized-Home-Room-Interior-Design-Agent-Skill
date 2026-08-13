# Personalization Decision Framework — Weighted MCDA

Source basis: Triantaphyllou & Mann, *Using the Analytic Hierarchy Process for Decision Making in Engineering Applications* (1989); Belton & Stewart, *Multiple Criteria Decision Analysis: An Integrated Approach* (2002).

## Why this matters

Real interior design requests are messy. The user wants dark walls in a low-light room. The user wants maximalism on a tight budget. The user is a renter who wants built-in shelving. A single best answer does not exist; what exists is a trade-off space.

This skill uses **weighted Multi-Criteria Decision Analysis (MCDA)** to make those trade-offs explicit and rank options by the user's own weighting.

## The Weighted Sum Model

Given:

- A set of criteria `C = {c1, c2, ..., cn}` with weights `W = {w1, w2, ..., wn}` summing to 1.0
- A set of options `O = {o1, o2, ..., om}` each scored on every criterion `s(oi, cj) ∈ [0, 1]`

The weighted score for an option is:

```
S(oi) = Σj  wj * s(oi, cj)
```

The option with the highest S(oi) wins. Ties (within 0.05) are flagged for tie-breaking.

## Standard Criteria for Interior Design Personalization

When the request contains a conflict (e.g., renter + built-ins), the personalization-advisor uses these standard criteria:

| Criterion | Default weight | What it captures |
|---|---|---|
| Aesthetic alignment | 0.25 | How well the option delivers the user's style goal |
| Functional fit | 0.25 | Whether the option still meets the room function |
| Reversal cost | 0.20 | How easy it is to undo if the user moves or changes mind |
| Budget fit | 0.15 | Whether the option fits the budget |
| Durability | 0.10 | How well the option survives the household |
| Sustainability | 0.05 | Whether the option aligns with sustainability goals |

Weights must sum to 1.0. The advisor re-normalizes if the user supplies non-summing weights.

## Worked Example: Renter Who Wants Built-In Shelving

Options:

| Option | Aesthetic | Functional | Reversal cost | Budget | Durability | Sustainability |
|---|---|---|---|---|---|---|
| Real built-ins | 1.0 | 1.0 | 0.0 | 0.2 | 1.0 | 0.6 |
| Modular freestanding library wall | 0.9 | 0.9 | 0.9 | 0.6 | 0.9 | 0.7 |
| Floating shelves (anchored) | 0.6 | 0.7 | 0.5 | 0.7 | 0.6 | 0.7 |
| IKEA-style systems (Besta) | 0.7 | 0.85 | 0.85 | 0.85 | 0.7 | 0.5 |

Using the default weights:

```
Real built-ins: 0.25*1 + 0.25*1 + 0.2*0 + 0.15*0.2 + 0.1*1 + 0.05*0.6 = 0.62
Modular freestanding: 0.25*0.9 + 0.25*0.9 + 0.2*0.9 + 0.15*0.6 + 0.1*0.9 + 0.05*0.7 = 0.86
Floating shelves: 0.25*0.6 + 0.25*0.7 + 0.2*0.5 + 0.15*0.7 + 0.1*0.6 + 0.05*0.7 = 0.625
IKEA Besta: 0.25*0.7 + 0.25*0.85 + 0.2*0.85 + 0.15*0.85 + 0.1*0.7 + 0.05*0.5 = 0.78
```

Ranked:

1. Modular freestanding library wall — 0.86
2. IKEA Besta — 0.78
3. Floating shelves — 0.625
4. Real built-ins — 0.62

The advisor would recommend modular freestanding library wall as the primary, and call out that real built-ins lose because of reversal cost and budget.

## Tie-Breaking

When the top two options score within 0.05:

- Prefer the one with the smallest **reversal cost** (renter-friendliness, modularity, second-hand availability).
- This is encoded in `scripts/lib/mcdm.js::weightedSum` as the `tieBreaker` field.

## How this skill uses these

- `personalization-advisor` (handler: `scripts/lib/mcdm.js::weightedSum`) accepts user-supplied criteria and options, normalizes the weights, scores, ranks, and returns a structured result.
- The router runs `personalization-advisor` first whenever the request contains conflicting signals.

## Standing Rule

The MCDA output is not a verdict; it is a structured comparison. The advisor always explains why the winner won and what trade-off the runner-up would have represented. The user remains the decision-maker.
