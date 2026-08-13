'use strict';

const fs = require('fs');
const path = require('path');
const contextLib = require('./context');
const errors = require('./errors');
const logger = require('../../scripts/lib/logger');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const REGISTRY_PATH = path.join(PROJECT_ROOT, 'hooks', 'registry.json');

function loadRegistry() {
  const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
  return JSON.parse(raw);
}

function loadHook(eventConfig, hookPath) {
  const absolute = path.join(PROJECT_ROOT, hookPath);
  if (!fs.existsSync(absolute)) {
    throw new errors.HookError(`Hook file not found: ${hookPath}`, 'HOOK_NOT_FOUND');
  }
  const loaded = require(absolute);
  const handler = loaded.default || loaded.run || loaded;
  if (typeof handler !== 'function') {
    throw new errors.HookError(`Hook '${hookPath}' must export a function (default or run).`, 'HOOK_NO_HANDLER');
  }
  return { path: hookPath, handler };
}

function dispatch(eventName, input, options) {
  const registry = loadRegistry();
  const eventConfig = registry.events[eventName];
  if (!eventConfig) {
    throw new errors.HookError(`Unknown hook event: ${eventName}`, 'UNKNOWN_EVENT');
  }
  const config = registry.config || {};
  const ctx = contextLib.makeContext(input, options);

  const stateChangeHandlers = registry.events['on-state-change']
    ? registry.events['on-state-change'].hooks.map((p) => loadHook(registry.events['on-state-change'], p))
    : [];

  contextLib.pushLog(ctx, `hook.dispatch.start:${eventName}`);

  for (const hookPath of eventConfig.hooks) {
    const startedAt = Date.now();
    try {
      const { path: p, handler } = loadHook(eventConfig, hookPath);
      const nextCtx = handler(ctx) || ctx;
      if (stateChangeHandlers.length > 0) {
        stateChangeHandlers.forEach((h) => h.handler({ ...nextCtx, state: { ...(nextCtx.state || {}), event: eventName, hookPath: p } }));
      }
      const elapsed = Date.now() - startedAt;
      contextLib.pushLog(nextCtx, `hook.pass:${p}`, { elapsedMs: elapsed });
      Object.assign(ctx, nextCtx);
    } catch (err) {
      contextLib.pushError(ctx, err);
      if (registry.events['on-error']) {
        registry.events['on-error'].hooks.forEach((p) => {
          const h = loadHook(registry.events['on-error'], p);
          h.handler({ ...ctx, errors: ctx.errors.slice() });
        });
      }
      logger.error('hook.error', { event: eventName, hook: hookPath, message: err.message });
      if (errors.isContinuable(err) || config.continueOnError === true) {
        continue;
      }
      throw err;
    }
  }
  contextLib.pushLog(ctx, `hook.dispatch.complete:${eventName}`);
  return ctx;
}

module.exports = {
  dispatch,
  loadRegistry,
  loadHook,
  PROJECT_ROOT
};
