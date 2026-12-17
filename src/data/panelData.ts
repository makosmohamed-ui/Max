import { partImage } from '../assets/mediaMap';
import type { PanelWire } from '../types/sim';
import { fuseFaceSvg } from './fuseFaceSvg';
import { K1_FACE_SVG } from './k1FaceSvg';
import { plcFaceSvg } from './plcFaceSvg';
import { psuFaceSvg } from './psuFaceSvg';
import { rslFaceSvg } from './rslFaceSvg';
import { V20_FACE_SVG } from './v20FaceSvg';

export type PanelTermDef = [
  name: string,
  x: number,
  y: number,
  col?: string | null,
  label?: string,
  dir?: number,
  off?: number,
  jy?: number,
];

export interface PanelPartDef {
  n: string;
  w: number;
  h: number;
  job: string;
  t: PanelTermDef[];
  d: (lod?: string) => string;
}

export const XL = [
  'L', 'N', 'PE',
  'L1', 'L1', 'L1', 'L1',
  'PE',
  'N1', 'N1', 'N1', 'N1',
  'PE',
  'U', 'V', 'W',
  'PE',
  '9', '10', '11', '12', '13', '14',
  '+24', '+24', '+24', '+24', '+24',
  '23', '24', '25', '26', '19', '20', '21', '22', '27', '28',
  '29', '30', '31', '32', '35', '36', '37', '38',
  '024', '024', '024', 'PE',
];

const xlCounts: Record<string, number> = {};
export const XN = XL.map((l) => {
  xlCounts[l] = (xlCounts[l] || 0) + 1;
  return xlCounts[l] > 1 ? `${l}#${xlCounts[l]}` : l;
});

function makePanelPart(
  ph: string,
  w: number,
  nw: number,
  nh: number,
  name: string,
  job: string,
  terms: (w: number, h: number) => PanelTermDef[],
  flip = false,
): PanelPartDef {
  const f = w / nw;
  const h = Math.round(nh * f);
  return {
    n: name,
    w,
    h,
    job,
    t: terms(w, h),
    d: (lod = '') => {
      const tf = flip ? `translate(0 ${h}) scale(${f} ${-f})` : `scale(${f})`;
      return `<g transform="${tf}">${partImage(ph, 1, lod)}</g>`;
    },
  };
}

export const PANEL_K: Record<string, PanelPartDef> = {
  p_f: {
    n: 'حامل فيوز F · Mersen CMC101',
    w: 64,
    h: 199,
    job: 'حامل فيوز أسطواني 10×38 · يتحمل حتى 32A / 690V. طرف 1 فوق (الدخل) وطرف 2 تحت (الخرج) — لا يُفتح تحت حمل.',
    t: [
      ['1', 36.4, 24.1, null, '', -1],
      ['2', 34.6, 173.7, null, '', 1],
    ],
    d: () => fuseFaceSvg('F1'),
  },
  p_k1: {
    n: 'K1 · كونتاكتور Eaton DILM9-10 (24VDC)',
    w: 190,
    h: 266,
    job: 'لما الملف A1-A2 ياخد 24V DC بيقفل الأقطاب: L2-T2 (+24 للـ PLC) و L3-T3 (220 للانفرتر).',
    t: [
      ['L1', 0.106 * 190, 0.133 * 266, null, '', -1],
      ['L2', 0.299 * 190, 0.133 * 266, null, '', -1],
      ['L3', 0.491 * 190, 0.133 * 266, null, '', -1],
      ['13', 0.679 * 190, 0.133 * 266, null, '', -1],
      ['A1', 0.88 * 190, 0.133 * 266, null, '', -1],
      ['T1', 0.118 * 190, 0.853 * 266, null, '', 1],
      ['T2', 0.31 * 190, 0.853 * 266, null, '', 1],
      ['T3', 0.502 * 190, 0.853 * 266, null, '', 1],
      ['14', 0.695 * 190, 0.853 * 266, null, '', 1],
      ['A2', 0.889 * 190, 0.853 * 266, null, '', 1],
    ],
    d: () => K1_FACE_SVG,
  },
  p_r: {
    n: 'ريليه رفيع 24V · Schneider RSL1PVBU',
    w: 70,
    h: 253,
    job: 'ملف 12-24V AC/DC (A1-A2) فوق ولمبة خضرا في الواجهة. التلامس تحت: 11 مشترك (COM)، 14 مفتوح (NO)، 12 مقفول (NC) · يتحمل 6 أمبير 250V.',
    t: [
      ['A2', 32.6, 42.1, null, '', -1],
      ['A1', 46.2, 77.0, null, '', -1],
      ['14', 45.3, 214.1, null, '', 1],
      ['11', 32.6, 226.2, null, '', 1],
      ['12', 19.6, 238.5, null, '', 1],
    ],
    d: () => rslFaceSvg('R1'),
  },
  p_inv: (() => {
    const w = 280;
    const f = w / 900;
    const h = Math.round(2110 * f);
    const g = h / 2110;
    return {
      n: 'إنفرتر Siemens V20 (NVR1)',
      w,
      h,
      job: '1AC 230V 0.75kW · L1 و L2/N تغذية من فوق، U V W للموتور من تحت، أطراف التحكم 1 لـ 19 زي المانوال: 2=AI1 و5=0V سرعة، 8=DI1 و13=24V تشغيل، وجسر 14↔12.',
      t: [
        ['L1', 380 * f, 222 * g, null, 'L1', -1],
        ['L2', 490 * f, 222 * g, null, 'L2/N', -1],
        ['1', 120 * f, 1650 * g, null, ''],
        ['2', 163 * f, 1650 * g, null, '2'],
        ['3', 206 * f, 1650 * g, null, ''],
        ['4', 249 * f, 1650 * g, null, ''],
        ['5', 292 * f, 1650 * g, null, '5'],
        ['6', 335 * f, 1650 * g, null, ''],
        ['7', 378 * f, 1650 * g, null, ''],
        ['8', 421 * f, 1650 * g, null, '8'],
        ['9', 464 * f, 1650 * g, null, ''],
        ['10', 507 * f, 1650 * g, null, ''],
        ['11', 550 * f, 1650 * g, null, ''],
        ['12', 454 * f, 1515 * g, null, '12'],
        ['13', 282 * f, 1515 * g, null, '13'],
        ['14', 368 * f, 1515 * g, null, '14'],
        ['15', 497 * f, 1515 * g, null, ''],
        ['16', 540 * f, 1515 * g, null, ''],
        ['17', 652 * f, 1650 * g, null, ''],
        ['18', 712 * f, 1650 * g, null, ''],
        ['19', 772 * f, 1650 * g, null, ''],
        ['U', 283 * f, 1946 * g, null, ''],
        ['V', 358 * f, 1946 * g, null, ''],
        ['W', 433 * f, 1946 * g, null, ''],
        ['DC-', 507 * f, 1946 * g, null, ''],
        ['DC+', 582 * f, 1946 * g, null, ''],
      ],
      d: () => `<g transform="scale(${f})">${V20_FACE_SVG}</g>`,
    };
  })(),
  p_psu: {
    n: 'باور سبلاي G-1 · Mean Well EDR-120-24',
    w: 99,
    h: 302,
    job: 'يحوّل 100-240V AC (مدخل L و N و PE تحت) إلى 24V DC 5A (مخرج +V و -V فوق، مع ضبط +V ADJ ولمبة DC OK).',
    t: [
      ['-V', 19.7, 21.1, null, undefined, -1],
      ['-V#2', 34.4, 21.1, null, undefined, -1],
      ['+V', 49.7, 21.1, null, undefined, -1],
      ['+V#2', 66.3, 21.1, null, undefined, -1],
      ['PE', 36.3, 276.3, null, undefined, 1],
      ['N', 51.0, 276.3, null, undefined, 1],
      ['L', 69.7, 276.3, null, undefined, 1],
    ],
    d: () => psuFaceSvg(false),
  },
  p_sk: makePanelPart(
    'vns',
    120,
    300,
    399,
    'بريزة SK-1',
    'بريزة DIN Venus VNS1D · 250V 16A. مسمارين تحت: N شمال و L يمين.',
    (w, h) => [
      ['N', 0.317 * w, 0.845 * h],
      ['L', 0.6 * w, 0.854 * h],
    ],
  ),
  p_pc: {
    n: 'كمبيوتر PC1',
    w: 390,
    h: 86,
    job: 'HP Pro Mini (الواجهة الخلفية للخارج) · منافذ DisplayPort و HDMI و USB-A و RJ-45 وباور 19.5V.',
    t: [],
    d: () => '',
  },
  p_adp: {
    n: 'شاحن الكمبيوتر',
    w: 440,
    h: 74,
    job: 'شاحن HP أصلي · 220 فولت داخل ويدّي الكمبيوتر تيار مستمر.',
    t: [],
    d: () => '',
  },
  p_plg: {
    n: 'فيشة الشاحن',
    w: 124,
    h: 154,
    job: 'فيشة كابل كهربا الشاحن متركبة في البريزة SK-1.',
    t: [],
    d: () => '',
  },
  p_sw: makePanelPart(
    'swm',
    60,
    240,
    487,
    'سويتش إيثرنت',
    'سويتش صناعي 5 مداخل · تغذية 24V DC بفيشة إبرة (barrel) من فوق من X2.',
    (w) => [
      ['+24', 0.43 * w, -28, null, '+24', -1],
      ['024', 0.49 * w, -28, null, '024', -1],
    ],
  ),
  p_plc: {
    n: 'PLC · Siemens S7-1200 CPU 1215C + SM 1221 DC',
    w: 1300,
    h: 645,
    job: 'CPU 1215C DC/DC/RLY + وحدة التوسعة SM 1221 DC (16 مدخل للستيشنات I2.0–I3.7) + كارت الإشارة SB 1232 AQ.',
    t: [
      ['L+', 230.0, 43.0, null, 'L+', -1],
      ['M', 251.4, 43.0, null, 'M', -1],
      ['FE', 272.7, 43.0, null, '⏚', -1],
      ['L+o', 294.1, 43.0, null, 'L+', -1],
      ['Mo', 315.5, 43.0, null, 'M', -1],
      ['1M', 336.9, 43.0, null, '1M', -1],
      ['I0.0', 358.2, 43.0, null, 'I0.0', -1],
      ['I0.1', 379.6, 43.0, null, 'I0.1', -1],
      ['I0.2', 401.0, 43.0, null, 'I0.2', -1],
      ['I0.3', 422.3, 43.0, null, 'I0.3', -1],
      ['I0.4', 443.7, 43.0, null, 'I0.4', -1],
      ['I0.5', 465.1, 43.0, null, 'I0.5', -1],
      ['I0.6', 486.4, 43.0, null, 'I0.6', -1],
      ['I0.7', 507.8, 43.0, null, 'I0.7', -1],
      ['I1.0', 529.2, 43.0, null, 'I1.0', -1],
      ['I1.1', 550.5, 43.0, null, 'I1.1', -1],
      ['I1.2', 571.9, 43.0, null, 'I1.2', -1],
      ['I1.3', 593.3, 43.0, null, 'I1.3', -1],
      ['I1.4', 614.7, 43.0, null, 'I1.4', -1],
      ['I1.5', 636.0, 43.0, null, 'I1.5', -1],
      ['2M', 362.5, 521.0, null, '0M', 1],
      ['AQ0', 390.5, 521.0, null, 'AQ0', 1],
      ['AQ1', 418.5, 521.0, null, '1', 1],
      ['3M', 805.0, 43.0, null, '3M', -1],
      ['AI0', 834.0, 43.0, null, 'AI0', -1],
      ['AI1', 862.0, 43.0, null, 'AI1', -1],
      ['1L', 581.0, 602.0, null, '1L', 1],
      ['Q0.0', 610.1, 602.0, null, 'Q0.0', 1],
      ['Q0.1', 639.1, 602.0, null, 'Q0.1', 1],
      ['Q0.2', 668.2, 602.0, null, 'Q0.2', 1],
      ['Q0.3', 697.2, 602.0, null, 'Q0.3', 1],
      ['Q0.4', 726.3, 602.0, null, 'Q0.4', 1],
      ['2L', 755.3, 602.0, null, '2L', 1],
      ['Q0.5', 784.4, 602.0, null, 'Q0.5', 1],
      ['Q0.6', 813.4, 602.0, null, 'Q0.6', 1],
      ['Q0.7', 842.5, 602.0, null, 'Q0.7', 1],
      ['Q1.0', 871.5, 602.0, null, 'Q1.0', 1],
      ['Q1.1', 900.6, 602.0, null, 'Q1.1', 1],
    ],
    d: () => plcFaceSvg({ doorsOpen: true, withExpansion: true }),
  },
  p_x2: {
    n: 'X2 · شريط التوزيع',
    w: 140,
    h: 130,
    job: 'شريط التوزيع تحت: 24 فولت و220 فولت للقطع اللي تحت.',
    t: [
      ['+24', 0, 0, null, '+24'],
      ['+24#2', 0, 0, null, '+24'],
      ['+24#3', 0, 0, null, '+24'],
      ['+24#4', 0, 0, null, '+24'],
      ['+24#5', 0, 0, null, '+24'],
      ['PE', 0, 0, null, 'PE'],
      ['L1', 0, 0, null, 'L1'],
      ['L1#2', 0, 0, null, 'L1'],
      ['L1#3', 0, 0, null, 'L1'],
      ['L1#4', 0, 0, null, 'L1'],
      ['L1#5', 0, 0, null, 'L1'],
    ],
    d: () => '',
  },
  p_x1: {
    n: 'X1 · شريط الأطراف',
    w: XL.length * 34,
    h: 70,
    job: 'شريط الأطراف اللي بتتجمع عليه أسلاك اللوحة. الأرقام زي المانوال.',
    t: XN.map((n, i) => [n, 17 + i * 34, 70, null, XL[i]]),
    d: () => '',
  },
};

const panCol = (l: string) =>
  /^L1/.test(l)
    ? '#ef4444'
    : /^N1/.test(l)
      ? '#3b82f6'
      : l === '+24'
        ? '#facc15'
        : l === '024' || l === '14-12'
          ? '#60a5fa'
          : l === '2' || l === '5'
            ? '#c084fc'
            : /^[IQ]\d|^2[34]$/.test(l)
              ? '#facc15'
              : '#4ade80';

export const PANN: Array<[string, string, string, string]> = (() => {
  const o: Array<[string, string, string, string]> = [];
  const a = (x: string, y: string, l: string) => o.push([x, y, l, panCol(l)]);
  a('x1.L1#2', 'r1.11', 'L1');
  a('x1.L1#3', 'f1.1', 'L1');
  a('x1.L1#4', 'psu.L', 'L1');
  a('f1.2', 'k1.L3', 'L1.1');
  a('k1.T3', 'inv.L1', 'L1.2');
  a('x1.+24#2', 'k1.L2', '+24');
  a('x1.N1#2', 'inv.L2', 'N1');
  a('x1.N1#3', 'sk.N', 'N1');
  a('x1.N1#4', 'psu.N', 'N1');
  a('inv.U', 'x1.U', 'U');
  a('inv.V', 'x1.V', 'V');
  a('inv.W', 'x1.W', 'W');
  a('psu.+V', 'f2.1', '+24');
  a('f2.2', 'x1.+24', '+24');
  a('x1.+24#2', 'plc.L+', '+24');
  a('x1.+24#3', 'plc.1L', '+24');
  a('x1.+24#3', 'plc.2L', '+24');
  a('psu.-V', 'x1.024', '024');
  a('x1.024', 'plc.M', '024');
  a('x1.024', 'plc.1M', '024');
  a('x1.024#2', 'k1.A2', '024');
  ['r1', 'r2', 'r3', 'r4'].forEach((r) => a('x1.024#2', `${r}.A2`, '024'));
  a('x1.024#2', 'r3.14', '024');
  a('x1.024#2', 'r4.14', '024');
  a('x1.+24#4', 'sw.+24', '+24');
  a('x1.024#3', 'sw.024', '024');
  a('x1.9', 'k1.A1', '9');
  a('x1.9', 'k1.14', '9');
  a('x1.10', 'k1.13', '10');
  a('r2.11', 'inv.8', '8');
  a('r2.14', 'inv.13', '13');
  a('inv.14', 'inv.12', '14-12');
  a('x1.23', 'r3.11', '23');
  a('x1.24', 'r4.11', '24');
  a('k1.T2', 'plc.I0.0', 'I0.0');
  (
    [
      ['I0.2', 26],
      ['I0.3', 27],
      ['I0.4', 28],
      ['I0.5', 29],
      ['I0.6', 30],
      ['I0.7', 31],
      ['I1.0', 32],
    ] as const
  ).forEach((q) => a(`plc.${q[0]}`, `x1.${q[1]}`, `${q[0]}/${q[1]}`));
  (
    [
      ['r1', 'Q0.0'],
      ['r2', 'Q0.1'],
      ['r3', 'Q0.5'],
      ['r4', 'Q0.6'],
    ] as const
  ).forEach((q) => a(`plc.${q[1]}`, `${q[0]}.A1`, q[1]));
  (
    [
      ['Q0.2', 19],
      ['Q0.3', 20],
      ['Q0.4', 22],
      ['Q0.7', 21],
    ] as const
  ).forEach((q) => a(`plc.${q[0]}`, `x1.${q[1]}`, `${q[0]}/${q[1]}`));
  a('plc.AQ0', 'inv.2', '2');
  a('plc.2M', 'inv.5', '5');
  return o;
})();

export const PRES = new Set([
  'x1', 'sk', 'sw', 'f1', 'f2', 'psu', 'plc', 'inv', 'k1', 'r1', 'r2', 'r3', 'r4',
]);

export const PWX: PanelWire[] = [
  { id: 1001, a: 'x1.L', b: 'src', label: 'L', col: '#ef4444', top: 1, st: () => true, job: 'فاز 220V (أحمر) من كابل التغذية الرئيسية عبر جلاند #2' },
  { id: 1002, a: 'x1.N', b: 'src', label: 'N', col: '#3b82f6', top: 1, st: () => true, job: 'نيوترال (أزرق) من كابل التغذية الرئيسية عبر جلاند #2' },
  { id: 1005, a: 'x1.PE', b: 'src', label: 'PE', col: '#22c55e', top: 1, st: () => true, job: 'طرف الأرضي (أصفر/أخضر) من كابل التغذية الرئيسية عبر جلاند #2' },
  { id: 1006, a: 'x1.L', b: 'main', label: 'L', col: '#ef4444', top: 0, st: () => true, job: 'فاز خارج من أسفل X1 إلى مفتاح الفصل الرئيسي EMAS 20A' },
  { id: 1007, a: 'x1.N', b: 'main', label: 'N', col: '#3b82f6', top: 0, st: () => true, job: 'نيوترال خارج من أسفل X1 إلى مفتاح الفصل الرئيسي EMAS 20A' },
  { id: 1003, a: 'x1.L1', b: 'main', label: 'L1', col: '#ef4444', top: 1, st: (d) => d.main, job: 'فاز راجع من مفتاح الفصل EMAS 20A وداخل من أعلى روزيتا X1 (مجموعة L1 الرباعية بالكوبري)' },
  { id: 1004, a: 'x1.N1', b: 'main', label: 'N1', col: '#3b82f6', top: 1, st: (d) => d.main, job: 'نيوترال راجع من مفتاح الفصل EMAS 20A وداخل من أعلى روزيتا X1 (مجموعة N1 الرباعية بالكوبري)' },
  { id: 1014, a: 'r1.14', b: 'sk', label: 'L1.3', col: '#ef4444', st: (d) => d.main && d.r1, job: 'فاز لبريزة الكمبيوتر SK-1 (لما الريليه R1 يسحب)' },
  { id: 1016, a: 'x1.L1#2', b: 'disp', label: 'L1', col: '#ef4444', top: 1, st: (d) => d.main, job: 'فاز L1 خارج من أعلى X1 (مجموعة L1) عبر جلاند #1 إلى فيشة شاشة العرض' },
  { id: 1015, a: 'x1.N1#2', b: 'disp', label: 'N1', col: '#3b82f6', top: 1, st: (d) => d.main, job: 'نيوترال N1 خارج من أعلى X1 (مجموعة N1) عبر جلاند #1 إلى فيشة شاشة العرض' },
  { id: 1011, a: 'x1.U', b: 'motor', label: 'U', col: '#c084fc', top: 1, st: (d) => d.run, job: 'فاز U من أعلى X1 عبر جلاند #3 إلى موتور الكاروسيل' },
  { id: 1012, a: 'x1.V', b: 'motor', label: 'V', col: '#c084fc', top: 1, st: (d) => d.run, job: 'فاز V من أعلى X1 عبر جلاند #3 إلى موتور الكاروسيل' },
  { id: 1013, a: 'x1.W', b: 'motor', label: 'W', col: '#c084fc', top: 1, st: (d) => d.run, job: 'فاز W من أعلى X1 عبر جلاند #3 إلى موتور الكاروسيل' },
];

export const PXA: Record<string, { x: number; y: number; sc: number; k: string }> = {
  inv: { x: 40, y: 440, sc: 0.62, k: 'p_inv' },
  k1: { x: 225, y: 440, sc: 0.5, k: 'p_k1' },
  f1: { x: 342, y: 440, sc: 0.6, k: 'p_f' },
  f2: { x: 400, y: 440, sc: 0.6, k: 'p_f' },
  r1: { x: 465, y: 440, sc: 0.49, k: 'p_r' },
  r2: { x: 505, y: 440, sc: 0.49, k: 'p_r' },
  r3: { x: 545, y: 440, sc: 0.49, k: 'p_r' },
  r4: { x: 585, y: 440, sc: 0.49, k: 'p_r' },
  plc: { x: 636, y: 440, sc: 0.238, k: 'p_plc' },
  psu: { x: 954, y: 440, sc: 0.53, k: 'p_psu' },
  pc: { x: 42, y: 948, sc: 1, k: 'p_pc' },
  sk: { x: 635, y: 989, sc: 0.65, k: 'p_sk' },
  adp: { x: 386, y: 1182, sc: 1, k: 'p_adp' },
  plg: { x: 638, y: 1019, sc: 1, k: 'p_plg' },
  sw: { x: 760, y: 980, sc: 1, k: 'p_sw' },
};

export const X1X = 95;
export const X2X = 860;
export const X2Y = 986;

export interface EPos {
  x: number;
  y: number;
  dir: number;
  yd: number;
  sc: number;
  k: string;
  off?: number;
  jy?: number;
}

export function epos(ep: string, top?: number): EPos | null {
  const j = ep.indexOf('.');
  if (j < 0) return null;
  const k = ep.slice(0, j);
  const t = ep.slice(j + 1);
  if (k === 'x2' || k === 'x2b') {
    const i = PANEL_K.p_x2.t.findIndex((a) => a[0] === t);
    if (i < 0) return null;
    const x = X2X + i * 12.75 + 6.4;
    return k === 'x2'
      ? { x, y: X2Y + 17, dir: -1, yd: 895, sc: 1, k: 'x2' }
      : { x, y: X2Y + 95, dir: 1, yd: 1228, sc: 1, k: 'x2' };
  }
  if (k === 'x1') {
    const i = PANEL_K.p_x1.t.findIndex((a) => a[0] === t);
    if (i < 0) return null;
    const x = X1X + i * 15 + 7.5;
    return top
      ? { x, y: 170, dir: -1, yd: 91, sc: 1, k }
      : { x, y: 262, dir: 1, yd: 358, sc: 1, k };
  }
  const p = PXA[k];
  if (!p) return null;
  const q = PANEL_K[p.k]?.t.find((a) => a[0] === t);
  if (!q) return null;
  const up = q[5] !== undefined ? q[5] < 0 : q[2] === 0;
  return {
    x: p.x + q[1] * p.sc,
    y: p.y + q[2] * p.sc,
    dir: up ? -1 : 1,
    yd: up
      ? p.y > 800
        ? 895
        : 375
      : k === 'sk'
        ? 1228
        : p.y > 800
          ? 1228
          : p.k === 'p_inv'
            ? 915
            : 715,
    sc: p.sc,
    k,
    off: (q[6] || 0) * p.sc,
    jy: (q[7] || 0) * p.sc,
  };
}

export function getPWL(): PanelWire[] {
  const o: PanelWire[] = [];
  PANN.forEach((a, n) => {
    const pa = a[0].split('.')[0];
    const pb = a[1].split('.')[0];
    if ((PRES.has(pa) && PRES.has(pb)) || pa === 'plc' || pb === 'plc') {
      o.push({ id: n, a: a[0], b: a[1], label: a[2], col: a[3] });
    }
  });
  return o.concat(PWX);
}

export const PWL_CACHE = getPWL();

export const CUTL: Record<string, string> = {
  'L1.1': 'تغذية الكونتاكتور K1',
  'L1.2': 'تغذية الإنفرتر',
  '9': 'ملف K1',
  '10': 'سلسلة الأمان',
  '2': 'إشارة السرعة (AI1)',
  '5': 'صفر الأنالوج (0V)',
  '8': 'أمر التشغيل (DI1)',
  '13': '24V من الإنفرتر',
  U: 'خرج الموتور U',
  V: 'خرج الموتور V',
  W: 'خرج الموتور W',
};

export const PLCD: Record<string, string> = {
  '1L': 'مشترك الخرج Q0.0 لـ Q0.4 (+24 فولت)',
  '2L': 'مشترك الخرج Q0.5 لـ Q1.1 (+24 فولت)',
  'L+': 'تغذية 24 فولت للـ PLC',
  M: '0 فولت (سالب التغذية) للـ PLC',
  '1M': 'مشترك المداخل 0 فولت (مربوط مع 024V)',
  'I0.0': 'إشارة إن الكونتاكتور K1 ساحب',
  'I0.2': 'حساس العدّاد',
  'I0.3': 'شمال: مساعدة (HELP)',
  'I0.4': 'شمال: وقف (STOP)',
  'I0.5': 'شمال: طوارئ',
  'I0.6': 'يمين: مساعدة (HELP)',
  'I0.7': 'يمين: وقف (STOP)',
  'I1.0': 'يمين: طوارئ',
  'Q0.0': 'ملف R1 (تشغيل الكمبيوتر)',
  'Q0.1': 'ملف R2 (أمر تشغيل الإنفرتر)',
  'Q0.5': 'ملف R3 (ستيشنات اليمين)',
  'Q0.6': 'ملف R4 (ستيشنات الشمال)',
  'Q0.2': 'برج الإنارة: أحمر',
  'Q0.3': 'برج الإنارة: أخضر',
  'Q0.4': 'برج الإنارة: أصفر',
  'Q0.7': 'الجرس (بازر)',
  AQ0: 'سرعة الإنفرتر (إشارة أنالوج)',
  '2M': 'صفر إشارة السرعة',
};

export const PNM: Record<string, string> = {
  x1: 'X1 (شريط الأطراف)',
  x2: 'X2 (شريط التوزيع)',
  x2b: 'X2 (شريط التوزيع)',
  k1: 'الكونتاكتور K1',
  inv: 'الإنفرتر',
  psu: 'الباور سبلاي',
  sk: 'البريزة SK-1',
  sw: 'السويتش SW-1',
  plc: 'الـ PLC',
  f1: 'فيوز F1',
  f2: 'فيوز F2',
};

export const PKIND: Record<string, string> = {
  '#ef4444': '220 فولت',
  '#3b82f6': 'نيوترال',
  '#facc15': '24 فولت',
  '#60a5fa': '0 فولت',
  '#c084fc': 'أنالوج',
  '#4ade80': 'تحكم',
};

export const isCuttableWire = (w: PanelWire): boolean =>
  Boolean(CUTL[w.label] || /plc\.[12]L/.test(`${w.a} ${w.b}`));
