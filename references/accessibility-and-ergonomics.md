# Universal Design and Accessibility

Source basis: Steinfeld & Maisel, *Universal Design*; AARP HomeFit Guide; ADA-derived residential guidance.

## Why this matters

Homes that work for one body type at one age often stop working when residents age, recover from injury, or host a parent. Universal design is design that works for the widest range of bodies and abilities without needing adaptation.

This skill applies universal-design defaults whenever the profile contains `accessibility-needs`, `aging-in-place`, `wheelchair-user`, `low-vision`, `sensory-friendly`, or `multi-gen`.

## The Seven Principles of Universal Design

1. **Equitable use** — usable by people with diverse abilities.
2. **Flexibility in use** — accommodates a wide range of preferences and abilities.
3. **Simple and intuitive** — easy to understand, regardless of experience.
4. **Perceptible information** — communicates necessary information effectively.
5. **Tolerance for error** — minimizes hazards and adverse consequences.
6. **Low physical effort** — can be used efficiently and comfortably.
7. **Size and space for approach and use** — appropriate regardless of body size, posture, or mobility.

## Residential Defaults

These are encoded in `config/defaults.json -> ergonomics` and emitted by the accessibility-advisor.

| Item | Default | Rationale |
|---|---|---|
| Switch height | 105 cm centerline | Within reach from a seated position and for children |
| Grab bar height | 85 cm centerline | Standard support height for stability |
| Doorway clear opening | 0.81 m (0.91 m preferred) | Standard wheelchair clearance |
| Turning radius | 1.5 m diameter | Wheelchair turning circle |
| Counter height | 92 cm standard; 76 cm roll-under | Wheelchair-accessible prep zone |
| Desk height | 73 cm standard; 70 cm with knee clearance | Wheelchair-accessible work surface |
| Chair seat height | 45 cm | Standard dining; lower for relax |
| Lever handle | All doors and faucets | Easier for arthritic or limited-grip hands |
| Non-slip flooring | R10 or higher in wet zones | Reduces fall risk |

## Aging in Place Checklist

Priority order (P0 first):

- **P0** Replace round door knobs with lever handles.
- **P0** Place wall switches at 105 cm centerline.
- **P0** Specify non-slip flooring (R10+) in wet zones.
- **P1** Add plywood blocking in bathroom walls for future grab bars at 85 cm centerline.
- **P1** Install a curbless shower entry.
- **P2** Provide a single-floor bedroom and full bath (or staging plan for one).

## Wheelchair User Checklist

- **P0** Maintain 0.81 m clear doorway openings.
- **P0** Maintain 1.5 m turning radius in primary rooms.
- **P1** Provide a 76 cm work surface with 70 cm under-counter knee clearance.
- **P1** Specify lever-handle faucets and paddle-handle cabinet pulls.

## Low Vision Checklist

- **P0** Add contrast trim around doorways and at the base of stairs.
- **P0** Add dedicated task lighting at work surfaces, CRI >= 90.
- **P1** Use matte finishes and adjustable window coverings to control glare.
- **P1** Increase visual contrast between switch plates and walls.

## Sensory-Friendly Checklist (ADHD, autism, sensory processing)

- **P0** Low-contrast, low-saturation palette.
- **P0** Soft furnishings and rugs to absorb sound.
- **P0** Warm dimmable lighting; avoid flicker-prone fixtures.
- **P1** Closed storage to reduce visible clutter.
- **P1** Define clear zones (sleep vs. work vs. relax) so the brain can context-switch.

## Multi-Generational Household Checklist

- **P0** Locate a bedroom and full bath on the entry floor where possible.
- **P1** Reinforced stair rails on both sides.
- **P1** Anti-scald shower valves (max 49 C / 120 F).

## How this skill uses these

- `accessibility-advisor` (handler: `scripts/audit-room.js::auditAccessibility`) emits the prioritized checklist based on the user's `scope`.
- The checklist is a final overlay; it does not replace style or color recommendations but constrains them (e.g., low-contrast palette for low-vision).

## Standing Disclaimer

Universal design reduces risk but does not eliminate it. For full ADA compliance, fall-risk assessments, or specific medical equipment installation, consult an accessibility consultant, an occupational therapist, or a licensed contractor with accessibility experience.
