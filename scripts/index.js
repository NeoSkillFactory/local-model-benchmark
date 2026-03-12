'use strict';

const path = require('path');
const fs = require('fs');
const { loadModel, queryModel, queryModelSimulated } = require('./utils/model-loader');
const { runCodingBenchmarks } = require('./benchmarks/coding');
const { runMathBenchmarks } = require('./benchmarks/math');
const { runMultilingualBenchmarks } = require('./benchmarks/multilingual');
const { runCustomBenchmarks } = require('./benchmarks/custom');
const { generateReport } = require('./reporters/performance');
const { generateVisualizations } = require('./reporters/visualizations');

const BENCHMARK_RUNNERS = {
  coding: runCodingBenchmarks,
  math: runMathBenchmarks,
  multilingual: runMultilingualBenchmarks,
};

/**
 * Run benchmarks on configured models.
 * @param {object} options
 * @param {string[]} [options.categories] - benchmark categories to run
 * @param {string[]} [options.models] - specific model names to test
 * @param {boolean} [options.simulationMode] - use simulated responses
 * @returns {Promise<object[]>} array of aggregated results
 */
async function runBenchmarks(options = {}) {
  const configPath = path.join(__dirname, 'config', 'benchmark-config.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  const categories = options.categories || config.categories || Object.keys(BENCHMARK_RUNNERS);
  const simulate = options.simulationMode !== undefined ? options.simulationMode : config.simulationMode;

  let modelConfigs = config.models || [];
  if (options.models && options.models.length > 0) {
    modelConfigs = modelConfigs.filter(m => options.models.includes(m.name));
    if (modelConfigs.length === 0) {
      modelConfigs = options.models.map(name => ({
        name,
        endpoint: 'http://localhost:11434/api/generate',
        provider: 'ollama',
      }));
    }
  }

  if (modelConfigs.length === 0) {
    console.error('No models configured. Add models to config/benchmark-config.json');
    return [];
  }

  const allResults = [];

  for (const modelConfig of modelConfigs) {
    let model;
    try {
      model = await loadModel(modelConfig);
      console.log(`Benchmarking model: ${model.name}`);
    } catch (err) {
      console.warn(`Failed to load model "${modelConfig.name}": ${err.message}. Skipping.`);
      continue;
    }

    const queryFn = simulate ? queryModelSimulated : queryModel;

    for (const category of categories) {
      const runner = BENCHMARK_RUNNERS[category];
      if (!runner) {
        console.warn(`Unknown benchmark category: ${category}. Skipping.`);
        continue;
      }

      try {
        console.log(`  Running ${category} benchmarks...`);
        const result = await runner(model, queryFn);
        allResults.push(result);
        console.log(`  ${category}: ${result.accuracy}% accuracy, ${result.avgTimeSec}s avg, score: ${result.compositeScore}`);
      } catch (err) {
        console.error(`  Error running ${category} benchmarks for ${model.name}: ${err.message}`);
      }
    }
  }

  return allResults;
}

/**
 * Parse CLI arguments.
 */
function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--category' && argv[i + 1]) {
      args.categories = argv[i + 1].split(',');
      i++;
    } else if (argv[i] === '--models' && argv[i + 1]) {
      args.models = argv[i + 1].split(',');
      i++;
    } else if (argv[i] === '--output' && argv[i + 1]) {
      args.output = argv[i + 1];
      i++;
    } else if (argv[i] === '--no-simulate') {
      args.simulationMode = false;
    } else if (argv[i] === '--simulate') {
      args.simulationMode = true;
    }
  }
  return args;
}

async function main() {
  console.log('=== Local Model Benchmark ===\n');

  const args = parseArgs(process.argv);
  const results = await runBenchmarks(args);

  if (results.length === 0) {
    console.log('\nNo benchmark results generated.');
    return;
  }

  const report = generateReport(results);
  const visuals = generateVisualizations(results);

  const fullReport = report + '\n' + visuals;

  console.log('\n' + fullReport);

  if (args.output) {
    fs.writeFileSync(args.output, fullReport, 'utf8');
    console.log(`\nReport saved to: ${args.output}`);
  }
}

if (require.main === module) {
  main().catch(err => {
    console.error('Benchmark failed:', err.message);
    process.exit(1);
  });
}

module.exports = { runBenchmarks, generateReport };
