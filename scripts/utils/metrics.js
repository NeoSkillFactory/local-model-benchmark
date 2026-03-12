'use strict';

/**
 * Calculate accuracy as percentage of correct answers.
 * @param {Array<{expected: string, actual: string}>} results
 * @returns {number} accuracy between 0 and 100
 */
function calculateAccuracy(results) {
  if (!results || results.length === 0) return 0;
  const correct = results.filter(r => normalize(r.actual) === normalize(r.expected)).length;
  return (correct / results.length) * 100;
}

/**
 * Calculate average response time in seconds.
 * @param {number[]} timesMs - array of response times in milliseconds
 * @returns {number} average time in seconds
 */
function calculateAvgTime(timesMs) {
  if (!timesMs || timesMs.length === 0) return 0;
  const sum = timesMs.reduce((a, b) => a + b, 0);
  return sum / timesMs.length / 1000;
}

/**
 * Calculate average token usage.
 * @param {number[]} tokenCounts
 * @returns {number}
 */
function calculateAvgTokens(tokenCounts) {
  if (!tokenCounts || tokenCounts.length === 0) return 0;
  return Math.round(tokenCounts.reduce((a, b) => a + b, 0) / tokenCounts.length);
}

/**
 * Compute a composite score combining accuracy, speed, and token efficiency.
 * Higher is better. Weights: accuracy 60%, speed 25%, token efficiency 15%.
 * @param {number} accuracy - 0 to 100
 * @param {number} avgTimeSec - average response time in seconds
 * @param {number} avgTokens - average token count
 * @returns {number} composite score 0-100
 */
function compositeScore(accuracy, avgTimeSec, avgTokens) {
  const speedScore = Math.max(0, 100 - avgTimeSec * 10);
  const tokenScore = Math.max(0, 100 - avgTokens * 0.2);
  return accuracy * 0.6 + speedScore * 0.25 + tokenScore * 0.15;
}

/**
 * Normalize a string for comparison (trim, lowercase, collapse whitespace).
 */
function normalize(str) {
  if (typeof str !== 'string') return '';
  return str.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Aggregate benchmark results into a summary object.
 * @param {string} modelName
 * @param {string} category
 * @param {Array<{expected: string, actual: string, timeMs: number, tokens: number}>} results
 * @returns {object}
 */
function aggregateResults(modelName, category, results) {
  const accuracy = calculateAccuracy(results);
  const avgTime = calculateAvgTime(results.map(r => r.timeMs));
  const avgTokens = calculateAvgTokens(results.map(r => r.tokens));
  const score = compositeScore(accuracy, avgTime, avgTokens);

  return {
    model: modelName,
    category,
    accuracy: Math.round(accuracy * 10) / 10,
    avgTimeSec: Math.round(avgTime * 100) / 100,
    avgTokens,
    compositeScore: Math.round(score * 10) / 10,
    totalTests: results.length,
    passed: results.filter(r => normalize(r.actual) === normalize(r.expected)).length,
  };
}

module.exports = {
  calculateAccuracy,
  calculateAvgTime,
  calculateAvgTokens,
  compositeScore,
  normalize,
  aggregateResults,
};
