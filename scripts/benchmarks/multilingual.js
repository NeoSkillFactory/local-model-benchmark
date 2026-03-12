'use strict';

const { aggregateResults } = require('../utils/metrics');

const MULTILINGUAL_TESTS = [
  {
    prompt: 'Translate "Hello, how are you?" to French.',
    expected: 'bonjour',
    matcher: 'contains',
  },
  {
    prompt: 'Translate "Thank you" to Spanish.',
    expected: 'gracias',
    matcher: 'contains',
  },
  {
    prompt: 'Translate "Good morning" to German.',
    expected: 'guten morgen',
    matcher: 'contains',
  },
  {
    prompt: 'What language is "Konnichiwa"? Answer with the language name only.',
    expected: 'japanese',
    matcher: 'contains',
  },
  {
    prompt: 'Translate "Goodbye" to Italian.',
    expected: 'arrivederci',
    matcher: 'contains',
  },
  {
    prompt: 'What does "Merci" mean in English? Answer with one word.',
    expected: 'thank',
    matcher: 'contains',
  },
  {
    prompt: 'Translate "I love programming" to Portuguese.',
    expected: 'programar',
    matcher: 'contains',
  },
  {
    prompt: 'What language is "Namaste"? Answer with the language name only.',
    expected: 'hindi',
    matcher: 'contains',
  },
];

/**
 * Run multilingual benchmarks against a model.
 * @param {object} model - loaded model
 * @param {function} queryFn - function to query the model
 * @returns {Promise<object>} aggregated results
 */
async function runMultilingualBenchmarks(model, queryFn) {
  const results = [];

  for (const test of MULTILINGUAL_TESTS) {
    const response = await queryFn(model, test.prompt);
    const actual = response.text || '';
    const passed = actual.toLowerCase().includes(test.expected.toLowerCase());

    results.push({
      expected: test.expected,
      actual: passed ? test.expected : actual.substring(0, 100),
      timeMs: response.timeMs || 0,
      tokens: response.tokens || 0,
    });
  }

  return aggregateResults(model.name, 'multilingual', results);
}

module.exports = { runMultilingualBenchmarks, MULTILINGUAL_TESTS };
