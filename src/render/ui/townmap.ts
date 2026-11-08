/** A little map of Crowhithe for the town menu: every building is a button, and the hole in the ground is the way down. */
import { accentFor } from './frame';

interface Spot { id: string; key: string; label: string; x: number; y: number; w: number; h: number; kind: 'house' | 'hole' | 'camp' }

const SPOTS: Spot[] = [
  { id: 'tavern', key: 'T', label: 'Sump Tap', x: 36, y: 104, w: 138, h: 48, kind: 'house' },
  { id: 'smith', key: 'F', label: 'Forge', x: 36, y: 174, w: 138, h: 48, kind: 'house' },
  { id: 'informant', key: 'M', label: "Maud's", x: 36, y: 244, w: 138, h: 48, kind: 'house' },
  { id: 'temple', key: 'H', label: 'House of Ash', x: 246, y: 104, w: 138, h: 48, kind: 'house' },
  { id: 'tales', key: 'L', label: 'Lamp and Lung', x: 246, y: 174, w: 138, h: 48, kind: 'house' },
  { id: 'inn', key: 'I', label: 'Last Mattress', x: 246, y: 244, w: 138, h: 48, kind: 'house' },
  { id: 'party', key: 'P', label: 'Party and packs', x: 168, y: 300, w: 84, h: 40, kind: 'camp' },
  { id: 'dungeon', key: 'E', label: 'The Undervault', x: 120, y: 14, w: 180, h: 74, kind: 'hole' },
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function spotSvg(s: Spot): string {
  const c = s.kind === 'house' ? accentFor(s.id) : s.kind === 'camp' ? accentFor('party') : accentFor('dungeon');
  const cx = s.x + s.w / 2;
  let body: string;
  if (s.kind === 'hole') {
    body = `<ellipse cx="${cx}" cy="${s.y + 30}" rx="84" ry="26" fill="#0c0a0e" stroke="${c}" stroke-width="1.5"/>
      <ellipse cx="${cx}" cy="${s.y + 32}" rx="62" ry="18" fill="#000" stroke="${c}" stroke-opacity=".5"/>
      <ellipse cx="${cx}" cy="${s.y + 34}" rx="36" ry="9" fill="#000" stroke="${c}" stroke-opacity=".3"/>
      ${[-72, -48, -24, 24, 48, 72].map((d) => `<line x1="${cx + d}" y1="${s.y + 2 + Math.abs(d) / 12}" x2="${cx + d}" y2="${s.y + 12 + Math.abs(d) / 12}" stroke="${c}" stroke-opacity=".7"/>`).join('')}
      <text x="${cx}" y="${s.y + 66}" text-anchor="middle" fill="${c}" font-size="11">${s.key}) ${esc(s.label)}</text>`;
  } else if (s.kind === 'camp') {
    body = `<polygon points="${cx},${s.y} ${s.x + 6},${s.y + 24} ${s.x + s.w - 6},${s.y + 24}" fill="#100d12" stroke="${c}"/>
      <line x1="${cx}" y1="${s.y + 6}" x2="${cx}" y2="${s.y + 24}" stroke="${c}" stroke-opacity=".5"/>
      <text x="${cx}" y="${s.y + 38}" text-anchor="middle" fill="${c}" font-size="11">${s.key}) ${esc(s.label)}</text>`;
  } else {
    body = `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="#100d12" stroke="${c}" stroke-width="1.5"/>
      <polygon points="${s.x - 4},${s.y} ${cx},${s.y - 12} ${s.x + s.w + 4},${s.y}" fill="#0a080c" stroke="${c}"/>
      <rect x="${s.x + 10}" y="${s.y + 10}" width="12" height="12" fill="${c}" fill-opacity=".55"/>
      <rect x="${s.x + s.w - 22}" y="${s.y + 10}" width="12" height="12" fill="${c}" fill-opacity=".3"/>
      <text x="${cx}" y="${s.y + 38}" text-anchor="middle" fill="${c}" font-size="12">${s.key}) ${esc(s.label)}</text>`;
  }
  return `<g class="spot" data-go="${s.id}" role="button" tabindex="0" aria-label="${esc(s.label)}"><rect class="hit" x="${s.x - 6}" y="${s.y - 14}" width="${s.w + 12}" height="${s.h + 16}" fill="transparent"/>${body}</g>`;
}

/** `go` is called with a place id (or `dungeon`) when a building is clicked or tapped. */
export function townMap(go: (id: string) => void): HTMLElement {
  const road = '#1c1812';
  const wrap = document.createElement('div');
  wrap.className = 'townmapwrap';
  wrap.innerHTML = `<svg class="townmap" viewBox="0 0 420 350" role="group" aria-label="Map of Crowhithe" font-family="ui-monospace,Consolas,monospace">
    <rect width="420" height="350" fill="#07060a"/>
    <rect x="185" y="70" width="50" height="270" fill="${road}"/>
    <rect x="8" y="160" width="404" height="12" fill="${road}"/>
    <rect x="8" y="230" width="404" height="12" fill="${road}"/>
    <rect x="8" y="92" width="404" height="10" fill="${road}"/>
    ${Array.from({ length: 40 }, (_, i) => `<circle cx="${192 + ((i * 37) % 36)}" cy="${80 + ((i * 53) % 250)}" r="1" fill="#3a3224"/>`).join('')}
    ${SPOTS.map(spotSvg).join('')}
  </svg>`;
  for (const el of wrap.querySelectorAll<SVGGElement>('[data-go]')) {
    const id = el.getAttribute('data-go')!;
    el.addEventListener('click', () => go(id));
    el.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.stopPropagation(); go(id); } });
  }
  return wrap;
}
