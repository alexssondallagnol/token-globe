import { atom, read, update } from 'claude-code'
import type { Engine, Register, ThemeSetArgs } from 'claude-code'

import type { Painel } from '../types'
import { buildHud, CSS_HUD } from './hud.js'
import { buildScene, comMonitor } from './scene.js'

// Fundo animado (globo à direita, monitor de tokens acima dele e o robozinho do Claude lançando mágica).
// As cores e as letras do app continuam as originais do Claude.
const CENA = 'globo'
const BASE = buildScene()
const INTERVALO_MS = 10_000   // de quanto em quanto tempo relê contexto, custo e limites

// Sem vidro e sem isInteractive: a combinação que o app desenha
const LOOK: ThemeSetArgs = { backdrop: { scene: CENA, glass: false } }

const VAZIO: Painel = {
  entrada: 0, saida: 0, cacheLido: 0, cacheCriado: 0, turnos: 0,
  ultimoEntrada: 0, ultimoSaida: 0,
  contextoTokens: null, contextoJanela: 0, contextoPct: null,
  custoUsd: null, limites: [], cacheQuente: null, atualizado: 0,
}

// Troque a etiqueta se os campos de Painel mudarem (descarta o valor antigo guardado)
const painel = atom({ plugin: 'token-globe', key: 'painel' } as const, VAZIO, { shape: 'painel-2' })

// Quando o fundo foi desenhado pela primeira vez, para o globo não "pular" a cada redesenho
let inicioMs: number | null = null

// Relê os números da sessão; só grava (e redesenha) se algo mudou
async function lerUso($: Engine) {
  const u = await $.session.usage()
  const agora = await $.clock.now()
  const atual = await read($, painel)
  const novo: Painel = {
    ...atual,
    contextoTokens: u.context.tokens ?? null,
    contextoJanela: u.context.window,
    contextoPct: u.context.percent ?? null,
    custoUsd: u.cost?.usd ?? null,
    // A API só informa os limites em algumas respostas: sem leitura nova, mantém a última
    limites: u.rateLimits.length > 0
      ? u.rateLimits.map(r => ({ kind: r.kind, pct: r.percentUsed, resetsAt: r.resetsAt }))
      : atual.limites,
    cacheQuente: u.promptCache?.isWarm ?? null,
  }
  const mudou = JSON.stringify({ ...novo, atualizado: 0 }) !== JSON.stringify({ ...atual, atualizado: 0 })
  if (mudou || atual.atualizado === 0) {
    await update($, painel, () => ({ ...novo, atualizado: agora }))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const set = await $.theme.set(LOOK)
    if (!set.isDrawn) {
      $.ui.status(`globo: ${set.reason}`)
    }
    await lerUso($)
    $.clock.every(INTERVALO_MS, () => {
      void lerUso($)
    })
    return next(e)
  })

  // Ao fim de cada turno da conversa principal, soma os tokens gastos
  on('turn.complete', async ($, e, next) => {
    const resultado = await next(e)
    const u = e.usage
    if (u && e.agentId === undefined) {
      const entradaTotal = u.input_tokens + u.cache_read_input_tokens + u.cache_creation_input_tokens
      await update($, painel, p => ({
        ...p,
        entrada: p.entrada + u.input_tokens,
        saida: p.saida + u.output_tokens,
        cacheLido: p.cacheLido + u.cache_read_input_tokens,
        cacheCriado: p.cacheCriado + u.cache_creation_input_tokens,
        turnos: p.turnos + 1,
        ultimoEntrada: entradaTotal,
        ultimoSaida: u.output_tokens,
      }))
      await lerUso($)
    }
    return resultado
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const agora = await $.clock.now()
    if (inicioMs === null) inicioMs = agora
    const p = await read($, painel)
    const svg = comMonitor(BASE, buildHud(p), (agora - inicioMs) / 1000, CSS_HUD)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={svg} alt="Globo terrestre girando e monitor de uso de tokens da sessão" />
  })
}
