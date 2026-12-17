// Depth setting, guided tour, technical-card hints, deep links, level bar, arrow keys, search, outline, narrow windows.
import { launch, pageUrl, checker } from './lib.mjs';
const t = checker('navigation'), b = await launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const pg = await ctx.newPage(); t.watch(pg);
await pg.goto(pageUrl()); await pg.waitForTimeout(600);
const here = async () => { await pg.waitForTimeout(520); return pg.evaluate(() => [...document.querySelectorAll('#crumbs button')].pop().textContent); };
const depth = () => pg.evaluate(() => document.querySelector('#track .on').textContent);
const jump = async id => { await pg.evaluate(id => { location.hash = '#' + id; }, id); await pg.waitForTimeout(500); };
const techDrawn = () => pg.evaluate(() => [...document.querySelectorAll('.node.tech')].filter(e => e.style.display !== 'none').length);

t.ok(await depth() === 'Seminar', 'opens at Seminar depth');
const toc = await pg.evaluate(() => ({ all: document.querySelectorAll('#toc button').length, tech: document.querySelectorAll('#toc button.tx').length }));
const stops = {};
for (const d of [1, 2, 3, 4]) {
  await pg.keyboard.press('Home'); await pg.waitForTimeout(200); await pg.keyboard.press(String(d)); await pg.waitForTimeout(150);
  let n = 0, last = '';
  for (let i = 0; i < toc.all + 20; i++) { await pg.keyboard.press(' '); await pg.waitForTimeout(25); const h = await pg.evaluate(() => [...document.querySelectorAll('#crumbs button')].pop().textContent); if (h === last) break; last = h; n++; }
  stops[d] = n;
}
t.ok(stops[1] === 1, `Brief tour stays on the pipeline (${stops[1]} stop)`);
t.ok(stops[2] === 6, `Overview tour visits the pipeline and five phases (${stops[2]} stops)`);
t.ok(stops[3] === toc.all - toc.tech, `Seminar tour visits every non-technical card (${stops[3]} of ${toc.all - toc.tech})`);
t.ok(stops[4] === toc.all, `Technical tour visits every card (${stops[4]} of ${toc.all})`);

await pg.keyboard.press('3'); await jump('kv-heads');
t.ok(await techDrawn() === 0, 'Seminar depth draws no technical cards');
t.ok(await pg.evaluate(() => { const h = document.querySelector('.node[data-id="kv-heads"] .xh'); return !!h && getComputedStyle(h).display !== 'none'; }), 'a hint marks where technical cards are hidden');
await pg.click('.node[data-id="kv-heads"] .xh'); await pg.waitForTimeout(400);
t.ok(await depth() === 'Technical' && await techDrawn() > 0, 'clicking the hint switches to Technical depth');
const box = await pg.evaluate(() => { const r = document.querySelector('.node[data-id="kv-bytes"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
await pg.mouse.click(box[0], box[1]);
t.ok(/bytes/i.test(await here()), 'clicking a technical tile opens it');
await pg.keyboard.press('3');
t.ok(!/bytes/i.test(await here()) && await depth() === 'Seminar', 'lowering the depth on a technical card backs out to its parent');

const p2 = await ctx.newPage(); t.watch(p2); await p2.goto(pageUrl() + '#grpo'); await p2.waitForTimeout(900);
t.ok(await p2.evaluate(() => document.querySelector('#track .on').textContent) === 'Technical' && await p2.evaluate(() => location.hash) === '#grpo', 'a link to a technical card opens it at Technical depth');
await p2.close();

await pg.keyboard.press('4'); await jump('rope-freq');
t.ok(await pg.evaluate(() => document.querySelector('#levels .on').textContent) === 'Technical', 'level bar shows the current level');
const seen = [];
for (const lv of ['Detail', 'Step', 'Stage', 'Phase', 'Pipeline']) { await pg.click(`#levels button:text-is("${lv}")`); seen.push(await here()); }
t.ok(new Set(seen).size === 5 && seen[4] === 'Whole pipeline', 'level bar steps out one level at a time: ' + seen.join(' > '));

await jump('rope'); const start = await here();
await pg.keyboard.press('ArrowDown'); const down = await here();
await pg.keyboard.press('ArrowRight'); const right = await here();
await pg.keyboard.press('Escape'); const out = await here();
t.ok(down !== start && right !== down && out === start, `arrow keys move in, across and out (${start} > ${down} > ${right} > ${out})`);

await pg.keyboard.press('c'); await pg.fill('#q', 'speculative'); await pg.waitForTimeout(150);
const hits = await pg.evaluate(() => [...document.querySelectorAll('#toc button')].filter(b => b.offsetParent).map(b => b.textContent));
t.ok(hits.length > 0 && hits.length < 10, `search finds cards by their text (${hits.length} for "speculative": ${hits.join(' | ')})`);
await pg.fill('#q', 'tabindex');
t.ok(await pg.evaluate(() => [...document.querySelectorAll('#toc button')].filter(b => b.offsetParent).length) === 0, 'search does not match page markup');
await pg.click('#bTocX');

const shown = [];
for (const d of [1, 2, 3, 4]) { await pg.keyboard.press(String(d)); await pg.waitForTimeout(80); if (d === 1) await pg.click('#bRead'); await pg.waitForTimeout(250); shown.push(await pg.evaluate(() => [...document.querySelectorAll('#outline section')].filter(s => s.offsetParent).length)); }
t.ok(shown[2] > shown[1] && shown[3] > shown[2] && shown[3] === toc.all, `outline grows with depth (${shown.join(', ')} sections)`);

// A narrow window, such as a preview pane: the header wraps to two rows once the breadcrumb is filled in.
// That must not happen inside the size observer, or the browser raises an error event that hosts display.
for (const [w, h] of [[700, 700], [640, 760]]) {
  const narrow = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); t.watch(narrow, `${w}px`);
  await narrow.addInitScript(() => { window.__errors = []; addEventListener('error', e => window.__errors.push(e.message || 'no message'), true); });
  await narrow.goto(pageUrl()); await narrow.waitForTimeout(800);
  await narrow.evaluate(() => { location.hash = '#attention'; }); await narrow.waitForTimeout(700);
  const raised = await narrow.evaluate(() => window.__errors), crumb = await narrow.evaluate(() => [...document.querySelectorAll('#crumbs button')].pop()?.textContent || '');
  t.ok(raised.length === 0 && /Attend/.test(crumb), `a ${w}px-wide window opens and navigates without raising an error event` + (raised.length ? ': ' + raised[0] : ''));
  await narrow.close();
}
await b.close(); t.done();
