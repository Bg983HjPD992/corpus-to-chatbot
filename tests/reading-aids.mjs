// Dotted-term pop-ups, the four operable figures, and the no-links edition.
import { launch, pageUrl, checker } from './lib.mjs';
const t = checker('reading aids and figures'), b = await launch();
const open = async file => { const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); t.watch(pg, file); await pg.goto(pageUrl(file)); await pg.waitForTimeout(600); return pg; };
const go = async (pg, id) => { await pg.evaluate(id => { location.hash = '#' + id; }, id); await pg.waitForTimeout(500); };
const pg = await open('index.html');
const popHidden = () => pg.evaluate(() => document.querySelector('#pop').hidden);
const card = id => pg.locator(`.node[data-id="${id}"]`);
// poll for a condition instead of sleeping a fixed time, so a slow machine does not fail the test
const until = async (fn, ms = 25000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await pg.waitForTimeout(200); } return false; };

// ---- pop-ups
await go(pg, 'descent');
const term = card('descent').locator('.body .term').first();
await term.hover(); await pg.waitForTimeout(200);
t.ok(!(await popHidden()) && (await pg.locator('#pop span').textContent()).length > 20, 'hovering a dotted term shows its definition');
await pg.mouse.move(700, 820);
t.ok(await until(popHidden, 5000), 'the pop-up closes when the pointer leaves');
await term.click(); await pg.waitForTimeout(150); await pg.mouse.move(700, 820); await pg.waitForTimeout(500);
t.ok(!(await popHidden()), 'a click pins the pop-up');
await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
t.ok(await popHidden() && await pg.evaluate(() => location.hash) === '#descent', 'Escape closes the pop-up without leaving the card');
await term.click(); await pg.locator('#pop button').click(); await pg.waitForTimeout(700);
t.ok(await pg.evaluate(() => location.hash) !== '#descent' && await popHidden(), 'the pop-up links to the card that explains the term');
await go(pg, 'descent'); await term.focus(); await pg.waitForTimeout(150);
t.ok(!(await popHidden()), 'keyboard focus shows the pop-up'); await pg.keyboard.press('Escape');
await go(pg, 'glossary'); await pg.locator('.gidx .term').first().hover(); await pg.waitForTimeout(200);
t.ok(!(await popHidden()), 'glossary index entries open pop-ups'); await pg.mouse.move(700, 860); await pg.waitForTimeout(400);

// ---- 6.4 gradient descent
await go(pg, 'descent');
const W = card('descent').locator('.live'), cap = () => W.locator('[data-c]').textContent();
const run = async (rate, steps) => { await W.locator('[data-r]').click(); await W.locator('[data-lr]').fill(String(rate)); for (let i = 0; i < steps; i++) await W.locator('[data-s]').click(); return cap(); };
t.ok(/went up|Thrown out/.test(await run(0.34, 4)), 'descent: a rate that is too high sends the loss up');
t.ok(/Crawling/.test(await run(0.03, 25)), 'descent: a rate that is too low crawls');
await W.locator('[data-r]').click(); await W.locator('[data-lr]').fill('0.28'); await W.locator('[data-run]').click();
t.ok(await until(async () => /At the bottom/.test(await cap())), 'descent: a well-chosen rate reaches the bottom');

// ---- 6.3 backpropagation
await go(pg, 'backprop');
const B = card('backprop').locator('.live'), lossOf = async () => +(await B.locator('[data-st]').textContent()).match(/loss ([\d.]+)/)[1];
const l0 = await lossOf(); for (let i = 0; i < 24; i++) await B.locator('[data-n]').click();
t.ok(await lossOf() < l0 / 10, `backpropagation: six rounds cut the loss (${l0} to ${await lossOf()})`);

// ---- 6.2 loss
await go(pg, 'loss');
const S = card('loss').locator('.live'); await S.locator('[data-run]').click();
const lossNow = async () => { const st = await S.locator('[data-st]').textContent(); return [st.match(/Step (\d+)/)[1], st.match(/loss ([\d.]+)/)[1], st.match(/floor ([\d.]+)/)[1]].map(Number); };
await until(async () => (await lossNow())[0] >= 40);
const [, L, floor] = await lossNow();
t.ok(L - floor < 0.03 && L >= floor - 0.005, `loss: forty steps bring the loss to its floor (${L} against ${floor})`);

// ---- 4.1 embeddings
await go(pg, 'matrix');
const D = card('matrix').locator('.live'), sorted = async () => /separated/.test(await D.locator('[data-c]').textContent());
await D.locator('[data-run]').click();
t.ok(await until(sorted), 'embeddings: training separates the three groups');
await D.locator('[data-r]').click();
t.ok(!(await sorted()), 'embeddings: Scramble resets the figure');
await D.locator('[data-run]').click();
t.ok(await until(sorted), 'embeddings: a scrambled start also separates');

// ---- links
await go(pg, 'sources');
t.ok(await pg.evaluate(() => { const a = [...document.querySelectorAll('a[href^="http"]')]; return a.length > 10 && a.every(x => x.target === '_blank' && x.rel === 'noopener'); }), 'outside links open in a new tab');
const nl = await open('no-links.html'); await nl.keyboard.press('4');
for (const id of ['sources', 'people', 'tech-sources', 'descent', 'whole-model']) await go(nl, id);
await nl.evaluate(() => document.querySelector('#bRead').click()); await nl.waitForTimeout(500);
t.ok(await nl.evaluate(() => document.querySelectorAll('a').length) === 0, 'the no-links edition contains no links');
await b.close(); t.done();
