// Draws architecture.svg. A new app is one line in APPS, and the number in each group is in how many columns it goes, so that no line ends with one alone. Usage: node docs/diagram.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const lab = (name) => `https://${name}.lab.mateuseap.com`
// The three with a staging have a card of their own, with both addresses.
const SALE = [['Capô Aberto', 'https://capoaberto.com.br', 'https://staging.capoaberto.com.br'], ['Bem-casado', 'https://usebemcasado.com.br', 'https://staging.usebemcasado.com.br'], ['Licitação na Mão', 'https://licitacaonamao.com.br', 'https://licitacaonamao.lab.mateuseap.com']]
const APPS = [
  ['Products', 4, [['ChessKernel', 'https://chesskernel.com'], ['PixelHub', lab('pixelhub')], ['Mixtape', lab('mixtape')], ['Gabarito', lab('gabarito')]]],
  ['Tools', 5, [['Core', lab('core')], ['Halden', lab('halden')], ['Drop', lab('drop')], ['Sotto', lab('sotto')], ['9Router', lab('9router')]]],
  ['Sites', 3, [['HomeLab', 'https://homelab.mateuseap.com'], ['Origin Labs', lab('originlabs')], ['Halora', lab('designsystem')], ['Halden page', lab('gethalden')], ['TCC', lab('tcc')], ['Compilers', lab('compilers')], ['Bichos', lab('bichos')], ['Rabisco', lab('rabisco')], ['Testemunha', lab('testemunha')]]],
]
const count = SALE.length * 2 + APPS.reduce((n, [, , all]) => n + all.length, 0)

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const link = (to, inside) => `<a href="${to}" target="_blank" rel="noopener noreferrer">${inside}</a>`
const text = (kind, x, y, said, anchor = 'middle') => `<text class="${kind}" x="${x}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(said)}</text>`
const box = (kind, x, y, w, h, r = 14) => `<rect class="${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
/** A box with a name and what it is, in the middle. */
const node = (x, y, w, h, name, about, { to, kind = 'node', on = 'node' } = {}) => {
  const inside = box(kind, x, y, w, h) + text(`t-${on}`, x + w / 2, y + h / 2 - 3.5, name) + text(`s-${on}`, x + w / 2, y + h / 2 + 15, about)
  return to ? link(to, inside) : inside
}
const edge = (d, more = '') => `<path class="edge${more}" d="${d}" marker-end="url(#ah)"/>`

// ---------- the apps, from top to bottom. LEFT is where the names of the groups are, and the chips begin after them.
const TOP = 214, LEFT = 256, FROM = 344, WIDE = 476, GAP = 8, CHIP = 34, cardW = (WIDE - GAP * 2) / 3
const drawn = []
let y = TOP + 44
drawn.push(text('group', LEFT, y + 22, 'On sale', ''))
SALE.forEach(([name, live, staging], i) => {
  const x = FROM + i * (cardW + GAP), half = (cardW - 16 - 6) / 2
  drawn.push(box('chip', x, y, cardW, 68, 12), link(live, text('t-app', x + cardW / 2, y + 25, name)))
  for (const [k, [said, to, long]] of [['live', live, 21], ['staging', staging, 43]].entries()) { // `long` is the width of the word, to put it and its dot in the middle
    const at = x + 8 + k * (half + 6), dot = at + (half - long - 12) / 2 + 3
    drawn.push(link(to, box('pill', at, y + 37, half, 23, 8) + `<circle class="${said}" cx="${dot}" cy="${y + 48.5}" r="3"/>` + text('pill-t', dot + 9, y + 53, said, '')))
  }
})
y += 68 + 16
for (const [group, columns, all] of APPS) {
  const chipW = (WIDE - GAP * (columns - 1)) / columns
  drawn.push(text('group', LEFT, y + 22, group, ''))
  all.forEach(([name, to], i) => { const x = FROM + (i % columns) * (chipW + GAP), at = y + Math.floor(i / columns) * (CHIP + GAP); drawn.push(link(to, box('chip', x, at, chipW, CHIP, 11) + text('chip-t', x + chipW / 2, at + 22, name))) })
  y += Math.ceil(all.length / columns) * (CHIP + GAP) - GAP + 16
}
const HIGH = y - TOP, middle = TOP + HIGH / 2, door = TOP + HIGH + 36, lane = door + 28, node3 = door + 56 + 16, media = node3 + 36, end = media + 100 + 14, all = end + 8

const names = [['Jellyfin', 'player'], ['Seerr', 'requests'], ['Radarr', 'movies'], ['Sonarr', 'series'], ['Prowlarr', 'indexers'], ['Bazarr', 'subtitles']]
const title = `HomeLab architecture: GitHub feeds ArgoCD, which reconciles a single k3s node running Traefik, Google sign-in, cert-manager, sealed-secrets, monitoring, logging, ${count} apps and a backup CronJob that writes to Cloudflare R2. Traefik also serves the streaming server, which runs in Docker Compose on the same VPS: Jellyfin, Seerr, Radarr, Sonarr, Prowlarr and Bazarr.`
const style = readFileSync(new URL('diagram.css', import.meta.url), 'utf8').trim()

writeFileSync(new URL('../architecture.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1060 ${all}" width="1060" height="${all}" role="img" aria-labelledby="hl-title">
<title id="hl-title">${title}</title>
<style>
${style}
</style>
<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path class="mk" d="M2.5 1L6 4L2.5 7"/></marker></defs>
${[
    box('vps', 206, 8, 660, end - 8, 30), text('zone-t', 232, 34, 'One VPS · 2 vCPU / 8 GB', ''), text('lbl', 840, 34, 'swap · fail2ban · key-only SSH · inotify limits', 'end'),
    box('zone', 220, 48, 632, node3 - 48, 22), text('zone-t', 238, 73, 'k3s node', ''), box('zone', 220, media, 632, 100, 22),
    edge('M85 118V166'), text('lbl', 97, 146, 'poll', 'start'),
    ...[112, 176, middle].map((to) => edge(`M158 208C202 208 184 ${to} 231 ${to}`)),
    edge(`M158 ${lane}H231`), text('lbl', 182, lane - 9, 'HTTPS'), edge(`M382 ${door}V${door - 31}`), edge(`M382 ${door + 56}V${media - 5}`), edge(`M528 ${lane}H544`),
    edge('M836 176H915'), text('lbl', 893, 167, 'nightly'), edge(`M920 ${middle}H841`, ' dash'), text('lbl', 893, middle - 9, 'pulls'), edge(`M836 ${lane}H915`), text('lbl', 893, lane - 9, 'ACME'),
    node(12, 60, 146, 58, 'GitHub', 'mateuseap/homelab', { to: 'https://github.com/mateuseap/homelab' }), node(12, 170, 146, 76, 'ArgoCD', 'root app-of-apps', { to: lab('argo'), kind: 'accent', on: 'accent' }), node(12, door - 1, 146, 58, 'Browsers', '*.lab + own domains'),
    node(920, 148, 128, 56, 'Cloudflare R2', '14-day backups'), node(920, middle - 28, 128, 56, 'GHCR', 'container images'), node(920, door, 128, 56, 'Let’s Encrypt', 'certificates'),
    node(236, 86, 190, 52, 'sealed-secrets', 'decrypts in-cluster'), node(441, 86, 190, 52, 'Prometheus + Grafana', 'metrics and dashboards', { to: lab('grafana') }), node(646, 86, 190, 52, 'Loki + Alloy', '72 h of logs'),
    node(236, 150, 292, 52, 'Postgres + Redis', 'data of the apps'), node(544, 150, 292, 52, 'Backup CronJob', 'pg_dump · 03:00 UTC'),
    box('node', 236, TOP, 600, HIGH), text('t-node', LEFT, TOP + 28, `${count} apps`, ''), text('s-node', LEFT + 66, TOP + 28, 'one folder each in apps/', ''), ...drawn,
    node(236, door, 292, 56, 'Traefik', 'one entrance · TLS · routes by hostname', { kind: 'node gate' }), node(549, door, 136, 56, 'Google sign-in', 'personal tools'), node(700, door, 136, 56, 'cert-manager', 'HTTP-01'),
    text('zone-t', 238, media + 23, 'Streaming server · Docker Compose', ''), ...names.map(([name, about], i) => node(236 + i * 102, media + 36, 90, 52, name, about, { to: lab(name.toLowerCase()) })),
  ].join('\n')}
</svg>
`)
console.log(`architecture.svg: ${count} apps, 1060 x ${all}. The ratio and the text for who does not see it are in styles.css, index.html and i18n/`)
