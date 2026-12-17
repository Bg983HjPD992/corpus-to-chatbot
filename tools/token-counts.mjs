// Reproduces the numbers in the "Tokens needed to say the same thing" figure (step 3.2, card bpe-bias).
// It is not part of the build. It needs two packages that the map itself does not use:
//
//   npm install --no-save gpt-tokenizer udhr
//   node tools/token-counts.mjs
//
// Text:   Article 1 of the Universal Declaration of Human Rights in each language, from the `udhr` package,
//         which republishes the translations collected by the Unicode UDHR project.
// Counts: OpenAI's published vocabularies, as shipped in `gpt-tokenizer`:
//         r50k_base (GPT-2 and GPT-3), cl100k_base (GPT-4), o200k_base (GPT-4o).
// To add a language, add its code from node_modules/udhr/declaration/ to the list below.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as r50k from 'gpt-tokenizer/encoding/r50k_base';
import * as cl100k from 'gpt-tokenizer/encoding/cl100k_base';
import * as o200k from 'gpt-tokenizer/encoding/o200k_base';

const dir = path.join(path.dirname(fileURLToPath(import.meta.resolve('udhr'))), 'declaration');
const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const article1 = code => {
  const html = fs.readFileSync(path.join(dir, code + '.html'), 'utf8');
  const first = [...html.matchAll(/<article[^>]*>([\s\S]*?)<\/article>/g)].map(m => m[1]).find(a => /<p>/.test(a)) || '';
  return [...first.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m => plain(m[1])).join(' ');
};
const languages = { English: 'eng', Spanish: 'spa', Hindi: 'hin', Amharic: 'amh', Burmese: 'mya' };
const rows = Object.entries(languages).map(([name, code]) => { const text = article1(code); return { name, text, gpt2: r50k.encode(text).length, gpt4: cl100k.encode(text).length, gpt4o: o200k.encode(text).length }; });
const english = rows[0], x = (v, e) => (v / e).toFixed(1) + '×';
console.log('Language   GPT-2 (2019)   GPT-4 (2023)   GPT-4o (2024)   text');
for (const r of rows) console.log(r.name.padEnd(10), `${r.gpt2} (${x(r.gpt2, english.gpt2)})`.padEnd(14), `${r.gpt4} (${x(r.gpt4, english.gpt4)})`.padEnd(14), `${r.gpt4o} (${x(r.gpt4o, english.gpt4o)})`.padEnd(15), r.text.slice(0, 48) + '…');
