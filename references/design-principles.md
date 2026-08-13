# Design Principles — Elements and Principles of Interior Design

Source basis: Ching, *Interior Design Illustrated*; Pile, *Interior Design*; Allen, *How Buildings Work*.

## Why this matters

Every substantive design recommendation should be traceable to one of the seven elements and seven principles below. If a recommendation cannot be traced, it is decoration, not design — and decoration is what makes rooms feel cluttered rather than composed.

## The Seven Elements

| Element | What it controls | Question the advisor asks |
|---|---|---|
| Space | Positive and negative; the room and the volume | Where is the negative space? Is it intentional? |
| Line | Direction (horizontal, vertical, diagonal, curved) | What lines dominate? Do they reinforce the function? |
| Form | 3D shape of furniture and objects | Are forms harmonious or competing? |
| Light | Natural + artificial; the great revealer | What does the light reveal? What does it hide? |
| Color | Mood, perceived size, focal hierarchy | Where does the eye go first? Why? |
| Texture | Surface quality; tactile + visual | Is there texture variety, or is the room flat? |
| Pattern | Repeating motif; rhythm and energy | Does the pattern support the rhythm, or fight it? |

## The Seven Principles

### 1. Balance
Distribute visual weight across the room.

- **Symmetrical** — identical on both sides of a centerline (formal, calm).
- **Asymmetrical** — different objects of equal visual weight (modern, dynamic).
- **Radial** — arranged around a center point (e.g., dining around a chandelier).

### 2. Proportion and Scale
Match furniture scale to the room. A 2.5-seat sofa in a 3m-wide room dominates; the same sofa in a 6m-wide room floats.

Rule of thumb:
- Largest piece of furniture should occupy roughly 2/3 of the wall it sits against.
- Rug should be large enough that the front legs of every piece in a seating group sit on it.

### 3. Emphasis (Focal Point)
Every room needs a single dominant focal point first. The eye should land on it on entry.

Sources of focal point:
- Architectural (window, fireplace, exposed beam)
- Added (art, accent wall, statement furniture, chandelier)

If a room has more than one competing focal point (e.g., TV + fireplace + window), pick the primary and subordinate the rest (lighting, alignment, framing).

### 4. Rhythm and Repetition
Establish visual rhythm by repeating an accent color, material, or shape at three or more points in the room.

- Repetition (same element repeated)
- Progression (same element increasing or decreasing in size)
- Transition (a curved element leads the eye, like a curved arch)

### 5. Harmony and Unity
Limit the palette to 3-4 colors and 2-3 materials so the room feels intentional. Harmony does not mean boring — it means nothing feels accidental.

### 6. Contrast
Use contrast to create interest (light vs dark, smooth vs textured, hard vs soft). Too much contrast = chaos; too little = boring.

### 7. Detail
The last 5% (hardware, switch plates, trim, pillow edges) is what separates "designed" from "decorated".

## How this skill uses these

Every script output traces to one or more principles:

- `space-planning-advisor` uses **balance**, **proportion/scale**, **emphasis**, and **rhythm** (via the focal point + zones + traffic flow).
- `color-palette-advisor` uses **color**, **contrast**, and **harmony** (via the 60-30-10 rule and scheme selection).
- `lighting-advisor` uses **light** (via the layered ambient + task + accent model).
- `material-advisor` uses **texture** and **pattern** (via material mix and pattern pairing).
- The room audit (`audit-room.js`) scores every observation against these principles.

## Standing Rule

When a sub-advisor cannot trace its recommendation to an element or principle, the sub-advisor should explicitly mark it as a *preference* rather than a *principle*. Preferences are valid but should be flagged as user-taste-driven, not design-rule-driven.
