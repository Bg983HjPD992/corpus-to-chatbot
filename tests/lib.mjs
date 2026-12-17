// Shared helpers for the browser tests. They drive the built page in site/ with Playwright.
//   npm run build                       first, so there is a page to test
//   npx playwright install chromium     once, to get a browser
//   npm test
// Environment switches: PW_CHANNEL=chrome uses an installed Chrome; PW_NO_SANDBOX=1 for containers;
// MAP_DIR=private tests a private build made with --figures.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const pageUrl = (file = 'index.html') => pathToFileURL(path.join(root, process.env.MAP_DIR || 'site', file)).href;
export const launch = () => chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: process.env.PW_NO_SANDBOX ? ['--no-sandbox'] : [] });

export function checker(name) {
  const fails = [], errors = [];
  console.log(name);
  return {
    watch(page, label = '') { page.on('pageerror', e => errors.push(`${label} ${e.message}`.trim())); },
    ok(cond, msg) { console.log((cond ? '  ok    ' : '  FAIL  ') + msg); if (!cond) fails.push(msg); },
    done() {
      this.ok(errors.length === 0, errors.length ? 'script errors: ' + errors.join(' | ') : 'no script errors');
      if (fails.length) {
        // On GitHub, repeat each failure as an annotation so it shows on the run's summary page, not only in the log.
        if (process.env.GITHUB_ACTIONS) for (const f of fails) console.log(`::error title=${name}::${f.replace(/%/g, '%25').replace(/\r?\n\s*/g, '%0A')}`);
        console.error(`\n${fails.length} check(s) failed in ${name}`); process.exit(1);
      }
    }
  };
}
