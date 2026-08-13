'use strict';

const fs = require('fs');
const path = require('path');
const loadConfig = require('./lib/load-config');
const color = require('./lib/color');
const disclaimer = require('./lib/disclaimer');
const citations = require('./lib/citations');
const logger = require('./lib/logger');

const ANCHOR_COLORS = {
  'warm-white': { id: 'warm-white', label: 'Warm White', hex: '#F5EFE7', lrv: 86 },
  'off-white': { id: 'off-white', label: 'Off White', hex: '#EDE6D6', lrv: 80 },
  'soft-taupe': { id: 'soft-taupe', label: 'Soft Taupe', hex: '#B7A796', lrv: 51 },
  'oat': { id: 'oat', label: 'Oat', hex: '#D9C9AE', lrv: 70 },
  'sage': { id: 'sage', label: 'Sage', hex: '#A9B89B', lrv: 55 },
  'dusty-teal': { id: 'dusty-teal', label: 'Dusty Teal', hex: '#3D7B86', lrv: 24 },
  'mustard': { id: 'mustard', label: 'Mustard', hex: '#C58B2A', lrv: 38 },
  'rust': { id: 'rust', label: 'Rust', hex: '#9E3D2A', lrv: 18 },
  'navy': { id: 'navy', label: 'Navy', hex: '#1F2F4A', lrv: 8 },
  'plum': { id: 'plum', label: 'Plum', hex: '#5A2E4A', lrv: 12 },
  'walnut-brown': { id: 'walnut-brown', label: 'Walnut Brown', hex: '#5C3B22', lrv: 15 },
  'charcoal': { id: 'charcoal', label: 'Charcoal', hex: '#3B3F45', lrv: 10 },
  'pale-oak': { id: 'pale-oak', label: 'Pale Oak', hex: '#C9A66B', lrv: 60 },
  'greige': { id: 'greige', label: 'Greige', hex: '#B7AE9B', lrv: 65 },
  'brass': { id: 'brass', label: 'Brass', hex: '#B08D57', lrv: 35 },
  'soft-black': { id: 'soft-black', label: 'Soft Black', hex: '#222021', lrv: 6 }
};

const STYLE_DEFAULT_DOMINANT = {
  scandinavian: 'warm-white',
  japandi: 'off-white',
  'modern-minimalist': 'off-white',
  'mid-century-modern': 'oat',
  bohemian: 'greige',
  industrial: 'greige',
  coastal: 'warm-white',
  farmhouse: 'off-white',
  'art-deco': 'charcoal',
  maximalist: 'navy',
  'wabi-sabi': 'greige',
  transitional: 'warm-white'
};

const STYLE_DEFAULT_SCHEME = {
  scandinavian: 'monochromatic',
  japandi: 'monochromatic',
  'modern-minimalist': 'monochromatic',
  'mid-century-modern': 'complementary',
  bohemian: 'analogous',
  industrial: 'monochromatic',
  coastal: 'analogous',
  farmhouse: 'analogous',
  'art-deco': 'split-complementary',
  maximalist: 'triadic',
  'wabi-sabi': 'analogous',
  transitional: 'analogous'
};

const ROOM_DARK_BOOST = {
  'low-light': 0.10,
  'neutral': 0,
  'bright': -0.05
};

function pickDominant(styleId, lightCondition, anchorColorId) {
  if (anchorColorId && ANCHOR_COLORS[anchorColorId]) return ANCHOR_COLORS[anchorColorId];
  const styleKey = STYLE_DEFAULT_DOMINANT[styleId] ? styleId : 'scandinavian';
  const id = STYLE_DEFAULT_DOMINANT[styleKey];
  const base = ANCHOR_COLORS[id];
  const shift = ROOM_DARK_BOOST[lightCondition] || 0;
  if (!shift) return base;
  const shiftedHex = color.shiftLightness(base.hex, shift);
  return { ...base, hex: shiftedHex, lrv: color.estimateLrv(shiftedHex) };
}

function pickScheme(styleId) {
  return STYLE_DEFAULT_SCHEME[styleId] || 'analogous';
}

function buildPalette(input) {
  const startedAt = Date.now();
  logger.info('buildPalette.start', { styleId: input && input.styleId });
  if (!input || typeof input.styleId !== 'string') {
    throw new Error('buildPalette: input.styleId is required.');
  }
  if (typeof input.roomFunction !== 'string') {
    throw new Error('buildPalette: input.roomFunction is required.');
  }
  const styles = loadConfig.get('styles').styles;
  if (!styles.some((s) => s.id === input.styleId.toLowerCase())) {
    throw new Error(`buildPalette: unknown styleId '${input.styleId}'.`);
  }
  const lightCondition = input.lightCondition || 'neutral';
  if (['bright', 'neutral', 'low-light'].indexOf(lightCondition) === -1) {
    throw new Error(`buildPalette: invalid lightCondition '${lightCondition}'.`);
  }

  const cfg = loadConfig.get('defaults').colorPalette;
  const dominant = pickDominant(input.styleId, lightCondition, input.existingAnchorColorId);
  const schemeType = pickScheme(input.styleId);
  const scheme = color.buildScheme(dominant.hex, schemeType);

  const dominantToken = makeToken('dominant', dominant.id, dominant.label, dominant.hex);
  const secondaryToken = makeToken('secondary', `${dominant.id}-secondary`, deriveSecondaryLabel(dominant.label), scheme.secondary);
  const accentToken = makeToken('accent', `${dominant.id}-accent`, deriveAccentLabel(input.styleId), scheme.accent);

  validateRatios(cfg.ratios);

  const finishTone = color.warmVsCool(dominant.hex);

  const lrvGuidance = {
    dominant: dominantToken.lrv,
    secondary: secondaryToken.lrv,
    accent: accentToken.lrv
  };

  const rationale = composeRationale(input, schemeType, dominantToken, secondaryToken, accentToken, lightCondition);

  const elapsed = Date.now() - startedAt;
  logger.info('buildPalette.complete', { scheme: schemeType, elapsedMs: elapsed });

  return citations.attach(disclaimer.attach({
    dominant: dominantToken,
    secondary: secondaryToken,
    accent: accentToken,
    finishTone,
    lrvGuidance,
    scheme: schemeType,
    rationale
  }), 'color-palette-advisor');
}

function validateRatios(ratios) {
  const sum = ratios.dominant + ratios.secondary + ratios.accent;
  if (Math.abs(sum - 1) > 1e-6) {
    throw new Error(`Color ratios must sum to 1.0 (got ${sum}). Check config/defaults.json.`);
  }
}

function makeToken(role, id, label, hex) {
  return {
    id,
    label,
    hex,
    role,
    lrv: color.estimateLrv(hex)
  };
}

function deriveSecondaryLabel(label) {
  return `${label} Shade`;
}

function deriveAccentLabel(styleId) {
  const map = {
    scandinavian: 'Dusty Teal Accent',
    japandi: 'Soft Black Accent',
    'modern-minimalist': 'Charcoal Accent',
    'mid-century-modern': 'Mustard Accent',
    bohemian: 'Rust Accent',
    industrial: 'Rust Accent',
    coastal: 'Dusty Teal Accent',
    farmhouse: 'Sage Accent',
    'art-deco': 'Brass Accent',
    maximalist: 'Plum Accent',
    'wabi-sabi': 'Walnut Brown Accent',
    transitional: 'Brass Accent'
  };
  return map[styleId] || 'Accent Tone';
}

function composeRationale(input, scheme, dominant, secondary, accent, lightCondition) {
  const parts = [];
  parts.push(`60% ${dominant.label} (${Math.round(dominant.lrv)} LRV)`);
  parts.push(`30% ${secondary.label} (${Math.round(secondary.lrv)} LRV)`);
  parts.push(`10% ${accent.label} (${Math.round(accent.lrv)} LRV)`);
  const schemeText = `Color scheme: ${scheme}.`;
  const lightText = lightCondition === 'low-light'
    ? 'Light condition is low; dominant LRV kept high to bounce what little daylight the room receives.'
    : lightCondition === 'bright'
      ? 'Light condition is bright; a slightly darker dominant is acceptable because ambient light will compensate.'
      : 'Neutral light condition; mid-LRV dominant selected for versatility.';
  const functionText = functionRationale(input.roomFunction);
  return `${parts.join(' / ')}. ${schemeText} ${lightText} ${functionText}`;
}

function functionRationale(roomFunction) {
  const map = {
    sleep: 'Bedroom benefits from low-contrast, low-saturation palettes to support wind-down.',
    cook: 'Kitchens tolerate and benefit from energizing accents.',
    dine: 'Dining rooms lean warm to flatter food and skin tones.',
    work: 'Work rooms benefit from a cooler accent to support alertness.',
    relax: 'Relax rooms lean low-contrast and warm.',
    entertain: 'Entertaining rooms tolerate richer accent color.',
    study: 'Study rooms benefit from neutral dominant with one focused accent.',
    play: 'Play rooms tolerate saturated accents.',
    bath: 'Bathrooms benefit from clean dominant + a single durable accent.',
    storage: 'Storage rooms lean neutral dominant.',
    'guest-sleep': 'Guest sleep rooms are calm and low-contrast.',
    hobby: 'Hobby rooms tolerate accent color for inspiration.'
  };
  return map[roomFunction] || '';
}

function main(argv) {
  if (!Array.isArray(argv) || argv.length < 3) {
    process.stderr.write('Usage: node build-palette.js <path-to-input-json>\n');
    return 1;
  }
  const inputPath = path.resolve(argv[2]);
  if (!fs.existsSync(inputPath)) {
    process.stderr.write(`Input file not found: ${inputPath}\n`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = buildPalette(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = {
  buildPalette,
  pickDominant,
  pickScheme,
  ANCHOR_COLORS,
  STYLE_DEFAULT_DOMINANT,
  STYLE_DEFAULT_SCHEME,
  main
};
