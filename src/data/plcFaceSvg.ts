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

export function plcFaceSvg(opts: PlcFaceOptions = {}): string {
  const cleanLabel = (opts.label || 'PLC1').replace(/[<>&"]/g, '').slice(0, 10) || 'PLC1';
  const powered = Boolean(opts.powered);
  const run = opts.run !== false;
  const error = Boolean(opts.error);
  const maint = Boolean(opts.maint);
  const di = opts.di || [];
  const dq = opts.dq || [];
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

  // Subtle engraved label tag beneath SIEMENS logo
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
    leds
  );
}

export const PLC_FACE_SVG = plcFaceSvg();
