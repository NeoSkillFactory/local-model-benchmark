'use strict';

/**
 * Generate text-based performance visualizations (markdown-compatible).
 * @param {object[]} results - array of aggregated result objects
 * @returns {string} markdown visualization
 */
function generateVisualizations(results) {
  if (!results || results.length === 0) {
    return 'No data to visualize.\n';
  }

  const lines = [];

  lines.push('## Performance Visualizations');
  lines.push('');

  // Accuracy bar chart
  lines.push('### Accuracy by Model and Category');
  lines.push('');
  lines.push('```');
  for (const r of results) {
    const barLen = Math.round(r.accuracy / 2);
    const bar = '\u2588'.repeat(barLen) + '\u2591'.repeat(50 - barLen);
    lines.push(`${padRight(r.model, 16)} ${padRight(r.category, 14)} |${bar}| ${r.accuracy}%`);
  }
  lines.push('```');
  lines.push('');

  // Speed comparison
  lines.push('### Response Speed (lower is better)');
  lines.push('');
  lines.push('```');
  for (const r of results) {
    const maxTime = 5;
    const barLen = Math.min(50, Math.round((r.avgTimeSec / maxTime) * 50));
    const bar = '\u2588'.repeat(barLen) + ' '.repeat(50 - barLen);
    lines.push(`${padRight(r.model, 16)} ${padRight(r.category, 14)} |${bar}| ${r.avgTimeSec}s`);
  }
  lines.push('```');
  lines.push('');

  // Composite score comparison
  lines.push('### Composite Score (higher is better)');
  lines.push('');
  lines.push('```');
  for (const r of results) {
    const barLen = Math.round(r.compositeScore / 2);
    const bar = '\u2588'.repeat(barLen) + '\u2591'.repeat(50 - barLen);
    lines.push(`${padRight(r.model, 16)} ${padRight(r.category, 14)} |${bar}| ${r.compositeScore}`);
  }
  lines.push('```');
  lines.push('');

  // Heatmap-style table
  lines.push('### Performance Heatmap');
  lines.push('');

  const models = [...new Set(results.map(r => r.model))];
  const categories = [...new Set(results.map(r => r.category))];

  lines.push('| Model | ' + categories.join(' | ') + ' |');
  lines.push('|' + '-------|'.repeat(categories.length + 1));

  for (const model of models) {
    const cells = categories.map(cat => {
      const r = results.find(x => x.model === model && x.category === cat);
      if (!r) return '-';
      return `${r.compositeScore} ${scoreEmoji(r.compositeScore)}`;
    });
    lines.push(`| ${model} | ${cells.join(' | ')} |`);
  }

  lines.push('');
  return lines.join('\n');
}

function scoreEmoji(score) {
  if (score >= 80) return '(excellent)';
  if (score >= 60) return '(good)';
  if (score >= 40) return '(fair)';
  return '(poor)';
}

function padRight(str, len) {
  return str.length >= len ? str.substring(0, len) : str + ' '.repeat(len - str.length);
}

module.exports = { generateVisualizations };
