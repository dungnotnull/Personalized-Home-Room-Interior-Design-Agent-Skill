'use strict';

const fs = require('fs');
const path = require('path');

const runner = require('./lib/runner');

const REFERENCES_DIR = path.resolve(__dirname, '..', 'references');
const ASSETS_DIR = path.resolve(__dirname, '..', 'assets');
const CONFIG_DIR = path.resolve(__dirname, '..', 'config');

const EXPECTED_REFERENCES = [
  'agent-architecture.md',
  'design-principles.md',
  'color-theory.md',
  'space-planning.md',
  'lighting-design.md',
  'material-and-finishes.md',
  'accessibility-and-ergonomics.md',
  'sustainable-design.md',
  'personalization-decision-framework.md',
  'style-catalog.md'
];

const EXPECTED_ASSETS = [
  'architecture-diagram.md',
  'design-decision-tree.md',
  'output-schemas.md',
  'room-checklist.md'
];

function wordCount(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const tokens = text.split(/\s+/).filter(Boolean);
  return tokens.length;
}

runner.test('every required reference file exists', () => {
  EXPECTED_REFERENCES.forEach((ref) => {
    const p = path.join(REFERENCES_DIR, ref);
    runner.assertTruthy(fs.existsSync(p), `Missing reference: ${ref}`);
  });
});

runner.test('every reference has substantive content (>= 200 words)', () => {
  EXPECTED_REFERENCES.forEach((ref) => {
    const p = path.join(REFERENCES_DIR, ref);
    const wc = wordCount(p);
    runner.assertTruthy(wc >= 200, `${ref} is too thin (${wc} words)`);
  });
});

runner.test('color-theory.md mentions 60-30-10 and LRV', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'color-theory.md'), 'utf8');
  runner.assertTruthy(text.indexOf('60-30-10') !== -1, 'must mention 60-30-10');
  runner.assertTruthy(text.indexOf('LRV') !== -1, 'must mention LRV');
});

runner.test('space-planning.md mentions primary walkway and focal point', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'space-planning.md'), 'utf8');
  runner.assertTruthy(text.toLowerCase().indexOf('primary walkway') !== -1);
  runner.assertTruthy(text.toLowerCase().indexOf('focal point') !== -1);
});

runner.test('lighting-design.md describes three layers and CRI', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'lighting-design.md'), 'utf8');
  runner.assertTruthy(text.indexOf('Ambient') !== -1);
  runner.assertTruthy(text.indexOf('Task') !== -1);
  runner.assertTruthy(text.indexOf('Accent') !== -1);
  runner.assertTruthy(text.indexOf('CRI') !== -1);
});

runner.test('material-and-finishes.md mentions Martindale and FSC', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'material-and-finishes.md'), 'utf8');
  runner.assertTruthy(text.indexOf('Martindale') !== -1);
  runner.assertTruthy(text.indexOf('FSC') !== -1);
  runner.assertTruthy(text.indexOf('GREENGUARD') !== -1);
});

runner.test('accessibility-and-ergonomics.md covers all five accessibility scopes', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'accessibility-and-ergonomics.md'), 'utf8');
  ['aging in place', 'wheelchair', 'low vision', 'sensory', 'multi-gen'].forEach((scope) => {
    runner.assertTruthy(text.toLowerCase().indexOf(scope) !== -1, `must cover ${scope}`);
  });
});

runner.test('sustainable-design.md references all four certification bodies', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'sustainable-design.md'), 'utf8');
  ['FSC', 'GREENGUARD', 'OEKO-TEX', 'Energy Star'].forEach((body) => {
    runner.assertTruthy(text.indexOf(body) !== -1, `must reference ${body}`);
  });
});

runner.test('personalization-decision-framework.md shows worked MCDA example', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'personalization-decision-framework.md'), 'utf8');
  runner.assertTruthy(text.indexOf('Modular freestanding') !== -1, 'must include worked example');
  runner.assertTruthy(text.indexOf('0.86') !== -1, 'must include winning score');
});

runner.test('style-catalog.md lists all bundled styles', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'style-catalog.md'), 'utf8');
  ['Scandinavian', 'Mid-Century Modern', 'Japandi', 'Modern Minimalist', 'Bohemian', 'Industrial', 'Coastal', 'Farmhouse', 'Art Deco', 'Maximalist', 'Wabi-Sabi', 'Transitional'].forEach((s) => {
    runner.assertTruthy(text.indexOf(s) !== -1, `must list ${s}`);
  });
});

runner.test('design-principles.md describes the seven elements and seven principles', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'design-principles.md'), 'utf8');
  ['Space', 'Line', 'Form', 'Light', 'Color', 'Texture', 'Pattern'].forEach((el) => {
    runner.assertTruthy(text.indexOf(el) !== -1, `must list element ${el}`);
  });
  ['Balance', 'Proportion', 'Emphasis', 'Rhythm', 'Harmony', 'Contrast', 'Detail'].forEach((p) => {
    runner.assertTruthy(text.indexOf(p) !== -1, `must list principle ${p}`);
  });
});

runner.test('agent-architecture.md explains the router pattern', () => {
  const text = fs.readFileSync(path.join(REFERENCES_DIR, 'agent-architecture.md'), 'utf8');
  runner.assertTruthy(text.toLowerCase().indexOf('router') !== -1);
  runner.assertTruthy(text.toLowerCase().indexOf('progressive disclosure') !== -1);
});

runner.test('every required asset file exists', () => {
  EXPECTED_ASSETS.forEach((a) => {
    const p = path.join(ASSETS_DIR, a);
    runner.assertTruthy(fs.existsSync(p), `Missing asset: ${a}`);
  });
});

runner.test('output-schemas.md shows JSON examples for each advisor', () => {
  const text = fs.readFileSync(path.join(ASSETS_DIR, 'output-schemas.md'), 'utf8');
  ['style-advisor', 'color-palette-advisor', 'space-planning-advisor', 'lighting-advisor', 'material-advisor', 'budget-advisor', 'accessibility-advisor', 'sustainability-advisor', 'room-audit', 'personalization-advisor'].forEach((a) => {
    runner.assertTruthy(text.indexOf(a) !== -1, `must include schema section for ${a}`);
  });
});

runner.test('design-decision-tree.md shows routing tree', () => {
  const text = fs.readFileSync(path.join(ASSETS_DIR, 'design-decision-tree.md'), 'utf8');
  runner.assertTruthy(text.indexOf('START') !== -1);
  runner.assertTruthy(text.indexOf('personalization-advisor') !== -1);
  runner.assertTruthy(text.indexOf('accessibility-advisor') !== -1);
});

runner.test('config files all exist and are valid JSON', () => {
  ['defaults.json', 'design-profiles.json', 'style-catalog.json', 'feature-flags.json', 'llm.json', 'schema.json'].forEach((f) => {
    const p = path.join(CONFIG_DIR, f);
    runner.assertTruthy(fs.existsSync(p), `Missing config: ${f}`);
    JSON.parse(fs.readFileSync(p, 'utf8'));
  });
});

runner.test('config/defaults.json clearance values are within published ranges', () => {
  const defaults = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'defaults.json'), 'utf8'));
  runner.assertTruthy(defaults.clearances.primaryWalkwayM >= 0.6 && defaults.clearances.primaryWalkwayM <= 2.5);
  runner.assertTruthy(defaults.clearances.doorwayM >= 0.7 && defaults.clearances.doorwayM <= 1.2);
  runner.assertTruthy(defaults.lighting.criMinimum >= 80 && defaults.lighting.criMinimum <= 100);
});

runner.test('config/style-catalog.json style ids are kebab-case', () => {
  const styles = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'style-catalog.json'), 'utf8')).styles;
  const re = /^[a-z][a-z0-9-]*[a-z0-9]$/;
  styles.forEach((s) => runner.assertTruthy(re.test(s.id), `${s.id} must be kebab-case`));
});

runner.test('PROJECT-detail.md describes scope, users, success criteria', () => {
  const text = fs.readFileSync(path.resolve(__dirname, '..', 'PROJECT-detail.md'), 'utf8');
  ['Problem Statement', 'Target Users', 'Functional Specification', 'Out of Scope', 'Knowledge Base Dependency', 'Success Criteria'].forEach((section) => {
    runner.assertTruthy(text.indexOf(section) !== -1, `must contain section ${section}`);
  });
});

runner.test('SKILL.md has required YAML frontmatter', () => {
  const text = fs.readFileSync(path.resolve(__dirname, '..', 'SKILL.md'), 'utf8');
  runner.assertTruthy(text.startsWith('---\n'));
  runner.assertTruthy(text.indexOf('name: personalized-interior-design') !== -1);
  runner.assertTruthy(text.indexOf('description:') !== -1);
});

runner.test('CLAUDE.md includes standing disclaimer', () => {
  const text = fs.readFileSync(path.resolve(__dirname, '..', 'CLAUDE.md'), 'utf8');
  runner.assertTruthy(text.indexOf('licensed interior designer') !== -1);
  runner.assertTruthy(text.indexOf('structural engineer') !== -1);
});

runner.summary();
