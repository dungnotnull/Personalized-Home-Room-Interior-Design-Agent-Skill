'use strict';

const fs = require('fs');
const path = require('path');
const loadConfig = require('./lib/load-config');
const mcdm = require('./lib/mcdm');
const floorPlan = require('./lib/floor-plan');
const budget = require('./lib/budget');
const color = require('./lib/color');
const disclaimer = require('./lib/disclaimer');
const citations = require('./lib/citations');
const logger = require('./lib/logger');

function pickStylesForProfile(profile, preferences) {
  const styles = loadConfig.get('styles').styles;
  if (!Array.isArray(styles) || styles.length === 0) {
    throw new Error('Style catalog is empty or missing.');
  }
  const stated = (preferences && Array.isArray(preferences.statedStyleIds) ? preferences.statedStyleIds : [])
    .map((s) => s.toLowerCase());

  const constraints = (profile.constraints || []).map((c) => c.toLowerCase());
  const household = (profile.household || []).map((h) => h.toLowerCase());
  const renter = constraints.indexOf('renter-no-paint') !== -1 || constraints.indexOf('renter-no-fixtures') !== -1;
  const lowLight = constraints.indexOf('low-light') !== -1;
  const lowSensory = household.indexOf('accessibility-needs') !== -1 || constraints.indexOf('low-voc-required') !== -1;
  const kids = household.indexOf('family-young-children') !== -1;

  function score(style) {
    let s = 0.5;
    if (stated.indexOf(style.id) !== -1) s += 0.3;
    const w = (preferences && typeof preferences.warmAffinity === 'number') ? preferences.warmAffinity : 0.5;
    const warmthDelta = Math.abs(style.colorTone.warm - w);
    s -= warmthDelta * 0.2;
    s += style.colorTone.neutral * 0.05;
    if (renter && ['scandinavian', 'japandi', 'modern-minimalist', 'transitional'].indexOf(style.id) !== -1) s += 0.12;
    if (lowLight && ['scandinavian', 'modern-minimalist', 'coastal'].indexOf(style.id) !== -1) s += 0.10;
    if (lowSensory && ['scandinavian', 'japandi', 'wabi-sabi', 'modern-minimalist'].indexOf(style.id) !== -1) s += 0.10;
    if (kids && ['scandinavian', 'mid-century-modern', 'farmhouse', 'transitional'].indexOf(style.id) !== -1) s += 0.05;
    const decorDensity = (preferences && preferences.decorDensity) || 'balanced';
    if (style.decorDensity === decorDensity) s += 0.05;
    return Number(s.toFixed(3));
  }

  const scored = styles.map((s) => ({ style: s, score: score(s) }));
  scored.sort((a, b) => b.score - a.score);
  const primary = scored[0];
  let secondary = scored.find((entry) => entry.style.id !== primary.style.id);
  if (!secondary) secondary = scored[1] || primary;

  return { primary, secondary };
}

function recommendStyle(input) {
  if (!input || !input.profile || !Array.isArray(input.profile.household) || !Array.isArray(input.profile.functions)) {
    throw new Error('recommendStyle: input.profile.household and functions are required.');
  }
  const { primary, secondary } = pickStylesForProfile(input.profile, input.preferences);
  const adaptation = deriveAdaptation(primary.style, input.profile, input.preferences);
  return {
    primary: {
      id: primary.style.id,
      label: primary.style.label,
      rationale: `${primary.style.label} aligns with stated warmth affinity and the dominant household / constraint mix. Summary: ${primary.style.summary}`
    },
    secondary: {
      id: secondary.style.id,
      label: secondary.style.label,
      rationale: `${secondary.style.label} pairs cleanly as a secondary direction without competing for visual weight.`
    },
    adaptation
  };
}

function deriveAdaptation(style, profile, preferences) {
  const constraints = (profile.constraints || []).map((c) => c.toLowerCase());
  const renter = constraints.indexOf('renter-no-paint') !== -1;
  const notes = [];
  notes.push(`Anchor with: ${style.keyPieces.slice(0, 2).join(', ')}.`);
  if (renter) {
    notes.push('Renter-friendly: use removable wallpaper, leaned art, and plug-in lighting; no ceiling or wall fixture changes.');
  }
  notes.push(`Avoid: ${style.avoid.slice(0, 2).join(', ')}.`);
  const accent = (preferences && preferences.decorDensity) || 'balanced';
  if (accent === 'maximalist') notes.push('Even with a layered direction, anchor every new piece to a clear focal point.');
  return notes;
}

function recommendMaterials(input) {
  if (!input || typeof input.styleId !== 'string') throw new Error('recommendMaterials: input.styleId required.');
  if (typeof input.surface !== 'string') throw new Error('recommendMaterials: input.surface required.');
  const styles = loadConfig.get('styles').styles;
  const style = styles.find((s) => s.id === input.styleId.toLowerCase());
  if (!style) throw new Error(`Unknown style id: ${input.styleId}`);

  const surface = input.surface;
  const durabilityNeed = (input.durabilityNeed || 'medium').toLowerCase();
  const vocPreference = (input.vocPreference || 'neutral').toLowerCase();
  const lowVocRequired = vocPreference === 'low-voc-required';
  const highTraffic = durabilityNeed === 'high-traffic-pets-kids';

  const materialBySurface = {
    flooring: flooringMaterial(style, highTraffic, lowVocRequired),
    walls: wallsMaterial(style, lowVocRequired),
    textiles: textilesMaterial(style, highTraffic),
    hardware: hardwareMaterial(style),
    countertop: countertopMaterial(style, highTraffic)
  };

  const recs = materialBySurface[surface];
  if (!recs) throw new Error(`Unknown surface: ${surface}`);

  return citations.attach({
    recommendations: recs.map((m) => ({
      material: m.material,
      spec: m.spec,
      durabilityNote: m.durabilityNote,
      sustainabilityNote: m.sustainabilityNote
    })),
    rationale: `Selected for style '${style.id}' + durability '${durabilityNeed}' + VOC preference '${vocPreference}'.`
  }, 'material-advisor');
}

function flooringMaterial(style, highTraffic, lowVocRequired) {
  const base = style.materials.join(', ');
  if (highTraffic) {
    return [
      {
        material: 'Engineered oak plank, matte UV lacquer',
        spec: 'Wear layer >= 2mm; FSC-certified',
        durabilityNote: 'Stable under humidity swings; suitable for pets and young children.',
        sustainabilityNote: 'FSC chain-of-custody; low-VOC lacquer if specified.'
      },
      {
        material: 'Luxury vinyl plank (LVP)',
        spec: 'Wear layer >= 0.5mm; certified low-VOC (FloorScore)',
        durabilityNote: 'Highly water- and scratch-resistant; forgiving of accidents.',
        sustainabilityNote: 'Choose FloorScore-certified; not biodegradable.'
      }
    ];
  }
  if (lowVocRequired) {
    return [
      {
        material: 'Solid oak plank, natural oil finish',
        spec: 'FSC-certified; low-VOC natural hardwax oil',
        durabilityNote: 'Refinishable surface; minor scratches blend with oil refresh.',
        sustainabilityNote: 'Renewable; low-VOC; circular-economy friendly.'
      }
    ];
  }
  return [
    {
      material: base.split(',').slice(0, 2).join(', ').trim() + ' (primary)',
      spec: 'Per style direction',
      durabilityNote: 'Medium durability; use a quality rug in high-traffic zones.',
      sustainabilityNote: 'Specify low-VOC finishes where possible.'
    }
  ];
}

function wallsMaterial(style, lowVocRequired) {
  if (lowVocRequired) {
    return [
      {
        material: 'Low-VOC interior latex',
        spec: 'GREENGUARD Gold certified',
        durabilityNote: 'Washable eggshell finish for living areas.',
        sustainabilityNote: 'Reduces off-gassing; safe for infants and chemical sensitivities.'
      }
    ];
  }
  return [
    {
      material: 'Eggshell interior latex',
      spec: 'Matched to dominant color tone',
      durabilityNote: 'Easy to clean; durable for living areas.',
      sustainabilityNote: 'Specify low-VOC if children or pets are present.'
    },
    {
      material: 'Limewash plaster (optional accent wall)',
      spec: 'Mineral-based, no off-gassing',
      durabilityNote: 'Soft, natural variation; touch-up friendly.',
      sustainabilityNote: 'Mineral and breathable; very low VOC.'
    }
  ];
}

function textilesMaterial(style, highTraffic) {
  if (highTraffic) {
    return [
      {
        material: 'Performance velvet or polyester blend',
        spec: 'Martindale >= 50000; stain-resistant finish',
        durabilityNote: 'Spill- and scratch-tolerant; suitable for pets and children.',
        sustainabilityNote: 'Lower recyclability; choose certified low-VOC foam cushions.'
      }
    ];
  }
  return [
    {
      material: 'Linen or linen-blend upholstery',
      spec: 'Martindale >= 25000; removable covers',
      durabilityNote: 'Comfortable, breathable; spot clean only.',
      sustainabilityNote: 'Natural fiber; renewable; biodegradable at end of life.'
    },
    {
      material: 'Wool blend flat-weave rug',
      spec: '80% wool / 20% cotton',
      durabilityNote: 'Hides soil; naturally flame retardant.',
      sustainabilityNote: 'Renewable fiber; natural latex backing.'
    }
  ];
}

function hardwareMaterial(style) {
  return [
    {
      material: 'Brushed brass cabinet pull',
      spec: 'Matched to style accent tone',
      durabilityNote: 'Hard-wearing; develops patina.',
      sustainabilityNote: 'Specify solid brass (recyclable) over plated steel.'
    }
  ];
}

function countertopMaterial(style, highTraffic) {
  return [
    {
      material: 'Quartz composite',
      spec: 'Non-porous; certified low-VOC',
      durabilityNote: 'Stain- and heat-resistant; ideal for kitchens.',
      sustainabilityNote: 'Specify low-silica fabrication processes.'
    },
    {
      material: 'Solid walnut butcher block',
      spec: 'FSC-certified; food-safe oil finish',
      durabilityNote: 'Refinishable; soft under dishware.',
      sustainabilityNote: 'Renewable; FSC required.'
    }
  ];
}

function routeAdvisors(input) {
  const flags = loadConfig.get('flags').flags;
  const advisory = [];
  if (input.hasConflict && flags.enablePersonalizationAdvisor) advisory.push('personalization-advisor');
  if (input.styleRequested !== false && flags.enableStyleAdvisor) advisory.push('style-advisor');
  if (input.colorRequested !== false && flags.enableColorPaletteAdvisor) advisory.push('color-palette-advisor');
  if (input.layoutRequested !== false && flags.enableSpacePlanningAdvisor) advisory.push('space-planning-advisor');
  if (input.lightingRequested !== false && flags.enableLightingAdvisor) advisory.push('lighting-advisor');
  if (input.materialRequested !== false && flags.enableMaterialAdvisor) advisory.push('material-advisor');
  if (input.budgetRequested !== false && flags.enableBudgetAdvisor) advisory.push('budget-advisor');
  if (input.accessibilityRequested !== false && flags.enableAccessibilityAdvisor) advisory.push('accessibility-advisor');
  if (input.sustainabilityRequested !== false && flags.enableSustainabilityAdvisor) advisory.push('sustainability-advisor');
  if (input.evidenceBasedRequested && flags.enableEvidenceBasedDesignAdvisor) advisory.push('evidence-based-design-advisor');
  if (input.biophilicRequested && flags.enableBiophilicDesignAdvisor) advisory.push('biophilic-design-advisor');
  return advisory;
}

function recommendDesign(input) {
  const startedAt = Date.now();
  logger.info('recommendDesign.start', { hasInput: !!input });
  try {
    if (!input || typeof input !== 'object') throw new Error('recommendDesign requires an input object.');
    const profile = input.profile || {};
    const preferences = input.preferences || {};
    const room = input.room || null;
    const budgetBrief = input.budget || null;

    const advisory = routeAdvisors({
      hasConflict: !!(input.hasConflict),
      styleRequested: input.styleRequested,
      colorRequested: input.colorRequested,
      layoutRequested: input.layoutRequested,
      lightingRequested: input.lightingRequested,
      materialRequested: input.materialRequested,
      budgetRequested: !!budgetBrief,
      accessibilityRequested: input.accessibilityRequested,
      sustainabilityRequested: input.sustainabilityRequested,
      evidenceBasedRequested: !!input.evidenceBasedRequested,
      biophilicRequested: !!input.biophilicRequested
    });

    const output = {
      advisory,
      style: recommendStyle({ profile, preferences }),
      ...(input.colorRequested !== false ? { palette: undefined } : {}),
      layout: room ? floorPlan.proposeLayout({
        room,
        requiredFunctions: profile.functions || ['relax'],
        mustIncludePieces: input.mustIncludePieces || []
      }) : undefined,
      materials: recommendMaterials({
        styleId: preferences.statedStyleIds && preferences.statedStyleIds[0] ? preferences.statedStyleIds[0] : 'scandinavian',
        surface: input.surface || 'flooring',
        durabilityNeed: input.durabilityNeed,
        vocPreference: input.vocPreference
      }),
      budget: budgetBrief ? budget.allocate(budgetBrief) : undefined,
      ...(input.accessibilityRequested ? { accessibility: { checklist: [] } } : {}),
      ...(input.sustainabilityRequested ? { sustainability: { recommendations: [] } } : {})
    };

    if (input.personalizationInput) {
      output.personalization = mcdm.weightedSum(input.personalizationInput);
    }

    const elapsed = Date.now() - startedAt;
    logger.info('recommendDesign.complete', { advisory, elapsedMs: elapsed });
    const advisorId = input.personalizationInput ? 'personalization-advisor' : 'style-advisor';
    return citations.attach(disclaimer.attach(output), advisorId);
  } catch (err) {
    logger.error('recommendDesign.error', { message: err.message });
    throw err;
  }
}

function main(argv) {
  if (!Array.isArray(argv) || argv.length < 3) {
    process.stderr.write('Usage: node recommend-design.js <path-to-input-json>\n');
    return 1;
  }
  const inputPath = path.resolve(argv[2]);
  if (!fs.existsSync(inputPath)) {
    process.stderr.write(`Input file not found: ${inputPath}\n`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = recommendDesign(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return 0;
}

if (require.main === module) {
  const code = main(process.argv);
  process.exit(code);
}

module.exports = {
  recommendDesign,
  recommendStyle,
  recommendMaterials,
  routeAdvisors,
  pickStylesForProfile,
  deriveAdaptation,
  main
};
