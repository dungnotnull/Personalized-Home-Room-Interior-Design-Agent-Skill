'use strict';

function handleError(ctx) {
  const ts = new Date().toISOString();
  if (ctx && Array.isArray(ctx.errors)) {
    ctx.errors.forEach((err) => {
      const payload = {
        timestamp: ts,
        level: 'error',
        message: err.message || String(err),
        code: err.code || 'UNKNOWN'
      };
      process.stderr.write(`${JSON.stringify(payload)}\n`);
    });
  }
  return ctx;
}

module.exports = { default: handleError, run: handleError };
