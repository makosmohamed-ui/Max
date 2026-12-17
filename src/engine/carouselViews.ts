import { PART_PHOTOS, PC_REAL_PHOTOS, partImage } from '../assets/mediaMap';
import {
  epos,
  PANEL_K,
  PWL_CACHE,
  PXA,
  X1X,
  XL,
} from '../data/panelData';
import { ktp400RearSvg, schneiderContactSvg } from '../data/doorBackSvg';
import { fuseFaceSvg } from '../data/fuseFaceSvg';
import { k1FaceSvg } from '../data/k1FaceSvg';
import { plcFaceSvg, sm1221ExpansionSvg } from '../data/plcFaceSvg';
import { psuFaceSvg } from '../data/psuFaceSvg';
import { rslFaceSvg } from '../data/rslFaceSvg';
import type { DerivedState, SimState, SimViewId } from '../types/sim';
import { cmn, ivLcd, limHit, wlive } from './carouselLogic';

export interface SimViewDef {
  w: number;
  h: number;
  draw: (s: SimState, d: DerivedState, camW: number) => string;
  box: (k: string) => [number, number, number, number] | null;
}

export const SIM_SVG_DEFS = `<defs>
  <linearGradient id="plastic" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4f6f7"/><stop offset="1" stop-color="#b6c0c6"/></linearGradient>
  <linearGradient id="dark" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4b5563"/><stop offset="1" stop-color="#1f2937"/></linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f1f5f9"/><stop offset=".5" stop-color="#94a3b8"/><stop offset="1" stop-color="#dbe3ea"/></linearGradient>
  <linearGradient id="copper" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#b45309"/><stop offset=".45" stop-color="#f59e0b"/><stop offset="1" stop-color="#92400e"/></linearGradient>
  <radialGradient id="redg" cx=".35" cy=".3"><stop stop-color="#fb7185"/><stop offset="1" stop-color="#b91c1c"/></radialGradient>
</defs>`;

const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const T = (x: number, y: number, t: string | number, z = 13, c = '') =>
  `<text x="${x}" y="${y}" class="${c}" style="font-size:${z}px">${t}</text>`;
const TX = (x: number, y: number, t: string, z: number, c = '#111') =>
  `<text x="${x}" y="${y}" style="font:800 ${z}px sans-serif;text-anchor:middle;direction:ltr;fill:${c}">${t}</text>`;
const R = (x: number, y: number, w: number, h: number, f: string, e = '', r = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const C = (x: number, y: number, r: number, f: string, e = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const glow = (c: string) => `style="filter:drop-shadow(0 0 14px ${c})"`;
const screw = (x: number, y: number, r = 6) =>
  C(x, y, r, 'url(#metal)', 'stroke="#64748b"') +
  `<path d="M${x - r * 0.6} ${y + r * 0.4}l${r * 1.2} ${-r * 0.8}" stroke="#334155" stroke-width="1.6"/>`;
const led = (x: number, y: number, on: boolean, c = '#4ade80', r = 5) =>
  C(x, y, r, on ? c : '#1f2937', on ? glow(c) : '');
const body = (x: number, y: number, w: number, h: number, f = 'url(#plastic)') =>
  R(x + 5, y + 7, w, h, '#000', 'opacity=".35"') +
  R(x, y, w, h, f, 'stroke="#64748b"') +
  R(x + 3, y + 3, w - 6, 6, '#fff', 'opacity=".2"', 3);
const part = (s: SimState, k: string, inner: string, label?: string) =>
  `<g class="tap ${s.down === k ? 'down' : ''}" data-k="${k}" role="button" tabindex="0" aria-label="${label || k}">${inner}</g>`;
const mush = (x: number, y: number, r: number, down: boolean) =>
  C(x, y, r * 1.5, '#facc15', 'stroke="#a16207" stroke-width="2"') +
  C(x, y + r * 0.18, r * (down ? 0.82 : 1), '#7f1d1d') +
  C(x, y + (down ? r * 0.08 : -r * 0.18), r * (down ? 0.8 : 0.95), 'url(#redg)') +
  `<path d="M${x - r * 0.45} ${y - r * 0.3}a${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.85} ${-r * 0.25}m${r * 0.12} ${r * 0.45}a${r * 0.55} ${r * 0.55} 0 0 1 ${-r * 0.85} ${r * 0.3}" fill="none" stroke="#fff" stroke-width="${r * 0.1}"/>`;
const beacon = (t: number, x: number, y: number, w: number, on: boolean) =>
  R(x - w / 2, y, w, w * 0.2, '#111827') +
  `<path d="M${x - w * 0.42} ${y}v${-w * 0.28}q${w * 0.42} ${-w * 0.34} ${w * 0.84} 0v${w * 0.28}z" fill="${on ? '#fb923c' : '#7c4a1e'}" ${on ? glow('#fb923c') : ''}/>` +
  (on
    ? `<path d="M${x - w * 0.25 + ((t % 800) / 800) * w * 0.5} ${y - 2}v${-w * 0.34}" stroke="#fff7ed" stroke-width="${w * 0.09}" opacity=".85"/>`
    : '');
const selector = (x: number, y: number, r: number, p: number) =>
  C(x, y, r, 'url(#metal)') +
  C(x, y, r * 0.76, '#111827') +
  `<g transform="rotate(${(p - 1) * 45} ${x} ${y})">` +
  R(x - r * 0.2, y - r * 0.95, r * 0.4, r * 1.65, '#1f2937', 'stroke="#64748b"', r * 0.18) +
  R(x - r * 0.05, y - r * 0.88, r * 0.1, r * 0.6, '#f8fafc', '', 1) +
  '</g>';
const GT = (x: number, y: number, sc: number, inner: string) =>
  `<g transform="translate(${x} ${y}) scale(${sc})">${inner}</g>`;
const slv = (x: number, y: number, t: string) => {
  const h = t.length * 4.4 + 6;
  return (
    `<rect x="${x - 5.5}" y="${y - h / 2}" width="11" height="${h}" rx="1.5" fill="#fff" stroke="#9ca3af" stroke-width=".6"/>` +
    `<text transform="rotate(-90 ${x} ${y})" x="${x}" y="${y + 2.6}" style="font:700 7px sans-serif;text-anchor:middle;fill:#111;direction:ltr">${t}</text>`
  );
};
const slvScaled = (x: number, y: number, t: string, q: number) => {
  const hh = (t.length * 4.4 + 6) * q;
  const ww = 11 * q;
  return (
    `<rect x="${x - ww / 2}" y="${y - hh / 2}" width="${ww}" height="${hh}" rx="1.5" fill="#fff" stroke="#9ca3af" stroke-width=".5"/>` +
    `<text transform="rotate(-90 ${x} ${y})" x="${x}" y="${y + 2.6 * q}" style="font:700 ${7 * q}px sans-serif;text-anchor:middle;fill:#111;direction:ltr">${t}</text>`
  );
};
const wire = (t: number, p: string, c: string, on: boolean) =>
  `<path class="w ${on ? 'on' : ''}" style="--c:${c};stroke-dashoffset:${-(t / 40) % 13}" d="${p}"/>`;

// Track geometry
const TR = { cx: 400, top: 540, bot: 1220, r: 125 };
function onTrack(u: number): [number, number] {
  const { cx, top, bot, r } = TR;
  const S = bot - top;
  const A = Math.PI * r;
  const P = 2 * S + 2 * A;
  let a = (((u % 1) + 1) % 1) * P;
  if (a < S) return [cx + r, top + a];
  a -= S;
  if (a < A) {
    const t = a / r;
    return [cx + r * Math.cos(t), bot + r * Math.sin(t)];
  }
  a -= A;
  if (a < S) return [cx - r, bot - a];
  a -= S;
  const t = Math.PI + a / r;
  return [cx + r * Math.cos(t), top + r * Math.sin(t)];
}

function ropeSw(
  s: SimState,
  k: string,
  sy: number,
  rx: number,
  dir: number,
  on: boolean,
  lab: string,
): string {
  const dy = sy - 236;
  const pc = on ? 1 : 0;
  const bow = rx - dir * 52 * pc;
  const ry = sy + 14 + 3 * pc;
  const y0 = ry + 7;
  const g =
    `<g transform="translate(${rx} ${ry}) scale(${dir > 0 ? -0.5 : 0.5} .5) translate(-190 -45)">` +
    partImage('pull') +
    `<rect x="119" y="${(-14 * pc).toFixed(1)}" width="28" height="${(14 * pc + 11).toFixed(1)}" rx="9" fill="#0b0b0b" opacity="${pc.toFixed(2)}"/>` +
    `<circle cx="100" cy="96" r="5" fill="${on ? '#ef4444' : '#22c55e'}" stroke="#0b0b0b" stroke-width="2"/></g>`;
  const y1 = 480 + dy;
  const y2 = 700 + dy;
  const y3 = 810 + dy;
  const y4 = 920 + dy;
  const y5 = 1140 + dy;
  const y6 = 1260 + dy;
  const d = `M${rx} ${y0}V${y1}V${y2}Q${bow} ${y3} ${rx} ${y4}V${y5}V${y6}`;
  return part(
    s,
    k,
    R(rx - 14, y0, 28, 1060, 'transparent') +
      `<path d="${d}" fill="none" stroke="#d6a86b" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="#92400e" stroke-width="3.5" stroke-dasharray="4 4" opacity=".5"/>` +
      [y1, y2, y4, y5]
        .map((y) => C(rx, y, 5, 'none', 'stroke="#94a3b8" stroke-width="3"'))
        .join('') +
      `<path d="M${rx} ${y6}l-6 5 12 5-12 5 12 5-12 5 6 5" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>` +
      C(rx, 1302 + dy, 6, 'url(#metal)', 'stroke="#64748b"') +
      g,
    lab,
  );
}

function tvScr(s: SimState, d: DerivedState): string {
  let o = R(230, 30, 340, 180, '#020617', 'stroke="#475569" stroke-width="5"');
  if (!d.v) return o + T(400, 125, 'الشاشة طافية', 16, 'm');
  if (!d.pcPow || s.panel.dpOut) {
    return (
      o +
      R(240, 40, 320, 160, '#0f172a', '', 2) +
      T(400, 112, 'No Signal · لا توجد إشارة', 15, 'l') +
      T(400, 138, s.panel.dpOut ? 'كابل DisplayPort مفصول من PC1' : 'الكمبيوتر PC1 مفصول عن الكهرباء', 11, 'm')
    );
  }
  o +=
    R(240, 40, 320, 160, '#e2e8f0', '', 2) +
    R(240, 40, 320, 22, '#7f1d1d', '', 0) +
    T(290, 56, 'Production', 13, 'l');
  if (!d.pcLink || !d.plcLink) {
    o +=
      R(420, 43, 134, 16, '#f59e0b', '', 3) +
      T(487, 55, '⚠ NO LAN LINK', 10, 'k l');
  }
  [
    ['Target', s.tgt],
    ['Actul', s.count],
    ['Diffrence', s.count - s.tgt],
  ].forEach((a, i) => {
    const x = 246 + i * 78;
    o +=
      R(x, 66, 74, 40, '#fce7f3', 'stroke="#9d174d"', 2) +
      T(x + 37, 79, a[0], 10, 'k l') +
      T(x + 37, 100, a[1], 18, 'k l');
  });
  o +=
    R(480, 108, 76, 16, d.move ? '#16a34a' : '#dc2626', '', 2) +
    T(518, 120, d.move ? 'Run' : 'Stop', 12, 'l');
  for (let i = 0; i < 16; i++) {
    const x = 256 + (i % 8) * 38;
    const y = i < 8 ? 142 : 176;
    const tt = Math.floor((s.stt || [])[i] || 0);
    o +=
      T(x, y, `${Math.floor(tt / 60)}:${String(tt % 60).padStart(2, '0')}`, 10, 'k l') +
      T(x, y + 13, String(i + 1).padStart(2, '0'), 12, 'k l');
  }
  return o;
}

function hmiScr(s: SimState, d: DerivedState): string {
  if (!d.v) return R(113, 368, 234, 130, '#0b1220', '', 2);
  const sc = s.hs || 'home';
  const title =
    sc === 'home'
      ? 'KOOSHA'
      : sc === 'set'
        ? s.adm
          ? 'Settings · Admin'
          : 'Login'
        : sc === 'spd'
          ? 'Speed'
          : 'Target';
  let o = R(113, 368, 234, 130, '#e8f1f6', '', 2) + R(113, 368, 234, 22, '#0e7490', '', 0) + T(230, 384, title, 13, 'l');
  if (!d.hmiLink || !d.plcLink) {
    o += R(118, 371, 68, 16, '#f59e0b', '', 3) + T(152, 382, 'NO PLC', 9, 'k l');
  }
  const back = part(
    s,
    'hh',
    R(300, 472, 36, 22, '#475569', '', 4) + T(318, 488, '⌂', 14, 'l'),
    'الرئيسية',
  );
  if (sc === 'home') {
    o +=
      T(230, 432, 'Carousel', 17, 'k l') +
      C(140, 480, 14, '#dc2626') +
      part(
        s,
        'hT',
        C(230, 480, 14, '#2563eb') +
          R(221, 473, 18, 3, '#fff', '', 1) +
          R(221, 479, 18, 3, '#fff', '', 1) +
          R(221, 485, 18, 3, '#fff', '', 1),
        'تارجت',
      ) +
      part(s, 'hS', R(298, 466, 36, 28, '#38bdf8', '', 3) + T(316, 486, '⚙', 17, 'l'), 'إعدادات');
  }
  if (sc === 'spd') {
    o +=
      T(145, 415, 'Task time', 11, 'k l') +
      part(
        s,
        'kpS',
        R(190, 398, 112, 22, '#fff', 'stroke="#0e7490" stroke-width="2"', 4) +
          T(246, 414, `${(s.spd * 0.0576).toFixed(2)} MIN`, 12, 'k l'),
        'اكتب الزمن',
      ) +
      T(230, 445, `Speed ${s.spd}% · ${(s.spd / 2).toFixed(1)} Hz`, 12, 'k l') +
      back;
  }
  if (sc === 'set' && !s.adm) {
    o +=
      T(150, 413, 'User', 11, 'k l') +
      R(190, 398, 120, 22, '#fff', 'stroke="#64748b"', 4) +
      T(250, 414, 'Admin', 12, 'k l') +
      T(150, 441, 'Password', 11, 'k l') +
      part(
        s,
        'hL',
        R(190, 426, 120, 22, '#fff', 'stroke="#0e7490" stroke-width="1.5"', 4) +
          T(250, 442, '••••', 12, 'k l'),
        'إدخال كلمة السر',
      ) +
      part(s, 'hL', R(125, 472, 150, 22, '#16a34a', '', 4) + T(200, 488, 'Login', 12, 'l'), 'دخول') +
      back +
      (s.pwBad ? T(230, 462, 'Wrong password', 10, 'k l') : '');
  }
  if (sc === 'set' && s.adm) {
    o +=
      T(145, 415, 'Target', 11, 'k l') +
      part(
        s,
        'kpT',
        R(190, 398, 112, 22, '#fff', 'stroke="#0e7490" stroke-width="2"', 4) +
          T(246, 414, s.tgt, 12, 'k l'),
        'اكتب التارجت',
      ) +
      T(230, 445, '(إعدادات الأدمن)', 10, 'k l') +
      part(s, 'hr', R(125, 472, 150, 22, '#16a34a', '', 4) + T(200, 488, 'Reset Target', 12, 'l'), 'ريست') +
      back;
  }
  if (sc === 'tgt') {
    [
      ['Target', s.tgt],
      ['Actul', s.count],
      ['Diffrence', s.count - s.tgt],
    ].forEach((a, i) => {
      const y = 394 + i * 26;
      o +=
        T(150, y + 16, a[0], 11, 'k l') +
        (i === 0
          ? part(
              s,
              'kpT',
              R(190, y, 120, 22, '#fff', 'stroke="#0e7490" stroke-width="2"', 5) +
                T(250, y + 16, a[1], 14, 'k l'),
              'اكتب التارجت',
            )
          : R(190, y, 120, 22, '#fff', 'stroke="#64748b"', 5) + T(250, y + 16, a[1], 14, 'k l'));
    });
    o += back;
  }
  if (s.kp) {
    const dispVal = s.kp.t === 'pw' ? '•'.repeat(s.kp.v.length) : s.kp.v;
    o +=
      R(113, 368, 234, 130, '#e8f1f6', '', 2) +
      R(120, 372, 220, 20, '#fff', 'stroke="#0e7490" stroke-width="1.5"', 3) +
      T(230, 387, `${dispVal}|`, 13, 'k l');
    const keys = [
      ['7', '8', '9', 'kb'],
      ['4', '5', '6', 'kx'],
      ['1', '2', '3', 'ke'],
      ['0', '.'],
    ];
    keys.forEach((r, ri) =>
      r.forEach((c, ci) => {
        const x = 122 + ci * 56;
        const y = 396 + ri * 25;
        const lab = c === 'kb' ? '⌫' : c === 'kx' ? 'Esc' : c === 'ke' ? '↵' : c;
        const key = c.length > 1 ? c : `kd${c}`;
        o += part(
          s,
          key,
          R(x, y, 52, 22, c === 'ke' ? '#16a34a' : '#cbd5e1', 'stroke="#64748b"', 3) +
            T(x + 26, y + 16, lab, 12, c === 'ke' ? 'l' : 'k l'),
          'مفتاح',
        );
      }),
    );
  }
  return o;
}

const fkeys = (s: SimState) =>
  [0, 1, 2, 3]
    .map((i) =>
      part(s, `fk${i + 1}`, R(118 + i * 31, 522, 26, 22, '#fff', 'opacity=".05"', 2), `F${i + 1}`),
    )
    .join('');

function renderDoorFace(s: SimState, d: DerivedState, showOpenBtn = true): string {
  // Cabinet frame + door metal surface
  let o =
    R(28, 18, 544, 814, '#64748b', 'stroke="#334155" stroke-width="3"', 14) +
    body(40, 30, 520, 790, '#cbd5e1');

  // Industrial hinges on left + cam locks on right
  [115, 420, 725].forEach((hy) => {
    o +=
      R(26, hy - 22, 20, 44, 'url(#metal)', 'stroke="#475569" stroke-width="1.5"', 4) +
      screw(36, hy - 12, 3.2) +
      screw(36, hy + 12, 3.2);
  });
  [210, 620].forEach((ly) => {
    o +=
      R(530, ly - 24, 24, 48, '#1e293b', 'stroke="#475569" stroke-width="1.5"', 5) +
      C(542, ly, 9, '#94a3b8', 'stroke="#334155" stroke-width="1.5"') +
      R(540, ly - 6, 4, 12, '#0f172a', '', 1);
  });

  // Top Door Pilot Indicator Lamps (POWER, 24V DC, RUN, FAULT)
  const doorFault = Boolean(d.red || s.f === 'inv' || s.f === 'psu' || !d.f1 || !d.f2);
  const pilots: Array<[string, boolean, string]> = [
    ['POWER', d.main, '#ef4444'],
    ['24V DC', d.v, '#facc15'],
    ['RUN', d.run, '#22c55e'],
    ['FAULT', doorFault, '#ef4444'],
  ];
  pilots.forEach(([lbl, on, col], i) => {
    const px = 140 + i * 105;
    o +=
      C(px, 54, 13, '#1e293b', 'stroke="#475569" stroke-width="1.5"') +
      C(px, 54, 9.5, on ? col : '#334155', on ? glow(col) : '') +
      C(px - 3, 51, 2.5, '#fff', on ? 'opacity=".7"' : 'opacity=".2"') +
      T(px, 79, lbl, 9, 'k l');
  });

  // Schedule frame
  o +=
    R(150, 92, 300, 195, '#fff', 'stroke="#94a3b8"') +
    Array.from({ length: 8 }, (_, i) => `<path d="M165 ${128 + i * 19}h270" stroke="#cbd5e1" stroke-width="2"/>`).join('') +
    T(300, 114, 'جدول الخط', 16, 'k');

  // Real Siemens KTP400 HMI photo + live touch UI
  o += part(
    s,
    'hmi',
    `<image href="${PART_PHOTOS.ktp}" x="60" y="315" width="340" height="254"/>` +
      hmiScr(s, d) +
      fkeys(s),
    'شاشة اللمس',
  );

  // Door E-stop & Start
  o += part(s, 'es', mush(475, 380, 36, s.es) + T(475, 458, 'طوارئ', 17, 'k'), 'طوارئ');
  o += part(
    s,
    'start',
    C(475, 520, 34, 'url(#metal)') +
      C(475, 520, s.start > 0 ? 22 : 26, '#16a34a', d.k ? glow('#22c55e') : '') +
      T(475, 582, 'ستارت', 17, 'k'),
    'ستارت',
  );

  // Schneider Red/Yellow Main Isolator 1S0
  const isoRot = s.main ? -90 : 0;
  o += part(
    s,
    'main',
    GT(
      426,
      641,
      112 / 250,
      partImage('isob') + `<g transform="rotate(${isoRot} 133 133)">${partImage('isoh')}</g>`,
    ) + T(482, 630, `مفتاح الفصل ${s.main ? 'ON' : 'OFF'}`, 14, 'k l'),
    'مفتاح الفصل',
  );

  // HV Warning placard & nameplate
  o +=
    R(120, 640, 90, 90, '#f97316', 'stroke="#1e293b" stroke-width="2"') +
    T(165, 690, '⚠', 38) +
    T(165, 718, '230/400V', 10, 'k l') +
    R(228, 668, 144, 34, '#1e293b', 'stroke="#64748b"', 4) +
    T(300, 690, 'لوحة الكاروسيل', 18);

  if (showOpenBtn) {
    o += part(
      s,
      'openPanel',
      R(205, 756, 190, 44, '#0f172a', 'stroke="#38bdf8" stroke-width="2"', 10) +
        `<text x="300" y="784" style="font:700 17px sans-serif;text-anchor:middle;fill:#e0f2fe">🔓 افتح اللوحة</text>`,
      'افتح اللوحة',
    );
  }

  return o;
}

export const SIM_VIEWS: Record<SimViewId, SimViewDef> = {
  line: {
    w: 800,
    h: 1540,
    draw(s, d) {
      const BL = Math.floor(s.t / 500) % 2 === 0;
      const DY = 120;
      let o = '';
      // Raised production display TV above the closed control panel
      o += part(s, 'tv', `<g transform="translate(0 -22)">${tvScr(s, d)}</g>`, 'شاشة الإنتاج');

      // Real Closed Control Panel Door (وش اللوحة) underneath the TV — clicking brings user to 'door' (وش اللوحة)
      const realDoorPreview = renderDoorFace(s, d, false);
      o += part(
        s,
        'openDoor',
        `<g pointer-events="none">` +
          R(337, 197, 128, 184, '#000', 'opacity=".35"', 6) +
          `<g transform="translate(333 193) scale(0.22) translate(-28 -18)">${realDoorPreview}</g>` +
          `</g>` +
          // Interactive transparent hit box + subtle caption tag below door
          R(333, 193, 128, 184, 'transparent') +
          R(351, 376, 92, 16, '#0f172a', 'stroke="#38bdf8" stroke-width="1"', 5) +
          `<text x="397" y="387.5" style="font:700 9.5px sans-serif;text-anchor:middle;fill:#e0f2fe">وش اللوحة</text>`,
        'وش اللوحة',
      );

      o += part(
        s,
        'tower',
        R(642, 134, 10, 70, 'url(#metal)') +
          [
            ['#ef4444', d.red],
            ['#f59e0b', d.yel],
            ['#22c55e', d.grn],
          ]
            .map((a, i) =>
              R(623, 34 + i * 34, 48, 32, a[0] as string, a[1] ? glow(a[0] as string) : 'opacity=".22"'),
            )
            .join('') +
          T(647, 226, d.bell ? '🔔 جرس' : 'برج الإشارة', 15),
        'برج الإشارة',
      );
      o +=
        part(s, 'bl', beacon(s.t, 130, 114, 64, d.left) + T(130, 159, 'لمبة الشمال', 15), 'لمبة الشمال') +
        part(s, 'br', beacon(s.t, 745, 114, 56, d.right) + T(735, 159, 'اليمين', 15), 'لمبة اليمين');

      // Chain track
      const path = `M${TR.cx + TR.r} ${TR.top}V${TR.bot}A${TR.r} ${TR.r} 0 0 1 ${TR.cx - TR.r} ${TR.bot}V${TR.top}A${TR.r} ${TR.r} 0 0 1 ${TR.cx + TR.r} ${TR.top}Z`;
      const broken = s.f === 'chain' && !s.hidden;
      o += part(
        s,
        'chain',
        `<path d="${path}" fill="none" stroke="#334155" stroke-width="34"/>` +
          `<path d="${path}" fill="none" stroke="#cbd5e1" stroke-width="10" stroke-dasharray="${broken ? '12 6 12 6 12 90' : '12 6'}" stroke-dashoffset="${(-s.pos * 2000) % 18}"/>`,
        'الجنزير',
      );

      for (let i = 0; i < 12; i++) {
        const [x, y] = onTrack(s.pos + i / 12);
        o += part(
          s,
          'cart',
          R(x - 44, y - 36, 88, 72, 'url(#plastic)', 'stroke="#475569" stroke-width="2"') +
            [
              [-20, -12],
              [20, -12],
              [-20, 18],
              [20, 18],
            ]
              .map((p) => C(x + p[0], y + p[1], 12, '#475569', 'stroke="#fde047" stroke-width="5"'))
              .join(''),
          'عربية',
        );
      }

      // Motor 1M5 + rotating sprocket
      o += part(
        s,
        'mot',
        R(352, 640 + DY, 96, 170, '#1d4ed8', 'stroke="#93c5fd" stroke-width="2"', 16) +
          Array.from({ length: 8 }, (_, i) => R(358, 652 + DY + i * 15, 84, 7, '#1e3a8a', '', 2)).join('') +
          R(370, 810 + DY, 60, 50, 'url(#metal)') +
          T(400, 637 + DY, 'موتور 1M5', 14),
        'الموتور',
      );
      o +=
        `<g transform="rotate(${s.mot % 360} 400 ${910 + DY})">` +
        Array.from(
          { length: 12 },
          (_, i) =>
            `<rect x="394" y="${860 + DY}" width="12" height="20" rx="3" fill="#cbd5e1" transform="rotate(${i * 30} 400 ${910 + DY})"/>`,
        ).join('') +
        C(400, 910 + DY, 40, 'url(#metal)') +
        `<path d="M370 ${910 + DY}h60M400 ${880 + DY}v60" stroke="#334155" stroke-width="8"/></g>`;
      o += wire(s.t, `M400 ${885 + DY}V${860 + DY}`, '#60a5fa', d.run);

      // Pull-cord emergency switches + counter limit switch
      const hit = limHit(s.pos);
      const lv = hit ? -30 : 0;
      o += ropeSw(s, 'liml', 236 + DY, 218, 1, s.liml, 'حبل الشمال');
      o += ropeSw(s, 'limr', 236 + DY, 582, -1, s.limr, 'حبل اليمين');
      o += part(
        s,
        'cnt',
        R(420, 522 + DY, 42, 70, '#1d4ed8', 'stroke="#1e3a8a" stroke-width="2"', 5) +
          R(424, 526 + DY, 34, 40, '#2563eb', 'stroke="#93c5fd"', 3) +
          `<path d="M429 ${536 + DY}h24M429 ${542 + DY}h24M429 ${548 + DY}h14" stroke="#bfdbfe" stroke-width="2"/>` +
          screw(441, 577 + DY, 4) +
          C(441, 598 + DY, 6, '#cbd5e1', 'stroke="#64748b"') +
          R(458, 552 + DY, 14, 34, 'url(#metal)', 'stroke="#64748b"', 3) +
          `<g transform="rotate(${lv} 465 ${569 + DY})"><path d="M465 ${569 + DY}L493 ${549 + DY}" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>` +
          C(493, 549 + DY, 8, 'url(#metal)', 'stroke="#64748b"') +
          C(493, 549 + DY, 2.5, '#334155') +
          '</g>' +
          C(465, 569 + DY, 5, '#94a3b8', 'stroke="#64748b"') +
          led(430, 584 + DY, d.v && hit, '#4ade80', 3.5) +
          T(441, 616 + DY, 'سنسور العد', 13),
        'سنسور العد',
      );

      // 16 Stations
      for (let i = 0; i < 16; i++) {
        const L = i < 8;
        const x = L ? 90 : 710;
        const y = 330 + DY + (i % 8) * 135;
        const q = s.sts[i];
        const lit = d.v && (q.es || q.p !== 1) && BL;
        o += wire(s.t, `M${L ? 150 : 650} ${y}H${L ? 205 : 595}`, '#fbbf24', lit);
        o += part(
          s,
          `st${i + 1}`,
          beacon(s.t, x, y - 45, 46, lit) +
            body(x - 60, y - 36, 120, 100) +
            mush(x - 25, y - 8, 13, q.es) +
            selector(x + 27, y - 6, 18, q.p) +
            R(
              x - 52,
              y + 22,
              104,
              34,
              q.es ? '#b91c1c' : q.p === 2 ? '#b91c1c' : q.p === 0 ? '#d97706' : '#334155',
            ) +
            T(x, y + 45, `${i + 1} · ${q.es ? 'طوارئ' : ['HELP', 'RUN', 'STOP'][q.p]}`, 15),
          `ستيشن ${i + 1}`,
        );
      }

      o += T(90, 262 + DY, 'ستيشنات الشمال', 17) + T(710, 262 + DY, 'ستيشنات اليمين', 17);
      return o;
    },
    box: (k) => {
      if (/^st\d/.test(k)) {
        const i = Number(k.slice(2)) - 1;
        return [i < 8 ? 30 : 650, 405 + (i % 8) * 135, 120, 112];
      }
      const map: Record<string, [number, number, number, number]> = {
        liml: [204, 346, 104, 64],
        limr: [490, 346, 104, 64],
        cnt: [414, 636, 90, 92],
        chain: [258, 400, 284, 960],
        openDoor: [333, 193, 128, 184],
      };
      return map[k] ?? null;
    },
  },

  station: {
    w: 600,
    h: 940,
    draw(s, d) {
      const n = s.n;
      const q = s.sts[n - 1];
      const BL = Math.floor(s.t / 500) % 2 === 0;
      const lit = d.v && (q.es || q.p !== 1) && BL;
      const L = n < 9;
      let o = '';

      o +=
        part(s, 'prev', R(40, 30, 110, 56, '#1e293b', 'stroke="#475569"') + T(95, 66, '‹ السابق', 18), 'السابق') +
        part(s, 'next', R(450, 30, 110, 56, '#1e293b', 'stroke="#475569"') + T(505, 66, 'التالي ›', 18), 'التالي') +
        T(300, 60, `ستيشن ${n}`, 26) +
        T(300, 84, L ? 'جهة الشمال' : 'جهة اليمين', 15, 'm');

      o += part(s, 'bcn', beacon(s.t, 300, 222, 170, lit), 'اللمبة');

      if (!s.open) {
        o +=
          body(130, 250, 340, 500) +
          [
            [150, 270],
            [450, 270],
            [150, 730],
            [450, 730],
          ]
            .map((p) => screw(p[0], p[1], 9))
            .join('');
        o += part(
          s,
          'ses',
          mush(300, 390, 62, q.es) + T(300, 512, q.es ? 'مضغوط · دوس تاني تفكّه' : 'طوارئ', 17, 'k'),
          'طوارئ',
        );
        o +=
          R(180, 535, 240, 52, '#fff', 'stroke="#64748b"') +
          ['HELP', 'RUN', 'STOP']
            .map((t, i) =>
              part(
                s,
                `p${i}`,
                R(184 + i * 79, 539, 74, 44, q.p === i ? ['#fbbf24', '#4ade80', '#f87171'][i] : '#fff') +
                  T(221 + i * 79, 567, t, 18, 'k l'),
                t,
              ),
            )
            .join('');
        o += part(s, 'sel', selector(300, 660, 58, q.p), 'السلكتور');
      } else {
        o += body(130, 250, 340, 500, '#cbd5e1');
        const ls = (i: number) => (L ? i < 8 : i >= 8);
        const nb = (fn: (st: { p: number; es: boolean }) => boolean) =>
          s.sts.some((x, i) => i !== n - 1 && ls(i) && fn(x));
        const own = [q.es, q.p === 0, q.p === 2];
        const prv = [nb((x) => x.es), nb((x) => x.p === 0), nb((x) => x.p === 2)];
        const V = d.v;
        const dio = (x: number, y: number) =>
          R(x - 4, y - 9, 8, 18, '#1f2937', 'stroke="#64748b"', 2) + R(x - 4, y - 9, 8, 4, '#e5e7eb', '', 1);
        const ros = (xs: number[], y: number, m = 16) =>
          R(Math.min(...xs) - m, y, Math.max(...xs) - Math.min(...xs) + 2 * m, 40, '#16a34a', 'stroke="#14532d"', 3) +
          xs
            .map(
              (x) =>
                C(x, y + 20, 8, '#0f172a', 'stroke="#86efac" stroke-width="1.5"') +
                C(x, y + 20, 3, '#94a3b8'),
            )
            .join('');
        const tx = (x: number, y: number, t: string, z = 11) =>
          `<text x="${x}" y="${y}" style="font:700 ${z}px sans-serif;text-anchor:middle;direction:rtl;fill:#3f3f12">${t}</text>`;

        const EX = [270, 334, 398];
        const PX = [221, 309, 381];
        const OX = [255, 343, 415];
        const NM = ['طوارئ', 'HELP', 'STOP'];

        o += part(
          s,
          'pcb',
          R(150, 262, 300, 300, '#e6e04c', 'stroke="#a3a317"', 6) +
            ros([166, 194, 222, ...EX], 282, 12) +
            PX.map((x, i) => ros([x, OX[i]], 490, 16)).join('') +
            tx(166, 338, 'رقم', 10) +
            tx(194, 338, 'لمبة', 10) +
            tx(222, 338, 'أرضي', 10) +
            EX.map((x, i) => tx(x, 338, NM[i])).join('') +
            PX.map((x, i) => tx(x, 541, 'قبل', 9) + tx(OX[i], 541, 'هنا', 9) + tx((x + OX[i]) / 2, 556, NM[i])).join('') +
            tx(300, 276, 'كابل الـ PLC واللمبة', 11) +
            EX.map((_, i) => dio(PX[i], 461) + dio(OX[i], 461)).join(''),
          'البوردة',
        );

        EX.forEach((jx, i) => {
          const a = V && own[i];
          const b = V && prv[i];
          o +=
            wire(s.t, `M${PX[i]} 490V470`, '#60a5fa', b) +
            wire(s.t, `M${PX[i]} 452V440L${jx} 424`, '#60a5fa', b) +
            wire(s.t, `M${OX[i]} 530V470`, '#60a5fa', a) +
            wire(s.t, `M${OX[i]} 452V440L${jx} 424`, '#60a5fa', a) +
            wire(s.t, `M${jx} 424V322`, '#60a5fa', a || b);
        });
        o += wire(s.t, 'M194 282V270H296V245', '#fbbf24', lit) + wire(s.t, 'M222 282V262H304V245', '#94a3b8', lit);
        o += '<path d="M436 302H470" stroke="#0b0b0b" stroke-width="9" stroke-linecap="round"/>';

        const clArr = [!q.es, q.es, q.p === 0, q.p === 2];
        const CX = [150, 222, 310, 382];
        const LB = ['NC', 'NO', 'HELP', 'STOP'];
        const cell = (i: number) => {
          const x = CX[i];
          const cx = x + 33;
          const on = clArr[i];
          return (
            R(x, 582, 66, 134, '#0b0f14', 'stroke="#475569" stroke-width="2"', 6) +
            `<text x="${x + 6}" y="598" style="font:700 11px sans-serif;fill:#e5e7eb;direction:ltr">${LB[i]}</text>` +
            screw(cx, 612, 7) +
            screw(cx, 692, 7) +
            (on
              ? `<path d="M${cx} 620V684" stroke="#4ade80" stroke-width="5"/>`
              : `<path d="M${cx} 620V644M${cx} 664V684" stroke="#94a3b8" stroke-width="5"/><path d="M${cx} 664L${cx + 14} 646" stroke="#f87171" stroke-width="4"/>`)
          );
        };
        o += part(
          s,
          'cont',
          [0, 1, 2, 3].map(cell).join('') + tx(219, 578, 'طوارئ', 12) + tx(378, 578, 'السلكتور', 12),
          'الكونتاكتات',
        );
        o +=
          wire(s.t, 'M183 612V570H131', '#4ade80', V && !q.es) +
          wire(s.t, 'M183 692V712H131', '#4ade80', V && !q.es) +
          tx(150, 566, '1', 11) +
          tx(150, 708, '1', 11);
        OX.forEach((x, i) => {
          o += wire(s.t, `M${x} 612V530`, '#60a5fa', V && own[i]);
        });
        o +=
          wire(s.t, 'M135 741H255V692', '#fb923c', V) +
          wire(s.t, 'M255 692V728H343V692', '#fb923c', V) +
          wire(s.t, 'M343 692V734H415V692', '#fb923c', V) +
          wire(s.t, 'M415 734H468', '#fb923c', V);
      }

      o += part(
        s,
        'open',
        R(180, 775, 240, 56, '#0369a1') + T(300, 810, s.open ? 'اقفل العلبة' : 'افتح العلبة', 18),
        'فتح العلبة',
      );
      const num = L ? `I2.${n - 1}` : `I3.${n - 9}`;
      const io = L ? ['I0.3', 'I0.4', 'I0.5'] : ['I0.6', 'I0.7', 'I1.0'];
      (
        [
          [num, d.v && (q.es || q.p !== 1)],
          [`${io[0]} HELP`, d.v && q.p === 0],
          [`${io[1]} STOP`, d.v && q.p === 2],
          [`${io[2]} E-STOP`, d.v && q.es],
        ] as const
      ).forEach((a, i) => {
        o += led(90 + i * 140, 870, a[1], '#4ade80', 12) + T(90 + i * 140, 910, a[0], 15, 'l');
      });

      return o;
    },
    box: () => null,
  },

  door: {
    w: 600,
    h: 860,
    draw(s, d) {
      return renderDoorFace(s, d, true);
    },
    box: (k) => {
      const m: Record<string, [number, number, number, number]> = {
        es: [420, 325, 110, 110],
        start: [438, 483, 74, 74],
        main: [414, 624, 136, 146],
        openPanel: [205, 756, 190, 44],
      };
      return m[k] ?? null;
    },
  },

  panel: {
    w: 1760,
    h: 1385,
    box: (k) => {
      const m: Record<string, [number, number, number, number]> = {
        main: [0, 0, 0, 0],
        psu: [952, 438, 56, 164],
        plc: [634, 438, 240, 158],
        sm: [872, 438, 76, 158],
        f1: [340, 435, 45, 130],
        f2: [398, 435, 45, 130],
        inv: [35, 435, 185, 420],
        r2: [502, 435, 42, 145],
      };
      return m[k] ?? null;
    },
    draw(s, d, camW) {
      const lod = camW > 420 ? '_s' : '';
      const stageW = s.showDoorBack ? 1760 : 1100;
      let o =
        `<defs>
          <linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3bdc4"/><stop offset=".5" stop-color="#9aa6af"/><stop offset="1" stop-color="#7f8b95"/></linearGradient>
          <linearGradient id="doorInBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a5aeb5"/><stop offset=".5" stop-color="#909aa2"/><stop offset="1" stop-color="#747f88"/></linearGradient>
          <radialGradient id="pvg" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
          <filter id="pnz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .1 0"/></filter>
          <filter id="psh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".5"/></filter>
          <linearGradient id="pgBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#64748b"/><stop offset=".3" stop-color="#cbd5e1"/><stop offset=".65" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient>
          <linearGradient id="pgNut" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#475569"/><stop offset=".25" stop-color="#e2e8f0"/><stop offset=".6" stop-color="#cbd5e1"/><stop offset="1" stop-color="#64748b"/></linearGradient>
          <linearGradient id="adT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4148"/><stop offset="1" stop-color="#181b1f"/></linearGradient>
          <linearGradient id="adS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
          <linearGradient id="adF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1f23"/><stop offset=".6" stop-color="#0d0f11"/><stop offset="1" stop-color="#050607"/></linearGradient>
          <linearGradient id="bootg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2e34"/><stop offset=".5" stop-color="#13161a"/><stop offset="1" stop-color="#07080a"/></linearGradient>
          <linearGradient id="ferg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a0b0d"/><stop offset=".35" stop-color="#3a3f46"/><stop offset=".7" stop-color="#15181c"/><stop offset="1" stop-color="#050607"/></linearGradient>
          <clipPath id="pcRearFaceClip"><path d="M96 346H458Q512 348 512 372V428Q512 444 474 445H80Q41 444 41 428V372Q41 348 96 346Z"/></clipPath>
        </defs>` +
        R(0, -120, stageW, 1505, '#0b1118', '', 0) +
        R(10, 50, 1080, 1230, 'url(#pbg)', 'stroke="#475569" stroke-width="8"', 10) +
        `<rect x="10" y="50" width="1080" height="1230" rx="10" filter="url(#pnz)" pointer-events="none"/>` +
        `<rect x="10" y="50" width="1080" height="1230" rx="10" fill="url(#pvg)" pointer-events="none"/>` +
        `<rect x="12" y="46" width="1076" height="8" rx="2" fill="url(#metal)" stroke="#475569" stroke-width="1" pointer-events="none"/>` +
        `<rect x="12" y="1276" width="1076" height="8" rx="2" fill="url(#metal)" stroke="#475569" stroke-width="1" pointer-events="none"/>`;

      // Slotted PVC Ducts & Steel DIN Rails (2-pass so wires sit INSIDE the trays)
      const ductSpecsH: Array<[number, number, number, number]> = [
        [40, 60, 1020, 62],
        [40, 330, 1020, 62],
        [220, 690, 840, 50],
        [40, 870, 1020, 62],
        [40, 1215, 1020, 48],
      ];
      const ductSpecsV: Array<[number, number, number, number]> = [
        [40, 122, 42, 208],
        [1018, 122, 42, 1093],
      ];
      const ductBack = (x: number, y: number, w: number, hh: number) =>
        `<g filter="url(#psh)">${R(x, y, w, hh, '#1d222a', 'stroke="#4b5563" stroke-width="1.2"', 3)}</g>`;
      const ductFrontH = (x: number, y: number, w: number, hh: number) =>
        s.showDuctCovers
          ? R(x + 1, y + 1, w - 2, hh - 2, '#cbd5e1', 'stroke="#64748b" stroke-width="1.2"', 3)
          : `<g>` +
            R(x, y, w, 3.5, '#9ca3af', 'stroke="#475569" stroke-width=".5"', 1.5) +
            R(x, y + hh - 3.5, w, 3.5, '#9ca3af', 'stroke="#475569" stroke-width=".5"', 1.5) +
            Array.from(
              { length: Math.floor((w - 6) / 14) },
              (_, i) =>
                `<rect x="${x + 6 + i * 14}" y="${y + 2}" width="5.5" height="10" rx="1" fill="#8b949e" stroke="#475569" stroke-width=".4"/>` +
                `<rect x="${x + 6 + i * 14}" y="${y + hh - 12}" width="5.5" height="10" rx="1" fill="#8b949e" stroke="#475569" stroke-width=".4"/>`,
            ).join('') +
            `</g>`;
      const ductFrontV = (x: number, y: number, w: number, hh: number) =>
        s.showDuctCovers
          ? R(x + 1, y + 1, w - 2, hh - 2, '#cbd5e1', 'stroke="#64748b" stroke-width="1.2"', 3)
          : `<g>` +
            R(x, y, 3.5, hh, '#9ca3af', 'stroke="#475569" stroke-width=".5"', 1.5) +
            R(x + w - 3.5, y, 3.5, hh, '#9ca3af', 'stroke="#475569" stroke-width=".5"', 1.5) +
            Array.from(
              { length: Math.floor((hh - 6) / 14) },
              (_, i) =>
                `<rect x="${x + 2}" y="${y + 6 + i * 14}" width="8.5" height="5.5" rx="1" fill="#8b949e" stroke="#475569" stroke-width=".4"/>` +
                `<rect x="${x + w - 10.5}" y="${y + 6 + i * 14}" width="8.5" height="5.5" rx="1" fill="#8b949e" stroke="#475569" stroke-width=".4"/>`,
            ).join('') +
            `</g>`;
      const rail = (x: number, y: number, w: number) => R(x, y, w, 22, 'url(#metal)', '', 2);

      const trunkDash = `stroke-dashoffset:${-(s.t / 40) % 13}`;
      const trunkWire = (dPath: string, col: string, live: boolean, width = 2.8) =>
        `<path d="${dPath}" fill="none" stroke="#0c1016" stroke-width="${width + 1.2}" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${dPath}" fill="none" stroke="${col}" stroke-width="${live ? width * 0.72 : width * 0.45}" opacity="${live ? 0.95 : 0.68}" stroke-linecap="round" stroke-linejoin="round"/>` +
        (live ? `<path class="w on" style="--c:${col};stroke-width:${width * 0.6};${trunkDash}" d="${dPath}"/>` : '');

      const ductTrunks =
        `<g pointer-events="none">` +
        // Upper-mid duct (y: 330..392, open center y: 343..379): non-overlapping horizontal lanes
        trunkWire('M447.5 368 H1036', '#facc15', d.psu, 2.6) +
        trunkWire('M777.5 374 H1040', '#60a5fa', d.psu, 2.6) +
        trunkWire('M297.5 380 H1021', '#c084fc', d.run, 2.6) +
        // Row-1 bottom duct (y: 690..740, open center y: 703..727)
        trunkWire('M225 706 H1034', '#ef4444', d.inv || d.v, 2.8) +
        trunkWire('M488 711 H915', '#facc15', d.v, 2.6) +
        trunkWire('M225 716 H532', '#4ade80', d.r2, 2.6) +
        trunkWire('M225 721 H816', '#c084fc', d.v, 2.6) +
        trunkWire('M552 725 H1040', '#60a5fa', d.psu, 2.4) +
        // Right vertical duct (x: 1018..1060): distinct tracks for U/V/W (1021), L (1025), N (1031), +24 (1036), 024 (1040), N1 (1044), L1 (1054)
        trunkWire('M1021 380 V893', '#c084fc', d.run, 2.6) +
        trunkWire('M1036 368 V902', '#facc15', d.v, 2.6) +
        trunkWire('M1040 374 V913', '#60a5fa', d.psu, 2.6) +
        // Row-2 top duct (y: 870..932, open center y: 883..919)
        trunkWire('M115 886 H215', '#ef4444', d.inv, 3) +
        trunkWire('M943 886 H1034', '#ef4444', d.v, 2.8) +
        trunkWire('M95 893 H1021', '#c084fc', d.run, 3) +
        trunkWire('M786 902 H1036', '#facc15', d.v, 2.6) +
        trunkWire('M789 913 H1040', '#60a5fa', d.psu, 2.6) +
        // Bottom duct (y: 1215..1263, open center y: 1228..1250)
        trunkWire('M832 1232 H1038', '#facc15', d.v, 2.6) +
        `</g>`;

      o +=
        ductSpecsH.map((d0) => ductBack(...d0)).join('') +
        ductSpecsV.map((d0) => ductBack(...d0)).join('') +
        ductTrunks +
        rail(40, 205, 1020) +
        rail(40, 600, 1020) +
        rail(580, 1030, 438);

      const slotScrew = (x: number, y: number, r: number, ang: number, bright = false) => {
        const rad = (ang * Math.PI) / 180;
        const dx = Math.cos(rad) * r * 0.72;
        const dy = Math.sin(rad) * r * 0.72;
        return (
          `<circle cx="${x}" cy="${y}" r="${r}" fill="${bright ? '#eef2f6' : '#cbd5e1'}" stroke="#334155" stroke-width="${r > 3.2 ? 0.7 : 0.55}"/>` +
          `<circle cx="${x - r * 0.2}" cy="${y - r * 0.2}" r="${r * 0.65}" fill="#ffffff" opacity="${bright ? 0.45 : 0.25}"/>` +
          `<path d="M${(x - dx).toFixed(2)} ${(y - dy).toFixed(2)}L${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}" stroke="#1e293b" stroke-width="${r > 3.2 ? 1.15 : 0.85}" stroke-linecap="round"/>`
        );
      };

      type BridgeSpec = { a: string; b: string; col: string; live: boolean; mark?: boolean };
      const bridgeDash = `stroke-dashoffset:${-(s.t / 45) % 10}`;

      const stripSVG = (TL: typeof PANEL_K.p_x1.t, PRS: BridgeSpec[], x0 = X1X) => {
        // Group contiguous bridge ranges so Fixed Bridge bars render seamlessly in the recessed center channel
        const bridgedIdx = new Set<number>();
        const bridgeSegs: Array<{ lo: number; hi: number; col: string; live: boolean; mark: boolean }> = [];
        PRS.forEach((g) => {
          const a = TL.findIndex((q) => q[0] === g.a);
          const b = TL.findIndex((q) => q[0] === g.b);
          if (a < 0 || b < 0) return;
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          for (let k = lo; k <= hi; k++) bridgedIdx.add(k);
          bridgeSegs.push({ lo, hi, col: g.col, live: g.live, mark: Boolean(g.mark) });
        });
        // Merge overlapping/adjacent bridge segments with matching span behavior into continuous spans
        bridgeSegs.sort((u, v) => u.lo - v.lo || u.hi - v.hi);
        const bridgeSpans: Array<{ lo: number; hi: number; col: string; live: boolean; mark: boolean }> = [];
        bridgeSegs.forEach((seg) => {
          const last = bridgeSpans[bridgeSpans.length - 1];
          if (last && seg.lo <= last.hi && seg.col === last.col) {
            last.hi = Math.max(last.hi, seg.hi);
            last.live = last.live || seg.live;
            last.mark = last.mark || seg.mark;
          } else {
            bridgeSpans.push({ ...seg });
          }
        });

        let t1 = `<g filter="url(#psh)">`;
        TL.forEach((q, i) => {
          const n = q[4] || q[0];
          const x = x0 + i * 15;
          const cx = x + 7.5;
          const pe = /^PE/.test(n);
          const angTop = (i * 47 + 22) % 180;
          const angBot = (i * 71 + 108) % 180;

          if (pe) {
            // Real UK green/yellow ground terminal block with outer wire tunnels, clamping screw wells & DIN-rail center clamp
            t1 +=
              `<rect x="${x}" y="150" width="7.4" height="130" rx="1.4" fill="#16a34a" stroke="#14532d" stroke-width=".6"/>` +
              `<rect x="${x + 7.4}" y="150" width="7.2" height="130" rx="1.4" fill="#eab308" stroke="#713f12" stroke-width=".6"/>` +
              `<rect x="${x + 14.1}" y="150" width="1.1" height="130" fill="#15803d" opacity=".65"/>` +
              `<rect x="${x + 2.2}" y="152" width="10.4" height="17" rx="1.8" fill="#111827" stroke="#374151" stroke-width=".5"/>` +
              `<rect x="${x + 3.2}" y="152" width="8.4" height="11" rx="1" fill="#070a0f"/>` +
              `<rect x="${x + 2.2}" y="261" width="10.4" height="17" rx="1.8" fill="#111827" stroke="#374151" stroke-width=".5"/>` +
              `<rect x="${x + 3.2}" y="267" width="8.4" height="11" rx="1" fill="#070a0f"/>` +
              `<rect x="${x + 0.8}" y="171" width="6.6" height="32" rx="1" fill="#22c55e" opacity=".38"/>` +
              `<rect x="${x + 7.4}" y="171" width="6.4" height="32" rx="1" fill="#facc15" opacity=".35"/>` +
              `<rect x="${x + 0.8}" y="227" width="6.6" height="32" rx="1" fill="#22c55e" opacity=".38"/>` +
              `<rect x="${x + 7.4}" y="227" width="6.4" height="32" rx="1" fill="#facc15" opacity=".35"/>` +
              `<circle cx="${cx}" cy="187.5" r="4.6" fill="#0d1117" stroke="#1f2937" stroke-width=".7"/>` +
              slotScrew(cx, 187.5, 2.85, angTop) +
              `<circle cx="${cx}" cy="242.5" r="4.6" fill="#0d1117" stroke="#1f2937" stroke-width=".7"/>` +
              slotScrew(cx, 242.5, 2.85, angBot) +
              `<rect x="${x + 0.6}" y="204" width="13.6" height="22" rx="1.2" fill="#1b222c" stroke="#374151" stroke-width=".5"/>` +
              `<rect x="${x + 2.5}" y="207" width="9.8" height="16" rx="1" fill="#b45309" opacity=".35"/>` +
              slotScrew(cx, 215, 3.6, (i * 29 + 55) % 180, true);
            return;
          }

          // Standard molded UK grey DIN terminal block
          t1 +=
            `<rect x="${x}" y="150" width="14.6" height="130" rx="1.6" fill="#8f97a3" stroke="#3f4752" stroke-width=".7"/>` +
            `<rect x="${x + 13.7}" y="150.5" width="1.5" height="129" rx=".6" fill="#5b636e"/>` +
            `<line x1="${x + 0.8}" y1="151" x2="${x + 0.8}" y2="279" stroke="#cbd5e1" stroke-width=".6" opacity=".55"/>` +
            `<rect x="${x + 0.8}" y="150.8" width="12.8" height="3.2" rx=".8" fill="#a7afb9"/>` +
            `<rect x="${x + 0.8}" y="276" width="12.8" height="3.2" rx=".8" fill="#6b7280"/>` +
            `<rect x="${x + 2.2}" y="153.5" width="10.2" height="16.5" rx="1.8" fill="#171d25" stroke="#475569" stroke-width=".55"/>` +
            `<rect x="${x + 3.2}" y="153.5" width="8.2" height="10.5" rx="1" fill="#090c10"/>` +
            `<rect x="${x + 2.2}" y="260" width="10.2" height="16.5" rx="1.8" fill="#171d25" stroke="#475569" stroke-width=".55"/>` +
            `<rect x="${x + 3.2}" y="266" width="8.2" height="10.5" rx="1" fill="#090c10"/>` +
            `<rect x="${x + 0.9}" y="171.5" width="12.6" height="31.5" rx="1.2" fill="#9ca4b0" stroke="#64748b" stroke-width=".45"/>` +
            `<line x1="${x + 1.4}" y1="172.2" x2="${x + 13}" y2="172.2" stroke="#e2e8f0" stroke-width=".7" opacity=".65"/>` +
            `<rect x="${x + 0.9}" y="227" width="12.6" height="31.5" rx="1.2" fill="#939ba7" stroke="#64748b" stroke-width=".45"/>` +
            `<line x1="${x + 1.4}" y1="257.8" x2="${x + 13}" y2="257.8" stroke="#475569" stroke-width=".6" opacity=".6"/>` +
            `<circle cx="${cx}" cy="187.5" r="4.6" fill="#0b0f14" stroke="#334155" stroke-width=".7"/>` +
            `<circle cx="${cx}" cy="187.5" r="3.6" fill="#161d26"/>` +
            slotScrew(cx, 187.5, 2.85, angTop) +
            `<circle cx="${cx}" cy="242.5" r="4.6" fill="#0b0f14" stroke="#334155" stroke-width=".7"/>` +
            `<circle cx="${cx}" cy="242.5" r="3.6" fill="#161d26"/>` +
            slotScrew(cx, 242.5, 2.85, angBot) +
            `<rect x="${x}" y="203.5" width="14.8" height="23" fill="#232a35" stroke="#475569" stroke-width=".45"/>` +
            `<rect x="${x + 1}" y="205.5" width="12.6" height="19" rx="1" fill="#141920"/>` +
            `<line x1="${x + 0.5}" y1="203.5" x2="${x + 14.2}" y2="203.5" stroke="#cbd5e1" stroke-width=".6" opacity=".55"/>` +
            `<line x1="${x + 0.5}" y1="226.5" x2="${x + 14.2}" y2="226.5" stroke="#0f172a" stroke-width=".7" opacity=".75"/>` +
            (bridgedIdx.has(i)
              ? `<rect x="${x + 1.2}" y="201.5" width="12.2" height="2" rx=".8" fill="#111827" opacity=".7"/>`
              : `<rect x="${x + 3.2}" y="209.5" width="8.2" height="11" rx="1.2" fill="#334155" stroke="#1e293b" stroke-width=".5"/>` +
                `<circle cx="${cx}" cy="215" r="2.7" fill="#090d12" stroke="#64748b" stroke-width=".5"/>`);
        });

        // Fixed Bridges seated inside the recessed central channel (y = 215) with a bright slotted screw on every bridged block
        bridgeSpans.forEach((sp) => {
          const xStart = x0 + sp.lo * 15 + 3;
          const xEnd = x0 + sp.hi * 15 + 12;
          // Subtle real-world marker ink strokes on shoulder lip of bridged X1 groups (as seen in IMG_3377)
          if (sp.mark) {
            t1 +=
              `<path d="M${xStart - 1} 200.5H${xEnd + 1}" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>` +
              `<path d="M${xStart - 1} 229.5H${xEnd + 1}" stroke="#0f172a" stroke-width="2" stroke-linecap="round" opacity=".45"/>`;
          }
          t1 +=
            `<rect x="${xStart}" y="211" width="${xEnd - xStart}" height="8" rx="1.5" fill="#d4dbe3" stroke="#475569" stroke-width=".7"/>` +
            `<line x1="${xStart + 1}" y1="212.2" x2="${xEnd - 1}" y2="212.2" stroke="#ffffff" stroke-width=".8" opacity=".7"/>`;
          // Interactive voltage probe continuity glow along the Fixed Bridge when "فحص الفولت" is enabled
          if (s.showProbes) {
            if (sp.live) {
              t1 +=
                `<rect x="${xStart - 1}" y="209.5" width="${xEnd - xStart + 2}" height="11" rx="2.5" fill="none" stroke="${sp.col}" stroke-width="1.8" opacity=".9" style="filter:drop-shadow(0 0 5px ${sp.col})"/>` +
                `<path d="M${xStart + 2} 215H${xEnd - 2}" stroke="${sp.col}" stroke-width="2.4" stroke-dasharray="4 3" style="${bridgeDash}" opacity=".85"/>`;
            } else {
              t1 += `<rect x="${xStart}" y="210.5" width="${xEnd - xStart}" height="9" rx="2" fill="none" stroke="#64748b" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>`;
            }
          }
          for (let k = sp.lo; k <= sp.hi; k++) {
            const sx = x0 + k * 15 + 7.5;
            t1 += slotScrew(sx, 215, 3.85, (k * 53 + 35) % 180, true);
            if (s.showProbes && sp.live) {
              t1 += `<circle cx="${sx}" cy="215" r="4.6" fill="none" stroke="${sp.col}" stroke-width="1.1" opacity=".85"/>`;
            }
          }
        });
        t1 += `</g>`;
        return t1;
      };

      // X1 consolidated top terminal strip (no bottom X2 strip)
      o += part(
        s,
        'x1',
        stripSVG(PANEL_K.p_x1.t, [
          { a: 'L1', b: 'L1#4', col: '#ef4444', live: d.main, mark: true },
          { a: 'N1', b: 'N1#4', col: '#3b82f6', live: d.main, mark: true },
          { a: '+24', b: '+24#5', col: '#facc15', live: d.psu, mark: true },
          { a: '024', b: '024#3', col: '#60a5fa', live: d.psu, mark: true },
        ], X1X),
        'ترمنالات X1',
      );

      const G = (k: string, inner: string) => {
        const p = PXA[k];
        return `<g transform="translate(${p.x} ${p.y}) scale(${p.sc})">${inner}</g>`;
      };
      const nm = (k: string, t: string, dx = 0) => {
        const p = PXA[k];
        return T(p.x + (PANEL_K[p.k].w * p.sc) / 2 + dx, p.y - 10, t, 13, 'l');
      };

      // Inverter V20 with BOP buttons + LCD + Zoom Terminals badge + lower terminal cover
      const V = PXA.inv;
      const hit = (k2: string, x: number, y: number, w: number, hh: number, lb: string) =>
        part(s, k2, R(x, y, w, hh, 'transparent'), lb);
      const invCover = s.panel.invCoverOpen
        ? `<g pointer-events="none">` +
          `<rect x="76" y="1264" width="748" height="164" rx="10" fill="#0f172a" fill-opacity="0.34" stroke="#38bdf8" stroke-width="2.5"/>` +
          `<line x1="110" y1="1282" x2="790" y2="1282" stroke="#bae6fd" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>` +
          `<rect x="330" y="1250" width="240" height="22" rx="6" fill="#0284c7" stroke="#bae6fd" stroke-width="1.5"/>` +
          `<text x="450" y="1266" style="font:800 13px sans-serif;fill:#f8fafc;text-anchor:middle;direction:ltr">COVER OPEN</text>` +
          `</g>`
        : `<g pointer-events="none">` +
          `<rect x="76" y="1426" width="748" height="638" rx="10" fill="#0f172a" fill-opacity="0.24" stroke="#94a3b8" stroke-opacity="0.58" stroke-width="2.5"/>` +
          `<line x1="94" y1="1450" x2="94" y2="2036" stroke="#ffffff" stroke-opacity="0.16" stroke-width="5" stroke-linecap="round"/>` +
          `<rect x="350" y="2046" width="200" height="14" rx="5" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>` +
          `</g>`;
      o +=
        G(
          'inv',
          part(s, 'inv', PANEL_K.p_inv.d(lod) + ivLcd(s, d) + invCover, 'الإنفرتر') +
            [
              ['up', 226, 186.7, '▲'],
              ['dn', 225.9, 235.8, '▼'],
              ['io', 61, 259.2, 'O'],
              ['ii', 102.7, 259.2, 'I'],
              ['im', 143.7, 259.2, 'M'],
              ['iok', 185.4, 260.1, 'OK'],
            ]
              .map((a) => hit(a[0] as string, a[1] as number, a[2] as number, 33.6, 32.7, a[3] as string))
              .join('') +
            hit('ihand', 134, 291, 60, 22, 'M+OK'),
        ) +
        part(
          s,
          'term',
          R(V.x + 105, V.y - 40, 105, 24, '#0f172a', 'stroke="#38bdf8"', 12) +
            T(V.x + 157, V.y - 23, '🔍 كبّر الأطراف', 10, 'l'),
          'أطراف الانفرتر',
        ) +
        // Bottom-right PE ground wire with silver ring crimp (IMG_3314)
        `<g pointer-events="none">` +
        `<path d="M177.3 830.0 L225 882" fill="none" stroke="#0c1016" stroke-width="3.6" stroke-linecap="round"/>` +
        `<path d="M177.3 830.0 L225 882" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>` +
        `<circle cx="177.3" cy="830.0" r="4.5" fill="none" stroke="#e2e8f0" stroke-width="1.5"/>` +
        `</g>` +
        nm('inv', 'INV-1 · NVR1', -52);

      // K1 Contactor (supports manual plunger test + open internal contact window)
      o +=
        G(
          'k1',
          part(
            s,
            'k1',
            k1FaceSvg(d.k, s.panel.kCoverOpen, s.panel.kForce),
            'K1',
          ),
        ) + nm('k1', 'K1');

      // Fuses F1 & F2 (Mersen Modulostar CMC101: 1x blown/fault vs 2x open drawer)
      (
        [
          ['f1', !s.f1 || s.f === 'f1', s.panel.f1Open],
          ['f2', !s.f2 || s.f === 'f2', s.panel.f2Open],
        ] as const
      ).forEach(([fk, blown, drawerOpen]) => {
        o +=
          G(
            fk,
            part(
              s,
              fk,
              fuseFaceSvg(fk.toUpperCase(), blown, drawerOpen),
              `فيوز ${fk.toUpperCase()}`,
            ),
          ) + nm(fk, fk.toUpperCase());
      });

      // Relays R1..R4 (Schneider RSL1PVBU: 1x manual force, 2x pull plug-in module)
      const relayCoils: Record<'r1' | 'r2' | 'r3' | 'r4', boolean> = {
        r1: d.plcRun && cmn(s, '1L'),
        r2: d.q1 && s.f !== 'rel',
        r3: d.plcRun && cmn(s, '2L') && (d.hr || d.sr || d.esr || s.limr),
        r4: d.plcRun && cmn(s, '2L') && (d.hl || d.sl || d.esl || s.liml),
      };
      (['r1', 'r2', 'r3', 'r4'] as const).forEach((rk) => {
        o += G(
          rk,
          part(
            s,
            rk,
            rslFaceSvg(
              rk.toUpperCase(),
              relayCoils[rk],
              s.panel.rPulled[rk],
              s.panel.rForce[rk],
            ),
            `ريليه ${rk.toUpperCase()}`,
          ),
        );
      });

      // Power supply G-1 (Mean Well EDR-120-24: 1x output off, 2x +V ADJ trim)
      o +=
        G(
          'psu',
          part(
            s,
            'psu',
            psuFaceSvg(
              Boolean(d.psu),
              '',
              s.panel.psuOff,
              s.panel.psuAdjOpen,
              s.panel.psuVolts,
            ),
            'الباور سبلاي',
          ),
        ) + nm('psu', 'G-1');

      // Bottom Row — Left: PC1 (HP Pro Mini, REAL REAR PANEL FACING OUTWARD from IMG_3420) on 2 steel L-brackets + 4 red ribbed insulators
      const bx = PXA.pc.x;
      const by = PXA.pc.y;
      const bracket = (cx: number) =>
        `<g filter="url(#psh)" pointer-events="none">` +
        // Vertical backplate strap with 2 hex bolts
        `<rect x="${cx - 18}" y="${by + 112}" width="36" height="104" rx="4" fill="url(#metal)" stroke="#475569" stroke-width="1"/>` +
        `<circle cx="${cx}" cy="${by + 142}" r="7.5" fill="#cbd5e1" stroke="#334155" stroke-width="1"/><circle cx="${cx}" cy="${by + 142}" r="4.2" fill="#94a3b8" stroke="#475569" stroke-width=".8"/>` +
        `<circle cx="${cx}" cy="${by + 186}" r="7.5" fill="#cbd5e1" stroke="#334155" stroke-width="1"/><circle cx="${cx}" cy="${by + 186}" r="4.2" fill="#94a3b8" stroke="#475569" stroke-width=".8"/>` +
        // Angled upper mounting shelf holding front & rear insulators
        `<path d="M${cx - 50} ${by + 88}h46l18 30h-46z" fill="#cbd5e1" stroke="#64748b" stroke-width="1"/>` +
        `</g>`;
      const insulator = (ix: number, iy: number, sc = 1) =>
        `<g transform="translate(${ix} ${iy}) scale(${sc})" pointer-events="none">` +
        `<ellipse cx="0" cy="24" rx="13" ry="5" fill="#000" opacity=".28"/>` +
        `<rect x="-8" y="18" width="16" height="6" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width=".8"/>` +
        `<path d="M-12 4h24v15q0 4-12 4t-12-4z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1"/>` +
        `<path d="M-12 9h24M-12 14h24" stroke="#7f1d1d" stroke-width="1.2" opacity=".7"/>` +
        `<ellipse cx="0" cy="4" rx="13" ry="4.5" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/>` +
        `<rect x="-6" y="-4" width="12" height="7" rx="1.5" fill="#dc2626" stroke="#7f1d1d" stroke-width=".8"/>` +
        `<rect x="-5" y="4" width="4" height="14" rx="2" fill="#fff" opacity=".22"/>` +
        `<circle cx="0" cy="-3" r="3.5" fill="#e2e8f0" stroke="#475569" stroke-width=".7"/>` +
        `</g>`;

      // Rear insulators behind front bracket lip, then brackets, then front insulators (hugging directly under PC1 bottom at y=1034)
      o +=
        insulator(bx + 114, by + 106, 0.92) +
        insulator(bx + 294, by + 106, 0.92) +
        bracket(bx + 124) +
        bracket(bx + 304) +
        insulator(bx + 82, by + 88, 1.05) +
        insulator(bx + 262, by + 88, 1.05);

      const pcPowered = d.pcPow;
      const swLed = (lx: number, ly: number, on: boolean) =>
        on
          ? `<circle cx="${lx}" cy="${ly}" r="3.2" fill="#22ff55" opacity=".4"/><circle cx="${lx}" cy="${ly}" r="1.5" fill="#6dff4a"/>`
          : `<circle cx="${lx}" cy="${ly}" r="1.4" fill="#1e293b"/>`;

      // Outward-facing real HP Pro Mini Rear Panel cropped cleanly from IMG_3420_a824c428.jpeg (390x86)
      // Color-matched 3.4px masks remove the thin cyan diagram lines so the unit reads as a real photograph
      const pcRearPhoto =
        `<g filter="url(#psh)">` +
        `<g transform="scale(0.8228) translate(-40 -342)">` +
        `<image href="${PC_REAL_PHOTOS.pcPorts}" width="554" height="554" clip-path="url(#pcRearFaceClip)"/>` +
        `</g>` +
        `</g>` +
        `<g pointer-events="none">` +
        `<rect x="74.5" y="61" width="3.5" height="24" fill="#242827"/>` +
        `<rect x="124.8" y="61" width="3.5" height="24" fill="#2c2722"/>` +
        `<rect x="168.4" y="4" width="3.4" height="28" fill="#4b4b50"/><rect x="168.4" y="32" width="3.4" height="6" fill="#1c2024"/><rect x="168.4" y="67" width="3.4" height="18" fill="#1e2823"/>` +
        `<rect x="231" y="64" width="3.5" height="21" fill="#24281d"/>` +
        `<rect x="293.6" y="4" width="3.4" height="44" fill="#43494f"/>` +
        `<rect x="293.6" y="48" width="3.4" height="4" fill="#1a1d21"/>` +
        `<rect x="364.2" y="66" width="3.5" height="19" fill="#18231c"/>` +
        `</g>`;

      const pcPowerBadge = s.panel.pcOff
        ? `<g pointer-events="none"><rect x="10" y="7" width="38" height="15" rx="3" fill="#b91c1c" stroke="#fecaca" stroke-width="1"/><text x="29" y="17.5" style="font:800 9px sans-serif;fill:#fff;text-anchor:middle;direction:ltr">OFF</text></g>`
        : '';
      const pcPwrLed = pcPowered
        ? '<circle cx="378" cy="22" r="3" fill="#38bdf8" style="filter:drop-shadow(0 0 5px #38bdf8)"/>'
        : '<circle cx="378" cy="22" r="2.5" fill="#1e293b" stroke="#475569" stroke-width=".6"/>';

      const pcPortCallouts = s.panel.pcPortsOpen
        ? `<g pointer-events="none">` +
          `<rect x="42" y="948" width="390" height="86" rx="12" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 3"/>` +
          (
            [
              [70.8, 908, 'DP 1.4', '#38bdf8'],
              [116.5, 928, 'DP 2', '#94a3b8'],
              [166.8, 908, 'HDMI 2.1', '#94a3b8'],
              [210.4, 928, '2×USB-A', '#94a3b8'],
              [335.6, 928, 'USB-A', '#94a3b8'],
              [372.8, 908, 'RJ-45 LAN', '#4ade80'],
              [408.1, 928, '19.5V DC', '#facc15'],
            ] as const
          )
            .map(([px, py, lbl, col]) => {
              const w0 = Math.max(40, lbl.length * 5.6 + 10);
              return (
                `<line x1="${px}" y1="${py + 8}" x2="${px}" y2="956" stroke="${col}" stroke-width="1.3" stroke-dasharray="2 2"/>` +
                `<circle cx="${px}" cy="956" r="2.2" fill="${col}"/>` +
                `<rect x="${px - w0 / 2}" y="${py - 8}" width="${w0}" height="15" rx="4" fill="#0f172a" stroke="${col}" stroke-width="1.1"/>` +
                `<text x="${px}" y="${py + 2.5}" style="font:700 8.2px 'IBM Plex Mono',sans-serif;fill:${col};text-anchor:middle;direction:ltr">${lbl}</text>`
              );
            })
            .join('') +
          `</g>`
        : '';

      const swOffBadge = s.panel.swOff
        ? `<g pointer-events="none"><rect x="11" y="4" width="38" height="14" rx="3" fill="#b91c1c" stroke="#fecaca" stroke-width=".9"/><text x="30" y="14" style="font:800 8.5px sans-serif;fill:#fff;text-anchor:middle;direction:ltr">OFF</text></g>`
        : '';

      const swPortCallouts = s.panel.swPortsOpen
        ? `<g pointer-events="none">` +
          `<rect x="760" y="980" width="60" height="122" rx="6" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 3"/>` +
          (
            [
              [1003, 'P5: PLC', d.plcLink ? '#4ade80' : '#94a3b8'],
              [1024, 'P4: PC1', d.pcLink ? '#4ade80' : '#94a3b8'],
              [1045, 'P3: HMI', d.hmiLink ? '#4ade80' : '#94a3b8'],
              [1068, 'P2: فاضي', '#64748b'],
              [1091, 'P1 · PWR', d.swPow ? '#4ade80' : '#ef4444'],
            ] as const
          )
            .map(([py, lbl, col]) => {
              const bx = 668;
              return (
                `<line x1="${bx + 76}" y1="${py}" x2="796" y2="${py}" stroke="${col}" stroke-width="1.2" stroke-dasharray="2 2"/>` +
                `<circle cx="796" cy="${py}" r="2.1" fill="${col}"/>` +
                `<rect x="${bx}" y="${py - 8}" width="76" height="15.5" rx="4" fill="#0f172a" stroke="${col}" stroke-width="1.1"/>` +
                `<text x="${bx + 38}" y="${py + 2.8}" style="font:700 8.2px sans-serif;fill:${col};text-anchor:middle;direction:ltr">${lbl}</text>`
              );
            })
            .join('') +
          `<rect x="748" y="936" width="80" height="15" rx="4" fill="#0f172a" stroke="#facc15" stroke-width="1.1"/>` +
          `<text x="788" y="946.5" style="font:700 8.2px 'IBM Plex Mono',sans-serif;fill:#facc15;text-anchor:middle;direction:ltr">IN: +24V / 0V</text>` +
          `</g>`
        : '';

      o +=
        G(
          'pc',
          part(
            s,
            'pc',
            pcRearPhoto +
              pcPwrLed +
              pcPowerBadge +
              // RJ-45 green link LED on the rear Ethernet jack when PC & Switch link is up
              (d.pcLink ? '<circle cx="324" cy="54" r="2.2" fill="#4ade80" style="filter:drop-shadow(0 0 4px #4ade80)"/>' : ''),
            'كمبيوتر PC1',
          ),
        ) +
        // White PC1 sticker placed neatly on the center-right blank expansion plate (x=252..308) leaving all real ports unobstructed
        `<g pointer-events="none"><rect x="${PXA.pc.x + 210}" y="${PXA.pc.y + 41}" width="56" height="24" rx="1.5" fill="#f8fafc" stroke="#94a3b8" stroke-width=".7"/><text x="${PXA.pc.x + 238}" y="${PXA.pc.y + 58}" style="font:700 13px sans-serif;text-anchor:middle;fill:#111">PC1</text></g>` +
        pcPortCallouts +
        G('sk', part(s, 'sk', PANEL_K.p_sk.d(lod), 'بريزة SK-1')) +
        nm('sk', 'SK-1') +
        G(
          'sw',
          part(
            s,
            'sw',
            PANEL_K.p_sw.d(lod) +
              swLed(55.5, 27, d.plcLink) +
              swLed(55.5, 50, d.pcLink) +
              swLed(55.5, 73, d.hmiLink) +
              swLed(55.5, 96, false) +
              swLed(55.5, 113, d.swPow) +
              swOffBadge,
            'سويتش SW-1',
          ),
        ) +
        swPortCallouts +
        nm('sw', 'SW-1');

      // PLC (Siemens S7-1200 CPU 1215C DC/DC/RLY + docked SM 1221 DC 16x24VDC expansion)
      const forceActive =
        Object.keys(s.panel.plcForceDi).length > 0 ||
        Object.keys(s.panel.plcForceDq).length > 0 ||
        s.panel.plcForceAqMv !== null;
      const smDi = s.sts.map((st) => Boolean(d.v && (st.es || st.p !== 1)));
      const plcSvg = plcFaceSvg({
        label: 'PLC1',
        powered: d.v,
        run: d.plcRun,
        error: d.plcFault,
        maint: d.plcFault || forceActive,
        di: d.ins,
        dq: d.qs,
        aqOn: d.aqVolts > 0.05,
        p1Link: d.plcLink,
        p1RxTx: d.plcLink,
        doorsOpen: true,
        mcInserted: !s.panel.plcMcRemoved,
        sb1232Installed: !s.panel.plcSbRemoved,
      });
      const smSvg = sm1221ExpansionSvg(d.v, smDi);

      o +=
        `<g transform="translate(${PXA.plc.x} ${PXA.plc.y}) scale(${PXA.plc.sc})">` +
        part(
          s,
          'plc',
          `<rect x="0" y="0" width="1002" height="645" fill="transparent"/>${plcSvg}`,
          'PLC CPU 1215C',
        ) +
        part(
          s,
          'sm',
          `<rect x="1002" y="0" width="298" height="645" fill="transparent"/>${smSvg}`,
          'وحدة التوسعة SM 1221 DC',
        ) +
        `</g>`;

      // Cable & Connector Helpers
      const selW = s.selectedWire;
      const cableGlowColors: Record<string, string> = {
        cpwr: '#ef4444',
        cdisp: '#ef4444',
        cmot: '#c084fc',
        cdoor: '#ef4444',
        ceth1: '#38bdf8',
        ceth2: '#38bdf8',
        ceth3: '#38bdf8',
        chmi24: '#facc15',
        cdp: '#f8fafc',
        cswp: '#facc15',
        cpw: '#ef4444',
        adp: '#facc15',
      };
      const traceCables: Array<{ id: string; d: string; col: string; endA: [number, number]; endB: [number, number] }> = [];
      const tube = (id: string, lb: string, dStr: string, c: string, sh: string, hi: string, w0: number) => {
        const isSel = selW === id;
        return part(
          s,
          id,
          `<g>` +
            `<path d="${dStr}" fill="none" stroke="transparent" stroke-width="14"/>` +
            (isSel
              ? `<path d="${dStr}" fill="none" stroke="${cableGlowColors[id] || '#38bdf8'}" stroke-width="${w0 + 10}" stroke-linecap="round" opacity=".5" style="filter:drop-shadow(0 0 8px ${cableGlowColors[id] || '#38bdf8'})"/>`
              : '') +
            `<path d="${dStr}" fill="none" stroke="${sh}" stroke-width="${w0 + 2}" stroke-linecap="round"/>` +
            `<path d="${dStr}" fill="none" stroke="${c}" stroke-width="${w0}" stroke-linecap="round"/>` +
            `<path d="${dStr}" fill="none" stroke="${hi}" stroke-width="${w0 * 0.28}" stroke-linecap="round" opacity=".75" transform="translate(${-w0 * 0.18} ${-w0 * 0.18})"/>` +
            `</g>`,
          lb,
        );
      };
      // Cat6 RJ-45 plug matching IMG_3390 (clear polycarbonate plug + gold pins + grey ribbed strain-relief boot)
      const rj = (x: number, y: number, r: number) =>
        `<g transform="translate(${x} ${y}) rotate(${r})" pointer-events="none">` +
        `<rect x="-2" y="-5.5" width="13" height="11" rx="1.5" fill="#e2e8f0" stroke="#64748b" stroke-width=".8" opacity=".95"/>` +
        `<rect x="1" y="-3.6" width="8" height="7.2" fill="#d4a74a" opacity=".9"/>` +
        `<rect x="-12" y="-4.5" width="11" height="9" rx="2" fill="#9ca3af" stroke="#4b5563" stroke-width=".8"/>` +
        `<path d="M-9 -4V4M-6 -4V4M-3 -4V4" stroke="#4b5563" stroke-width=".9"/>` +
        `</g>`;
      // 3D front-inserted RJ-45 plug seated INSIDE the metallic socket cage of SW-1 (swm.webp ports at x=701)
      const swPlugIn = (cx: number, cy: number, bootCol = '#cbd5e1', bootRim = '#64748b') =>
        `<g transform="translate(${cx} ${cy})" pointer-events="none">` +
        `<rect x="-7.5" y="-7.5" width="15" height="15" rx="1.5" fill="#07090c" opacity=".88"/>` +
        `<rect x="-6" y="-6" width="12" height="12" rx="1.5" fill="#cbd5e1" fill-opacity=".35" stroke="#94a3b8" stroke-width=".7"/>` +
        `<rect x="-4" y="-5.5" width="8" height="3" fill="#d4a74a" opacity=".85"/>` +
        `<rect x="-2.5" y="-7" width="5" height="2.5" rx=".7" fill="#e2e8f0" stroke="#64748b" stroke-width=".5"/>` +
        `<ellipse cx="1.5" cy="2" rx="5.5" ry="5" fill="#000" opacity=".42"/>` +
        `<rect x="-4.5" y="-3.8" width="9" height="8.5" rx="3" fill="${bootCol}" stroke="${bootRim}" stroke-width=".9"/>` +
        `<path d="M-3 -1.2h6M-2.5 1.5h5" stroke="${bootRim}" stroke-width=".8" opacity=".75"/>` +
        `</g>`;
      // 3D front-inserted white/silver DisplayPort plug seated inside PC1 rear DP 1.4 socket (70.8, 1006.4)
      const dpRearPlugIn = (cx: number, cy: number, unplugged = false) =>
        `<g transform="translate(${cx} ${cy})" pointer-events="none">` +
        (unplugged
          ? `<rect x="-6" y="-11" width="12" height="8" rx="1" fill="#d4a74a" stroke="#78350f" stroke-width=".8"/>`
          : `<rect x="-9" y="-4.5" width="18" height="9" rx="1.5" fill="#07090c" opacity=".88"/>`) +
        `<ellipse cx="1.5" cy="2.5" rx="8" ry="4.5" fill="#000" opacity=".45"/>` +
        `<rect x="-8" y="-3" width="16" height="11" rx="2" fill="#f1f5f9" stroke="#64748b" stroke-width="1"/>` +
        `<rect x="-4" y="7" width="8" height="6" rx="1.5" fill="#cbd5e1" stroke="#64748b" stroke-width=".8"/>` +
        `</g>`;
      const T3 = (dStr: string, w: number, c = '#23272c', glowCol?: string) =>
        (glowCol
          ? `<path d="${dStr}" fill="none" stroke="${glowCol}" stroke-width="${w + 11}" stroke-linecap="round" stroke-linejoin="round" opacity=".5" style="filter:drop-shadow(0 0 8px ${glowCol})"/>`
          : '') +
        `<path d="${dStr}" fill="none" stroke="#000" stroke-width="${w + 3.5}" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${dStr}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${dStr}" fill="none" stroke="#6a7179" stroke-width="${w * 0.22}" stroke-linecap="round" stroke-linejoin="round" opacity=".55" transform="translate(${-w * 0.18} ${-w * 0.18})"/>`;

      // HP Smart AC Power Adapter (G-2, IMG_3316 & IMG_3387): compact ribbed brick at bottom with cables routed INSIDE ducts
      const brickRibs = Array.from({ length: 36 }, (_, i) => {
        const rx = 434 + i * 9.5;
        return `<path d="M${rx} 1193v52" stroke="#060709" stroke-width="2.5"/><path d="M${rx + 2.5} 1193v52" stroke="#3a4048" stroke-width="1" opacity=".75"/>`;
      }).join('');

      const adpDcOut = s.panel.adpDcOut;
      const adpPlugX = adpDcOut ? 424 : 408.1;
      const adpPlugY = adpDcOut ? 1020 : 1003.1;
      const adpPath = `M854 1219 H1034 Q1044 1219 1044 1209 V906 Q1044 896 1034 896 H452 Q442 896 442 906 V984 C442 1004 434 1018 ${adpPlugX} ${adpPlugY}`;
      traceCables.push({ id: 'adp', d: adpPath, col: '#facc15', endA: [820, 1219], endB: [adpPlugX, adpPlugY] });
      const adpCable =
        `<g filter="url(#psh)">` +
        `<path d="${adpPath}" fill="none" stroke="transparent" stroke-width="16"/>` +
        T3(adpPath, 5.5, '#23272c', selW === 'adp' ? '#facc15' : undefined) +
        `</g>`;
      const adpPlugShape = adpDcOut
        ? `<g transform="translate(${adpPlugX} ${adpPlugY}) rotate(22)"><rect x="-12" y="-3" width="10" height="6" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width=".8"/><rect x="-14" y="-2.2" width="3" height="4.4" rx="1" fill="#eab308"/><rect x="-3" y="-5" width="11" height="11" rx="3" fill="#14171c" stroke="#000" stroke-width="1"/><rect x="6" y="-3.5" width="9" height="7" rx="2" fill="#23272c" stroke="#000" stroke-width="1"/></g>`
        : `<g transform="translate(408.1 1003.1)"><circle cx="0" cy="0" r="6" fill="#090b0d" stroke="#475569" stroke-width=".9"/><ellipse cx="1.5" cy="1.5" rx="6" ry="5" fill="#000" opacity=".45"/><rect x="-5" y="-5" width="11" height="11" rx="3" fill="#14171c" stroke="#000" stroke-width="1"/><rect x="4" y="-3.5" width="9" height="7" rx="2" fill="#23272c" stroke="#000" stroke-width="1"/></g>`;

      const c13Out = s.panel.c13Out;
      const c13Prongs = c13Out
        ? `<g pointer-events="none"><rect x="374" y="1212" width="16" height="14" rx="2" fill="#090b0d" stroke="#475569" stroke-width=".8"/><rect x="377" y="1214.5" width="11" height="2" fill="#e2e8f0"/><rect x="377" y="1218.5" width="11" height="2" fill="#e2e8f0"/><rect x="377" y="1222.5" width="11" height="2" fill="#e2e8f0"/></g>`
        : '';

      const adpBody =
        `<g filter="url(#psh)"${selW === 'adp' ? ' style="filter:drop-shadow(0 0 8px #facc15)"' : ''}>` +
        c13Prongs +
        // Tapered ribbed DC strain-relief boot on right end of brick (IMG_3316 / IMG_3387)
        `<path d="M818 1210h18l20 4v10l-20 4h-18z" fill="url(#bootg)" stroke="#000" stroke-width="1.3"/>` +
        `<path d="M839 1211v16M845 1212v14M850 1213v12" stroke="#3f464e" stroke-width="1"/>` +
        // Ferrite choke cylinder right outside PC1 real power socket (visible in IMG_3316)
        `<g transform="translate(432 1004) rotate(-10)"><rect x="-15" y="-8" width="30" height="16" rx="4.5" fill="url(#ferg)" stroke="#000" stroke-width="1.4"/><path d="M-9 -5V5M9 -5V5" stroke="#64748b" stroke-width="1" opacity=".45"/></g>` +
        adpPlugShape +
        // White underside spec sticker peeking slightly along top edge (exact detail in IMG_3316)
        `<rect x="502" y="1182" width="76" height="5.5" rx="1.2" fill="#e2e8f0" stroke="#94a3b8" stroke-width=".7"/>` +
        // HP Adapter Brick Body (horizontal bottom, compact matte charcoal with vertical ribs)
        `<rect x="390" y="1186" width="430" height="66" rx="9" fill="url(#adF)" stroke="#050607" stroke-width="1.8"/>` +
        `<rect x="394" y="1188" width="422" height="6" rx="3" fill="#32373f" opacity=".6"/>` +
        `<path d="M428 1187v64M782 1187v64" stroke="#050607" stroke-width="1.4" opacity=".75"/>` +
        brickRibs +
        `<rect x="390" y="1186" width="430" height="66" rx="9" fill="url(#adS)"/>` +
        // Green AC-Present indicator LED on HP brick
        `<circle cx="798" cy="1197" r="3" fill="${d.adpPow ? '#4ade80' : '#1e293b'}" ${d.adpPow ? glow('#4ade80') : 'stroke="#475569" stroke-width=".6"'}/>` +
        `</g>`;

      // IEC C13 to Schuko AC Power Cord (IMG_3388 & IMG_3316): tucked inside bottom duct -> up behind brick to SK-1 Schuko plug
      const plugUnplugged = s.panel.plugOut;
      const plugTransform = plugUnplugged
        ? 'translate(668 1090) rotate(48 30 22)'
        : 'translate(638.15 1018.5) rotate(32 30 22)';
      const plugProngs = plugUnplugged
        ? `<rect x="20" y="-8" width="4" height="14" rx="1.5" fill="#e2e8f0" stroke="#475569" stroke-width=".7"/>` +
          `<rect x="36" y="-8" width="4" height="14" rx="1.5" fill="#e2e8f0" stroke="#475569" stroke-width=".7"/>`
        : '';
      const plg =
        `<g filter="url(#psh)" transform="${plugTransform}">` +
        plugProngs +
        `<path d="M8 22A22 24 0 0 1 52 22V38Q52 46 42 47H18Q8 46 8 38Z" fill="url(#bootg)" stroke="#000" stroke-width="1.8"/>` +
        `<ellipse cx="30" cy="22" rx="8" ry="10" fill="#0b0c0e" opacity=".6"/>` +
        `<rect x="17" y="45" width="26" height="22" rx="4" fill="url(#bootg)" stroke="#000" stroke-width="1.4"/>` +
        `<path d="M20 51h20M20 57h20M20 62h20" stroke="#3b4148" stroke-width="1"/>` +
        `</g>`;
      const acbStartX = c13Out ? 306 : 330;
      const acbEnd = plugUnplugged ? '657 1140' : '644.3 1078.7';
      const acbEndPt: [number, number] = plugUnplugged ? [657, 1140] : [644.3, 1078.7];
      const acbPath = `M${acbStartX} 1219 H${c13Out ? 298 : 322} Q${c13Out ? 290 : 314} 1219 ${c13Out ? 290 : 314} 1227 V1231 Q${c13Out ? 290 : 314} 1239 ${c13Out ? 298 : 322} 1239 H616 Q626 1239 626 1229 V1158 C626 1138 634 1118 ${acbEnd}`;
      traceCables.push({ id: 'cpw', d: acbPath, col: '#ef4444', endA: [acbStartX, 1219], endB: acbEndPt });
      const acbCable =
        `<g filter="url(#psh)">` +
        `<path d="${acbPath}" fill="none" stroke="transparent" stroke-width="16"/>` +
        T3(acbPath, 6.2, '#23272c', selW === 'cpw' ? '#ef4444' : undefined) +
        `</g>`;
      const acbHead =
        `<g filter="url(#psh)" transform="translate(${c13Out ? -24 : 0} 0)">` +
        // Molded IEC C13 female plug seated horizontally into left inlet of HP brick (IMG_3316 / IMG_3388)
        `<path d="M328 1212h18v14h-18z" fill="url(#bootg)" stroke="#000" stroke-width="1.3"/>` +
        `<rect x="346" y="1208" width="44" height="22" rx="3.5" fill="url(#bootg)" stroke="#000" stroke-width="1.5"/>` +
        `<path d="M354 1210v18M361 1210v18M368 1210v18M375 1210v18" stroke="#3f464e" stroke-width="1.2"/>` +
        `</g>`;

      o += part(s, 'plg', plg, 'فيشة الشاحن (Schuko)');
      o += part(s, 'cpw', acbCable, 'كابل كهرباء الشاحن C13');
      o += part(s, 'adp', adpCable, 'شاحن الكمبيوتر HP');

      const E = '#cbd5e1';
      const ES = '#64748b';
      const EH = '#f8fafc';
      if (s.showCables) {
        // 1. Grey/White Cat6 RJ-45 Ethernet cable: PC1 RJ-45 -> up right of PC1 into middle duct -> down into SW-1 Port 4
        const eth1StartY = s.panel.eth1Out ? 1024 : 1008.5;
        const ceth1Path = `M372.8 ${eth1StartY} V1034 Q372.8 1044 382.8 1044 H446 Q456 1044 456 1034 V918 Q456 908 466 908 H808 Q818 908 818 918 V1016 Q818 1024 801 1024`;
        traceCables.push({ id: 'ceth1', d: ceth1Path, col: '#38bdf8', endA: [372.8, eth1StartY], endB: [801, 1024] });
        o +=
          tube('ceth1', 'كابل شبكة PC1', ceth1Path, E, ES, EH, 5.8) +
          (s.panel.eth1Out ? rj(372.8, 1024, -90) : swPlugIn(372.8, 1008.5, '#9ca3af', '#4b5563')) +
          swPlugIn(801, 1024, '#9ca3af', '#4b5563');

        // 2. White PROFINET Ethernet cable: PLC P1 -> Row-1 bottom duct -> right vertical duct -> Row-2 top duct -> SW-1 Port 5
        const plcEthX = +(PXA.plc.x + 112 * PXA.plc.sc).toFixed(1);
        const plcEthY = +(PXA.plc.y + 611 * PXA.plc.sc).toFixed(1);
        const eth2StartY = s.panel.eth2Out ? plcEthY + 24 : plcEthY + 6;
        const ceth2Path = `M${plcEthX} ${eth2StartY} V706 Q${plcEthX} 716 ${plcEthX + 10} 716 H1022 Q1032 716 1032 726 V878 Q1032 888 1022 888 H820 Q810 888 810 898 V995 Q810 1003 801 1003`;
        traceCables.push({ id: 'ceth2', d: ceth2Path, col: '#38bdf8', endA: [plcEthX, eth2StartY], endB: [801, 1003] });
        o +=
          tube('ceth2', 'كابل شبكة PLC (P1)', ceth2Path, '#d8d4c8', '#6f6c63', '#f6f4ec', 6.2) +
          rj(plcEthX, s.panel.eth2Out ? plcEthY + 19 : plcEthY, -90) +
          swPlugIn(801, 1003, '#d8d4c8', '#6f6c63');

        // 3. White Ethernet cable: SW-1 Port 3 -> bottom duct -> spiral wrap across hinge -> KTP400 PROFINET (LAN) X1 P1 on open door
        const eth3StartX = s.panel.eth3Out ? 819 : 801;
        const ceth3CabinetPath = `M${eth3StartX} 1045 H824 Q832 1045 832 1055 V1226 Q832 1236 842 1236 H1032 Q1044 1236 1052 1218 L1085 1126 C1130 1104 1175 964 1255 950`;
        const ceth3FullPath = s.showDoorBack
          ? `${ceth3CabinetPath} H1366 Q1380 950 1380 936 V858`
          : `M${eth3StartX} 1045 H824 Q832 1045 832 1055 V1235`;
        traceCables.push({
          id: 'ceth3',
          d: ceth3FullPath,
          col: '#38bdf8',
          endA: [eth3StartX, 1045],
          endB: s.showDoorBack ? [1380, 858] : [832, 1235],
        });
        // When door back is open, the door-side entry into KTP400 X1 P1 is drawn after ktp400RearSvg so the RJ45 boot sits visibly inside the port
        o +=
          tube(
            'ceth3',
            'كابل شاشة سيمنز',
            s.showDoorBack ? ceth3CabinetPath : ceth3FullPath,
            '#d8d4c8',
            '#6f6c63',
            '#f6f4ec',
            5.8,
          ) +
          (s.panel.eth3Out ? rj(819, 1045, 180) : swPlugIn(801, 1045, '#d8d4c8', '#6f6c63')) +
          (s.showDoorBack
            ? ''
            : '<text x="832" y="1164" style="font:700 10px sans-serif;text-anchor:middle;fill:#111827">شاشة سيمنز</text>');

        // 4. Single White DisplayPort 1.4 cable seated directly inside PC1 real rear DP 1.4 socket (70.8, 1006.4) -> Production Display
        const dpStartY = s.panel.dpOut ? 1030 : 1014;
        const cdpPath = `M70.8 ${dpStartY}C71 1068 68 1092 68 1114`;
        traceCables.push({ id: 'cdp', d: cdpPath, col: '#f8fafc', endA: [70.8, dpStartY], endB: [68, 1114] });
        o +=
          tube('cdp', 'كابل شاشة العرض', cdpPath, '#f8fafc', '#94a3b8', '#ffffff', 5.5) +
          dpRearPlugIn(70.8, s.panel.dpOut ? 1024 : 1006.4, s.panel.dpOut) +
          '<g pointer-events="none"><rect x="63" y="1110" width="10" height="5" fill="#c9a24a"/></g>' +
          '<text x="68" y="1127" style="font:700 10px sans-serif;text-anchor:middle;fill:#111827">شاشة العرض</text>';

        // 6. 24V Barrel Pin ("إبرة") DC Power Plug seated on top of SW-1 (787.6, 980) fed from top X1 (+24 & 024) via right duct
        const swPwrDy = s.panel.swPowerOut ? -17 : 0;
        const swPwrX1 = epos('x1.+24#4')?.x ?? 492.5;
        const cswpStartY = 952 + swPwrDy;
        const cswpPath = `M787.6 ${cswpStartY} V902 Q787.6 892 797.6 892 H1026 Q1036 892 1036 882 V378 Q1036 368 1026 368 H${swPwrX1 + 10} Q${swPwrX1} 368 ${swPwrX1} 358 V262`;
        traceCables.push({ id: 'cswp', d: cswpPath, col: '#facc15', endA: [787.6, cswpStartY], endB: [swPwrX1, 262] });
        o +=
          tube('cswp', 'كابل تغذية السويتش 24V (فيشة إبرة)', cswpPath, '#1c1f23', '#000', '#555b63', 4.8) +
          `<g transform="translate(0 ${swPwrDy})" pointer-events="none">` +
          `<rect x="782.5" y="977" width="10.2" height="4.5" rx="1" fill="#eab308" stroke="#854d0e" stroke-width=".7"/>` +
          `<rect x="785.2" y="972" width="4.8" height="6" fill="#cbd5e1" stroke="#475569" stroke-width=".6"/>` +
          `<rect x="783" y="959" width="9.2" height="14" rx="2" fill="#15171a" stroke="#000" stroke-width=".8"/>` +
          `<path d="M784 950h7.2l1.2 9h-9.6z" fill="#1f2328" stroke="#000" stroke-width=".8"/>` +
          `<path d="M784.5 953h6.2M784 956h7.2" stroke="#4b5563" stroke-width=".8"/>` +
          `</g>`;
      }

      // Terminal screws & names overlay
      const USED = new Set(PWL_CACHE.flatMap((w) => [w.a, w.b]));
      let sc2 = '';
      Object.keys(PXA).forEach((k) => {
        if (k === 'inv') return; // V20 faceplate already draws high-contrast terminal labels & numbers
        const p = PXA[k];
        const r = cl(p.sc * 8, 2.5, 5.5);
        const fs = cl(p.sc * 14, 4.2, 8.5);
        const q = cl(p.sc * 1.5, 0.7, 1.1);
        PANEL_K[p.k].t.forEach((t) => {
          const x = p.x + t[1] * p.sc;
          const y = p.y + t[2] * p.sc;
          const up = t[2] === 0;
          const ly = up ? y + (k === 'plc' ? 13 : 12 * q + 3) : y - (k === 'plc' ? 13 : 12 * q + 3);
          if (!USED.has(`${k}.${t[0]}`)) return;
          if (k !== 'plc') {
            sc2 += `<circle cx="${x}" cy="${y}" r="${r * 0.85}" fill="none" stroke="#fde68a" stroke-opacity=".55" stroke-width=".7"/>`;
            sc2 += `<text transform="rotate(-90 ${x} ${ly})" x="${x}" y="${ly + fs * 0.35}" style="font:700 ${fs}px sans-serif;text-anchor:middle;fill:#fff;stroke:#000;stroke-width:${fs > 6 ? 0.9 : 0.6};paint-order:stroke;direction:ltr">${t[4] ?? t[0]}</text>`;
          }
        });
      });
      o += `<g pointer-events="none">${sc2}</g>`;

      // Panel wires with copper ferrules, white labels & cuttable indicators
      const cnt: Record<string, number> = {};
      const idx: Record<string, number> = {};
      const ends = (w: (typeof PWL_CACHE)[number]) => {
        const res: Array<[string, NonNullable<ReturnType<typeof epos>>]> = [];
        [w.a, w.b].forEach((e) => {
          const ep = epos(e, w.top);
          if (ep) res.push([e, ep]);
        });
        return res;
      };
      PWL_CACHE.forEach((w) => {
        if (w.a.split('.')[0] === w.b.split('.')[0] && w.b.indexOf('.') > 0) return;
        ends(w).forEach((a) => {
          const key = a[0] + (w.top ? '^' : '');
          cnt[key] = (cnt[key] || 0) + 1;
        });
      });

      const traceWires: Array<{
        wireId: number;
        col: string;
        pts: Array<{ x: number; y: number; yd: number; ductEntry?: [number, number] }>;
        directPath?: string;
        extTag?: string;
      }> = [];

      PWL_CACHE.forEach((w) => {
        const isCut = Boolean(s.cut[w.id]);
        const on = wlive(s, w, d);
        const isWireSel = selW === `pw${w.id}`;
        const wireDim = '';
        const dash = `stroke-dashoffset:${-(s.t / 40) % 13}`;
        if (w.b.indexOf('.') > 0 && w.a.split('.')[0] === w.b.split('.')[0]) {
          const A = epos(w.a);
          const B = epos(w.b);
          if (!A || !B) return;
          const isInvJumper = w.a.startsWith('inv.');
          const pStr = isInvJumper
            ? `M${A.x} ${A.y}C${A.x + 4} ${A.y - 16} ${B.x - 4} ${B.y - 16} ${B.x} ${B.y}`
            : `M${A.x} ${A.y}V${A.y + 16}H${B.x}V${B.y}`;
          if (isWireSel) {
            traceWires.push({
              wireId: w.id,
              col: w.col,
              pts: [
                { x: A.x, y: A.y, yd: A.y },
                { x: B.x, y: B.y, yd: B.y },
              ],
              directPath: pStr,
            });
          }
          o += part(
            s,
            `pw${w.id}`,
            `<g${wireDim}>` +
              `<path d="${pStr}" stroke="transparent" stroke-width="12" fill="none"/>` +
              (isWireSel
                ? `<path d="${pStr}" stroke="${w.col}" stroke-width="8" fill="none" opacity=".55" style="filter:drop-shadow(0 0 6px ${w.col})"/>`
                : '') +
              `<path d="${pStr}" stroke="${isCut ? '#ef4444' : '#0a0a0a'}" ${isCut ? 'stroke-dasharray="4 4"' : ''} stroke-width="${isInvJumper ? 2.6 : 3}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
              (on ? `<path class="w on" style="--c:${w.col};stroke-width:1.3;${dash}" d="${pStr}"/>` : '') +
              (isInvJumper ? '' : slvScaled((A.x + B.x) / 2, A.y + 16, w.label, 0.8)) +
              `</g>`,
            `سلك ${w.label}`,
          );
          return;
        }
        const collectedEnds: Array<{ x: number; y: number; yd: number; ductEntry?: [number, number] }> = [];
        ends(w).forEach((a) => {
          const e = a[0];
          const p = a[1];
          const key = e + (w.top ? '^' : '');
          const n = cnt[key] || 1;
          const i = (idx[key] = (idx[key] ?? -1) + 1);
          const q = cl(p.sc * 1.6, 0.5, 1);
          const lw = cl(p.sc * 6.5, 2.6, 4.4);
          const stepDx = n > 1 ? Math.min(1.4 * q + 1.4, 9.6 / (n - 1)) : 0;
          const dx = (i - (n - 1) / 2) * stepDx;
          const x = p.x + dx;
          const topLaneEndY: Record<number, number> = {
            1016: 82,
            1015: 87,
            1001: 92,
            1002: 97,
            1005: 102,
            1011: 85,
            1012: 91,
            1013: 97,
            1003: 110,
            1004: 116,
            1006: 344,
            1007: 350,
          };
          const y1 = topLaneEndY[w.id] ?? p.yd;

          // Real-world V20 4-lane separated I/O bundle (8, 5, 13, 2 from IMG_3321) gathered by a single white zip-tie before Row-1 duct
          const isInvIo = p.k === 'inv' && /^inv\.(2|5|8|13)$/.test(e);
          if (isInvIo) {
            const laneCfg: Record<string, { laneY: number; tieY: number; ductY: number; sx: number; pth: string }> = {
              'inv.8': {
                laneY: 765,
                tieY: 774,
                ductY: 712,
                sx: 150,
                pth: `M${x} ${p.y + 2} Q${x + 3} 765 ${x + 12} 765 H168 L186 774 Q198 774 207 748 L225 712`,
              },
              'inv.5': {
                laneY: 779,
                tieY: 778,
                ductY: 716,
                sx: 150,
                pth: `M${x} ${p.y + 2} V773 Q${x} 779 ${x + 9} 779 H168 L186 778 Q200 778 210 753 L225 716`,
              },
              'inv.13': {
                laneY: 793,
                tieY: 782,
                ductY: 720,
                sx: 142,
                pth: `M${x} ${p.y + 2} C${x - 4} 750 ${x - 8} 766 ${x - 8} 783 Q${x - 8} 793 ${x + 2} 793 H168 L186 782 Q202 782 213 758 L225 720`,
              },
              'inv.2': {
                laneY: 807,
                tieY: 786,
                ductY: 724,
                sx: 142,
                pth: `M${x} ${p.y + 2} V798 Q${x} 807 ${x + 10} 807 H168 L186 786 Q204 786 216 763 L225 724`,
              },
            };
            const cfg = laneCfg[e];
            collectedEnds.push({ x, y: p.y, yd: cfg.ductY, ductEntry: [225, cfg.ductY] });
            const txt = isCut ? `✂ ${w.label}` : w.label;
            const sw = Math.max(16, txt.length * 5.6 + 8);
            const sh = 10.5;
            const sleeveH =
              `<g pointer-events="none">` +
              `<rect x="${cfg.sx - sw / 2}" y="${cfg.laneY - sh / 2}" width="${sw}" height="${sh}" rx="2.2" fill="#ffffff" stroke="#334155" stroke-width=".9"/>` +
              `<text x="${cfg.sx}" y="${cfg.laneY + 3}" style="font:800 8.5px sans-serif;text-anchor:middle;fill:#0f172a;direction:ltr">${txt}</text>` +
              `</g>`;
            // Single white zip-tie drawn once on the top wire (inv.8) so it wraps the whole 4-wire bundle cleanly
            const zipTie =
              e === 'inv.8'
                ? `<g pointer-events="none">` +
                  `<rect x="184" y="771" width="4.4" height="18" rx="1.8" fill="#f8fafc" stroke="#64748b" stroke-width=".85"/>` +
                  `<line x1="184.6" y1="774" x2="187.8" y2="774" stroke="#cbd5e1" stroke-width=".7"/>` +
                  `<line x1="184.6" y1="778" x2="187.8" y2="778" stroke="#cbd5e1" stroke-width=".7"/>` +
                  `<line x1="184.6" y1="782" x2="187.8" y2="782" stroke="#cbd5e1" stroke-width=".7"/>` +
                  `<rect x="183.5" y="786.5" width="5.6" height="5.5" rx="1" fill="#e2e8f0" stroke="#475569" stroke-width=".85"/>` +
                  `</g>`
                : '';
            o += part(
              s,
              `pw${w.id}`,
              `<g${wireDim}>` +
                `<path d="${cfg.pth}" stroke="transparent" stroke-width="10" fill="none"/>` +
                (isWireSel
                  ? `<path d="${cfg.pth}" stroke="${w.col}" stroke-width="${lw + 6}" stroke-linecap="round" fill="none" opacity=".55" style="filter:drop-shadow(0 0 6px ${w.col})"/>`
                  : '') +
                `<path d="${cfg.pth}" stroke="${isCut ? '#ef4444' : '#0a0a0a'}" ${isCut ? 'stroke-dasharray="4 4"' : ''} stroke-width="${lw * 0.88}" stroke-linecap="round" fill="none"/>` +
                `<path d="${cfg.pth}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="${lw * 0.24}" stroke-linecap="round" pointer-events="none"/>` +
                (on
                  ? `<path class="w on" style="--c:${w.col};stroke-width:${lw * 0.3};stroke-dasharray:none;filter:drop-shadow(0 0 2px var(--c))" d="${cfg.pth}"/>`
                  : '') +
                sleeveH +
                zipTie +
                `</g>`,
              `سلك ${w.label}`,
            );
            return;
          }

          const lvl = p.k === 'plc' ? (Math.round((p.x - 680) / 6.6) % 3 + 3) % 3 : 0;
          const isMotorFork = p.k === 'inv' && /^inv\.[UVW]$/.test(e);
          const sy = isMotorFork
            ? 856
            : p.k === 'x1' && p.dir < 0
              ? 136
              : p.y + (y1 - p.y) * 0.5 + p.dir * lvl * 16 + (i % 2 ? p.dir * 14 : 0);
          const isPlc = p.k === 'plc';
          const fe = isPlc ? 2.8 : 9 * q;
          const ferY = p.dir < 0 ? p.y - fe : isPlc ? p.y : p.y + 1;
          const ferW = isPlc ? lw * 1.16 : lw * 1.44;
          const pth = p.off
            ? `M${x} ${p.y + p.dir * fe}V${p.y + p.dir * (p.jy || 0)}H${x + p.off}V${y1}`
            : `M${x} ${p.y + p.dir * fe}V${y1}`;
          collectedEnds.push({
            x: x + (p.off || 0),
            y: p.y,
            yd: y1,
          });
          const sleeveCol = isMotorFork ? '#dc2626' : '#d6a64a';
          const sleeveRim = isMotorFork ? '#7f1d1d' : '#8a6a1f';
          const srcJacketCol =
            w.b === 'src'
              ? w.id === 1001
                ? '#dc2626'
                : w.id === 1002
                  ? '#2563eb'
                  : '#16a34a'
              : w.b === 'disp'
                ? w.id === 1016
                  ? '#dc2626'
                  : w.id === 1015
                    ? '#2563eb'
                    : '#16a34a'
                : w.b === 'motor'
                  ? w.id === 1018
                    ? '#16a34a'
                    : w.id === 1012
                      ? '#eab308'
                      : w.id === 1013
                        ? '#2563eb'
                        : '#0a0a0a'
                  : '#0a0a0a';
          const isPeCore = (w.b === 'src' && w.id === 1005) || (w.b === 'disp' && w.id === 1017) || (w.b === 'motor' && w.id === 1018);
          o += part(
            s,
            `pw${w.id}`,
            `<g${wireDim}>` +
              `<path d="${pth}" stroke="transparent" stroke-width="${Math.max(9, lw * 3)}" fill="none"/>` +
              (isWireSel
                ? `<path d="${pth}" stroke="${w.col}" stroke-width="${lw + 6}" stroke-linecap="round" fill="none" opacity=".55" style="filter:drop-shadow(0 0 6px ${w.col})"/>`
                : '') +
              `<rect x="${x - ferW / 2}" y="${ferY}" width="${ferW}" height="${fe * (isMotorFork ? 1.4 : 1)}" rx="1" fill="${sleeveCol}" stroke="${sleeveRim}" stroke-width=".45"/>` +
              `<path d="${pth}" stroke="${isCut ? '#ef4444' : srcJacketCol}" ${isCut ? 'stroke-dasharray="4 4"' : ''} stroke-width="${lw}" stroke-linecap="round" fill="none"/>` +
              (isPeCore
                ? `<path d="${pth}" stroke="#eab308" stroke-width="${lw * 0.72}" stroke-dasharray="5 5" stroke-linecap="round" fill="none" pointer-events="none"/>`
                : `<path d="${pth}" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="${lw * 0.28}" stroke-linecap="round" transform="translate(${-lw * 0.22} 0)" pointer-events="none"/>`) +
              (on
                ? `<path class="w on" style="--c:${w.col};stroke-width:${lw * 0.3};stroke-dasharray:none;filter:drop-shadow(0 0 2px var(--c))" d="${pth}" transform="translate(${-lw * 0.2} 0)"/>`
                : '') +
              slvScaled(x + (p.off || 0), sy, isCut ? `✂ ${w.label}` : w.label, isMotorFork ? q * 1.15 : q) +
              `</g>`,
            `سلك ${w.label}`,
          );
        });
        if (isWireSel && collectedEnds.length > 0) {
          const extTag =
            w.b === 'disp'
              ? 'جلاند #1 · فيشة شاشة العرض'
              : w.b === 'src'
                ? 'جلاند #2 · كابل التغذية'
                : w.b === 'main'
                  ? 'مفتاح الباب EMAS 20A'
                  : w.b === 'motor'
                    ? 'جلاند #3 · الموتور 1M5'
                    : w.b === 'sk'
                      ? 'بريزة SK-1'
                      : undefined;
          if (w.b === 'sk') {
            const skL = epos('sk.L');
            if (skL) collectedEnds.push({ x: skL.x, y: skL.y, yd: skL.yd });
          }
          let directPath: string | undefined;
          if (w.b === 'disp' && collectedEnds.length === 1) {
            const p0 = collectedEnds[0];
            const dispLane = w.id === 1016 ? 75 : 80;
            directPath = `M${p0.x} ${p0.y} V${dispLane + 7} Q${p0.x} ${dispLane} ${p0.x - 7} ${dispLane} H126 Q118 ${dispLane} 118 ${dispLane - 6} V-36 C118 -58 153 -58 153 -38 V2`;
          } else if (w.b === 'src' && collectedEnds.length === 1) {
            const p0 = collectedEnds[0];
            const srcLane = w.id === 1001 ? 85 : w.id === 1002 ? 90 : 95;
            directPath = `M${p0.x} ${p0.y} V${srcLane + 7} Q${p0.x} ${srcLane} ${p0.x + 7} ${srcLane} H180 Q188 ${srcLane} 188 ${srcLane - 6} V-86`;
          } else if (w.b === 'motor' && collectedEnds.length === 1) {
            const p0 = collectedEnds[0];
            const motLane = w.id === 1011 ? 78 : w.id === 1012 ? 84 : 90;
            directPath = `M${p0.x} ${p0.y} V${motLane + 7} Q${p0.x} ${motLane} ${p0.x - 7} ${motLane} H266 Q258 ${motLane} 258 ${motLane - 6} V-86`;
          } else if (w.b === 'main' && collectedEnds.length === 1) {
            const p0 = collectedEnds[0];
            if (w.id === 1006) directPath = `M${p0.x} ${p0.y} V344 H1025 V1082 H1042 V1072`;
            else if (w.id === 1007) directPath = `M${p0.x} ${p0.y} V350 H1031 V1082 H1052 V1072`;
            else if (w.id === 1003) directPath = `M${p0.x} ${p0.y} V110 Q${p0.x} 102 ${p0.x + 8} 102 H1042 Q1050 102 1050 110 V1016`;
            else if (w.id === 1004) directPath = `M${p0.x} ${p0.y} V116 Q${p0.x} 108 ${p0.x + 8} 108 H1036 Q1044 108 1044 116 V1016`;
          }
          traceWires.push({ wireId: w.id, col: w.col, pts: collectedEnds, directPath, extTag });
        }
      });

      // Top 10 PG Cable Glands + Cable #1 (Main 220V Grey Multi-Core -> X1 L/PE/N) + Door Switch EMAS 20A Harness (all cables top-only)
      const pgGlandSvg = (cx: number, yPlate: number, dir: -1 | 1, num: number, active = false, spiral = false) =>
        `<g transform="translate(${cx} ${yPlate}) scale(1 ${dir === -1 ? 1 : -1})" filter="url(#psh)">` +
        `<rect x="-19" y="-6" width="38" height="7" rx="1.5" fill="url(#pgNut)" stroke="#334155" stroke-width=".9"/>` +
        `<line x1="-8" y1="-6" x2="-8" y2="1" stroke="#475569" stroke-width=".8"/>` +
        `<line x1="8" y1="-6" x2="8" y2="1" stroke="#475569" stroke-width=".8"/>` +
        `<rect x="-12" y="-15" width="24" height="9" rx="1" fill="url(#pgBody)" stroke="#334155" stroke-width=".8"/>` +
        `<path d="M-11.5 -12h23M-11.5 -9h23" stroke="#475569" stroke-width=".8" opacity=".7"/>` +
        (spiral
          ? `<path d="M-13 -15L-9 -34H9L13 -15Z" fill="url(#pgNut)" stroke="#334155" stroke-width=".9"/>` +
            `<path d="M-7 -33V-17M-2.5 -33V-17M2.5 -33V-17M7 -33V-17" stroke="#1e293b" stroke-width="1.3"/>`
          : `<path d="M-16 -15h32v11q0 3-4 4h-24q-4-1-4-4z" transform="translate(0 -14)" fill="url(#pgNut)" stroke="#334155" stroke-width=".9"/>` +
            `<path d="M-10 -28v12M-4 -28v12M2 -28v12M8 -28v12" stroke="#475569" stroke-width=".9" opacity=".75"/>` +
            `<rect x="-9" y="-32" width="18" height="4" rx="1.5" fill="#334155" stroke="#1e293b" stroke-width=".7"/>`) +
        `<circle cx="0" cy="${dir === -1 ? -21 : -21}" r="6.5" fill="${active ? '#ef4444' : '#0f172a'}" fill-opacity=".86" stroke="${active ? '#fecaca' : '#64748b'}" stroke-width=".9"/>` +
        `<text x="0" y="${dir === -1 ? -18.3 : -24}" transform="${dir === 1 ? 'scale(1 -1)' : ''}" style="font:800 8.5px sans-serif;fill:#f8fafc;text-anchor:middle">${num}</text>` +
        `</g>`;

      // Cable #1: Top Gland #1 (x=118) -> Display Screen cable with Female Trailing Socket (فيشة نتاية at x=153)
      // Inside cabinet: 2 cores only (L1 y=75->82, N1 y=80->87) routed above cpwr lanes — NO PE in display cable
      const dispX_L1 = epos('x1.L1#2', 1)?.x ?? 162.5;
      const dispX_N1 = epos('x1.N1#2', 1)?.x ?? 237.5;
      const dispExtLoop = `M118 22 V-36 C118 -58 153 -58 153 -38`;
      const dispCoreL1 = `M118 50 V69 Q118 75 126 75 H${dispX_L1 - 7} Q${dispX_L1} 75 ${dispX_L1} 82`;
      const dispCoreN1 = `M118 50 V74 Q118 80 126 80 H${dispX_N1 - 7} Q${dispX_N1} 80 ${dispX_N1} 87`;
      const cdispTrace = `M153 2 V-38 C153 -58 118 -58 118 -36 V69 Q118 75 126 75 H${dispX_L1 - 7} Q${dispX_L1} 75 ${dispX_L1} 82 V170 M118 50 V74 Q118 80 126 80 H${dispX_N1 - 7} Q${dispX_N1} 80 ${dispX_N1} 87 V170`;
      traceCables.push({ id: 'cdisp', d: cdispTrace, col: '#ef4444', endA: [153, 2], endB: [dispX_N1, 170] });

      o += part(
        s,
        'cdisp',
        `<g>` +
          `<path d="${dispExtLoop} V8" fill="none" stroke="transparent" stroke-width="32"/>` +
          `<rect x="104" y="18" width="28" height="66" fill="transparent"/>` +
          (selW === 'cdisp'
            ? `<path d="${dispExtLoop}" fill="none" stroke="#ef4444" stroke-width="15" stroke-linecap="round" opacity=".45" style="filter:drop-shadow(0 0 8px #ef4444)"/>`
            : '') +
          `<path d="${dispExtLoop}" fill="none" stroke="#1e293b" stroke-width="9.5" stroke-linecap="round"/>` +
          `<path d="${dispExtLoop}" fill="none" stroke="#64748b" stroke-width="7.2" stroke-linecap="round"/>` +
          `<path d="${dispExtLoop}" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" opacity=".55" transform="translate(-1.5 -1)"/>` +
          // Female inline Schuko/2-pin trailing socket (فيشة نتاية) wrapped in white insulating tape
          `<g transform="translate(153 -20)" filter="url(#psh)">` +
          `<path d="M-4.5 -18 L-7.5 -7 H7.5 L4.5 -18 Z" fill="#181b20" stroke="#020617" stroke-width=".9"/>` +
          `<path d="M-5.2 -14 H5.2 M-6 -10.5 H6" stroke="#334155" stroke-width=".9"/>` +
          `<rect x="-11.5" y="-7" width="23" height="27" rx="4.5" fill="#181b20" stroke="#020617" stroke-width="1.1"/>` +
          `<rect x="-12.2" y="-3" width="24.4" height="14" rx="2" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".85"/>` +
          `<path d="M-12 1.5 L12 -1.2 M-12 6.8 L12 4.2" stroke="#cbd5e1" stroke-width=".9"/>` +
          `<ellipse cx="0" cy="21" rx="11.5" ry="6.6" fill="#1e293b" stroke="#020617" stroke-width="1.1"/>` +
          `<ellipse cx="0" cy="21" rx="8.6" ry="4.7" fill="#070a0f" stroke="${d.main ? '#ef4444' : '#475569'}" stroke-width=".85"/>` +
          `<rect x="-1.2" y="16.1" width="2.4" height="2" rx=".5" fill="#cbd5e1"/>` +
          `<rect x="-1.2" y="24" width="2.4" height="2" rx=".5" fill="#cbd5e1"/>` +
          `<circle cx="-4.1" cy="21" r="2.05" fill="#020617" stroke="${d.main ? '#f59e0b' : '#94a3b8'}" stroke-width=".85"/>` +
          `<circle cx="4.1" cy="21" r="2.05" fill="#020617" stroke="${d.main ? '#3b82f6' : '#94a3b8'}" stroke-width=".85"/>` +
          `<text x="-18" y="-42" style="font:700 9px sans-serif;fill:#e2e8f0;text-anchor:middle">فيشة شاشة العرض (نتاية)</text>` +
          `</g>` +
          // Stripped grey sheath inside top duct + L1 (red) & N1 (blue) cores cleanly meeting X1 top stubs
          `<path d="M118 50 V64" fill="none" stroke="#475569" stroke-width="7.5" stroke-linecap="round"/>` +
          `<rect x="113" y="61" width="10" height="5.5" rx="1.2" fill="#1e293b" stroke="#64748b" stroke-width=".7"/>` +
          `<path d="${dispCoreL1}" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="${dispCoreL1}" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width=".9" stroke-linecap="round"/>` +
          `<path d="${dispCoreN1}" fill="none" stroke="#2563eb" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="${dispCoreN1}" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width=".9" stroke-linecap="round"/>` +
          pgGlandSvg(118, 50, -1, 1, d.main) +
          `</g>`,
        'كابل شاشة العرض بالفيشة النتاية (جلاند 1)',
      );

      // Cable #2: Top Gland #2 (x=188) -> Main 220V Power Supply cable (L y=85->92, N y=90->97, PE y=95->102)
      const pwrX_L = epos('x1.L', 1)?.x ?? 102.5;
      const pwrX_N = epos('x1.N', 1)?.x ?? 117.5;
      const pwrX_PE = epos('x1.PE', 1)?.x ?? 132.5;
      const pwrCableExt = `M188 -86 V22`;
      const pwrCoreL = `M188 50 V79 Q188 85 180 85 H${pwrX_L + 7} Q${pwrX_L} 85 ${pwrX_L} 92`;
      const pwrCoreN = `M188 50 V84 Q188 90 180 90 H${pwrX_N + 7} Q${pwrX_N} 90 ${pwrX_N} 97`;
      const pwrCorePE = `M188 50 V89 Q188 95 180 95 H${pwrX_PE + 7} Q${pwrX_PE} 95 ${pwrX_PE} 102`;
      const cpwrTrace = `${pwrCableExt} ${pwrCoreL} V170 ${pwrCoreN} V170 ${pwrCorePE} V170`;
      traceCables.push({ id: 'cpwr', d: cpwrTrace, col: '#ef4444', endA: [188, -78], endB: [pwrX_L, 170] });

      o += part(
        s,
        'cpwr',
        `<g>` +
          `<rect x="168" y="-86" width="40" height="182" fill="transparent"/>` +
          (selW === 'cpwr'
            ? `<path d="${pwrCableExt}" fill="none" stroke="#ef4444" stroke-width="18" stroke-linecap="round" opacity=".45" style="filter:drop-shadow(0 0 8px #ef4444)"/>`
            : '') +
          `<path d="${pwrCableExt}" fill="none" stroke="#1e293b" stroke-width="12" stroke-linecap="round"/>` +
          `<path d="${pwrCableExt}" fill="none" stroke="#64748b" stroke-width="9" stroke-linecap="round"/>` +
          `<path d="${pwrCableExt}" fill="none" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round" opacity=".55" transform="translate(-2.2 0)"/>` +
          `<path d="M188 50 V64" fill="none" stroke="#475569" stroke-width="9" stroke-linecap="round"/>` +
          `<rect x="182" y="61" width="12" height="6" rx="1.5" fill="#1e293b" stroke="#64748b" stroke-width=".7"/>` +
          `<path d="${pwrCoreL}" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="${pwrCoreN}" fill="none" stroke="#2563eb" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="${pwrCorePE}" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="${pwrCorePE}" fill="none" stroke="#eab308" stroke-width="2.4" stroke-dasharray="4 4" stroke-linecap="round"/>` +
          pgGlandSvg(188, 50, -1, 2, true) +
          `</g>`,
        'كابل التغذية الرئيسية 220V (جلاند 2)',
      );

      // Cable #3: Top Gland #3 (x=258) -> Motor output cable (3 wires: U y=78->85, V y=84->91, W y=90->97 — NO PE)
      const motX_U = epos('x1.U', 1)?.x ?? 297.5;
      const motX_V = epos('x1.V', 1)?.x ?? 312.5;
      const motX_W = epos('x1.W', 1)?.x ?? 327.5;
      const motCableExt = `M258 -86 V22`;
      const motCoreU = `M258 50 V72 Q258 78 266 78 H${motX_U - 7} Q${motX_U} 78 ${motX_U} 85`;
      const motCoreV = `M258 50 V78 Q258 84 266 84 H${motX_V - 7} Q${motX_V} 84 ${motX_V} 91`;
      const motCoreW = `M258 50 V84 Q258 90 266 90 H${motX_W - 7} Q${motX_W} 90 ${motX_W} 97`;
      const cmotTrace = `${motCableExt} M${motX_U} 170 V85 ${motCoreU} M${motX_W} 170 V97 ${motCoreW}`;
      traceCables.push({ id: 'cmot', d: cmotTrace, col: '#c084fc', endA: [258, -78], endB: [motX_U, 170] });

      o += part(
        s,
        'cmot',
        `<g>` +
          `<rect x="238" y="-86" width="40" height="182" fill="transparent"/>` +
          (selW === 'cmot'
            ? `<path d="${motCableExt}" fill="none" stroke="#c084fc" stroke-width="18" stroke-linecap="round" opacity=".45" style="filter:drop-shadow(0 0 8px #c084fc)"/>`
            : '') +
          `<path d="${motCableExt}" fill="none" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>` +
          `<path d="${motCableExt}" fill="none" stroke="#64748b" stroke-width="8.2" stroke-linecap="round"/>` +
          `<path d="${motCableExt}" fill="none" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round" opacity=".55" transform="translate(-2 0)"/>` +
          `<path d="M258 50 V64" fill="none" stroke="#475569" stroke-width="8.2" stroke-linecap="round"/>` +
          `<rect x="252" y="61" width="12" height="5.5" rx="1.5" fill="#1e293b" stroke="#64748b" stroke-width=".7"/>` +
          `<path d="${motCoreU}" fill="none" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="${motCoreU}" fill="none" stroke="#c084fc" stroke-width="1.3" opacity="${d.run ? 0.95 : 0.4}" stroke-linecap="round"/>` +
          `<path d="${motCoreV}" fill="none" stroke="#eab308" stroke-width="3" stroke-linecap="round"/>` +
          `<path d="${motCoreW}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>` +
          pgGlandSvg(258, 50, -1, 3, d.run) +
          `</g>`,
        'كابل خرج الإنفرتر للموتور U/V/W (جلاند 3)',
      );

      // Real EMAS 20A Rotary Isolator mounted on the RIGHT inner sidewall:
      // L,N leave X1 bottom -> upper-mid duct -> right vertical duct -> EMAS 20A IN;
      // L1,N1 return UP right vertical duct -> TOP horizontal duct -> enter X1.L1 & X1.N1 from ABOVE (top: 1)
      const doorX_L = epos('x1.L', 0)?.x ?? 102.5;
      const doorX_N = epos('x1.N', 0)?.x ?? 117.5;
      const doorX_L1 = epos('x1.L1', 1)?.x ?? 147.5;
      const doorX_N1 = epos('x1.N1', 1)?.x ?? 222.5;
      const doorInL = `M${doorX_L} 344 H1017 Q1025 344 1025 352 V1082 Q1025 1085 1033 1085 H1042 V1072`;
      const doorInN = `M${doorX_N} 350 H1023 Q1031 350 1031 358 V1080 Q1031 1083 1039 1083 H1052 V1072`;
      const doorOutL1Path = `M1050 1016 V110 Q1050 102 1042 102 H${doorX_L1 + 8} Q${doorX_L1} 102 ${doorX_L1} 110`;
      const doorOutN1Path = `M1044 1016 V116 Q1044 108 1036 108 H${doorX_N1 + 8} Q${doorX_N1} 108 ${doorX_N1} 116`;
      const cdoorTrace =
        `M${doorX_L} 262 V344 H1017 Q1025 344 1025 352 V1082 Q1025 1085 1033 1085 H1042 V1072 ` +
        `M${doorX_N} 262 V350 H1023 Q1031 350 1031 358 V1080 Q1031 1083 1039 1083 H1052 V1072 ` +
        `${doorOutL1Path} V170 ` +
        `${doorOutN1Path} V170`;
      traceCables.push({ id: 'cdoor', d: cdoorTrace, col: '#ef4444', endA: [doorX_L, 262], endB: [doorX_N1, 170] });
      o += part(
        s,
        'cdoor',
        `<g>` +
          `<path d="${doorInL} ${doorInN} ${doorOutL1Path} ${doorOutN1Path}" fill="none" stroke="transparent" stroke-width="14"/>` +
          // Full continuous L wire from X1 bottom -> upper-mid duct -> right vertical duct -> EMAS 20A IN
          `<path d="${doorInL}" fill="none" stroke="#0c1016" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="${doorInL}" fill="none" stroke="#ef4444" stroke-width="1.6" opacity=".88" stroke-linecap="round" stroke-linejoin="round"/>` +
          // Full continuous N wire from X1 bottom -> upper-mid duct -> right vertical duct -> EMAS 20A IN
          `<path d="${doorInN}" fill="none" stroke="#0c1016" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="${doorInN}" fill="none" stroke="#3b82f6" stroke-width="1.6" opacity=".88" stroke-linecap="round" stroke-linejoin="round"/>` +
          // Full continuous N1 & L1 wires returning UP right vertical duct -> TOP horizontal duct -> X1 top (top: 1)
          `<path d="${doorOutN1Path}" fill="none" stroke="#0c1016" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="${doorOutN1Path}" fill="none" stroke="#3b82f6" stroke-width="1.6" opacity="${d.main ? 0.92 : 0.45}" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="${doorOutL1Path}" fill="none" stroke="#0c1016" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="${doorOutL1Path}" fill="none" stroke="#ef4444" stroke-width="1.6" opacity="${d.main ? 0.92 : 0.45}" stroke-linecap="round" stroke-linejoin="round"/>` +
          // Physical EMAS 20A Switch Body mounted on RIGHT steel sidewall
          `<g filter="url(#psh)">` +
          `<rect x="1069" y="1014" width="17" height="54" rx="2" fill="#0f172a" stroke="#475569" stroke-width="1"/>` +
          `<rect x="1047" y="1018" width="22" height="46" rx="2" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1"/>` +
          `<rect x="1032" y="1018" width="15" height="46" rx="2" fill="#e2e8f0" stroke="#64748b" stroke-width="1"/>` +
          `<rect x="1040" y="1062" width="5.5" height="9" rx="1" fill="#dc2626" stroke="#7f1d1d" stroke-width=".6"/>` +
          `<rect x="1049" y="1062" width="5.5" height="9" rx="1" fill="#dc2626" stroke="#7f1d1d" stroke-width=".6"/>` +
          `<circle cx="1077.5" cy="1024" r="2.2" fill="#cbd5e1"/><circle cx="1077.5" cy="1058" r="2.2" fill="#cbd5e1"/>` +
          `<circle cx="1039.5" cy="1041" r="3.5" fill="${d.main ? '#22c55e' : '#ef4444'}" stroke="#0f172a" stroke-width=".8"/>` +
          `</g>` +
          `<rect x="1014" y="990" width="72" height="17" rx="4" fill="#0f172a" stroke="${d.main ? '#4ade80' : '#ef4444'}" stroke-width="1"/>` +
          `<text x="1050" y="1001.5" style="font:800 8px sans-serif;fill:#f8fafc;text-anchor:middle">EMAS 20A ${d.main ? 'ON' : 'OFF'}</text>` +
          `</g>`,
        'مفتاح الفصل الرئيسي EMAS 20A',
      );

      // Remaining 7 Top PG Cable Glands (#4..#10) along top steel roof (awaiting user's cable-by-cable mapping)
      [328, 398, 468, 538, 608, 678, 748].forEach((gx, idx) => {
        const gNum = idx + 4;
        o += part(
          s,
          `glandTop${gNum}`,
          `<g>` +
            `<rect x="${gx - 20}" y="-86" width="40" height="140" fill="transparent"/>` +
            `<path d="M${gx} -86 V22" fill="none" stroke="#1e293b" stroke-width="9" stroke-linecap="round"/>` +
            `<path d="M${gx} -86 V22" fill="none" stroke="#475569" stroke-width="6.8" stroke-linecap="round"/>` +
            pgGlandSvg(gx, 50, -1, gNum, false) +
            `</g>`,
          `جلاند علوي #${gNum}`,
        );
      });

      // Slotted duct front teeth / snap-on covers drawn OVER routed wires so cables sit inside the trays
      o +=
        `<g pointer-events="none">` +
        ductSpecsH.map((d0) => ductFrontH(...d0)).join('') +
        ductSpecsV.map((d0) => ductFrontV(...d0)).join('') +
        `</g>`;

      // Open Back-of-Door Assembly next to the cabinet on the right (custom vector SVG matching real components)
      if (s.showDoorBack) {
        const doorX = 1116;
        const doorW = 626;
        const spiralSegs = Array.from({ length: 18 }, (_, i) => {
          const t = i / 17;
          const sx = 1094 + t * 148;
          const sy = 1115 - Math.sin(t * Math.PI * 0.52) * 165;
          return `<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="7.5" ry="12" transform="rotate(${(-58 + t * 42).toFixed(0)} ${sx.toFixed(1)} ${sy.toFixed(1)})" fill="none" stroke="#94a3b8" stroke-width="4.2"/>`;
        }).join('');

        // Cabinet right-side hinges connecting enclosure (x=1090) to open door (x=1116)
        o +=
          `<g pointer-events="none" filter="url(#psh)">` +
          R(1086, 175, 34, 44, 'url(#metal)', 'stroke="#475569" stroke-width="1.2"', 4) +
          R(1098, 165, 10, 64, '#64748b', 'stroke="#1e293b" stroke-width="1"', 3) +
          R(1086, 1110, 34, 44, 'url(#metal)', 'stroke="#475569" stroke-width="1.2"', 4) +
          R(1098, 1100, 10, 64, '#64748b', 'stroke="#1e293b" stroke-width="1"', 3) +
          `</g>`;

        // Door steel panel, black perimeter rubber gasket & right latch bracket
        o +=
          `<g pointer-events="none">` +
          R(doorX, 50, doorW, 1230, 'url(#doorInBg)', 'stroke="#475569" stroke-width="7"', 10) +
          `<rect x="${doorX + 18}" y="70" width="${doorW - 36}" height="1190" rx="6" fill="none" stroke="#181b20" stroke-width="12"/>` +
          `<rect x="${doorX + 18}" y="70" width="${doorW - 36}" height="1190" rx="6" fill="none" stroke="#334155" stroke-width="1.2"/>` +
          R(doorX + doorW - 32, 620, 22, 68, '#e2e8f0', 'stroke="#64748b" stroke-width="1.2"', 4) +
          `<rect x="${doorX + doorW - 25}" y="644" width="8" height="20" rx="2" fill="#334155"/>` +
          `<text x="${doorX + doorW / 2}" y="33" style="font:800 17px sans-serif;fill:#cbd5e1;text-anchor:middle">ضهر باب اللوحة (مفتوح)</text>` +
          // Adhesive nylon cable-tie bases mounted on painted door steel
          R(1278, 939, 22, 22, '#f1f5f9', 'stroke="#94a3b8" stroke-width=".9"', 3) +
          R(1388, 939, 22, 22, '#f1f5f9', 'stroke="#94a3b8" stroke-width=".9"', 3) +
          R(1510, 939, 22, 22, '#f1f5f9', 'stroke="#94a3b8" stroke-width=".9"', 3) +
          `</g>`;

        // Traceable 24V DC Power Cable (chmi24) from top X1 (+24/024) -> right vertical duct -> hinge spiral -> KTP400 X80 (1288, 858)
        const hmiX1 = epos('x1.+24#3')?.x ?? 477.5;
        const chmi24Trace = `M${hmiX1} 262 V358 Q${hmiX1} 368 ${hmiX1 + 10} 368 H1028 Q1038 368 1038 378 V1218 Q1038 1236 1052 1218 L1085 1126 C1130 1104 1175 964 1255 950 H1274 Q1288 950 1288 936 V858`;
        traceCables.push({
          id: 'chmi24',
          d: chmi24Trace,
          col: '#facc15',
          endA: [hmiX1, 262],
          endB: [1288, 858],
        });

        // 1) Rear of Siemens SIMATIC HMI KTP400 Basic (276x226 at x=1196, y=670)
        //    Ports at bottom: X80 DC24V (1288, 858) | X60 USB empty (1332, 858) | X1 P1 PROFINET (1380, 858)
        o += part(
          s,
          'hmi',
          `<g transform="translate(1196 670)">${ktp400RearSvg({
            powered: d.v,
            linkUp: d.hmiLink,
            ethOut: false,
          })}</g>`,
          'ضهر شاشة سيمنز KTP400',
        );

        // 2) Rear of Start Button (2S1.3) — slim rear collar (88x106) with 24V LED (X1/X2) & NO block (4 top out / 3 bottom in)
        o += part(
          s,
          'start',
          `<g transform="translate(1554 662)">${schneiderContactSvg({
            type: 'NO',
            active: s.start > 0,
            withLamp: true,
            lampOn: d.k || s.start > 0,
          })}</g>` +
            `<text x="1598" y="632" pointer-events="none" style="font:700 9.5px sans-serif;fill:#e2e8f0;text-anchor:middle">ستارت 2S1.3 (+ لمبة 24V)</text>`,
          'ضهر زرار الستارت 2S1.3',
        );

        // 3) Rear of E-Stop Button (2S1.2) — slim metallic ZB4 collar (88x106) with NC block (2 top out / 1 bottom in)
        o += part(
          s,
          'es',
          `<g transform="translate(1554 806)">${schneiderContactSvg({
            type: 'NC',
            active: !s.es,
          })}</g>` +
            `<text x="1538" y="862" pointer-events="none" style="font:700 9.5px sans-serif;fill:${s.es ? '#f87171' : '#facc15'};text-anchor:end">${s.es ? 'طوارئ (مضغوط)' : 'طوارئ 2S1.2'}</text>`,
          'ضهر زرار الطوارئ 2S1.2',
        );

        // Wire colors driven by live panel state
        const w11Color = d.v ? '#4ade80' : '#475569';
        const w10Color = d.v ? (s.es ? '#ef4444' : '#4ade80') : '#475569';
        const w9Color = d.k || s.start > 0 ? '#4ade80' : '#475569';
        const w024Color = d.v ? '#60a5fa' : '#475569';
        const w24PlusCol = d.v ? '#facc15' : '#64748b';

        // KTP400 Cables drawn AFTER ktp400RearSvg so plugs & wires visibly enter X80 (1288, 858) and X1 P1 (1380, 858) in front of the bezel cutout!
        const chmiJacket = `M1250 950 H1274 Q1288 950 1288 936 V898`;
        const hmiPosWire = `M1288 898 Q1282.5 884 1282.5 863`;
        const hmiNegWire = `M1288 898 Q1293.5 884 1293.5 863`;
        const isChmiSel = selW === 'chmi24';

        o += part(
          s,
          'chmi24',
          `<g>` +
            `<path d="${chmiJacket}" fill="none" stroke="transparent" stroke-width="18"/>` +
            (isChmiSel
              ? `<path d="${chmiJacket}" fill="none" stroke="#facc15" stroke-width="9.5" stroke-linecap="round" opacity=".45" style="filter:drop-shadow(0 0 6px #facc15)"/>`
              : '') +
            `<path d="${chmiJacket}" fill="none" stroke="#111827" stroke-width="5.2" stroke-linecap="round"/>` +
            `<path d="${chmiJacket}" fill="none" stroke="#475569" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>` +
            `<path d="${hmiPosWire}" fill="none" stroke="#0c1016" stroke-width="3.6" stroke-linecap="round"/>` +
            `<path d="${hmiPosWire}" fill="none" stroke="${w24PlusCol}" stroke-width="1.6" stroke-linecap="round"/>` +
            `<path d="${hmiNegWire}" fill="none" stroke="#0c1016" stroke-width="3.6" stroke-linecap="round"/>` +
            `<path d="${hmiNegWire}" fill="none" stroke="${w024Color}" stroke-width="1.6" stroke-linecap="round"/>` +
            slvScaled(1272, 886, '+24', 0.68) +
            slvScaled(1304, 886, '024', 0.68) +
            `</g>`,
          'كابل تغذية الشاشة 24V (X80)',
        );

        // Door-side PROFINET cable (ceth3) entering X1 P1 RJ45 port at (1380, 862) visibly in front of lower housing
        if (s.showCables) {
          const ceth3DoorPath = `M1255 950 H1366 Q1380 950 1380 936 V864`;
          o +=
            tube('ceth3', 'كابل شاشة سيمنز', ceth3DoorPath, '#d8d4c8', '#6f6c63', '#f6f4ec', 5.8) +
            `<g pointer-events="none">` +
            `<rect x="1374.5" y="861" width="11" height="14" rx="2" fill="#e5e2d9" stroke="#6f6c63" stroke-width=".9"/>` +
            `<path d="M1376.5 865h7M1376.5 868.5h7M1376.5 872h7" stroke="#9ca3af" stroke-width=".8"/>` +
            `</g>`;
        }

        // Series Door Safety/Rope Circuit Wires landing straight into the slim contact pockets:
        // 11 -> E-Stop bottom (1: 1625, 894) | E-Stop top (2: 1625, 820) -> 10 -> Start bottom (3: 1625, 750) | Start top (4: 1625, 676) -> 9 -> LED X1 (1571, 676) + K1.A1 | 024 -> LED X2 (1571, 750)
        const doorRopeWires =
          `<g pointer-events="none">` +
          // 11 (from rope safety circuit -> straight UP into E-Stop bottom 1 at 1625, 894)
          `<path d="M1250 956 H1611 Q1625 956 1625 942 V894" fill="none" stroke="#0c1016" stroke-width="3.8" stroke-linecap="round"/>` +
          `<path d="M1250 956 H1611 Q1625 956 1625 942 V894" fill="none" stroke="${w11Color}" stroke-width="1.6" stroke-linecap="round"/>` +
          slvScaled(1625, 926, '11', 0.68) +
          // 10 (straight vertical series link exiting E-Stop top 2 at 1625, 820 -> entering Start bottom 3 at 1625, 750)
          `<path d="M1625 820 V750" fill="none" stroke="#0c1016" stroke-width="3.8" stroke-linecap="round"/>` +
          `<path d="M1625 820 V750" fill="none" stroke="${w10Color}" stroke-width="1.6" stroke-linecap="round"/>` +
          slvScaled(1625, 785, '10', 0.68) +
          // 9 (exiting Start top 4 at 1625, 676 -> jumper to LED X1 at 1571, 676 + return down harness to K1.A1)
          `<path d="M1625 676 V658 Q1625 648 1613 648 H1583 Q1571 648 1571 658 V676" fill="none" stroke="#0c1016" stroke-width="3.8" stroke-linecap="round"/>` +
          `<path d="M1625 676 V658 Q1625 648 1613 648 H1583 Q1571 648 1571 658 V676" fill="none" stroke="${w9Color}" stroke-width="1.6" stroke-linecap="round"/>` +
          `<path d="M1571 658 V648 H1514 Q1502 648 1502 660 V922 Q1502 936 1488 936 H1250" fill="none" stroke="#0c1016" stroke-width="3.8" stroke-linecap="round"/>` +
          `<path d="M1571 658 V648 H1514 Q1502 648 1502 660 V922 Q1502 936 1488 936 H1250" fill="none" stroke="${w9Color}" stroke-width="1.6" stroke-linecap="round"/>` +
          slvScaled(1598, 648, '9', 0.68) +
          slvScaled(1476, 936, '9→K1', 0.68) +
          // 024 (common 0V entering bottom LED X2 at 1571, 750)
          `<path d="M1250 944 H1526 Q1538 944 1538 930 V796 Q1538 784 1550 784 H1559 Q1571 784 1571 772 V750" fill="none" stroke="#0c1016" stroke-width="3.6" stroke-linecap="round"/>` +
          `<path d="M1250 944 H1526 Q1538 944 1538 930 V796 Q1538 784 1550 784 H1559 Q1571 784 1571 772 V750" fill="none" stroke="${w024Color}" stroke-width="1.5" stroke-linecap="round"/>` +
          slvScaled(1571, 784, '024', 0.68) +
          // Spiral wrap conduit crossing cabinet hinge gap onto door (drawn over harness origin)
          `<path d="M1085 1126 C1130 1104 1175 964 1255 950" fill="none" stroke="#1e293b" stroke-width="18" stroke-linecap="round" opacity=".55"/>` +
          spiralSegs +
          // Safety/rope circuit summary tag under door harness
          R(1248, 976, 424, 28, '#0f172a', 'stroke="#334155" stroke-width="1.2"', 6) +
          `<text x="1460" y="994" style="font:700 10px sans-serif;fill:#cbd5e1;text-anchor:middle">دايرة الحبل (توالي): 11 → طوارئ (دخل 1 / خرج 2) → 10 → ستارت (دخل 3 / خرج 4 + لمبة) → 9 → K1.A1</text>` +
          `</g>`;

        o += doorRopeWires;
      }

      // HP adapter brick, C13 plug head, and DC choke sit cleanly in front of the bottom duct
      o += part(s, 'cpw', acbHead, 'كابل كهرباء الشاحن C13');
      o += part(s, 'adp', adpBody, 'شاحن الكمبيوتر HP');

      // Highlight & Full-Duct Trace Overlay for selected Wire or Cable
      const pulseOffset = `stroke-dashoffset:${-(s.t / 35) % 18}`;
      if (selW) {
        const tc = traceCables.find((c) => c.id === selW);
        if (tc) {
          o +=
            `<g pointer-events="none">` +
            `<path d="${tc.d}" fill="none" stroke="${tc.col}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity=".36" style="filter:drop-shadow(0 0 8px ${tc.col})"/>` +
            `<path d="${tc.d}" fill="none" stroke="${tc.col}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>` +
            `<path d="${tc.d}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-dasharray="7 9" stroke-linecap="round" style="${pulseOffset}"/>` +
            `<circle cx="${tc.endA[0]}" cy="${tc.endA[1]}" r="8" fill="${tc.col}" fill-opacity=".28" stroke="${tc.col}" stroke-width="2" style="filter:drop-shadow(0 0 6px ${tc.col})"/>` +
            `<circle cx="${tc.endA[0]}" cy="${tc.endA[1]}" r="3.5" fill="#ffffff"/>` +
            `<circle cx="${tc.endB[0]}" cy="${tc.endB[1]}" r="8" fill="${tc.col}" fill-opacity=".28" stroke="${tc.col}" stroke-width="2" style="filter:drop-shadow(0 0 6px ${tc.col})"/>` +
            `<circle cx="${tc.endB[0]}" cy="${tc.endB[1]}" r="3.5" fill="#ffffff"/>` +
            `</g>`;
        }
        const laneY = (yd: number) =>
          yd <= 120 ? 91 : yd <= 400 ? 361 : yd <= 760 ? 715 : yd <= 950 ? 898 : 1234;
        traceWires.forEach((tw) => {
          let tracePath = tw.directPath || '';
          if (!tracePath && tw.pts.length >= 2) {
            const pA = tw.pts[0];
            const pB = tw.pts[1];
            const ax = pA.ductEntry ? pA.ductEntry[0] : pA.x;
            const ay = pA.ductEntry ? pA.ductEntry[1] : laneY(pA.yd);
            const bx = pB.ductEntry ? pB.ductEntry[0] : pB.x;
            const by = pB.ductEntry ? pB.ductEntry[1] : laneY(pB.yd);
            if (ay === by) {
              tracePath = `M${pA.x} ${pA.y} V${ay} H${bx} V${pB.y}`;
            } else {
              const vx = Math.min(ay, by) === 91 && Math.max(ay, by) === 361 ? 61 : 1039;
              tracePath = `M${pA.x} ${pA.y} V${ay} H${vx} V${by} H${bx} V${pB.y}`;
            }
          } else if (!tracePath && tw.pts.length === 1) {
            const pA = tw.pts[0];
            const ay = laneY(pA.yd);
            const dirX = pA.x < 550 ? Math.max(61, pA.x - 130) : Math.min(1039, pA.x + 130);
            tracePath = `M${pA.x} ${pA.y} V${ay} H${dirX}`;
          }
          if (tracePath) {
            o +=
              `<g pointer-events="none">` +
              `<path d="${tracePath}" fill="none" stroke="${tw.col}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" opacity=".36" style="filter:drop-shadow(0 0 7px ${tw.col})"/>` +
              `<path d="${tracePath}" fill="none" stroke="${tw.col}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>` +
              `<path d="${tracePath}" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-dasharray="6 8" stroke-linecap="round" style="${pulseOffset}"/>` +
              tw.pts
                .map(
                  (pt) =>
                    `<circle cx="${pt.x}" cy="${pt.y}" r="7.5" fill="${tw.col}" fill-opacity=".32" stroke="${tw.col}" stroke-width="2" style="filter:drop-shadow(0 0 6px ${tw.col})"/>` +
                    `<circle cx="${pt.x}" cy="${pt.y}" r="3.2" fill="#ffffff"/>`,
                )
                .join('') +
              `</g>`;
            if (tw.pts.length === 1 && tw.extTag) {
              const pA = tw.pts[0];
              const ay = laneY(pA.yd);
              const dirX = pA.x < 550 ? Math.max(61, pA.x - 130) : Math.min(1039, pA.x + 130);
              o +=
                `<g pointer-events="none">` +
                R(dirX - 48, ay - 11, 96, 20, '#0f172a', `stroke="${tw.col}" stroke-width="1.4"`, 5) +
                `<text x="${dirX}" y="${ay + 2.5}" style="font:700 9.5px sans-serif;fill:${tw.col};text-anchor:middle">${tw.extTag}</text>` +
                `</g>`;
            }
          }
        });
      }

      // Live Voltage Probe Badges when enabled
      if (s.showProbes) {
        const probes: Array<[number, number, string, string]> = [
          [170, 145, d.main ? '230V~ L1/N1' : '0V~ مفصول', d.main ? '#ef4444' : '#64748b'],
          [260, 412, d.k ? 'K1 ساحب 24V' : 'K1 0V', d.k ? '#4ade80' : '#94a3b8'],
          [945, 425, d.psu ? `${s.panel.psuVolts.toFixed(1)}V DC` : '0.0V DC', d.psu ? '#facc15' : '#64748b'],
          [135, 760, d.inv ? `${s.iv.hz.toFixed(1)} Hz` : 'INV 0V', d.run ? '#c084fc' : '#64748b'],
          [
            750,
            415,
            !d.v ? 'PLC OFF' : s.panel.plcMcRemoved ? 'PLC ERR (MC)' : s.panel.plcStop ? 'PLC STOP' : 'PLC RUN',
            !d.v ? '#64748b' : s.panel.plcMcRemoved ? '#ef4444' : s.panel.plcStop ? '#f59e0b' : '#38bdf8',
          ],
          [730, 625, `AQ: ${d.aqVolts.toFixed(1)}V`, d.aqVolts > 0.05 ? '#22d3ee' : '#64748b'],
          [855, 968, d.swPow ? 'SW 24V OK' : 'SW OFF', d.swPow ? '#4ade80' : '#64748b'],
          [235, 1052, d.pcPow ? 'PC 19.5V ON' : 'PC OFF', d.pcPow ? '#38bdf8' : '#64748b'],
          ...(s.showDoorBack
            ? ([
                [1288, 648, d.v ? 'X80: 24.0V' : 'X80: 0V', d.v ? '#facc15' : '#64748b'],
                [1598, 608, s.start > 0 || d.k ? 'NO مقفول (9)' : 'NO مفتوح', s.start > 0 || d.k ? '#4ade80' : '#94a3b8'],
                [1682, 860, s.es ? 'NC مقطوع' : 'NC واصل (11→10)', s.es ? '#ef4444' : '#4ade80'],
              ] as Array<[number, number, string, string]>)
            : []),
        ];
        probes.forEach(([px, py, txt, col]) => {
          o +=
            `<g pointer-events="none">` +
            R(px - 50, py - 14, 100, 24, '#0f172a', `stroke="${col}" stroke-width="1.5"`, 6) +
            `<text x="${px}" y="${py + 2}" style="font:700 10px 'IBM Plex Mono',monospace;text-anchor:middle;fill:${col};direction:ltr">${txt}</text>` +
            '</g>';
        });
      }

      return o;
    },
  },
};

export const SIM_TABS: Array<{ id: SimViewId; label: string }> = [
  { id: 'line', label: 'الكاروسيل' },
  { id: 'station', label: 'الستيشن' },
  { id: 'door', label: 'باب اللوحة' },
  { id: 'panel', label: 'جوه اللوحة' },
];
