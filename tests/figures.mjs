// The figures added in the second revision. Each check drives a figure and compares what it reports with
// the numbers printed on its card, so a figure and its text cannot drift apart unnoticed. The last check
// moves every control through its range and confirms the card still fits in every state.
import { launch, pageUrl, checker } from './lib.mjs';
const t = checker('figures'), b = await launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); t.watch(pg);
await pg.goto(pageUrl()); await pg.waitForTimeout(700); await pg.keyboard.press('4'); await pg.waitForTimeout(200);
const go = async id => {
  await pg.evaluate(id => { location.hash = '#' + id; }, id);
  await pg.waitForFunction(id => { const el = document.querySelector(`.node[data-id="${id}"]`); return el && el.classList.contains('open') && el.querySelector('.fig svg'); }, id, { timeout: 8000 }).catch(() => {});
  await pg.waitForTimeout(250); return pg.locator(`.node[data-id="${id}"] .fig`);
};
const set = (f, sel, v) => f.locator(sel).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const say = async (f, sel = '[data-st]') => (await f.locator(sel).textContent()).replace(/\s+/g, ' ').trim();

// ---- static figures are drawn
for (const id of ['extract', 'bpe-bias', 'patches', 'schedule', 'training-memory', 'sft']) t.ok(await (await go(id)).locator('svg').count() === 1, `${id}: the figure is drawn`);

// ---- 10.1 key-value cache
let f = await go('kv-cache');
for (let i = 0; i < 4; i++) await f.locator('[data-n]').click();
t.ok(/8 so far, against 26 with no cache/.test(await say(f)) && await f.locator('[data-n]').isDisabled(), 'cache: four tokens take 8 positions of work with the cache, 26 without');
await f.locator('[data-c]').click();
t.ok(/26 so far/.test(await say(f)) && await f.locator('[data-c]').getAttribute('aria-pressed') === 'false', 'cache: switching it off shows the larger count');
await f.locator('[data-r]').click();
t.ok(/nothing computed yet/.test(await say(f)), 'cache: Start over clears the reply');

// ---- 4.2 rotary position
f = await go('rope');
const angles = async () => (await f.locator('[data-angle]').allTextContents()).map(s => s.replace(/\s+/g, ' ').trim());
const a0 = await angles(); await set(f, '[data-m]', 50); const a1 = await angles(); await set(f, '[data-g]', 7); const a2 = await angles();
t.ok(/4\.00/.test(a0[0]) && /0\.40/.test(a0[1]) && a0.join() === a1.join(), 'rotary position: moving both tokens leaves the angles unchanged');
t.ok(/7\.00/.test(a2[0]) && /0\.70/.test(a2[1]), 'rotary position: the gap sets the angles');

// ---- 8.5 low-rank adaptation
f = await go('lora-math'); await set(f, '[data-k]', 8);
t.ok(/65,536 numbers trained/.test(await say(f)) && /0\.39% of its 16,777,216/.test(await say(f)), 'LoRA: rank 8 trains 65,536 numbers, 0.39% of the table');

// ---- 11.4 compounding error
f = await go('autonomy');
t.ok(/36%/.test(await say(f)) && /99\.5%/.test(await say(f, '[data-c]')), 'agent chain: 95% over 20 steps is a clean run 36% of the time');
await set(f, '[data-p]', 99); await set(f, '[data-n]', 10);
t.ok(/90%/.test(await say(f)), 'agent chain: 99% over 10 steps is 90%');

// ---- 2.2 MinHash banding (technical)
f = await go('minhash-math');
t.ok(/J = 0\.3: compared 4\.7%/.test(await say(f)) && /J = 0\.7: compared 97\.5%/.test(await say(f)), 'MinHash: 20 bands of 5 compare 4.7% of pairs at 0.3 and 97.5% at 0.7');
await set(f, '[data-b]', 1); await set(f, '[data-r]', 1);
t.ok(/compared 30\.0%/.test(await say(f)) && /compared 70\.0%/.test(await say(f)), 'MinHash: one value gives the similarity itself');

// ---- 2.3 base rates (technical)
f = await go('filter-rates');
t.ok(/19 unwanted, removed/.test(await say(f)) && /40 fine, removed too/.test(await say(f)) && /deserved it: 32%/.test(await say(f)), 'filter: at 1%, 95% and 2%, a third of removals deserved it');
await set(f, '[data-f]', 0.5); const p05 = await say(f); await set(f, '[data-f]', 0.1);
t.ok(/deserved it: 66%/.test(p05) && /deserved it: 91%/.test(await say(f)), 'filter: fewer false alarms raise that share to 66% and 91%');

// ---- 7.4 lifetime compute (technical)
f = await go('lifecycle');
t.ok(/70B: 7\.3 × 10 ?23/.test(await say(f)) && /8B: 7\.4 × 10 ?23/.test(await say(f)) && /1\.1 trillion tokens served/.test(await say(f, '[data-c]')), 'lifetime compute: the two recipes cost the same near a trillion tokens served');
await set(f, '[data-d]', 13);
t.ok(/70B: 2\.0 × 10 ?24/.test(await say(f)) && /8B: 8\.8 × 10 ?23/.test(await say(f)), 'lifetime compute: at ten trillion tokens the larger model costs more than twice as much');

// ---- 9.1 error bars (technical)
f = await go('error-bars');
t.ok(/−2\.9 to \+6\.9/.test(await say(f)) && /includes zero/.test(await say(f)) && /± 3\.5 points/.test(await say(f, '[data-c]')), 'lead: two points on 500 questions is inside the noise');
await set(f, '[data-n]', 3.3); await f.locator('[data-p]').click();
t.ok(/\+0\.5 to \+3\.5/.test(await say(f)) && /clear of zero/.test(await say(f)), 'lead: 2,000 questions compared one by one put it clear of zero');

// ---- 10.5 quantization (technical)
f = await go('quant-math');
t.ok(/Step 0\.071/.test(await say(f)) && /2 of 19 stored as zero/.test(await say(f)), 'quantization: a largest weight of 0.5 gives a step of 0.071');
await set(f, '[data-o]', 5);
t.ok(/Step 0\.714/.test(await say(f)) && /16 of 19 stored as zero/.test(await say(f)), 'quantization: an outlier of 5.0 widens the step tenfold and zeroes most weights');
await f.locator('[data-h]').click();
t.ok(/Step 0\.064/.test(await say(f)) && /2 of 19/.test(await say(f)), 'quantization: holding the outlier back restores the fine grid');

// ---- every state of every operable figure still fits its card
const tight = [];
for (const id of ['kv-cache', 'rope', 'lora-math', 'autonomy', 'minhash-math', 'filter-rates', 'lifecycle', 'error-bars', 'quant-math']) {
  await go(id);
  const r = await pg.evaluate(id => {
    const el = document.querySelector(`.node[data-id="${id}"]`), cols = el.querySelector(':scope>.interior>.cols'), as = cols.querySelector('.aside'), sc = el.getBoundingClientRect().width / 1600;
    const room = () => Math.round(cols.clientHeight - (as.lastElementChild.getBoundingClientRect().bottom - cols.getBoundingClientRect().top) / sc);
    const fig = el.querySelector('.fig'), ranges = [...fig.querySelectorAll('input[type=range]')], btns = [...fig.querySelectorAll('button')];
    let min = room(), at = 'as opened';
    const note = l => { const s = room(); if (s < min) { min = s; at = l; } };
    const put = (r, v) => { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); };
    const sweep = l => { const rec = i => { if (i === ranges.length) return note(l + ' ' + ranges.map(r => r.value).join('/')); for (const v of [ranges[i].min, ranges[i].max, (+ranges[i].min + +ranges[i].max) / 2, ranges[i].defaultValue]) { put(ranges[i], v); rec(i + 1); } }; rec(0); };
    sweep('sliders at');
    for (const bt of btns) for (let k = 0; k < 6 && !bt.disabled; k++) { bt.click(); note('after ' + bt.textContent.trim()); if (ranges.length) sweep('after ' + bt.textContent.trim() + ', sliders at'); }
    return { min, at };
  }, id);
  if (r.min < 0) tight.push(`${id}: ${-r.min}px too tall ${r.at}`);
}
t.ok(tight.length === 0, 'every state of every operable figure fits its card' + (tight.length ? '\n          ' + tight.join('\n          ') : ''));
await b.close(); t.done();
