'use strict';

const fs = require('fs');
const path = require('path');
const disclaimer = require('./lib/disclaimer');
const citations = require('./lib/citations');
const logger = require('./lib/logger');

const DIMENSION_FIXES = {
  balance: 'Distribute visual weight across the room: pair heavy case goods with a low bookshelf or a rug on the opposite side.',
  proportion: 'Match furniture scale to room size; replace oversized or undersized anchor pieces.',
  rhythm: 'Establish a clear visual rhythm with repeated accent color or material across 3+ points in the room.',
  emphasis: 'Establish a single focal point first (window, fireplace, art wall); arrange seating toward it.',
  harmony: 'Limit the palette to 3-4 colors and 2-3 materials so the room feels intentional.',
  color: 'Apply the 60-30-10 rule; verify the dominant color carries the room.',
  lighting: 'Layer ambient + task + accent; never rely on a single ceiling fixture.',
  'traffic-flow': 'Maintain at least 90cm primary walkway and 60cm secondary; pull furniture off the walls.',
  clutter: 'Add closed storage; corral small items into trays; remove pieces that do not earn their place.',
  ergonomics: 'Adjust desk height to 73cm, chair seat to 45cm; place task lighting to the side opposite the writing hand.',
  materials: 'Match materials to the household durability need; verify low-VOC for bedrooms and nurseries.',
  sustainability: 'Specify low-VOC paint, FSC wood, LED-only lighting, and second-hand first where possible.'
};

const SEVERITY_RANK = { critical: 3, warning: 2, info: 1 };

function auditRoom(input) {
  const startedAt = Date.now();
  logger.info('auditRoom.start', { observations: input && input.observations && input.observations.length });
  if (!input || !Array.isArray(input.observations) || input.observations.length === 0) {
    throw new Error('auditRoom: input.observations must be a non-empty array.');
  }
  const findings = input.observations
    .filter((o) => DIMENSION_FIXES[o.dimension] || true)
    .map((o) => ({
      dimension: o.dimension,
      severity: o.severity || 'warning',
      evidence: o.note,
      fix: DIMENSION_FIXES[o.dimension] || `Review the ${o.dimension} dimension against the references/design-principles.md checklist.`
    }));

  findings.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);

  const prioritized = findings.map((f, i) => ({
    priority: severityToPriority(f.severity, i),
    item: f.fix
  }));

  const elapsed = Date.now() - startedAt;
  logger.info('auditRoom.complete', { findings: findings.length, elapsedMs: elapsed });
  return citations.attach(disclaimer.attach({ findings, prioritized }), 'room-audit');
}

function severityToPriority(severity, index) {
  if (severity === 'critical') return 'P0';
  if (severity === 'warning') return index < 2 ? 'P1' : 'P2';
  return 'P2';
}

function auditAccessibility(input) {
  if (!input || !Array.isArray(input.scope) || input.scope.length === 0) {
    throw new Error('auditAccessibility: input.scope is a required non-empty array.');
  }
  const checklist = [];
  const roomFunction = input.roomFunction || 'general';

  if (input.scope.indexOf('aging-in-place') !== -1) {
    checklist.push({ id: 'lever-handles', label: 'Replace round door knobs with lever handles.', priority: 'P0', rationale: 'Easier for arthritic or limited-grip hands.' });
    checklist.push({ id: 'switch-height', label: 'Place wall switches at 105cm centerline.', priority: 'P0', rationale: 'Within reach from a seated position and for children.' });
    checklist.push({ id: 'grab-bar-blocking', label: 'Add plywood blocking in bathroom walls for future grab bars at 85cm centerline.', priority: 'P1', rationale: 'Avoids costly retrofit later.' });
    checklist.push({ id: 'non-slip-flooring', label: 'Specify non-slip flooring (slip-resistance rating R10 or higher) in wet zones.', priority: 'P0', rationale: 'Reduces fall risk.' });
  }
  if (input.scope.indexOf('wheelchair-user') !== -1) {
    checklist.push({ id: 'doorway-clear', label: 'Maintain at least 81cm clear doorway opening.', priority: 'P0', rationale: 'Standard wheelchair clearance.' });
    checklist.push({ id: 'turning-radius', label: 'Maintain a 150cm turning radius in primary rooms.', priority: 'P0', rationale: 'Wheelchair turning circle.' });
    checklist.push({ id: 'counter-height', label: 'Provide a 76cm work surface with 70cm under-counter knee clearance.', priority: 'P1', rationale: 'Workable height from a seated position.' });
  }
  if (input.scope.indexOf('low-vision') !== -1) {
    checklist.push({ id: 'contrast-trim', label: 'Add contrast trim around doorways and at the base of stairs.', priority: 'P0', rationale: 'Improves visual detectability for low-vision users.' });
    checklist.push({ id: 'task-lighting', label: 'Add dedicated task lighting at work surfaces, CRI >= 90.', priority: 'P0', rationale: 'Reduces eye strain and supports reading.' });
    checklist.push({ id: 'glare-control', label: 'Use matte finishes and adjustable window coverings to control glare.', priority: 'P1', rationale: 'Glare reduces usable vision.' });
  }
  if (input.scope.indexOf('sensory-friendly') !== -1) {
    checklist.push({ id: 'low-contrast-palette', label: 'Use a low-contrast, low-saturation palette.', priority: 'P0', rationale: 'Reduces visual overstimulation.' });
    checklist.push({ id: 'soft-acoustics', label: 'Add soft furnishings and rugs to absorb sound.', priority: 'P0', rationale: 'Reduces auditory overstimulation.' });
    checklist.push({ id: 'dim-warm-lighting', label: 'Use warm dimmable lighting; avoid flicker-prone fixtures.', priority: 'P0', rationale: 'Supports regulation and sleep.' });
    checklist.push({ id: 'hidden-storage', label: 'Use closed storage to reduce visible clutter.', priority: 'P1', rationale: 'Reduces sensory load.' });
  }
  if (input.scope.indexOf('multi-gen') !== -1) {
    checklist.push({ id: 'single-floor-living', label: 'Locate a bedroom and a full bath on the entry floor if possible.', priority: 'P0', rationale: 'Allows aging-in-place without stair dependency.' });
    checklist.push({ id: 'reinforced-rails', label: 'Specify reinforced stair rails on both sides.', priority: 'P1', rationale: 'Reduces fall risk for older residents.' });
  }
  if (roomFunction === 'bath' && checklist.length === 0) {
    checklist.push({ id: 'lever-faucets', label: 'Specify lever-handle faucets.', priority: 'P1', rationale: 'Easier grip for arthritic hands.' });
    checklist.push({ id: 'curbless-shower', label: 'Specify a curbless shower entry where feasible.', priority: 'P1', rationale: 'Removes a trip hazard.' });
  }

  return citations.attach(disclaimer.attach({ checklist }), 'accessibility-advisor');
}

function auditSustainability(input) {
  if (!input || !Array.isArray(input.surfaces) || input.surfaces.length === 0) {
    throw new Error('auditSustainability: input.surfaces must be a non-empty array.');
  }
  const map = {
    paint: { surface: 'paint', spec: 'Low-VOC interior latex, GREENGUARD Gold', rationale: 'Reduces off-gassing in low-ventilation rooms.', priority: 'P0' },
    flooring: { surface: 'flooring', spec: 'FSC-certified solid or engineered wood with low-VOC finish', rationale: 'Renewable material; better indoor air quality.', priority: 'P0' },
    textiles: { surface: 'textiles', spec: 'Natural fibers (wool, linen, cotton, hemp) certified OEKO-TEX', rationale: 'Biodegradable; safer for skin contact.', priority: 'P1' },
    lighting: { surface: 'lighting', spec: 'LED-only, CRI >= 90, Energy Star certified', rationale: 'Lower energy use and full-spectrum color.', priority: 'P0' },
    furniture: { surface: 'furniture', spec: 'Second-hand first; FSC-certified solid wood second', rationale: 'Circular-economy first; FSC if buying new.', priority: 'P1' },
    appliances: { surface: 'appliances', spec: 'Energy Star certified, right-sized', rationale: 'Lower lifetime energy use.', priority: 'P1' }
  };
  const recommendations = input.surfaces
    .map((surface) => map[surface])
    .filter(Boolean);

  if (recommendations.length === 0) {
    throw new Error(`auditSustainability: no recognized surfaces. Known: ${Object.keys(map).join(', ')}.`);
  }

  return citations.attach(disclaimer.attach({ recommendations }), 'sustainability-advisor');
}

function main(argv) {
  if (!Array.isArray(argv) || argv.length < 3) {
    process.stderr.write('Usage: node audit-room.js <room|accessibility|sustainability> <path-to-input-json>\n');
    return 1;
  }
  const command = argv[2];
  const inputPath = path.resolve(argv[3]);
  if (!fs.existsSync(inputPath)) {
    process.stderr.write(`Input file not found: ${inputPath}\n`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  let result;
  if (command === 'room') result = auditRoom(input);
  else if (command === 'accessibility') result = auditAccessibility(input);
  else if (command === 'sustainability') result = auditSustainability(input);
  else throw new Error(`Unknown audit command: ${command}`);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = {
  auditRoom,
  auditAccessibility,
  auditSustainability,
  severityToPriority,
  DIMENSION_FIXES,
  SEVERITY_RANK,
  main
};
