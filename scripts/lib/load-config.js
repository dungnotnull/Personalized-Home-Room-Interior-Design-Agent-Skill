'use strict';

const fs = require('fs');
const path = require('path');
const validate = require('./validate');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const CONFIG_DIR = path.join(PROJECT_ROOT, 'config');

const FILES = {
  defaults: { file: 'defaults.json', schemaKey: 'Defaults' },
  profiles: { file: 'design-profiles.json', schemaKey: 'DesignProfilesFile' },
  styles: { file: 'style-catalog.json', schemaKey: 'StyleCatalogFile' },
  flags: { file: 'feature-flags.json', schemaKey: 'FeatureFlagsFile' },
  llm: { file: 'llm.json', schemaKey: 'LlmConfigFile' }
};

let cache = null;

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function loadAll() {
  if (cache) return cache;
  const schemaPath = path.join(CONFIG_DIR, 'schema.json');
  const schemaDoc = readJson(schemaPath);

  const loaded = {};
  Object.keys(FILES).forEach((key) => {
    const { file, schemaKey } = FILES[key];
    const fullPath = path.join(CONFIG_DIR, file);
    const data = readJson(fullPath);
    const schema = schemaDoc.definitions[schemaKey];
    if (!schema) {
      throw new Error(`Schema definition '${schemaKey}' not found in schema.json for file '${file}'.`);
    }
    const validation = validate.validateAgainstDefinition(data, schema, schemaDoc);
    if (!validation.ok) {
      throw new Error(`Config file '${file}' failed schema validation: ${validation.errors.join('; ')}`);
    }
    loaded[key] = data;
  });

  cache = loaded;
  return loaded;
}

function get(key) {
  const all = loadAll();
  if (!(key in all)) {
    throw new Error(`Unknown config key '${key}'. Known keys: ${Object.keys(all).join(', ')}.`);
  }
  return all[key];
}

function isFlagEnabled(flagName) {
  const flags = get('flags').flags || {};
  return flags[flagName] === true;
}

function clearCache() {
  cache = null;
}

module.exports = {
  PROJECT_ROOT,
  CONFIG_DIR,
  loadAll,
  get,
  isFlagEnabled,
  clearCache
};
