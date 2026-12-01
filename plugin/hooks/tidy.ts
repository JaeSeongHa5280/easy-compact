import type { Settings } from '../types'
import { L } from './i18n'
import { compactText, tidyStyles } from './settings'

export function kindDirect(): string {
  return L('기본 컴팩트', 'Plain compact')
}

export function kindTidy(): string {
  return L('저장 끝 → 컴팩트', 'Saved → compacting')
}

export function compactKindOf(trigger: string): string {
  return trigger === 'auto'
    ? L('클로드 기본 auto-compact', "Claude's auto-compact")
    : trigger === 'manual'
      ? L('클로드 기본 compact', "Claude's compact")
      : L('컴팩트', 'Compact')
}

const TAGS = { tidy: ['[컴팩트 준비]', '[Compact prep]'], go: ['[컴팩트 진행]', '[Compact go]'], hold: ['[컴팩트 보류]', '[Compact hold]'] } as const

const pick = (pair: readonly [string, string]) => L(pair[0], pair[1])

export function tidyTag(): string {
  return pick(TAGS.tidy)
}

export function markGo(): string {
  return pick(TAGS.go)
}

export function markHold(): string {
  return pick(TAGS.hold)
}

export function isTidyPrompt(text: string): boolean {
  return TAGS.tidy.some(tag => text.startsWith(tag))
}

export function tidyPrompt(body: readonly string[]): string {
  return [
    L(
      `${tidyTag()} 사용자가 "이지 컴팩트" 를 눌렀습니다. 이 답이 끝나면 대화를 컴팩트합니다(세부 내용은 요약만 남습니다).`,
      `${tidyTag()} The user pressed "Easy Compact". When this answer ends, the conversation will be compacted (details survive only as a summary).`,
    ),
    L('0) 먼저 컴팩트하면 잃는 정보가 있는지만 보세요. 보류할 때:', '0) First check only whether compacting would lose information you need. Hold when:'),
    L(
      '   - 다음 단계에 지금 맥락의 세부(오류 원문 · 비교 중인 값 · 고치다 만 파일 상태)가 꼭 필요한데 파일로 남기기 어렵다',
      '   - the next step needs details of the current context (raw errors, values being compared, half-edited file state) that are hard to save to files',
    ),
    L('   - 이 세션의 일이 거의 끝나 컴팩트한 뒤 이어 갈 것이 없다', '   - the work in this session is essentially done, with nothing left to continue after compacting'),
    L(
      `   보류면: 저장하지 말고 이유를 사용자에게 짧게 알리고, 답 맨 끝 줄에 ${markHold()} 만 쓰세요.`,
      `   If holding: do not save; briefly tell the user why, and write only ${markHold()} on the last line.`,
    ),
    L('보류가 아니면 아래대로 하세요:', 'Otherwise, do the following:'),
    ...body,
    L(
      `다 했으면 답 맨 끝 줄에 ${markGo()} 만 쓰세요. 새 작업은 시작하지 마세요.`,
      `When done, write only ${markGo()} on the last line. Do not start new work.`,
    ),
  ].join('\n')
}

function keepAfterTidy(tag: string): string {
  return L(
    `${tag} 요청은 컴팩트 전 정리 단계로 이미 끝났다 — 「지금 하던 일」 · 「다음 단계」는 그 앞에 하던 실제 작업으로 적을 것. 정리 답(이어서 할 일)이 보이면 그대로 남길 것. 준비 답 · ${markGo()}은 요약에 할 일로도 끝 줄로도 쓰지 말 것`,
    `The ${tag} request was the tidy-up step before compacting and is already done — write "Current Work" and "Next Step" as the real work that came before it. If the tidy answer (next steps) is visible, keep it as is. Do not put the tidy answer or ${markGo()} in the summary, either as a task or as the last line`,
  )
}

export function compactKeep(s?: Settings): string {
  const fixed = keepAfterTidy(tidyTag())
  const extra = s ? compactText(s) : ''
  return extra ? `${fixed}. ${extra}` : fixed
}

export function directKeep(s?: Settings): string {
  const fixed = L(
    '마지막 사용자 메시지에 대한 답은 이미 끝났고 요약 뒤에 원문으로 남는다 — 그 답 쓰기를 「지금 하던 일」 · 「다음 단계」 · 남은 일로 적지 말 것',
    'The answer to the last user message is already done and stays verbatim after the summary — do not put writing that answer in "Current Work", "Next Step" or pending tasks',
  )
  const extra = s ? compactText(s) : L('진행 중 작업 · 결정 · 이어서 할 일은 요약에 남길 것', 'Keep ongoing work, decisions and next steps in the summary')
  return extra ? `${fixed}. ${extra}` : fixed
}

export function tidyVerdict(reason: string, answer: string): 'go' | 'hold' | 'stopped' | 'unmarked' {
  if (reason !== 'answer') return 'stopped'
  if (TAGS.hold.some(mark => answer.includes(mark))) return 'hold'
  return TAGS.go.some(mark => answer.includes(mark)) ? 'go' : 'unmarked'
}

const CLEAR_TAGS = { prep: ['[클리어 준비]', '[Clear prep]'], go: ['[클리어 진행]', '[Clear go]'], hold: ['[클리어 보류]', '[Clear hold]'] } as const

export function kindClearSave(): string {
  return L('저장 끝 → 지우기', 'Saved → clearing')
}

export function isClearSaveKind(kind: unknown): boolean {
  return kind === '저장 끝 → 지우기' || kind === 'Saved → clearing'
}

export function isClearSavePrompt(text: string): boolean {
  return CLEAR_TAGS.prep.some(tag => text.trimStart().startsWith(tag))
}

export function markClearGo(): string {
  return pick(CLEAR_TAGS.go)
}

export function clearSavePrompt(): string {
  const hold = pick(CLEAR_TAGS.hold)
  return [
    L(
      `${pick(CLEAR_TAGS.prep)} 사용자가 "저장하고 지우기" 를 눌렀습니다. 이 답이 끝나면 대화를 지웁니다(/clear). 요약도 남지 않고 이 답도 함께 지워져, 다음 대화는 파일에 적힌 것만 읽습니다.`,
      `${pick(CLEAR_TAGS.prep)} The user pressed "Save & clear". When this answer ends, the conversation is cleared (/clear). No summary is kept and this answer goes too — the next conversation reads only what is in files.`,
    ),
    L('0) 먼저 지우면 잃는 정보가 있는지만 보세요. 보류할 때:', '0) First check only whether clearing would lose information you need. Hold when:'),
    L(
      '   - 다음 단계에 지금 맥락의 세부(오류 원문 · 비교 중인 값 · 고치다 만 파일 상태)가 꼭 필요한데 파일로 남기기 어렵다',
      '   - the next step needs details of the current context (raw errors, values being compared, half-edited file state) that are hard to save to files',
    ),
    L(
      '   - 하던 일이 한창이라 대화 요약이 있어야 이어 가기 쉽다 — 그러면 이지 컴팩트를 권하세요',
      '   - the work is in full swing and needs a summary of this conversation to continue well — then suggest Easy Compact',
    ),
    L(
      `   보류면: 저장하지 말고 이유를 사용자에게 짧게 알리고, 답 맨 끝 줄에 ${hold} 만 쓰세요.`,
      `   If holding: do not save; briefly tell the user why, and write only ${hold} on the last line.`,
    ),
    L('보류가 아니면 아래대로 하세요:', 'Otherwise, do the following:'),
    L(
      '1) 이 세션에서 정해진 것과 그 이유, 진행 상황, 아직 열린 질문, 사용자가 밝힌 선호 · 수정 요청 중 파일(작업 기록 · 메모리 · 레지스트리 등)에 없는 것을 지금 남기세요.',
      '1) Save to files (work notes, memory, registries, etc.) anything from this session that is not in them yet: decisions and their reasons, progress, open questions, and preferences or corrections the user gave.',
    ),
    L(
      '2) 이어서 할 일이 있으면 다음 단계와 주의할 점(함정 · 아직 확인 못 한 것)을 작업 기록에 적으세요 — 답에만 쓰면 지워집니다.',
      '2) If the work continues, write the next steps and cautions (pitfalls, things not checked yet) in the work notes — anything only in this answer is cleared.',
    ),
    L('3) 무엇을 어디에 남겼는지 2~3줄로 답하세요.', '3) Reply in 2–3 lines with what you saved and where.'),
    L(`다 했으면 답 맨 끝 줄에 ${markClearGo()} 만 쓰세요. 새 작업은 시작하지 마세요.`, `When done, write only ${markClearGo()} on the last line. Do not start new work.`),
  ].join('\n')
}

export function clearVerdict(reason: string, answer: string): 'go' | 'hold' | 'stopped' | 'unmarked' {
  if (reason !== 'answer') return 'stopped'
  if (CLEAR_TAGS.hold.some(mark => answer.includes(mark))) return 'hold'
  const last = answer.split(/\r?\n/).map(line => line.replace(/[*_`\s]/g, '')).filter(line => line !== '').at(-1) ?? ''
  return CLEAR_TAGS.go.some(mark => last === mark.replace(/\s/g, '')) ? 'go' : 'unmarked'
}

const AUTO_TAGS = { save: ['[이지 오토 · 요약]', '[Easy Auto · summary]'], cont: ['[이지 오토 · 이어가기]', '[Easy Auto · continue]'] } as const

export function autoTurnOf(text: string): 'save' | 'continue' | null {
  const t = text.trimStart()
  if (AUTO_TAGS.save.some(tag => t.startsWith(tag))) return 'save'
  return AUTO_TAGS.cont.some(tag => t.startsWith(tag)) ? 'continue' : null
}

export function autoTurnName(kind: 'save' | 'continue'): string {
  return pick(kind === 'save' ? AUTO_TAGS.save : AUTO_TAGS.cont)
}

export function autoSavePrompt(path: 'end' | 'mid', at: string): string {
  const head =
    path === 'mid'
      ? L(
          `일하는 도중 컨텍스트가 이지 오토 구간 끝(${at})을 넘어 잠깐 멈췄습니다. 이 답이 끝나면 대화를 컴팩트하고, 컴팩트가 끝나면 하던 일을 이어서 하게 합니다.`,
          `While working, the context passed the end of the Easy Auto range (${at}), so work paused. When this answer ends, the conversation is compacted, then you will be asked to continue.`,
        )
      : L(
          `컨텍스트가 이지 오토 구간(${at})을 넘어, 이 답이 끝나면 대화를 컴팩트합니다(세부 내용은 요약만 남습니다).`,
          `The context passed the Easy Auto range (${at}), so the conversation is compacted when this answer ends (details survive only as a summary).`,
        )
  return [
    `${pick(AUTO_TAGS.save)} ${head}`,
    L('아래대로 하세요:', 'Do the following:'),
    ...tidyStyles().default.body,
    L(`다 했으면 답 맨 끝 줄에 ${markGo()} 만 쓰세요. 새 작업은 시작하지 마세요.`, `When done, write only ${markGo()} on the last line. Do not start new work.`),
  ].join('\n')
}

export function autoContinuePrompt(): string {
  return `${pick(AUTO_TAGS.cont)} ${L('컴팩트를 마쳤습니다. 하던 일을 이어서 해 주세요.', 'Compacting is done. Please continue what you were doing.')}`
}

export function autoCompactKeep(): string {
  return `${keepAfterTidy(pick(AUTO_TAGS.save))}. ${tidyStyles().default.compact}`
}

export function kindAuto(): string {
  return L('이지 오토 컴팩트', 'Easy Auto compact')
}

export function kindAutoSave(): string {
  return L('이지 오토', 'Easy Auto')
}

export function isAutoSaveKind(kind: unknown): boolean {
  return kind === '이지 오토' || kind === 'Easy Auto'
}
