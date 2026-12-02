// Números do monitor de tokens, guardados no estado da sessão (sobrevivem a recargas do mod)
export type Painel = {
  entrada: number
  saida: number
  cacheLido: number
  cacheCriado: number
  turnos: number
  ultimoEntrada: number
  ultimoSaida: number
  contextoTokens: number | null
  contextoJanela: number
  contextoPct: number | null
  custoUsd: number | null
  limites: { kind: string; pct: number; resetsAt?: string }[]
  cacheQuente: boolean | null
  atualizado: number
}

declare module 'claude-code' {
  interface PluginState {
    'token-globe': { painel: Shaped<Painel> }
  }
}
