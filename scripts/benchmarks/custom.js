'use strict';

const { aggregateResults } = require('../utils/metrics');

/**
 * Run a custom benchmark suite.
 * @param {object} model - loaded model
 * @param {function} queryFn - function to query the model
 * @param {Array<{prompt: string, expected: string, matcher?: string}>} tests
 * @param {string} categoryName - name for this custom benchmark
 * @returns {Promise<object>} aggregated results
 */
async function runCustomBenchmarks(model, queryFn, tests, categoryName = 'custom') {
  if (!Array.isArray(tests) || tests.length === 0) {
    return aggregateResults(model.name, categoryName, []);
  }

  const results = [];

  for (const test of tests) {
    try {
      const response = await queryFn(model, test.prompt);
      const actual = response.text || '';
      const matcher = test.matcher || 'contains';
      const passed = matchCustom(actual, test.expected, matcher);

      results.push({
        expected: test.expected,
        actual: passed ? test.expected : actual.substring(0, 100),
        timeMs: response.timeMs || 0,
        tokens: response.tokens || 0,
      });
    } catch (err) {
      console.warn(`Skipping failed test "${test.prompt.substring(0, 40)}...": ${err.message}`);
      results.push({
        expected: test.expected,
        actual: '',
        timeMs: 0,
        tokens: 0,
      });
    }
  }

  return aggregateResults(model.name, categoryName, results);
}

function matchCustom(actual, expected, matcher) {
  const a = actual.toLowerCase().trim();
  const e = expected.toLowerCase().trim();

  switch (matcher) {
    case 'exact': return a === e;
    case 'contains': return a.includes(e);
    case 'startsWith': return a.startsWith(e);
    case 'endsWith': return a.endsWith(e);
    case 'regex': return new RegExp(expected, 'i').test(actual);
    default: return a.includes(e);
  }
}

module.exports = { runCustomBenchmarks };
