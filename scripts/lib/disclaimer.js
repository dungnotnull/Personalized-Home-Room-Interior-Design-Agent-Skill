'use strict';

const STANDING_DISCLAIMER = 'This skill provides general, educational, and analytical interior-design information only. It is not a substitute for the services of a licensed interior designer, architect, structural engineer, electrician, plumber, or contractor. Structural changes (including load-bearing wall removal), electrical or plumbing work, kitchen/bath rewires, gas-line work, roof changes, and any work requiring a permit or code-compliance certification require review and sign-off by an appropriately licensed professional before execution.';

const PROFESSIONAL_REVIEW_TRIGGERS = [
  'load-bearing',
  'structural',
  'plumbing',
  'electrical',
  'rewire',
  'gas-line',
  'roof',
  'permit',
  'code-compliance',
  'wiring',
  'foundation'
];

function attach(response) {
  if (!response || typeof response !== 'object') {
    throw new Error('attachDisclaimer: response must be an object.');
  }
  const withDisclaimer = {
    ...response,
    disclaimer: STANDING_DISCLAIMER,
    requiresProfessionalReview: shouldFlagProfessionalReview(response)
  };
  return withDisclaimer;
}

function shouldFlagProfessionalReview(response) {
  const text = JSON.stringify(response).toLowerCase();
  return PROFESSIONAL_REVIEW_TRIGGERS.some((trigger) => text.indexOf(trigger) !== -1);
}

function getStandingDisclaimer() {
  return STANDING_DISCLAIMER;
}

module.exports = {
  attach,
  shouldFlagProfessionalReview,
  getStandingDisclaimer,
  PROFESSIONAL_REVIEW_TRIGGERS
};
