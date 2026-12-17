// Builds the map as one self-contained HTML file. Fonts, styles, formulas and scripts are all inlined,
// so the result opens from a file, a web server or a closed network, with no requests to anywhere.
//
//   node tools/build.mjs             public editions  -> site/index.html, site/no-links.html
//   node tools/build.mjs --figures   also embeds the optional third-party figures from figures/
//                                    and writes to private/ (git-ignored) so they are never committed
//   node tools/build.mjs --check     validates the content and stops (no browser or output needed)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from './load.mjs';
import { prepare } from './prep.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const args = new Set(process.argv.slice(2));
const b64 = p => fs.readFileSync(p).toString('base64');

// 1. content -> data
const { js: dataJs, fonts: mathFonts, stats } = prepare(load(at('content')));
console.log(`content ok: ${stats.cards} cards, ${stats.formulas} formulas, ${stats.terms} glossary terms (${stats.marked} marked), ${stats.sourceLines} source lines`);
if (args.has('--check')) process.exit(0);

// 2. text fonts (IBM Plex, SIL OFL 1.1), embedded so the page needs no network
const faces = [['IBM Plex Sans', 400, 'ibm-plex-sans'], ['IBM Plex Sans', 500, 'ibm-plex-sans'], ['IBM Plex Sans', 600, 'ibm-plex-sans'],
  ['IBM Plex Sans Condensed', 500, 'ibm-plex-sans-condensed'], ['IBM Plex Sans Condensed', 600, 'ibm-plex-sans-condensed'],
  ['IBM Plex Mono', 400, 'ibm-plex-mono'], ['IBM Plex Mono', 500, 'ibm-plex-mono']];
const fontCss = '/* IBM Plex, SIL Open Font License 1.1, embedded so the page needs no network */\n' + faces.map(([family, weight, pkg]) =>
  `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${b64(at('node_modules', '@fontsource', pkg, 'files', `${pkg}-latin-${weight}-normal.woff2`))}) format("woff2")}\n`).join('');

// 3. KaTeX stylesheet, keeping only the fonts the rendered formulas use
const kd = at('node_modules', 'katex', 'dist'), used = new Set(mathFonts);
let katexCss = fs.readFileSync(path.join(kd, 'katex.min.css'), 'utf8').replace(/@font-face\{[^}]+\}/g, m => {
  const name = m.match(/fonts\/(KaTeX_[A-Za-z0-9-]+)\.woff2/)[1];
  return used.has(name) ? m.replace(/src:[^}]+/, `src:url(data:font/woff2;base64,${b64(path.join(kd, 'fonts', name + '.woff2'))}) format("woff2")`) : '';
});
if (katexCss.includes('url(fonts')) throw Error('a KaTeX font was left as an outside reference');
const katexVersion = JSON.parse(fs.readFileSync(at('node_modules', 'katex', 'package.json'), 'utf8')).version;
katexCss = `/* KaTeX ${katexVersion} stylesheet and fonts (MIT and SIL OFL). Math is rendered at build time; no KaTeX script ships. */\n${katexCss}\n`;

// 4. optional third-party figures. They are not part of this repository; see figures/README.md.
const FIGURES = { gpt2xl: 'gpt-2-xl', gemma4: 'gemma-4-31b', ergo: 'amazon-ergo', qwen4: 'qwen4' };
let imgJs = 'const IMG={};\n';
if (args.has('--figures')) {
  const missing = Object.values(FIGURES).filter(f => !fs.existsSync(at('figures', f + '.webp')));
  if (missing.length) throw Error('--figures needs these files in figures/: ' + missing.map(f => f + '.webp').join(', '));
  imgJs = '// Figures by Sebastian Raschka, LLM Architecture Gallery (used with credit; not altered)\nconst IMG={' +
    Object.entries(FIGURES).map(([k, f]) => `${k}:'data:image/webp;base64,${b64(at('figures', f + '.webp'))}'`).join(',') + '};\n';
}

// 5. assemble two editions from one source: with outside links, and with every link turned into plain text
const head = fs.readFileSync(at('src', 'page.html'), 'utf8').replace('/*FONTS*/', () => fontCss).replace('/*KATEX*/', () => katexCss);
const js = imgJs + dataJs + ['figures.js', 'figures-schematics.js', 'figures-live.js', 'engine.js'].map(f => fs.readFileSync(at('src', f), 'utf8') + '\n').join('');
if (js.includes('</script')) throw Error('a script-closing tag inside the page script would break the page');
const outDir = at(args.has('--figures') ? 'private' : 'site');
fs.mkdirSync(outDir, { recursive: true });
for (const [name, noLinks] of [['index.html', false], ['no-links.html', true]]) {
  let j = js;
  if (noLinks) {
    j = j.replace(/<a href=\\"http[^"]*?\\">(.*?)<\/a>/g, '<b class=\\"nl\\">$1</b>').replace(/<a href="http[^"]*?">(.*?)<\/a>/g, '$1');
    if (/href=\\?"https?:\/\//.test(j)) throw Error('an outside link survived in the no-links edition');
  }
  const page = `${head}<script>\nconst NOLINKS=${noLinks};\n${j}</script>\n</body>\n</html>\n`;
  fs.writeFileSync(path.join(outDir, name), page);
  console.log(`${path.relative(root, path.join(outDir, name))}  ${(Buffer.byteLength(page) / 1e6).toFixed(2)} MB`);
}
