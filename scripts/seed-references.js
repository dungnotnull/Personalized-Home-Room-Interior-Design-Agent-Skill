'use strict';

const fs = require('fs');
const path = require('path');
const loadConfig = require('./lib/load-config');
const logger = require('./lib/logger');

function ensureDir(target) {
  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
  }
}

function writeJson(targetPath, data) {
  ensureDir(path.dirname(targetPath));
  fs.writeFileSync(targetPath, JSON.stringify(data, null, 2));
}

function seed(config) {
  const projectRoot = loadConfig.PROJECT_ROOT;
  const cacheDir = path.join(projectRoot, '.cache', 'references');
  ensureDir(cacheDir);

  const defaults = loadConfig.get('defaults');
  const styles = loadConfig.get('styles').styles;
  const profiles = loadConfig.get('profiles').profiles;

  writeJson(path.join(cacheDir, 'defaults.json'), defaults);
  writeJson(path.join(cacheDir, 'styles.json'), styles);
  writeJson(path.join(cacheDir, 'profiles.json'), profiles);

  const index = {
    seededAt: new Date().toISOString(),
    styleCount: styles.length,
    profileCount: profiles.length,
    defaultsVersion: defaults.version,
    cacheDir
  };
  writeJson(path.join(cacheDir, 'index.json'), index);

  logger.info('seed-references.complete', { cacheDir, styleCount: styles.length });
  return index;
}

function main(argv) {
  seed();
  process.stdout.write('Seed complete.\n');
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = {
  seed,
  ensureDir,
  writeJson,
  main
};
