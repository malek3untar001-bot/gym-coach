// figures.js — رسومات متحركة للتمارين. SVG خالص، مفيش صور ولا ملفات من بره.
// كل تمرين بيتحرك بين وضعين (بداية / نهاية) بتبديل ناعم، وده اللي بيوضّح الحركة.

const L = (a, b) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;

// جسم: راس + خط كتفين + عمود فقري + دراعين + رجلين
const body = (j) => [
  `<circle cx="${j.head[0]}" cy="${j.head[1]}" r="6.5"/>`,
  `<path d="${L(j.shL, j.shR)}"/>`,
  `<path d="${L(j.neck, j.hip)}"/>`,
  `<path d="${L(j.shL, j.elL)} ${L(j.elL, j.haL)}"/>`,
  `<path d="${L(j.shR, j.elR)} ${L(j.elR, j.haR)}"/>`,
  `<path d="${L(j.hip, j.knL)} ${L(j.knL, j.anL)}"/>`,
  `<path d="${L(j.hip, j.knR)} ${L(j.knR, j.anR)}"/>`,
].join('');

const bar = (a, b) => `<path class="fig-bar" d="${L(a, b)}"/>`;
const plates = (a, b) => `<circle class="fig-plate" cx="${a[0]}" cy="${a[1]}" r="3.2"/><circle class="fig-plate" cx="${b[0]}" cy="${b[1]}" r="3.2"/>`;
const dumb = (p) => `<rect class="fig-dumb" x="${p[0] - 3.2}" y="${p[1] - 2.6}" width="6.4" height="5.2" rx="1.8"/>`;

const stand = {
  head: [60, 15], neck: [60, 25], shL: [48, 30], shR: [72, 30], hip: [60, 64],
  elL: [45, 47], haL: [45, 61], elR: [75, 47], haR: [75, 61],
  knL: [53, 87], anL: [53, 110], knR: [67, 87], anR: [67, 110],
};

const figures = {
  // قرفصاء: البار على الكتفين بينزل مع الجسم
  squat: `
    <g class="p1">${body({ ...stand, shL: [48, 28], shR: [72, 28], neck: [60, 25], elL: [43, 42], haL: [50, 29], elR: [77, 42], haR: [70, 29] })}
      ${bar([34, 26], [86, 26])}${plates([34, 26], [86, 26])}</g>
    <g class="p2">${body({ head: [64, 44], neck: [64, 54], shL: [54, 57], shR: [74, 57], hip: [54, 84],
        elL: [42, 68], haL: [48, 57], elR: [86, 68], haR: [78, 57],
        knL: [36, 86], anL: [42, 110], knR: [72, 86], anR: [78, 110] })}
      ${bar([32, 54], [88, 54])}${plates([32, 54], [88, 54])}</g>
    <path class="fig-arc" d="M98 34 v26"/>`,
  // رفعة رومانية: الوسط بيرجع لورا والبار بينزل على الرجل
  hinge: `
    <g class="p1">${body(stand)}${bar([36, 62], [84, 62])}${plates([36, 62], [84, 62])}</g>
    <g class="p2">${body({ head: [40, 46], neck: [46, 54], shL: [38, 56], shR: [54, 56], hip: [70, 66],
        elL: [40, 72], haL: [40, 88], elR: [56, 72], haR: [56, 88],
        knL: [66, 88], anL: [66, 110], knR: [72, 88], anR: [72, 110] })}
      ${bar([28, 90], [68, 90])}${plates([28, 90], [68, 90])}</g>
    <path class="fig-arc" d="M92 58 h14"/>`,
  // بنش: جسم نايم والبار بينزل على الصدر
  'push-h': `
    <g class="p1"><path class="fig-bench" d="M22 80 H104"/>${body({ head: [96, 66], neck: [84, 72], shL: [82, 70], shR: [86, 74], hip: [40, 74],
        elL: [82, 56], haL: [82, 42], elR: [86, 56], haR: [86, 42],
        knL: [30, 70], anL: [18, 86], knR: [32, 74], anR: [20, 90] })}
      ${bar([58, 40], [106, 40])}${plates([58, 40], [106, 40])}</g>
    <g class="p2"><path class="fig-bench" d="M22 80 H104"/>${body({ head: [96, 66], neck: [84, 72], shL: [82, 70], shR: [86, 74], hip: [40, 74],
        elL: [66, 66], haL: [68, 56], elR: [70, 66], haR: [72, 56],
        knL: [30, 70], anL: [18, 86], knR: [32, 74], anR: [20, 90] })}
      ${bar([50, 54], [98, 54])}${plates([50, 54], [98, 54])}</g>
    <path class="fig-arc" d="M112 52 v-10"/>`,
  // سحب أرضي: البار بيتسحب من الأرض للوسط
  'pull-h': `
    <g class="p1">${body({ head: [40, 46], neck: [46, 54], shL: [38, 56], shR: [54, 56], hip: [70, 66],
        elL: [40, 72], haL: [40, 88], elR: [56, 72], haR: [56, 88],
        knL: [66, 88], anL: [66, 110], knR: [72, 88], anR: [72, 110] })}
      ${bar([28, 90], [68, 90])}${plates([28, 90], [68, 90])}</g>
    <g class="p2">${body({ head: [40, 46], neck: [46, 54], shL: [38, 56], shR: [54, 56], hip: [70, 66],
        elL: [30, 62], haL: [44, 70], elR: [44, 64], haR: [58, 70],
        knL: [66, 88], anL: [66, 110], knR: [72, 88], anR: [72, 110] })}
      ${bar([36, 72], [72, 72])}${plates([36, 72], [72, 72])}</g>
    <path class="fig-arc" d="M24 86 v-12"/>`,
  // ضغط كتف: الدمبل من الكتف لفوق
  'push-v': `
    <g class="p1">${body({ ...stand, elL: [44, 40], haL: [48, 24], elR: [76, 40], haR: [72, 24] })}${dumb([48, 21])}${dumb([72, 21])}</g>
    <g class="p2">${body({ ...stand, elL: [40, 46], haL: [44, 34], elR: [80, 46], haR: [76, 34] })}${dumb([44, 31])}${dumb([76, 31])}</g>
    <path class="fig-arc" d="M98 34 v-12"/>`,
  // سحب علوي: البار من فوق للصدر
  'pull-v': `
    <g class="p1">${body({ head: [60, 34], neck: [60, 44], shL: [48, 46], shR: [72, 46], hip: [60, 80],
        elL: [52, 30], haL: [46, 18], elR: [68, 30], haR: [74, 18],
        knL: [46, 86], anL: [46, 108], knR: [74, 86], anR: [74, 108] })}
      ${bar([32, 16], [88, 16])}</g>
    <g class="p2">${body({ head: [60, 34], neck: [60, 44], shL: [48, 46], shR: [72, 46], hip: [60, 80],
        elL: [38, 56], haL: [46, 44], elR: [82, 56], haR: [74, 44],
        knL: [46, 86], anL: [46, 108], knR: [74, 86], anR: [74, 108] })}
      ${bar([38, 42], [82, 42])}</g>
    <path class="fig-arc" d="M98 24 v16"/>`,
  // بايسبس
  curl: `
    <g class="p1">${body(stand)}${dumb([45, 63])}${dumb([75, 63])}</g>
    <g class="p2">${body({ ...stand, elL: [45, 47], haL: [52, 34], elR: [75, 47], haR: [68, 34] })}${dumb([52, 31])}${dumb([68, 31])}</g>
    <path class="fig-arc" d="M86 62 a16 16 0 0 1 -8 -20"/>`,
  // ترايسبس
  extension: `
    <g class="p1">${body({ ...stand, elL: [45, 47], haL: [54, 34], elR: [75, 47], haR: [66, 34] })}${dumb([54, 31])}${dumb([66, 31])}</g>
    <g class="p2">${body({ ...stand, elL: [45, 47], haL: [46, 66], elR: [75, 47], haR: [74, 66] })}${dumb([46, 68])}${dumb([74, 68])}</g>
    <path class="fig-arc" d="M88 40 a18 18 0 0 1 -4 24"/>`,
  // رفرفة جانبية
  raise: `
    <g class="p1">${body(stand)}${dumb([45, 63])}${dumb([75, 63])}</g>
    <g class="p2">${body({ ...stand, elL: [34, 42], haL: [18, 44], elR: [86, 42], haR: [102, 44] })}${dumb([16, 44])}${dumb([104, 44])}</g>
    <path class="fig-arc" d="M12 58 h16"/>`,
  // بلانك
  core: `
    <g class="p1"><path class="fig-bench" d="M14 92 H60"/>${body({ head: [92, 62], neck: [80, 68], shL: [78, 66], shR: [82, 70], hip: [40, 76],
        elL: [78, 90], haL: [92, 92], elR: [82, 90], haR: [96, 92],
        knL: [28, 74], anL: [18, 90], knR: [30, 78], anR: [20, 92] })}</g>
    <g class="p2"><path class="fig-bench" d="M14 92 H60"/>${body({ head: [92, 64], neck: [80, 70], shL: [78, 68], shR: [82, 72], hip: [40, 78],
        elL: [78, 92], haL: [92, 94], elR: [82, 92], haR: [96, 94],
        knL: [28, 76], anL: [18, 92], knR: [30, 80], anR: [20, 94] })}</g>`,
  // سمانة
  calf: `
    <g class="p1">${body(stand)}<path class="fig-bench" d="M40 112 H80"/></g>
    <g class="p2">${body({ ...stand, head: [60, 9], neck: [60, 19], shL: [48, 24], shR: [72, 24], hip: [60, 58],
        elL: [45, 41], haL: [45, 55], elR: [75, 41], haR: [75, 55],
        knL: [53, 81], anL: [53, 104], knR: [67, 81], anR: [67, 104] })}<path class="fig-bench" d="M40 112 H80"/></g>
    <path class="fig-arc" d="M92 100 v-12"/>`,
  // طعن
  lunge: `
    <g class="p1">${body(stand)}${dumb([45, 63])}${dumb([75, 63])}</g>
    <g class="p2">${body({ head: [64, 24], neck: [64, 34], shL: [52, 36], shR: [76, 36], hip: [58, 70],
        elL: [50, 50], haL: [50, 64], elR: [78, 50], haR: [78, 64],
        knL: [36, 80], anL: [30, 110], knR: [70, 92], anR: [88, 108] })}${dumb([50, 66])}${dumb([78, 66])}</g>
    <path class="fig-arc" d="M96 66 v14"/>`,
};

export function figure(kind, cls = '') {
  const art = figures[kind] || figures.squat;
  return `<svg viewBox="0 0 120 120" class="fig ${cls}" aria-hidden="true" focusable="false">${art}</svg>`;
}

export const PATTERN_LABEL = {
  squat: 'قرفصاء', hinge: 'دفع من الوسط', 'push-h': 'دفع لقدام', 'pull-h': 'سحب',
  'push-v': 'دفع لفوق', 'pull-v': 'سحب من فوق', curl: 'ثني', extension: 'فرد',
  raise: 'رفرفة', core: 'ثبات', calf: 'رفع', lunge: 'طعن',
};
