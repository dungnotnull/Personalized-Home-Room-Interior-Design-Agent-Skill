# Space Planning and Ergonomics

Source basis: Neufert, *Architects' Data*; Panero & Zelnik, *Human Dimension & Interior Space*; Ching, *Interior Design Illustrated*.

## Why this matters

A room can have a beautiful palette and perfect lighting, and still feel wrong if the layout blocks traffic, kills the focal point, or fights the function. Space planning is the foundation.

## Anthropometrics (defaults)

These are encoded in `config/defaults.json -> clearances` and enforced by `hooks/after-plan/validate-clearances.js`.

| Clearance | Default | Notes |
|---|---|---|
| Primary walkway | 0.9 m | Always between the door and the primary zone |
| Secondary walkway | 0.6 m | Side paths within the room |
| Conversation gap | 1.2 m | Face-to-face seat distance |
| Dining clearance | 0.75 m | From table edge to wall on every chair-side |
| Bed clearance | 0.6 m | On the longest accessible side |
| Doorway | 0.81 m | Standard interior door; aim wider if wheelchair user |

## Zones and Focal Point

1. **Identify the focal point first.** It anchors the room. If the room has no architectural focal point (window, fireplace), create one (art, accent wall, statement piece).
2. **Define one zone per function.** A studio with sleep + work + relax needs three distinct zones, even if they share floor area.
3. **Anchor each zone with one anchor piece.** Bed for sleep. Sofa for relax. Desk for work. Table for dine.
4. **Place supports around the anchor.** Bedside tables for sleep. Coffee table for relax. Task lamp for work.

## Traffic Flow

- The path from door to window should not require navigating around furniture.
- The primary walkway should be at least 0.9 m wide (1.0 m if wheelchair user).
- Pull furniture off the walls. Furniture hugging the walls reads as a hotel lobby, not a home.

## Sight Lines

- On entry, the eye should land on the focal point, not on a cluttered surface.
- From the primary seating, the path to the door should not be blocked by anything taller than 90 cm.
- From the work position, sight line to natural light should be lateral (not direct glare, not back-to-window).

## Conversation Grouping

For living rooms, the conversation gap matters:

- Sofa to armchair: 1.2 m face-to-face.
- Sofa to coffee table: 45 cm edge-to-edge.
- Coffee table to TV: 2.0-3.0 m for comfortable viewing.

## Function-to-Zone Defaults

| Function | Default anchor | Default placement |
|---|---|---|
| Sleep | Bed | Most stable wall, away from door swing; 60 cm on longest accessible side |
| Work | Desk | Perpendicular to window wall for side daylight |
| Relax | Sofa | Centered on the long wall, 30 cm off the wall for airflow |
| Dine | Dining table | Under pendant, 75 cm clearance to wall on every chair-side |
| Cook | Triangle (fridge-sink-range) | Triangle path total >= 3.6 m, <= 7.9 m |
| Bath | Vanity + shower + toilet | 75 cm clearance in front of each fixture |
| Study | Desk + bookshelf | Quietest wall; shelf within 1.2 m reach |
| Play | Soft-floored zone | Away from traffic and away from window blind cords |
| Entertain | Conversational seating | 1.2 m face-to-face seat gap |
| Storage | Closed storage console | Longest wall, floating shelves above eye level |
| Guest sleep | Sofa-bed or wall-bed | Doubles as relax zone by day |
| Hobby | Work surface + task lighting | Wipeable floor protection |

## Renter Constraints

When the constraint is `renter-no-paint` or `renter-no-fixtures`:

- Anchor pieces cannot depend on wall-mounting. Use leaned art and freestanding shelves.
- Lighting cannot be hard-wired. Use plug-in pendants, swag hooks, and floor + table lamps.
- Reversible wallpaper is allowed for one accent wall.

## Universal Design

When the constraint includes `accessibility-needs`, `aging-in-place`, `wheelchair-user`, or `low-vision`:

- Doorways: 0.81 m clear opening.
- Turning radius: 1.5 m diameter in primary rooms.
- Switches at 105 cm centerline.
- Lever handles on every door and faucet.
- Non-slip flooring (R10 or higher) in wet zones.
- Contrast trim around doorways and at base of stairs for low-vision users.

The accessibility-advisor emits these as a prioritized checklist.

## How this skill uses these

- `space-planning-advisor` (handler: `scripts/propose-floor-plan.js`) generates zones, traffic flow, sight lines, and a clearance check against `config/defaults.json -> clearances`.
- The hook `hooks/after-plan/validate-clearances.js` reads `result.clearanceCheck` and warns if the observed minimum clearance is below the configured primary walkway.
- The accessibility-advisor (handler: `scripts/audit-room.js::auditAccessibility`) emits the universal-design checklist.

## Common Pitfalls

- **All furniture against the walls.** Reads cold and hotel-lobby. Pull pieces in to define zones.
- **Blocking the focal point.** A tall bookshelf in front of a fireplace defeats the room's natural center.
- **Tight traffic paths.** Anything below 0.9 m primary will feel cramped; below 0.6 m is a safety hazard.
- **One zone doing too much.** Sleep + work + relax in a single zone guarantees none of them works well.
