'use strict';

function emitState(ctx) {
  if (!ctx) return ctx;
  const event = ctx.state && ctx.state.event;
  const hookPath = ctx.state && ctx.state.hookPath;
  if (!event) return ctx;
  const payload = {
    timestamp: new Date().toISOString(),
    level: 'debug',
    event,
    hookPath,
    stateKeys: Object.keys(ctx.state || {}).filter((k) => k !== 'event' && k !== 'hookPath')
  };
  if (process.env.INTERIOR_HOOK_TELEMETRY === 'on') {
    process.stdout.write(`${JSON.stringify(payload)}\n`);
  }
  return ctx;
}

module.exports = { default: emitState, run: emitState };
