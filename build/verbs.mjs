// Spanish conjugation engine for the practice room drills (Latin American: no vosotros).
// Persons: 0 yo, 1 tú, 2 él/ella/usted, 3 nosotros, 4 ellos/ellas/ustedes
import { writeFileSync } from 'node:fs';

const PRON = [['yo'], ['tú'], ['él', 'ella', 'usted'], ['nosotros', 'nosotras'], ['ellos', 'ellas', 'ustedes']];
const PNAME = ['yo', 'tú', 'él/ella/usted', 'nosotros', 'ellos/ustedes'];

// [infinitive, meaning, unit]
const VERBS = [
  ['hablar', 'to speak', 1], ['trabajar', 'to work', 1], ['llamar', 'to call', 1], ['necesitar', 'to need', 1],
  ['ayudar', 'to help', 1], ['esperar', 'to wait / to hope', 1], ['comer', 'to eat', 1], ['vivir', 'to live', 1],
  ['escribir', 'to write', 1], ['leer', 'to read', 1], ['ser', 'to be (identity)', 1], ['estar', 'to be (state, location)', 1],
  ['tener', 'to have', 2], ['ir', 'to go', 2], ['hacer', 'to do / to make', 2], ['poder', 'can / to be able to', 2],
  ['querer', 'to want', 2], ['decir', 'to say / to tell', 2], ['dar', 'to give', 2], ['saber', 'to know (facts)', 2],
  ['venir', 'to come', 2], ['poner', 'to put', 2], ['salir', 'to go out / to leave', 2], ['ver', 'to see', 2],
  ['entender', 'to understand', 2], ['pedir', 'to ask for / to order', 2], ['pensar', 'to think', 2], ['volver', 'to return', 2],
  ['dormir', 'to sleep', 3], ['empezar', 'to start', 3], ['conocer', 'to know (people, places)', 3], ['pagar', 'to pay', 4],
  ['buscar', 'to look for', 4], ['llegar', 'to arrive', 4], ['recibir', 'to receive', 4], ['abrir', 'to open', 5],
  ['enviar', 'to send', 5], ['cancelar', 'to cancel', 5], ['verificar', 'to verify', 9], ['confirmar', 'to confirm', 9],
];

const STEM = { entender: 'ie', pensar: 'ie', querer: 'ie', empezar: 'ie', tener: 'ie', venir: 'ie', poder: 'ue', volver: 'ue', dormir: 'ue', pedir: 'i', decir: 'i' };

const PRES_IRR = {
  ser: ['soy', 'eres', 'es', 'somos', 'son'], estar: ['estoy', 'estás', 'está', 'estamos', 'están'],
  tener: ['tengo', 'tienes', 'tiene', 'tenemos', 'tienen'], ir: ['voy', 'vas', 'va', 'vamos', 'van'],
  hacer: ['hago', 'haces', 'hace', 'hacemos', 'hacen'], decir: ['digo', 'dices', 'dice', 'decimos', 'dicen'],
  dar: ['doy', 'das', 'da', 'damos', 'dan'], saber: ['sé', 'sabes', 'sabe', 'sabemos', 'saben'],
  venir: ['vengo', 'vienes', 'viene', 'venimos', 'vienen'], poner: ['pongo', 'pones', 'pone', 'ponemos', 'ponen'],
  salir: ['salgo', 'sales', 'sale', 'salimos', 'salen'], ver: ['veo', 'ves', 've', 'vemos', 'ven'],
  conocer: ['conozco', 'conoces', 'conoce', 'conocemos', 'conocen'], enviar: ['envío', 'envías', 'envía', 'enviamos', 'envían'],
  haber: ['he', 'has', 'ha', 'hemos', 'han'],
};
const PRET_IRR = {
  ser: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'], ir: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'],
  estar: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvieron'], tener: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvieron'],
  hacer: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicieron'], poder: ['pude', 'pudiste', 'pudo', 'pudimos', 'pudieron'],
  querer: ['quise', 'quisiste', 'quiso', 'quisimos', 'quisieron'], decir: ['dije', 'dijiste', 'dijo', 'dijimos', 'dijeron'],
  dar: ['di', 'diste', 'dio', 'dimos', 'dieron'], saber: ['supe', 'supiste', 'supo', 'supimos', 'supieron'],
  venir: ['vine', 'viniste', 'vino', 'vinimos', 'vinieron'], poner: ['puse', 'pusiste', 'puso', 'pusimos', 'pusieron'],
  ver: ['vi', 'viste', 'vio', 'vimos', 'vieron'], leer: ['leí', 'leíste', 'leyó', 'leímos', 'leyeron'],
};
const IMPF_IRR = {
  ser: ['era', 'eras', 'era', 'éramos', 'eran'], ir: ['iba', 'ibas', 'iba', 'íbamos', 'iban'],
  ver: ['veía', 'veías', 'veía', 'veíamos', 'veían'],
};
const SUBJ_IRR = {
  ser: ['sea', 'seas', 'sea', 'seamos', 'sean'], estar: ['esté', 'estés', 'esté', 'estemos', 'estén'],
  ir: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayan'], dar: ['dé', 'des', 'dé', 'demos', 'den'],
  saber: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepan'], enviar: ['envíe', 'envíes', 'envíe', 'enviemos', 'envíen'],
};
const FUT_STEM = { tener: 'tendr', poder: 'podr', querer: 'querr', decir: 'dir', hacer: 'har', saber: 'sabr', venir: 'vendr', poner: 'pondr', salir: 'saldr' };
const PART = { hacer: 'hecho', decir: 'dicho', poner: 'puesto', ver: 'visto', volver: 'vuelto', escribir: 'escrito', abrir: 'abierto', leer: 'leído' };
const GER = { ir: 'yendo', leer: 'leyendo', pedir: 'pidiendo', decir: 'diciendo', dormir: 'durmiendo', venir: 'viniendo', poder: 'pudiendo' };

const cls = v => v.slice(-2);
const stem = v => v.slice(0, -2);

function changeStem(st, kind) {
  // change the last e / o of the stem
  const i = kind === 'ue' ? st.lastIndexOf('o') : st.lastIndexOf('e');
  if (i < 0) return st;
  const rep = kind === 'ie' ? 'ie' : kind === 'ue' ? 'ue' : 'i';
  return st.slice(0, i) + rep + st.slice(i + 1);
}
function weakStem(st, kind) { // -ir stem changers in preterite 3rd persons, gerund, subj nosotros: e→i, o→u
  const i = kind === 'ue' ? st.lastIndexOf('o') : st.lastIndexOf('e');
  return st.slice(0, i) + (kind === 'ue' ? 'u' : 'i') + st.slice(i + 1);
}

function present(v) {
  if (PRES_IRR[v]) return PRES_IRR[v];
  const c = cls(v), st = stem(v), k = STEM[v];
  const end = c === 'ar' ? ['o', 'as', 'a', 'amos', 'an'] : c === 'er' ? ['o', 'es', 'e', 'emos', 'en'] : ['o', 'es', 'e', 'imos', 'en'];
  return end.map((e, p) => (k && p !== 3 ? changeStem(st, k) : st) + e);
}

function ortho(st, c, nextVowel) { // spelling changes before e
  if (c !== 'ar' || nextVowel !== 'e') return st;
  if (st.endsWith('c')) return st.slice(0, -1) + 'qu';
  if (st.endsWith('g')) return st + 'u';
  if (st.endsWith('z')) return st.slice(0, -1) + 'c';
  return st;
}

function preterite(v) {
  if (PRET_IRR[v]) return PRET_IRR[v];
  const c = cls(v), st = stem(v), k = STEM[v];
  if (c === 'ar') return [ortho(st, c, 'e') + 'é', st + 'aste', st + 'ó', st + 'amos', st + 'aron'];
  const ws = c === 'ir' && k ? weakStem(st, k) : st;
  return [st + 'í', st + 'iste', ws + 'ió', st + 'imos', ws + 'ieron'];
}

function imperfect(v) {
  if (IMPF_IRR[v]) return IMPF_IRR[v];
  const st = stem(v);
  return cls(v) === 'ar' ? ['aba', 'abas', 'aba', 'ábamos', 'aban'].map(e => st + e) : ['ía', 'ías', 'ía', 'íamos', 'ían'].map(e => st + e);
}

function future(v) { const s = FUT_STEM[v] || v; return ['é', 'ás', 'á', 'emos', 'án'].map(e => s + e); }
function conditional(v) { const s = FUT_STEM[v] || v; return ['ía', 'ías', 'ía', 'íamos', 'ían'].map(e => s + e); }

function participle(v) { if (PART[v]) return PART[v]; return stem(v) + (cls(v) === 'ar' ? 'ado' : 'ido'); }
function gerund(v) {
  if (GER[v]) return GER[v];
  const c = cls(v), st = stem(v), k = STEM[v];
  if (c === 'ar') return st + 'ando';
  return (c === 'ir' && k ? weakStem(st, k) : st) + 'iendo';
}

function subjunctive(v) {
  if (SUBJ_IRR[v]) return SUBJ_IRR[v];
  const c = cls(v), k = STEM[v];
  const yo = present(v)[0];
  let st = yo.slice(0, -1); // hablo → habl, tengo → teng, pido → pid, duermo → duerm
  const ends = c === 'ar' ? ['e', 'es', 'e', 'emos', 'en'] : ['a', 'as', 'a', 'amos', 'an'];
  const plain = stem(v);
  return ends.map((e, p) => {
    let s = st;
    if (p === 3) {
      // nosotros: no -ie/-ue change; -ir stem changers take e→i / o→u
      if (k && !PRES_IRR[v]) s = c === 'ir' ? weakStem(plain, k) : plain;
    }
    return ortho(s, c, e[0]) + e;
  });
}

function accentLastVowel(s) {
  const map = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
  for (let i = s.length - 1; i >= 0; i--) if (map[s[i]]) return s.slice(0, i) + map[s[i]] + s.slice(i + 1);
  return s;
}
function impSubjunctive(v) {
  const st = preterite(v)[4].slice(0, -3); // hablaron → habla
  return ['ra', 'ras', 'ra', 'ramos', 'ran'].map((e, p) => (p === 3 ? accentLastVowel(st) : st) + e);
}

const HABER = PRES_IRR.haber, ESTAR = PRES_IRR.estar, IR = PRES_IRR.ir;

// Forms: id, name, unit, tip (ending/rule), fn(v) → 5 forms or a single form
const FORMS = [
  { id: 'pres', name: 'Present', unit: 1, tip: '-ar: o, as, a, amos, an · -er: o, es, e, emos, en · -ir: o, es, e, imos, en. Irregular yo forms (tengo, hago, voy) and stem changes (quiero, puedo, pido) arrive in Unit 2.', f: present },
  { id: 'iraa', name: 'Near future (ir a + infinitive)', unit: 3, tip: 'voy / vas / va / vamos / van + a + infinitive: voy a llamar.', f: v => IR.map(x => x + ' a ' + v) },
  { id: 'pret', name: 'Preterite (finished past)', unit: 4, tip: '-ar: é, aste, ó, amos, aron · -er/-ir: í, iste, ió, imos, ieron. Irregulars like tuve, hice, fui have no accents.', f: preterite },
  { id: 'impf', name: 'Imperfect (used to / was -ing)', unit: 6, tip: '-ar: aba, abas, aba, ábamos, aban · -er/-ir: ía, ías, ía, íamos, ían. Only 3 irregulars: ser (era), ir (iba), ver (veía).', f: imperfect },
  { id: 'perf', name: 'Present perfect', unit: 7, tip: 'he / has / ha / hemos / han + participle (-ado, -ido). Irregular: hecho, dicho, puesto, visto, vuelto, escrito, abierto.', f: v => HABER.map(x => x + ' ' + participle(v)) },
  { id: 'prog', name: 'Present progressive', unit: 7, tip: 'estoy / estás / está / estamos / están + gerund (-ando, -iendo). leer → leyendo, pedir → pidiendo, dormir → durmiendo.', f: v => ESTAR.map(x => x + ' ' + gerund(v)) },
  { id: 'fut', name: 'Future', unit: 8, tip: 'Infinitive + é, ás, á, emos, án. Irregular stems: tendr-, podr-, querr-, dir-, har-, sabr-, vendr-, pondr-, saldr-.', f: future },
  { id: 'cond', name: 'Conditional (would)', unit: 8, tip: 'Infinitive + ía, ías, ía, íamos, ían. Same irregular stems as the future: podría, tendría, haría.', f: conditional },
  { id: 'cmd', name: 'Formal command (usted)', unit: 9, tip: 'Take the yo form, drop -o, add the "opposite" vowel: -ar → e (espere), -er/-ir → a (escriba). Irregular: vaya, sea, esté, dé, sepa.', f: v => [subjunctive(v)[2]], single: true },
  { id: 'subj', name: 'Present subjunctive', unit: 10, tip: 'yo form minus -o + opposite endings: -ar → e, es, e, emos, en · -er/-ir → a, as, a, amos, an. Spelling: pague, busque, empiece.', f: subjunctive },
  { id: 'isubj', name: 'Imperfect subjunctive', unit: 12, tip: 'Preterite ellos form minus -ron + ra, ras, ra, ramos, ran: tuvieron → tuviera. Nosotros takes an accent: tuviéramos.', f: impSubjunctive },
];

const BAD = { // forms that make no sense for a verb
  cmd: ['poder', 'saber', 'querer'],
};

const out = { persons: PNAME, forms: FORMS.map(({ id, name, unit, tip, single }) => ({ id, name, unit, tip, single: !!single })), verbs: [] };
for (const [inf, mean, unit] of VERBS) {
  const forms = {};
  for (const F of FORMS) {
    if ((BAD[F.id] || []).includes(inf)) continue;
    const r = F.f(inf);
    if (F.single) forms[F.id] = [r[0]];
    else forms[F.id] = r;
  }
  const k = STEM[inf];
  const irr = PRES_IRR[inf] || PRET_IRR[inf] || FUT_STEM[inf] || PART[inf];
  const klass = (cls(inf) === 'ar' ? '-ar' : cls(inf) === 'er' ? '-er' : '-ir') + (irr ? ', irregular' : k ? `, stem change (${k === 'ie' ? 'e→ie' : k === 'ue' ? 'o→ue' : 'e→i'})` : ', regular');
  out.verbs.push({ v: inf, m: mean, unit, c: klass, f: forms });
}

writeFileSync(new URL('./verbs.json', import.meta.url), JSON.stringify(out));

// spot-check print
const show = (v, f) => { const x = out.verbs.find(z => z.v === v).f[f]; console.log(v.padEnd(10), f.padEnd(6), x ? x.join(', ') : '—'); };
for (const [v, f] of [['tener', 'pres'], ['pedir', 'pres'], ['dormir', 'pret'], ['pedir', 'pret'], ['pagar', 'pret'], ['buscar', 'pret'], ['empezar', 'pret'], ['empezar', 'pres'], ['leer', 'pret'], ['leer', 'prog'], ['dormir', 'subj'], ['pedir', 'subj'], ['pensar', 'subj'], ['volver', 'subj'], ['tener', 'subj'], ['conocer', 'subj'], ['pagar', 'subj'], ['empezar', 'subj'], ['verificar', 'cmd'], ['ir', 'cmd'], ['tener', 'isubj'], ['ser', 'isubj'], ['hablar', 'isubj'], ['dormir', 'isubj'], ['leer', 'isubj'], ['decir', 'fut'], ['salir', 'cond'], ['volver', 'perf'], ['decir', 'prog'], ['enviar', 'pres'], ['enviar', 'subj'], ['ir', 'impf'], ['ver', 'impf'], ['dar', 'pret'], ['venir', 'prog'], ['estar', 'iraa'], ['abrir', 'perf'], ['querer', 'cmd'], ['hacer', 'cmd'], ['decir', 'subj']]) show(v, f);
console.log('verbs', out.verbs.length, 'forms', out.forms.length, 'bytes', JSON.stringify(out).length);
