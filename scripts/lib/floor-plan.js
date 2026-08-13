'use strict';

const loadConfig = require('./load-config');

function rectangleArea(room) {
  if (!room || typeof room.widthM !== 'number' || typeof room.lengthM !== 'number') {
    throw new Error('room.widthM and room.lengthM are required numbers.');
  }
  return Number((room.widthM * room.lengthM).toFixed(3));
}

function maxClearanceAvailable(room) {
  if (room.widthM < 0 || room.lengthM < 0) {
    throw new Error('Room dimensions must be non-negative.');
  }
  return Number(Math.min(room.widthM, room.lengthM).toFixed(3));
}

function fitsWalkway(room, walkwayRequiredM) {
  const available = maxClearanceAvailable(room);
  if (available >= walkwayRequiredM) {
    return { status: 'ok', available, required: walkwayRequiredM, violations: [] };
  }
  return {
    status: 'warning',
    available,
    required: walkwayRequiredM,
    violations: [`Room is ${available}m in the tightest dimension; ${walkwayRequiredM}m recommended for primary walkway.`]
  };
}

function placeZone(zone, room) {
  const c = loadConfig.get('defaults');
  const requiredFunctions = Array.isArray(room.requiredFunctions) ? room.requiredFunctions : [];
  const placements = {
    relax: 'Anchor sofa on longest unbroken wall; allow 60cm circulation behind.',
    sleep: 'Place bed against the most stable wall, away from the door swing; 60cm on the longest accessible side.',
    work: 'Place desk perpendicular to the window wall for side daylight; avoid back-to-window glare.',
    dine: 'Center dining table under the pendant, 75cm clearance to wall on every chair-side.',
    cook: 'Maintain triangle path between fridge, sink, and cooktop; minimum 1.2m total walkway.',
    study: 'Locate desk against the quietest wall; bookshelf within 1.2m reach.',
    play: 'Define a soft-floored zone away from traffic and away from the window blind cords.',
    entertain: 'Anchor a conversational grouping within 1.2m face-to-face seat gap.',
    bath: 'Maintain 75cm clearance in front of fixtures; grab-bar blocking where applicable.',
    storage: 'Use closed storage on the longest wall; float shelving above eye level.',
    'guest-sleep': 'Use a sofa-bed or wall-bed in a zone that doubles as relax by day.',
    hobby: 'Define a work surface with task lighting and wipeable floor protection.'
  };
  const base = placements[zone.function] || `Anchor '${zone.anchorPiece}' on the most stable wall with ${c.clearances.conversationGapM}m conversation gap.`;
  const rule = requiredFunctions.indexOf(zone.function) === -1
    ? base
    : base;
  return base || rule;
}

function trafficFlow(room, zones) {
  if (!Array.isArray(zones) || zones.length === 0) {
    throw new Error('zones must be a non-empty array.');
  }
  const c = loadConfig.get('defaults');
  const door = (room.doorPositions && room.doorPositions[0]) || 'south';
  const window = (room.windowPositions && room.windowPositions[0]) || 'north';
  const paths = [];
  const labels = zones.map((z) => z.id || z.function);
  for (let i = 0; i < labels.length; i += 1) {
    paths.push({
      from: `door:${door}`,
      to: `zone:${labels[i]}`,
      clearanceM: c.clearances.primaryWalkwayM
    });
    if (i + 1 < labels.length) {
      paths.push({
        from: `zone:${labels[i]}`,
        to: `zone:${labels[i + 1]}`,
        clearanceM: c.clearances.secondaryWalkwayM
      });
    }
  }
  paths.push({ from: `door:${door}`, to: `window:${window}`, clearanceM: c.clearances.primaryWalkwayM });
  return paths;
}

function sightLines(room, zones) {
  const focal = zones[0] && zones[0].anchorPiece ? zones[0].anchorPiece : 'the room focal point';
  return [
    `On entry, the eye should land on ${focal}.`,
    'From the primary seating position, the path to the door should be unbroken by furniture taller than 90cm.',
    'From the work position, sight line to natural light should be lateral, not direct.'
  ];
}

function pickFocalPoint(room, zones) {
  if (room.windowPositions && room.windowPositions.length > 0) {
    const wall = `${room.windowPositions[0]} wall`;
    return `${wall}, anchored by ${zones[0] ? zones[0].anchorPiece : 'a low console and a leaning mirror'}.`;
  }
  if (zones.length > 0 && zones[0].anchorPiece) {
    return `Wall behind ${zones[0].anchorPiece}, framed by art or a soft architectural element.`;
  }
  return 'Wall opposite the primary entry, anchored by a statement piece or art.';
}

function proposeLayout(input) {
  const c = loadConfig.get('defaults');
  if (!input || !input.room) throw new Error('proposeLayout: input.room is required.');
  if (!Array.isArray(input.requiredFunctions) || input.requiredFunctions.length === 0) {
    throw new Error('proposeLayout: input.requiredFunctions must be a non-empty array.');
  }
  const room = input.room;
  const mustInclude = Array.isArray(input.mustIncludePieces) ? input.mustIncludePieces : [];

  const defaults = c.clearances;
  const walkway = fitsWalkway(room, defaults.primaryWalkwayM);

  const zones = input.requiredFunctions.map((fn, i) => ({
    id: `zone-${i + 1}`,
    function: fn,
    anchorPiece: defaultAnchorPieceFor(fn, mustInclude, i),
    placement: placeZone({ function: fn, anchorPiece: defaultAnchorPieceFor(fn, mustInclude, i) }, { requiredFunctions: input.requiredFunctions }),
    supportsPieces: []
  }));

  return {
    focalPoint: pickFocalPoint(room, zones),
    zones,
    trafficFlowPaths: trafficFlow(room, zones),
    sightLines: sightLines(room, zones),
    clearanceCheck: {
      minimumWalkwayM: defaults.primaryWalkwayM,
      status: walkway.status,
      violations: walkway.violations
    }
  };
}

function defaultAnchorPieceFor(fn, mustInclude, index) {
  const byFunction = {
    relax: '2.5-seat sofa',
    sleep: 'bed',
    work: 'desk',
    dine: 'dining table',
    cook: 'range + fridge + sink triangle',
    study: 'desk + bookshelf',
    play: 'soft-floored play area',
    entertain: 'conversational seating group',
    bath: 'vanity + shower + toilet',
    storage: 'closed storage console',
    'guest-sleep': 'sofa-bed',
    hobby: 'work surface + task lighting'
  };
  if (mustInclude[index]) return mustInclude[index];
  return byFunction[fn] || 'anchor piece';
}

module.exports = {
  rectangleArea,
  maxClearanceAvailable,
  fitsWalkway,
  placeZone,
  trafficFlow,
  sightLines,
  pickFocalPoint,
  proposeLayout
};
