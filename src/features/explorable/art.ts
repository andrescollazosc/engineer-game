// Dibujos SVG de los mundos explorables, copiados tal cual del juego original.
// Son marcado escrito por nosotros (nunca texto de usuarios), por eso se insertan como HTML.
// Pasarlos a componentes JSX queda para cuando se toque cada dibujo.
export function pieceArt(k: string, c: string): string {
  const all: Record<string, string> = {
   context:`<g class="papers"><rect x="-44" y="-50" width="72" height="90" rx="6" fill="#d9c79f"/><rect x="-36" y="-42" width="72" height="90" rx="6" fill="#eadcbc"/>
     <rect x="-28" y="-34" width="72" height="90" rx="6" fill="#fffaf0" stroke="${c}" stroke-width="3"/>
     <text class="tiny" x="-20" y="-14">reglas</text><text class="tiny" x="-20" y="6">memoria</text><text class="tiny" x="-20" y="26">tarea</text>
     <path d="M-20 -8H30M-20 12H30M-20 32H22" stroke="#cbb68a" stroke-width="2"/></g>`,
   toolbox:`<g class="lid"><rect x="-52" y="-30" width="104" height="18" rx="5" fill="#b8381f"/></g>
     <path d="M-18 -30V-44H18V-30" fill="none" stroke="#7a2412" stroke-width="6" stroke-linejoin="round"/>
     <rect x="-52" y="-12" width="104" height="52" rx="8" fill="${c}"/><rect x="-52" y="-12" width="104" height="10" fill="#ffffff33"/>
     <rect x="-10" y="4" width="20" height="10" rx="3" fill="#7a2412"/>
     <path d="M30 -22L60 -60M54 -66a9 9 0 1 0 12 12" stroke="#d6dde2" stroke-width="8" stroke-linecap="round" fill="none"/>`,
   gate:`<rect x="-46" y="-36" width="16" height="84" rx="4" fill="#d8dee2"/><rect x="-52" y="40" width="28" height="10" rx="3" fill="#9aa6ad"/>
     <g class="arm"><rect x="-32" y="-30" width="112" height="14" rx="5" fill="${c}"/>${[0,1,2,3].map(i => `<rect x="${-22+i*26}" y="-30" width="12" height="14" fill="#222"/>`).join('')}</g>
     <circle cx="-38" cy="-24" r="6" fill="#e0403a"/>`,
   crane:`<rect x="-34" y="34" width="60" height="14" rx="4" fill="#3d5a80"/><rect x="-12" y="-44" width="14" height="80" fill="${c}"/>
     <rect x="-12" y="-52" width="82" height="12" rx="4" fill="${c}"/><path d="M-6 -44L10 -28M-6 -16L10 0M-6 12L10 28" stroke="#3d5a80" stroke-width="3"/>
     <g class="swing" transform="translate(60,-40)"><path d="M0 0V30" stroke="#d6dde2" stroke-width="3"/><path d="M0 30v10a8 8 0 1 1-12 -6" fill="none" stroke="#d6dde2" stroke-width="5" stroke-linecap="round"/></g>`,
   gauge:`<path d="M-48 20A48 48 0 0 1 -24 -21" stroke="#e0403a" stroke-width="12" fill="none"/><path d="M-24 -21A48 48 0 0 1 24 -21" stroke="#f7d046" stroke-width="12" fill="none"/>
     <path d="M24 -21A48 48 0 0 1 48 20" stroke="${c}" stroke-width="12" fill="none"/>
     <rect x="-58" y="20" width="116" height="26" rx="8" fill="#1d2b30"/><text x="0" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="#f6efe2" font-family="Nunito,sans-serif">tests</text>
     <rect class="needle" x="-3" y="-34" width="6" height="52" rx="3" fill="#f6efe2"/><circle cy="18" r="7" fill="#f6efe2"/>`,
   cards:`<rect x="-54" y="14" width="108" height="34" rx="6" fill="#7a5a2e"/><rect x="-54" y="14" width="108" height="8" fill="#ffffff22"/>
     <g class="papers">${[0,1,2].map(i => `<g transform="translate(${-30+i*14},${-40+i*8}) rotate(${-8+i*8})"><rect width="50" height="58" rx="5" fill="${i === 2 ? '#fffaf0' : '#eadcbc'}" stroke="${c}" stroke-width="${i === 2 ? 3 : 1}"/><rect width="18" height="8" rx="2" y="-6" x="4" fill="${c}"/><path d="M8 18H42M8 28H38M8 38H34" stroke="#cbb68a" stroke-width="2"/></g>`).join('')}</g>`,
   clipboard:`<rect x="-40" y="-48" width="80" height="100" rx="8" fill="#a8723a"/><rect x="-32" y="-38" width="64" height="84" rx="4" fill="#fffaf0"/>
     <rect x="-16" y="-56" width="32" height="16" rx="5" fill="#d6dde2"/>
     ${[0,1,2].map(i => `<rect x="-24" y="${-24+i*24}" width="12" height="12" rx="2" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M-22 ${-18+i*24}l3 4l7 -9" stroke="#16a06f" stroke-width="3" fill="none" class="tick"/><path d="M-4 ${-18+i*24}H22" stroke="#cbb68a" stroke-width="3"/>`).join('')}`,
   stamp:`<rect x="-52" y="-4" width="104" height="54" rx="8" fill="${c}"/><rect x="-52" y="-4" width="104" height="10" fill="#ffffff33"/>
     <circle cx="-26" cy="24" r="12" fill="#2b3f66"/><circle cx="-26" cy="24" r="5" fill="#d6dde2"/>
     <rect x="0" y="12" width="40" height="22" rx="4" fill="#1d2b30"/><text x="20" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#7ee8a8" font-family="ui-monospace,monospace">==</text>
     <g class="lid"><rect x="-8" y="-46" width="16" height="30" fill="#d6dde2"/><rect x="-24" y="-20" width="48" height="16" rx="4" fill="#2b3f66"/></g>`,
   gavel:`<rect x="-48" y="30" width="96" height="16" rx="6" fill="#6b4a2a"/><rect x="-36" y="20" width="72" height="12" rx="4" fill="#8a6237"/>
     <g class="swing" transform="translate(30,-46)"><rect x="-4" y="0" width="8" height="60" rx="3" fill="#a8723a" transform="rotate(30)"/><rect x="-44" y="-6" width="52" height="24" rx="6" fill="${c}" transform="rotate(30)"/></g>`,
   chart:`<rect x="-58" y="-46" width="116" height="92" rx="10" fill="#1d2b30"/>
     <g class="bars">${([[-40,34,'#5ee08f'],[-12,22,'#f7d046'],[16,28,'#7aa7ff']] as [number, number, string][]).map(([x,h,f]: [number, number, string]) => `<rect x="${x}" y="${28-h*1.4}" width="22" height="${h*1.4}" rx="3" fill="${f}"/>`).join('')}</g>
     <path d="M-48 30H48" stroke="#ffffff55" stroke-width="2"/><path d="M-48 -12H48" stroke="#ff8a3d" stroke-width="2" stroke-dasharray="5 4"/>`,
   light:`<rect x="-6" y="10" width="12" height="46" fill="#9aa6ad"/><rect x="-26" y="-56" width="52" height="74" rx="12" fill="#1d2b30"/>
     <circle class="rlight" cy="-38" r="9" fill="#e0403a"/><circle cy="-18" r="9" fill="#f7d046" opacity=".35"/><circle class="glight" cy="2" r="9" fill="#5ee08f"/>`,
   target:`<circle r="46" fill="#fffaf0"/><circle r="34" fill="${c}"/><circle r="22" fill="#fffaf0"/><circle r="10" fill="${c}"/>
     <g class="papers"><path d="M8 -8L52 -52" stroke="#3d5a80" stroke-width="5" stroke-linecap="round"/><path d="M52 -52l-14 2l12 12z" fill="#3d5a80"/><circle r="4" fill="#3d5a80"/></g>`,
   signpost:`<rect x="-5" y="-50" width="10" height="100" rx="3" fill="#a8723a"/><rect x="-26" y="44" width="52" height="10" rx="4" fill="#7a5a2e"/>
     <g class="swing" transform="translate(0,-46)"><path d="M-46 0H40l12 14l-12 14H-46z" fill="${c}"/><text x="-4" y="21" text-anchor="middle" font-size="20" font-weight="900" fill="#3a2f12" font-family="Nunito,sans-serif">?</text></g>
     <path d="M46 -2H-40l-12 14l12 14H46z" fill="#e8b93a"/><text x="4" y="19" text-anchor="middle" font-size="18" font-weight="900" fill="#3a2f12" font-family="Nunito,sans-serif">?</text>`,
   plug:`<path d="M-60 30C-40 30 -40 0 -24 0" stroke="#9aa6ad" stroke-width="7" fill="none"/><rect x="-26" y="-18" width="36" height="36" rx="8" fill="${c}"/>
     <g class="lid"><rect x="10" y="-12" width="14" height="6" rx="2" fill="#d6dde2"/><rect x="10" y="6" width="14" height="6" rx="2" fill="#d6dde2"/></g>
     <rect x="30" y="-24" width="34" height="48" rx="8" fill="#2b2140" stroke="${c}" stroke-width="3"/><rect x="36" y="-12" width="10" height="6" rx="2" fill="#000"/><rect x="36" y="6" width="10" height="6" rx="2" fill="#000"/>`,
   steps:`<g class="bars">${[0,1,2,3].map(i => `<rect x="${-56+i*28}" y="${30-i*20}" width="28" height="${18+i*20}" fill="${i % 2 ? c : '#f6c08f'}"/>`).join('')}</g>
     <path d="M-50 22l4 6l10 -12" stroke="#fffaf0" stroke-width="4" fill="none" class="tick"/><path d="M-22 2l4 6l10 -12" stroke="#fffaf0" stroke-width="4" fill="none" class="tick"/>
     <circle cx="42" cy="-40" r="7" fill="#fffaf0"/><rect x="38" y="-33" width="8" height="18" rx="3" fill="#fffaf0"/>`,
   chat:`<g class="papers"><path d="M-54 -46h64a10 10 0 0 1 10 10v30a10 10 0 0 1 -10 10h-40l-16 14v-14h-8a10 10 0 0 1 -10 -10v-30a10 10 0 0 1 10 -10z" fill="${c}"/>
     <circle cx="-34" cy="-21" r="5" fill="#fffaf0"/><circle cx="-18" cy="-21" r="5" fill="#fffaf0"/><circle cx="-2" cy="-21" r="5" fill="#fffaf0"/></g>
     <path d="M-6 8h56a10 10 0 0 1 10 10v24a10 10 0 0 1 -10 10h-6v12l-14 -12h-36a10 10 0 0 1 -10 -10v-24a10 10 0 0 1 10 -10z" fill="#fffaf0"/>
     <path d="M6 26h40M6 38h28" stroke="#cbb68a" stroke-width="4" stroke-linecap="round"/>`,
   binoculars:`<g class="swing"><rect x="-44" y="-30" width="34" height="56" rx="12" fill="#3d4a52"/><rect x="10" y="-30" width="34" height="56" rx="12" fill="#3d4a52"/>
     <rect x="-12" y="-20" width="24" height="22" rx="5" fill="#2a343a"/>
     <circle cx="-27" cy="20" r="17" fill="${c}" stroke="#2a343a" stroke-width="5"/><circle cx="27" cy="20" r="17" fill="${c}" stroke="#2a343a" stroke-width="5"/>
     <circle cx="-32" cy="15" r="5" fill="#ffffffaa"/><circle cx="22" cy="15" r="5" fill="#ffffffaa"/></g>`,
   compass:`<circle r="48" fill="#a8723a"/><circle r="40" fill="#fffaf0"/>
     <text y="-26" text-anchor="middle" font-size="13" font-weight="900" fill="#7a5a2e" font-family="Nunito,sans-serif">N</text>
     <path d="M0 -34V-30M34 0H30M0 34V30M-34 0H-30" stroke="#7a5a2e" stroke-width="3"/>
     <g transform="translate(0,4)"><path class="needle" d="M0 -34L8 0H-8z" fill="${c}"/></g><circle r="6" fill="#3a2f57"/>`,
   bulb:`<path d="M-30 -14a30 30 0 1 1 60 0c0 14 -10 20 -12 32h-36c-2 -12 -12 -18 -12 -32z" fill="#fff4c2" opacity=".35"/>
     <path class="glight" d="M-30 -14a30 30 0 1 1 60 0c0 14 -10 20 -12 32h-36c-2 -12 -12 -18 -12 -32z" fill="${c}"/>
     <path d="M-10 4l10 -12l10 12" stroke="#7a5a12" stroke-width="3" fill="none"/>
     <rect x="-18" y="20" width="36" height="10" rx="3" fill="#9aa6ad"/><rect x="-16" y="32" width="32" height="8" rx="3" fill="#7f8f97"/><rect x="-10" y="42" width="20" height="6" rx="3" fill="#5d6d75"/>`,
   funnel:`<g class="bars"><path d="M-58 -44H58L46 -24H-46z" fill="${c}"/><path d="M-42 -18H42L30 2H-30z" fill="#9fefc0"/><path d="M-26 8H26L16 28H-16z" fill="#d8fbe6"/></g>
     <rect x="-8" y="32" width="16" height="16" rx="3" fill="#fffaf0"/>
     <text x="66" y="-28" font-size="12" font-weight="800" fill="#f6efe2" font-family="Nunito,sans-serif">100</text><text x="50" y="-2" font-size="12" font-weight="800" fill="#f6efe2" font-family="Nunito,sans-serif">40</text><text x="34" y="24" font-size="12" font-weight="800" fill="#f6efe2" font-family="Nunito,sans-serif">12</text>`,
   parcel:`<rect x="-46" y="-18" width="92" height="64" rx="6" fill="#c98a4b"/><path d="M-4 -18v64M4 -18v64" stroke="#e8c48f" stroke-width="5"/>
     <g class="lid"><path d="M-50 -18h100l-8 -20h-84z" fill="${c}"/></g>
     <rect x="-36" y="8" width="30" height="22" rx="3" fill="#fffaf0"/><text x="-21" y="17" text-anchor="middle" font-size="9" font-weight="900" fill="#2f8a52" font-family="Nunito,sans-serif">+40</text><text x="-21" y="27" text-anchor="middle" font-size="9" font-weight="900" fill="#c4452f" font-family="Nunito,sans-serif">−12</text>`,
   magnifier:`<rect x="-44" y="-48" width="70" height="90" rx="6" fill="#fffaf0"/><path d="M-34 -32h50M-34 -18h40M-34 -4h50M-34 10h30M-34 24h44" stroke="#cbb68a" stroke-width="4" stroke-linecap="round"/>
     <g class="papers"><circle cx="-8" cy="-10" r="22" fill="#ffffff44" stroke="${c}" stroke-width="7"/><path d="M8 6l22 22" stroke="#3d4a52" stroke-width="10" stroke-linecap="round"/></g>`,
   pipeline:`<rect x="-62" y="10" width="124" height="16" rx="8" fill="#3d4a52"/><circle cx="-50" cy="18" r="5" fill="#9aa6ad"/><circle cx="50" cy="18" r="5" fill="#9aa6ad"/>
     <g class="bars"><rect x="-56" y="-28" width="30" height="34" rx="6" fill="${c}"/><rect x="-15" y="-28" width="30" height="34" rx="6" fill="${c}"/><rect x="26" y="-28" width="30" height="34" rx="6" fill="${c}"/></g>
     <g class="tick"><path d="M-48 -12l6 6l10 -12M-7 -12l6 6l10 -12M34 -12l6 6l10 -12" stroke="#1d4a2e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
     <text y="46" text-anchor="middle" font-size="11" font-weight="800" fill="#f6efe2" font-family="Nunito,sans-serif">build · test · lint</text>`,
   canary:`<path d="M-50 34H50" stroke="#7a5a2e" stroke-width="6" stroke-linecap="round"/>
     <g class="swing"><ellipse cx="0" cy="6" rx="26" ry="22" fill="${c}"/><circle cx="16" cy="-14" r="15" fill="${c}"/><circle cx="21" cy="-17" r="3" fill="#26343d"/>
     <path d="M30 -14l12 4l-12 4z" fill="#ff8c3d"/><path d="M-6 0q-16 4 -24 18q14 2 26 -8z" fill="#e6b830"/><path d="M-24 14l-18 10l4 -14z" fill="#e6b830"/>
     <path d="M-4 28v6M6 28v6" stroke="#ff8c3d" stroke-width="3"/></g>
     <rect x="-58" y="-48" width="36" height="22" rx="6" fill="#fffaf0"/><text x="-40" y="-32" text-anchor="middle" font-size="13" font-weight="900" fill="#7a5a12" font-family="Nunito,sans-serif">5 %</text>`,
   monitor:`<rect x="-56" y="-44" width="112" height="76" rx="8" fill="#26343d" stroke="#9aa6ad" stroke-width="4"/>
     <path class="glight" d="M-46 -6h20l8 -22l12 40l10 -30l6 12h36" stroke="${c}" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
     <g class="bars"><rect x="-46" y="16" width="8" height="8" fill="#5ee08f"/><rect x="-34" y="12" width="8" height="12" fill="#5ee08f"/><rect x="-22" y="14" width="8" height="10" fill="#5ee08f"/></g>
     <rect x="-10" y="32" width="20" height="10" fill="#9aa6ad"/><rect x="-28" y="42" width="56" height="6" rx="3" fill="#7f8f97"/>`,
   tags:`<rect x="-54" y="-40" width="108" height="80" rx="10" fill="#26343d"/>
     <g class="papers"><text x="-40" y="-12" font-size="17" font-weight="900" fill="${c}" font-family="ui-monospace,monospace">&lt;Card&gt;</text>
     <text x="-28" y="10" font-size="15" font-weight="800" fill="#f6efe2" font-family="ui-monospace,monospace">{nombre}</text>
     <text x="-40" y="31" font-size="17" font-weight="900" fill="${c}" font-family="ui-monospace,monospace">&lt;/Card&gt;</text></g>`,
   envelope:`<path d="M-20 -54v26" stroke="#9aa6ad" stroke-width="4" stroke-dasharray="5 5"/><path d="M-30 -32l10 10l10 -10" stroke="#9aa6ad" stroke-width="4" fill="none"/>
     <g class="papers"><rect x="-50" y="-18" width="100" height="62" rx="8" fill="${c}"/><path d="M-50 -14l50 34l50 -34" stroke="#2a1f45" stroke-width="4" fill="none" opacity=".5"/>
     <rect x="-14" y="22" width="28" height="14" rx="4" fill="#fffaf0"/><text y="33" text-anchor="middle" font-size="10" font-weight="900" fill="#2a1f45" font-family="Nunito,sans-serif">props</text></g>`,
   counter:`<rect x="-52" y="-36" width="104" height="70" rx="14" fill="#26343d"/>
     <rect x="-40" y="-24" width="50" height="46" rx="8" fill="#fffaf0"/><text class="tick" x="-15" y="12" text-anchor="middle" font-size="30" font-weight="900" fill="#1d4a2e" font-family="Nunito,sans-serif">3</text>
     <rect x="18" y="-24" width="24" height="20" rx="6" fill="${c}"/><path d="M24 -14h12M30 -20v12" stroke="#1d4a2e" stroke-width="3.5"/>
     <rect x="18" y="2" width="24" height="20" rx="6" fill="${c}"/><path d="M24 12h12" stroke="#1d4a2e" stroke-width="3.5"/>
     <text y="52" text-anchor="middle" font-size="11" font-weight="800" fill="#f6efe2" font-family="ui-monospace,monospace">useState</text>`,
   antenna:`<rect x="-34" y="10" width="68" height="34" rx="8" fill="#3d4a52"/><circle cx="-16" cy="27" r="5" fill="${c}"/><rect x="0" y="22" width="22" height="10" rx="3" fill="#9aa6ad"/>
     <path d="M0 10V-26" stroke="#d6dde2" stroke-width="5"/><circle cy="-30" r="7" fill="${c}"/>
     <g class="glight"><path d="M-16 -46a22 22 0 0 0 0 32M16 -46a22 22 0 0 1 0 32M-28 -56a38 38 0 0 0 0 52M28 -56a38 38 0 0 1 0 52" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
   server:`<g class="bars"><rect x="-38" y="-46" width="76" height="26" rx="5" fill="#3d4a52"/><rect x="-38" y="-16" width="76" height="26" rx="5" fill="#3d4a52"/><rect x="-38" y="14" width="76" height="26" rx="5" fill="#3d4a52"/></g>
     <circle cx="-24" cy="-33" r="4" fill="${c}"/><circle cx="-24" cy="-3" r="4" fill="${c}"/><circle cx="-24" cy="27" r="4" fill="#5ee08f"/>
     <path d="M-8 -33h34M-8 -3h34M-8 27h34" stroke="#9aa6ad" stroke-width="4" stroke-linecap="round"/>`
  };
  return all[k] ?? '';
}

export function centerArt(xid: string): string {
  if (xid === 'react') return `<ellipse cy="80" rx="90" ry="10" fill="#0006"/><rect x="-84" y="-66" width="168" height="124" rx="12" fill="#26343d" stroke="#9aa6ad" stroke-width="4"/>
    <rect x="-14" y="58" width="28" height="12" fill="#9aa6ad"/><rect x="-40" y="68" width="80" height="8" rx="4" fill="#7f8f97"/>
    <g class="core"><rect x="-72" y="-54" width="144" height="16" rx="4" fill="#61dafb"/><rect x="-72" y="-30" width="66" height="46" rx="6" fill="#fffaf0"/><rect x="6" y="-30" width="66" height="46" rx="6" fill="#fffaf0"/>
    <path d="M-64 -18h40M-64 -8h28M14 -18h40M14 -8h28" stroke="#cbb68a" stroke-width="4" stroke-linecap="round"/><rect x="18" y="24" width="54" height="18" rx="9" fill="#ff8c69"/><rect x="-72" y="26" width="60" height="8" rx="4" fill="#5ee08f"/></g>
    <text y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#fffaf0" font-family="Nunito,sans-serif">Tu pantalla</text>`;
  if (xid === 'ship') return `<ellipse cy="78" rx="96" ry="10" fill="#0006"/><rect x="-80" y="60" width="160" height="14" rx="4" fill="#6b5a4a"/>
    <path d="M-70 60V-40M-70 -40h22M-70 -10h22M-70 20h22" stroke="#9aa6ad" stroke-width="5"/>
    <g class="core"><path d="M0 -76c22 18 28 48 24 100h-48c-4 -52 2 -82 24 -100z" fill="#f6efe2"/><circle cy="-20" r="11" fill="#7ee0ff" stroke="#3d4a52" stroke-width="4"/>
    <path d="M-24 4l-18 26v14l18 -8zM24 4l18 26v14l-18 -8z" fill="#ff8c69"/><path d="M-12 24h24l-4 14h-16z" fill="#3d4a52"/><path d="M-8 40q8 18 16 0z" fill="#ffb347"/></g>
    <text y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#fffaf0" font-family="Nunito,sans-serif">Tu cambio</text>`;
  if (xid === 'disc') return `<ellipse cy="74" rx="100" ry="14" fill="#0005"/><path d="M-100 70Q0 20 100 70z" fill="#3f7a4e"/>
    <path d="M44 66V-40" stroke="#d6dde2" stroke-width="4"/><path class="core" d="M46 -40h40l-10 12l10 12h-40z" fill="#ff8c69"/>
    <circle cx="-8" cy="-42" r="18" fill="#f2c9a0"/><path d="M-26 -48a18 18 0 0 1 36 -2q-18 -12 -36 2z" fill="#5a3a24"/>
    <path d="M-34 50v-50a26 26 0 0 1 52 0v50z" fill="#4cc9b0"/><circle cx="-14" cy="-42" r="2.5" fill="#26343d"/><circle cx="-2" cy="-42" r="2.5" fill="#26343d"/>
    <text y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fffaf0" font-family="Nunito,sans-serif">Tu usuario</text>`;
  if (xid === 'spec') return `<ellipse cy="76" rx="96" ry="10" fill="#0006"/><rect x="-92" y="-66" width="184" height="132" rx="10" fill="#1d4f86" stroke="#bfe3ff" stroke-width="3"/>
    <path d="M-92 -40H92M-92 -14H92M-92 12H92M-92 38H92M-60 -66V66M-28 -66V66M4 -66V66M36 -66V66M68 -66V66" stroke="#bfe3ff22" stroke-width="1.5"/>
    <circle cx="-92" cy="0" r="14" fill="#e8dcc0"/><circle cx="92" cy="0" r="14" fill="#e8dcc0"/>
    <path class="core" d="M-56 -40h60M-56 -22h90M-56 -4h74M-56 14h50" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>
    <text y="50" text-anchor="middle" font-size="16" font-weight="800" fill="#fffaf0" font-family="Nunito,sans-serif">La spec</text>`;
  if (xid === 'evals') return `<ellipse cy="78" rx="86" ry="10" fill="#0006"/><rect x="-82" y="62" width="164" height="16" rx="6" fill="#4a4060"/>
    <rect x="-72" y="-70" width="144" height="134" rx="26" fill="#3a2f57"/><rect x="-72" y="-70" width="144" height="134" rx="26" fill="#bfe9ff22" stroke="#bfe9ff" stroke-width="3"/><path d="M-56 -54Q-40 -64 -20 -60" stroke="#ffffff88" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g transform="translate(0,6)"><rect x="-22" y="0" width="44" height="34" rx="10" fill="#ff6a4d"/><rect x="-16" y="-30" width="32" height="26" rx="8" fill="#ff7b5f"/>
    <rect x="-12" y="-25" width="24" height="14" rx="4" fill="#15303d"/><circle class="core" cx="-5" cy="-18" r="2.8" fill="#7ee8ff"/><circle class="core" cx="5" cy="-18" r="2.8" fill="#7ee8ff"/>
    <path d="M0 -30V-40" stroke="#26343d" stroke-width="2"/><circle cy="-42" r="4" fill="#ffd23f"/></g>
    <text y="100" text-anchor="middle" font-size="16" font-weight="800" fill="#f6efe2" font-family="Nunito,sans-serif">Agente bajo prueba</text>`;
  return `<ellipse cy="70" rx="80" ry="10" fill="#0006"/>
    <rect x="-34" y="-82" width="20" height="24" rx="4" fill="#9aa8ae"/><rect x="-8" y="-82" width="20" height="24" rx="4" fill="#9aa8ae"/><rect x="18" y="-82" width="20" height="24" rx="4" fill="#9aa8ae"/>
    <rect x="-86" y="-62" width="172" height="124" rx="20" fill="url(#steel)"/><rect x="-86" y="-62" width="172" height="20" rx="12" fill="#ffffff55"/>
    <path d="M-70 -20H-50M-70 0H-50M-70 20H-50M50 -20H70M50 0H70M50 20H70" stroke="#5d6d75" stroke-width="5" stroke-linecap="round"/>
    <circle class="core" r="26" fill="url(#glow)"/><circle r="10" fill="#fff4e0"/>
    <text y="50" text-anchor="middle" font-size="16" font-weight="800" fill="#24323a" font-family="Nunito,sans-serif">Modelo</text>`;
}
