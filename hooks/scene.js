// Gera o cenário (SVG animado só com CSS) do globo tecnológico.
// A rotação é ortográfica de verdade: cada ponto fica em x = R·cos(lat)·sen(lon+θ),
// então basta animar sen(θ) por CSS com um atraso proporcional à longitude.

// ---------------------------------------------------------------- constantes
export const COR_FUNDO = '#070b14'
const COR_CONTINENTE = '#3b82f6'
const COR_CIDADE = '#38bdf8'
const COR_CONTORNO = '#22d3ee'
const COR_BOT = '#d97757'       // coral do Claude

const PERIODO_GIRO = 42      // segundos por volta (≈ 0,0025 rad/quadro a 60 fps)
const QTD_BOTS = 8           // entre 8 e 10
const RAIO = 400             // raio do globo em unidades do SVG
const PASSO_PONTOS = 3       // graus entre os pontos dos continentes
const PONTOS_ARCO = 7        // pontos que desenham cada arco
const SLOTS_BOT = 9          // posições do bot em cada sentido do arco
const ALTURA_ARCO = 0.35     // quanto o arco sobe (proporcional à distância)
const LON_INICIAL = 126      // longitude voltada para a tela no início

// ---------------------------------------------------------------- continentes [lon, lat]
const CONTINENTES = [
  [[-168,66],[-162,70],[-156,71],[-140,70],[-128,70],[-115,68],[-95,72],[-85,70],[-80,64],[-90,57],[-82,52],[-78,58],[-70,61],[-64,60],[-60,55],[-56,52],[-66,45],[-70,42],[-76,38],[-76,35],[-81,31],[-80,26],[-82,25],[-83,29],[-90,30],[-97,27],[-97,22],[-92,19],[-87,21],[-88,16],[-83,15],[-83,10],[-78,8],[-80,7],[-85,10],[-92,14],[-105,20],[-110,24],[-112,30],[-115,31],[-117,33],[-121,35],[-124,40],[-124,47],[-128,51],[-135,57],[-142,60],[-150,61],[-155,58],[-162,55],[-165,60],[-166,63]],
  [[-80,9],[-72,12],[-62,11],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-14],[-41,-22],[-48,-26],[-53,-34],[-58,-35],[-62,-40],[-65,-45],[-68,-50],[-69,-55],[-74,-53],[-75,-45],[-73,-38],[-71,-30],[-70,-18],[-76,-14],[-81,-6],[-80,-2],[-78,2],[-77,7]],
  [[-10,36],[-9,43],[-2,44],[-4,48],[2,51],[5,53],[8,57],[10,54],[14,54],[20,55],[22,59],[24,65],[20,63],[17,61],[18,57],[12,56],[10,59],[5,59],[5,62],[14,67],[20,70],[28,71],[40,68],[45,66],[60,68],[60,50],[50,46],[40,46],[37,47],[30,46],[29,41],[26,40],[23,36],[20,40],[19,42],[13,46],[12,44],[16,41],[16,38],[12,38],[10,44],[5,43],[3,42],[0,39],[-2,37],[-6,36]],
  [[26,41],[36,36],[35,32],[34,28],[39,22],[43,13],[52,16],[58,22],[56,26],[50,29],[48,30],[52,27],[57,25],[62,25],[67,24],[72,21],[73,16],[77,8],[80,13],[80,16],[87,22],[92,22],[94,17],[98,16],[98,8],[100,4],[104,1],[103,6],[101,13],[105,9],[109,12],[109,19],[107,21],[111,21],[117,23],[120,27],[122,31],[120,36],[122,40],[118,39],[121,41],[126,38],[129,35],[130,42],[135,44],[141,48],[141,53],[137,54],[143,59],[155,59],[156,51],[163,57],[163,61],[178,63],[180,66],[180,69],[170,70],[160,70],[150,72],[140,72],[130,71],[113,74],[105,78],[95,76],[80,73],[70,73],[68,68],[60,68],[60,50],[50,46],[48,42],[42,41],[30,41]],
  [[-17,21],[-16,27],[-10,30],[-6,35],[10,37],[11,33],[20,31],[25,32],[32,31],[35,28],[37,22],[39,16],[43,12],[51,12],[49,6],[42,-1],[40,-5],[39,-10],[41,-15],[35,-22],[33,-28],[27,-34],[20,-35],[18,-32],[15,-26],[12,-17],[14,-10],[12,-5],[9,-1],[9,4],[5,6],[-2,5],[-8,4],[-13,8],[-17,14]],
  [[114,-22],[115,-34],[118,-35],[124,-34],[129,-31],[135,-35],[138,-35],[141,-38],[146,-39],[150,-37],[153,-31],[153,-25],[146,-19],[145,-15],[142,-11],[141,-17],[136,-15],[137,-12],[132,-11],[129,-15],[125,-14],[122,-18]],
  [[-73,78],[-60,82],[-30,83],[-20,80],[-18,75],[-22,70],[-32,68],[-40,65],[-44,60],[-50,62],[-53,67],[-55,71],[-60,76],[-68,77]],
  [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
  [[130,31],[131,34],[133,35],[136,36],[140,41],[141.5,41],[142,39],[141,36],[140,35],[137,34],[135,33.5],[132,33]],
  [[140,42],[142,45.5],[145.5,44],[143,42]],
  [[-5,50],[1,51],[1.7,52.7],[0,53.5],[-2,55.8],[-1.8,57.6],[-3,58.6],[-5,58.5],[-6,57],[-5,55],[-3,54.5],[-3,53.4],[-4.5,53],[-5,51.6]],
  [[-10,51.5],[-6,52],[-6,54],[-8,55.3],[-10,54]],
  [[95,5.5],[98,4],[104,-2],[106,-6],[102,-4],[96,2]],
  [[105,-6],[114,-6.8],[114.5,-8.5],[106,-7.3]],
  [[109,2],[111,-3],[116,-4],[118,1],[117,7],[115,5]],
  [[119,-5.5],[120,1],[125,1.5],[121,-1],[123,-5]],
  [[131,-1],[135,-3],[141,-2.5],[146,-5],[151,-10],[147,-8],[143,-9],[141,-9],[138,-8],[136,-4.6],[132,-3]],
  [[172,-34],[175,-37],[178,-38],[175,-41.5],[171,-46],[167,-46],[171,-41],[174,-39]],
]

// ---------------------------------------------------------------- cidades [lat, lon] e rotas
const CIDADES = {
  Sydney: [-33.9, 151.2], Perth: [-31.9, 115.9], Auckland: [-36.8, 174.8],
  Singapura: [1.35, 103.8], Toquio: [35.7, 139.7], Pequim: [39.9, 116.4],
  Mumbai: [19.1, 72.9], Moscou: [55.8, 37.6], Cairo: [30.0, 31.2],
  Londres: [51.5, -0.1], Lagos: [6.5, 3.4], Joanesburgo: [-26.2, 28.0],
  NovaYork: [40.7, -74.0], CidadeMexico: [19.4, -99.1], SaoPaulo: [-23.5, -46.6],
  BuenosAires: [-34.6, -58.4], Anchorage: [61.2, -149.9], Lima: [-12.0, -77.0],
}

const ROTAS = [
  ['Sydney','Singapura'], ['Sydney','Auckland'], ['Perth','Mumbai'], ['Perth','Singapura'],
  ['Sydney','Toquio'], ['Toquio','NovaYork'], ['NovaYork','Londres'], ['Londres','Cairo'],
  ['Cairo','Mumbai'], ['Mumbai','Pequim'], ['Pequim','Toquio'], ['SaoPaulo','NovaYork'],
  ['SaoPaulo','BuenosAires'], ['SaoPaulo','Lagos'], ['Lagos','Londres'], ['Joanesburgo','Lagos'],
  ['Moscou','Londres'], ['Moscou','Pequim'], ['CidadeMexico','NovaYork'], ['Singapura','Pequim'],
  ['Joanesburgo','Sydney'], ['Anchorage','NovaYork'], ['Lima','SaoPaulo'],
]

// ---------------------------------------------------------------- geometria
const RAD = Math.PI / 180
const f1 = n => (Math.round(n * 10) / 10).toString()

function dentro(lon, lat, pol) {
  let d = false
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [xi, yi] = pol[i], [xj, yj] = pol[j]
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) d = !d
  }
  return d
}

function vetor(lat, lon) {
  const a = lat * RAD, o = lon * RAD
  return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)]
}

function slerp(a, b, t) {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const w = Math.acos(dot), s = Math.sin(w)
  if (s < 1e-6) return a
  const k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2]
}

// Atraso (negativo) que põe um ponto de longitude `lon` na fase certa do giro
const atraso = (lon, periodo = PERIODO_GIRO) =>
  '-' + f1((((lon + LON_INICIAL) % 360 + 360) % 360) / 360 * periodo) + 's'

// Ponto 3D (raio r ≥ 1) → amplitude horizontal, altura na tela e longitude
function noGlobo(p, r) {
  const lat = Math.asin(Math.max(-1, Math.min(1, p[1]))) / RAD
  const lon = Math.atan2(p[0], p[2]) / RAD
  return { a: r * RAIO * Math.cos(lat * RAD), y: -r * RAIO * Math.sin(lat * RAD), lon }
}

// ---------------------------------------------------------------- keyframes do giro
// Uma só animação para tudo: scaleX(sen φ) achata a coluna como a esfera faz,
// e a opacidade some no hemisfério de trás e cai perto da borda.
function keyframes() {
  const passos = 36
  let giro = ''
  for (let i = 0; i <= passos; i++) {
    const ang = (i / passos) * 2 * Math.PI
    const s = Math.sin(ang), c = Math.cos(ang)
    const alfa = c > 0 ? 0.15 + 0.85 * Math.pow(c, 0.8) : 0
    giro += `${f1((i / passos) * 100)}%{transform:scaleX(${s.toFixed(3)});opacity:${alfa.toFixed(2)}}`
  }
  return `@keyframes gc{${giro}}`
}

// Robozinho em pixels no coral do Claude: anda balançando e mexendo as perninhas
const BOT_CLAUDE =
  `<g id="b"><circle r="24" fill="url(#hb)"/><g class="bb">` +
  `<rect x="-10" y="-8" width="20" height="13" fill="${COR_BOT}"/>` +
  `<rect x="-13" y="-4" width="3" height="4" fill="${COR_BOT}"/><rect x="10" y="-4" width="3" height="4" fill="${COR_BOT}"/>` +
  `<rect x="-6" y="-5" width="2" height="4" fill="#1f1e1d"/><rect x="4" y="-5" width="2" height="4" fill="#1f1e1d"/>` +
  `<path class="l1" d="M-8 5h2v4h-2zM2 5h2v4h-2z" fill="${COR_BOT}"/>` +
  `<path class="l2" d="M-4 5h2v4h-2zM6 5h2v4h-2z" fill="${COR_BOT}"/></g></g>`

// ---------------------------------------------------------------- montagem do SVG
export function buildScene(opcoes = {}) {
  const { comArcos = true, comBots = true } = opcoes
  const giro = lon => `animation-delay:${atraso(lon)}`

  // Continentes: uma coluna por longitude, desenhada em x = R·cos(lat)
  const colunas = []
  for (let lon = -180; lon < 180; lon += PASSO_PONTOS) {
    // Quadradinhos em coordenadas relativas (m dx dy) para o caminho ficar curto
    let d = '', px = null, py = 0
    for (let lat = -58; lat <= 83; lat += PASSO_PONTOS) {
      if (!CONTINENTES.some(p => dentro(lon, lat, p))) continue
      const x = Math.round(RAIO * Math.cos(lat * RAD)) - 3, y = Math.round(-RAIO * Math.sin(lat * RAD)) - 3
      d += px === null ? `M${x} ${y}` : `m${x - px} ${y - py}`
      d += 'h5v5h-5z'
      px = x; py = y
    }
    if (d) colunas.push(`<path class="c" style="${giro(lon)}" d="${d}"/>`)
  }

  // Cidades: núcleo + anel pulsante
  const cidades = Object.values(CIDADES).map(([lat, lon], i) => {
    const g = noGlobo(vetor(lat, lon), 1)
    return `<g class="g" style="${giro(lon)}"><g transform="translate(${f1(g.a)} ${f1(g.y)})">` +
      `<circle class="h" r="5" style="animation-delay:-${f1((i * 0.37) % 2.4)}s"/><circle r="4.5" fill="${COR_CIDADE}"/></g></g>`
  }).join('')

  // Arcos (pontos elevados por slerp) com um pulso que percorre cada um
  const arcos = ROTAS.map(([de, para]) => {
    const a = vetor(...CIDADES[de]), b = vetor(...CIDADES[para])
    const ang = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
    const altura = ALTURA_ARCO * ang / Math.PI
    const pts = []
    for (let k = 0; k <= 2 * SLOTS_BOT; k++) {
      const t = k / (2 * SLOTS_BOT)
      pts.push(noGlobo(slerp(a, b, t), 1 + altura * Math.sin(Math.PI * t)))
    }
    return pts
  })

  let tracos = ''
  arcos.forEach((pts, n) => {
    const passo = (pts.length - 1) / PONTOS_ARCO
    for (let k = 1; k < PONTOS_ARCO; k++) {
      const p = pts[Math.round(k * passo)]
      const pulso = -((k / PONTOS_ARCO) * 3 + n * 0.41) % 3
      tracos += `<g class="g" style="${giro(p.lon)}">` +
        `<circle class="q" cx="${f1(p.a)}" cy="${f1(p.y)}" r="3" style="animation-delay:${f1(pulso)}s"/></g>`
    }
  })

  // Bots: cada um vai e volta no seu arco, em posições que acendem uma de cada vez
  let bots = ''
  for (let b = 0; b < QTD_BOTS; b++) {
    const pts = arcos[(b * 5 + 2) % arcos.length]
    const ciclo = 9 + (b % 4) * 1.5
    for (let j = 0; j < 2 * SLOTS_BOT; j++) {
      const i = j < SLOTS_BOT ? j : 2 * SLOTS_BOT - 1 - j
      const p = pts[2 * i + 1]
      const fase = ciclo - (j * ciclo) / (2 * SLOTS_BOT) + b * 0.7
      bots += `<g class="g" style="${giro(p.lon)}">` +
        `<use class="k" href="#b" x="${f1(p.a)}" y="${f1(p.y)}" style="animation-duration:${ciclo}s;animation-delay:-${f1(fase % ciclo)}s"/></g>`
    }
  }

  const janela = (100 / (2 * SLOTS_BOT)).toFixed(2)
  const css =
    keyframes() +
    `@keyframes pl{0%,100%{opacity:.25}8%{opacity:1}22%{opacity:.25}}` +
    `@keyframes pc{0%{transform:scale(1);opacity:.7}100%{transform:scale(3.4);opacity:0}}` +
    `@keyframes sl{0%{opacity:0}1%{opacity:1}${janela}%{opacity:1}${(+janela + 1).toFixed(2)}%{opacity:0}100%{opacity:0}}` +
    `@keyframes bob{from{transform:translateY(1.5px)}to{transform:translateY(-1.5px)}}` +
    `@keyframes pe{0%,49%{opacity:1}50%,100%{opacity:.2}}` +
    `@keyframes an{to{transform:rotate(360deg)}}@keyframes an2{to{transform:rotate(-360deg)}}` +
    `.c,.g{transform-origin:0 0;animation:gc ${PERIODO_GIRO}s linear infinite}.c{fill:${COR_CONTINENTE}}.g{opacity:0}` +
    `.h{fill:none;stroke:${COR_CIDADE};stroke-width:1.5;transform-box:fill-box;transform-origin:center;animation:pc 2.4s ease-out infinite}` +
    `.q{fill:${COR_CIDADE};opacity:.25;animation:pl 3s linear infinite}` +
    `.k{opacity:0;animation-name:sl;animation-timing-function:linear;animation-iteration-count:infinite}` +
    `.bb{animation:bob .45s ease-in-out infinite alternate}` +
    `.l1{animation:pe .45s linear infinite}.l2{animation:pe .45s linear -.225s infinite}` +
    `.r1{transform-origin:0 0;animation:an 60s linear infinite}.r2{transform-origin:0 0;animation:an2 90s linear infinite}` +
    `@keyframes vv{50%{opacity:.25}}.vivo{animation:vv 1.6s ease-in-out infinite}` +
    ajusteTelaEstreita()

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">` +
    `<style>${css}</style>` +
    `<defs>` +
    `<radialGradient id="gl"><stop offset="0" stop-color="#1e40af" stop-opacity=".18"/><stop offset=".8" stop-color="#0ea5e9" stop-opacity=".06"/><stop offset="1" stop-color="#0ea5e9" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="hb"><stop offset="0" stop-color="${COR_BOT}" stop-opacity=".45"/><stop offset="1" stop-color="${COR_BOT}" stop-opacity="0"/></radialGradient>` +
    BOT_CLAUDE +
    `</defs>` +
    `<rect width="1600" height="1000" fill="${COR_FUNDO}"/>` +
    `<g class="gw"><svg width="1600" height="1000" viewBox="-2500 -1182 3000 1800" preserveAspectRatio="xMaxYMid meet">` +
    `<circle r="${RAIO * 1.18}" fill="url(#gl)"/>` +
    `<circle r="${RAIO}" fill="none" stroke="${COR_CONTORNO}" stroke-opacity=".35" stroke-width="1.5"/>` +
    `<g class="r1" style="animation-delay:0s"><circle r="${RAIO * 1.12}" fill="none" stroke="${COR_CONTORNO}" stroke-opacity=".25" stroke-width="1.2" stroke-dasharray="6 14"/></g>` +
    `<g class="r2" style="animation-delay:0s"><circle r="${RAIO * 1.2}" fill="none" stroke="${COR_CONTORNO}" stroke-opacity=".4" stroke-width="2.5" stroke-dasharray="1.5 26"/></g>` +
    colunas.join('') + (comArcos ? tracos + cidades : '') + (comBots ? bots : '') +
    `</svg></g></svg>`
}

// O fundo é cortado nas laterais em janelas mais estreitas que 16:10 (slice).
// Estas regras trazem o globo (.gw) e o monitor (.hw) de volta para dentro da tela.
function ajusteTelaEstreita() {
  let css = ''
  for (let a = 1.5; a >= 0.55; a -= 0.1) {
    const s = Math.round(800 - 500 * (a + 0.1))
    if (s <= 0) continue
    css += `@media (max-aspect-ratio:${Math.round(a * 100)}/100){.gw{transform:translateX(-${s}px)}.hw{transform:translateX(-${s}px)}.hl{transform:translateX(${s}px)}}`
  }
  return css
}

// Coloca no SVG o monitor (antes do fecho) e desloca todas as animações em `segundos`,
// para o globo continuar do ponto em que estava quando o fundo é redesenhado.
export function comMonitor(svg, monitor, segundos, css = '') {
  const deslocado = svg.replace(/animation-delay:(-?[\d.]+)s/g, (_, v) => `animation-delay:${(parseFloat(v) - segundos).toFixed(1)}s`)
  return deslocado.replace('</style>', css + '</style>').slice(0, -'</svg>'.length) + monitor + '</svg>'
}
