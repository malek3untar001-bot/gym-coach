// app.js — واجهة التطبيق. مفيش أي اعتماد على سيرفر أو مكتبة خارجية.
// المحتوى كله في content.js، والرسومات في figures.js، والبيانات على الجهاز.
import { EXERCISES, BY_ID, GROUPS, PROGRAMS, RULES, DISCLAIMER } from './content.js';
import { figure } from './figures.js';

const REST_BIG = new Set(['squat', 'bench', 'rdl', 'row', 'pulldown', 'ohp', 'legpress', 'incline', 'dbbench', 'lunge', 'dbrow', 'cablerow']);
const REST_BIG_SEC = 120;
const REST_SMALL_SEC = 75;
const KEY_LIMIT = 58;

const h = (tag, props = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
};

const num = (s) => String(s);
const bdi = (text) => h('bdi', { dir: 'ltr', text });
const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* مش مدعوم */ } };

const fmtDate = (iso) => {
  const d = new Date(iso);
  const days = ['الأحد', 'الاتنين', 'التلاتا', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
};
const shortDate = (iso) => {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}`;
};

const isTime = (reps) => String(reps).includes('ث');
const repRange = (reps) => {
  const m = String(reps).match(/(\d+)\s*-\s*(\d+)/);
  if (m) return [Number(m[1]), Number(m[2])];
  const one = String(reps).match(/(\d+)/);
  return one ? [Number(one[1]), Number(one[1])] : [8, 12];
};
const setText = (sets) => sets.map((x) => (x[0] ? `${x[0]}×${x[1]}` : `${x[1]}ث`)).join(' · ');

// ---------- التخزين ----------
function emptyDb() { return { v: 1, sessions: [], cur: null }; }
function parseDb(raw) {
  try {
    const d = raw ? JSON.parse(raw) : null;
    if (!d || !Array.isArray(d.sessions)) return emptyDb();
    return { v: 1, sessions: d.sessions, cur: d.cur || null };
  } catch (e) { return emptyDb(); }
}
function lastFor(db, exId) {
  for (let i = db.sessions.length - 1; i >= 0; i--) {
    const entry = db.sessions[i].ex.find((x) => x.i === exId);
    if (entry && entry.s.length) return { date: db.sessions[i].d, sets: entry.s };
  }
  return null;
}

export function mountApp(root, opts) {
  const db = parseDb(opts.get ? opts.get() : null);
  let screen = { name: db.cur ? 'train' : 'home' };
  let rest = null;       // { until, total, over }
  let restTimer = null;

  function persist() {
    if (db.sessions.length > KEY_LIMIT) db.sessions = db.sessions.slice(-KEY_LIMIT);
    if (opts.set) { try { opts.set(JSON.stringify(db)); } catch (e) { /* التخزين مش متاح */ } }
  }

  function go(next) {
    screen = next;
    if (next.name !== 'train') { rest = null; clearInterval(restTimer); }
    render();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
  }

  // ---------- الرئيسية ----------
  function homeScreen() {
    const last = db.sessions[db.sessions.length - 1];
    return h('div', { class: 'g-screen' },
      h('p', { class: 'g-kicker', text: fmtDate(new Date().toISOString()) }),
      h('h1', { class: 'g-title' }, 'هتمرن إيه', h('br'), 'النهاردة؟'),
      h('p', { class: 'g-sub' }, last
        ? `آخر تمرين: ${last.n} · ${shortDate(last.d)}`
        : 'أول تمرين ليك. اختار برنامج وابدأ.'),
      db.cur ? h('button', { class: 'g-btn g-btn--solid', type: 'button', onclick: () => go({ name: 'train' }) }, 'كمّل التمرين اللي بدأته') : null,
      h('div', { class: 'g-list g-rise' }, PROGRAMS.map((p) => {
        const sets = p.days.reduce((a, d) => a + d.items.reduce((b, it) => b + it[1], 0), 0);
        return h('button', { class: 'g-card', type: 'button', onclick: () => { buzz(8); go({ name: 'program', id: p.id }); } },
          h('span', { class: 'g-card__t' },
            h('span', { class: 'g-card__n', text: p.n }),
            h('span', { class: 'g-card__d', text: p.d }),
            h('span', { class: 'g-card__m', text: `${num(p.days.length)} ${p.days.length === 2 ? 'تمرينين' : 'تمارين'} · ${num(sets)} مجموعة` })),
          h('span', { class: 'g-card__a' }, '←'));
      })),
      h('div', { class: 'g-row2' },
        h('button', { class: 'g-btn g-btn--ghost', type: 'button', onclick: () => { buzz(8); go({ name: 'build' }); } }, 'اعمل تمرينك'),
        h('button', { class: 'g-btn g-btn--ghost', type: 'button', onclick: () => { buzz(8); go({ name: 'history' }); } }, 'سجلك')),
      h('button', { class: 'g-link', type: 'button', onclick: () => go({ name: 'rules' }) }, 'إزاي تتمرن صح'),
      h('p', { class: 'g-note', text: DISCLAIMER }));
  }

  function programScreen(id) {
    const p = PROGRAMS.find((x) => x.id === id);
    if (!p) return homeScreen();
    return h('div', { class: 'g-screen' },
      backBar('البرامج', () => go({ name: 'home' })),
      h('h1', { class: 'g-title', text: p.n }),
      h('p', { class: 'g-sub', text: p.d }),
      h('div', { class: 'g-list g-rise' }, p.days.map((day) => {
        const done = db.sessions.filter((s) => s.t === day.id).slice(-1)[0];
        const sets = day.items.reduce((a, it) => a + it[1], 0);
        return h('button', { class: 'g-card', type: 'button', onclick: () => { buzz(8); go({ name: 'session', id: p.id, day: day.id }); } },
          h('span', { class: 'g-card__t' },
            h('span', { class: 'g-card__n', text: day.n }),
            h('span', { class: 'g-card__d', text: `${num(day.items.length)} تمارين · ${num(sets)} مجموعة` }),
            h('span', { class: 'g-card__m', text: done ? `آخر مرة ${shortDate(done.d)}` : 'لسه ما اتعملش' })),
          h('span', { class: 'g-card__a' }, '←'));
      })),
      h('p', { class: 'g-note', text: (p.id === 'fb3' || p.id === 'fb2')
        ? 'بدّل بين التمرينين: أ، ب، أ في الأسبوع الأول.'
        : 'سيب يوم راحة أو يوم مختلف بين كل تمرين واللي بعده.' }));
  }

  function sessionScreen(progId, dayId) {
    const p = PROGRAMS.find((x) => x.id === progId);
    const day = p && p.days.find((d) => d.id === dayId);
    if (!day) return homeScreen();
    return h('div', { class: 'g-screen' },
      backBar(p.n, () => go({ name: 'program', id: progId })),
      h('h1', { class: 'g-title', text: day.n }),
      h('p', { class: 'g-sub' }, [`${num(day.items.length)} تمارين · ${num(day.items.reduce((a, it) => a + it[1], 0))} مجموعة · راحة `, bdi('2-3'), ' دقايق للتمارين الكبيرة']),
      h('div', { class: 'g-list g-rise' }, day.items.map((it, idx) => exerciseRow(it[0], it[1], it[2], idx + 1))),
      h('button', { class: 'g-btn g-btn--solid g-start', type: 'button', onclick: () => { buzz(12); startSession(day); } }, 'ابدأ التمرين'),
      h('p', { class: 'g-note', text: 'أول مرة: اختار وزن تقدر تعمل بيه أقل رقم في المدى، وسيب 1 لـ 3 تكرارات في الاحتياطي.' }));
  }

  function exerciseRow(exId, sets, reps, index) {
    const ex = BY_ID[exId];
    const last = lastFor(db, exId);
    return h('div', { class: 'g-ex' },
      h('div', { class: 'g-ex__fig', html: figure(ex.p) }),
      h('div', { class: 'g-ex__body' },
        h('div', { class: 'g-ex__head' },
          h('span', { class: 'g-ex__num', text: num(index) }),
          h('span', { class: 'g-ex__n', text: ex.n }),
          h('span', { class: 'g-ex__t' }, bdi(`${num(sets)} × ${num(reps)}`))),
        h('p', { class: 'g-ex__last' }, last ? ['آخر مرة: ', bdi(num(setText(last.sets)))] : 'أول مرة ليك في التمرين ده')),
      h('details', { class: 'g-how' },
        h('summary', {}, 'إزاي تتعمل صح'),
        h('dl', {},
          h('dt', { text: 'الوضع' }), h('dd', { text: ex.cue.pos }),
          h('dt', { text: 'الحركة' }), h('dd', { text: ex.cue.mov }),
          h('dt', { text: 'الغلط الشائع' }), h('dd', { text: ex.cue.err }),
          h('dt', { text: 'هتحس بإيه' }), h('dd', { text: ex.cue.feel }))));
  }

  function startSession(day) {
    db.cur = {
      id: 's' + Date.now(), t: day.id, n: day.n, d: new Date().toISOString(),
      ex: day.items.map((it) => ({ i: it[0], sets: it[1], reps: it[2], s: [] })),
      pos: { e: 0, s: 0 },
    };
    persist();
    go({ name: 'train' });
  }

  function buildScreen() {
    const chosen = screen.chosen || (screen.chosen = []);
    return h('div', { class: 'g-screen' },
      backBar('رجوع', () => go({ name: 'home' })),
      h('h1', { class: 'g-title', text: 'اعمل تمرينك' }),
      h('p', { class: 'g-sub', text: 'اختار 4 لـ 6 تمارين. ابدأ بالتمارين الكبيرة.' }),
      h('div', { class: 'g-list g-rise' }, GROUPS.map((g) => h('div', { class: 'g-grp' },
        h('p', { class: 'g-grp__t', text: g }),
        h('div', { class: 'g-chips' }, EXERCISES.filter((x) => x.g === g).map((x) => {
          const on = chosen.includes(x.id);
          return h('button', {
            class: 'g-chip' + (on ? ' is-on' : ''), type: 'button', onclick: () => {
              buzz(6);
              const i = chosen.indexOf(x.id);
              if (i >= 0) chosen.splice(i, 1); else chosen.push(x.id);
              render();
            }
          }, x.n);
        }))))),
      h('button', {
        class: 'g-btn g-btn--solid g-start', type: 'button', disabled: chosen.length < 1,
        onclick: () => {
          buzz(12);
          startSession({ id: 'custom', n: 'تمرين خاص', items: chosen.map((id) => [id, 3, '8-12']) });
        }
      }, `ابدأ (${num(chosen.length)})`));
  }

  function backBar(label, onclick) {
    return h('div', { class: 'g-back' },
      h('button', { class: 'g-back__b', type: 'button', 'aria-label': 'رجوع', onclick }, '→'),
      h('span', { class: 'g-back__l', text: label }));
  }

  // ---------- شاشة التمرين ----------
  function trainScreen() {
    const cur = db.cur;
    if (!cur) return homeScreen();
    const total = cur.ex.reduce((a, e) => a + e.sets, 0);
    const done = cur.ex.reduce((a, e) => a + e.s.length, 0);
    const idx = Math.min(cur.pos.e, cur.ex.length - 1);
    const entry = cur.ex[idx];
    const ex = BY_ID[entry.i];
    const last = lastFor(db, entry.i);
    const timed = isTime(entry.reps);
    const [, topReps] = repRange(entry.reps);
    const suggested = entry.s.length
      ? entry.s[entry.s.length - 1][0]
      : (last ? last.sets[last.sets.length - 1][0] : (timed ? 0 : 20));
    const weight = screen.weight !== undefined ? screen.weight : suggested;
    const reps = screen.reps !== undefined ? screen.reps : (entry.s.length ? entry.s[entry.s.length - 1][1] : topReps);
    const setNo = Math.min(entry.s.length + 1, entry.sets);

    // شرائح تقدم لكل مجموعة في التمرين كله
    let counter = 0;
    const segs = [];
    cur.ex.forEach((e, ei) => {
      for (let s = 0; s < e.sets; s++) {
        const isDone = counter < done;
        const isNow = counter === done;
        segs.push(h('span', { class: 'g-seg' + (isDone ? ' is-done' : isNow ? ' is-now' : '') }, h('i')));
        counter += 1;
      }
    });

    const stepBlock = (value, unit, onMinus, onPlus, label, bump) => h('div', { class: 'g-step' },
      h('button', { class: 'g-step__b', type: 'button', 'aria-label': 'أقل', onclick: () => { buzz(6); onMinus(); } }, '−'),
      h('label', { class: 'g-step__mid' + (bump ? ' is-bump' : '') },
        h('input', {
          class: 'g-step__in', type: 'number', inputmode: 'decimal', step: '1', min: '0',
          value: String(value), 'aria-label': label,
          oninput: (e) => { if (unit === 'كجم') screen.weight = e.target.value; else screen.reps = e.target.value; },
        }),
        h('span', { class: 'g-step__u', text: unit })),
      h('button', { class: 'g-step__b', type: 'button', 'aria-label': 'أكثر', onclick: () => { buzz(6); onPlus(); } }, '+'));

    return h('div', { class: 'g-screen g-train' },
      h('div', { class: 'g-top' },
        h('button', {
          class: 'g-top__x', type: 'button', 'aria-label': 'إلغاء التمرين', onclick: () => {
            if (!screen.confirmCancel) { screen.confirmCancel = true; render(); return; }
            db.cur = null; screen.confirmCancel = false; rest = null; clearInterval(restTimer); persist(); go({ name: 'home' });
          }
        }, screen.confirmCancel ? '!' : '✕'),
        h('div', { class: 'g-segs' }, segs),
        h('span', { class: 'g-count' }, bdi(`${done}/${total}`))),
      h('p', { class: 'g-kicker', text: cur.n }),
      h('div', { class: 'g-ex__fig--big' + (screen.popSet ? ' is-bump' : ''), html: figure(ex.p) }),
      h('h1', { class: 'g-title g-title--sm', text: ex.n }),
      h('p', { class: 'g-ex__last' }, last ? ['آخر مرة: ', bdi(num(setText(last.sets)))] : 'أول مرة ليك في التمرين ده'),
      h('div', { class: 'g-setbar' },
        h('span', { class: 'g-setbar__big' }, bdi(String(setNo))),
        h('span', { class: 'g-setbar__l', text: `من ${entry.sets} مجموعات` }),
        h('span', { class: 'g-setbar__l', text: '·' }),
        h('span', { class: 'g-setbar__l' }, ['مستهدف ', bdi(num(entry.reps))])),
      h('div', { class: 'g-dots' }, Array.from({ length: entry.sets }, (_, i) =>
        h('span', { class: 'g-dot' + (i < entry.s.length ? ' is-done' : i === entry.s.length ? ' is-now' : '') }))),
      h('div', { class: 'g-steppers' },
        timed ? null : stepBlock(weight, 'كجم',
          () => { screen.weight = Math.max(0, Number(weight) - 2.5); render(); },
          () => { screen.weight = Number(weight) + 2.5; render(); },
          'الوزن بالكيلوجرام', screen.bumpW),
        stepBlock(reps, timed ? 'ثانية' : 'تكرار',
          () => { screen.reps = Math.max(1, Number(reps) - 1); render(); },
          () => { screen.reps = Number(reps) + 1; render(); },
          timed ? 'الثواني' : 'عدد التكرارات', screen.bumpR)),
      h('button', {
        class: 'g-btn g-btn--solid g-tick', type: 'button',
        onclick: () => completeSet(entry, Number(screen.weight !== undefined ? screen.weight : suggested), Number(screen.reps !== undefined ? screen.reps : reps)),
      }, 'خلصت المجموعة'),
      restPanel(),
      entry.s.length ? h('div', { class: 'g-pills' }, entry.s.map((s, i) =>
        h('span', { class: 'g-pill' }, bdi(`${num(i + 1)} · ${num(setText([s]))}`)))) : null,
      h('details', { class: 'g-how g-how--open' },
        h('summary', {}, 'تذكير سريع'),
        h('dl', {},
          h('dt', { text: 'الوضع' }), h('dd', { text: ex.cue.pos }),
          h('dt', { text: 'الحركة' }), h('dd', { text: ex.cue.mov }),
          h('dt', { text: 'الغلط الشائع' }), h('dd', { text: ex.cue.err }),
          h('dt', { text: 'هتحس بإيه' }), h('dd', { text: ex.cue.feel }))),
      h('div', { class: 'g-trainfoot' },
        h('button', {
          class: 'g-btn g-btn--ghost', type: 'button', onclick: () => {
            if (!screen.confirmCancel) { screen.confirmCancel = true; render(); return; }
            db.cur = null; screen.confirmCancel = false; rest = null; clearInterval(restTimer); persist(); go({ name: 'home' });
          }
        }, screen.confirmCancel ? 'متأكد؟ اضغط تاني' : 'إلغاء'),
        h('button', { class: 'g-btn g-btn--ghost', type: 'button', onclick: () => { buzz(18); finishSession(); } }, 'خلّص التمرين')));
  }

  function restPanel() {
    if (!rest) return null;
    const left = Math.max(0, Math.round((rest.until - Date.now()) / 1000));
    const elapsed = Math.max(0, rest.total - left);
    const m = Math.floor(left / 60), s = left % 60;
    return h('div', { class: 'g-rest is-on' + (left <= 0 ? ' is-over' : ''), id: 'rest' },
      h('p', { class: 'g-rest__l', text: left <= 0 ? 'خلصت الراحة' : 'راحة' }),
      h('div', { class: 'g-ring is-running', style: `--dur:${rest.total}s` },
        h('span', { class: 'g-ring__svg', html: '<svg viewBox="0 0 160 160"><circle class="g-ring__bg" cx="80" cy="80" r="72"/><circle class="g-ring__fg" cx="80" cy="80" r="72" style="animation-delay:-' + elapsed + 's"/></svg>' }),
        h('span', { class: 'g-ring__t' }, bdi(`${m}:${String(s).padStart(2, '0')}`))),
      h('div', { class: 'g-rest__row' },
        h('button', { class: 'g-rest__b', type: 'button', onclick: () => { buzz(6); addRest(15); } }, '+15 ثانية'),
        h('button', { class: 'g-rest__b', type: 'button', onclick: () => { buzz(6); skipRest(); } }, 'تخطي')));
  }

  function tickRest() {
    clearInterval(restTimer);
    if (!rest) return;
    restTimer = setInterval(() => {
      const el = root.querySelector('#rest');
      if (!el) return;
      const left = Math.max(0, Math.round((rest.until - Date.now()) / 1000));
      const t = el.querySelector('.g-ring__t');
      if (t) t.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (left <= 0) {
        el.classList.add('is-over');
        const l = el.querySelector('.g-rest__l');
        if (l) l.textContent = 'خلصت الراحة';
        clearInterval(restTimer);
      }
    }, 250);
  }

  function addRest(sec) {
    if (!rest) return;
    rest.until += sec * 1000;
    rest.total += sec;
    render();
  }

  function skipRest() {
    rest = null;
    clearInterval(restTimer);
    render();
  }

  function completeSet(entry, weight, reps) {
    const cur = db.cur;
    const timed = isTime(entry.reps);
    entry.s.push([timed ? 0 : Math.round(weight * 10) / 10, Math.round(reps) || 1]);
    if (entry.s.length >= entry.sets && cur.pos.e < cur.ex.length - 1) { cur.pos.e += 1; cur.pos.s = 0; }
    const restSec = REST_BIG.has(entry.i) ? REST_BIG_SEC : REST_SMALL_SEC;
    rest = { until: Date.now() + restSec * 1000, total: restSec };
    screen.weight = undefined;
    screen.reps = undefined;
    buzz(24);
    persist();
    render();
    tickRest();
    const el = root.querySelector('#rest');
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function finishSession() {
    const cur = db.cur;
    const filled = cur.ex.filter((e) => e.s.length);
    if (filled.length) {
      db.sessions.push({ id: cur.id, t: cur.t, n: cur.n, d: cur.d, ex: filled.map((e) => ({ i: e.i, s: e.s })) });
    }
    db.cur = null;
    rest = null;
    clearInterval(restTimer);
    persist();
    go({ name: 'done' });
  }

  // ---------- بعد التمرين ----------
  function doneScreen() {
    const s = db.sessions[db.sessions.length - 1];
    if (!s) return homeScreen();
    const sets = s.ex.reduce((a, e) => a + e.s.length, 0);
    const vol = s.ex.reduce((a, e) => a + e.s.reduce((b, x) => b + x[0] * x[1], 0), 0);
    return h('div', { class: 'g-screen' },
      h('p', { class: 'g-kicker', text: 'تم' }),
      h('h1', { class: 'g-title', text: 'خلصت تمرين النهاردة' }),
      h('div', { class: 'g-facts g-rise' },
        h('div', {}, h('span', { class: 'g-facts__l', text: 'مجموعات' }), h('span', { class: 'g-facts__v' }, bdi(num(sets)))),
        h('div', {}, h('span', { class: 'g-facts__l', text: 'حجم' }), h('span', { class: 'g-facts__v' }, [bdi(num(Math.round(vol))), h('small', { text: ' كجم' })]))),
      h('div', { class: 'g-list g-rise' }, s.ex.map((e) => h('div', { class: 'g-ex' },
        h('div', { class: 'g-ex__fig', html: figure(BY_ID[e.i].p) }),
        h('div', { class: 'g-ex__body' },
          h('span', { class: 'g-ex__n', text: BY_ID[e.i].n }),
          h('p', { class: 'g-ex__last' }, bdi(num(setText(e.s)))))))),
      h('button', { class: 'g-btn g-btn--solid g-start', type: 'button', onclick: () => go({ name: 'home' }) }, 'تمام'),
      h('p', { class: 'g-note', text: 'المرة الجاية: لو وصلت لآخر رقم في مدى التكرارات، زوّد الوزن 2.5 كجم.' }));
  }

  function historyScreen() {
    const list = db.sessions.slice().reverse();
    return h('div', { class: 'g-screen' },
      backBar('رجوع', () => go({ name: 'home' })),
      h('h1', { class: 'g-title', text: 'سجلك' }),
      list.length ? h('div', { class: 'g-list g-rise' }, list.map((s) => h('details', { class: 'g-hist' },
        h('summary', {},
          h('span', { class: 'g-hist__d', text: shortDate(s.d) }),
          h('span', { class: 'g-hist__n', text: s.n }),
          h('span', { class: 'g-hist__c', text: `${num(s.ex.reduce((a, e) => a + e.s.length, 0))} مجموعة` })),
        h('div', { class: 'g-hist__body' }, s.ex.map((e) => h('p', {},
          h('button', { class: 'g-hist__ex', type: 'button', onclick: () => go({ name: 'ex', id: e.i }) }, BY_ID[e.i].n),
          h('span', { class: 'g-hist__sets' }, bdi(num(setText(e.s)))))))))
      ) : h('p', { class: 'g-sub', text: 'لسه مفيش تمارين متسجلة. أول ما تخلص تمرين هيظهر هنا.' }));
  }

  function exScreen(id) {
    const ex = BY_ID[id];
    if (!ex) return historyScreen();
    const rows = db.sessions.filter((s) => s.ex.some((e) => e.i === id)).slice().reverse().slice(0, 12);
    return h('div', { class: 'g-screen' },
      backBar('سجلك', () => go({ name: 'history' })),
      h('h1', { class: 'g-title g-title--sm', text: ex.n }),
      h('p', { class: 'g-sub', text: `${ex.g} · ${ex.e}` }),
      h('div', { class: 'g-ex__fig--big', html: figure(ex.p) }),
      rows.length ? h('div', { class: 'g-list g-rise' }, rows.map((s) => {
        const e = s.ex.find((x) => x.i === id);
        return h('div', { class: 'g-exrow' },
          h('span', { class: 'g-exrow__d', text: shortDate(s.d) }),
          h('span', { class: 'g-exrow__s' }, bdi(num(setText(e.s)))),
          h('span', { class: 'g-exrow__n', text: s.n }));
      })) : h('p', { class: 'g-sub', text: 'لسه مسجلتش التمرين ده.' }),
      h('details', { class: 'g-how g-how--open' },
        h('summary', {}, 'طريقة التمرين'),
        h('dl', {},
          h('dt', { text: 'الوضع' }), h('dd', { text: ex.cue.pos }),
          h('dt', { text: 'الحركة' }), h('dd', { text: ex.cue.mov }),
          h('dt', { text: 'الغلط الشائع' }), h('dd', { text: ex.cue.err }),
          h('dt', { text: 'هتحس بإيه' }), h('dd', { text: ex.cue.feel }))));
  }

  function rulesScreen() {
    return h('div', { class: 'g-screen' },
      backBar('رجوع', () => go({ name: 'home' })),
      h('h1', { class: 'g-title', text: 'إزاي تتمرن صح' }),
      h('p', { class: 'g-sub', text: 'القواعد دي جاية من أبحاث تدريب المقاومة، ومبنية جواها برامج التطبيق.' }),
      h('div', { class: 'g-list g-rise' }, RULES.map((r) => h('div', { class: 'g-rule' },
        h('p', { class: 'g-rule__t', text: r.t }), h('p', { class: 'g-rule__b', text: r.b })))),
      h('p', { class: 'g-note', text: DISCLAIMER }));
  }

  // ---------- الرسم ----------
  function render() {
    const view = (() => {
      switch (screen.name) {
        case 'program': return programScreen(screen.id);
        case 'session': return sessionScreen(screen.id, screen.day);
        case 'train': return trainScreen();
        case 'build': return buildScreen();
        case 'history': return historyScreen();
        case 'ex': return exScreen(screen.id);
        case 'rules': return rulesScreen();
        case 'done': return doneScreen();
        default: return homeScreen();
      }
    })();
    root.replaceChildren(h('main', { class: 'g-app', dir: 'rtl', lang: 'ar' }, view));
    if (screen.name === 'train' && rest) tickRest();
  }

  render();
  return {
    destroy() {
      clearInterval(restTimer);
    },
  };
                                             }
