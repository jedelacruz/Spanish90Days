// Builds guide/Spanish90-Complete-Guide.html (printed to PDF with headless Chrome).
// Usage: node build/guide.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { UNITS } from './curriculum.mjs';
import { VOCAB, WATCH, TOOLS, PHRASES, SCENARIOS, INTERVIEW } from './extras.mjs';

const root = new URL('../', import.meta.url);
const V = JSON.parse(readFileSync(new URL('./verbs.json', import.meta.url), 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const es = s => `<span lang="es">${esc(s)}</span>`;

// deterministic random
let seed = 90;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const START = new Date(2026, 11, 18);
const dateOf = n => { const d = new Date(START); d.setDate(d.getDate() + n - 1); return d; };
const fmt = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const HOL = { '12-24': 'Noche Buena', '12-25': 'Christmas Day', '12-30': 'Rizal Day', '12-31': "New Year's Eve", '1-1': "New Year's Day" };
const CP = { 27: 4, 55: 8, 90: 13 };
const stageFor = w => w <= 3 ? 0 : w <= 7 ? 1 : w <= 10 ? 2 : 3;
const scenarioFor = w => { const ok = SCENARIOS.filter(s => s[2] <= w); return ok[(w - 1) % ok.length]; };
const FORM = Object.fromEntries(V.forms.map(f => [f.id, f]));
const fname = f => f.name.replace(/\s*\(.*\)/, '');

/* ---------- hand-written content ---------- */
const SPEAK = {
  1: ['Introduce yourself: name, age, where you live, what you do.', 'Spell your full name using the phone code words (B de Bogotá…).', 'Say your phone number in pairs of digits.', 'Greet a customer formally at 9 a.m., 3 p.m. and 8 p.m.'],
  2: ['What do you do on a normal weekday?', 'Ask a partner 6 questions with qué, dónde, cuándo, cómo, por qué, cuánto.', 'What can you do and what do you want to do this year? (puedo / quiero)', 'Ask a customer for their account number and email politely.'],
  3: ['Describe your daily routine with times (me levanto a las…).', 'What are you going to do this weekend? (voy a…)', 'Say today’s date, tomorrow’s date and your birthday.', 'Tell a customer when a technician will arrive.'],
  4: ['What did you do yesterday? Give 6 actions in order.', 'What did you do last weekend?', 'Tell a customer what you did on their account (revisé, encontré, envié).', 'Explain when the customer paid and how much.'],
  5: ['Tell the story of a special day or a trip in the past.', 'Put a customer on hold and come back (¿Me permite un momento?).', 'Transfer a call politely to another department.', 'Answer with pronouns: ¿Recibió el correo? → Sí, lo recibí.'],
  6: ['Describe your childhood: where you lived, what you did every day.', 'Describe a past situation: what was happening when something happened.', 'Talk about what your town was like ten years ago.', 'Ask a customer what was happening when the problem started.'],
  7: ['What have you done this week? (he estudiado…)', 'What are you doing right now? (estoy…)', 'Compare two phones or two internet plans.', 'Explain a bill: charges, por/para, dates.'],
  8: ['Where will you be in five years?', 'What would you do with a free week?', 'Make 5 polite requests with podría / me gustaría.', 'Calm an upset customer with empathy phrases.'],
  9: ['Give step-by-step instructions to restart a modem (usted commands).', 'Explain how to reset a password in 5 steps.', 'Give directions from your house to the nearest store.', 'Tell a customer what NOT to do (no apague…).'],
  10: ['Give advice to a new agent: Es importante que…', 'Say 5 things you want other people to do: Quiero que…', 'Hopes for next month: Ojalá que…', 'Tell a customer what you recommend they do.'],
  11: ['Your opinion on working in a call center: Creo que… / No creo que…', 'Agree and disagree politely with a partner’s opinion.', 'Talk about a problem in your city and possible solutions.', 'Tell a customer you doubt the charge is correct and why.'],
  12: ['Si ganara la lotería… (5 sentences).', 'Report what a customer told you yesterday (Me dijo que…).', 'What had you already done before you started studying Spanish?', 'Write and say a full apology email out loud.'],
  13: ['Give a 2-minute self-introduction for a recruiter.', 'Answer all 11 interview questions without notes.', 'Handle a full customer call from greeting to closing.', 'Tell a story from your past using preterite and imperfect.'],
};
const WRITE = {
  1: 'Introduce yourself in 6 sentences: name, age, where you live, nationality, what you do, why you are learning Spanish. Check every accent and ñ.',
  2: 'Describe a normal weekday (8 sentences). Use at least 5 different verbs, including tengo, hago, voy, quiero and puedo.',
  3: 'Write your routine for tomorrow with times, then your plans for the weekend with voy a + infinitive.',
  4: 'Write a short email to a customer: you checked their account, found a double charge and sent a refund.',
  5: 'Tell a story about a trip or special day (10 sentences). Use lo/la/le at least twice.',
  6: 'Describe your childhood: where you lived, your school, what you did every weekend (imperfect).',
  7: 'Write what you have done this week (he…) and compare two products you use.',
  8: 'Write about your life in five years (future) and three things you would change in your town (conditional).',
  9: 'Write instructions for a customer to restart their modem and check the lights (usted commands).',
  10: 'Write advice for a new call center agent: 6 sentences with es importante que / le recomiendo que / quiero que.',
  11: 'Write your opinion (120 words): Is working in a call center a good first job? Use creo que, no creo que, es posible que.',
  12: 'Write a formal email answering a complaint (120 words). Use one si clause and one reported sentence.',
  13: 'Write your full self-introduction for a recruiter (150 words), then a complaint-and-solution email (100 words).',
};
const READING = {
  27: { title: 'Correo de servicio al cliente', text: 'Estimado cliente: Gracias por su mensaje. Ayer revisamos su cuenta y encontramos un error: usted pagó dos veces la factura de noviembre. Hoy enviamos el reembolso a su tarjeta. El dinero llega en tres a cinco días hábiles. Si tiene preguntas, puede llamar al 800 123 4567 de lunes a viernes, de 8 a 6. Atentamente, Ana López, Servicio al Cliente.',
    qs: [['¿Cuántas veces pagó el cliente la factura?', ['Una vez', 'Dos veces', 'Tres veces'], 1], ['¿Cuándo llega el dinero?', ['Hoy', 'Mañana', 'En tres a cinco días hábiles'], 2], ['¿Qué días puede llamar el cliente?', ['De lunes a viernes', 'Todos los días', 'Solo los sábados'], 0]] },
  55: { title: 'Un paquete con retraso', text: 'Hola, Sr. Ramírez: Le escribo porque su paquete no llegó ayer como estaba programado. El camión tuvo un problema mecánico y todavía está en Monterrey. Ya hemos hablado con la empresa de transporte y nos dijeron que el paquete llegará el jueves por la mañana. Como compensación, le vamos a dar un descuento del 15 % en su próxima compra. Si prefiere cancelar el pedido, podría responder a este correo y le devolveríamos el dinero completo. Disculpe las molestias. Saludos, Carlos Méndez.',
    qs: [['¿Por qué no llegó el paquete?', ['El cliente no estaba en casa', 'El camión tuvo un problema mecánico', 'La dirección estaba mal'], 1], ['¿Cuándo llegará el paquete?', ['El jueves por la mañana', 'Hoy por la tarde', 'La próxima semana'], 0], ['¿Qué le ofrece la empresa?', ['Un regalo', 'Envío gratis', 'Un descuento del 15 %'], 2], ['¿Qué pasa si el cliente cancela?', ['Pierde el dinero', 'Le devuelven el dinero completo', 'Paga una multa'], 1]] },
  90: { title: 'Cambios en su plan', text: 'Estimada Sra. Torres: Le informamos que a partir del 1 de abril el precio de su plan de internet subirá de 499 a 549 pesos al mes. Sabemos que este cambio no es agradable; por eso queremos que usted elija la opción que más le convenga. Si desea mantener el precio actual, es necesario que cambie al plan Básico antes del 31 de marzo. Si no hace ningún cambio, su plan seguirá igual con el nuevo precio. Le recomendamos que revise su consumo en la aplicación antes de decidir. Si tuviera alguna duda, con gusto la atenderíamos en el chat las 24 horas. Atentamente, Equipo de Atención a Clientes.',
    qs: [['¿Cuál será el nuevo precio del plan?', ['499 pesos', '549 pesos', '599 pesos'], 1], ['¿Qué tiene que hacer para mantener el precio actual?', ['Cambiar al plan Básico antes del 31 de marzo', 'Llamar el 1 de abril', 'Cancelar el internet'], 0], ['¿Qué pasa si no hace ningún cambio?', ['Le cortan el servicio', 'Su plan sigue igual con el nuevo precio', 'Le bajan el precio'], 1], ['¿Cómo puede resolver sus dudas?', ['Solo por correo', 'En la tienda', 'En el chat las 24 horas'], 2]] },
};

/* ---------- generated quizzes ---------- */
const PRON = i => [['yo'], ['tú'], ['él', 'ella', 'usted'], ['nosotros'], ['ellos', 'ellas', 'ustedes']][i];
function conjItems(maxUnit, focusUnit, n) {
  let forms = V.forms.filter(f => f.unit <= maxUnit);
  const focus = forms.filter(f => f.unit === focusUnit);
  const verbs = V.verbs.filter(v => v.unit <= maxUnit);
  const out = [], seen = new Set();
  while (out.length < n) {
    const f = focus.length && rnd() < .6 ? pick(focus) : pick(forms), v = pick(verbs);
    const arr = v.f[f.id]; if (!arr) continue;
    if (f.id === 'pret' && maxUnit < 5 && !(/, regular$/.test(v.c) || /^-(ar|er), stem/.test(v.c) || ['ser', 'ir', 'hacer', 'tener', 'estar'].includes(v.v))) continue;
    const p = f.single ? -1 : Math.floor(rnd() * 5), key = v.v + f.id + p; if (seen.has(key)) continue; seen.add(key);
    out.push({ q: `(${v.v}) ${p < 0 ? 'usted' : pick(PRON(p))} ______ <span class="tag">${esc(fname(f))}</span>`, a: p < 0 ? arr[0] : arr[p] });
  }
  return out;
}
function vocabItems(units, n) { return shuffle(VOCAB.filter(x => units.includes(x[2]))).slice(0, n).map(x => ({ q: es(x[0]), a: x[1] })); }
function transItems(units, n) { return shuffle(units.flatMap(u => UNITS[u - 1].lessons.flatMap(l => l.ex)).filter(x => !x[0].startsWith('('))).slice(0, n).map(x => ({ q: esc(x[1]), a: x[0] })); }

/* ---------- html pieces ---------- */
const parts = [], key = [];
const toc = [];
const H1 = (id, t, sub = '') => { toc.push([id, t]); return `<section class="chap" id="${id}"><h1>${esc(t)}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}`; };

// cover
parts.push(`<section class="cover"><div class="flag"></div><h1 class="big">Spanish 90</h1><p class="sub">From A1 to B1 in 90 days<br>for an English–Spanish bilingual call center job</p>
<p class="who">Prepared for Emman · San Pedro, Laguna<br>Day 1: Friday, December 18, 2026 · Day 90: Wednesday, March 17, 2027</p>
<p class="what">The complete course in one file: your level test results, the 90-day schedule, all 65 lesson notes with tables and examples, self-checks, 13 weekly quizzes, 3 checkpoint exams, 40 verb tables, ${VOCAB.length} core words, the call center phrasebook, 8 customer-call role-plays, interview answers, a watch-and-listen list, free speaking options and a full answer key.</p></section>`);

// TOC placeholder
parts.push('@@TOC@@');

// 1. Start here
parts.push(H1('start', '1. Start here') + `
<h2>Your level today (placement test, December 17, 2026)</h2>
<table class="grid"><tr><th>Section</th><th>Score</th><th>What it means</th></tr>
<tr><td>A1 grammar</td><td>6 / 6</td><td>The basics are solid.</td></tr>
<tr><td>A2 grammar</td><td>0 / 7</td><td>Past tenses, object pronouns and comparisons are not learned yet.</td></tr>
<tr><td>B1 grammar</td><td>1 / 7</td><td>Subjunctive and conditional are new.</td></tr>
<tr><td>B2 grammar</td><td>0 / 4</td><td>Not needed for the job.</td></tr>
<tr><td>Call center language</td><td>2 / 4</td><td>Some phrases known; formal usted needs work.</td></tr>
<tr><td>Reading</td><td>0 / 3</td><td>Weakest skill: read every day.</td></tr>
<tr><td>Listening</td><td>3 / 3</td><td>Strongest skill (Tagalog’s Spanish loanwords help).</td></tr></table>
<p><b>Overall: solid A1, A2 not started.</b> Your writing was understandable. Fix these three habits now:</p>
<ul><li>${es('Me nombre es…')} → <b>${es('Mi nombre es…')}</b> (“my” is <i>mi</i>; <i>me</i> means “me / myself”).</li>
<li>${es('anos')} → <b>${es('años')}</b>, ${es('espanol')} → <b>${es('español')}</b>. Without ñ, <i>años</i> becomes a rude word. Learn to type ñ and accents (Windows: install the Spanish keyboard or hold the key on your phone).</li>
<li>${es('Me gusta español para más oportunidades')} → <b>${es('Quiero aprender español para tener más oportunidades')}</b>.</li></ul>

<h2>The goal and the job</h2>
<ul><li>Most Spanish-bilingual call center jobs in the Philippines (Taguig, BGC, Quezon City, Cebu) ask for <b>B1</b>, often proven with a certificate, plus the company’s own grammar or voice test (some use the SHL Spanish–English call center audio test).</li>
<li><b>SIELE</b> is the best certificate for you: you can book it any time at Instituto Cervantes Manila, and you get the result in a few weeks. Plan it around day 90–110. <b>DELE B1</b> has fixed dates only a few times a year.</li>
<li>Be honest about time: A1 to B1 usually takes 350+ hours of study. 90 days × 3 hours = 270 hours. This plan gets you speaking like a B1 agent by day 90; the certificate may come a few weeks later. Your day-55 checkpoint tells you where you stand.</li></ul>

<h2>How the 90 days work</h2>
<ul><li><b>13 weeks = 13 units.</b> Days 1–5 of each week: one lesson per day. Day 6: weekly quiz and a customer call role-play. Day 7: review and (from week 5) interview practice.</li>
<li><b>Checkpoints</b> on day 27 (Units 1–4), day 55 (Units 1–8) and day 90 (all units). Pass mark: 70 %.</li>
<li><b>Holidays</b> (Dec 24, 25, 30, 31, Jan 1): a minimum day of 45 minutes is fine: 15 min flashcards, 20 min listening, 10 min speaking.</li>
<li>Track every day in the 90-day checklist (section 3). Track your hours: aim for 270.</li></ul>

<h2>Your daily routine (about 3 hours)</h2>
<table class="grid"><tr><th>Block</th><th>Minutes</th><th>What to do</th></tr>
<tr><td>1. Lesson</td><td>30</td><td>Read today’s lesson notes aloud. Copy the table by hand. Do the self-check without looking, then check the answer key.</td></tr>
<tr><td>2. Words and verbs</td><td>25</td><td>Review flashcards (see below) and drill one verb table from section 6 out loud, covering the answers.</td></tr>
<tr><td>3. Listen / watch</td><td>60</td><td>Something from your stage in section 9. Spanish subtitles only. If you understand less than about 70 %, go down a stage.</td></tr>
<tr><td>4. Speak</td><td>30</td><td>Shadow the lesson’s phone line 10 times (listen, then say it at the same speed). Answer the unit’s speaking prompts out loud and record yourself on your phone. Two or three times a week, 15 minutes with a free language partner (section 10).</td></tr>
<tr><td>5. Read</td><td>20</td><td>Reread the lesson examples, the phrasebook, or a graded reader / news in slow Spanish (section 9).</td></tr>
<tr><td>6. Write</td><td>15</td><td>5+ sentences using today’s grammar in a notebook. Once a week, the unit’s writing task.</td></tr></table>

<h2>Flashcards without an app</h2>
<p>Use free <b>Anki</b> (phone or PC) or paper cards in 5 boxes (Leitner system). Every new word starts in box 1. Know it → move it one box up. Miss it → back to box 1.</p>
<table class="grid"><tr><th>Box</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr><tr><td>Review</td><td>every day</td><td>every 2 days</td><td>every 4 days</td><td>every 8 days</td><td>every 16 days</td></tr></table>
<p>Make cards from: the vocabulary list (section 7), every lesson’s examples, and every mistake you make. Write the Spanish on the front and the English plus an example sentence on the back.</p>

<h2>Self-correction without a tutor</h2>
<ul><li>Check every sentence you write against the lesson table: verb ending, gender (el/la, -o/-a), accents.</li>
<li>Keep a <b>mistake notebook</b> with three columns: what I wrote / correct / why. Reread it every day 7.</li>
<li>Paste your writing into SpanishDict, or ask a native partner on HelloTalk to correct it (free).</li>
<li>Record your speaking and compare it with the model answers and phrasebook lines.</li></ul></section>`);

// 2. Units overview
parts.push(H1('units', '2. The 13 units at a glance') + `<table class="grid"><tr><th>Week</th><th>Level</th><th>Unit</th><th>Grammar</th><th>Lessons</th></tr>${UNITS.map(u => `<tr><td>${u.n}</td><td>${esc(u.level)}</td><td><b>${esc(u.title)}</b></td><td>${esc(u.grammar)}</td><td class="small">${u.lessons.map((l, i) => `${i + 1}. ${esc(l.t)}`).join('<br>')}</td></tr>`).join('')}</table></section>`);

// 3. 90-day checklist
let cal = '';
for (let n = 1; n <= 90; n++) {
  const w = Math.ceil(n / 7), dw = (n - 1) % 7 + 1, u = UNITS[w - 1], d = dateOf(n), st = WATCH[stageFor(w)];
  const hol = HOL[(d.getMonth() + 1) + '-' + d.getDate()];
  let focus, tasks;
  if (dw <= 5) { const L = u.lessons[dw - 1]; focus = `Lesson ${w}.${dw}: ${esc(L.t)}`; tasks = `Daily routine · listen: ${esc(st.items[(n * 3) % st.items.length][0])}`; }
  else if (CP[n]) { focus = `<b>Checkpoint ${n === 27 ? 1 : n === 55 ? 2 : 3} (Units 1–${CP[n]})</b>`; tasks = `Checkpoint exam (section 5) · ${n === 90 ? 'final mock interview' : 'role-play: ' + esc(scenarioFor(w)[1])} · long listening · review every mistake`; }
  else if (dw === 6) { focus = `Quiz day: Unit ${w}`; tasks = `Weekly quiz ${w} · role-play: ${esc(scenarioFor(w)[1])} (twice) · cards · long listening 90 min · writing task ${w}`; }
  else { focus = `Review day: Unit ${w}`; tasks = `Redo this week’s self-checks · mistake notebook · ${w >= 5 ? 'mock interview (section 8)' : 'read the phrasebook aloud twice'} · fun listening · plan next week`; }
  cal += `<tr${dw === 1 ? ' class="wk"' : ''}><td class="box"></td><td>${n}</td><td class="nowrap">${fmt(d)}</td><td>${w}</td><td>${focus}${hol ? `<br><span class="hol">${hol}: minimum day OK</span>` : ''}</td><td class="small">${tasks}</td><td class="box"></td></tr>`;
}
parts.push(H1('calendar', '3. The 90-day checklist', 'Tick the first box when you finish the day. Write your minutes in the last box. "Daily routine" means the six blocks from section 1.') + `<table class="grid cal"><thead><tr><th>✓</th><th>Day</th><th>Date</th><th>Wk</th><th>Focus</th><th>Tasks</th><th>Min</th></tr></thead><tbody>${cal}</tbody></table></section>`);

// 4. Units with lessons + weekly quiz
let unitsHtml = H1('lessons', '4. Lessons, unit by unit', 'Each unit: 5 lessons (notes, table, examples, a call center line, a self-check), speaking prompts, a writing task and the weekly quiz. Answers are in section 11.');
const quizKey = [], checkKey = [];
UNITS.forEach(u => {
  unitsHtml += `<div class="unit" id="u${u.n}"><div class="ubar">Unit ${u.n} · Week ${u.n} · ${esc(u.level)}</div><h2 class="ut">${esc(u.title)}</h2><p class="lead">${esc(u.grammar)}</p></div>`;
  const ck = [];
  u.lessons.forEach((L, i) => {
    unitsHtml += `<div class="lesson"><h3>Lesson ${u.n}.${i + 1} · ${esc(L.t)}</h3>${L.p.map(p => `<p>${esc(p)}</p>`).join('')}`;
    if (L.tb) unitsHtml += `<table class="grid tb"><tr>${L.tb[0].map(h => `<th>${esc(h)}</th>`).join('')}</tr>${L.tb.slice(1).map(r => `<tr>${r.map((c, k) => `<td${k ? ' lang="es"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    unitsHtml += `<div class="ex"><b>Examples</b>${L.ex.map(e => `<div class="exr">${es(e[0])}<span class="en">${esc(e[1])}</span></div>`).join('')}</div>`;
    unitsHtml += `<div class="phone"><b>On the phone</b> ${es(L.cc[0])}<span class="en">${esc(L.cc[1])}</span></div>`;
    unitsHtml += `<div class="check"><b>Self-check</b><ol>${L.q.map(q => `<li>${esc(q[0])} <span class="line"></span></li>`).join('')}</ol></div></div>`;
    ck.push([`${u.n}.${i + 1}`, L.q.map(q => q[1].split('|')[0])]);
  });
  checkKey.push([u.n, ck]);
  unitsHtml += `<div class="lesson"><h3>Unit ${u.n} · speaking practice</h3><p class="small">Answer out loud, record yourself, listen back. Then do it again without notes.</p><ol>${SPEAK[u.n].map(s => `<li>${esc(s)}</li>`).join('')}</ol><h3>Unit ${u.n} · writing task</h3><p>${esc(WRITE[u.n])}</p><div class="lines"></div></div>`;
  // weekly quiz
  const A = conjItems(u.n, u.n, 8), B = vocabItems(u.n > 1 ? [u.n, u.n - 1] : [1], 6), C = transItems([u.n], 4);
  unitsHtml += `<div class="quiz"><h3>Weekly quiz ${u.n} <span class="small">(day ${u.n * 7 - 1}${[4, 8, 13].includes(u.n) ? ', as a warm-up before the checkpoint' : ''} · 18 points · pass at 13)</span></h3>
  <p><b>A. Write the verb form.</b></p><ol>${A.map(x => `<li>${x.q}</li>`).join('')}</ol>
  <p><b>B. What does it mean?</b></p><ol start="9">${B.map(x => `<li>${x.q} <span class="line"></span></li>`).join('')}</ol>
  <p><b>C. Say it in Spanish.</b></p><ol start="15">${C.map(x => `<li>${x.q}<div class="wline"></div></li>`).join('')}</ol></div>`;
  quizKey.push([`Weekly quiz ${u.n}`, [...A, ...B, ...C].map(x => x.a)]);
});
parts.push(unitsHtml + '</section>');

// 5. Checkpoints
let cpHtml = H1('checkpoints', '5. Checkpoint exams', 'Do them on day 27, 55 and 90, timed (45 minutes), without notes. Pass mark 70 %. Below 70 %: repeat the weakest unit’s lessons for 2–3 days before moving on.');
const cpKey = [];
Object.entries(CP).forEach(([day, upto], ci) => {
  upto = +upto; const units = UNITS.slice(0, upto).map(u => u.n);
  const A = conjItems(upto, 0, 12), B = vocabItems(units, 6), C = transItems(shuffle(units).slice(0, 4), 5), R = READING[day];
  const total = 12 + 6 + 5 + R.qs.length;
  cpHtml += `<div class="unit"><div class="ubar">Day ${day}</div><h2 class="ut">Checkpoint ${ci + 1} · Units 1–${upto}</h2><p class="lead">${total} points + writing (10 points). Time: 45 minutes.</p></div>
  <div class="quiz"><p><b>A. Write the verb form.</b></p><ol>${A.map(x => `<li>${x.q}</li>`).join('')}</ol>
  <p><b>B. What does it mean?</b></p><ol start="13">${B.map(x => `<li>${x.q} <span class="line"></span></li>`).join('')}</ol>
  <p><b>C. Say it in Spanish.</b></p><ol start="19">${C.map(x => `<li>${x.q}<div class="wline"></div></li>`).join('')}</ol>
  <p><b>D. Reading: ${esc(R.title)}</b></p><div class="reading" lang="es">${esc(R.text)}</div>
  <ol start="24">${R.qs.map(q => `<li lang="es">${esc(q[0])}<br>${q[1].map((o, k) => `<span class="opt">${'abc'[k]}) ${esc(o)}</span>`).join('')}</li>`).join('')}</ol>
  <p><b>E. Writing (10 points).</b> ${esc(WRITE[upto])}</p><div class="lines"></div>
  <p class="small"><b>Grade your writing:</b> 2 points each for task done fully · grammar of the units correct · varied vocabulary · accents and ñ · clear connectors (y, pero, porque, entonces, además). 8–10 ≈ the level of these units; below 6: rewrite it after reviewing.</p></div>`;
  cpKey.push([`Checkpoint ${ci + 1}`, [...A, ...B, ...C].map(x => x.a).concat(R.qs.map(q => `${'abc'[q[2]]}) ${q[1][q[2]]}`))]);
});
parts.push(cpHtml + '</section>');

// 6. Verb tables
const vt = V.verbs.map(v => `<div class="verb"><h4>${es(v.v)} <span class="small">${esc(v.m)} · ${esc(v.c)} · from Unit ${v.unit}</span></h4><table class="grid vt"><tr><th></th>${V.persons.map(p => `<th>${esc(p)}</th>`).join('')}</tr>${V.forms.map(f => { const a = v.f[f.id]; if (!a) return ''; return `<tr><th>${esc(fname(f))} <span class="u">U${f.unit}</span></th>${f.single ? `<td colspan="5" lang="es">usted: ${esc(a[0])}</td>` : a.map(x => `<td lang="es">${esc(x)}</td>`).join('')}</tr>`; }).join('')}</table></div>`).join('');
parts.push(H1('verbs', '6. Verb tables (40 verbs, 11 forms)', 'U = the unit where the form is taught. Cover the table and say each form out loud.') + `<h2>The forms and their rules</h2><table class="grid">${V.forms.map(f => `<tr><td><b>${esc(f.name)}</b><br><span class="small">Unit ${f.unit}</span></td><td>${esc(f.tip)}</td></tr>`).join('')}</table>${vt}</section>`);

// 7. Vocabulary
parts.push(H1('vocab', `7. Core vocabulary (${VOCAB.length} words)`, 'Sorted by unit. Make a flashcard for every word.') + UNITS.map(u => { const w = VOCAB.filter(x => x[2] === u.n); return w.length ? `<h3>Unit ${u.n} · ${esc(u.title)}</h3><table class="grid voc"><tr><th>Spanish</th><th>English</th><th>Example</th></tr>${w.map(x => `<tr><td><b>${es(x[0])}</b></td><td>${esc(x[1])}</td><td>${es(x[3])}<br><span class="en">${esc(x[4])}</span></td></tr>`).join('')}</table>` : ''; }).join('') + '</section>');

// 8. Call center
let cc = H1('calls', '8. Call center Spanish');
cc += `<h2>Phrasebook</h2>` + PHRASES.map(s => `<h3>${esc(s.s)}</h3><table class="grid">${s.items.map(p => `<tr><td>${es(p[0])}</td><td class="en2">${esc(p[1])}</td></tr>`).join('')}</table>`).join('');
cc += `<h2>The call structure (QA scorecard)</h2><table class="grid"><tr><th>Step</th><th>What the QA listens for</th><th>Score 1–5</th></tr>
<tr><td>1. Greeting</td><td>Company name, your name, offer of help, formal usted.</td><td></td></tr>
<tr><td>2. Verification</td><td>Full name, account number, a security question; confirm by repeating.</td><td></td></tr>
<tr><td>3. Empathy</td><td>Acknowledge the feeling before the problem (Entiendo su molestia…).</td><td></td></tr>
<tr><td>4. Solution</td><td>Clear steps, what you did, what happens next and when.</td><td></td></tr>
<tr><td>5. Closing</td><td>Summary, ¿Hay algo más en que le pueda ayudar?, thanks, goodbye.</td><td></td></tr>
<tr><td>6. Spanish</td><td>Grammar, pronunciation, no English, no tú with customers.</td><td></td></tr></table>`;
cc += `<h2>Role-plays (8 customer calls)</h2><p>Practise with a language partner (they read the customer card) or alone: write the full call as a script, then say both parts out loud and record it. Score yourself with the table above. Do each one at least twice.</p>`;
cc += SCENARIOS.map((s, i) => `<div class="rp"><h3>${i + 1}. ${esc(s[1])} <span class="small">· best from Unit ${s[2]}</span></h3><p><b>Agent (you):</b> ${esc(s[3])}</p><p class="card2"><b>Customer card (for your partner):</b> ${esc(s[4])}</p></div>`).join('');
cc += `<h2>Job interview in Spanish</h2><p>Practise each answer until you can say it in your own words without reading. Record yourself and time it: 45–90 seconds per answer.</p>`;
cc += INTERVIEW.map((q, i) => `<div class="iv"><h3>${i + 1}. ${es(q[0])}</h3><p class="en">${esc(q[1])}</p><p class="model">${es(q[2])}</p><p class="small"><b>Tip:</b> ${esc(q[3])}</p></div>`).join('');
parts.push(cc + '</section>');

// 9. Watch & listen
parts.push(H1('watch', '9. Watch and listen', 'About an hour a day. Spanish subtitles only (never English). Stay at a stage until you understand about 70–80 %.') + WATCH.map(s => `<h3>${esc(s.stage)}</h3><p class="small">${esc(s.note)}</p><table class="grid">${s.items.map(it => `<tr><td><b>${esc(it[0])}</b><br><span class="small">${esc(it[1])} · ${esc(it[4])}</span></td><td>${esc(it[2])}<br><a href="${esc(it[3])}">${esc(it[3])}</a></td></tr>`).join('')}</table>`).join('') + '</section>');

// 10. Free tools & speaking
parts.push(H1('free', '10. Free tools and speaking partners', 'Everything here is free.') + `<table class="grid">${TOOLS.map(t => `<tr><td><b>${esc(t[0])}</b></td><td>${esc(t[1])}<br><a href="${esc(t[2])}">${esc(t[2])}</a></td></tr>`).join('')}
<tr><td><b>Anki</b></td><td>Free flashcard app with spaced repetition (free on Android and PC).<br><a href="https://apps.ankiweb.net/">https://apps.ankiweb.net/</a></td></tr></table>
<h2>Speaking without paying a tutor</h2><ul>
<li><b>Language exchange:</b> on Tandem, HelloTalk or Conversation Exchange, find Mexicans or other Latin Americans learning English. Talk 15 minutes in English, 15 in Spanish. Ask them to read a customer card from section 8 and play the customer.</li>
<li><b>Shadowing:</b> play one sentence from a video or a phrasebook line, pause, repeat it with the same rhythm. 10 minutes a day improves your accent and your speed.</li>
<li><b>Self-talk:</b> describe what you are doing while you do it (Ahora estoy cocinando…). Narrate your day in the past at night.</li>
<li><b>Record yourself</b> answering the interview questions every day 7 from week 5. Listen back and fix one thing each time.</li>
<li><b>Free AI chat:</b> any free AI chatbot can play the customer or the recruiter. Ask it to correct your Spanish after each message.</li></ul>
<h2>Sources used for the job research</h2><ul>
<li><a href="https://www.themuse.com/jobs/ibm/contact-center-analyst-spanish-50560c">IBM Spanish contact center listing</a></li>
<li><a href="https://apply.workable.com/tasq-work/jobs/view/F86E280309.md">Tasq Spanish bilingual listing (Taguig)</a></li>
<li><a href="https://ph.indeed.com/spanish-jobs-in-Philippines">Spanish jobs in the Philippines (Indeed)</a></li>
<li><a href="https://www.shl.com/c/global/ibm-kenexa-catalog/view/33212-call-center-spanish-english-bilingual-%5Baudio%5D/">SHL call center Spanish–English test</a></li>
<li><a href="https://siele.org/">SIELE</a> · <a href="https://www.aporeldele.com/en/blog/dele-exam-dates-2027">DELE 2027 exam dates</a> · <a href="https://www.dreaming.com/faq">Dreaming Spanish FAQ</a></li></ul></section>`);

// 11. Answer key
let ak = H1('answers', '11. Answer key', 'Accept small differences in word order or a missing subject pronoun (yo, ella…). Accents count: a missing accent is half a point.');
ak += `<h2>Lesson self-checks</h2>` + checkKey.map(([n, ls]) => `<p><b>Unit ${n}:</b> ${ls.map(([id, as]) => `<span class="k">${id}: ${as.map((a, i) => `${i + 1}) ${es(a)}`).join(' · ')}</span>`).join(' ')}</p>`).join('');
ak += `<h2>Weekly quizzes</h2>` + quizKey.map(([t, as]) => `<p><b>${t}:</b> ${as.map((a, i) => `${i + 1}) ${es(a)}`).join(' · ')}</p>`).join('');
ak += `<h2>Checkpoints</h2>` + cpKey.map(([t, as]) => `<p><b>${t}:</b> ${as.map((a, i) => `${i + 1}) ${es(a)}`).join(' · ')}</p>`).join('');
parts.push(ak + '</section>');

const tocHtml = `<section class="toc"><h1>Contents</h1><ol class="tocl">${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t.replace(/^\d+\.\s*/, ''))}</a></li>`).join('')}</ol>
<p class="small" style="margin-top:14px"><b>Units:</b> ${UNITS.map(u => `<a href="#u${u.n}">${u.n}. ${esc(u.title)}</a>`).join(' · ')}</p></section>`;

const css = `
@page{size:A4;margin:16mm 14mm 16mm 14mm;@bottom-center{content:"Spanish 90 · page " counter(page);font:9pt 'Segoe UI',sans-serif;color:#777}}
@page:first{@bottom-center{content:none}}
*{box-sizing:border-box}
body{font:10.5pt/1.45 'Segoe UI','Noto Sans',Arial,sans-serif;color:#222;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3,h4{font-family:Nunito,'Segoe UI',sans-serif;font-weight:900;color:#1b2a35;break-after:avoid}
h1{font-size:22pt;margin:0 0 6px;color:#C2410C}h2{font-size:14pt;margin:18px 0 6px;border-bottom:2px solid #FFD8BF;padding-bottom:3px}h3{font-size:12pt;margin:14px 0 4px}h4{font-size:11pt;margin:0 0 4px}
p{margin:5px 0}ul,ol{margin:5px 0;padding-left:22px}li{margin:2px 0}
a{color:#1971C2;word-break:break-all}
.lead{color:#555;font-size:10.5pt}
.small{font-size:9pt;color:#555;font-weight:normal}
.en{display:block;color:#666;font-size:9.5pt}.en2{color:#555}
.chap{break-before:page}
.cover{height:265mm;display:flex;flex-direction:column;justify-content:center;padding:0 10mm;background:linear-gradient(160deg,#FFF4EA,#fff 60%)}
.cover .flag{width:90px;height:60px;border-radius:8px;background:radial-gradient(circle,#8C5A2B 0 9px,#C9A227 9px 11px,transparent 11.5px),linear-gradient(90deg,#0B8A43 33%,#fff 33% 66%,#D52B1E 66%);border:2px solid #ddd;margin-bottom:24px}
.big{font-size:54pt;color:#FF7A2F;margin:0}.sub{font-size:17pt;font-weight:700;margin:8px 0 26px}.who{font-size:12pt}.what{color:#444;margin-top:24px;font-size:11pt}
.toc{break-before:page}.tocl{font-size:13pt;line-height:2}.tocl a{color:#1b2a35;text-decoration:none;font-weight:700}
table.grid{width:100%;border-collapse:collapse;margin:6px 0;font-size:9.5pt}
.grid th,.grid td{border:1px solid #cfd6db;padding:4px 6px;vertical-align:top;text-align:left}
.grid th{background:#F2F5F7}
.grid tr{break-inside:avoid}
.cal{font-size:8.6pt}.cal td{padding:3px 5px}.cal .wk td{border-top:2px solid #FF7A2F}.box{width:22px}.nowrap{white-space:nowrap}.hol{color:#C2410C;font-weight:700}
.unit{break-before:page;margin-bottom:8px}
.unit:first-of-type{break-before:auto}
.ubar{display:inline-block;background:#FF7A2F;color:#0B1A24;font-weight:900;padding:3px 10px;border-radius:8px;font-size:9.5pt}
.ut{border:none;font-size:20pt;margin:6px 0 2px}
.lesson{border:1px solid #e1e6ea;border-radius:10px;padding:8px 12px;margin:10px 0;break-inside:auto}
.lesson h3{margin-top:2px;color:#C2410C}
.tb{width:auto;min-width:60%}
.ex{margin:6px 0}.exr{margin:3px 0 3px 10px}
.phone{background:#E8F4FD;border-left:4px solid #1971C2;padding:5px 9px;margin:6px 0;border-radius:4px}
.check{background:#F7F7F7;padding:5px 9px;border-radius:4px;margin-top:6px}
.line{display:inline-block;min-width:150px;border-bottom:1px solid #999;height:1em}
.wline{border-bottom:1px solid #999;height:18px;margin:2px 0 4px}
.lines{height:120px;background:repeating-linear-gradient(transparent 0 22px,#bbb 22px 23px);margin:4px 0 8px}
.quiz{border:2px solid #A560F0;border-radius:10px;padding:8px 12px;margin:12px 0;break-inside:auto}
.quiz h3{color:#7E3FCF;margin-top:2px}
.tag{font-size:8.5pt;color:#7E3FCF;border:1px solid #c9a8f2;border-radius:6px;padding:0 4px}
.reading{background:#FFF8E1;border-left:4px solid #FFC800;padding:8px 10px;margin:6px 0}
.opt{display:inline-block;margin-right:14px}
.verb{break-inside:avoid;margin:10px 0 12px}
.vt{font-size:8.6pt}.vt th:first-child{width:23%}.vt .u{color:#999;font-weight:normal;font-size:7.5pt}
.voc{font-size:9pt}
.rp,.iv{break-inside:avoid;border-bottom:1px solid #e1e6ea;padding-bottom:6px}
.card2{background:#FFF4EA;padding:5px 8px;border-radius:4px}
.model{background:#F1FAF3;border-left:4px solid #2F9E44;padding:5px 9px}
.k{display:inline}
`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Spanish 90 · Complete A1–B1 Course</title>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@800;900&display=swap" rel="stylesheet"><style>${css}</style></head><body>${parts.join('\n').replace('@@TOC@@', tocHtml)}</body></html>`;
mkdirSync(new URL('guide/', root), { recursive: true });
writeFileSync(new URL('guide/Spanish90-Complete-Guide.html', root), html);
console.log('guide html', html.length, 'bytes');
