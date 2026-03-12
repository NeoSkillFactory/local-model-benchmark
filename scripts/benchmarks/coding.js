'use strict';

const { aggregateResults } = require('../utils/metrics');

const CODING_TESTS = [
  {
    prompt: 'Write a JavaScript function that returns the factorial of a number n.',
    expected: 'function',
    matcher: 'contains',
  },
  {
    prompt: 'Fix this bug: function add(a, b) { return a - b; }. Return the corrected function.',
    expected: 'return a + b',
    matcher: 'contains',
  },
  {
    prompt: 'What does Array.prototype.map do in JavaScript? Answer in one sentence.',
    expected: 'creates a new array',
    matcher: 'contains',
  },
  {
    prompt: 'Write a function to check if a string is a palindrome. Return true or false.',
    expected: 'function',
    matcher: 'contains',
  },
  {
    prompt: 'What is the time complexity of binary search? Answer with Big-O notation only.',
    expected: 'o(log n)',
    matcher: 'contains',
  },
  {
    prompt: 'Write a one-liner to reverse a string in JavaScript.',
    expected: 'reverse',
    matcher: 'contains',
  },
  {
    prompt: 'What keyword declares a constant in JavaScript?',
    expected: 'const',
    matcher: 'contains',
  },
  {
    prompt: 'Write a function to find the maximum value in an array.',
    expected: 'function',
    matcher: 'contains',
  },
];

/**
 * Run coding benchmarks against a model.
 * @param {object} model - loaded model
 * @param {function} queryFn - function to query the model
 * @returns {Promise<object>} aggregated results
 */
async function runCodingBenchmarks(model, queryFn) {
  const results = [];

  for (const test of CODING_TESTS) {
    const response = await queryFn(model, test.prompt);
    const actual = response.text || '';
    const passed = matchResult(actual, test.expected, test.matcher);

    results.push({
      expected: test.expected,
      actual: passed ? test.expected : actual.substring(0, 100),
      timeMs: response.timeMs || 0,
      tokens: response.tokens || 0,
    });
  }

  return aggregateResults(model.name, 'coding', results);
}

function matchResult(actual, expected, matcher) {
  const normalActual = actual.toLowerCase().trim();
  const normalExpected = expected.toLowerCase().trim();

  switch (matcher) {
    case 'exact':
      return normalActual === normalExpected;
    case 'contains':
      return normalActual.includes(normalExpected);
    case 'startsWith':
      return normalActual.startsWith(normalExpected);
    default:
      return normalActual.includes(normalExpected);
  }
}

module.exports = { runCodingBenchmarks, CODING_TESTS };
