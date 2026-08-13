'use strict';

const LOG_LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

let currentLevel = process.env.INTERIOR_LOG_LEVEL || 'info';
if (!(currentLevel in LOG_LEVELS)) currentLevel = 'info';

function timestamp() {
  return new Date().toISOString();
}

function emit(level, message, context) {
  if (LOG_LEVELS[level] < LOG_LEVELS[currentLevel]) return;
  const entry = {
    timestamp: timestamp(),
    level,
    message
  };
  if (context && typeof context === 'object' && Object.keys(context).length > 0) {
    entry.context = context;
  }
  process.stderr.write(`${JSON.stringify(entry)}\n`);
}

const logger = {
  setLevel(level) {
    if (level in LOG_LEVELS) currentLevel = level;
  },
  getLevel() { return currentLevel; },
  debug(message, context) { emit('debug', message, context); },
  info(message, context) { emit('info', message, context); },
  warn(message, context) { emit('warn', message, context); },
  error(message, context) { emit('error', message, context); }
};

module.exports = logger;
