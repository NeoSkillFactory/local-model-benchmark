'use strict';

/**
 * Generate a markdown performance report from benchmark results.
 * @param {object[]} results - array of aggregated result objects
 * @returns {string} markdown report
 */
function generateReport(results) {
  if (!results || results.length === 0) {
    return '# Benchmark Report\n\nNo results to display.\n';
  }

  const lines = [];
  lines.push('# Local Model Benchmark Report');
  lines.push('');
  lines.push(`**Date:** ${new Date().toISOString().split('T')[0]}`);
  lines.push(`**Models tested:** ${getUniqueModels(results).join(', ')}`);
  lines.push(`**Categories:** ${getUniqueCategories(results).join(', ')}`);
  lines.push('');

  // Summary table
  lines.push('## Summary');
  lines.push('');
  lines.push('| Model | Category | Accuracy | Avg Time (s) | Avg Tokens | Score |');
  lines.push('|-------|----------|----------|-------------|------------|-------|');

  for (const r of results) {
    lines.push(
      `| ${r.model} | ${r.category} | ${r.accuracy}% | ${r.avgTimeSec} | ${r.avgTokens} | ${r.compositeScore} |`
    );
  }

  lines.push('');

  // Per-model breakdown
  const models = getUniqueModels(results);
  lines.push('## Detailed Results');
  lines.push('');

  for (const model of models) {
    const modelResults = results.filter(r => r.model === model);
    lines.push(`### ${model}`);
    lines.push('');

    for (const r of modelResults) {
      lines.push(`- **${r.category}**: ${r.accuracy}% accuracy | ${r.avgTimeSec}s avg | ${r.avgTokens} tokens avg | ${r.passed}/${r.totalTests} passed`);
    }

    const avgScore = modelResults.reduce((s, r) => s + r.compositeScore, 0) / modelResults.length;
    lines.push(`- **Overall Score:** ${Math.round(avgScore * 10) / 10}`);
    lines.push('');
  }

  // Recommendations
  lines.push('## Recommendations');
  lines.push('');

  const categories = getUniqueCategories(results);
  for (const cat of categories) {
    const catResults = results.filter(r => r.category === cat);
    const best = catResults.sort((a, b) => b.compositeScore - a.compositeScore)[0];
    if (best) {
      lines.push(`- **Best for ${cat}:** ${best.model} (score: ${best.compositeScore}, accuracy: ${best.accuracy}%)`);
    }
  }

  // Overall best
  const overallScores = models.map(m => {
    const mr = results.filter(r => r.model === m);
    const avg = mr.reduce((s, r) => s + r.compositeScore, 0) / mr.length;
    return { model: m, score: Math.round(avg * 10) / 10 };
  }).sort((a, b) => b.score - a.score);

  if (overallScores.length > 0) {
    lines.push('');
    lines.push(`**Overall best model:** ${overallScores[0].model} (avg score: ${overallScores[0].score})`);
  }

  lines.push('');
  return lines.join('\n');
}

function getUniqueModels(results) {
  return [...new Set(results.map(r => r.model))];
}

function getUniqueCategories(results) {
  return [...new Set(results.map(r => r.category))];
}

module.exports = { generateReport };
