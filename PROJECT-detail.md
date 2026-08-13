# PROJECT-detail.md — Personalized Home & Room Interior Design Agent Skill

## 1. Problem Statement

A skill specialized in producing **personalized, evidence-grounded interior design recommendations** for residential rooms (living room, bedroom, kitchen, dining, home office, bathroom, entryway, kids' room, multi-purpose spaces, etc.). The skill blends established design theory (focal point, balance, proportion, rhythm, harmony, color theory, layered lighting, ergonomics, universal design) with the user's personal taste, household context, budget, and constraints. It produces structured outputs: a style profile, a color palette with reasoning, a furniture + lighting layout plan, a materials/finishes recommendation, a phased budget, and an accessibility/sustainability audit. Explicitly disclaims that it is **not** a substitute for a licensed interior designer, architect, structural engineer, electrician, plumber, or contractor for projects that touch structure, load-bearing walls, electrical, plumbing, code compliance, or permits.

## 2. Target Users

- **Homeowners and renters** planning a single room (living room, bedroom, home office, nursery, studio apartment) and wanting a coherent design before spending money.
- **First-time furnishing adults** (moving into a new apartment or first home) who do not yet have a vocabulary for style, color, or layout.
- **DIY decorators and hobbyists** who want a structured second opinion before painting, buying furniture, or re-arranging.
- **Apartment-renters under landlord constraints** (no-paint walls, limited fixture changes) needing reversible, renter-friendly designs.
- **Parents setting up nurseries, kids' rooms, or multi-child shared rooms** with safety, durability, and age-transition requirements.
- **People working from home** needing ergonomic, dual-purpose home-office layouts inside small apartments.
- **Accessibility-minded users** (aging in place, wheelchair users, low-vision, sensory sensitivities) wanting universal-design guidance.
- **Sustainability-minded users** wanting low-VOC, second-hand, FSC-certified, energy-efficient choices.

## 3. Functional Specification

### 3.1 Core Capabilities

- Build a **personalized design profile** (style fingerprint, must-haves, dealbreakers, household, room function, constraints).
- Recommend a **design style direction** (Modern, Scandinavian, Mid-Century Modern, Japandi, Bohemian, Industrial, Coastal, Farmhouse, Art Deco, Maximalist, Minimalist, Wabi-Sabi, etc.) and how to adapt it to the user's taste.
- Generate a **cohesive color palette** (60-30-10 rule, accent colors, finish tones) grounded in color theory and room function (calming for bedroom, energizing for kitchen).
- Produce a **floor plan / furniture layout** with traffic-flow clearance, focal point, conversation grouping, and sight lines (uses the 1m / 36in walkway minimum).
- Design a **layered lighting plan** (ambient + task + accent) with placement, color temperature guidance (2700K warm, 3000K neutral, 4000K work), and CRI >= 90 guidance.
- Recommend **materials and finishes** (flooring, wall, ceiling, textiles, hardware) compatible with style, household (pets, kids, allergies), and budget.
- Produce a **phased budget** with three tiers (essentials / quality upgrades / splurge) and an itemized worksheet.
- Audit an **existing room** (photo, description, or measurements) against design principles and produce a prioritized improvement list.
- Recommend **accessibility / universal design** adjustments (switch height, doorway width, contrast for low vision, lever handles, grab-bar blocking).
- Recommend **sustainability upgrades** (low-VOC paints, FSC-certified wood, LED, second-hand, natural fibers).
- Reconcile **conflicting preferences** (e.g., renter who wants built-ins; maximalist on a tight budget; dark walls in a small low-light room) using weighted MCDA with explicit trade-offs.
- Flag when the project needs a **licensed professional** (structural, electrical, plumbing, code, permit).

### 3.2 Key Methodologies & Frameworks Applied

- **Elements and Principles of Design** (space, line, form, light, color, texture, pattern; balance, proportion, scale, emphasis, rhythm, harmony, unity). -> `references/design-principles.md`
- **Color Theory for Interiors** (color wheel, hue/saturation/value, 60-30-10, complementary/analogous/triadic schemes, LRV and lighting interaction). -> `references/color-theory.md`
- **Space Planning and Ergonomics** (traffic-flow clearance, conversational grouping, focal-point orientation, anthropometrics). -> `references/space-planning.md`
- **Layered Lighting Design** (ambient / task / accent; color temperature; CRI; Kelvin scale; layer ratios). -> `references/lighting-design.md`
- **Material, Finish, and Textile Selection** (durability ratings, Martindale rubs for upholstery, flooring Janka hardness, VOC emissions). -> `references/material-and-finishes.md`
- **Universal Design and Accessibility** (ADA-derived residential guidance, aging-in-place, low-vision contrast, sensory-friendly design). -> `references/accessibility-and-ergonomics.md`
- **Sustainable Interior Design** (low-VOC, FSC, GREENGUARD, Energy Star, circular-economy / second-hand). -> `references/sustainable-design.md`
- **Personalization Decision Framework** (weighted MCDA, weighted-sum trade-off analysis when style + constraints conflict). -> `references/personalization-decision-framework.md`

Each framework is operationalized as a concrete step, checklist, or template inside `SKILL.md` and the `references/` files.

### 3.3 Expected Input

Typical user requests this skill should handle:

- "Design a relaxing Scandi living room for a 4x5m apartment with two cats and no wall paint allowed."
- "I have a 12m2 studio. I work from home. I want it to feel like Japandi but I have a 1500 USD budget."
- "Help me pick a color palette for a small north-facing bedroom that feels sunny but calming."
- "Where do I put my sofa, TV, dining table, and desk in a 6x4m open-plan living room with one window?"
- "Audit my current living room from this description and tell me the top 3 fixes."
- "I'm a renter, no paint allowed, what can I do to make my kitchen feel less sterile?"
- "Design a nursery that will transition to a toddler room in two years."
- "I'm 65 and remodeling my bathroom for aging in place. What should I prioritize?"
- "I have ADHD and need a bedroom that supports sleep without being too stimulating."
- "Help me choose between Mid-Century Modern and Industrial for a home office with a 1200 USD budget."

Each request is mapped by the router to one or more sub-advisors (see `SKILL.md` sub-advisor registry and `references/agent-architecture.md`).

### 3.4 Expected Output Format

Structured, schema-bound outputs (validated against `tools/registry.json`):

- **Design profile** — style fingerprint, must-haves, dealbreakers, household, room function, constraints.
- **Style recommendation** — primary and secondary style, rationale, adaptation notes for the user's taste, key pieces.
- **Color palette** — dominant 60%, secondary 30%, accent 10%, LRV guidance, finish tone (warm/cool/neutral).
- **Layout plan** — focal point, furniture placement with measurements, traffic-flow paths, sight lines.
- **Lighting plan** — three layers with placement, bulb specs (Kelvin, lumens, CRI), control.
- **Materials recommendation** — flooring, walls, textiles, hardware with rationale and durability notes.
- **Budget** — tiered essentials / upgrades / splurge, itemized worksheet, phased rollout.
- **Room audit** — findings (severity / evidence / fix), prioritized P0/P1/P2 recommendations.
- **Accessibility checklist** — universal-design items with priority.
- **Sustainability checklist** — low-VOC / FSC / second-hand / Energy Star items with priority.
- **Professional-review flag** — explicit flag whenever a recommendation needs a licensed professional.

Human-readable forms are in `assets/output-schemas.md`. Every substantive response includes the standing disclaimer.

## 4. Out of Scope / Guardrails

- Always include the standing disclaimer for this domain (see `CLAUDE.md`).
- Never present output as a licensed interior designer, architect, structural engineer, electrician, plumber, or contractor determination.
- Do **not** produce stamped drawings, permits, load-bearing calculations, electrical/plumbing layouts, or code-compliance certifications.
- Where the skill involves a named brand, vendor, retailer, or service provider, do not produce a definitive judgment about that entity — stay at the level of general, population-based information.
- Flag explicitly when a licensed professional (interior designer, architect, structural engineer, licensed contractor, electrician, plumber, accessibility consultant) should be consulted.
- Do not fabricate product dimensions, prices, Martindale ratings, or LRV values. Where a specific product would normally be referenced, describe the spec and let the user source locally.
- Do not inline more than ~3 reference files per response (progressive disclosure).
- Structural, electrical, plumbing, code-compliance, and permit-bearing decisions require licensed-professional review before execution.
- Do not recommend load-bearing wall removal, kitchen/bath rewires, gas-line work, or roof changes without the flag.

## 5. Knowledge Base Dependency

This skill's reasoning quality depends on the research foundations catalogued in `references/`. The operational principles from each source are extracted into concrete `references/` files rather than left as a flat reading list:

- `references/design-principles.md` — Elements and principles of design (Ching, *Interior Design Illustrated*; Pile, *Interior Design*; Allen, *How Buildings Work*).
- `references/color-theory.md` — Itten color wheel, 60-30-10 rule, LRV and lighting interaction (Itten, *The Art of Color*; Adams, *Color Design Workbook*).
- `references/space-planning.md` — Anthropometrics, traffic-flow, conversation grouping (Neufert, *Architects' Data*; Panero & Zelnik, *Human Dimension & Interior Space*).
- `references/lighting-design.md` — Layered lighting, color temperature, CRI (Gordon, *Interior Lighting for Designers*; IES Lighting Handbook).
- `references/material-and-finishes.md` — Durability, Martindale, Janka, VOC (Riggs, *Materials and Components of Interior Architecture*; GREENGUARD specs).
- `references/accessibility-and-ergonomics.md` — Universal design, aging in place, ADA-derived residential guidance (Steinfeld & Maisel, *Universal Design*; AARP HomeFit).
- `references/sustainable-design.md` — Low-VOC, FSC, GREENGUARD, Energy Star, circular economy (Berge, *The Ecology of Building Materials*; McLennan, *Green Building*).
- `references/personalization-decision-framework.md` — Weighted MCDA and trade-off analysis (Triantaphyllou & Mann, 1989; Belton & Stewart, *Multiple Criteria Decision Analysis*).
- `references/style-catalog.md` — Curated style fingerprints (Modern, Scandinavian, Mid-Century, Japandi, Bohemian, Industrial, Coastal, Farmhouse, Art Deco, Maximalist, Minimalist, Wabi-Sabi).
- `references/agent-architecture.md` — Router and sub-advisor design.

## 6. Success Criteria

- Output correctly applies the named methodologies rather than generic reasoning.
- Output is well-structured and consistent across repeated runs on similar inputs (validated against `tools/registry.json` schemas).
- Domain-appropriate guardrails/disclaimers are respected in every response (enforced by `hooks/after-recommend/attach-disclaimer.js`).
- The deterministic scripts (`recommend-design.js`, `build-palette.js`, `propose-floor-plan.js`, `estimate-budget.js`, `audit-room.js`, `build-mood-board.js`) produce the same structured basis for the same inputs, so prose is reproducible.
- Test prompts (see `PROJECT-DEVELOPMENT-PHASE-TRACKING.md`, Phase 5) produce outputs a subject-matter-competent reviewer would rate as sound.
- No placeholders, stubs, or TODOs anywhere in the implementation.
- Renter-friendly and accessibility branches produce materially different (not template-mirrored) outputs.
- The skill flags the professional-review disclaimer on every recommendation that touches structure, electrical, plumbing, code, or permit.
