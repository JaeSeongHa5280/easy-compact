import type { AutoChain, AutoState, CompactInputs, CompactPhase, Settings, TurnSummary, Usage } from '../types'
import { average, compactPayoff, estimateFor, fmtTokens, isLittleToSave } from './cost'
import { L } from './i18n'
import { ctxNumText } from './text'
import { versionGt } from './paths'

export const AUTO_WAIT_MS = 500
export const AUTO_AGAIN_REQUESTS = 3
export const AUTO_STALE_MS = 10 * 60_000
const STAGE_LIMIT_MS = { wait: 5_000, saving: 60_000, compacting: 5 * 60_000, continuing: 60_000 } as const
export const autoKey = (session: string) => `auto:${session}`

export function freshAuto(isOn: boolean, nowMs: number): AutoState {
  return { on: isOn, stop: null, note: null, chain: null, since: null, atMs: nowMs }
}

export function isAutoActive(a: AutoState | null | undefined): boolean {
  return a != null && a.on && a.stop === null
}

export function autoFromStore(raw: unknown, nowMs: number): AutoState | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Partial<AutoState>
  if (typeof r.on !== 'boolean') return null
  const stop = r.stop === 'stuck' || r.stop === 'again' ? r.stop : null
  const note = r.note === 'stuck' || r.note === 'again' || r.note === 'cold' || r.note === 'model' ? r.note : null
  const c = r.chain
  const chain = c && typeof c === 'object' && c.stage === 'compacting' && typeof c.atMs === 'number' && nowMs - c.atMs < AUTO_STALE_MS ? c : null
  const since = r.since && typeof r.since.requests === 'number' && typeof r.since.atMs === 'number' ? r.since : null
  return { on: r.on, stop, note, chain, since, atMs: nowMs }
}

export function isChainStuck(c: AutoChain, nowMs: number): boolean {
  const age = nowMs - c.atMs
  if (age > AUTO_STALE_MS) return true
  if ((c.stage === 'saving' || c.stage === 'continuing') && c.turnId !== null) return false
  return age > STAGE_LIMIT_MS[c.stage]
}

export function autoLossOf(u: Usage, inputs: CompactInputs | null, sums: readonly TurnSummary[], nowMs: number): 'cold' | 'model' | 'loss' | null {
  const est = estimateFor(u, nowMs)
  if (est.kind === 'cold') return est.reason === 'model' ? 'model' : 'cold'
  if (est.kind !== 'warm' || !inputs) return null
  const callsPerQ = average(sums.slice(-10).map(t => t.steps).filter(n => n > 0))
  const pay = compactPayoff(u.contextTokens, inputs, u.model, callsPerQ)
  return pay !== null && isLittleToSave(u.contextTokens, inputs.after, pay.breakEvenCalls) ? 'loss' : null
}

export function isTooSoon(a: AutoState): boolean {
  return a.since !== null && a.since.requests <= AUTO_AGAIN_REQUESTS
}

export const DRAFT_POLL_MS = 2_000

export type AutoMachine = { auto: AutoState; otherAt: number; compacting: number | null; saveTurn: string | null }

export type AutoEvent =
  | { type: 'toggle' }
  | { type: 'turnEnd'; turnId: string; reason: string; isGo: boolean }
  | { type: 'waitDone'; at: number; isHeld: boolean }
  | { type: 'step'; turnId: string }
  | { type: 'afterStep'; ctx: number }
  | { type: 'compactTime'; at: number; isHeld: boolean }
  | { type: 'compactDone' }
  | { type: 'other' }
  | { type: 'turnStart'; turnId: string; kind: 'save' | 'continue' | null }
  | { type: 'watch' }

export type AutoFacts = {
  nowMs: number
  ctx: number | null
  autoStart: number
  autoEnd: number
  phase: CompactPhase
  loss: 'cold' | 'model' | 'loss' | null
  cold: 'cold' | 'model' | null
  isLive: boolean
  flowLoaded: boolean
  compactedSince: boolean
  isSmall?: boolean
}

export type AutoAction =
  | { do: 'set'; fn: (a: AutoState) => AutoState; then?: AutoAction[] }
  | { do: 'end' }
  | { do: 'otherAt'; at: number }
  | { do: 'compacting'; at: number }
  | { do: 'compactingDone'; at: number }
  | { do: 'saveTurn'; turnId: string }
  | { do: 'toast'; note: 'toggle' | 'save' | 'compact' | 'continue' | 'small'; isOn?: boolean }
  | { do: 'after'; ms: number; ev: AutoEvent }
  | { do: 'event'; ev: AutoEvent }
  | { do: 'save'; path: 'end' | 'mid' }
  | { do: 'abortSave'; turnId: string }
  | { do: 'recordSaveTurn' }
  | { do: 'startCompacting' }
  | { do: 'phaseIdle' }
  | { do: 'compactNow'; at: number }
  | { do: 'continue' }
  | { do: 'ifDraft'; yes: AutoAction[]; no: AutoAction[] }

const haltPatch = (why: 'stuck' | 'again') => (a: AutoState): AutoState => ({ ...a, stop: why, note: why, chain: null, since: null })
const interruptPatch = (a: AutoState): AutoState => (a.chain ? { ...a, chain: { ...a.chain, isInterrupted: true } } : a)

export function autoGate(a: AutoState, f: AutoFacts): AutoAction[] | null {
  if (f.phase === 'tidying' || f.phase === 'compacting') return []
  if (f.isSmall === true) return []
  if (f.loss === 'cold' || f.loss === 'model') return []
  if (isTooSoon(a)) return [{ do: 'set', fn: haltPatch('again') }]
  return null
}

function startEnd(a: AutoState, f: AutoFacts): AutoAction[] {
  if (f.ctx === null || f.ctx < f.autoStart) return []
  const stop = autoGate(a, f)
  if (stop) return stop
  const chain: AutoChain = { path: 'end', stage: 'wait', atMs: f.nowMs, turnId: null, before: f.ctx }
  return [
    { do: 'set', fn: x => ({ ...x, chain }) },
    { do: 'after', ms: AUTO_WAIT_MS, ev: { type: 'waitDone', at: f.nowMs, isHeld: false } },
  ]
}

export function autoStep(m: AutoMachine, ev: AutoEvent, f: AutoFacts): AutoAction[] {
  const a = m.auto
  const c = a.chain
  switch (ev.type) {
    case 'toggle': {
      const isOn = !isAutoActive(a)
      if (isOn && f.isSmall === true) return [{ do: 'toast', note: 'small' }]
      const patch = (x: AutoState): AutoState => ({
        ...x,
        on: isOn,
        stop: null,
        note: null,
        since: null,
        chain: isOn || x.chain?.stage === 'saving' || x.chain?.stage === 'compacting' ? x.chain : null,
      })
      const a1 = patch(a)
      const out: AutoAction[] = [{ do: 'set', fn: patch }, { do: 'toast', note: 'toggle', isOn }]
      return !isOn || f.isLive || a1.chain ? out : [...out, ...startEnd(a1, f)]
    }
    case 'turnEnd': {
      if (c?.stage === 'saving' && c.turnId === ev.turnId) {
        if (!a.on || !ev.isGo) return [{ do: 'end' }]
        return [
          { do: 'recordSaveTurn' },
          { do: 'compacting', at: f.nowMs },
          { do: 'set', fn: x => ({ ...x, chain: { ...c, stage: 'compacting', atMs: f.nowMs, turnId: null } }) },
          { do: 'startCompacting' },
          { do: 'after', ms: 300, ev: { type: 'compactTime', at: f.nowMs, isHeld: false } },
        ]
      }
      const out: AutoAction[] = []
      let a1 = a
      if (c?.stage === 'continuing' && c.turnId === ev.turnId) {
        out.push({ do: 'set', fn: x => ({ ...x, chain: null }) })
        a1 = { ...a, chain: null }
      } else if (c || ev.turnId === m.saveTurn) return []
      if (!isAutoActive(a) || ev.reason !== 'answer') return out
      return [...out, ...startEnd(a1, f)]
    }
    case 'waitDone': {
      if (c?.stage !== 'wait' || c.atMs !== ev.at) return []
      if (!isAutoActive(a) || m.otherAt >= ev.at) return [{ do: 'end' }]
      if (f.ctx === null || f.ctx < f.autoStart) return [{ do: 'end' }]
      if (f.cold || f.isSmall === true) return [{ do: 'end' }]
      const held: AutoAction = { do: 'set', fn: x => (x.chain?.stage === 'wait' && x.chain.atMs === ev.at ? { ...x, chain: { ...x.chain, atMs: f.nowMs, isDraftHeld: true } } : x) }
      return [
        {
          do: 'ifDraft',
          yes: [held, ...(ev.isHeld ? [] : [{ do: 'toast', note: 'save' } as const]), { do: 'after', ms: DRAFT_POLL_MS, ev: { type: 'waitDone', at: f.nowMs, isHeld: true } }],
          no: [{ do: 'save', path: 'end' }],
        },
      ]
    }
    case 'step': {
      if (!isAutoActive(a) || (c && c.stage !== 'continuing') || a.since?.requests === 0) return []
      if (f.ctx === null || f.ctx < f.autoEnd) return []
      const stop = autoGate(a, f)
      if (stop) return stop
      const chain: AutoChain = { path: 'mid', stage: 'saving', atMs: f.nowMs, turnId: null, before: f.ctx }
      return [{ do: 'ifDraft', yes: [], no: [{ do: 'set', fn: x => ({ ...x, chain }) }, { do: 'abortSave', turnId: ev.turnId }] }]
    }
    case 'afterStep': {
      if (!a.since) return []
      const n = a.since.requests + 1
      if (n === 1 && isAutoActive(a) && ev.ctx >= f.autoStart) return [{ do: 'set', fn: haltPatch('stuck') }]
      return [{ do: 'set', fn: x => (x.since ? { ...x, since: n > AUTO_AGAIN_REQUESTS ? null : { ...x.since, requests: n } } : x) }]
    }
    case 'compactTime': {
      if (c?.stage !== 'compacting') return [{ do: 'compactingDone', at: ev.at }]
      const poll: AutoAction = { do: 'after', ms: DRAFT_POLL_MS, ev: { type: 'compactTime', at: ev.at, isHeld: true } }
      const hold: AutoAction[] = ev.isHeld
        ? [poll]
        : [{ do: 'phaseIdle' }, { do: 'set', fn: x => (x.chain?.stage === 'compacting' ? { ...x, chain: { ...x.chain, isDraftHeld: true } } : x) }, { do: 'toast', note: 'compact' }, poll]
      const unhold: AutoAction[] = ev.isHeld ? [{ do: 'set', fn: x => (x.chain?.isDraftHeld ? { ...x, chain: { ...x.chain, isDraftHeld: false } } : x) }] : []
      return [{ do: 'ifDraft', yes: hold, no: [...unhold, { do: 'compactNow', at: ev.at }] }]
    }
    case 'compactDone': {
      if (c?.stage !== 'compacting') return []
      const isNext = c.path === 'mid' && a.on && c.isInterrupted !== true && m.otherAt < c.atMs
      const since = { atMs: f.nowMs, requests: 0 }
      return [
        {
          do: 'set',
          fn: x => (x.chain?.stage === 'compacting' ? { ...x, since, chain: isNext ? { ...x.chain, stage: 'continuing', atMs: f.nowMs, turnId: null } : null } : x),
          then: isNext
            ? [{ do: 'ifDraft', yes: [{ do: 'set', fn: x => (x.chain?.stage === 'continuing' ? { ...x, chain: null } : x) }, { do: 'toast', note: 'continue' }], no: [{ do: 'continue' }] }]
            : [],
        },
      ]
    }
    case 'other': {
      const out: AutoAction[] = [{ do: 'otherAt', at: f.nowMs }]
      return c && (c.stage === 'compacting' || (c.stage === 'continuing' && c.turnId === null)) ? [...out, { do: 'set', fn: interruptPatch }] : out
    }
    case 'turnStart': {
      const out: AutoAction[] = ev.kind === 'save' ? [{ do: 'saveTurn', turnId: ev.turnId }] : []
      if (!c) return out
      if (((ev.kind === 'save' && c.stage === 'saving') || (ev.kind === 'continue' && c.stage === 'continuing')) && c.turnId === null) {
        return [...out, { do: 'set', fn: x => (x.chain ? { ...x, chain: { ...x.chain, turnId: ev.turnId } } : x) }]
      }
      if (ev.kind !== null) return out
      if (c.stage === 'wait') return [...out, { do: 'end' }]
      return c.stage === 'compacting' || (c.stage === 'continuing' && c.turnId === null) ? [...out, { do: 'set', fn: interruptPatch }] : out
    }
    case 'watch': {
      if (c?.stage === 'compacting' && m.compacting !== c.atMs && f.phase !== 'compacting' && f.flowLoaded) {
        return f.compactedSince ? [{ do: 'event', ev: { type: 'compactDone' } }] : [{ do: 'end' }]
      }
      if (c) return isChainStuck(c, f.nowMs) ? [{ do: 'end' }] : []
      return []
    }
  }
}

export type AutoPoints = { start: number; end: number; margin?: number }

const pointText = (v: number, s: Settings, window: number | null | undefined) => ctxNumText(v, window, s.ctxUnit === 'both' ? 'size' : s.ctxUnit)

export function autoRangeText(z: AutoPoints, s: Settings, window: number | null | undefined): string {
  const [a, b] = [pointText(z.start, s, window), pointText(z.end, s, window)]
  return L(`답이 끝나면 ${a}부터, 일하는 도중엔 ${b}부터`, `from ${a} when an answer ends, from ${b} mid-work`)
}

export function autoChipText(a: AutoState | null, z: AutoPoints, s: Settings, ctx: number | null, window: number | null | undefined, isSmall = false): string {
  const name = L('오토', 'Auto')
  if (!a || !a.on) return name
  if (a.stop !== null) return L('오토 멈춤', 'Auto stopped')
  if (isSmall) return L('오토 · 창이 작아 쉼', 'Auto · window too small')
  if (a.chain?.isDraftHeld) return L('오토 · 입력 칸 글 기다림', 'Auto · waiting for your text')
  const stage = a.chain?.stage
  if (stage === 'saving') return L('오토 · 저장 중', 'Auto · saving')
  if (stage === 'compacting') return L('오토 · 컴팩트 중', 'Auto · compacting')
  if (stage === 'continuing') return L('오토 · 이어가는 중', 'Auto · continuing')
  if (stage === 'wait' || (ctx !== null && ctx >= z.start)) return L('오토 · 답 끝나면 컴팩트', 'Auto · compacts when the answer ends')
  return `${name} ${pointText(z.start, s, window)}`
}

export function autoSmallText(): string {
  return L('최대 컨텍스트가 작아서 이지 오토를 쓸 수 없습니다', 'The max context is too small for Easy Auto')
}

export function autoDraftNote(step: 'save' | 'compact' | 'continue' | 'small'): string {
  if (step === 'small') return autoSmallText()
  if (step === 'save') return L('입력 칸에 쓰던 글이 있어 이지 오토가 기다립니다 — 보내면 그 답이 끝난 뒤, 지우면 바로 이어 갑니다', 'Easy Auto is waiting for the text in your prompt box — send it and it runs after that answer, clear it and it goes on now')
  if (step === 'compact') return L('입력 칸에 쓰던 글이 있어 이지 오토가 컴팩트를 기다립니다 — 보내거나 지우면 이어 갑니다', 'Easy Auto is holding the compact for the text in your prompt box — send it or clear it and it goes on')
  return L('컴팩트를 마쳤습니다. 입력 칸에 쓰던 글이 있어 [이지 오토 · 이어가기] 글은 보내지 않았습니다', 'Compact done. You have text in the prompt box, so Easy Auto did not send its continue message')
}

export function autoToggleNote(isOn: boolean, z: AutoPoints, s: Settings, window: number | null | undefined): string {
  return isOn ? L(`이지 오토를 켰습니다 · ${autoRangeText(z, s, window)}`, `Easy Auto is on · ${autoRangeText(z, s, window)}`) : L('이지 오토를 껐습니다', 'Easy Auto is off')
}

export function autoNoteText(note: NonNullable<AutoState['note']>, z: AutoPoints, s: Settings, window: number | null | undefined): string {
  const front = pointText(z.start, s, window)
  switch (note) {
    case 'stuck':
      return L(`이지 오토를 이 세션에서 멈췄습니다. 컴팩트하고도 ${front} 아래로 내려가지 않았습니다`, `Easy Auto stopped in this session. Compacting did not bring the context below ${front}`)
    case 'again':
      return L('이지 오토를 이 세션에서 멈췄습니다. 컴팩트 뒤 요청 몇 번 만에 또 넘었습니다', 'Easy Auto stopped in this session. The context went over again a few requests after compacting')
    case 'cold':
      return L('캐시가 만료돼 이지 오토를 껐습니다', 'The cache expired, so Easy Auto is off')
    case 'model':
      return L('모델을 바꿔 이지 오토를 껐습니다', 'The model changed, so Easy Auto is off')
  }
}

export function lineLeft(engine: { line: number; isOn: boolean; isKnown?: boolean }, z: AutoPoints, ctx: number | null): { left: number; isNear: boolean } | null {
  if (engine.isKnown !== true || !engine.isOn || ctx === null) return null
  const left = Math.max(0, engine.line - ctx)
  return { left, isNear: left <= (z.margin ?? z.end - z.start) }
}

export function autoBarTip(
  isOn: boolean,
  z: AutoPoints,
  engine: { line: number; isOn: boolean; isKnown?: boolean },
  s: Settings,
  window: number | null | undefined,
  now: { ctx: number | null; isSmall: boolean } = { ctx: null, isSmall: false },
): string {
  const n = (v: number) => pointText(v, s, window)
  if (now.isSmall) return L(`${autoSmallText()} · ${n(engine.line)}에서 기본 오토 컴팩트`, `${autoSmallText()} · Claude compacts at ${n(engine.line)}`)
  if (isOn) {
    return L(
      `기본 오토 전에 저장하고 컴팩트 · 답이 끝나면 ${n(z.start)}부터, 일하는 도중엔 ${n(z.end)}부터`,
      `Saves and compacts before auto-compact · from ${n(z.start)} when an answer ends, from ${n(z.end)} mid-work`,
    )
  }
  if (!engine.isOn) {
    return L(
      'Claude 설정에서 기본 오토 컴팩트가 꺼져 있음 · 스위치를 켜면 이지 오토가 저장하고 컴팩트',
      "Claude's auto-compact is off in its settings · turn the switch on and Easy Auto saves and compacts",
    )
  }
  const near = lineLeft(engine, z, now.ctx)
  if (near?.isNear === true && near.left <= 0) {
    return L('기본 오토 크기를 넘음 · 저장 없이 컴팩트될 수 있음 · 이지 오토를 켜면 먼저 저장', 'Past auto-compact · it may compact with nothing saved · turn Easy Auto on to save first')
  }
  if (near?.isNear === true) {
    return L(
      `곧 기본 오토 · 저장 없이 · ${n(near.left)} 남음 · 이지 오토를 켜면 먼저 저장`,
      `Auto-compact soon · nothing saved · ${n(near.left)} to go · turn Easy Auto on to save first`,
    )
  }
  return L(
    `${n(engine.line)}에서 기본 오토 컴팩트(저장 없음) · 이지 오토를 켜면 그 전에 저장하고 컴팩트`,
    `Claude auto-compacts at ${n(engine.line)} without saving · turn Easy Auto on to save and compact before that`,
  )
}

export const AUTO_400K_FROM = '2.1.334'

export function ruleWindowOf(version: string | null | undefined): number | null {
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+/.test(version)) return null
  return versionGt(AUTO_400K_FROM, version) ? 1_000_000 : 400_000
}

export function baseWindowFrom(seen: { window: number; engine: string } | undefined, engine: string | null, isCurrent: boolean): { window: number; isGuess: boolean } | null {
  if (seen !== undefined && seen.engine === engine) return { window: seen.window, isGuess: false }
  const rule = isCurrent ? ruleWindowOf(engine) : null
  return rule === null ? null : { window: rule, isGuess: true }
}

export function savedGapOf(saved: number | 'auto' | null, eng: { isKnown: boolean; isOn: boolean; source: string; window: number }, cap: number): number | 'auto' | null {
  if (!eng.isKnown || !eng.isOn || (eng.source !== 'settings' && eng.source !== 'auto')) return null
  if (saved === null || saved === 'auto') return eng.source === 'settings' ? 'auto' : null
  const v = Math.min(saved, cap)
  return eng.window === v ? null : v
}

export function savedAppliedText(model: string, to: number | 'auto', window: number): string {
  const ko = to === 'auto' ? `기본값(${fmtTokens(window)})` : fmtTokens(to)
  const en = to === 'auto' ? `the default (${fmtTokens(window)})` : fmtTokens(to)
  return L(`이 세션에 ${model} 의 저장된 값을 걸었습니다 · ${ko}`, `Applied the saved value for ${model} to this session · ${en}`)
}

export function savedAutoText(model: string, to: number): string {
  return L(
    `다른 세션에서 올린 ${model} 의 최대 컨텍스트를 이 세션에도 걸었습니다 · ${fmtTokens(to)}`,
    `Applied the max context raised in another session for ${model} to this session too · ${fmtTokens(to)}`,
  )
}

export type EngineChange = { model: string; from: number | 'auto'; to: number | 'auto'; isRaise?: boolean }

export function engineSizeText(value: number | 'auto', window: number | null, isGuess = false): string {
  if (value !== 'auto') return fmtTokens(value)
  if (window === null) return L('기본값', 'Default')
  return isGuess ? L(`약 ${fmtTokens(window)}`, `~${fmtTokens(window)}`) : fmtTokens(window)
}

export function towardText(size: string): string {
  return `${size} ${/[kK]$/.test(size) ? '로' : '으로'}`
}

export function engineChangeText(model: string, to: number | 'auto', window: number, isUndo: boolean, isRaise = false): string {
  const ko = to === 'auto' ? `기본값(${fmtTokens(window)})으로` : towardText(fmtTokens(to))
  const en = to === 'auto' ? `the default (${fmtTokens(window)})` : fmtTokens(to)
  if (isUndo) return L(`${model} 의 최대 컨텍스트를 ${ko} 되돌렸습니다`, `Max context for ${model} is back to ${en}`)
  return isRaise
    ? L(
        `${model} 의 최대 컨텍스트를 ${ko} 바꿨습니다 · 저장했고 이 세션엔 바로 걸립니다 · 값이 더 작은 다른 ${model} 세션은 그 세션을 열 때 따라갑니다`,
        `Max context for ${model} is now ${en} · saved and applied to this session · other ${model} sessions with a smaller value follow when you open them`,
      )
    : L(
        `${model} 의 최대 컨텍스트를 ${ko} 바꿨습니다 · 저장했고 이 세션엔 바로 걸립니다 · 열려 있는 다른 ${model} 세션은 그 세션에서 [적용]`,
        `Max context for ${model} is now ${en} · saved and applied to this session · in other open ${model} sessions, press Apply there`,
      )
}
