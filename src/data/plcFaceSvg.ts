// Photorealistic straight-on front faceplate of Siemens SIMATIC S7-1200 CPU 1215C DC/DC/RLY
// (6ES7 215-1HG40-0XB0) with optional SB 1232 AQ Signal Board (6ES7 232-4HA30-0XB0),
// X10/X11/X19/X12 terminals, X50 MC slot, and X1 P1R/P2R PROFINET in exact 1002x645 coordinates.
import { PART_PHOTOS } from '../assets/mediaMap';

export interface PlcFaceOptions {
  label?: string;
  powered?: boolean;
  run?: boolean;
  error?: boolean;
  maint?: boolean;
  di?: boolean[];
  dq?: boolean[];
  smDi?: boolean[];
  withExpansion?: boolean;
  aqOn?: boolean;
  p1Link?: boolean;
  p1RxTx?: boolean;
  p2Link?: boolean;
  doorsOpen?: boolean;
  mcInserted?: boolean;
  sb1232Installed?: boolean;
}

const F = `'Liberation Sans Narrow','Arial Narrow',Arial,sans-serif`;

// Base photo already renders realistic dark recessed lenses; only draw luminous LED glow when ON
const plcLamp = (x: number, y: number, on: boolean, c = '#6dff4a') => {
  if (!on) return '';
  return (
    `<circle cx="${x}" cy="${y}" r="8.5" fill="${c}" opacity=".32"/>` +
    `<rect x="${x - 5.2}" y="${y - 3.6}" width="10.4" height="7.2" rx="1.2" fill="${c}"/>` +
    `<rect x="${x - 3.1}" y="${y - 1.9}" width="6.2" height="2.6" rx="0.7" fill="#ffffff" opacity=".6"/>`
  );
};

// Blank cover + hidden X19 when optional SB 1232 AQ module is removed
const SB1232_BLANK =
  `<g>` +
  `<rect x="266" y="156" width="282" height="342" rx="3" fill="#5e6b75" stroke="#363f47" stroke-width="1.2"/>` +
  `<rect x="272" y="162" width="270" height="82" rx="2" fill="#55616b"/>` +
  `<rect x="270" y="254" width="274" height="178" rx="2" fill="#687580" stroke="#48525b" stroke-width="0.9"/>` +
  `<rect x="270" y="446" width="274" height="46" rx="2" fill="#58646e"/>` +
  `<rect x="342" y="502" width="194" height="82" rx="4" fill="#5b6771" stroke="#39424a" stroke-width="1"/>` +
  `<rect x="350" y="510" width="178" height="66" rx="3" fill="#505b64" opacity=".75"/>` +
  `</g>`;

export function sm1221ExpansionSvg(powered: boolean, smDi: boolean[]): string {
  // Exact 1002..1300 x 0..645 coordinates matching Siemens SM 1221 DC (6ES7 221-1BH32-0XB0)
  // without front terminal covers ("من غير غطا"): two staggered 7-pin Euro blocks top (X10/X11) & bottom (X12/X13).
  const xsLeft = Array.from({ length: 7 }, (_, i) => 1054 + i * 29.5);
  const xsRight = Array.from({ length: 7 }, (_, i) => 1068.5 + i * 29.5);

  const euroScrew = (cx: number, cy: number, ang: number) => {
    const rad = (ang * Math.PI) / 180;
    const dx = Math.cos(rad) * 4.8;
    const dy = Math.sin(rad) * 4.8;
    return (
      `<circle cx="${cx}" cy="${cy}" r="9.4" fill="#0c1016" stroke="#232b34" stroke-width="1"/>` +
      `<circle cx="${cx}" cy="${cy}" r="7.2" fill="url(#smScrew)"/>` +
      `<circle cx="${cx - 1.6}" cy="${cy - 1.6}" r="4.2" fill="#ffffff" opacity=".28"/>` +
      `<line x1="${(cx - dx).toFixed(1)}" y1="${(cy - dy).toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${(cy + dy).toFixed(1)}" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>`
    );
  };

  const renderBlock7 = (xs: number[], yTop: number, h: number, screwY: number, slotTop: boolean, seed: number) =>
    `<rect x="${xs[0] - 14}" y="${yTop}" width="${xs[6] - xs[0] + 28}" height="${h}" rx="2.2" fill="#171d24" stroke="#080b0f" stroke-width="1"/>` +
    xs
      .map((sx, i) => {
        const entryY = slotTop ? yTop + 3 : yTop + h - 12;
        const ridgeY = slotTop ? yTop + h - 9 : yTop + 3;
        return (
          `<rect x="${sx - 13}" y="${yTop + 1.5}" width="26" height="${h - 3}" rx="1.4" fill="#1c232b" stroke="#0b0f14" stroke-width=".8"/>` +
          `<rect x="${sx - 8}" y="${entryY}" width="16" height="8.5" rx="1.2" fill="#070a0d"/>` +
          euroScrew(sx, screwY, (i * 53 + seed) % 180) +
          `<rect x="${sx - 9.5}" y="${ridgeY}" width="19" height="5.5" rx="1" fill="#0d1217"/>`
        );
      })
      .join('');

  // Silkscreen legend row helper: 2 dots (or earth) on left + 5 white-inked boxed terminals (xM, .0-.3 or .4-.7)
  const legendColsX = [1052, 1077, 1106, 1134, 1162, 1190, 1218];
  const silkStrip = (y: number, cols: string[], earthFirst: boolean, groupTag?: string) => {
    const dots =
      (earthFirst
        ? `<g stroke="#e2e8f0" stroke-width="1.3" fill="none"><line x1="${legendColsX[0]}" y1="${y - 8}" x2="${legendColsX[0]}" y2="${y - 1}"/><line x1="${legendColsX[0] - 5}" y1="${y - 1}" x2="${legendColsX[0] + 5}" y2="${y - 1}"/><line x1="${legendColsX[0] - 3.2}" y1="${y + 1.5}" x2="${legendColsX[0] + 3.2}" y2="${y + 1.5}"/><line x1="${legendColsX[0] - 1.4}" y1="${y + 4}" x2="${legendColsX[0] + 1.4}" y2="${y + 4}"/></g>`
        : `<circle cx="${legendColsX[0]}" cy="${y - 3}" r="2.6" fill="#0f172a" stroke="#cbd5e1" stroke-width=".8"/>`) +
      `<circle cx="${legendColsX[1]}" cy="${y - 3}" r="2.6" fill="#0f172a" stroke="#cbd5e1" stroke-width=".8"/>`;

    const cells = cols
      .map(
        (lbl, idx) =>
          `<text x="${legendColsX[idx + 2]}" y="${y}" style="font:700 12px ${F};fill:#111827;text-anchor:middle;direction:ltr">${lbl}</text>`,
      )
      .join('');

    const grp = groupTag
      ? `<text x="1248" y="${y}" style="font:700 11.5px ${F};fill:#f1f5f9;text-anchor:start;direction:ltr">${groupTag}</text>`
      : '';

    return (
      dots +
      `<rect x="1091" y="${y - 13}" width="142" height="17" rx="2" fill="#e2e8f0" fill-opacity=".86" stroke="#475569" stroke-width=".8"/>` +
      cells +
      grp
    );
  };

  // Tiny authentic Siemens DataMatrix QR pattern below DIAG
  const qrCells: string[] = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if (r === 0 || c === 0 || (r * 5 + c * 3) % 2 === 0) {
        qrCells.push(`<rect x="${1020 + c * 3.6}" y="${376 + r * 3.6}" width="3.1" height="3.1" fill="#cbd5e1" opacity=".82"/>`);
      }
    }
  }

  // LEDs aligned at exact CPU Y positions: top row y=256.8, bottom row y=434
  let leds =
    `<rect x="1019" y="252.5" width="11" height="8.5" rx="1.4" fill="#182026" stroke="#3b454f" stroke-width=".7"/>` +
    plcLamp(1024.5, 256.8, powered, '#6dff4a');

  const ledStartX = 1072;
  const ledStep = 25.5;
  let ledMarksTop = '';
  let ledMarksBot = '';
  for (let i = 0; i < 8; i++) {
    const lx = ledStartX + i * ledStep;
    const numTxt = i === 0 ? '.0' : String(i);
    leds +=
      `<rect x="${lx - 5.5}" y="252.5" width="11" height="8.5" rx="1.4" fill="#182026" stroke="#3b454f" stroke-width=".7"/>` +
      plcLamp(lx, 256.8, Boolean(smDi[i]));
    ledMarksTop += `<text x="${lx}" y="276" style="font:700 11px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">${numTxt}</text>`;

    leds +=
      `<rect x="${lx - 5.5}" y="429.7" width="11" height="8.5" rx="1.4" fill="#182026" stroke="#3b454f" stroke-width=".7"/>` +
      plcLamp(lx, 434, Boolean(smDi[8 + i]));
    ledMarksBot += `<text x="${lx}" y="422" style="font:700 11px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">${numTxt}</text>`;
  }

  return (
    `<g>` +
    `<defs>` +
    `<linearGradient id="smShell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7a87"/><stop offset=".16" stop-color="#5d6b78"/><stop offset=".5" stop-color="#647380"/><stop offset=".84" stop-color="#55636f"/><stop offset="1" stop-color="#48545f"/></linearGradient>` +
    `<linearGradient id="smMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#606e7a"/><stop offset=".5" stop-color="#6b7986"/><stop offset="1" stop-color="#586672"/></linearGradient>` +
    `<linearGradient id="smScrew" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset=".55" stop-color="#94a3b8"/><stop offset="1" stop-color="#64748b"/></linearGradient>` +
    `</defs>` +
    // Main outer housing flush against x=1002
    `<rect x="1002" y="0" width="298" height="645" rx="6" fill="url(#smShell)" stroke="#2b343c" stroke-width="1.6"/>` +
    // Left bus docking seam against CPU 1215C
    `<line x1="1002.8" y1="4" x2="1002.8" y2="641" stroke="#182026" stroke-width="2"/>` +
    `<line x1="1004.5" y1="6" x2="1004.5" y2="639" stroke="#8594a1" stroke-width=".9" opacity=".5"/>` +

    // ===== TOP OPEN BAY: Two staggered 7-pin blocks (X10 outer + X11 inner) =====
    `<rect x="1028" y="6" width="258" height="122" rx="3" fill="#0d1217" stroke="#2f3942" stroke-width="1.2"/>` +
    `<rect x="1030" y="9" width="5" height="116" fill="#1b4d2e"/>` +
    `<rect x="1279" y="9" width="5" height="116" fill="#1b4d2e"/>` +
    `<rect x="1035" y="9" width="244" height="116" rx="2" fill="#11161c"/>` +
    renderBlock7(xsLeft, 10, 52, 36, true, 25) +
    renderBlock7(xsRight, 66, 54, 93, true, 55) +
    // Left vertical X10 & X11 markers + screwdriver release glyph
    `<text transform="rotate(-90 1018 36)" x="1018" y="36" style="font:700 10.5px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">X10</text>` +
    `<text transform="rotate(-90 1018 93)" x="1018" y="93" style="font:700 10.5px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">X11</text>` +
    `<circle cx="1018" cy="142" r="5" fill="#46535e" stroke="#94a3b8" stroke-width=".8"/>` +
    // Top silkscreen legend (1M .0-.3 / 2M .4-.7 + DI a + vertical 24VDC INPUTS)
    silkStrip(152, ['1M', '.0', '.1', '.2', '.3'], false, 'DI a') +
    silkStrip(176, ['2M', '.4', '.5', '.6', '.7'], true) +
    `<text transform="rotate(-90 1280 156)" x="1280" y="156" style="font:700 10.5px ${F};fill:#f1f5f9;text-anchor:middle;direction:ltr">24VDC INPUTS</text>` +
    `<line x1="1271" y1="128" x2="1271" y2="188" stroke="#cbd5e1" stroke-width=".9" opacity=".75"/>` +
    // Recessed hinge groove at y=224 (matches CPU)
    `<rect x="1003" y="210" width="296" height="12" fill="#46525c" opacity=".45"/>` +
    `<line x1="1003" y1="224" x2="1299" y2="224" stroke="#232b32" stroke-width="2.4"/>` +
    `<line x1="1003" y1="226.5" x2="1299" y2="226.5" stroke="#8594a1" stroke-width="1" opacity=".5"/>` +

    // ===== MIDDLE BAND: LEDs + Bus Latch + SM 1221 DC + QR =====
    `<rect x="1004" y="228" width="294" height="220" fill="url(#smMid)"/>` +
    `<rect x="1006" y="246" width="288" height="21" rx="2" fill="#2c353d" stroke="#1e252b" stroke-width="1"/>` +
    `<text transform="rotate(-90 1028 290)" x="1028" y="290" style="font:700 10.5px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">DIAG</text>` +
    `<line x1="1062" y1="268" x2="1062" y2="281" stroke="#cbd5e1" stroke-width=".9" opacity=".8"/>` +
    `<line x1="1062" y1="281" x2="1264" y2="281" stroke="#cbd5e1" stroke-width=".9" opacity=".8"/>` +
    `<line x1="1264" y1="268" x2="1264" y2="281" stroke="#cbd5e1" stroke-width=".9" opacity=".8"/>` +
    `<text x="1063" y="293" style="font:700 11px ${F};fill:#e2e8f0;text-anchor:start;direction:ltr">DI a</text>` +
    ledMarksTop +
    // Sliding bus-release latch
    `<rect x="1044" y="319" width="84" height="34" rx="2.5" fill="#2a323a" stroke="#182026" stroke-width="1.2"/>` +
    `<rect x="1048" y="322" width="12" height="28" rx="1.5" fill="#9ca7b0" stroke="#475569" stroke-width=".9"/>` +
    `<line x1="1052" y1="325" x2="1052" y2="347" stroke="#475569" stroke-width="1"/>` +
    `<line x1="1056" y1="325" x2="1056" y2="347" stroke="#cbd5e1" stroke-width="1"/>` +
    `<rect x="1061" y="323" width="63" height="26" rx="1.5" fill="#77848e" stroke="#475569" stroke-width=".8"/>` +
    // SM 1221 DC Title
    `<text x="1234" y="336" style="font:800 15px ${F};fill:#f1f5f9;text-anchor:middle;direction:ltr">SM 1221</text>` +
    `<text x="1234" y="354" style="font:700 14px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">DC</text>` +
    // DataMatrix QR code
    `<rect x="1018" y="374" width="29" height="29" rx="1.5" fill="#2d363e" stroke="#475569" stroke-width=".8"/>` +
    qrCells.join('') +
    // DI b LEDs & legend
    `<text x="1063" y="407" style="font:700 11px ${F};fill:#e2e8f0;text-anchor:start;direction:ltr">DI b</text>` +
    `<line x1="1062" y1="411" x2="1264" y2="411" stroke="#cbd5e1" stroke-width=".9" opacity=".8"/>` +
    `<line x1="1062" y1="411" x2="1062" y2="424" stroke="#cbd5e1" stroke-width=".9" opacity=".8"/>` +
    `<line x1="1264" y1="411" x2="1264" y2="424" stroke="#cbd5e1" stroke-width=".9" opacity=".8"/>` +
    ledMarksBot +
    `<rect x="1006" y="424" width="288" height="21" rx="2" fill="#2c353d" stroke="#1e252b" stroke-width="1"/>` +
    leds +

    // ===== BOTTOM SECTION: Silkscreen + Two staggered 7-pin blocks (X12 inner + X13 outer) =====
    `<line x1="1003" y1="450" x2="1299" y2="450" stroke="#232b32" stroke-width="2.4"/>` +
    `<line x1="1003" y1="452.5" x2="1299" y2="452.5" stroke="#8594a1" stroke-width="1" opacity=".45"/>` +
    // Left vertical module number 221-1BH32-0XB0 (as shown in IMG_3488)
    `<text transform="rotate(-90 1018 492)" x="1018" y="492" style="font:700 9.5px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">221-1BH32-0XB0</text>` +
    // Bottom silkscreen legend (3M .0-.3 / 4M .4-.7 + DI b + vertical 24VDC INPUTS)
    silkStrip(480, ['3M', '.0', '.1', '.2', '.3'], false) +
    silkStrip(504, ['4M', '.4', '.5', '.6', '.7'], false, 'DI b') +
    `<text transform="rotate(-90 1280 510)" x="1280" y="510" style="font:700 10.5px ${F};fill:#f1f5f9;text-anchor:middle;direction:ltr">24VDC INPUTS</text>` +
    `<line x1="1271" y1="464" x2="1271" y2="522" stroke="#cbd5e1" stroke-width=".9" opacity=".75"/>` +
    // Left vertical X12 & X13 markers
    `<text transform="rotate(-90 1018 552)" x="1018" y="552" style="font:700 10.5px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">X12</text>` +
    `<text transform="rotate(-90 1018 608)" x="1018" y="608" style="font:700 10.5px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">X13</text>` +
    // Bottom recessed bay pocket with green PCB rails & 2 staggered 7-pin blocks (X12 inner + X13 outer)
    `<rect x="1028" y="518" width="258" height="121" rx="3" fill="#0d1217" stroke="#2f3942" stroke-width="1.2"/>` +
    `<rect x="1030" y="521" width="5" height="115" fill="#1b4d2e"/>` +
    `<rect x="1279" y="521" width="5" height="115" fill="#1b4d2e"/>` +
    `<rect x="1035" y="521" width="244" height="115" rx="2" fill="#11161c"/>` +
    renderBlock7(xsRight, 524, 54, 551, false, 40) +
    renderBlock7(xsLeft, 582, 52, 608, false, 70) +
    `</g>`
  );
}

export function plcFaceSvg(opts: PlcFaceOptions = {}): string {
  const cleanLabel = (opts.label || 'PLC1').replace(/[<>&"]/g, '').slice(0, 10) || 'PLC1';
  const powered = Boolean(opts.powered);
  const run = opts.run !== false;
  const error = Boolean(opts.error);
  const maint = Boolean(opts.maint);
  const di = opts.di || [];
  const dq = opts.dq || [];
  const smDi = opts.smDi || [];
  const withExpansion = Boolean(opts.withExpansion);
  const sbInstalled = opts.sb1232Installed !== false;
  const aqOn = sbInstalled && Boolean(opts.aqOn);
  const p1Link = Boolean(opts.p1Link);
  const p1RxTx = Boolean(opts.p1RxTx);
  const p2Link = Boolean(opts.p2Link);
  const mcInserted = opts.mcInserted !== false;

  let leds = '';
  // CPU status LEDs (RUN/STOP, ERROR, MAINT)
  leds += plcLamp(56, 257, powered, run ? '#6dff4a' : '#f59e0b');
  leds += plcLamp(78, 257, powered && error, '#ff4d4d');
  leds += plcLamp(100, 257, powered && maint, '#f59e0b');

  // DI a (.0-.7) & DI b (.0-.5)
  for (let i = 0; i < 8; i++) leds += plcLamp(629 + 23.3 * i, 257, Boolean(di[i]));
  for (let i = 0; i < 6; i++) leds += plcLamp(835 + 23.2 * i, 257, Boolean(di[8 + i]));

  // DQ a (.0-.7) & DQ b (.0-.1)
  for (let i = 0; i < 8; i++) leds += plcLamp(629 + 23.3 * i, 434, Boolean(dq[i]));
  for (let i = 0; i < 2; i++) leds += plcLamp(835 + 23.2 * i, 434, Boolean(dq[8 + i]));

  // SB 1232 AQ channel indicator dot inside X19 header
  if (aqOn) {
    leds +=
      `<circle cx="442" cy="493" r="6.5" fill="#6dff4a" opacity=".36"/>` +
      `<circle cx="442" cy="493" r="3.4" fill="#6dff4a"/>`;
  }

  // PROFINET Port LEDs (X1 P1R & X1 P2R)
  if (p1Link) {
    leds +=
      `<circle cx="64" cy="474" r="7" fill="#4ade80" opacity=".32"/>` +
      `<rect x="59" y="470.5" width="10" height="7" rx="1.2" fill="#4ade80"/>`;
  }
  if (p1RxTx) {
    leds += `<rect x="61" y="486" width="8" height="4.5" rx="1" fill="#facc15" opacity=".85"/>`;
  }
  if (p2Link) {
    leds +=
      `<circle cx="185" cy="474" r="7" fill="#4ade80" opacity=".32"/>` +
      `<rect x="180" y="470.5" width="10" height="7" rx="1.2" fill="#4ade80"/>`;
  }

  // X50 SIMATIC Memory Card status inside real slot recess
  const mcBadge = mcInserted
    ? `<rect x="935" y="138" width="9" height="74" rx="2" fill="#2b677c" stroke="#539cb5" stroke-width="0.9"/>`
    : `<rect x="910" y="136" width="38" height="78" rx="2" fill="#23282e" stroke="#f59e0b" stroke-width="1"/>` +
      `<text x="929" y="179" font-size="8.5" font-weight="bold" fill="#fbbf24" text-anchor="middle" font-family="${F}">NO MC</text>`;

  // Subtle engraved label tag beneath SIEMENS logo (keep original CPU 1215C faceplate untouched)
  const tagPlate =
    `<g>` +
    `<rect x="52" y="92" width="134" height="23" rx="2.5" fill="#eef2f5" fill-opacity=".94" stroke="#3c464f" stroke-width="0.9"/>` +
    `<text x="119" y="108.5" style="font:700 14.5px ${F};text-anchor:middle;fill:#182026;direction:ltr">${cleanLabel}</text>` +
    `</g>`;

  return (
    `<image href="${PART_PHOTOS.plc1215c}" x="0" y="0" width="1002" height="645" preserveAspectRatio="none"/>` +
    tagPlate +
    mcBadge +
    (sbInstalled ? '' : SB1232_BLANK) +
    leds +
    (withExpansion ? sm1221ExpansionSvg(powered, smDi) : '')
  );
}

export const PLC_FACE_SVG = plcFaceSvg();
