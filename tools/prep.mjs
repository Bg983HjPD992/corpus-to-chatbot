// Turns the loaded content into the data the page ships with: attaches source lines, marks glossary
// terms with a dotted underline, and renders every formula to static HTML with KaTeX.
// The finished page needs only KaTeX's stylesheet and fonts, never its script.
import katex from 'katex';

export function prepare({ TREE, TERMS, CITE, NOTERM }) {
  const all = []; (function w(n, p) { n.__p = p; all.push(n); (n.k || []).forEach(c => w(c, n)); })(TREE, null);
  const byId = Object.fromEntries(all.map(n => [n.id, n]));

  // ---------- 1. source and further-reading lines
  const cite = e => { const [k, loc] = Array.isArray(e) ? e : [e]; const c = CITE[k]; if (!c) throw Error('no citation ' + k);
    return (c[1] ? `<a href="${c[1]}">${c[0]}</a>` : c[0]) + (loc ? ', ' + loc : ''); };
  let nSrc = 0, nMore = 0;
  for (const n of all) {
    if (n.src) { n.srcl = `Source${n.src.length > 1 ? 's' : ''}: ` + n.src.map(cite).join('; ') + '.'; delete n.src; nSrc++; }
    if (n.more) { n.morel = `Further: <a href="${n.more[1]}">${n.more[0]}</a>. ${n.more[2]}`; delete n.more; nMore++; }
  }

  // ---------- 2. glossary terms: at most a few per card, rarest first, first occurrence only
  const PROT = /(\u0001[^\u0003]*\u0003|<a\b[^>]*>[\s\S]*?<\/a>|\$[^$]+\$|\[\[.+?\]\]|<[^>]+>)/;
  const fields = n => { const o = n.o || {}, f = [];
    if (n.b) f.push([() => n.b, v => n.b = v]);
    if (o.plain) o.plain.forEach((_, i) => f.push([() => o.plain[i], v => o.plain[i] = v]));
    if (o.lens) f.push([() => o.lens, v => o.lens = v]);
    if (o.note) f.push([() => o.note[1], v => o.note[1] = v]);
    if (o.myth) o.myth.forEach((_, i) => f.push([() => o.myth[i], v => o.myth[i] = v]));
    return f; };
  for (const t of TERMS) t.re = new RegExp('(?<![\\w-])(?:' + t.pats.join('|') + ')(?![\\w-])', t.cs ? '' : 'i');
  const inCard = (n, t) => fields(n).some(([g]) => g().split(PROT).some((s, i) => !(i % 2) && t.re.test(s)));
  const eligible = n => n.__p && n.kind !== 'ref' && n.kind !== 'root';
  const under = (n, id) => { for (let x = n; x; x = x.__p) if (x.id === id) return true; return false; };
  const df = {}; for (const t of TERMS) df[t.key] = all.filter(n => eligible(n) && inCard(n, t)).length;
  let nTerm = 0;
  for (const n of all) {
    if (!eligible(n)) continue;
    const cap = n.kind === 'tech' ? 5 : 4;
    const cand = TERMS.filter(t => !(t.go && under(n, t.go)) && !(NOTERM[n.id] || []).includes(t.key) && inCard(n, t))
      .sort((a, b) => df[a.key] - df[b.key] || b.pats[0].length - a.pats[0].length).slice(0, cap);
    for (const t of cand) {
      for (const [g, s] of fields(n)) {
        const parts = g().split(PROT); let hit = false;
        for (let i = 0; i < parts.length; i += 2) { const m = parts[i].match(t.re); if (m) { parts[i] = parts[i].slice(0, m.index) + '\u0001' + t.key + '\u0002' + m[0] + '\u0003' + parts[i].slice(m.index + m[0].length); hit = true; break; } }
        if (hit) { s(parts.join('')); nTerm++; break; }
      }
    }
    for (const [g, s] of fields(n)) s(g().replace(/\u0001([^\u0002]*)\u0002([^\u0003]*)\u0003/g, '<span class="term" tabindex="0" role="button" data-term="$1">$2</span>'));
  }
  const termsOut = Object.fromEntries(TERMS.map(t => [t.key, [t.name, t.def, t.go || '']]));

  // ---------- 3. math
  const classes = new Set(); let nInline = 0, nDisplay = 0, where = '';
  const render = (tex, display) => {
    let h; try { h = katex.renderToString(tex, { displayMode: display, output: display ? 'html' : 'htmlAndMathml', throwOnError: true, strict: 'ignore' }); }
    catch (e) { throw Error(`card "${where}": formula does not parse: ${tex}\n  ${e.message}`); }
    (h.match(/class="[^"]*"/g) || []).forEach(c => c.slice(7, -1).split(' ').forEach(x => classes.add(x)));
    display ? nDisplay++ : nInline++; return h;
  };
  const inline = s => s.replace(/\$([^$]+)\$/g, (_, t) => render(t, false));
  const deep = v => typeof v === 'string' ? inline(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
  (function walk(n) {
    where = n.id; delete n.__p;
    if (n.b) n.b = inline(n.b); if (n.html) n.html = inline(n.html);
    const o = n.o || {};
    for (const k of Object.keys(o)) {
      if (k === 'math') { const m = o.math; m.k = m.k.map(t => ({ t, h: render(t, true) })); if (m.dl) m.dl = deep(m.dl); }
      else if (k === 'ex' || k === 'code' || k === 'img' || k === 'fig') { }
      else o[k] = deep(o[k]);
    }
    (n.k || []).forEach(walk);
  })(TREE);

  // which KaTeX font files the rendered math needs
  const fonts = new Set(['KaTeX_Main-Regular', 'KaTeX_Math-Italic']);
  const map = { mathbf: 'KaTeX_Main-Bold', textbf: 'KaTeX_Main-Bold', mathit: 'KaTeX_Main-Italic', textit: 'KaTeX_Main-Italic', boldsymbol: 'KaTeX_Math-BoldItalic', mathcal: 'KaTeX_Caligraphic-Regular', amsrm: 'KaTeX_AMS-Regular', mathbb: 'KaTeX_AMS-Regular', mathtt: 'KaTeX_Typewriter-Regular', mathsf: 'KaTeX_SansSerif-Regular', mathscr: 'KaTeX_Script-Regular', mathfrak: 'KaTeX_Fraktur-Regular', size1: 'KaTeX_Size1-Regular', size2: 'KaTeX_Size2-Regular', size3: 'KaTeX_Size3-Regular', size4: 'KaTeX_Size4-Regular', 'large-op': 'KaTeX_Size1-Regular', 'small-op': 'KaTeX_Size1-Regular', 'delim-size1': 'KaTeX_Size1-Regular', 'delim-size4': 'KaTeX_Size4-Regular' };
  for (const c of classes) if (map[c]) fonts.add(map[c]);
  if (classes.has('large-op')) fonts.add('KaTeX_Size2-Regular');
  if (classes.has('delimsizing') || classes.has('delimcenter') || classes.has('mult')) ['KaTeX_Size1-Regular', 'KaTeX_Size2-Regular', 'KaTeX_Size3-Regular', 'KaTeX_Size4-Regular'].forEach(f => fonts.add(f));

  const clean = o => JSON.stringify(o).replace(/<\/(script)/gi, '<\\/$1').split(String.fromCharCode(0x2028)).join('').split(String.fromCharCode(0x2029)).join('');
  return {
    js: 'const TREE=' + clean(TREE) + ';\nconst TERMS=' + clean(termsOut) + ';\n',
    fonts: [...fonts],
    stats: { cards: all.length, formulas: nDisplay + nInline, terms: TERMS.length, marked: nTerm, sourceLines: nSrc, furtherLinks: nMore }
  };
}
