/*
 * REPORT · what the client receives.
 * This module turns a Findings object into a clear Markdown message.
 * The message starts with a verdict, then shows the key numbers, and finally lists any evidence for each claim.
 */

export type Findings = {
  title: string;
  points: string[]; // short statements, e.g. "Extreme funding rate detected"
  evidence: string[]; // URLs or markdown links, one per point if possible
  data?: Record<string, unknown>; // optional raw data for debugging, keyed by name
};

/**
 * Render a Findings object as a Markdown string.
 *
 * The format is:
 *   1. A level‑2 heading with the title.
 *   2. A bold verdict line – the first point if present, otherwise a generic message.
 *   3. A list of the remaining points, each followed by its evidence (if provided).
 *   4. A section with any numeric data (if available).
 */
export function render(f: Findings): string {
  const lines: string[] = [];

  // 1. Title
  lines.push(`## ${f.title}`);
  lines.push('');

  // 2. Verdict – first point or default
  const verdict = f.points.length > 0 ? f.points[0] : 'No actionable information.';
  lines.push(`**Verdict:** ${verdict}`);
  lines.push('');

  // 3. Remaining points with evidence
  if (f.points.length > 1) {
    lines.push('### Details');
    lines.push('');
    for (let i = 1; i < f.points.length; i++) {
      const point = f.points[i];
      const ev = f.evidence[i] ?? null; // evidence aligned by index
      lines.push(`- ${point}`);
      if (ev) {
        lines.push(`  - Evidence: ${ev}`);
      }
    }
    lines.push('');
  }

  // 4. Numeric data (if any)
  if (f.data && typeof f.data === 'object' && Object.keys(f.data).length) {
    lines.push('### Numbers');
    lines.push('');
    for (const [key, value] of Object.entries(f.data)) {
      lines.push(`- **${key}**: ${JSON.stringify(value)}`);
    }
    lines.push('');
  }

  // 5. Any leftover evidence not tied to a point (unlikely but safe)
  const extraEvidence = f.evidence.slice(f.points.length);
  if (extraEvidence.length) {
    lines.push('### Additional Evidence');
    lines.push('');
    extraEvidence.forEach(link => lines.push(`- ${link}`));
    lines.push('');
  }

  return lines.join('\n');
}
