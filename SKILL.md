---
name: local-model-benchmark
description: "Benchmarks local LLM models with standardized tests across coding, math, and multilingual categories to find the best model. Use when: benchmark local models, compare model performance, find best ai model, test local llms, evaluate model accuracy."
version: 1.0.0
metadata: {"openclaw": {"emoji": "📊", "requires": {"bins": ["node"]}}}
---

# Local Model Benchmark

Automatically benchmarks local LLM models with standardized tests across coding, math, and multilingual categories. Calculates composite scores combining accuracy, speed, and token efficiency to identify the best-performing model for specific tasks.

## Usage

### CLI

```bash
node scripts/index.js                          # Run all benchmarks (simulation mode)
node scripts/index.js --no-simulate            # Run against real local models
node scripts/index.js --category coding        # Run coding benchmarks only
node scripts/index.js --models llama3-8b       # Benchmark a specific model
node scripts/index.js --output report.md       # Save report to file
```

### Programmatic

```javascript
const { runBenchmarks, generateReport } = require('./scripts/index');

const results = await runBenchmarks({
  categories: ['coding', 'math'],
  models: ['llama3-8b'],
  simulationMode: false,
});

const report = generateReport(results);
```

## When to Use

| Use when | Do NOT use when |
|----------|-----------------|
| Comparing accuracy of local LLMs | Benchmarking cloud-hosted APIs |
| Finding the best model for coding tasks | Testing model fine-tuning quality |
| Evaluating multilingual translation quality | Running adversarial/safety benchmarks |
| Generating performance reports for model selection | Measuring training performance |
| Testing new model downloads before deployment | Load testing model servers |

## Edge Cases and Limitations

- Models that exceed the configured timeout (default 30s) are marked as timed out with 0 accuracy
- Unknown benchmark categories are logged as warnings and skipped
- If no models are configured or found, the tool exits with an empty result set
- Simulation mode produces deterministic results for demonstration purposes only
- Math evaluation extracts the first number from responses, so verbose answers still work
- Custom benchmark regex matchers use case-insensitive matching by default
