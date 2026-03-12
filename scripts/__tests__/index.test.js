'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert');

const { calculateAccuracy, calculateAvgTime, calculateAvgTokens, compositeScore, normalize, aggregateResults } = require('../utils/metrics');
const { estimateTokens } = require('../utils/model-loader');
const { runCodingBenchmarks, CODING_TESTS } = require('../benchmarks/coding');
const { runMathBenchmarks, MATH_TESTS } = require('../benchmarks/math');
const { runMultilingualBenchmarks, MULTILINGUAL_TESTS } = require('../benchmarks/multilingual');
const { runCustomBenchmarks } = require('../benchmarks/custom');
const { generateReport } = require('../reporters/performance');
const { generateVisualizations } = require('../reporters/visualizations');
const { runBenchmarks } = require('../index');

// --- Metrics tests ---

describe('metrics', () => {
  it('calculateAccuracy returns 100 for all correct', () => {
    const results = [
      { expected: 'hello', actual: 'hello' },
      { expected: 'world', actual: 'world' },
    ];
    assert.strictEqual(calculateAccuracy(results), 100);
  });

  it('calculateAccuracy returns 0 for all wrong', () => {
    const results = [
      { expected: 'hello', actual: 'wrong' },
      { expected: 'world', actual: 'nope' },
    ];
    assert.strictEqual(calculateAccuracy(results), 0);
  });

  it('calculateAccuracy returns 50 for half correct', () => {
    const results = [
      { expected: 'hello', actual: 'hello' },
      { expected: 'world', actual: 'wrong' },
    ];
    assert.strictEqual(calculateAccuracy(results), 50);
  });

  it('calculateAccuracy returns 0 for empty array', () => {
    assert.strictEqual(calculateAccuracy([]), 0);
  });

  it('calculateAvgTime converts ms to seconds', () => {
    assert.strictEqual(calculateAvgTime([1000, 2000, 3000]), 2);
  });

  it('calculateAvgTime returns 0 for empty', () => {
    assert.strictEqual(calculateAvgTime([]), 0);
  });

  it('calculateAvgTokens averages correctly', () => {
    assert.strictEqual(calculateAvgTokens([100, 200, 300]), 200);
  });

  it('compositeScore returns reasonable value', () => {
    const score = compositeScore(80, 1, 100);
    assert.ok(score > 0 && score <= 100, `Score ${score} should be between 0 and 100`);
  });

  it('normalize trims and lowercases', () => {
    assert.strictEqual(normalize('  Hello  World  '), 'hello world');
  });

  it('aggregateResults produces correct structure', () => {
    const results = [
      { expected: 'a', actual: 'a', timeMs: 100, tokens: 50 },
      { expected: 'b', actual: 'b', timeMs: 200, tokens: 100 },
    ];
    const agg = aggregateResults('test-model', 'coding', results);
    assert.strictEqual(agg.model, 'test-model');
    assert.strictEqual(agg.category, 'coding');
    assert.strictEqual(agg.accuracy, 100);
    assert.strictEqual(agg.totalTests, 2);
    assert.strictEqual(agg.passed, 2);
  });
});

// --- Model loader tests ---

describe('model-loader', () => {
  it('estimateTokens gives rough estimate', () => {
    const tokens = estimateTokens('hello world');
    assert.ok(tokens > 0, 'Should return positive number');
  });

  it('estimateTokens returns 0 for empty', () => {
    assert.strictEqual(estimateTokens(''), 0);
  });
});

// --- Benchmark tests ---

describe('benchmarks', () => {
  const mockModel = { name: 'test-model', endpoint: 'http://localhost:11434', provider: 'ollama', ready: true };

  const mockQueryFn = async (model, prompt) => {
    const lower = prompt.toLowerCase();
    if (lower.includes('factorial')) return { text: 'function factorial(n) { return n <= 1 ? 1 : n * factorial(n-1); }', timeMs: 100, tokens: 50 };
    if (lower.includes('fix') && lower.includes('bug')) return { text: 'return a + b', timeMs: 80, tokens: 30 };
    if (lower.includes('map')) return { text: 'creates a new array by applying a function to each element', timeMs: 90, tokens: 40 };
    if (lower.includes('palindrome')) return { text: 'function isPalindrome(s) { return s === s.split("").reverse().join(""); }', timeMs: 120, tokens: 60 };
    if (lower.includes('binary search')) return { text: 'O(log n)', timeMs: 50, tokens: 10 };
    if (lower.includes('reverse a string')) return { text: 'str.split("").reverse().join("")', timeMs: 60, tokens: 15 };
    if (lower.includes('constant')) return { text: 'const', timeMs: 40, tokens: 5 };
    if (lower.includes('maximum')) return { text: 'function max(arr) { return Math.max(...arr); }', timeMs: 70, tokens: 25 };
    if (lower.includes('15 + 27')) return { text: '42', timeMs: 50, tokens: 5 };
    if (lower.includes('144 / 12')) return { text: '12', timeMs: 50, tokens: 5 };
    if (lower.includes('2^8')) return { text: '256', timeMs: 50, tokens: 5 };
    if (lower.includes('square root of 49')) return { text: '7', timeMs: 50, tokens: 5 };
    if (lower.includes('3.14 * 100')) return { text: '314', timeMs: 50, tokens: 5 };
    if (lower.includes('1000 - 876')) return { text: '124', timeMs: 50, tokens: 5 };
    if (lower.includes('17 * 6')) return { text: '102', timeMs: 50, tokens: 5 };
    if (lower.includes('x + 5 = 12')) return { text: '7', timeMs: 50, tokens: 5 };
    if (lower.includes('50% of 200')) return { text: '100', timeMs: 50, tokens: 5 };
    if (lower.includes('factorial divided')) return { text: '9', timeMs: 50, tokens: 5 };
    if (lower.includes('french')) return { text: 'Bonjour, comment allez-vous?', timeMs: 100, tokens: 20 };
    if (lower.includes('spanish')) return { text: 'Gracias', timeMs: 80, tokens: 10 };
    if (lower.includes('german')) return { text: 'Guten Morgen', timeMs: 90, tokens: 15 };
    if (lower.includes('konnichiwa')) return { text: 'Japanese', timeMs: 60, tokens: 8 };
    if (lower.includes('italian')) return { text: 'Arrivederci', timeMs: 70, tokens: 10 };
    if (lower.includes('merci')) return { text: 'Thank you', timeMs: 50, tokens: 8 };
    if (lower.includes('portuguese')) return { text: 'Eu amo programar', timeMs: 90, tokens: 15 };
    if (lower.includes('namaste')) return { text: 'Hindi', timeMs: 60, tokens: 8 };
    return { text: 'generic response', timeMs: 100, tokens: 20 };
  };

  it('runCodingBenchmarks returns results', async () => {
    const result = await runCodingBenchmarks(mockModel, mockQueryFn);
    assert.strictEqual(result.model, 'test-model');
    assert.strictEqual(result.category, 'coding');
    assert.strictEqual(result.totalTests, CODING_TESTS.length);
    assert.ok(result.accuracy >= 0);
  });

  it('runMathBenchmarks returns results', async () => {
    const result = await runMathBenchmarks(mockModel, mockQueryFn);
    assert.strictEqual(result.model, 'test-model');
    assert.strictEqual(result.category, 'math');
    assert.strictEqual(result.totalTests, MATH_TESTS.length);
    assert.ok(result.accuracy > 0);
  });

  it('runMultilingualBenchmarks returns results', async () => {
    const result = await runMultilingualBenchmarks(mockModel, mockQueryFn);
    assert.strictEqual(result.model, 'test-model');
    assert.strictEqual(result.category, 'multilingual');
    assert.strictEqual(result.totalTests, MULTILINGUAL_TESTS.length);
    assert.ok(result.accuracy >= 0);
  });

  it('runCustomBenchmarks handles empty tests', async () => {
    const result = await runCustomBenchmarks(mockModel, mockQueryFn, [], 'empty');
    assert.strictEqual(result.totalTests, 0);
  });

  it('runCustomBenchmarks runs custom tests', async () => {
    const tests = [{ prompt: 'What is 15 + 27?', expected: '42', matcher: 'contains' }];
    const result = await runCustomBenchmarks(mockModel, mockQueryFn, tests, 'custom-math');
    assert.strictEqual(result.totalTests, 1);
    assert.strictEqual(result.category, 'custom-math');
  });
});

// --- Reporter tests ---

describe('reporters', () => {
  const sampleResults = [
    { model: 'model-a', category: 'coding', accuracy: 85, avgTimeSec: 1.2, avgTokens: 150, compositeScore: 75, totalTests: 8, passed: 7 },
    { model: 'model-a', category: 'math', accuracy: 90, avgTimeSec: 0.8, avgTokens: 120, compositeScore: 80, totalTests: 10, passed: 9 },
    { model: 'model-b', category: 'coding', accuracy: 80, avgTimeSec: 1.0, avgTokens: 140, compositeScore: 72, totalTests: 8, passed: 6 },
  ];

  it('generateReport produces markdown', () => {
    const report = generateReport(sampleResults);
    assert.ok(report.includes('# Local Model Benchmark Report'));
    assert.ok(report.includes('model-a'));
    assert.ok(report.includes('model-b'));
    assert.ok(report.includes('Recommendations'));
  });

  it('generateReport handles empty results', () => {
    const report = generateReport([]);
    assert.ok(report.includes('No results'));
  });

  it('generateVisualizations produces output', () => {
    const viz = generateVisualizations(sampleResults);
    assert.ok(viz.includes('Performance Visualizations'));
    assert.ok(viz.includes('Accuracy'));
  });

  it('generateVisualizations handles empty results', () => {
    const viz = generateVisualizations([]);
    assert.ok(viz.includes('No data'));
  });
});

// --- Edge case tests ---

describe('edge cases', () => {
  it('compositeScore handles zero values', () => {
    const score = compositeScore(0, 0, 0);
    assert.strictEqual(score, 40);
  });

  it('compositeScore handles high time and tokens', () => {
    const score = compositeScore(100, 20, 1000);
    assert.ok(score >= 0, 'Score should not be negative');
  });

  it('normalize handles non-string input', () => {
    assert.strictEqual(normalize(null), '');
    assert.strictEqual(normalize(undefined), '');
    assert.strictEqual(normalize(123), '');
  });

  it('aggregateResults handles empty results', () => {
    const agg = aggregateResults('model', 'cat', []);
    assert.strictEqual(agg.totalTests, 0);
    assert.strictEqual(agg.accuracy, 0);
    assert.strictEqual(agg.passed, 0);
  });

  it('estimateTokens handles long text', () => {
    const tokens = estimateTokens('a'.repeat(1000));
    assert.strictEqual(tokens, 250);
  });

  it('loadModel rejects missing name', async () => {
    const { loadModel } = require('../utils/model-loader');
    await assert.rejects(() => loadModel({ endpoint: 'http://x' }), /name and endpoint/);
  });

  it('loadModel rejects missing endpoint', async () => {
    const { loadModel } = require('../utils/model-loader');
    await assert.rejects(() => loadModel({ name: 'test' }), /name and endpoint/);
  });

  it('runCustomBenchmarks handles matcher types', async () => {
    const mockModel = { name: 'test', endpoint: 'http://localhost', provider: 'ollama', ready: true };
    const mockQuery = async () => ({ text: 'hello world', timeMs: 10, tokens: 5 });
    const tests = [
      { prompt: 'test', expected: 'hello world', matcher: 'exact' },
      { prompt: 'test', expected: 'world', matcher: 'endsWith' },
      { prompt: 'test', expected: 'hello', matcher: 'startsWith' },
      { prompt: 'test', expected: '^hello', matcher: 'regex' },
    ];
    const result = await runCustomBenchmarks(mockModel, mockQuery, tests, 'matchers');
    assert.strictEqual(result.totalTests, 4);
    assert.strictEqual(result.passed, 4);
  });
});

// --- Integration test ---

describe('integration', () => {
  it('runBenchmarks executes in simulation mode', async () => {
    const results = await runBenchmarks({
      simulationMode: true,
      categories: ['coding'],
    });
    assert.ok(Array.isArray(results));
    assert.ok(results.length > 0);
    assert.strictEqual(results[0].category, 'coding');
  });

  it('runBenchmarks filters by model name', async () => {
    const results = await runBenchmarks({
      simulationMode: true,
      categories: ['math'],
      models: ['llama3-8b'],
    });
    assert.ok(results.length === 1);
    assert.strictEqual(results[0].model, 'llama3-8b');
  });

  it('runBenchmarks returns empty for unknown category', async () => {
    const results = await runBenchmarks({
      simulationMode: true,
      categories: ['nonexistent'],
    });
    assert.strictEqual(results.length, 0);
  });
});
