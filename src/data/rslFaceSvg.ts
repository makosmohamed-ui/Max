// High-detail vector faceplate of Schneider Electric Harmony RSL1PVBU Slim Interface Relay
// Socket RSLZVA1 + Plug-in Relay RSL1AB4BD (12-24 VAC/DC, 6A 250V, 1 C/O)
// Modeled directly from IMG_3224_9351410c.jpeg, IMG_3370_60b5cbcc.jpeg, and RSL1PVBU datasheet in 70x253 coords

const F = `'Liberation Sans Narrow','Arial Narrow',Arial,sans-serif`;

const slottedScrew = (cx: number, cy: number, r: number, ang: number) => {
  const rad = (ang * Math.PI) / 180;
  const dx = Math.cos(rad) * (r * 0.72);
  const dy = Math.sin(rad) * (r * 0.72);
  return (
    `<circle cx="${cx}" cy="${cy}" r="${(r + 1.5).toFixed(1)}" fill="#0b0f14" stroke="#475569" stroke-width="0.7"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rslScrew)" stroke="#64748b" stroke-width="0.6"/>` +
    `<line x1="${(cx - dx).toFixed(1)}" y1="${(cy - dy).toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${(cy + dy).toFixed(1)}" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/>`
  );
};

export function rslFaceSvg(
  tag = 'R1',
  lit = false,
  pulled = false,
  forceMode: 'auto' | 'on' | 'off' = 'auto',
): string {
  const cleanTag = tag.replace(/[<>&"]/g, '').slice(0, 5) || 'R1';
  const ledGlow = lit
    ? `<circle cx="57.5" cy="109" r="9.2" fill="#22ff55" opacity=".36"/>` +
      `<circle cx="57.5" cy="109" r="4.8" fill="#4ade80" stroke="#16a34a" stroke-width="0.8"/>` +
      `<circle cx="56" cy="107.4" r="1.6" fill="#dcfce7"/>`
    : `<circle cx="57.5" cy="109" r="4.8" fill="#0d2914" stroke="#1e3a24" stroke-width="0.8"/>` +
      `<circle cx="56" cy="107.4" r="1.3" fill="#4ade80" opacity=".28"/>`;

  const relayModule =
    `<rect x="46.2" y="140" width="19.5" height="44" rx="1.4" fill="#161c24" stroke="#475569" stroke-width="0.7"/>` +
    `<rect x="48" y="142" width="16" height="40" rx="1" fill="#1c2430"/>` +
    `<text transform="rotate(90 56 162)" x="56" y="164" style="font:700 5.4px ${F};fill:#94a3b8;text-anchor:middle;direction:ltr">RSL1AB4BD 24V</text>` +
    (forceMode !== 'auto'
      ? `<rect x="47" y="141" width="18" height="10" rx="1.2" fill="${forceMode === 'on' ? '#10b981' : '#ef4444'}"/>` +
        `<text x="56" y="148.2" style="font:800 5.6px ${F};fill:#0b0f14;text-anchor:middle;direction:ltr">${forceMode === 'on' ? 'ON' : 'OFF'}</text>`
      : '');

  return `<defs>
  <linearGradient id="rslSide" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2c323b"/>
    <stop offset=".45" stop-color="#20252c"/>
    <stop offset="1" stop-color="#14181e"/>
  </linearGradient>
  <linearGradient id="rslFront" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2a3039"/>
    <stop offset=".5" stop-color="#1f242b"/>
    <stop offset="1" stop-color="#171b21"/>
  </linearGradient>
  <radialGradient id="rslScrew" cx=".35" cy=".32" r=".72">
    <stop offset="0" stop-color="#f8fafc"/>
    <stop offset=".6" stop-color="#cbd5e1"/>
    <stop offset="1" stop-color="#64748b"/>
  </radialGradient>
</defs>

<rect x="0" y="0" width="70" height="253" fill="transparent"/>

<!-- Rear DIN Rail Mounting Spine & Hooks -->
<path d="M5 10L16 6H25V24L14 29V222L24 228V247L11 251H3V18Z" fill="#181c22" stroke="#090c10" stroke-width="0.9"/>
<rect x="6" y="10" width="7" height="12" rx="1" fill="#2d343f"/>
<rect x="6" y="232" width="7" height="13" rx="1" fill="#2d343f"/>

<!-- Upper Step Terminal A2 (cx=32.6, cy=42.1) -->
<path d="M18 19L37 16L43 22V56L20 58Z" fill="url(#rslSide)" stroke="#475569" stroke-width="0.7"/>
<rect x="23" y="20" width="18" height="13" rx="1.2" fill="#2b313a" stroke="#475569" stroke-width="0.5"/>
<text x="32.2" y="29.5" style="font:700 8px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">A2</text>
${slottedScrew(32.6, 42.1, 5.2, 72)}

<!-- Upper Step Terminal A1 (cx=46.2, cy=77.0) -->
<path d="M33 52L52 50L58 56V90L34 92Z" fill="url(#rslSide)" stroke="#475569" stroke-width="0.7"/>
<rect x="37" y="54" width="18" height="13" rx="1.2" fill="#2b313a" stroke="#475569" stroke-width="0.5"/>
<text x="46" y="63.5" style="font:700 8px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">A1</text>
${slottedScrew(46.2, 77.0, 5.2, 118)}

<!-- Main Socket Left Side Body (RSLZVA1 Silkscreen) -->
<path d="M9 56L44 80V202L11 196V56Z" fill="url(#rslSide)" stroke="#3f4752" stroke-width="0.8"/>

<!-- Protection & Indication Circuit Schematic Print -->
<g stroke="#cbd5e1" stroke-width="0.65" fill="none" opacity=".88">
  <rect x="27" y="101" width="11" height="44" rx="0.8"/>
  <path d="M23 92V101M27 108H20V92"/>
  <path d="M31 145V162M35 145V166M27 145V157"/>
  <line x1="20" y1="74" x2="20" y2="85"/>
  <circle cx="20" cy="87" r="1.4"/>
</g>

<!-- Rotated Side Silkscreen Text (RSLZVA1 / 6A 250V / Schneider) -->
<text transform="rotate(90 21 124)" x="21" y="124" style="font:700 6.8px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">RSLZVA1</text>
<text transform="rotate(90 14 124)" x="14" y="124" style="font:700 5.4px ${F};fill:#cbd5e1;text-anchor:middle;direction:ltr">6A 250V · 12-24V</text>
<text transform="rotate(90 14 176)" x="14" y="176" style="font:700 5.6px ${F};fill:#94a3b8;text-anchor:middle;direction:ltr">Schneider</text>

<!-- Front Slim Faceplate Strip (x=44..69) -->
<rect x="44" y="84" width="24" height="114" rx="1.6" fill="url(#rslFront)" stroke="#475569" stroke-width="0.7"/>
<rect x="45.5" y="85.5" width="21" height="17" rx="1" fill="#252b34"/>
<text x="56" y="92.5" style="font:700 5.2px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">12-24</text>
<text x="56" y="99" style="font:700 4.6px ${F};fill:#cbd5e1;text-anchor:middle;direction:ltr">VAC/DC</text>

<!-- Green Status Dome LED at (57.5, 109) -->
<rect x="49" y="102" width="16" height="14" rx="2" fill="#13171d" stroke="#334155" stroke-width="0.6"/>
${ledGlow}

<!-- White Identification Tag Sticker (R1..R4) -->
<rect x="44.2" y="121.5" width="23.2" height="15.7" rx="1.2" fill="#f8fafc" stroke="#64748b" stroke-width="0.65"/>
<text x="55.8" y="133" style="font:800 10.5px ${F};fill:#0f172a;text-anchor:middle;direction:ltr">${cleanTag}</text>

<!-- Empty Socket Receptacle Slots (visible when plug-in module is pulled out) -->
<rect x="46.2" y="140" width="19.5" height="44" rx="1.4" fill="#090d12" stroke="#475569" stroke-width="0.7"/>
${[145, 153, 162, 171, 178].map((py) => `<rect x="50" y="${py}" width="11" height="2.4" rx="0.7" fill="#d97706" opacity="0.85"/>`).join('')}

<!-- Plug-in Slim Relay Module (RSL1AB4BD) Seated or Pulled Out -->
${
  pulled
    ? `<g transform="translate(8 14) rotate(7 56 162)">` +
      `<rect x="49" y="183" width="3" height="6" fill="#e2e8f0"/><rect x="54.5" y="183" width="3" height="6" fill="#e2e8f0"/><rect x="60" y="183" width="3" height="6" fill="#e2e8f0"/>` +
      relayModule +
      `</g>`
    : relayModule
}

<!-- Plastic Retaining / Ejector Clip at Bottom of Relay -->
<path d="M44 185H69V194L65 198H44Z" fill="#2c333d" stroke="#64748b" stroke-width="0.7" ${pulled ? 'transform="rotate(28 45 192)"' : ''}/>
<line x1="45" y1="186.2" x2="68" y2="186.2" stroke="#94a3b8" stroke-width="0.7" opacity=".7" ${pulled ? 'transform="rotate(28 45 192)"' : ''}/>

<!-- Bottom Step Terminal 14 NO (cx=45.3, cy=214.1) -->
<path d="M35 198H56L58 228H35Z" fill="url(#rslSide)" stroke="#475569" stroke-width="0.7"/>
${slottedScrew(45.3, 214.1, 4.9, 44)}
<text x="52.5" y="206.5" style="font:700 6.5px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">14</text>

<!-- Bottom Step Terminal 11 COM (cx=32.6, cy=226.2) -->
<path d="M22 210H43V240H22Z" fill="url(#rslSide)" stroke="#475569" stroke-width="0.7"/>
${slottedScrew(32.6, 226.2, 4.9, 132)}
<text x="32.6" y="247.5" style="font:700 7px ${F};fill:#e2e8f0;text-anchor:middle;direction:ltr">11</text>

<!-- Bottom Step Terminal 12 NC (cx=19.6, cy=238.5) -->
<path d="M10 222H29V251H10Z" fill="url(#rslSide)" stroke="#475569" stroke-width="0.7"/>
${slottedScrew(19.6, 238.5, 4.9, 25)}
<text x="19.6" y="250.5" style="font:700 6.8px ${F};fill:#cbd5e1;text-anchor:middle;direction:ltr">12</text>
`;
}
