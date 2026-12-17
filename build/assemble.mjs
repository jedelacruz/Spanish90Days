// Builds the pages from src.html + data.
//   app/index.html      the phone app (lesson path, practice, Lupita, calls, me)
//   index.html          copy of the app at the repo root, for GitHub Pages
//   practice/, hub/     the older two-page version (kept for reference)
// Usage: node build/assemble.mjs [cafeUrl] [hubUrl]
import { readFileSync, writeFileSync } from 'node:fs';
import { UNITS } from './curriculum.mjs';
import { VOCAB, WATCH, TOOLS, PHRASES, SCENARIOS, INTERVIEW } from './extras.mjs';

const root = new URL('../', import.meta.url);
const verbs = JSON.parse(readFileSync(new URL('./verbs.json', import.meta.url), 'utf8'));
const [cafeUrl = '', hubUrl = ''] = process.argv.slice(2);
const js = o => JSON.stringify(o).replace(/</g, '\\u003c');

const appData = {
  units: UNITS, forms: verbs.forms, persons: verbs.persons, verbs: verbs.verbs, vocab: VOCAB,
  watch: WATCH, tools: TOOLS, phrases: PHRASES, scenarios: SCENARIOS, interview: INTERVIEW,
};
const practiceData = {
  units: UNITS.map(({ n, title, level, grammar }) => ({ n, title, level, grammar })),
  forms: verbs.forms, persons: verbs.persons, verbs: verbs.verbs, vocab: VOCAB,
};
const hubData = { units: UNITS, watch: WATCH, tools: TOOLS, phrases: PHRASES, scenarios: SCENARIOS, interview: INTERVIEW };

const build = (dir, data, url, ph, outs = [dir + '/index.html']) => {
  let s = readFileSync(new URL(dir + '/src.html', root), 'utf8');
  s = s.replace('/*@DATA@*/', 'const DATA = ' + js(data) + ';');
  if (ph) s = s.replace(ph, url);
  for (const o of outs) writeFileSync(new URL(o, root), s);
  console.log(outs.join(' + '), s.length, 'bytes');
};
build('app', appData, '', null, ['app/index.html', 'index.html']);
build('practice', practiceData, hubUrl, '/*@HUB@*/');
build('hub', hubData, cafeUrl, '/*@CAFE@*/');
