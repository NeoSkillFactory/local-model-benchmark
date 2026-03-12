# Benchmark Standards

## Acceptance Criteria

### Accuracy Thresholds
- **Excellent**: >= 90% accuracy
- **Good**: >= 70% accuracy
- **Fair**: >= 50% accuracy
- **Poor**: < 50% accuracy

### Speed Thresholds
- **Fast**: < 1 second average response time
- **Acceptable**: 1-3 seconds average response time
- **Slow**: 3-10 seconds average response time
- **Unacceptable**: > 10 seconds average response time

### Composite Score
The composite score combines accuracy (60%), speed (25%), and token efficiency (15%):
- **Excellent**: >= 80
- **Good**: >= 60
- **Fair**: >= 40
- **Poor**: < 40

## Evaluation Methods

### Exact Match
Response must exactly match expected answer (case-insensitive, whitespace-normalized).

### Contains Match
Response must contain the expected keyword or phrase.

### Numeric Match
For math problems, the first number found in the response is compared to the expected number.

## Reproducibility

Benchmarks should produce consistent results across runs. Variation in timing metrics is expected, but accuracy scores should remain stable for the same model and prompt combination.
