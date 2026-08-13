'use strict';

function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function hexToRgb(hex) {
  if (typeof hex !== 'string') throw new Error('hex must be a string.');
  const normalized = hex.startsWith('#') ? hex.slice(1) : hex;
  if (normalized.length !== 6) throw new Error(`hex must be 6 chars, got '${hex}'.`);
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  if ([r, g, b].some((v) => Number.isNaN(v))) throw new Error(`Invalid hex color: ${hex}.`);
  return { r, g, b };
}

function rgbToHex(r, g, b) {
  const toPart = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toPart(r)}${toPart(g)}${toPart(b)}`;
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === rn) {
      h = 60 * (((gn - bn) / delta) % 6);
    } else if (max === gn) {
      h = 60 * ((bn - rn) / delta + 2);
    } else {
      h = 60 * ((rn - gn) / delta + 4);
    }
  }
  if (h < 0) h += 360;
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return { h: Number(h.toFixed(2)), s: Number(s.toFixed(4)), l: Number(l.toFixed(4)) };
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  return {
    r: clamp(Math.round((r + m) * 255), 0, 255),
    g: clamp(Math.round((g + m) * 255), 0, 255),
    b: clamp(Math.round((b + m) * 255), 0, 255)
  };
}

function estimateLrv(hex) {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return Number((luminance * 100).toFixed(1));
}

function shiftLightness(hex, delta) {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const newL = clamp(hsl.l + delta, 0, 1);
  const rgb = hslToRgb(hsl.h, hsl.s, newL);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function complementaryHex(hex) {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const complementH = (hsl.h + 180) % 360;
  const rgb = hslToRgb(complementH, hsl.s, hsl.l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function analogousHex(hex, offsetDegrees) {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const newH = (hsl.h + offsetDegrees + 360) % 360;
  const rgb = hslToRgb(newH, hsl.s, hsl.l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function triadicHex(hex, index) {
  if (index !== 1 && index !== 2) throw new Error('triadic index must be 1 or 2.');
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const newH = (hsl.h + index * 120) % 360;
  const rgb = hslToRgb(newH, hsl.s, hsl.l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function warmVsCool(hex) {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  if (hsl.h >= 0 && hsl.h <= 70) return 'warm';
  if (hsl.h >= 280 || hsl.h <= 0) return 'warm';
  if (hsl.h >= 180 && hsl.h < 280) return 'cool';
  return 'neutral';
}

function buildScheme(dominantHex, schemeType) {
  switch (schemeType) {
    case 'monochromatic':
      return {
        dominant: dominantHex,
        secondary: shiftLightness(dominantHex, -0.18),
        accent: shiftLightness(dominantHex, -0.32)
      };
    case 'analogous':
      return {
        dominant: dominantHex,
        secondary: analogousHex(dominantHex, 30),
        accent: analogousHex(dominantHex, -30)
      };
    case 'complementary':
      return {
        dominant: dominantHex,
        secondary: shiftLightness(dominantHex, -0.18),
        accent: complementaryHex(dominantHex)
      };
    case 'split-complementary':
      return {
        dominant: dominantHex,
        secondary: analogousHex(complementaryHex(dominantHex), 30),
        accent: analogousHex(complementaryHex(dominantHex), -30)
      };
    case 'triadic':
      return {
        dominant: dominantHex,
        secondary: triadicHex(dominantHex, 1),
        accent: triadicHex(dominantHex, 2)
      };
    default:
      throw new Error(`Unknown scheme type: ${schemeType}.`);
  }
}

module.exports = {
  clamp,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  estimateLrv,
  shiftLightness,
  complementaryHex,
  analogousHex,
  triadicHex,
  warmVsCool,
  buildScheme
};
