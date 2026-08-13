'use strict';

function assertPercentages(input) {
  const essentials = Number.isFinite(input.essentialsPct) ? input.essentialsPct : 0.65;
  const upgrades = Number.isFinite(input.upgradesPct) ? input.upgradesPct : 0.25;
  const splurge = Number.isFinite(input.splurgePct) ? input.splurgePct : 0.10;
  const total = essentials + upgrades + splurge;
  if (Math.abs(total - 1) > 1e-6) {
    throw new Error(`Tier percentages must sum to 1.0 (got ${total}).`);
  }
  return { essentials, upgrades, splurge };
}

function defaultItemsFor(tier, roomFunction) {
  const map = {
    essentials: [
      { label: `Primary ${roomFunction} anchor piece`, fraction: 0.45 },
      { label: 'Foundational textile / rug', fraction: 0.20 },
      { label: 'Lighting (task + ambient)', fraction: 0.20 },
      { label: 'Storage / organization', fraction: 0.15 }
    ],
    upgrades: [
      { label: 'Quality material upgrade', fraction: 0.50 },
      { label: 'Layered lighting fixtures', fraction: 0.30 },
      { label: 'Soft furnishings', fraction: 0.20 }
    ],
    splurge: [
      { label: 'Statement art or object', fraction: 0.55 },
      { label: 'Investment piece', fraction: 0.45 }
    ]
  };
  return map[tier] || [];
}

function allocate(input) {
  if (!input || typeof input.totalAmount !== 'number' || input.totalAmount <= 0) {
    throw new Error('allocate: totalAmount must be a positive number.');
  }
  if (typeof input.currency !== 'string' || input.currency.length !== 3) {
    throw new Error('allocate: currency must be a 3-letter ISO code.');
  }
  if (typeof input.roomFunction !== 'string' || input.roomFunction.length === 0) {
    throw new Error('allocate: roomFunction is required.');
  }
  const pcts = assertPercentages(input);

  const tiers = [
    {
      tier: 'essentials',
      label: 'Function-first',
      allocation: pcts.essentials,
      amount: Number((input.totalAmount * pcts.essentials).toFixed(2)),
      items: defaultItemsFor('essentials', input.roomFunction).map((entry) => ({
        label: entry.label,
        amount: Number((input.totalAmount * pcts.essentials * entry.fraction).toFixed(2))
      }))
    },
    {
      tier: 'upgrades',
      label: 'Quality bumps',
      allocation: pcts.upgrades,
      amount: Number((input.totalAmount * pcts.upgrades).toFixed(2)),
      items: defaultItemsFor('upgrades', input.roomFunction).map((entry) => ({
        label: entry.label,
        amount: Number((input.totalAmount * pcts.upgrades * entry.fraction).toFixed(2))
      }))
    },
    {
      tier: 'splurge',
      label: 'Statement',
      allocation: pcts.splurge,
      amount: Number((input.totalAmount * pcts.splurge).toFixed(2)),
      items: defaultItemsFor('splurge', input.roomFunction).map((entry) => ({
        label: entry.label,
        amount: Number((input.totalAmount * pcts.splurge * entry.fraction).toFixed(2))
      }))
    }
  ];

  const phaseOrder = ['essentials', 'upgrades', 'splurge'];
  const tierSum = tiers.reduce((acc, t) => acc + t.amount, 0);
  const tolerance = 0.5;
  let affordabilityFlag = 'within-budget';
  if (Math.abs(tierSum - input.totalAmount) > tolerance) affordabilityFlag = 'over-budget';
  else if (tierSum < input.totalAmount * 0.95) affordabilityFlag = 'under-budget';

  return {
    total: Number(tierSum.toFixed(2)),
    currency: input.currency,
    tiers,
    phaseOrder,
    affordabilityFlag
  };
}

module.exports = {
  allocate,
  assertPercentages,
  defaultItemsFor
};
