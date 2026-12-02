// Monitor compacto de tokens (cores da Anthropic) acima do globo, à direita,
// e o robozinho do Claude à esquerda, com uma varinha, lançando mágica em direção ao texto.
// SVG puro, sem fontes embutidas.

// Paleta da Anthropic
const LARANJA = '#d97757'
const AZUL = '#6a9bcc'
const CREME = '#faf9f5'
const CINZA = '#b0aea5'
const ESCURO = '#141413'
const TRILHO = '#3d3d3a'

// Monitor (unidades do SVG de 1600 × 1000)
const L = 140                    // largura
const X = 1395                   // borda esquerda
const Y = 215                    // topo
const TAM = 8.5                  // tamanho do texto

// Robô: no lado esquerdo, logo antes do texto, virado para a direita (espelhado)
const ROBO_X = 390, ROBO_Y = 300, ROBO_ESCALA = 1.6

// 12345 → "12,3 mil"; 1234567 → "1,23 mi"
export function fmt(n) {
  if (n == null || isNaN(n)) return '—'
  if (n >= 1e6) return (n / 1e6).toFixed(2).replace('.', ',') + ' mi'
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace('.', ',') + ' mil'
  return String(Math.round(n))
}

function texto(x, y, conteudo, { cor = CREME, tam = TAM, peso = 400, ancora = 'start' } = {}) {
  return `<text x="${x}" y="${y}" fill="${cor}" font-size="${tam}" font-weight="${peso}" text-anchor="${ancora}" font-family="sans-serif">${conteudo}</text>`
}

// Rótulo à esquerda, % à direita e barra fina embaixo
function medidor(y, rotulo, pct, cor) {
  const p = Math.max(0, Math.min(100, pct ?? 0))
  const corFinal = p >= 85 ? '#c6452f' : cor
  return texto(X + 9, y, rotulo, { cor: CINZA }) +
    texto(X + L - 9, y, pct == null ? '—' : `${p.toFixed(0)}%`, { peso: 700, ancora: 'end' }) +
    `<rect x="${X + 9}" y="${y + 4}" width="${L - 18}" height="3" rx="1.5" fill="${TRILHO}"/>` +
    `<rect x="${X + 9}" y="${y + 4}" width="${((L - 18) * p / 100).toFixed(1)}" height="3" rx="1.5" fill="${corFinal}"/>`
}

function linha(y, rotulo, valor) {
  return texto(X + 9, y, rotulo, { cor: CINZA }) + texto(X + L - 9, y, valor, { peso: 700, ancora: 'end' })
}

// Limites além da sessão (5 h) e da semana, quando a API informa algum
const NOMES_EXTRA = { seven_day_opus: 'Semana Opus', seven_day_sonnet: 'Semana Sonnet', spend_limit: 'Gasto' }

// Quanto falta para o limite renovar: " · 2h10", " · 3d4h", " · 25 min"
function renova(resetsAt, agora) {
  if (!resetsAt || !agora) return ''
  const ms = Date.parse(resetsAt) - agora
  if (!(ms > 0)) return ''
  const min = Math.round(ms / 60000)
  if (min < 60) return ` · ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return ` · ${h}h${String(min % 60).padStart(2, '0')}`
  return ` · ${Math.floor(h / 24)}d${h % 24}h`
}

// ---------------------------------------------------------------- robozinho mágico
const ESTRELA = 'M0-6L1.5-1.5L6 0L1.5 1.5L0 6L-1.5 1.5L-6 0L-1.5-1.5Z'
const MAO = [-12, -2]            // mão esquerda do robô (coordenadas do desenho)
const PONTA = [-13, -11]         // ponta da varinha, a partir da mão

function robo() {
  const s = ROBO_ESCALA
  // Faíscas saem da ponta da varinha e voam para a esquerda, em direção ao texto
  const px = ROBO_X + s * (MAO[0] + PONTA[0]), py = ROBO_Y + s * (MAO[1] + PONTA[1])
  let faiscas = ''
  const cores = [CREME, LARANJA, '#f0c987', CREME, LARANJA, '#f0c987', CREME, LARANJA]
  cores.forEach((cor, i) => {
    faiscas += `<g transform="translate(${px} ${py})"><g class="m${i % 3}" style="animation-delay:-${(i * 0.4).toFixed(1)}s">` +
      `<path d="${ESTRELA}" fill="${cor}" transform="scale(${(0.8 + (i % 3) * 0.25).toFixed(2)})"/></g></g>`
  })

  const corpo =
    `<rect x="-10" y="-8" width="20" height="13" fill="${LARANJA}"/>` +
    `<rect x="10" y="-4" width="3" height="4" fill="${LARANJA}"/>` +
    `<rect x="-6" y="-5" width="2" height="4" fill="${ESCURO}"/><rect x="4" y="-5" width="2" height="4" fill="${ESCURO}"/>` +
    `<path class="l1" d="M-8 5h2v4h-2zM2 5h2v4h-2z" fill="${LARANJA}"/>` +
    `<path class="l2" d="M-4 5h2v4h-2zM6 5h2v4h-2z" fill="${LARANJA}"/>`

  // Braço com a varinha balançando a partir da mão
  const varinha =
    `<g transform="translate(${MAO[0]} ${MAO[1]})"><g class="vr">` +
    `<rect x="-2" y="-2" width="3" height="4" fill="${LARANJA}"/>` +
    `<path d="M0 0L${PONTA[0]} ${PONTA[1]}" stroke="${CREME}" stroke-width="1.4" stroke-linecap="round"/>` +
    `<g transform="translate(${PONTA[0]} ${PONTA[1]}) scale(.45)"><path class="br" d="${ESTRELA}" fill="#f0c987"/></g>` +
    `</g></g>`

  // O desenho aponta para a esquerda; o espelho em volta do robô o vira para o texto
  return `<g class="hl"><g transform="translate(${2 * ROBO_X} 0) scale(-1 1)">` + faiscas +
    `<g transform="translate(${ROBO_X} ${ROBO_Y}) scale(${s})">` +
    `<circle r="22" fill="url(#hb)"/>` +
    `<g class="bb">${corpo}${varinha}</g></g></g></g>`
}

// CSS próprio do lado direito
export const CSS_HUD =
  `@keyframes vr{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(14deg)}}` +
  `.vr{transform-origin:0 0;animation:vr 1.6s ease-in-out infinite}` +
  `@keyframes br{0%,100%{opacity:.6}50%{opacity:1}}.br{animation:br .8s ease-in-out infinite}` +
  `@keyframes m0{0%{transform:translate(0,0) scale(.3);opacity:0}12%{opacity:1}100%{transform:translate(-300px,-20px) scale(1);opacity:0}}` +
  `@keyframes m1{0%{transform:translate(0,0) scale(.3);opacity:0}12%{opacity:1}100%{transform:translate(-260px,45px) scale(.8);opacity:0}}` +
  `@keyframes m2{0%{transform:translate(0,0) scale(.3);opacity:0}12%{opacity:1}100%{transform:translate(-330px,15px) scale(1.1);opacity:0}}` +
  `.m0,.m1,.m2{opacity:0;transform-origin:0 0;animation:m0 3.2s ease-out infinite}.m1{animation-name:m1}.m2{animation-name:m2}`

export function buildHud(p) {
  let y = Y + 16
  let corpo = texto(X + 9, y, 'TOKENS', { cor: LARANJA, tam: 7.5, peso: 700 }) +
    `<circle class="vivo" cx="${X + L - 12}" cy="${y - 3}" r="2.2" fill="${LARANJA}"/>`
  y += 17

  corpo += medidor(y, 'Contexto', p.contextoPct, AZUL); y += 19
  corpo += linha(y, 'Em uso', `${fmt(p.contextoTokens)} / ${fmt(p.contextoJanela)}`); y += 16

  // % de uso da sessão (janela de 5 h) e da semana, sempre visíveis ("—" até a API informar)
  const limite = kind => p.limites.find(l => l.kind === kind)
  const sessao = limite('five_hour'), semana = limite('seven_day')
  corpo += medidor(y, 'Sessão (5 h)' + renova(sessao?.resetsAt, p.atualizado), sessao?.pct ?? null, LARANJA); y += 19
  corpo += medidor(y, 'Semana' + renova(semana?.resetsAt, p.atualizado), semana?.pct ?? null, LARANJA); y += 19
  for (const lim of p.limites) {
    if (lim.kind === 'five_hour' || lim.kind === 'seven_day') continue
    corpo += medidor(y, (NOMES_EXTRA[lim.kind] ?? lim.kind) + renova(lim.resetsAt, p.atualizado), lim.pct, LARANJA); y += 19
  }

  const totalSessao = p.entrada + p.cacheLido + p.cacheCriado + p.saida
  corpo += linha(y, 'Tokens na conversa', fmt(totalSessao)); y += 14
  corpo += linha(y, 'Saída', fmt(p.saida)); y += 9

  return robo() + `<g class="hw">` +
    `<rect x="${X}" y="${Y}" width="${L}" height="${y - Y}" rx="6" fill="${ESCURO}" fill-opacity=".88" stroke="${LARANJA}" stroke-opacity=".35"/>` +
    corpo + `</g>`
}
