import { plcFaceSvg } from '../data/plcFaceSvg';
import {
  CUTL,
  PKIND,
  PLCD,
  PNM,
  PWL_CACHE,
} from '../data/panelData';
import type {
  DerivedState,
  DiagTuple,
  InfoMeta,
  InverterParams,
  InverterState,
  PanelWire,
  SimState,
  SimViewId,
} from '../types/sim';

export const ADMIN_PASSWORD = '1234';

export const IVF: InverterParams = {
  P0700: 1,
  P1000: 1,
  P1080: 0,
  P1082: 50,
  P1120: 10,
  P1121: 10,
  P0970: 0,
};

export const IVL: Array<[keyof InverterParams, number, number]> = [
  ['P0700', 0, 5],
  ['P1000', 0, 77],
  ['P1080', 0, 550],
  ['P1082', 0, 550],
  ['P1120', 0, 650],
  ['P1121', 0, 650],
  ['P0970', 0, 1],
];

export function createInitialInverterState(): InverterState {
  return {
    P: { ...IVF, P0700: 2, P1000: 2 },
    hz: 0,
    hand: false,
    bop: false,
    mop: 5,
    menu: 'disp',
    di: 0,
    pi: 0,
    edit: false,
    eb: 0,
    ot: 0,
  };
}

export function createInitialSimState(initialView: SimViewId = 'line'): SimState {
  return {
    view: initialView,
    main: false,
    f1: true,
    f2: true,
    es: false,
    k: false,
    req: false,
    start: 0,
    stopb: 0,
    lim: false,
    liml: false,
    limr: false,
    hot: false,
    sts: Array.from({ length: 16 }, () => ({ p: 1, es: false })),
    n: 1,
    open: false,
    spd: 50,
    pos: 0,
    mot: 0,
    t: 0,
    count: 0,
    bell: 0,
    f: '',
    hidden: false,
    down: '',
    selectedWire: null,
    hmi: 0,
    tgt: 89,
    hs: 'home',
    kp: null,
    adm: false,
    pwBad: false,
    hlp: 0,
    stt: Array(16).fill(0),
    paused: false,
    cut: {},
    iv: createInitialInverterState(),
    panel: {
      f1Open: false,
      f2Open: false,
      rPulled: { r1: false, r2: false, r3: false, r4: false },
      rForce: { r1: 'auto', r2: 'auto', r3: 'auto', r4: 'auto' },
      kForce: false,
      kCoverOpen: false,
      psuOff: false,
      psuAdjOpen: false,
      psuVolts: 24.0,
      invCoverOpen: false,
      plcStop: false,
      plcDoorsOpen: true,
      plcMcRemoved: false,
      plcSbRemoved: false,
      plcForceDi: {},
      plcForceDq: {},
      plcForceAqMv: null,
      plugOut: false,
      swOff: false,
      swPortsOpen: false,
      swPowerOut: false,
      pcOff: false,
      pcPortsOpen: false,
      adpDcOut: false,
      c13Out: false,
      dpOut: false,
      eth1Out: false,
      eth2Out: false,
      eth3Out: false,
    },
    showProbes: false,
    showDuctCovers: false,
    showCables: true,
    showDoorBack: true,
  };
}

export const LP = 2 * 680 + Math.PI * 125;

export function limHit(pos: number): boolean {
  for (let i = 0; i < 12; i++) {
    const a = ((((pos + i / 12) % 1) + 1) % 1) * LP;
    if (Math.abs(a - 140) < 44) return true;
  }
  return false;
}

export function ct(s: SimState, l: string): boolean {
  if (!s.cut) return false;
  return PWL_CACHE.some((w) => Boolean(s.cut[w.id]) && w.label === l);
}

export function loadOpen(s: SimState): boolean {
  return ct(s, 'U') || ct(s, 'V') || ct(s, 'W');
}

export function cmn(s: SimState, t: string): boolean {
  return !(
    s.cut &&
    PWL_CACHE.some((w) => Boolean(s.cut[w.id]) && (w.a === `plc.${t}` || w.b === `plc.${t}`))
  );
}

export function derive(s: SimState): DerivedState {
  const p = s.panel;
  const f = s.f;
  const main = s.main;
  const f1 = s.f1 && !p.f1Open && f !== 'f1';
  const f2 = s.f2 && !p.f2Open && f !== 'f2';
  const psu = main && !p.psuOff && f !== 'psu';
  const v = psu && f2;
  const plcFault = p.plcMcRemoved;
  const plcRun = v && !p.plcStop && !p.plcMcRemoved;
  const L = s.sts.slice(0, 8);
  const Rr = s.sts.slice(8);
  const esl = L.some((x) => x.es);
  const esr = Rr.some((x) => x.es);
  const lim = s.liml || s.limr || f === 'lim';
  const chainOk = v && !esr && !esl && !lim && !s.es;
  const kCoil = chainOk && s.k && !ct(s, '9') && !ct(s, '10');
  const k = kCoil || p.kForce;
  const inv = main && f1 && k && !ct(s, 'L1.1') && !ct(s, 'L1.2');
  const invok = inv && f !== 'inv';
  const hl = L.some((x) => x.p === 0);
  const hr = Rr.some((x) => x.p === 0);
  const sl = L.some((x) => x.p === 2);
  const sr = Rr.some((x) => x.p === 2);
  const hs = (hl || hr) && (s.hlp || 0) >= 5000;

  const rawIns = [
    k,
    v && s.hot,
    v && limHit(s.pos),
    v && hl,
    v && sl,
    v && esl,
    v && hr,
    v && sr,
    v && esr,
  ];
  const ins = rawIns.map((val, idx) =>
    v && p.plcForceDi[idx] !== undefined ? Boolean(p.plcForceDi[idx]) : val,
  );

  const relayContact = (coil: boolean, rk: 'r1' | 'r2' | 'r3' | 'r4') => {
    if (p.rPulled[rk]) return false;
    if (p.rForce[rk] === 'on') return true;
    if (p.rForce[rk] === 'off') return false;
    return coil;
  };

  const fDq = (idx: number, autoVal: boolean) =>
    v && p.plcForceDq[idx] !== undefined ? Boolean(p.plcForceDq[idx]) : autoVal;

  const q0 = fDq(0, plcRun && cmn(s, '1L'));
  const r1 = relayContact(q0, 'r1');
  const q1 = fDq(1, plcRun && cmn(s, '1L') && ins[0] && s.req && !s.hot && !sl && !sr && !hs);
  const r2 = relayContact(q1 && f !== 'rel', 'r2');
  const run =
    invok &&
    (s.iv.hand || s.iv.P.P0700 === 1
      ? s.iv.bop
      : r2 && !ct(s, '8') && !ct(s, '13'));
  const move = s.iv.hz > 0.3 && f !== 'chain' && !loadOpen(s);
  const help = plcRun && (hl || hr);
  const red = fDq(2, plcRun && cmn(s, '1L') && (esl || esr || s.es || s.liml || s.limr));
  const grn = fDq(3, plcRun && cmn(s, '1L') && run && !(hl || hr || sl || sr || hs));
  const yel = fDq(4, plcRun && cmn(s, '1L') && (help || sl || sr || hs || (!red && !grn)));
  const r3Coil = fDq(5, plcRun && cmn(s, '2L') && (hr || sr || esr || s.limr));
  const r4Coil = fDq(6, plcRun && cmn(s, '2L') && (hl || sl || esl || s.liml));
  const r3 = relayContact(r3Coil, 'r3');
  const r4 = relayContact(r4Coil, 'r4');
  const right = r3;
  const left = r4;
  const bell = fDq(7, plcRun && cmn(s, '2L') && s.bell > 0);
  const aqVolts =
    !v || p.plcSbRemoved || ct(s, '2') || ct(s, '5')
      ? 0
      : p.plcForceAqMv !== null
        ? Math.max(0, Math.min(10, p.plcForceAqMv / 1000))
        : plcRun && q1
          ? Math.max(0, Math.min(10, +(s.spd / 10).toFixed(2)))
          : 0;
  const aqRaw = Math.round((aqVolts / 10) * 27648);
  const swPow = v && !p.swOff && !p.swPowerOut;
  const adpPow = main && r1 && !p.plugOut && !p.c13Out;
  const pcPow = adpPow && !p.adpDcOut && !p.pcOff;
  const pcLink = swPow && pcPow && !p.eth1Out;
  const plcLink = swPow && v && !p.eth2Out;
  const hmiLink = swPow && v && !p.eth3Out;

  return {
    hs,
    cd: Math.max(0, Math.ceil((5000 - (s.hlp || 0)) / 1000)),
    main,
    f1,
    f2,
    psu,
    v,
    plcRun,
    plcFault,
    esl,
    esr,
    lim,
    chainOk,
    k,
    inv,
    invok,
    hl,
    hr,
    sl,
    sr,
    q1,
    r1,
    r2,
    r3,
    r4,
    swPow,
    adpPow,
    pcPow,
    pcLink,
    plcLink,
    hmiLink,
    run,
    move,
    help,
    red,
    grn,
    yel,
    left,
    right,
    bell,
    hm: v && hl,
    ins,
    qs: [q0, q1, red, grn, yel, r3Coil, r4Coil, bell],
    aqVolts,
    aqRaw,
  };
}

export function ivTarget(s: SimState, d: DerivedState): number {
  const v = s.iv;
  if (!d.run) return 0;
  let t =
    v.hand || v.P.P1000 === 1
      ? v.mop
      : ct(s, '2') || ct(s, '5')
        ? 0
        : (d.aqVolts / 10) * v.P.P1082;
  t = Math.min(t, v.P.P1082);
  if (t < v.P.P1080) t = v.P.P1080;
  return t;
}

export function ivStep(s: SimState, t: number, d: DerivedState): void {
  const v = s.iv;
  if (!d.inv || s.f === 'inv') {
    v.hz = 0;
    if (!d.inv) v.bop = false;
    return;
  }
  const mx = v.P.P1082 || 50;
  const tg = ivTarget(s, d);
  const up = tg > v.hz;
  const rt = up ? v.P.P1120 : v.P.P1121;
  if (!rt) {
    v.hz = tg;
    return;
  }
  const dz = ((mx / rt) * t) / 1000;
  v.hz = up ? Math.min(tg, v.hz + dz) : Math.max(tg, v.hz - dz);
}

export function ivKey(s: SimState, k: string): void {
  const v = s.iv;
  const d = derive(s);
  const now = Date.now();
  if (!d.inv || s.f === 'inv') return;
  const manual = v.hand || v.P.P0700 === 1;
  if (k === 'ihand') {
    v.hand = !v.hand;
    v.bop = false;
    return;
  }
  if (k === 'ii') {
    if (manual) v.bop = true;
    return;
  }
  if (k === 'io') {
    if (manual) {
      v.bop = false;
      if (now - v.ot < 2000) v.hz = 0;
    }
    v.ot = now;
    return;
  }
  if (k === 'im') {
    if (v.edit) {
      v.P[IVL[v.pi][0]] = v.eb;
      v.edit = false;
      return;
    }
    v.menu = v.menu === 'disp' ? 'par' : 'disp';
    return;
  }
  if (k === 'iok') {
    if (v.menu === 'disp') {
      v.di = (v.di + 1) % 5;
    } else if (v.menu === 'par') {
      const p = IVL[v.pi][0];
      if (v.edit && p === 'P0970' && v.P.P0970 === 1) {
        Object.assign(v.P, IVF);
        v.P.P0970 = 0;
      }
      if (!v.edit) v.eb = v.P[p];
      v.edit = !v.edit;
    }
    return;
  }
  const dir = k === 'up' ? 1 : -1;
  if (v.menu === 'disp') {
    if (v.hand || v.P.P1000 === 1) {
      v.mop = Math.max(0, Math.min(v.P.P1082, +(v.mop + dir * 0.5).toFixed(2)));
    }
    return;
  }
  if (!v.edit) {
    v.pi = (v.pi + dir + IVL.length) % IVL.length;
  } else {
    const [p, lo, hi] = IVL[v.pi];
    v.P[p] = Math.max(lo, Math.min(hi, v.P[p] + dir));
  }
}

export function ivLcd(s: SimState, d: DerivedState): string {
  const v = s.iv;
  if (!d.inv) return '';
  const bl = Math.floor(Date.now() / 500) % 2;
  const f = s.f === 'inv';
  let t = '';
  let u = '';
  if (f) {
    t = bl ? 'F1' : '';
  } else if (d.run && loadOpen(s)) {
    t = bl ? 'A922' : '';
  } else if (v.menu === 'par') {
    const p = IVL[v.pi][0];
    t = v.edit ? String(v.P[p]) : p;
  } else {
    const hz = v.hz;
    const a = hz > 0 ? 1.1 + hz * 0.045 : 0;
    const vals = [
      hz.toFixed(2),
      String(Math.round((hz / 50) * 230)),
      a.toFixed(2),
      '325',
      ivTarget(s, d).toFixed(2),
    ];
    const units = ['Hz', 'V', 'A', 'V', 'Hz'];
    t = vals[v.di];
    u = units[v.di];
    if (v.di === 4 && !bl) t = '';
  }
  const ic = (x: number, c: string, on: boolean) =>
    `<text x="${x}" y="181" style="font:700 9px sans-serif;fill:#1d241b;opacity:${on ? 1 : 0.12}">${c}</text>`;
  const ledColor = f ? (Math.floor(Date.now() / 250) % 2 ? '#ef4444' : '#3b0a0a') : '#22c55e';
  return (
    `<rect x="240" y="173" width="7" height="7" fill="${ledColor}"/>` +
    `<rect x="66" y="170.5" width="148.7" height="60.4" fill="#b9c7a4"/>` +
    ic(72, '⊗', f) +
    ic(88, '▲', false) +
    ic(104, '◐', d.run || v.hz > 0) +
    ic(120, '↺', false) +
    ic(136, '✋', v.hand) +
    `<text x="205" y="214" style="text-anchor:end;direction:ltr;font:700 33px monospace;fill:#1d241b">${t}</text>` +
    `<text x="205" y="226" style="text-anchor:end;font:700 9px sans-serif;fill:#1d241b">${u}</text>`
  );
}

export const stNums = (s: SimState, fn: (st: { p: number; es: boolean }) => boolean): string =>
  s.sts
    .map((x, i) => (fn(x) ? i + 1 : 0))
    .filter(Boolean)
    .join(' و ');

export function diag(s: SimState, d: DerivedState): DiagTuple {
  const f = s.f;
  if (!s.main) return ['warn', 'اللوحة مفصولة. لف مفتاح الفصل الأحمر على باب اللوحة.', 'door', 'main'];
  if (s.panel.psuOff) return ['bad', 'الباور سبلاي G-1 مطفي من وضع الاختبار. اضغط عليه ضغطة لتشغيله.', 'panel', 'psu'];
  if (f === 'psu') return ['bad', 'مفيش 24 فولت: لمبة DC OK على الباور سبلاي طافية.', 'panel', 'psu'];
  if (s.panel.f2Open) return ['bad', 'حامل فيوز F2 مفتوح. اقفله بضغطتين عشان توصل 24V.', 'panel', 'f2'];
  if (!d.f2) return ['bad', 'مفيش 24 فولت بعد الباور سبلاي: فيوز F2 فاصل.', 'panel', 'f2'];
  if (s.panel.plcMcRemoved) return ['bad', 'كارت الميموري MC منزوع من الـ PLC (X50) — ركّبه من شاشة الـ PLC لتشغيل البرنامج.', 'panel', 'plc'];
  if (s.panel.plcStop) return ['warn', 'الـ PLC في وضع STOP. افتح شاشة S7-1200 لوضعه في RUN.', 'panel', 'plc'];
  const e = stNums(s, (x) => x.es);
  if (e) {
    return ['bad', `طوارئ مضغوطة في ستيشن ${e}. فكّها.`, 'line', `st${s.sts.findIndex((x) => x.es) + 1}`];
  }
  if (s.es) return ['bad', 'طوارئ باب اللوحة مضغوطة. فكّها.', 'door', 'es'];
  if (s.liml) {
    return ['bad', 'حبل الشمال مشدود (طوارئ). رجّع الحبل وفكّ السويتش بالزرار اللي فوقه.', 'line', 'liml'];
  }
  if (s.limr) {
    return ['bad', 'حبل اليمين مشدود (طوارئ). رجّع الحبل وفكّ السويتش بالزرار اللي فوقه.', 'line', 'limr'];
  }
  if (f === 'lim') {
    return ['bad', 'سلسلة الأمان مقطوعة عند سويتش الحبل، مع إن الحبل مش مشدود.', 'line', 'liml'];
  }
  if (!d.k) return ['warn', 'جاهز: دوس الزرار الأخضر على الباب.', 'door', 'start'];
  if (s.panel.f1Open) return ['bad', 'حامل فيوز F1 مفتوح. اقفله بضغطتين عشان توصل كهربا للإنفرتر.', 'panel', 'f1'];
  if (!d.f1) return ['bad', 'الإنفرتر من غير كهربا: فيوز F1 فاصل.', 'panel', 'f1'];
  if (f === 'inv') return ['bad', 'الإنفرتر عليه عطل. اقرا الكود من شاشته.', 'panel', 'inv'];
  if (d.hs) {
    return [
      'warn',
      `الكاروسيل وقف: HELP مفتوح أكتر من 5 ثواني في ستيشن ${stNums(s, (x) => x.p === 0)}. رجّع السلكتور RUN وهيشتغل لوحده.`,
      'line',
      `st${s.sts.findIndex((x) => x.p === 0) + 1}`,
    ];
  }
  if (d.hl || d.hr) {
    return [
      'warn',
      `HELP في ستيشن ${stNums(s, (x) => x.p === 0)}: اللمبة بتومض والكاروسيل هيقف بعد ${d.cd} ثانية.`,
      'line',
      `st${s.sts.findIndex((x) => x.p === 0) + 1}`,
    ];
  }
  const sp = stNums(s, (x) => x.p === 2);
  if (sp) {
    return [
      'warn',
      `الكاروسيل واقف: سلكتور STOP في ستيشن ${sp}.`,
      'line',
      `st${s.sts.findIndex((x) => x.p === 2) + 1}`,
    ];
  }
  if (!s.req) return ['', 'K1 ساحب والكاروسيل واقف. دوس الزرار الأخضر.', '', ''];
  if (s.panel.rPulled.r2 && d.q1) return ['bad', 'ريليه R2 مخلوع من القاعدة! ركّبه بضغطتين.', 'panel', 'r2'];
  if (d.q1 && !d.r2) return ['bad', 'Q0.1 منوّر على الـ PLC بس ريليه R2 ما سحبش.', 'panel', 'r2'];
  if (d.run && !d.move) {
    return ['bad', 'الموتور بيلف والعربيات واقفة: افحص الجنزير والترس.', 'line', 'chain'];
  }
  const h = stNums(s, (x) => x.p === 0);
  return [
    '',
    h ? `الكاروسيل شغّال · طلب مساعدة من ستيشن ${h}` : `الكاروسيل شغّال · سرعة ${s.spd}%`,
    '',
    '',
  ];
}

const plcLive = (s: SimState, t: string, d: DerivedState): boolean => {
  const map: Record<string, boolean> = {
    'L+': d.v,
    M: d.v,
    '1M': d.v,
    'I0.0': d.ins[0],
    'I0.2': d.ins[2],
    'I0.3': d.ins[3],
    'I0.4': d.ins[4],
    'I0.5': d.ins[5],
    'I0.6': d.ins[6],
    'I0.7': d.ins[7],
    'I1.0': d.ins[8],
    'Q0.0': d.qs[0],
    '1L': d.v,
    '2L': d.v,
    'Q0.1': d.qs[1],
    'Q0.2': d.qs[2],
    'Q0.3': d.qs[3],
    'Q0.4': d.qs[4],
    'Q0.5': d.qs[5],
    'Q0.6': d.qs[6],
    'Q0.7': d.qs[7],
    AQ0: d.aqVolts > 0.05,
    '2M': d.aqVolts > 0.05,
  };
  return Boolean(map[t]);
};

export function wlive(s: SimState, w: PanelWire, d: DerivedState): boolean {
  if (s.cut && s.cut[w.id]) return false;
  if (w.st) return w.st(d, s);
  const l = w.label;
  const e = `${w.a} ${w.b}`;
  const m = e.match(/plc\.(\S+)/);
  if (m) return plcLive(s, m[1], d);
  if (l === 'L1.2') return d.inv;
  if (l === 'L1.1') return d.main && d.f1;
  if (l === 'L1.3') return d.main && d.r1;
  if (l === '9') return d.k;
  if (l === '10') return d.v && !d.esr && !d.esl && !d.lim && !s.es && !s.limr && !s.liml;
  if (l === '23') return d.right;
  if (l === '24') return d.left;
  if (l === '8' || l === '13') return d.r2;
  if (l === '14-12') return d.inv;
  if (/^[UVW]$/.test(l)) return d.run;
  if (l === 'L1' || l === 'N1') return d.main;
  if (l === '+24') return /psu\./.test(e) ? d.psu : d.v;
  if (l === '024') return d.psu;
  return false;
}

export const ptxt = (r: string): string => {
  if (r === 'src') return 'مصدر الكهربا (من بره اللوحة)';
  if (r === 'main') return 'المفتاح الرئيسي 1S0 (على الباب)';
  if (r === 'disp') return 'فيشة شاشة العرض (جلاند #1)';
  if (r === 'motor') return 'كابل الموتور (جلاند #3)';
  const j = r.indexOf('.');
  if (j < 0) return PNM[r] || r;
  const k = r.slice(0, j);
  const t = r.slice(j + 1).replace(/#\d+$/, '');
  const label = /^r\d$/.test(k) ? `ريليه ${k.toUpperCase()}` : PNM[k] || k;
  const mapped = ({ '2M': '2M', L2: 'L2/N' } as Record<string, string>)[t] || t;
  return `${label} · طرف ${mapped}`;
};

export function panelMeta(s: SimState, k: string, d: DerivedState): InfoMeta | null {
  const m = /^pw(\d+)$/.exec(k);
  if (!m) return null;
  const w = PWL_CACHE.find((x) => x.id === Number(m[1]));
  if (!w) return null;
  const pl = `${w.a} ${w.b}`.match(/plc\.(\S+)/);
  const t = pl && pl[1];
  const ext = w.b === 'src' || w.b === 'main';
  const same = !ext && w.a.split('.')[0] === w.b.split('.')[0];
  let src = w.a;
  let dst = w.b;
  if (ext) {
    src = w.b;
    dst = w.a;
  } else if (t && /^(Q|AQ0)/.test(t)) {
    src = `plc.${t}`;
    dst = w.a === `plc.${t}` ? w.b : w.a;
  } else if (t) {
    dst = `plc.${t}`;
    src = w.a === `plc.${t}` ? w.b : w.a;
  } else if (/psu\.(\+V|-V)/.test(w.a + w.b)) {
    src = /psu\./.test(w.a) ? w.a : w.b;
    dst = src === w.a ? w.b : w.a;
  }
  const typeText = same
    ? `جامبر (وصلة بين طرفين جنب بعض) · ${PKIND[w.col] || ''}`
    : `سلك أسود بترميلة بيضا · ${/^[UVW]$/.test(w.label) ? 'فاز للموتور (3 فاز)' : PKIND[w.col] || 'تحكم'}`;

  return {
    title: `سلك رقم ${w.label}`,
    type: typeText,
    job: (t && PLCD[t]) || w.job || '',
    from: ptxt(src),
    to: ptxt(dst),
    state: s.cut[w.id]
      ? `مفصول حالياً (${CUTL[w.label] || 'تغذية'})`
      : wlive(s, w, d)
        ? 'فيه كهربا دلوقتي'
        : 'مفيش كهربا دلوقتي',
  };
}

export function wireCutSummary(s: SimState, k: string): { wireId: number; isCut: boolean; desc: string } | null {
  const m = /^pw(\d+)$/.exec(k);
  if (!m) return null;
  const id = Number(m[1]);
  const w = PWL_CACHE.find((x) => x.id === id);
  if (!w) return null;
  const cm = /plc\.[12]L/.test(`${w.a} ${w.b}`);
  if (!CUTL[w.label] && !cm) return null;
  return {
    wireId: id,
    isCut: Boolean(s.cut[id]),
    desc: CUTL[w.label] || 'تغذية 24V لمشترك الخرج',
  };
}

export interface WireTraceSummary {
  key: string;
  title: string;
  from: string;
  to: string;
  color: string;
  live: boolean;
  isCut?: boolean;
  canUnplug?: boolean;
  unplugged?: boolean;
}

export function getWireTraceSummary(s: SimState, k: string | null, d: DerivedState): WireTraceSummary | null {
  if (!k) return null;
  const pm = /^pw(\d+)$/.exec(k);
  if (pm) {
    const w = PWL_CACHE.find((x) => x.id === Number(pm[1]));
    if (!w) return null;
    const info = panelMeta(s, k, d);
    if (!info) return null;
    return {
      key: k,
      title: info.title,
      from: info.from,
      to: info.to,
      color: w.col,
      live: wlive(s, w, d),
      isCut: Boolean(s.cut[w.id]),
    };
  }
  const cableMap: Record<string, { color: string; live: boolean; unplugged: boolean; canUnplug: boolean }> = {
    cpwr: { color: '#ef4444', live: true, unplugged: false, canUnplug: false },
    cdisp: { color: '#ef4444', live: d.main, unplugged: false, canUnplug: false },
    cmot: { color: '#c084fc', live: d.run, unplugged: false, canUnplug: false },
    cdoor: { color: '#ef4444', live: d.main, unplugged: !s.main, canUnplug: false },
    ceth1: { color: '#38bdf8', live: d.pcLink, unplugged: s.panel.eth1Out, canUnplug: true },
    ceth2: { color: '#38bdf8', live: d.plcLink, unplugged: s.panel.eth2Out, canUnplug: true },
    ceth3: { color: '#38bdf8', live: d.hmiLink, unplugged: s.panel.eth3Out, canUnplug: true },
    chmi24: { color: '#facc15', live: d.v, unplugged: false, canUnplug: false },
    cdp: { color: '#e2e8f0', live: d.pcPow && !s.panel.dpOut, unplugged: s.panel.dpOut, canUnplug: true },
    cswp: { color: '#facc15', live: d.v && !s.panel.swPowerOut, unplugged: s.panel.swPowerOut, canUnplug: true },
    cpw: { color: '#ef4444', live: d.adpPow, unplugged: s.panel.c13Out || s.panel.plugOut, canUnplug: true },
    adp: { color: '#facc15', live: d.adpPow && !s.panel.adpDcOut, unplugged: s.panel.adpDcOut, canUnplug: true },
  };
  const cfg = cableMap[k];
  if (!cfg) return null;
  const m = meta(s, k);
  if (!m) return null;
  return {
    key: k,
    title: m.title,
    from: m.from,
    to: m.to,
    color: cfg.color,
    live: cfg.live,
    canUnplug: cfg.canUnplug,
    unplugged: cfg.unplugged,
  };
}

const onoff = (v: boolean, a = 'شغّال', b = 'فاصل') => (v ? a : b);

export function plcArt(d: DerivedState, s?: SimState): string {
  const forceActive =
    Boolean(s && (Object.keys(s.panel.plcForceDi).length || Object.keys(s.panel.plcForceDq).length || s.panel.plcForceAqMv !== null));
  const smDi = s ? s.sts.map((st) => Boolean(d.v && (st.es || st.p !== 1))) : [];
  return plcFaceSvg({
    label: 'PLC1',
    powered: d.v,
    run: d.plcRun,
    error: d.plcFault,
    maint: d.plcFault || forceActive,
    di: d.ins,
    dq: d.qs,
    smDi,
    withExpansion: true,
    aqOn: d.aqVolts > 0.05,
    p1Link: d.plcLink,
    p1RxTx: d.plcLink,
    doorsOpen: true,
    mcInserted: !s?.panel.plcMcRemoved,
    sb1232Installed: !s?.panel.plcSbRemoved,
  });
}

export function meta(s: SimState, rawKey: string): InfoMeta | null {
  let k = rawKey;
  if (k === 'ihand') k = 'im';
  const d = derive(s);
  const pm = panelMeta(s, k, d);
  if (pm) return pm;

  if (/^st\d+$/.test(k) || k === 'sel' || k === 'ses' || k === 'bcn') {
    const n = /^st/.test(k) ? Number(k.slice(2)) : s.n;
    const L = n < 9;
    const io = L ? ['I0.3', 'I0.4', 'I0.5'] : ['I0.6', 'I0.7', 'I1.0'];
    const num = L ? `I2.${n - 1}` : `I3.${n - 9}`;
    const x = s.sts[n - 1];
    if (k === 'sel') {
      return {
        title: `سلكتور الستيشن ${n}`,
        type: 'سلكتور 3 أوضاع HELP / RUN / STOP بكونتاكتات NO',
        job: 'HELP يطلب مساعدة، RUN وضع الشغل العادي، STOP يوقف.',
        from: '+24 فولت من كابل الستيشن (طرف 6)',
        to: `HELP ← ${io[0]} · STOP ← ${io[1]} · ورقم الستيشن ← ${num}`,
        state: ['HELP', 'RUN', 'STOP'][x.p],
      };
    }
    if (k === 'ses') {
      return {
        title: `طوارئ الستيشن ${n}`,
        type: 'زرار مشروم أحمر بقفل، دوّره عشان يفك',
        job: 'بيفتح سلسلة الأمان فيفصل K1.',
        from: 'سلسلة الأمان (أسلاك 1 و1 على النقطة NC)، والنقطة NO بتاخد 24 فولت (سلك 6)',
        to: `${io[2]} · ورقم الستيشن ← ${num}`,
        state: onoff(x.es, 'مضغوط', 'مفكوك'),
      };
    }
    if (k === 'bcn') {
      return {
        title: `لمبة الستيشن ${n}`,
        type: 'فلاشر برتقالي فوق العلبة',
        job: 'بتنوّر لما الستيشن يطلب أو يوقف.',
        from: 'من السلكتور أو الطوارئ عن طريق دايودات البوردة',
        to: '0 فولت',
        state: '',
      };
    }
    return {
      title: `ستيشن ${n}`,
      type: 'علبة محطة عليها طوارئ وسلكتور ولمبة',
      job: 'دوسة عادية تفتح الستيشن.',
      from: 'كابل 15 طرف من اللوحة',
      to: `${num} ومداخل الجانب ${io.join(' / ')}`,
      state: x.es ? 'طوارئ' : ['HELP', 'RUN', 'STOP'][x.p],
    };
  }

  const relayState = (rk: 'r1' | 'r2' | 'r3' | 'r4', outOn: boolean) => {
    if (s.panel.rPulled[rk]) return 'الريليه مخلوع من القاعدة';
    const mode = s.panel.rForce[rk];
    if (mode === 'on') return 'ساحب (إجبار يدوي ON)';
    if (mode === 'off') return 'فاصل (فصل يدوي OFF)';
    return onoff(outOn, 'ساحب', 'سايب');
  };

  const M: Record<string, [string, string, string, string, string, string]> = {
    sk: [
      'البريزة SK-1',
      'بريزة Venus VNS1D · 250 فولت 16 أمبير على سكة DIN',
      'بتغذي شاحن الكمبيوتر PC1 بـ 220 فولت عن طريق مسماري التوصيل (N شمال و L يمين).',
      'L1.3 من الريليه R1 (المتغذي من X1.L1) و N1 من الشريط X1 (مسمار N)',
      'فيشة الشاحن ← الكمبيوتر PC1',
      s.panel.plugOut
        ? 'الفيشة منزوعة من البريزة'
        : onoff(d.main && d.r1, 'فيها كهربا', 'مفيش كهربا'),
    ],
    pc: [
      'الكمبيوتر PC1',
      'HP Pro Mini (الواجهة الخلفية للخارج) · DisplayPort 1.4 و HDMI 2.1 و 3×USB-A و RJ-45 ومنفذ الباور',
      'بيستلم بيانات التشغيل من الـ PLC ويعرضها على شاشة العرض.',
      'شاحن HP الأصلي (منفذ Power الخلفي)',
      'السويتش SW-1 (RJ-45) وشاشة العرض (DisplayPort 1.4)',
      s.panel.pcOff
        ? 'مطفي يدوياً (Power OFF)'
        : s.panel.adpDcOut
          ? 'فيشة الشاحن 19.5V منزوعة'
          : onoff(d.pcPow, 'شغّال', 'مطفي'),
    ],
    sw: [
      'السويتش SW-1',
      'سويتش إيثرنت صناعي · 5 مداخل · تغذية 24V DC بفيشة إبرة (Barrel) من فوق',
      'بيوصل الكمبيوتر والـ PLC وشاشة سيمنز ببعض.',
      'كابل 24 فولت بفيشة إبرة من روزيتا X1 (+24 و 024)',
      'P5: PLC · P4: PC1 · P3: شاشة سيمنز · P1/P2: احتياطي',
      s.panel.swPowerOut
        ? 'فيشة الإبرة 24V منزوعة'
        : s.panel.swOff
          ? 'مطفي يدوياً (اختبار)'
          : onoff(d.swPow, 'شغّال (24V)', 'مطفي'),
    ],
    plg: [
      'فيشة الشاحن (Schuko)',
      'فيشة زاوية 220 فولت راكبة في البريزة SK-1',
      'بتوصل 220 فولت لكابل C13 الداخل لشاحن الكمبيوتر.',
      'بريزة SK-1',
      'كابل C13 ← شاحن HP',
      s.panel.plugOut ? 'مفصولة عن البريزة' : onoff(d.main && d.r1, 'فيها كهربا', 'مفيش'),
    ],
    adp: [
      'شاحن الكمبيوتر HP (G-2)',
      'شاحن HP الأصلي · دخل 220V (C13) وخرج DC 19.5V بفلتر Ferrite وفيشة زاوية',
      'بيحوّل 220 فولت لتيار مستمر لتشغيل الكمبيوتر PC1.',
      'كابل C13 من بريزة SK-1',
      'منفذ Power الخلفي في الكمبيوتر PC1',
      s.panel.c13Out
        ? 'كابل C13 مفصول من الشاحن'
        : s.panel.adpDcOut
          ? 'فيشة الخرج 19.5V منزوعة من الكمبيوتر'
          : onoff(d.adpPow, 'فيه كهربا 19.5V', 'مفيش كهربا'),
    ],
    cpw: [
      'كابل كهرباء الشاحن (C13 ↔ Schuko)',
      'كابل باور 3 أطراف: فيشة شوكو في البريزة وفيشة IEC C13 في الشاحن',
      'بيوصل كهرباء 220 فولت من البريزة SK-1 لشاحن HP.',
      'بريزة SK-1',
      'مدخل AC (IEC C13) في شاحن الكمبيوتر',
      s.panel.c13Out
        ? 'فيشة C13 منزوعة من الشاحن'
        : s.panel.plugOut
          ? 'فيشة الشوكو منزوعة من البريزة'
          : onoff(d.adpPow, 'فيه 220V', 'مفيش كهربا'),
    ],
    cswp: [
      'كابل تغذية السويتش (فيشة إبرة 24V)',
      'كابل أسود بفيشة إبرة (DC Barrel) راكبة في مدخل السويتش من فوق',
      'بيجيب 24 فولت من روزيتا X1 (+24 و 024) لتشغيل السويتش.',
      'روزيتا X1 (+24 و 024)',
      'مدخل الباور العلوي في السويتش SW-1',
      s.panel.swPowerOut ? 'فيشة الإبرة منزوعة من السويتش' : onoff(d.v, 'فيه 24 فولت', 'مفيش'),
    ],
    cusb: [
      'كابل ربط شاشة العرض',
      'كابل أبيض / محول موصل في منفذ الكمبيوتر الخلفي',
      'بيربط شاشة العرض بالكمبيوتر PC1.',
      'المنفذ الخلفي في PC1',
      'شاشة العرض',
      onoff(d.pcPow, 'شغال', 'مطفي'),
    ],
    ceth1: [
      'كابل شبكة الكمبيوتر (Cat6 RJ-45)',
      'كابل شبكة رمادي/أبيض بفيشتين RJ45 شفافتين',
      'بيوصل منفذ RJ-45 الخلفي في PC1 بمدخل 4 في السويتش SW-1.',
      'منفذ RJ-45 في PC1',
      'السويتش SW-1 (مدخل 4)',
      s.panel.eth1Out ? 'منزوع (مفصول)' : onoff(d.pcLink, 'متصل (Link ON)', 'لا يوجد اتصال'),
    ],
    ceth2: [
      'كابل شبكة الـ PLC (PROFINET P1)',
      'كابل شبكة أبيض بوصلة RJ45 · PROFINET',
      'بيوصل منفذ P1 أسفل الـ PLC بمدخل 5 في السويتش SW-1.',
      'الـ PLC · منفذ P1',
      'السويتش SW-1 (مدخل 5)',
      s.panel.eth2Out ? 'منزوع (مفصول)' : onoff(d.plcLink, 'متصل PROFINET', 'لا يوجد اتصال'),
    ],
    ceth3: [
      'كابل شاشة سيمنز (PROFINET)',
      'كابل شبكة أبيض بوصلة RJ45 معدي جوه الخرطوم الحلزوني لضهر الباب',
      'بيوصل مدخل 3 في السويتش SW-1 بمنفذ PROFINET X1 P1 في ضهر شاشة KTP400 على الباب.',
      'السويتش SW-1 (مدخل 3)',
      'ضهر شاشة سيمنز KTP400 (منفذ X1 P1)',
      s.panel.eth3Out ? 'منزوع (مفصول)' : onoff(d.hmiLink, 'متصل بالـ HMI', 'لا يوجد اتصال'),
    ],
    chmi24: [
      'سلكين باور شاشة سيمنز (24V DC)',
      'سلكين (+24 و 024) معديين جوه الخرطوم الحلزوني إلى فيشة DC24V X80',
      'بيغذّوا شاشة سيمنز KTP400 بجهد 24 فولت مستمر من اللوحة.',
      'توزيع 24V من روزيتا X1 (+24 و 024)',
      'ضهر شاشة KTP400 (فيشة DC24V X80)',
      onoff(d.v, '24V DC شغّال', 'مفيش تغذية 24V'),
    ],
    cdp: [
      'كابل شاشة العرض (DisplayPort)',
      'كابل / محول DisplayPort أبيض موصل مباشرة بمنفذ DP 1.4 الخلفي',
      'بينقل صورة بيانات الإنتاج من الكمبيوتر PC1 لشاشة العرض.',
      'منفذ DisplayPort 1.4 في PC1',
      'شاشة العرض',
      s.panel.dpOut ? 'منزوع من منفذ DP 1.4' : onoff(d.pcPow, 'ينقل صورة للشاشة', 'لا توجد إشارة'),
    ],
    cpwr: [
      'كابل التغذية الرئيسية 220V (جلاند علوي #2)',
      'كابل رمادي 3 أطراف (L أحمر · N أزرق · PE أصفر/أخضر)',
      'بيدخل تغذية 220V للوحة عبر جلاند #2 فوق وبيوصل على أول روزيتات L و N و PE في X1، ومنها نازل لمفتاح الفصل الرئيسي وراجع متوزع على L1 (×4) و N1 (×4).',
      'مصدر الكهربا الرئيسي (بره اللوحة)',
      'روزيتا X1 (أطراف L · N · PE من فوق)',
      'متصل 220V',
    ],
    cdisp: [
      'كابل فيشة شاشة العرض النتاية (جلاند علوي #1)',
      'كابل 2 طرف (L1 و N1) طالع من جلاند #1 لفيشة نتاية أعلى اللوحة (بدون إيرث)',
      'بياخد الفاز L1 والنيوترال N1 من روزيتات التوزيع على X1 ويطلّعهم عبر جلاند #1 لفيشة شاشة العرض.',
      'روزيتا X1 (أعلى L1#2 و N1#2)',
      'فيشة نتاية (شاشة العرض) أعلى اللوحة',
      onoff(d.main, '220V واصل لشاشة العرض', 'مفصول من المفتاح الرئيسي'),
    ],
    cmot: [
      'كابل خرج الإنفرتر للموتور (جلاند علوي #3)',
      'كابل 3 أطراف (U · V · W) من خرج الإنفرتر إلى الموتور (بدون إيرث)',
      'بياخد التلات فازات U و V و W من الإنفرتر تحت لأسفل روزيتا X1، ويطلع من أعلى X1 عبر جلاند #3 لموتور الكاروسيل.',
      'روزيتا X1 (أعلى U · V · W)',
      'موتور الكاروسيل 1M5 (بره اللوحة)',
      onoff(d.run, `شغّال (${s.iv.hz.toFixed(1)} Hz)`, 'واقف'),
    ],
    cdoor: [
      'مفتاح الفصل الرئيسي EMAS 20A',
      'مفتاح دوار أحمر متركب في الجنب اليمين بـ 4 أطراف (L, N داخل و N1, L1 خارج)',
      'بيستقبل L و N من أسفل X1 عبر المجرى، وبيرجّع N1 و L1 من المجرى العلوي ليدخلوا من أعلى روزيتا X1.',
      'روزيتا X1 (أسفل L و N)',
      'N1 و L1 إلى أعلى روزيتا X1',
      onoff(s.main, 'ON (موصل N1 و L1)', 'OFF (فاصل)'),
    ],
    main: [
      'المفتاح الرئيسي 1S0 (EMAS 20A)',
      'مفتاح فصل أحمر متركب في الجنب اليمين',
      'بيستقبل L و N من أسفل روزيتا X1 ويرجّع N1 و L1 من المجرى العلوي ليدخلوا من أعلى X1 لتوزيع الكهربا.',
      'أسفل روزيتا X1 (L و N)',
      'أعلى روزيتا X1 (N1 و L1)',
      onoff(s.main, 'ON', 'OFF'),
    ],
    psu: [
      'الباور سبلاي G-1',
      'Mean Well EDR-120-24 · دخل 100-240V AC · خرج 24V DC 5A',
      'بيحوّل 220 فولت لـ 24 فولت.',
      'L1 و N1',
      '+24V و 024V للـ PLC والشاشة ودايرة الأمان',
      s.panel.psuOff ? 'مطفي (اختبار)' : onoff(d.psu, `DC OK (${s.panel.psuVolts.toFixed(1)}V)`, 'مفيش خرج'),
    ],
    cm: ['موديول الاتصال CM 1241', 'Siemens CM 1241 RS485', 'بيضيف للـ PLC منفذ اتصال تسلسلي RS485.', 'من الـ CPU على الشمال', 'أجهزة بتتكلم RS485', 'موديول اتصال اختياري'],
    sm: [
      'وحدة التوسعة SM 1221 DC',
      'Siemens SIMATIC S7-1200 · SM 1221 DC (DI 16 × 24VDC)',
      'موديول توسعة 16 مدخل ديجيتال (24V DC) راكب جنب الـ CPU 1215C لقراءة أرقام الـ 16 ستيشن.',
      'إشارات أرقام الستيشنات 24V من روزيتا X1',
      'DI a (I2.0–I2.7): ستيشن 1 لـ 8 · DI b (I3.0–I3.7): ستيشن 9 لـ 16',
      onoff(d.v, '16 مدخل 24V جاهزة', 'طافي (مفيش 24V)'),
    ],
    plc: [
      'الـ PLC',
      'Siemens SIMATIC S7-1200 · CPU 1215C DC/DC/RLY + التوسعة SM 1221 DC',
      'العقل: بيقرا المداخل I0.0–I1.5 ويشغّل مخارج الريليه Q0.0–Q1.1 ويبعت أمر سرعة 0–10V من كارت SB 1232 AQ للإنفرتر، ومعاه التوسعة SM 1221 لـ 16 مدخل (I2.0–I3.7).',
      'المداخل I0.0 لـ I1.0 من K1 والحساسات والستيشنات · تغذية 24V من X1',
      'Q0.0–Q0.7 للريليهات واللمبات والجرس · SB 1232 AQ للإنفرتر · PROFINET P1 للسويتش',
      !d.v
        ? 'طافي (مفيش 24V)'
        : s.panel.plcMcRemoved
          ? 'ERROR / MAINT (كارت MC X50 منزوع)'
          : s.panel.plcStop
            ? 'STOP (متوقف يدوياً)'
            : `RUN · SB 1232 AQ: ${d.aqVolts.toFixed(2)}V (${d.aqRaw})`,
    ],
    inv: [
      'الإنفرتر INV-1',
      'Siemens SINAMICS V20 · 0.75kW · دخل فاز واحد 230V · خرج 3 فاز 4.2A',
      'بيشغّل موتور الكاروسيل ويتحكم في سرعته (تقدر تضغط على M و OK والأسهم لتغيير البارامترات P0700/P1000 أو الوضع اليدوي).',
      'كهربا من F1 و K1 · أمر تشغيل من R2 (طرف 8 و13) · سرعة 0-10V من الـ PLC (طرف 2 و5)',
      'U · V · W للموتور',
      s.f === 'inv' ? 'عطل F1' : onoff(d.run, `شغّال (${s.iv.hz.toFixed(1)} Hz)`, 'واقف'),
    ],
    k1: [
      'الكونتاكتور K1',
      'كونتاكتور Eaton DILM9-10 ملف 24 فولت DC، 9 أمبير، 3 أقطاب + كونتاكت مساعد 13-14 (في المانوال 2K1)',
      'بيسحب بالستارت ويمسك نفسه طول ما سلسلة الأمان مقفولة.',
      'الملف من سلسلة الأمان والزرار الأخضر',
      'يوصّل الفاز للإنفرتر ويبلّغ I0.0',
      s.panel.kForce ? 'ساحب (اختبار يدوي PLUNGER)' : onoff(d.k, 'ساحب', 'سايب'),
    ],
    f1: [
      'فيوز F1',
      'حامل فيوز Mersen CMC101 (10×38 · 32A 690V)',
      'في المحاكي: فيوز الإنفرتر 1Q5 (خرطوشة 20A).',
      'L1',
      'K1 ثم الإنفرتر',
      s.panel.f1Open ? 'الحامل مفتوح (الخرطوشة مفصولة)' : onoff(d.f1, 'سليم', 'فاصل'),
    ],
    f2: [
      'فيوز F2',
      'حامل فيوز Mersen CMC101 (10×38 · 32A 690V)',
      'في المحاكي: فيوز الـ 24 فولت 1Q2.',
      '+24V من الباور سبلاي',
      'دايرة التحكم',
      s.panel.f2Open ? 'الحامل مفتوح (الخرطوشة مفصولة)' : onoff(d.f2, 'سليم', 'فاصل'),
    ],
    r1: ['ريليه R1', 'ريليه Schneider RSL1PVBU رفيع 24V 6A', 'تشغيل الكمبيوتر.', 'Q0.0', '220 فولت للكمبيوتر PC-1', relayState('r1', d.r1)],
    r2: ['ريليه R2', 'ريليه Schneider RSL1PVBU رفيع 24V 6A', 'أمر تشغيل الإنفرتر.', 'Q0.1', 'أطراف 8 و13 في الإنفرتر', relayState('r2', d.r2)],
    r3: ['ريليه R3', 'ريليه Schneider RSL1PVBU رفيع 24V 6A', 'ريليه الصف اليمين كله: بيدّي الكهربا لستيشنات اليمين ولمبة الجنب اليمين.', 'Q0.5', 'ستيشنات اليمين + لمبة الجنب', relayState('r3', d.right)],
    r4: ['ريليه R4', 'ريليه Schneider RSL1PVBU رفيع 24V 6A', 'ريليه الصف الشمال كله: بيدّي الكهربا لستيشنات الشمال ولمبة الجنب الشمال.', 'Q0.6', 'ستيشنات الشمال + لمبة الجنب', relayState('r4', d.left)],
    x1: ['ترمنالات X1', 'روزتة ترمنالات مجمعة بالكامل فوق (رمادي إشارات، أزرق نيوترال، أخضر/أصفر أرضي)', 'نقطة التجميع الوحيدة بين الكابلات الخارجة من فوق وأجهزة اللوحة.', 'الكابلات العلوية (#1–#10)', 'الـ PLC والريليهات والتغذية والسويتش', ''],
    sock: ['بريزة القضيب SK-1', 'بريزة DIN 220 فولت بلمبة بيان', 'بتغذي شاحن الكمبيوتر.', '220 فولت عن طريق R1', 'شاحن الكمبيوتر', onoff(d.v, 'فيها كهربا', 'مفيش')],
    hh: ['زرار الرئيسية ⌂', 'شاشة لمس Siemens KTP400', 'يرجّعك للشاشة الرئيسية.', '', '', ''],
    hS: ['زرار الإعدادات ⚙', 'شاشة لمس Siemens KTP400', 'يفتح الإعدادات والدخول بكلمة السر (1234).', '', '', ''],
    hT: ['زرار التارجت', 'شاشة لمس Siemens KTP400', 'يفتح شاشة التارجت: المطلوب والمتعمل والفرق.', '', '', ''],
    hr: ['زرار Reset Target', 'شاشة لمس Siemens KTP400', 'ريست: بيصفّر العدّاد وأوقات وقوف الستيشنات.', '', '', ''],
    hL: ['زرار Login', 'شاشة لمس Siemens KTP400', 'دخول الأدمن بالباسورد (1234).', '', '', ''],
    fk1: ['زرار F1', 'شاشة لمس Siemens KTP400', 'يرجّع للرئيسية.', '', '', ''],
    fk2: ['زرار F2', 'شاشة لمس Siemens KTP400', 'يفتح شاشة السرعة (زمن اللفة بالدقيقة).', '', '', ''],
    fk3: ['زرار F3', 'شاشة لمس Siemens KTP400', 'زرار وظائف إضافي.', '', '', ''],
    fk4: ['زرار F4', 'شاشة لمس Siemens KTP400', 'زرار وظائف إضافي.', '', '', ''],
    hmi: ['شاشة اللمس KTP400', 'Siemens SIMATIC KTP400 Basic', 'شاشة الكاروسيل: ضبط زمن اللفة والتارجت ومتابعة الإنتاج.', '24 فولت من الباور سبلاي · كابل Profinet', 'أوامر للـ PLC', onoff(d.v)],
    start: [
      'الزرار الأخضر (ستارت 2S1.3)',
      'زرار ضغط بلمبة 24V وكونتاكت Schneider ZA2EE101 (.3-.4 NO)',
      'بياخد سلك 10 من الإيمرجنسي (بعد دايرة الحبل) ويلقّط الكونتاكتور K1 عبر سلك 9.',
      'نقطة 2 بالإيمرجنسي (سلك 10)',
      'ملف الكونتاكتور K1.A1 (سلك 9)',
      d.k ? 'K1 ساحب (اللمبة منورة)' : 'في الانتظار',
    ],
    es: [
      'طوارئ باب اللوحة (2S1.2)',
      'مشروم أحمر بكونتاكت Schneider ZA2EE102 (.1-.2 NC)',
      'متوصل في سلسلة دايرة الحبل: لو اتضغط يفتح السلسلة ويفصل الكونتاكتور K1 فوراً.',
      'دايرة الحبل من اللوحة (سلك 11)',
      'ستارت 3 NO وملف K1 (سلك 10)',
      onoff(s.es, 'مضغوط (مفتوح NC)', 'مفكوك (موصل NC)'),
    ],
    mot: ['موتور الكاروسيل 1M5', 'موتور 3 فاز بجيربوكس وترس', 'بيسحب العربيات بالجنزير.', 'U · V · W من الإنفرتر', 'الترس والجنزير', onoff(d.run, 'بيلف', 'واقف')],
    chain: ['الجنزير', 'جنزير سحب العربيات', 'بينقل الحركة من ترس الموتور لكل العربيات.', 'ترس الموتور', 'العربيات', s.f === 'chain' && !s.hidden ? 'مقطوع' : ''],
    cart: ['عربية الكاروسيل', 'بورد تجميع عليه فتحات المواسير', 'بتلف على الخط قدام الستيشنات.', 'الجنزير', '', onoff(d.move, 'ماشية', 'واقفة')],
    liml: ['حبل الشمال (طوارئ)', 'سويتش طوارئ بحبل Pull-cord في سلسلة الأمان (X1: 11/12/13)', 'لو الحبل اتشد يفصل الأمان ويوقف الخط.', 'سلسلة الأمان', 'طوارئ الباب ثم K1', onoff(s.liml, 'مشدود (فاصل)', 'عادي')],
    limr: ['حبل اليمين (طوارئ)', 'سويتش طوارئ بحبل Pull-cord في سلسلة الأمان (X1: 11/12/13)', 'لو الحبل اتشد يفصل الأمان ويوقف الخط.', 'سلسلة الأمان', 'طوارئ الباب ثم K1', onoff(s.limr, 'مشدود (فاصل)', 'عادي')],
    cnt: ['سنسور العد', 'ليميت سويتش بذراع وعجلة', 'العربية بتخبط في الذراع وهي معدّية فيعد للـ PLC على I0.2.', '24 فولت من الباور سبلاي', 'مدخل PLC I0.2', limHit(s.pos) && d.v ? 'مضغوط (عربية قدامه)' : 'مفتوح'],
    tower: ['برج الإشارة', 'أحمر / أصفر / أخضر وجرس', 'بيوضّح حالة الخط.', 'Q0.2 أحمر · Q0.3 أخضر · Q0.4 أصفر · Q0.7 جرس', '0 فولت', ''],
    bl: ['لمبة الشمال', 'فلاشر برتقالي', 'بتنوّر لطلب من ستيشنات الشمال.', 'R4 / سلك 24', '', onoff(d.left, 'منوّرة', 'طافية')],
    br: ['لمبة اليمين', 'فلاشر برتقالي', 'بتنوّر لطلب من ستيشنات اليمين.', 'R3 / سلك 23', '', onoff(d.right, 'منوّرة', 'طافية')],
    tv: ['شاشة الإنتاج', 'تلفزيون عرض بيانات الإنتاج', 'بتعرض التارجت والمتعمل وحالة الخط وعداد وقوف كل ستيشن.', 'HDMI من الكمبيوتر · 220 فولت', '', ''],
    cont: ['كونتاكتات العلبة', 'CUMIK ZB2-BE101: السلكتور نقطتين NO (HELP وSTOP)، والطوارئ NC و NO', 'NC الطوارئ في سلسلة الأمان، والباقي بياخد 24 فولت من سلك 6.', 'سلك 6 (+24V)', 'الروزيتات على البوردة', ''],
    pcb: ['بوردة الستيشن', 'بوردة فيها روزيتات خضرا ودايودات 1N4007', 'بتجمّع إشارات STOP وHELP والطوارئ وتمنع رجوعها.', 'كونتاكتات العلبة والعلب السابقة', 'كابل الـ PLC واللمبة', ''],
    open: ['غطا العلبة', 'غطاء علبة المحطة', 'دوسة تفتح العلبة أو تقفلها.', '', '', ''],
    prev: ['الستيشن اللي قبله', 'تنقل سريع', '', '', '', ''],
    next: ['الستيشن اللي بعده', 'تنقل سريع', '', '', '', ''],
    up: ['زرار السرعة ▲', 'في الإنفرتر V20', '', '', '', `${s.spd}%`],
    dn: ['زرار السرعة ▼', 'في الإنفرتر V20', '', '', '', `${s.spd}%`],
    openDoor: [
      'وش اللوحة (باب لوحة التحكم)',
      'لوحة الكهرباء الرئيسية للكاروسيل',
      'اضغط عليه عشان تفتح واجهة باب اللوحة (مفتاح الفصل، الستارت، الطوارئ، وشاشة اللمس).',
      'تحت شاشة الإنتاج',
      'باب اللوحة ثم جوه اللوحة',
      onoff(d.main, 'الكهربا واصلة', 'مقفولة'),
    ],
    openPanel: [
      'افتح اللوحة',
      'فتح باب لوحة التحكم',
      'اضغط عليه لفتح اللوحة والدخول على الأسلاك والمكونات جوه اللوحة.',
      'على وش اللوحة',
      'جوه اللوحة (PLC والإنفرتر والروزيتات)',
      onoff(d.main, 'الكهربا واصلة', 'مقفولة'),
    ],
  };

  const gm = /^gland(Top|Bot)(\d+)$/.exec(k);
  if (gm) {
    const isTop = gm[1] === 'Top';
    const num = gm[2];
    return {
      title: `جلاند PG ${isTop ? 'علوي' : 'سفلي'} #${num}`,
      type: `جلاند دخول/خروج كابلات رمادي ${isTop ? 'بسقف اللوحة' : 'بقاع اللوحة'}`,
      job: 'منتظر تحديد الكابل وتفاصيل أطرافه في الخطوة الجاية.',
      from: isTop ? 'أعلى اللوحة' : 'أسفل اللوحة',
      to: 'جوه اللوحة',
      state: 'جاهز للتوصيل',
    };
  }

  const entry = M[k];
  if (!entry) return null;
  return {
    title: entry[0],
    type: entry[1],
    job: entry[2],
    from: entry[3],
    to: entry[4],
    state: entry[5],
  };
}
