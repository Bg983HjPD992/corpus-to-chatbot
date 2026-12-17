// Opens every card at Technical depth and checks that nothing is cut off or overprinted: text column,
// side column, the strip kept clear for tiles, title, summary line, code listings and formulas. Run it after any change to a card's text.
//   node tests/layout.mjs            every card, both editions
//   node tests/layout.mjs loss rag   only these card ids
import { launch, pageUrl, checker } from './lib.mjs';
const t = checker('layout'), b = await launch(), only = process.argv.slice(2);
for (const file of ['index.html', 'no-links.html']) {
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  t.watch(pg, file);
  await pg.goto(pageUrl(file)); await pg.waitForTimeout(700);
  await pg.keyboard.press('4'); await pg.waitForTimeout(200);
  const ids = only.length ? only : await pg.evaluate(() => [...document.querySelectorAll('#toc button')].map(b => b.dataset.go));
  const probs = [];
  for (const id of ids) {
    await pg.evaluate(id => { location.hash = '#' + id; }, id);
    await pg.waitForFunction(id => { const el = document.querySelector(`.node[data-id="${id}"]`); return el && el.classList.contains('open'); }, id, { timeout: 3000 }).catch(() => probs.push(id + ': never opened'));
    await pg.waitForTimeout(120);
    const out = await pg.evaluate(id => {
      const el = document.querySelector(`.node[data-id="${id}"]`), out = []; if (!el) return ['missing'];
      const cols = el.querySelector(':scope>.interior>.cols'), body = cols.querySelector('.body'), as = cols.querySelector('.aside'), h2 = el.querySelector('.hd h2'), sum = el.querySelector('.interior>.sum'), po = el.querySelector('.poster');
      const sc = el.getBoundingClientRect().width / 1600, over = (a, b) => `${a - b}px too tall`;
      if (body.scrollHeight > cols.clientHeight + 1) out.push('text column ' + over(body.scrollHeight, cols.clientHeight));
      // Where tiles sit under the text, the column keeps a strip clear for them with bottom padding. Text that runs
      // into that strip prints over the tile hint without making the column any taller, so measure it directly.
      const last = body.lastElementChild, keep = parseFloat(getComputedStyle(body).paddingBottom) || 0;
      if (last && keep) { const into = Math.round((last.getBoundingClientRect().bottom - cols.getBoundingClientRect().top) / sc - (cols.clientHeight - keep)); if (into > 0) out.push(`text runs ${into}px into the tiles below it`); }
      if (as && as.scrollHeight > cols.clientHeight + 1) out.push('side column ' + over(as.scrollHeight, cols.clientHeight));
      if (as && as.scrollWidth > as.clientWidth + 1) out.push('side column too wide');
      if (h2.scrollWidth > 1476) out.push('title too wide');
      if (sum && sum.scrollWidth > sum.clientWidth + 1) out.push('summary line clipped');
      if (po && po.scrollHeight > 1001) out.push('tile text overflows');
      el.querySelectorAll(':scope>.interior pre').forEach(p => { if (p.scrollWidth > p.clientWidth + 1) out.push('code or example too wide'); });
      el.querySelectorAll(':scope>.interior .mrow').forEach((p, i) => { if (p.scrollWidth > p.clientWidth + 1) out.push(`formula ${i + 1} too wide`); });
      el.querySelectorAll(':scope>.interior .mth dt').forEach((p, i) => { if (p.getBoundingClientRect().width / sc > 300) out.push(`formula legend ${i + 1} too wide`); });
      return out;
    }, id);
    if (out.length) probs.push(id + ': ' + out.join('; '));
  }
  t.ok(probs.length === 0, `${file}: ${ids.length} cards fit` + (probs.length ? '\n          ' + probs.join('\n          ') : ''));
  await pg.close();
}
await b.close(); t.done();
