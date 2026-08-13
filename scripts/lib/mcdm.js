'use strict';

function assertCriteriaNormalized(options, criteria) {
  const epsilon = 1e-9;
  for (const opt of options) {
    for (const c of criteria) {
      const score = opt.scores[c.id];
      if (score === undefined || score === null) {
        throw new Error(`Option '${opt.id}' is missing score for criterion '${c.id}'.`);
      }
      if (typeof score !== 'number' || score < 0 || score > 1) {
        throw new Error(`Option '${opt.id}' score for '${c.id}' must be in [0,1], got ${score}.`);
      }
      void epsilon;
    }
  }
}

function assertWeightsNormalized(weights) {
  const sum = weights.reduce((acc, w) => acc + w, 0);
  if (Math.abs(sum - 1) > 1e-6) {
    throw new Error(`Criterion weights must sum to 1.0 (got ${sum}). Normalize first.`);
  }
}

function weightedSum(input) {
  if (!input || !Array.isArray(input.criteria) || !Array.isArray(input.options)) {
    throw new Error('weightedSum requires {criteria, options}.');
  }
  if (input.criteria.length < 2) throw new Error('At least two criteria are required.');
  if (input.options.length < 2) throw new Error('At least two options are required.');

  assertCriteriaNormalized(input.options, input.criteria);

  const weights = input.criteria.map((c) => c.weight);
  assertWeightsNormalized(weights);

  const scored = input.options.map((opt) => {
    let score = 0;
    input.criteria.forEach((c, i) => {
      score += weights[i] * opt.scores[c.id];
    });
    return {
      id: opt.id,
      label: opt.label,
      score: Number(score.toFixed(4))
    };
  });

  scored.sort((a, b) => b.score - a.score);

  let rank = 0;
  let previousScore = null;
  const ranked = scored.map((entry) => {
    if (previousScore === null || Math.abs(previousScore - entry.score) > 1e-6) {
      rank += 1;
    }
    previousScore = entry.score;
    return {
      id: entry.id,
      label: entry.label,
      score: entry.score,
      rank
    };
  });

  const top = ranked[0];
  const runnerUp = ranked[1];
  const tieBreaker = runnerUp && top.score - runnerUp.score < 0.05
    ? 'Top two options scored within 0.05; prefer the one with the smallest reversal cost (renter-friendliness, modularity, second-hand availability).'
    : 'No near-tie at the top; ranking is decisive.';

  return { ranked, tieBreaker };
}

function normalizeWeights(criteria) {
  const total = criteria.reduce((acc, c) => acc + (Number(c.weight) || 0), 0);
  if (total <= 0) {
    throw new Error('Sum of weights must be positive.');
  }
  return criteria.map((c) => ({ ...c, weight: Number((c.weight / total).toFixed(6)) }));
}

function topK(ranked, k) {
  if (!Array.isArray(ranked)) throw new Error('ranked must be an array.');
  const safeK = Math.max(1, Number(k) || 1);
  return ranked.slice(0, safeK);
}

module.exports = {
  weightedSum,
  normalizeWeights,
  topK
};
