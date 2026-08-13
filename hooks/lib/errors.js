'use strict';

class HookError extends Error {
  constructor(message, code, cause) {
    super(message);
    this.name = 'HookError';
    this.code = code || 'HOOK_ERROR';
    if (cause) this.cause = cause;
  }
}

class ValidationError extends HookError {
  constructor(message, errors) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
    this.errors = errors || [];
  }
}

class ContinuableError extends HookError {
  constructor(message) {
    super(message, 'CONTINUABLE_ERROR');
    this.name = 'ContinuableError';
    this.continuable = true;
  }
}

function isContinuable(err) {
  return err && (err.continuable === true || err.code === 'CONTINUABLE_ERROR');
}

module.exports = {
  HookError,
  ValidationError,
  ContinuableError,
  isContinuable
};
