# Output Schemas (Human-Readable)

This document is the readable form of `tools/registry.json`. Every substantive response from the skill conforms to one of the shapes below.

## 1. Style Recommendation (style-advisor)

```json
{
  "primary": {
    "id": "scandinavian",
    "label": "Scandinavian",
    "rationale": "Light woods and wool textiles align with stated warmth preference and the room's low-light constraint."
  },
  "secondary": {
    "id": "japandi",
    "label": "Japandi",
    "rationale": "Adds a quiet, low-furniture feel that works in a small footprint."
  },
  "adaptation": [
    "Anchor with a pale-oak sideboard as a focal piece.",
    "Add a single piece of brass for warmth without crowding.",
    "Keep the floor visually clear: floating shelves, no rug overhang beyond the seating area."
  ]
}
```

## 2. Color Palette (color-palette-advisor)

```json
{
  "dominant": {
    "id": "warm-white",
    "label": "Warm White",
    "hex": "#F5EFE7",
    "role": "dominant",
    "lrv": 86
  },
  "secondary": {
    "id": "soft-taupe",
    "label": "Soft Taupe",
    "hex": "#B7A796",
    "role": "secondary",
    "lrv": 51
  },
  "accent": {
    "id": "dusty-teal",
    "label": "Dusty Teal",
    "hex": "#3D7B86",
    "role": "accent",
    "lrv": 24
  },
  "finishTone": "warm",
  "lrvGuidance": { "dominant": 86, "secondary": 51, "accent": 24 },
  "scheme": "complementary",
  "rationale": "60% warm white maximizes light in the north-facing room; 30% soft taupe grounds textiles and case goods; 10% dusty teal provides a complementary accent to the warm undertone."
}
```

## 3. Floor Plan (space-planning-advisor)

```json
{
  "focalPoint": "Window wall with a low oak console and a leaning mirror.",
  "zones": [
    {
      "id": "relax",
      "function": "relax",
      "anchorPiece": "2.5-seat linen sofa",
      "placement": "Centered on the long west wall, 30cm off the wall for airflow.",
      "supportsPieces": ["walnut coffee table", "arc floor lamp"]
    },
    {
      "id": "work",
      "function": "work",
      "anchorPiece": "oak desk",
      "placement": "North wall opposite the bed, facing the window for daylight.",
      "supportsPieces": ["task chair", "task lamp"]
    }
  ],
  "trafficFlowPaths": [
    { "from": "door", "to": "window", "clearanceM": 1.0 },
    { "from": "door", "to": "closet", "clearanceM": 0.9 }
  ],
  "sightLines": [
    "On entry, the eye lands on the window console and mirror.",
    "From the sofa, sight line to the TV-wall niche is unbroken."
  ],
  "clearanceCheck": {
    "minimumWalkwayM": 0.9,
    "status": "ok",
    "violations": []
  }
}
```

## 4. Lighting Plan (lighting-advisor)

```json
{
  "layers": [
    {
      "layer": "ambient",
      "fixture": "Soft-dome pendant, 36cm, white interior",
      "kelvin": 2700,
      "approximateLumens": 1600,
      "placement": "Center ceiling, on dimmer",
      "cri": 90
    },
    {
      "layer": "task",
      "fixture": "Articulated desk lamp, brushed brass",
      "kelvin": 3000,
      "approximateLumens": 450,
      "placement": "Left of desk user, directed at work surface",
      "cri": 95
    },
    {
      "layer": "accent",
      "fixture": "Arc floor lamp",
      "kelvin": 2700,
      "approximateLumens": 700,
      "placement": "Behind right corner of sofa, directed at console",
      "cri": 90
    }
  ],
  "controlStrategy": "All on dimmers; task lamp on its own switch to allow work-only mode.",
  "renterFriendlyNote": "Use plug-in pendants with a swag hook; no ceiling wiring changes."
}
```

## 5. Material Recommendation (material-advisor)

```json
{
  "recommendations": [
    {
      "material": "Engineered oak plank, matte UV lacquer",
      "spec": "FSC-certified; wear layer >= 2mm",
      "durabilityNote": "Suitable for pets and young children; vacuum + damp mop only.",
      "sustainabilityNote": "FSC chain-of-custody; low-VOC lacquer."
    },
    {
      "material": "Wool blend flat-weave rug",
      "spec": "80% wool / 20% cotton; Martindale >= 25000",
      "durabilityNote": "Hides soil, durable, naturally flame retardant.",
      "sustainabilityNote": "Renewable fiber; natural latex backing."
    }
  ],
  "rationale": "Selected for pet-durability + low-VOC required + Scandinavian color tone."
}
```

## 6. Budget (budget-advisor)

```json
{
  "total": 3000,
  "currency": "USD",
  "tiers": [
    {
      "tier": "essentials",
      "label": "Function-first",
      "allocation": 0.65,
      "amount": 1950,
      "items": [
        { "label": "Queen bed frame", "amount": 600 },
        { "label": "Mattress", "amount": 900 },
        { "label": "Office desk + chair", "amount": 350 },
        { "label": "Blackout curtains", "amount": 100 }
      ]
    },
    {
      "tier": "upgrades",
      "label": "Quality bumps",
      "allocation": 0.25,
      "amount": 750,
      "items": [
        { "label": "Wool rug", "amount": 500 },
        { "label": "Layered lighting", "amount": 250 }
      ]
    },
    {
      "tier": "splurge",
      "label": "Statement",
      "allocation": 0.10,
      "amount": 300,
      "items": [
        { "label": "Statement art", "amount": 300 }
      ]
    }
  ],
  "phaseOrder": ["essentials", "upgrades", "splurge"],
  "affordabilityFlag": "within-budget"
}
```

## 7. Accessibility Checklist (accessibility-advisor)

```json
{
  "checklist": [
    {
      "id": "lever-handles",
      "label": "Replace round door knobs with lever handles.",
      "priority": "P0",
      "rationale": "Easier for arthritic or limited-grip hands."
    },
    {
      "id": "switch-height",
      "label": "Place switches at 105cm centerline.",
      "priority": "P0",
      "rationale": "Within reach from a seated position and for children."
    },
    {
      "id": "grab-bar-blocking",
      "label": "Add plywood blocking in bathroom walls for future grab bars.",
      "priority": "P1",
      "rationale": "Avoids costly retrofit later if aging-in-place scope grows."
    }
  ]
}
```

## 8. Sustainability Checklist (sustainability-advisor)

```json
{
  "recommendations": [
    {
      "surface": "paint",
      "spec": "Low-VOC interior latex, GREENGUARD Gold",
      "rationale": "Reduces off-gassing in low-ventilation rooms.",
      "priority": "P0"
    },
    {
      "surface": "lighting",
      "spec": "LED-only, CRI >= 90, Energy Star certified",
      "rationale": "Lower energy use and full-spectrum color rendering.",
      "priority": "P0"
    },
    {
      "surface": "furniture",
      "spec": "Second-hand first; FSC-certified solid wood second",
      "rationale": "Circular-economy first; FSC if buying new.",
      "priority": "P1"
    }
  ]
}
```

## 9. Room Audit (room-audit)

```json
{
  "findings": [
    {
      "dimension": "balance",
      "severity": "warning",
      "evidence": "All case goods clustered on one wall.",
      "fix": "Move a low bookshelf to the opposite wall to distribute visual weight."
    },
    {
      "dimension": "lighting",
      "severity": "critical",
      "evidence": "Single ceiling fixture in a work zone.",
      "fix": "Add a task layer at the desk and an accent floor lamp behind the sofa."
    }
  ],
  "prioritized": [
    { "priority": "P0", "item": "Add task lighting at the desk." },
    { "priority": "P1", "item": "Rebalance case goods across walls." }
  ]
}
```

## 10. Personalization Trade-off (personalization-advisor)

```json
{
  "ranked": [
    { "id": "removable-wallpaper", "label": "Removable wallpaper accent wall", "score": 0.83, "rank": 1 },
    { "id": "leaned-art-wall", "label": "Leaned art gallery (floor + shelf)", "score": 0.71, "rank": 2 },
    { "id": "fabric-panels", "label": "Tension-rod fabric panels", "score": 0.58, "rank": 3 }
  ],
  "tieBreaker": "When two options score within 0.05, prefer the one with the smallest reversal cost."
}
```

## Standing Disclaimer

> This skill provides general, educational, and analytical interior-design information only. It is not a substitute for the services of a licensed interior designer, architect, structural engineer, electrician, plumber, or contractor. Structural changes (including load-bearing wall removal), electrical or plumbing work, kitchen/bath rewires, gas-line work, roof changes, and any work requiring a permit or code-compliance certification require review and sign-off by an appropriately licensed professional before execution.
