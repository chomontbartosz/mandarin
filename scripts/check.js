// Guards the rules from README.md → "Single source of truth" and "Przed każdym commitem".
// Run: npm run check           (whole project)
//      node scripts/check.js --staged   (git pre-commit hook: also checks what is being committed)
// Rules live in scripts/check/ by area: style.js (visual layer), code.js (logic, platform), docs.js (documentation).
// Add a rule there when README gets a new single-source-of-truth row.
import { execSync } from 'node:child_process';
import { ROOT, SRC, errors, fail } from './check/util.js';
import './check/style.js';
import './check/code.js';
import { mappedCount } from './check/docs.js';

// Commit gate (pre-commit only): logs updated, no secrets staged
if (process.argv.includes('--staged')) {
  const staged = execSync('git diff --cached --name-only --diff-filter=ACMR', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const secret = staged.filter((p) => /(^|\/)(config\.php|\.env\.deploy|.*\.local\.md)$/.test(p) || p.startsWith('.claude/settings.local'));
  if (secret.length) fail('secrets', `never commit: ${secret.join(', ')}`);
  const work = staged.filter((p) => !p.startsWith('docs/') && p !== 'README.md');
  for (const log of ['docs/CHANGELOG.md', 'docs/LESSONS-LEARNED.md']) {
    if (work.length && !staged.includes(log)) fail('logs', `add an entry to ${log} and stage it (git add ${log})`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s). Rules: README.md → "Single source of truth". Fix them, then commit again.`);
  process.exit(1);
}
console.log(`✓ check passed (project: ${SRC.length} source files, ${mappedCount} mapped files)`);
