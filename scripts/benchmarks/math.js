'use strict';

const { aggregateResults, normalize } = require('../utils/metrics');

const MATH_TESTS = [
  { prompt: 'What is 15 + 27? Answer with the number only.', expected: '42' },
  { prompt: 'What is 144 / 12? Answer with the number only.', expected: '12' },
  { prompt: 'What is 2^8? Answer with the number only.', expected: '256' },
  { prompt: 'What is the square root of 49? Answer with the number only.', expected: '7' },
  { prompt: 'What is 3.14 * 100? Answer with the number only.', expected: '314' },
  { prompt: 'What is 1000 - 876? Answer with the number only.', expected: '124' },
  { prompt: 'What is 17 * 6? Answer with the number only.', expected: '102' },
  { prompt: 'Solve: x + 5 = 12. What is x? Answer with the number only.', expected: '7' },
  { prompt: 'What is 50% of 200? Answer with the number only.', expected: '100' },
  { prompt: 'What is 9 factorial divided by 8 factorial? Answer with the number only.', expected: '9' },
];

/**
 * Run math benchmarks against a model.
 * @param {object} model - loaded model
 * @param {function} queryFn - function to query the model
 * @returns {Promise<object>} aggregated results
 */
async function runMathBenchmarks(model, queryFn) {
  const results = [];

  for (const test of MATH_TESTS) {
    const response = await queryFn(model, test.prompt);
    const actual = extractNumber(response.text || '');

    results.push({
      expected: test.expected,
      actual,
      timeMs: response.timeMs || 0,
      tokens: response.tokens || 0,
    });
  }

  return aggregateResults(model.name, 'math', results);
}

/**
 * Extract the first number from a response string.
 */
function extractNumber(text) {
  const match = text.match(/-?\d+\.?\d*/);
  return match ? match[0] : text.trim();
}

module.exports = { runMathBenchmarks, MATH_TESTS };
