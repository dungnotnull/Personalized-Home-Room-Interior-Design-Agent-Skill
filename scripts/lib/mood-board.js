'use strict';

function assertInputs(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('buildMoodBoard requires an input object.');
  }
  if (typeof input.styleLabel !== 'string' || input.styleLabel.length === 0) {
    throw new Error('input.styleLabel is required.');
  }
  if (!Array.isArray(input.dominantColors) || input.dominantColors.length === 0) {
    throw new Error('input.dominantColors must be a non-empty array of {id,label,hex} objects.');
  }
  input.dominantColors.forEach((c, i) => {
    if (typeof c.id !== 'string' || typeof c.label !== 'string' || typeof c.hex !== 'string') {
      throw new Error(`dominantColors[${i}] must have {id,label,hex}.`);
    }
  });
  if (!Array.isArray(input.materials) || input.materials.length === 0) {
    throw new Error('input.materials must be a non-empty array of strings.');
  }
  if (typeof input.decorDensity !== 'string' || input.decorDensity.length === 0) {
    throw new Error('input.decorDensity is required.');
  }
}

function buildMoodBoard(input) {
  assertInputs(input);
  const palette = input.dominantColors.map((c) => ({ id: c.id, label: c.label, hex: c.hex }));
  const textures = input.materials.map((m) => m.toLowerCase());
  const patterns = derivePatterns(input.styleLabel, textures);
  const imagery = deriveImagery(input.styleLabel, palette);
  return {
    title: `${input.styleLabel} mood board`,
    palette,
    materials: textures,
    patterns,
    imagery,
    decorDensity: input.decorDensity,
    notes: input.notes || []
  };
}

function derivePatterns(styleLabel, textures) {
  const label = styleLabel.toLowerCase();
  if (label.indexOf('scandinavian') !== -1 || label.indexOf('japandi') !== -1 || label.indexOf('minimal') !== -1) {
    return ['solid weaves', 'subtle stripe', 'low-contrast texture'];
  }
  if (label.indexOf('bohemian') !== -1) {
    return ['kilim', 'suzani', 'ikat', 'macrame knot'];
  }
  if (label.indexOf('mid-century') !== -1) {
    return ['atomic starburst', 'geometric tessellation', 'kidney shape'];
  }
  if (label.indexOf('art deco') !== -1 || label.indexOf('maximal') !== -1) {
    return ['chevron', 'sunburst', 'fluted'];
  }
  if (label.indexOf('coastal') !== -1) {
    return ['cable knit', 'sea-stripe', 'rope weave'];
  }
  if (label.indexOf('farmhouse') !== -1) {
    return ['gingham', ' ticking stripe', 'woven check'];
  }
  if (label.indexOf('industrial') !== -1) {
    return ['wire grid', 'riveted panel', 'concrete pour'];
  }
  if (textures.indexOf('raw plaster') !== -1 || textures.indexOf('kintsugi ceramics') !== -1) {
    return ['organic crackle', 'irregular glaze'];
  }
  return ['solid weave', 'low-contrast stripe'];
}

function deriveImagery(styleLabel, palette) {
  const label = styleLabel.toLowerCase();
  const accent = palette[2] ? palette[2].label : 'accent';
  const secondary = palette[1] ? palette[1].label : 'secondary';
  if (label.indexOf('scandinavian') !== -1) {
    return ['paper lantern in soft daylight', 'low oak console with a single stoneware vase'];
  }
  if (label.indexOf('japandi') !== -1) {
    return ['low platform bed with raw linen sheets', 'paper floor lamp casting soft shadow'];
  }
  if (label.indexOf('mid-century') !== -1) {
    return [`walnut credenza with a mustard ceramic lamp`, `${accent} wall clock above`];
  }
  if (label.indexOf('bohemian') !== -1) {
    return ['rattan peacock chair layered with kilim cushion', 'hanging pothos in macrame hanger'];
  }
  if (label.indexOf('industrial') !== -1) {
    return ['steel-framed shelf with Edison bulbs', 'reclaimed-wood bench on concrete floor'];
  }
  if (label.indexOf('coastal') !== -1) {
    return ['slipcovered linen sofa with cable-knit throw', `${secondary} striped rug underfoot`];
  }
  if (label.indexOf('farmhouse') !== -1) {
    return ['apron-front sink with schoolhouse pendant overhead', 'woven basket storage under counter'];
  }
  if (label.indexOf('art deco') !== -1) {
    return ['velvet channel-tufted sofa against marble fireplace', 'brass tiered chandelier overhead'];
  }
  if (label.indexOf('maximal') !== -1) {
    return ['gallery wall with framed prints in mixed frames', `${accent} velvet armchair with patterned pillow`];
  }
  if (label.indexOf('wabi-sabi') !== -1) {
    return ['live-edge table with a kintsugi vessel', 'raw plaster wall in soft daylight'];
  }
  if (label.indexOf('transitional') !== -1) {
    return ['roll-arm sofa with travertine coffee table', 'brushed brass arc lamp'];
  }
  return ['focal wall anchor in soft light', 'detail of the secondary material'];
}

module.exports = {
  buildMoodBoard,
  derivePatterns,
  deriveImagery
};
