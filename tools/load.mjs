// Reads the YAML files in content/ and assembles the tree of cards the page is built from.
// Everything a reader sees is written in content/. This file only joins the pieces and
// generates the reference cards (glossary, sources, people, history timeline) from their lists.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

// File keys are spelled out for people editing the text; the page engine uses short ones.
const fromFile = c => {
  const n = { id: c.id, kind: c.kind };
  if (c.tag !== undefined) n.tag = c.tag;
  n.t = c.title;
  if (c.summary !== undefined) n.s = c.summary;
  if (c.body !== undefined) n.b = c.body;
  if (c.sources) n.src = c.sources;
  if (c.further) n.more = [c.further.title, c.further.url, c.further.why];
  n.o = c.side || {};
  if (c.cards) n.k = c.cards.map(fromFile);
  for (const k of Object.keys(c)) if (!KEYS.has(k)) throw Error(`card "${c.id}": unknown key "${k}"`);
  if (!c.id || !c.kind || !c.title) throw Error(`card "${c.id || c.title}": id, kind and title are required`);
  return n;
};
const KEYS = new Set(['id', 'kind', 'tag', 'title', 'summary', 'body', 'sources', 'further', 'side', 'cards']);

const keyOf = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function load(dir) {
  const read = f => yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: 'content/' + f }); // errors name the file and line
  const refCard = (c, extra) => ({ id: c.id, kind: 'ref', t: c.title, s: c.summary, o: c.side || {}, ...extra });

  // ---- phases and stages
  const overview = read('overview.yaml');
  const stageFiles = fs.readdirSync(path.join(dir, 'stages')).filter(f => f.endsWith('.yaml')).sort();
  const stages = Object.fromEntries(stageFiles.map(f => { const s = fromFile(read('stages/' + f)); return [s.id, s]; }));
  const placed = new Set();
  const phases = overview.phases.map(p => {
    const n = { id: p.id, kind: 'phase', t: p.title, s: p.summary, b: p.body, o: p.side || {} };
    n.k = p.stages.map(id => { if (!stages[id]) throw Error(`phase "${p.id}" lists stage "${id}", which has no file in content/stages`); placed.add(id); return stages[id]; });
    return n;
  });
  for (const id in stages) if (!placed.has(id)) throw Error(`stage "${id}" is not listed under any phase in content/overview.yaml`);

  // ---- background: the history timeline
  const bg = read('background.yaml');
  const history = refCard(bg.card, {
    html: '<ol class="tline">' + bg.milestones.map(m => `<li><b>${m.when}</b><span>${m.what}</span></li>`).join('') + `</ol><p class="tnote">${bg.closing}</p>`,
    k: bg.cards.map(fromFile)
  });

  // ---- people and papers
  const pp = read('people.yaml');
  const people = refCard(pp.card, {
    html: '<ul class="people">' + pp.groups.map(g => `<li class="hd"><h4>${g.heading}</h4></li>` +
      g.works.map(w => `<li><b>${w.who}.</b> ${w.url ? `<a href="${w.url}">${w.title}</a>` : w.title}. <span>${w.why}</span></li>`).join('')).join('') + '</ul>'
  });

  // ---- glossary: an index card, two cards of full definitions, and a technical glossary
  const gl = read('glossary.yaml');
  const general = gl.terms.filter(t => !t.technical), technical = gl.terms.filter(t => t.technical);
  const defs = (list, cls) => `<dl class="gloss ${cls}">` + list.map(t => `<div><dt><button data-go="${t.card}">${t.term}</button>.</dt> <dd>${t.definition}</dd></div>`).join('') + '</dl>';
  const half = general.findIndex(t => t.term.toLowerCase() >= 'm');
  const count = (s, n) => s.replace('{count}', n);
  const glossary = refCard({ ...gl.card, summary: count(gl.card.summary, general.length) }, {
    html: `<p class="gnote">${gl.index_note}</p><div class="gidx">` + general.map(t => `<span class="term" tabindex="0" role="button" data-term="${keyOf(t.term)}">${t.term}</span>`).join('') + '</div>',
    k: [{ id: 'gloss-a', kind: 'detail', tag: 'Glossary', t: 'Terms A to L', o: { wide: 1 }, html: defs(general.slice(0, half), '') },
        { id: 'gloss-m', kind: 'detail', tag: 'Glossary', t: 'Terms M to Z', o: { wide: 1 }, html: defs(general.slice(half), '') }]
  });
  const techGlossary = refCard({ ...gl.technical_card, summary: count(gl.technical_card.summary, technical.length) }, { html: defs(technical, 'tight') });

  // ---- sources
  const so = read('sources.yaml');
  const list = L => '<ul class="srcs small">' + L.map(x => `<li><a href="${x.url}">${x.title}</a><span>${x.note}</span></li>`).join('') + '</ul>';
  const sources = refCard(so.card, { html: list(so.general) });
  const techSources = refCard(so.technical_card, { html: list(so.technical) });

  const TREE = { id: overview.id, t: overview.title, kind: 'root', k: [...phases, history, people, glossary, sources, techGlossary, techSources] };

  // ---- the dotted-word pop-ups: every glossary term, with the spellings it is recognized under
  const TERMS = [...general, ...technical].map(t => {
    const cs = /[A-Z0-9].*[A-Z0-9]|^[A-Z][a-z]+[A-Z]/.test(t.term.replace(/\(.*\)/, '')); // acronyms and CamelCase match exactly
    return { key: keyOf(t.term), name: t.term, def: t.definition, go: t.card, cs, pats: t.also || [escRe(cs ? t.term : t.term.toLowerCase()) + 's?'] };
  });
  // cards on which a term is used in its everyday sense and must not be marked
  const NOTERM = {};
  for (const t of gl.terms) for (const id of t.not_on || []) (NOTERM[id] = NOTERM[id] || []).push(keyOf(t.term));

  // ---- citations for the source lines under cards
  const CITE = Object.fromEntries(Object.entries(read('citations.yaml')).map(([k, c]) => [k, [c.cite, c.url || '']]));

  // ---- consistency checks that would otherwise fail silently in the page
  const ids = new Set();
  (function walk(n) { if (ids.has(n.id)) throw Error('two cards share the id "' + n.id + '"'); ids.add(n.id); (n.k || []).forEach(walk); })(TREE);
  for (const t of gl.terms) if (!ids.has(t.card)) throw Error(`glossary term "${t.term}" points at a card that does not exist: "${t.card}"`);
  for (const id in NOTERM) if (!ids.has(id)) throw Error(`glossary not_on names a card that does not exist: "${id}"`);
  (function walk(n) { for (const e of n.src || []) { const k = Array.isArray(e) ? e[0] : e; if (!CITE[k]) throw Error(`card "${n.id}" cites "${k}", which is not in content/citations.yaml`); } (n.k || []).forEach(walk); })(TREE);

  return { TREE, TERMS, CITE, NOTERM };
}
