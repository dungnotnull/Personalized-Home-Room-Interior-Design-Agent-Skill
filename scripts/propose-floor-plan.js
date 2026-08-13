'use strict';

const fs = require('fs');
const path = require('path');
const loadConfig = require('./lib/load-config');
const floorPlanLib = require('./lib/floor-plan');
const disclaimer = require('./lib/disclaimer');
const citations = require('./lib/citations');
const logger = require('./lib/logger');

function proposeFloorPlan(input) {
  const startedAt = Date.now();
  logger.info('proposeFloorPlan.start', { hasRoom: !!input && !!input.room });
  if (!input || !input.room) throw new Error('proposeFloorPlan: input.room is required.');
  if (!Array.isArray(input.requiredFunctions) || input.requiredFunctions.length === 0) {
    throw new Error('proposeFloorPlan: input.requiredFunctions must be a non-empty array.');
  }
  const layout = floorPlanLib.proposeLayout({
    room: input.room,
    requiredFunctions: input.requiredFunctions,
    mustIncludePieces: input.mustIncludePieces || []
  });
  const elapsed = Date.now() - startedAt;
  logger.info('proposeFloorPlan.complete', { zones: layout.zones.length, elapsedMs: elapsed });
  return citations.attach(disclaimer.attach(layout), 'space-planning-advisor');
}

function proposeLighting(input) {
  if (!input || typeof input.roomAreaSqm !== 'number' || input.roomAreaSqm <= 0) {
    throw new Error('proposeLighting: input.roomAreaSqm must be a positive number.');
  }
  if (typeof input.roomFunction !== 'string') {
    throw new Error('proposeLighting: input.roomFunction is required.');
  }
  const renterConstraint = !!input.renterConstraint;
  const circadianPriority = !!input.circadianPriority;

  const cfg = loadConfig.get('defaults').lighting;
  const layers = [];
  layers.push(buildLayer('ambient', input.roomAreaSqm, cfg, input.roomFunction));
  layers.push(buildLayer('task', input.roomAreaSqm, cfg, input.roomFunction));
  layers.push(buildLayer('accent', input.roomAreaSqm, cfg, input.roomFunction));

  const controlStrategy = circadianPriority
    ? 'Use warm-dim bulbs on a tunable-white or dimmer; transition to <= 2700K one hour before sleep.'
    : 'All layers on dimmers; allow each layer to be switched independently.';

  const renterFriendlyNote = renterConstraint
    ? 'Use plug-in pendants with a swag hook and floor + table lamps; no ceiling or wall wiring changes.'
    : 'Hard-wire where possible; otherwise plug-in fixtures on switched outlets.';

  return citations.attach(disclaimer.attach({
    layers,
    controlStrategy,
    renterFriendlyNote
  }), 'lighting-advisor');
}

function buildLayer(layer, area, cfg, roomFunction) {
  const lumensPerSqm = cfg.lumensPerSquareMeter[layer];
  const kelvinRange = layer === 'task' ? cfg.taskKelvin : layer === 'accent' ? cfg.accentKelvin : cfg.ambientKelvin;
  const kelvin = Math.round((kelvinRange.min + kelvinRange.max) / 2);
  const approxLumens = Math.max(200, Math.round(area * lumensPerSqm));
  const fixture = pickFixture(layer, roomFunction);
  const placement = pickPlacement(layer, roomFunction);
  return {
    layer,
    fixture,
    kelvin,
    approximateLumens: approxLumens,
    placement,
    cri: cfg.criMinimum
  };
}

function pickFixture(layer, roomFunction) {
  const matrix = {
    ambient: {
      sleep: 'Soft-dome pendant on dimmer',
      cook: 'Recessed adjustable downlight',
      dine: 'Linear pendant over table',
      work: 'Soft-dome flush mount',
      relax: 'Linen-shade flush mount',
      entertain: 'Cluster of small pendants',
      study: 'Soft-dome flush mount',
      play: 'Soft-dome flush mount, opal diffuser',
      bath: 'Wet-location recessed downlight',
      storage: 'Linear flush mount',
      'guest-sleep': 'Linen-shade flush mount',
      hobby: 'Soft-dome pendant on dimmer'
    },
    task: {
      sleep: 'Articulated bedside reading lamp',
      cook: 'Under-cabinet LED strip, CRI 95',
      dine: 'Low-glare pendant 60cm above table',
      work: 'Asymmetric task light, directed at work surface',
      relax: 'Swing-arm floor lamp behind sofa',
      entertain: 'Pendant low-glare over serving surface',
      study: 'Asymmetric task light at desk',
      play: 'Plug-in table lamp, soft shade',
      bath: 'Wet-location vanity strip, CRI 95',
      storage: 'Closet-rated strip',
      'guest-sleep': 'Bedside reading lamp',
      hobby: 'Articulated task light at work surface'
    },
    accent: {
      sleep: 'Hidden LED strip behind headboard',
      cook: 'In-cabinet toe-kick LED strip',
      dine: 'Picture light above sideboard',
      work: 'Picture light or uplight at bookshelf',
      relax: 'Arc floor lamp directed at art',
      entertain: 'Picture light or uplight at art',
      study: 'Picture light at gallery wall',
      play: 'Color-changing strip on dimmer (low brightness only)',
      bath: 'Hidden LED strip at vanity toe-kick',
      storage: 'In-shelf LED strip',
      'guest-sleep': 'Plug-in table lamp on console',
      hobby: 'Picture light at inspiration wall'
    }
  };
  return (matrix[layer] && matrix[layer][roomFunction]) || `${layer} fixture appropriate to ${roomFunction}`;
}

function pickPlacement(layer, roomFunction) {
  const matrix = {
    ambient: {
      sleep: 'Center ceiling, on dimmer',
      cook: 'Distributed over work triangle',
      dine: '60cm above table',
      work: 'Center of room',
      relax: 'Center ceiling',
      entertain: 'Center seating zone',
      study: 'Center ceiling',
      play: 'Center ceiling',
      bath: 'Over vanity + shower',
      storage: 'Continuous strip',
      'guest-sleep': 'Center ceiling, on dimmer',
      hobby: 'Center ceiling, on dimmer'
    },
    task: {
      sleep: 'Bedside, directed away from partner',
      cook: 'Under upper cabinets',
      dine: 'Centered above table',
      work: 'Left of user, asymmetric',
      relax: 'Behind sofa corner',
      entertain: 'Over serving surface',
      study: 'Left of user at desk',
      play: 'Side table within reach',
      bath: 'Above vanity, beside mirror',
      storage: 'Continuous strip, motion-activated',
      'guest-sleep': 'Bedside table',
      hobby: 'At work surface'
    },
    accent: {
      sleep: 'Behind headboard, dim',
      cook: 'Above upper cabinets, dim',
      dine: 'Above sideboard',
      work: 'Above bookshelf',
      relax: 'Directed at art on focal wall',
      entertain: 'Uplight at plant or art',
      study: 'Gallery wall',
      play: 'Cove under shelving',
      bath: 'Toe-kick strip',
      storage: 'In-shelf strip',
      'guest-sleep': 'Console table',
      hobby: 'Above inspiration pinboard'
    }
  };
  return (matrix[layer] && matrix[layer][roomFunction]) || `${layer} placement for ${roomFunction}`;
}

function main(argv) {
  if (!Array.isArray(argv) || argv.length < 3) {
    process.stderr.write('Usage: node propose-floor-plan.js <floor-plan|lighting> <path-to-input-json>\n');
    return 1;
  }
  const command = argv[2];
  const inputPath = path.resolve(argv[3]);
  if (!fs.existsSync(inputPath)) {
    process.stderr.write(`Input file not found: ${inputPath}\n`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = command === 'lighting'
    ? proposeLighting(input)
    : proposeFloorPlan(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = {
  proposeFloorPlan,
  proposeLighting,
  buildLayer,
  pickFixture,
  pickPlacement,
  main
};
