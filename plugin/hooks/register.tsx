import { atom, read, update } from 'claude-code'
import type { AgentRun } from './turns'
import type { EngineInterface, Register } from 'claude-code'
import type {
  AutoState,
  ChangeGroup,
  CompactEvent,
  CompactInputs,
  CostShow,
  CostParts,
  LiveTurn,
  Optimal,
  PaneMode,
  PaneView,
  QuestionCells,
  SaveTurn,
  Settings,
  Source,
  StepDetail,
  TtlConfig,
  TurnsOlder,
  TurnSummary,
  UpdateState,
  Usage,
  UsageTab,
} from '../types'
import {
  addCost,
  average,
  cacheWarnFor,
  compactMixOf,
  compactPayoff,
  costOf,
  endsWithTail,
  coldFor,
  coldNextUsd,
  coldWins,
  estimateFor,
  isWarmMix,
  fmtTokens,
  levelOf,
  SESSION_TEXT,
  sessionColorOf,
  thresholds,
  spendDay,
  monthStartMs,
  projectSlug,
  spendUsd,
  extraUsd,
  engineOfLine,
  engineSince,
  compactOutputOf,
  retroUsd,
  modelKey,
  ratesFor,
  REWRITE_NOTE_USD,
  rewriteOf,
  rewriteTokensOf,
  rewriteWhyFrom,
  rewriteWhyOf,
  advisorOnceUsd,
  tailOf,
  setThresholds,
  setCurrency,
  setKrwRate,
  fxFrom,
  LITTLE_SHRINK,
  parseFx,
  needsFx,
  localDayOf,
  SAVE_GUESS,
  WARM_COMPACT,
  ZERO_COST,
  ttlOf,
  guessTtl,
  cacheRankOf,
  modelName,
  CURRENT_MODELS,
} from './cost'
import type { CompactCalib, CompactMix, RetroCompacts, SpendDays } from './cost'
import { ARRIVE_SETTLE_MS, clearArrival, drawingBar, endFlash, FLASH_STEP_MS, markArrival, noteRank, stepFlash, takeArrival } from './flash'
import { BAND_PARTS, isSlim, parseSlim, slimCustom, spendOf, PARTS, setPart, parsePartKey, parsePartLevel, partName, levelName, slimViewOf, bandModeName, bandPartName, bandShowMode, bandShowOf, bandStateText, chooseScreen, editView, hiddenNote, isViewPart, HIDDEN_NOTE_MS, parseScreen, screenName, setFolded, viewOf, paneAutoUse, paneSyncUse, revealLabel, revealName, setBandShow, chooseTidy, isAutoWord, parseOnOff, DEFAULT_SETTINGS, normalizeSettings, NEW_INSTALL_SCREEN, UPDATE_SCREEN, paneModeName, paneModeOf, parseBandMode, parseBandPart, parseMinutes, parseTokens, setBandPart, setCompactAt, setFollow, setRange, setTidyCustom, thresholdsOf, tidyStyles, tidyBody, usesCustom, setCompactCustom, setContextWindow, setEngineAuto, autoZoneFor, autoCompactAt, engineAutoNow, SEEN_CTX_MAX, engineWindowIsGuess, engineWindows, snapEngineWindow, snapWindowTo, ENGINE_WINDOWS, contextWindowNow, engineLineOf } from './settings'
import {
  baseOfCategories,
  fitsBelow,
  isFreshFirst,
  GROWTH_GUESS,
  growthPerStep,
  keepOptimal,
  MIN_GROWTH_STEPS,
  onceUsd,
  optimalAt,
  OUTPUT_GUESS,
  SUMMARY_GUESS,
} from './optimal'
import { afterGuess, afterInNowTokens, compactJustMeasured, compactSince, compactSummary, costScanFromLines, costScanOf, fitTokens, fixedHintOf, fixedOf, flowFromRecords, judgeMeasure, judgeOwn, judgeRequest, lacksModels, lastBoundaryAfter, lastCtxOf, lastMainTtl, missReasonIn, advisorCallsIn, advisorModelsByIds, parseAdvisorCalls, parseAdvisorModels, MAX_POINTS, mergeMeasured, parseFlowFile, pendingCompact, recordsFromLines, restoredOf, scanTranscript, serializeFlow, sharedFor, syncCompactAfter, extraPerCall, ultraStateOf, withPoint, withQuestion, recordsFromTranscript, stepCtxOf } from './flow'
import type { AdvisorCall, Boundary, CompactResultLike } from './flow'
import type { CostScan, FixedStored, Flow, FlowRecord } from './flow'
import type { Tokens } from './cost'
import { APP_MIN_USD, agentPart, agentSum, attachHead, continuedName, ctxNumText, setPctWindow, effortSplit, PLUGIN_SENT, promptHead, stepLabel, paneTitle, agoText } from './text'
import type { AttachCounts } from './text'
import { kindDirect, kindTidy, compactKindOf, markGo, tidyPrompt, compactKeep, directKeep, tidyVerdict, autoTurnOf, autoSavePrompt, autoContinuePrompt, autoCompactKeep, kindAuto, kindAutoSave, isAutoSaveKind, kindClearSave, isClearSaveKind, isClearSavePrompt, clearSavePrompt, clearVerdict, markClearGo } from './tidy'
import { autoBarTip, autoChipText, autoDraftNote, autoFromStore, autoKey, autoLossOf, autoNoteText, autoStep, autoToggleNote, baseWindowFrom, engineChangeText, freshAuto, isAutoActive, lineLeft, ruleWindowOf, savedAppliedText, savedAutoText, savedGapOf, AUTO_400K_FROM } from './auto'
import type { EngineChange } from './auto'
import type { AutoAction, AutoEvent, AutoFacts, AutoMachine } from './auto'
import { drawAutoNote } from './ui-auto'
import { CH_PX, oldEngineNote, questionScope, setGaugeShape, setMotion, row, gridOf, CARD_INSET, SVG_MAX_PX, withNarrow } from './ui-common'
import type { Ui } from './ui-common'
import { setBandOrder, setCtxUnit, slimButtonText, slimParts } from './ui-band'
import type { SpendShown } from './ui-band'
import { permanentOf, drawAllSpend, setPaneBarMotion } from './ui-usage'
import type { AllSpendLine, Tally } from './ui-usage'
import { drawSettingsView, drawUpdateDrawer } from './ui-settings'
import { cellMark, drawAnswerChip, liveStrip, sampleTurn, sampleUsage, spinnerCost } from './ui-answer'
import { deskRows, drawBar } from './ui-bar'
import type { BarActions, BarData } from './ui-bar'
import { drawPaneGlance, drawPaneHead, drawPaneMain, settingsPreviews } from './ui-pane'
import type { PaneMainActions } from './ui-pane'
import { statusLineText } from './status-line'
import { diagHead, dumpText, nativePath, redactDump, revealArgv } from './diag'
import type { DiagCounts, DiagView } from './diag'
import { isKorean, L, lang, plural, setLang } from './i18n'
import { setSurface } from './glyph'
import { foldsInBand, isVscodeSession, paneIsCondensed, paneYieldsToCard, slimInBand, vscodeBarLook } from './vscode'
import type { Lang } from './i18n'
import { changeRange, changelogItems, changelogVersionsBetween, engineBelow, installedFrom, marketVersionOf, MIN_ENGINE, pluginDataId, syncedFrom, versionGt } from './paths'
import type { AutoPaneActions, AutoPaneInfo, SettingsActions, SettingsTab } from './ui-settings'
import type { AutoZone, EngineAuto } from './settings'
import { advisorCallsOf, advisorModelSum, agentRunFromText, cellScopeOf, fillAdvisorModels, foldOlder, nextEffortOutput, nextQuestionCells, nextSwitches, NO_OLDER, olderFromRebuilt, olderOf, parseTurnsFile, parseTurnsOlder, serializeTurns, TURNS_KEEP, trimDetails, turnsFromRecords, withAdvisorModelsUpTo, withAdvisorStep, withAgentStep, withAppStep, withCellScopes, withRewriteWhy } from './turns'
import { AFTER_KEY, FIXED_KEY, SHARED_KEY, AGENT_LIST_TRIES, AGENT_QUIET_MS, APPLY_TOTAL_MS, APP_FIX_MS, CARDS_OPEN_DEFAULT, CHECK_TOTAL_MS, CTX_RANK, DIAG_CLOSED, GAUGE_NOTE_KEY, GAUGE_NOTE_MS, GAUGE_SHRINK_MS, KEPT_KEY, LEDGER_COMPACTS_MAX, LIMITS_FILE, MIX_KEY, OLD_DEFAULT_RANGE, OUTPUT_KEY, PANE, PANE_AUTO_KEEP, PANE_AUTO_KEY, PANE_EVENT_KEY, PANE_MODE_KEY, PER_Q_MIN, PER_Q_WINDOW, READ_LIMIT, SAVE_KEEP, SEEN_VERSION_KEY, SETTINGS_OPEN_DEFAULT, SPEND_RETRY_MS, SUMMARY_KEY, UPDATE_GRACE_MS, UPDATE_IDLE, URGENCY_RANK, agentInfo, freshestLimits, listedAgents, paneLog, parseSharedLimits, sessRankOf, spendColors } from './state'
import type { PaneEvent, Urgency } from './state'



let claudeHomeCache: string | null = null

async function claudeHome($: EngineInterface): Promise<string> {
  if (claudeHomeCache) return claudeHomeCache
  const root = $.plugin.root.replace(/\\/g, '/')
  const installed = installedFrom(root)
  if (installed) return (claudeHomeCache = installed.configDir)
  const env = async (get: () => Promise<string | undefined>) => {
    try {
      return (await get())?.replace(/\\/g, '/').replace(/\/+$/, '') || null
    } catch {
      return null
    }
  }
  const configDir = await env(() => $.env.get('CLAUDE_CONFIG_DIR'))
  if (configDir) return (claudeHomeCache = configDir)
  const at = root.lastIndexOf('/.claude/')
  if (at >= 0) return (claudeHomeCache = root.slice(0, at + '/.claude'.length))
  const home = (await env(() => $.env.get('HOME'))) ?? (await env(() => $.env.get('USERPROFILE')))
  if (home) return (claudeHomeCache = `${home}/.claude`)
  throw new Error(L('Claude 설정 폴더를 못 찾음(CLAUDE_CONFIG_DIR · HOME 없음)', 'Could not find the Claude config folder (no CLAUDE_CONFIG_DIR · HOME)'))
}

async function dataDir($: EngineInterface): Promise<string> {
  const installed = installedFrom($.plugin.root) ?? syncedFrom($.plugin.root)
  if (installed) return `${installed.configDir}/plugins/data/${pluginDataId('easy-compact', installed.marketplace)}`
  return `${await claudeHome($)}/plugins/data/easy-compact`
}


async function installNow($: EngineInterface): Promise<{ configDir: string; marketplace: string } | null> {
  const real = installedFrom($.plugin.root) ?? syncedFrom($.plugin.root)
  if (real) return real
  try {
    const fake = await $.env.get('EASY_COMPACT_FAKE_INSTALL')
    if (fake) {
      const j = JSON.parse(fake) as { configDir?: unknown; marketplace?: unknown }
      if (typeof j.configDir === 'string' && typeof j.marketplace === 'string') return { configDir: j.configDir, marketplace: j.marketplace }
    }
  } catch {
  }
  return null
}

async function readJsonFile($: EngineInterface, path: string): Promise<unknown> {
  try {
    return JSON.parse(await $.fs.read(path)) as unknown
  } catch {
    return null
  }
}

async function ownVersion($: EngineInterface): Promise<string | null> {
  const v = ((await readJsonFile($, `${$.plugin.root}/.claude-plugin/plugin.json`)) as { version?: unknown } | null)?.version
  return typeof v === 'string' ? v : null
}

async function marketDir($: EngineInterface, inst: { configDir: string; marketplace: string }): Promise<string> {
  const known = (await readJsonFile($, `${inst.configDir}/plugins/known_marketplaces.json`)) as Record<string, { installLocation?: unknown }> | null
  const loc = known?.[inst.marketplace]?.installLocation
  return typeof loc === 'string' && loc.trim() !== '' ? loc.replace(/\\/g, '/').replace(/\/$/, '') : `${inst.configDir}/plugins/marketplaces/${inst.marketplace}`
}

async function readMarket($: EngineInterface, inst: { configDir: string; marketplace: string }): Promise<{ market: string | null; marketAt: string | null }> {
  const market = marketVersionOf(await readJsonFile($, `${await marketDir($, inst)}/.claude-plugin/marketplace.json`))
  const known = (await readJsonFile($, `${inst.configDir}/plugins/known_marketplaces.json`)) as Record<string, { lastUpdated?: unknown }> | null
  const at = known?.[inst.marketplace]?.lastUpdated
  return { market, marketAt: typeof at === 'string' ? at : null }
}

async function readChanges(
  $: EngineInterface,
  inst: { configDir: string; marketplace: string } | null,
  from: string | null,
  to: string | null,
): Promise<{ versions: string[]; changes: Record<string, ChangeGroup[]> }> {
  const root = $.plugin.root.replace(/\\/g, '/')
  const dirs = !inst ? [root, `${root}/docs/public`] : inst.marketplace === 'synced' ? [root] : [await marketDir($, inst)]
  const names = lang() === 'ko' ? ['CHANGELOG.ko.md', 'CHANGELOG.md'] : ['CHANGELOG.md']
  for (const path of dirs.flatMap(dir => names.map(name => `${dir}/${name}`))) {
    let md: string
    try {
      md = await $.fs.read(path)
    } catch {
      continue
    }
    const changes: Record<string, ChangeGroup[]> = {}
    const versions: string[] = []
    for (const v of changelogVersionsBetween(md, from, to)) {
      const groups = changelogItems(md, v)
      if (groups && groups.length > 0) {
        changes[v] = groups
        versions.push(v)
      }
    }
    return { versions, changes }
  }
  return { versions: [], changes: {} }
}

async function refreshUpdateInfo($: EngineInterface): Promise<void> {
  await dropStaleUpdateJob($)
  const isJobLive = updateJob !== null
  const inst = await installNow($)
  const own = await ownVersion($)
  if (!inst) {
    const got = await readChanges($, null, null, own)
    let devOff = false
    let devBuild = false
    await update($, updateInfo, prev => ({ ...prev, own, updatedTo: null, ...got, phase: 'dev', devOff, devBuild }))
    $.ui.invalidate('ui.render')
    return
  }
  const seen = await $.store.get(SEEN_VERSION_KEY).catch(() => undefined)
  const updatedTo = own && seen !== own ? own : null
  if (inst.marketplace === 'synced') {
    const r = changeRange(own, null, seen, updatedTo)
    const got = await readChanges($, inst, r.from, r.to)
    await update($, updateInfo, prev => ({ ...prev, own, updatedTo, ...got, phase: 'synced' }))
    $.ui.invalidate('ui.render')
    return
  }
  const m = await readMarket($, inst)
  const r = changeRange(own, m.market, seen, updatedTo)
  const got = await readChanges($, inst, r.from, r.to)
  const isAhead = versionGt(m.market, own)
  await update($, updateInfo, prev => {
    const was = !isJobLive && (prev.phase === 'checking' || prev.phase === 'updating') ? 'idle' : prev.phase
    return {
      ...prev,
      own,
      ...m,
      updatedTo,
      ...got,
      phase: (was === 'done' || was === 'newer') && !isAhead ? 'latest' : (was === 'idle' || was === 'latest') && isAhead ? 'newer' : was,
    }
  })
  $.ui.invalidate('ui.render')
}

async function toggleUpdateDrawer($: EngineInterface): Promise<void> {
  if (await read($, updDrawer)) return closeUpdateDrawer($)
  await update($, updDrawer, () => true)
  $.ui.invalidate('ui.render')
  void refreshUpdateInfo($).catch(() => {})
}

async function closeUpdateDrawer($: EngineInterface): Promise<void> {
  if (!(await read($, updDrawer))) return
  await update($, updDrawer, () => false)
  const upd = await read($, updateInfo)
  if (upd.updatedTo) {
    await $.store.set(SEEN_VERSION_KEY, upd.updatedTo).catch(() => {})
    void refreshUpdateInfo($).catch(() => {})
  }
  await update($, updateInfo, prev => ({ ...prev, open: {} }))
  if ((await read($, diagCard)).where === 'drawer') {
    await update($, diagCard, prev => ({ ...prev, open: false, copiedLines: null, savedPath: null }))
    diagSnap = null
  }
  $.ui.invalidate('ui.render')
}

async function toggleUpdateOpen($: EngineInterface, key: 'changes' | 'error' | 'note'): Promise<void> {
  await update($, updateInfo, prev => ({ ...prev, open: { ...prev.open, [key]: !prev.open?.[key] } }))
  $.ui.invalidate('ui.render')
}

async function appDataDirs($: EngineInterface): Promise<string[]> {
  const norm = (v: string | undefined) => v?.replace(/\\/g, '/') || null
  const local = norm(await $.env.get('LOCALAPPDATA').catch(() => undefined))
  const roaming = norm(await $.env.get('APPDATA').catch(() => undefined))
  const home = norm(await $.env.get('HOME').catch(() => undefined)) ?? norm(await $.env.get('USERPROFILE').catch(() => undefined))
  const bases = [local, roaming, home && `${home}/Library/Application Support`, home && `${home}/.config`].filter((b): b is string => !!b)
  const out: string[] = []
  for (const base of bases) {
    for (const name of ['Claude-Data', 'Claude-3p', 'Claude']) {
      const dir = `${base}/${name}`
      try {
        for (const f of await $.fs.list(dir)) if (f.kind === 'dir' && /^claude_/i.test(f.name)) out.push(`${dir}/${f.name}`)
      } catch {
      }
      out.push(dir)
    }
  }
  return out
}

async function claudeCandidates($: EngineInterface): Promise<string[]> {
  const found: { version: string; path: string }[] = []
  for (const dir of await appDataDirs($)) {
    try {
      const vers = (await $.fs.list(`${dir}/claude-code`)).filter(f => f.kind === 'dir' && /^\d+\.\d+\.\d+$/.test(f.name)).map(f => f.name)
      for (const v of vers) {
        for (const build of await $.fs.list(`${dir}/claude-code/${v}`)) {
          if (build.kind !== 'dir') continue
          for (const exe of ['claude.exe', 'claude']) {
            const path = `${dir}/claude-code/${v}/${build.name}/${exe}`
            try {
              if ((await $.fs.stat(path)).kind === 'file') found.push({ version: v, path })
            } catch {
            }
          }
        }
      }
    } catch {
    }
  }
  found.sort((a, b) => (versionGt(a.version, b.version) ? -1 : versionGt(b.version, a.version) ? 1 : 0))
  return ['claude', ...found.map(f => f.path)]
}

async function runClaude(
  $: EngineInterface,
  cmd: 'marketplace-update' | 'plugin-update',
  totalMs: number,
): Promise<{ exitCode: number; last: string; isTimeout?: boolean } | null> {
  const start = await $.clock.now()
  for (const bin of await claudeCandidates($)) {
    const t0 = await $.clock.now()
    const timeoutMs = totalMs - (t0 - start)
    if (timeoutMs < 1000) return { exitCode: -1, last: '', isTimeout: true }
    try {
      const r =
        cmd === 'marketplace-update'
          ? await $.process.run([bin, 'plugin', 'marketplace', 'update', 'easy-compact'], { timeoutMs })
          : await $.process.run([bin, 'plugin', 'update', 'easy-compact@easy-compact'], { timeoutMs })
      const lines = `${r.stdout}\n${r.stderr}`.split(/\r?\n/).map(x => x.trim()).filter(Boolean)
      return { exitCode: r.exitCode, last: lines[lines.length - 1] ?? '' }
    } catch {
      if ((await $.clock.now()) - t0 >= timeoutMs - 1000) return { exitCode: -1, last: '', isTimeout: true }
    }
  }
  return null
}

let updateJob: { kind: 'check' | 'apply'; at: number } | null = null


async function dropStaleUpdateJob($: EngineInterface): Promise<void> {
  if (updateJob === null || updateJob.at === 0) return
  const limit = (updateJob.kind === 'check' ? CHECK_TOTAL_MS : APPLY_TOTAL_MS) + UPDATE_GRACE_MS
  if ((await $.clock.now()) - updateJob.at > limit) updateJob = null
}

async function checkUpdate($: EngineInterface): Promise<void> {
  if (updateJob !== null) return
  const job = { kind: 'check' as const, at: 0 }
  updateJob = job
  try {
    job.at = await $.clock.now()
    const inst = await installNow($)
    if (!inst || inst.marketplace === 'synced') return
    const cur = await read($, updateInfo)
    await update($, updateInfo, prev => ({ ...prev, phase: 'checking', error: undefined, failedOn: undefined, isTimeout: undefined }))
    $.ui.invalidate('ui.render')
    const r = await runClaude($, 'marketplace-update', CHECK_TOTAL_MS)
    if (updateJob !== job) return
    const own = await ownVersion($)
    const m = await readMarket($, inst)
    const range = changeRange(own, m.market, await $.store.get(SEEN_VERSION_KEY).catch(() => undefined), cur.updatedTo)
    const got = await readChanges($, inst, range.from, range.to)
    const isFailed = !r || r.exitCode !== 0
    await update($, updateInfo, prev => ({
      ...prev,
      own,
      ...m,
      ...got,
      phase: isFailed ? 'failed' : versionGt(m.market, own) ? 'newer' : 'latest',
      error: isFailed && r ? (r.isTimeout ? L(`${CHECK_TOTAL_MS / 1000}초 안에 끝나지 않음`, `did not finish in ${CHECK_TOTAL_MS / 1000}s`) : r.last || `exit ${r.exitCode}`) : undefined,
      failedOn: isFailed ? 'check' : undefined,
      isTimeout: isFailed && r?.isTimeout === true ? true : undefined,
    }))
    $.ui.invalidate('ui.render')
  } finally {
    if (updateJob === job) updateJob = null
  }
}

async function applyUpdate($: EngineInterface): Promise<void> {
  if (updateJob !== null) return
  const job = { kind: 'apply' as const, at: 0 }
  updateJob = job
  try {
    job.at = await $.clock.now()
    const inst = await installNow($)
    if (!inst || inst.marketplace === 'synced') return
    await update($, updateInfo, prev => ({ ...prev, phase: 'updating', error: undefined, failedOn: undefined, isTimeout: undefined }))
    $.ui.invalidate('ui.render')
    const r = await runClaude($, 'plugin-update', APPLY_TOTAL_MS)
    if (updateJob !== job) return
    const isFailed = !r || r.exitCode !== 0
    await update($, updateInfo, prev => ({
      ...prev,
      phase: isFailed ? 'failed' : 'done',
      error: isFailed && r ? (r.isTimeout ? L(`${APPLY_TOTAL_MS / 1000}초 안에 끝나지 않음`, `did not finish in ${APPLY_TOTAL_MS / 1000}s`) : r.last || `exit ${r.exitCode}`) : undefined,
      failedOn: isFailed ? 'apply' : undefined,
      isTimeout: isFailed && r?.isTimeout === true ? true : undefined,
    }))
    $.ui.invalidate('ui.render')
  } finally {
    if (updateJob === job) updateJob = null
  }
}

let spendRunning = false
let spendFailAt = 0
let spendFailWhy = ''

async function wantsSpend($: EngineInterface, s: Settings): Promise<boolean> {
  const sp = spendOf(s)
  if (sp.today || sp.month) return true
  return (await read($, paneView)) !== null && (await paneModeNow($)) === 'detail'
}

async function refreshSpend($: EngineInterface, minGapMs = 30_000, isWanted = false, force = false): Promise<void> {
  const s = await currentSettings($)
  if (!isWanted && !(await wantsSpend($, s))) return
  if (spendRunning) return
  const nowMs = await $.clock.now()
  if (!force && spendFailAt > 0 && nowMs - spendFailAt < SPEND_RETRY_MS) return
  const prev = await read($, spend)
  if (prev && nowMs - prev.atMs < minGapMs && spendDay(prev.atMs) === spendDay(nowMs)) return
  spendRunning = true
  try {
    const ran = await $.process.run(
      ['node', `${$.plugin.root}/tools/scan-spend.mjs`, `${await claudeHome($)}/projects`, `${await dataDir($)}/spend-cache.json`, String(monthStartMs(nowMs)), await dataDir($)],
      { timeoutMs: 180_000 },
    )
    if (ran.exitCode !== 0) throw new Error(`exit ${ran.exitCode}`)
    const out = JSON.parse(String(ran.stdout ?? '')) as { days?: SpendDays; extra?: Record<string, number>; retro?: RetroCompacts; calib?: CompactCalib }
    if (!out.days) throw new Error('no days in output')
    const today = spendDay(nowMs)
    const first = `${today.slice(0, 8)}01`
    const mix = (await storedMixOrNull($)) ?? WARM_COMPACT
    const outTokens = compactOutputOf(out.calib, mix, (await storedCount($, OUTPUT_KEY)) ?? OUTPUT_GUESS)
    const retroMonth = retroUsd(out.retro, first, today, mix, outTokens)
    const since = engineSince(out.days)
    await update($, spend, () => ({
      atMs: nowMs,
      today: spendUsd(out.days!, today, today) + extraUsd(out.extra, today, today),
      month: spendUsd(out.days!, first, today) + extraUsd(out.extra, first, today),
      retroMonth: retroMonth.usd,
      ...(Object.keys(since).length > 0 ? { engineSince: since } : {}),
    }))
    await update($, spendFailed, () => false)
    spendFailAt = 0
    spendFailWhy = ''
    $.ui.invalidate('ui.render')
  } catch (err) {
    const why = String((err as Error)?.message ?? err)
    if (why !== spendFailWhy) log($, `spend scan failed: ${why}`)
    spendFailWhy = why
    spendFailAt = nowMs
    await update($, spendFailed, () => true)
    $.ui.invalidate('ui.render')
  } finally {
    spendRunning = false
  }
}

async function detectLang($: EngineInterface): Promise<Lang> {
  const readJson = async (path: string): Promise<Record<string, unknown> | null> => {
    try {
      return JSON.parse(await $.fs.read(path)) as Record<string, unknown>
    } catch {
      return null
    }
  }
  const settingsFiles: string[] = []
  try {
    const cwd = (await $.session.cwd()).replace(/\\/g, '/')
    settingsFiles.push(`${cwd}/.claude/settings.local.json`, `${cwd}/.claude/settings.json`)
  } catch {
  }
  try {
    settingsFiles.push(`${await claudeHome($)}/settings.json`)
  } catch {
  }
  for (const path of settingsFiles) {
    const v = (await readJson(path))?.language
    if (typeof v === 'string' && v.trim()) return isKorean(v) ? 'ko' : 'en'
  }
  for (const dir of await appDataDirs($)) {
    const v = (await readJson(`${dir}/config.json`))?.locale
    if (typeof v === 'string' && v.trim()) return isKorean(v) ? 'ko' : 'en'
  }
  const safeEnv = async (get: () => Promise<string | undefined>) => {
    try {
      return await get()
    } catch {
      return undefined
    }
  }
  const osVars = [await safeEnv(() => $.env.get('LC_ALL')), await safeEnv(() => $.env.get('LC_MESSAGES')), await safeEnv(() => $.env.get('LANG'))]
  const osVar = osVars.find(v => v && !/^(c|posix)([._]|$)/i.test(v))
  if (osVar) return isKorean(osVar) ? 'ko' : 'en'
  try {
    return isKorean(Intl.DateTimeFormat().resolvedOptions().locale) ? 'ko' : 'en'
  } catch {
    return 'en'
  }
}

let autoLang: Lang | null = null

let langCheckedAt = Number.NEGATIVE_INFINITY

async function ensureLang($: EngineInterface): Promise<void> {
  let forced: string | undefined
  try {
    forced = await $.env.get('EASY_COMPACT_LANG')
  } catch {
    forced = undefined
  }
  let pick: Lang | null = forced === 'ko' || forced === 'en' ? forced : null
  if (pick === null) {
    const chosen = (await currentSettings($)).lang
    if (chosen === 'ko' || chosen === 'en') pick = chosen
  }
  if (pick === null) {
    const now = await $.clock.now()
    if (autoLang === null || now - langCheckedAt >= 30_000) {
      langCheckedAt = now
      autoLang = await detectLang($)
    }
    pick = autoLang
  }
  if (pick === lang()) return
  setLang(pick)
  $.ui.invalidate('ui.render')
  void refreshUpdateInfo($).catch(() => {})
}

async function saveLang($: EngineInterface, choice: Settings['lang']): Promise<void> {
  await saveSettings($, { ...(await currentSettings($)), lang: choice })
  langCheckedAt = Number.NEGATIVE_INFINITY
  await ensureLang($)
  $.ui.invalidate('ui.render')
}

let retitledTo: string | null = null


const SETTINGS_KEY = 'settings'

const SAVE_KEY = 'saveTurns'

const isConfirmingCompact = atom({ plugin: 'easy-compact', key: 'isConfirmingCompact' } as const, false)
const isAskingClear = atom({ plugin: 'easy-compact', key: 'isAskingClear' } as const, false)

const paneView = atom({ plugin: 'easy-compact', key: 'paneView' } as const, null)

const localPane = atom({ plugin: 'easy-compact', key: 'localPane' } as const, null)

const live = atom({ plugin: 'easy-compact', key: 'live' } as const, null)
const flashTick = atom({ plugin: 'easy-compact', key: 'flashTick' } as const, 0)

const turnSummaries = atom({ plugin: 'easy-compact', key: 'turnSummaries' } as const, [])

const cellScopes = atom({ plugin: 'easy-compact', key: 'cellScopes' } as const, {})

const turnsOlder = atom({ plugin: 'easy-compact', key: 'turnsOlder' } as const, null)

const compactPhase = atom({ plugin: 'easy-compact', key: 'compactPhase' } as const, 'idle')

const compactKind = atom({ plugin: 'easy-compact', key: 'compactKind' } as const, '')

const expandedTurn = atom({ plugin: 'easy-compact', key: 'expandedTurn' } as const, null)

const answerOpen = atom({ plugin: 'easy-compact', key: 'answerOpen' } as const, [])
const stepsFull = atom({ plugin: 'easy-compact', key: 'stepsFull' } as const, [])

const previewOpen = atom({ plugin: 'easy-compact', key: 'previewOpen' } as const, false)

const historyAll = atom({ plugin: 'easy-compact', key: 'historyAll' } as const, false)

const effectsAll = atom({ plugin: 'easy-compact', key: 'effectsAll' } as const, false)

const flowAll = atom({ plugin: 'easy-compact', key: 'flowAll' } as const, false)

const settings = atom({ plugin: 'easy-compact', key: 'settings' } as const, null)

const usageTab = atom({ plugin: 'easy-compact', key: 'usageTab' } as const, 'main')

const tidyRawOpen = atom({ plugin: 'easy-compact', key: 'tidyRawOpen' } as const, false)

const settingsOpen = atom({ plugin: 'easy-compact', key: 'settingsOpen' } as const, SETTINGS_OPEN_DEFAULT)
const settingsTab = atom({ plugin: 'easy-compact', key: 'settingsTab' } as const, 'bar' as SettingsTab)

const diagCard = atom({ plugin: 'easy-compact', key: 'diagCard' } as const, DIAG_CLOSED)

let diagSnap: { text: string; head: string; lines: number; turns: number; counts: DiagCounts; samples: string[] } | null = null

const cardsOpen = atom({ plugin: 'easy-compact', key: 'cardsOpen' } as const, CARDS_OPEN_DEFAULT)

const narrowOpen = atom({ plugin: 'easy-compact', key: 'narrowOpen' } as const, {} as Record<string, boolean>)

const spend = atom({ plugin: 'easy-compact', key: 'spend' } as const, null)

const spendFailed = atom({ plugin: 'easy-compact', key: 'spendFailed' } as const, false)

const updateInfo = atom({ plugin: 'easy-compact', key: 'update' } as const, UPDATE_IDLE)

const updDrawer = atom({ plugin: 'easy-compact', key: 'updDrawer' } as const, false)

const tidyDraft = atom({ plugin: 'easy-compact', key: 'tidyDraft' } as const, null)

const compactDraft = atom({ plugin: 'easy-compact', key: 'compactDraft' } as const, null)

const flowPoints = atom({ plugin: 'easy-compact', key: 'flowPoints' } as const, [])

const compactions = atom({ plugin: 'easy-compact', key: 'compactions' } as const, [])

const flowQuestions = atom({ plugin: 'easy-compact', key: 'flowQuestions' } as const, [])

const flowShared = atom({ plugin: 'easy-compact', key: 'flowShared' } as const, {})

const flowInherited = atom({ plugin: 'easy-compact', key: 'flowInherited' } as const, null)

const flowLoaded = atom({ plugin: 'easy-compact', key: 'flowLoaded' } as const, false)

const flowNote = atom({ plugin: 'easy-compact', key: 'flowNote' } as const, null)

const usage = atom({ plugin: 'easy-compact', key: 'usage' } as const, null)

const optimal = atom({ plugin: 'easy-compact', key: 'optimal' } as const, null)

const ttlMeasured = atom({ plugin: 'easy-compact', key: 'ttlMeasured' } as const, null)

const ttlConfig = atom({ plugin: 'easy-compact', key: 'ttlConfig' } as const, null)

const paneModeLocal = atom({ plugin: 'easy-compact', key: 'paneModeLocal' } as const, null)

const autoDismissed = atom({ plugin: 'easy-compact', key: 'autoDismissed' } as const, null)

const summaryCard = atom({ plugin: 'easy-compact', key: 'summaryCard' } as const, false)

const auto = atom({ plugin: 'easy-compact', key: 'auto' } as const, null)

function log($: EngineInterface, text: string): void {
  try {
    $.ui.log(`easy-compact: ${text}`, { to: 'debug' })
  } catch {
  }
}

const CLEAN_KEY = 'dataCleanAt'

async function cleanupOwnData($: EngineInterface): Promise<void> {
  try {
    const now = await $.clock.now()
    const last = await $.store.get(CLEAN_KEY)
    if (typeof last === 'number' && now - last < 86_400_000) return
    await $.store.set(CLEAN_KEY, now)
    const kept = await $.settings.read({ key: 'cleanupPeriodDays' }).catch(() => undefined)
    const days = Math.max(32, typeof kept === 'number' && kept >= 1 ? Math.floor(kept) : 30)
    const ran = await $.process.run(['node', `${$.plugin.root}/tools/clean-data.mjs`, await dataDir($), String(days), await $.session.id()], { timeoutMs: 20_000 })
    const gone = ran.exitCode === 0 ? (JSON.parse(ran.stdout) as Record<string, number>) : null
    const total = gone ? Object.values(gone).reduce((s, n) => s + n, 0) : 0
    if (ran.exitCode !== 0) log($, `data cleanup exit ${ran.exitCode}`)
    else if (total > 0) log($, `data cleanup (${days} days): ${ran.stdout.trim()}`)
  } catch (err) {
    log($, `data cleanup failed — ${String(err)}`)
  }
}

const compactChecks: { at: string; what: string }[] = []

async function noteCompact($: EngineInterface, what: string): Promise<void> {
  const atMs = await $.clock.now().catch(() => 0)
  compactChecks.push({ at: atMs > 0 ? new Date(atMs).toISOString() : '', what })
  if (compactChecks.length > 20) compactChecks.splice(0, compactChecks.length - 20)
  log($, what)
}

const TRANSCRIPT_SCAN_MS = 60_000

let transcriptAt: { id: string; path: string; scanMs: number } | null = null

async function transcriptPath($: EngineInterface): Promise<string> {
  const id = await $.session.id()
  if (transcriptAt?.id === id && transcriptAt.path !== '') return transcriptAt.path
  const projects = `${await claudeHome($)}/projects`
  const byCwd = `${projects}/${projectSlug(await $.session.cwd())}/${id}.jsonl`
  const found = (await isPathThere($, byCwd)) ? byCwd : await findTranscript($, projects, id)
  if (found) transcriptAt = { id, path: found, scanMs: 0 }
  return found ?? byCwd
}

async function isPathThere($: EngineInterface, path: string): Promise<boolean> {
  try {
    await $.fs.stat(path)
    return true
  } catch {
    return false
  }
}

async function findTranscript($: EngineInterface, projects: string, id: string): Promise<string | null> {
  try {
    const byRoot = `${projects}/${projectSlug(await $.session.root())}/${id}.jsonl`
    if (await isPathThere($, byRoot)) return byRoot
  } catch {
  }
  const nowMs = await $.clock.now()
  if (transcriptAt?.id === id && nowMs - transcriptAt.scanMs < TRANSCRIPT_SCAN_MS) return null
  transcriptAt = { id, path: '', scanMs: nowMs }
  try {
    for (const dir of await $.fs.list(projects)) {
      if (dir.kind !== 'dir') continue
      const path = `${projects}/${dir.name}/${id}.jsonl`
      if (await isPathThere($, path)) return path
    }
  } catch {
  }
  return null
}

async function lastActivity($: EngineInterface): Promise<number | null> {
  const points = await read($, flowPoints)
  const done = await read($, compactions)
  const at = Math.max(points[points.length - 1]?.atMs ?? 0, done[done.length - 1]?.atMs ?? 0)
  if (at > 0) return at
  try {
    return (await $.fs.stat(await transcriptPath($))).mtimeMs
  } catch {
    return null
  }
}

async function shareLimits($: EngineInterface, own: Usage['rateLimits'], ownAt: number | null): Promise<Usage['rateLimits']> {
  const file = `${await dataDir($)}/${LIMITS_FILE}`
  const pick = freshestLimits(own, ownAt, parseSharedLimits(await readJsonFile($, file)), await $.clock.now())
  if (pick.isOwn && ownAt !== null) await $.fs.write(file, `${JSON.stringify({ at: ownAt, rateLimits: own })}\n`).catch(() => {})
  return pick.rateLimits
}

let ttlNodeFailAt = 0

async function measureTtl($: EngineInterface): Promise<number | null> {
  try {
    const path = await transcriptPath($)
    const size = (await $.fs.stat(path)).size
    if (size <= READ_LIMIT) return lastMainTtl(await $.fs.read(path))
    const nowMs = await $.clock.now()
    if (ttlNodeFailAt > 0 && nowMs - ttlNodeFailAt < SPEND_RETRY_MS) return null
    const ran = await $.process.run(['node', `${$.plugin.root}/tools/last-ttl.mjs`, path], { timeoutMs: 20_000 }).catch(() => null)
    if (!ran || ran.exitCode !== 0) {
      ttlNodeFailAt = nowMs
      return null
    }
    ttlNodeFailAt = 0
    const v = Number(ran.stdout.trim())
    return v === 5 || v === 60 ? v : null
  } catch {
    return null
  }
}

async function refreshTtl($: EngineInterface): Promise<void> {
  const v = await measureTtl($)
  if (v !== null) await update($, ttlMeasured, () => v)
}

async function readTtlConfig($: EngineInterface): Promise<TtlConfig> {
  const env = async (get: () => Promise<string | undefined>) => {
    try {
      return (await get())?.trim() ?? ''
    } catch {
      return ''
    }
  }
  const isTtl = (v: unknown): v is '5m' | '1h' => v === '5m' || v === '1h'
  const isOn = (v: string) => v !== '' && v !== '0' && v.toLowerCase() !== 'false'
  let merged: unknown = undefined
  try {
    merged = (await $.settings.read()).promptCacheTtl
  } catch {
  }
  const force5m = await env(() => $.env.get('FORCE_PROMPT_CACHING_5M'))
  if (isOn(force5m)) return { source: 'force5m', value: '5m' }
  const envTtl = await env(() => $.env.get('CLAUDE_CODE_PROMPT_CACHE_TTL'))
  if (isTtl(envTtl)) return { source: 'env', value: envTtl }
  if (isTtl(merged)) return { source: 'setting', value: merged }
  const enable1h = await env(() => $.env.get('ENABLE_PROMPT_CACHING_1H'))
  if (isOn(enable1h)) return { source: 'enable1h', value: '1h' }
  return { source: 'auto', value: null }
}


async function readFlow($: EngineInterface): Promise<Flow> {
  const inherited = await read($, flowInherited)
  return {
    points: await read($, flowPoints),
    compactions: await read($, compactions),
    questions: await read($, flowQuestions),
    shared: await read($, flowShared),
    ...(inherited !== null ? { inherited } : {}),
  }
}

async function turnsFile($: EngineInterface): Promise<string> {
  return `${await dataDir($)}/turns/${await $.session.id()}.json`
}

function saveTurns($: EngineInterface): void {
  void (async () => $.fs.write(await turnsFile($), serializeTurns(await read($, turnSummaries), await read($, turnsOlder))))().catch(() => {})
}



async function updateTurns($: EngineInterface, fn: (list: TurnSummary[]) => TurnSummary[]): Promise<void> {
  let dropped: TurnSummary[] = []
  await update($, turnSummaries, list => {
    const next = fn(list)
    const cut = Math.max(0, next.length - TURNS_KEEP)
    dropped = next.slice(0, cut)
    return next.slice(cut)
  })
  if (dropped.length > 0) await update($, turnsOlder, o => foldOlder(o ?? NO_OLDER, dropped))
  saveTurns($)
}

let isOlderUnknown = false

let isTurnsFresh = false

async function loadTurns($: EngineInterface): Promise<void> {
  let saved: TurnSummary[] | null = null
  let fileOlder: TurnsOlder | null = null
  try {
    const text = await $.fs.read(await turnsFile($))
    saved = parseTurnsFile(text)
    fileOlder = saved ? parseTurnsOlder(text) : null
  } catch {
    saved = null
  }
  const inMemory = await read($, turnSummaries)
  if (inMemory.length > 0) {
    if ((await read($, turnsOlder)) === null) await update($, turnsOlder, () => olderOf(fileOlder, inMemory))
    isOlderUnknown = (await read($, turnsOlder)) === null
    saveTurns($)
    await shareAdvisor($).catch(() => {})
    return
  }
  let list: TurnSummary[]
  let older: TurnsOlder | null
  if (saved) {
    list = saved
    older = olderOf(fileOlder, saved)
  } else {
    const all = await rebuildTurns($).catch(() => null)
    if (!all) return
    isTurnsFresh = true
    list = all.slice(-TURNS_KEEP)
    older = all.length > TURNS_KEEP ? null : NO_OLDER
  }
  if ((await read($, turnSummaries)).length > 0) return
  await update($, turnSummaries, () => list)
  await update($, turnsOlder, () => older)
  isOlderUnknown = older === null
  if (!saved || (fileOlder === null && older !== null)) saveTurns($)
  await syncCompactSteps($)
  await shareAdvisor($).catch(() => {})
  $.ui.invalidate('ui.render')
}

async function fillOlder($: EngineInterface): Promise<void> {
  if (!isOlderUnknown) return
  isOlderUnknown = false
  const all = await rebuildTurns($).catch(() => null)
  const engine = await ledgerUsd($)
  const kept = await read($, turnSummaries)
  if (engine === null) return
  const est = all ? olderFromRebuilt(all, kept) : null
  const cum = (costBase ?? 0) + engine
  const keptUsd = kept.reduce((sum, t) => sum + t.cost.usd, 0)
  const isFit = est !== null && keptUsd + est.usd <= cum + Math.max(0.5, cum * 0.03)
  await update($, turnsOlder, o => (isFit ? est : (o ?? NO_OLDER)))
  saveTurns($)
  $.ui.invalidate('ui.render')
}

async function rebuildTurns($: EngineInterface): Promise<TurnSummary[]> {
  const path = await transcriptPath($)
  const own = await $.session.id()
  let size: number
  try {
    size = (await $.fs.stat(path)).size
  } catch {
    return []
  }
  let records: FlowRecord[]
  if (size <= READ_LIMIT) records = recordsFromTranscript(await $.fs.read(path), own)
  else {
    const ran = await $.process.run(['node', `${$.plugin.root}/tools/scan-transcript.mjs`, path, own], { timeoutMs: 60_000 })
    if (ran.exitCode !== 0) throw new Error(`scan-transcript exit ${ran.exitCode}`)
    records = recordsFromLines(ran.stdout)
  }
  const runs: AgentRun[] = []
  const dir = `${path.replace(/\.jsonl$/, '')}/subagents`
  let entries: { name: string; kind: string; size: number }[] = []
  try {
    entries = await $.fs.list(dir)
  } catch {
    entries = []
  }
  for (const e of entries) {
    if (e.kind !== 'file' || !e.name.endsWith('.jsonl') || e.size > READ_LIMIT) continue
    try {
      const run = agentRunFromText(e.name.replace(/\.jsonl$/, ''), await $.fs.read(`${dir}/${e.name}`), own)
      if (run) runs.push(run)
    } catch {
    }
  }
  return turnsFromRecords(records, runs)
}

let costBase: number | null = null

let costSavedEngine = -1

let isCostChecked = false

async function costFile($: EngineInterface): Promise<string> {
  return `${await dataDir($)}/cost/${await $.session.id()}.json`
}

function saveCost($: EngineInterface, engine: number): void {
  if (costBase === null || engine === costSavedEngine) return
  costSavedEngine = engine
  const body = JSON.stringify({ v: isCostChecked ? 2 : 1, base: costBase, engine })
  void (async () => $.fs.write(await costFile($), body))().catch(() => {
    costSavedEngine = -1
  })
}

async function costScan($: EngineInterface): Promise<CostScan | null> {
  try {
    const path = await transcriptPath($)
    const own = await $.session.id()
    if ((await $.fs.stat(path)).size <= READ_LIMIT) return costScanOf(await $.fs.read(path), own)
    const ran = await $.process.run(['node', `${$.plugin.root}/tools/scan-transcript.mjs`, path, own, '--costs'], { timeoutMs: 60_000 })
    return ran.exitCode === 0 ? costScanFromLines(ran.stdout) : null
  } catch {
    return null
  }
}

async function keepOwnTurns($: EngineInterface): Promise<void> {
  const list = await read($, turnSummaries)
  const old = list.filter(t => t.rebuilt)
  if (old.length === 0) return
  const until = Math.max(...old.map(t => t.atMs))
  const own = await rebuildTurns($).catch(() => null)
  if (!own) return
  const all = [...own.filter(t => t.atMs <= until), ...list.filter(t => !t.rebuilt)].sort((a, b) => a.atMs - b.atMs)
  const kept = all.slice(-TURNS_KEEP)
  await update($, turnSummaries, () => kept)
  await update($, turnsOlder, () => foldOlder(NO_OLDER, all.slice(0, all.length - kept.length)))
  isOlderUnknown = false
  saveTurns($)
  $.ui.invalidate('ui.render')
}

async function loadCostBase($: EngineInterface): Promise<void> {
  const engine = (await ledgerUsd($)) ?? 0
  let saved: { v: number; base: number; engine: number } | null = null
  try {
    const j = JSON.parse(await $.fs.read(await costFile($))) as { v?: unknown; base?: unknown; engine?: unknown }
    if ((j.v === 1 || j.v === 2) && typeof j.base === 'number' && typeof j.engine === 'number') saved = { v: j.v, base: j.base, engine: j.engine }
  } catch {
    saved = null
  }
  const isNew = saved !== null && engine + 1e-9 < saved.engine
  const scan = saved?.v === 2 && !(isNew && engine > 1e-9) ? null : await costScan($)
  isCostChecked = saved?.v === 2 || scan !== null
  if (saved && (saved.v === 2 || !scan?.isFork)) costBase = isNew ? saved.base + saved.engine - restoredOf(scan?.states ?? [], engine) : saved.base
  else {
    let inherited = 0
    if (scan?.isFork) {
      if (!isTurnsFresh) await keepOwnTurns($)
      void loadFlow($, { fromTranscript: true }).catch(() => {})
      if (restoredOf(scan.states, engine) >= scan.inherited - 1e-6) inherited = scan.inherited
    }
    const asked = (await read($, turnSummaries)).reduce((sum, t) => sum + t.cost.usd, 0) + ((await read($, turnsOlder))?.usd ?? 0)
    costBase = Math.max(0, asked - (engine - inherited)) - inherited
  }
  saveCost($, engine)
}

async function flowFile($: EngineInterface): Promise<string> {
  return `${await dataDir($)}/flow/${await $.session.id()}.json`
}

async function writeFlow($: EngineInterface, flow: Flow): Promise<void> {
  const questions = flow.questions ?? (await read($, flowQuestions))
  const shared = flow.shared ?? (await read($, flowShared))
  const inherited = flow.inherited ?? (await read($, flowInherited))
  await update($, flowPoints, () => flow.points)
  await update($, compactions, () => flow.compactions)
  await update($, flowQuestions, () => questions)
  await update($, flowShared, () => shared)
  await update($, flowInherited, () => inherited)
  void flowFile($)
    .then(path => $.fs.write(path, serializeFlow({ ...flow, questions, shared, ...(inherited !== null ? { inherited } : {}) })))
    .catch(() => {})
}

async function importFlow($: EngineInterface): Promise<Flow> {
  const path = await transcriptPath($)
  const own = await $.session.id()
  let size: number
  try {
    size = (await $.fs.stat(path)).size
  } catch {
    return { points: [], compactions: [], inherited: false }
  }
  if (size <= READ_LIMIT) return scanTranscript(await $.fs.read(path), own)
  const mb = Math.round(size / 1048576)
  let ran: Awaited<ReturnType<EngineInterface['process']['run']>>
  try {
    ran = await $.process.run(['node', `${$.plugin.root}/tools/scan-transcript.mjs`, path, own], { timeoutMs: 60_000 })
  } catch {
    throw new Error(L(`기록이 ${mb}MB 라 node 가 있어야 앞 구간을 읽습니다. Node.js 14.8 이상을 깔고 앱을 다시 켜세요`, `the transcript is ${mb}MB, so the earlier part needs Node.js 14.8+. Install it and restart the app`))
  }
  if (ran.exitCode !== 0)
    throw new Error(L(`기록이 ${mb}MB 라 node 로 읽으려 했으나 실패(${ran.exitCode})`, `The transcript is ${mb}MB; reading it with node failed (${ran.exitCode})`))
  return flowFromRecords(recordsFromLines(ran.stdout))
}

async function loadFlow($: EngineInterface, opts: { fromTranscript: boolean } = { fromTranscript: false }): Promise<void> {
  const old = await read($, compactions)
  try {
    let flow: Flow | null = null
    let saved: Flow['compactions'] = []
    let stale: Flow | null = null
    if (!opts.fromTranscript) {
      try {
        flow = parseFlowFile(await $.fs.read(await flowFile($)))
      } catch {
        flow = null
      }
      if (flow && (lacksModels(flow) || flow.questions === undefined || flow.shared === undefined)) {
        saved = flow.compactions
        flow = null
      } else if (flow?.stale) {
        stale = flow
        saved = flow.compactions
        flow = null
      }
    }
    if (flow === null && stale !== null) {
      const old = stale
      flow = await importFlow($).then(
        f => (f.points.length === 0 && old.points.length > 0 ? old : f),
        () => old,
      )
    }
    flow ??= await importFlow($)
    await writeFlow($, {
      points: flow.points,
      compactions: mergeMeasured(flow.compactions, [...old, ...saved]),
      questions: flow.questions ?? [],
      shared: flow.shared ?? {},
      ...(flow.inherited !== undefined ? { inherited: flow.inherited } : {}),
    })
    await update($, flowNote, () => null)
    await syncCompactSteps($)
    const lastTtl = [...flow.points].reverse().find(p => p.ttl === 5 || p.ttl === 60)?.ttl
    if (lastTtl !== undefined) await update($, ttlMeasured, () => lastTtl)
  } catch (err) {
    const why = String(err).replace(/^Error: /, '')
    await update($, flowNote, () => L(`앞 구간을 못 읽어 지금부터 그립니다(${why})`, `Could not read the earlier part — drawing from now on (${why})`))
    log($, `transcript read failed: ${why}`)
  } finally {
    await update($, flowLoaded, () => true)
  }
}

async function storedCount($: EngineInterface, key: string): Promise<number | null> {
  try {
    const v = await $.store.get(key)
    return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null
  } catch {
    return null
  }
}

function applyEngineLine($: EngineInterface, b: { autoCompactThreshold?: number; isAutoCompactEnabled?: boolean; rawMaxTokens?: number; autocompactSource?: string; totalTokens?: number; model?: string } | undefined): void {
  if (!b) return
  const isChanged = setEngineAuto(b.autoCompactThreshold, b.isAutoCompactEnabled, b.rawMaxTokens, b.autocompactSource)
  const e = engineAutoNow()
  setPctWindow(e.isKnown && e.isOn ? e.window : null)
  void seenTick($, b.totalTokens, b.model).catch(() => {})
  if (isChanged) {
    $.ui.invalidate('ui.render')
    void wantTick($).catch(() => {})
  }
}

async function readEngineLine($: EngineInterface): Promise<void> {
  try {
    applyEngineLine($, (await $.session.usage({ breakdown: 'summary' })).context.breakdown)
  } catch (err) {
    log($, `engine line read failed — ${String(err)}`)
  }
}

async function refreshUsage($: EngineInterface, opts: { categories: boolean; pushHistory: boolean; line?: boolean }): Promise<void> {
  setContextWindow((await read($, usage))?.window)
  try {
    await refreshUsageInner($, opts)
  } finally {
    const u = await read($, usage)
    setContextWindow(u?.window)
    await syncStatusLine($).catch(() => {})
    void shareAdvisorOnce($, u?.contextTokens).catch(() => {})
  }
}

async function refreshUsageInner($: EngineInterface, opts: { categories: boolean; pushHistory: boolean; line?: boolean }): Promise<void> {
  try {
    const measured = await $.session.usage(opts.categories || opts.line ? { breakdown: 'summary' } : undefined)
    await catchMissedCompact($, measured.context.tokens, measured.startedAt).catch(err => log($, `missed compact check failed — ${String(err)}`))
    const prev = await read($, usage)
    const flow = await readFlow($)
    const since = compactSince(flow)
    const pending = pendingCompact(flow)
    const engineTokens = measured.context.tokens ?? 0
    const lastCtx = flow.points[flow.points.length - 1]?.ctx ?? null
    const isStale = pending !== null && pending.before > 0 && (engineTokens <= 0 || engineTokens >= pending.before * 0.8)
    const afterNow = isStale ? ((await measureOptimal($, prev?.model ?? (await $.session.model()))).inputs?.after ?? null) : null
    const tokens =
      since !== null && since.after !== null
        ? since.after
        : isStale
          ? engineTokens > 0
            ? Math.min(afterNow ?? engineTokens, engineTokens)
            : (afterNow ?? 0)
          : pending !== null
            ? engineTokens
            : (lastCtx ?? engineTokens)
    const window = measured.context.window
    const percent = window > 0 ? (tokens / window) * 100 : (measured.context.percent ?? null)
    applyEngineLine($, measured.context.breakdown)
    const categories = opts.categories
      ? (measured.context.breakdown?.categories ?? [])
          .filter(c => !c.isDeferred && c.kind !== 'deferred' && c.tokens > 0)
          .map(c => ({ name: c.name, tokens: c.tokens, kind: c.kind === 'free' || c.kind === 'buffer' ? c.kind : 'used' }))
      : (prev?.categories ?? [])
    const engineCost = measured.cost?.usd ?? null
    const costUsd = engineCost === null ? null : (costBase ?? 0) + engineCost
    if (engineCost !== null) saveCost($, engineCost)
    const model = await $.session.model()
    const measuredTtl = await read($, ttlMeasured)
    const cfg = (await read($, ttlConfig)) ?? (await readTtlConfig($))
    if ((await read($, ttlConfig)) === null) await update($, ttlConfig, () => cfg)
    const cacheTtlMin = measuredTtl ?? guessTtl(cfg)
    const lastAt = await lastActivity($)
    const nowUsage: Usage = {
      model,
      contextTokens: tokens,
      window,
      percent,
      contextEstimated: isStale,
      switchedFrom: prev?.switchedFrom ?? null,
      costUsd,
      rateLimits: await shareLimits(
        $,
        measured.rateLimits.map(r => (r.resetsAt ? { kind: r.kind, percentUsed: r.percentUsed, resetsAt: r.resetsAt } : { kind: r.kind, percentUsed: r.percentUsed })),
        lastAt,
      ),
      categories,
      lastActivityMs: lastAt,
      isAfterCompact: since !== null,
      history: opts.pushHistory ? [...(prev?.history ?? []), tokens].slice(-12) : (prev?.history ?? []),
      sharedTokens: sharedFor(flow, model, await storedShared($)),
      perCallExtraUsd: extraPerCall(flow, model),
      cacheTtlMin,
      cacheTtlMeasured: measuredTtl !== null,
      idleSummary,
    }
    await update($, usage, () => nowUsage)
    await applyThresholds($)
  } catch (err) {
    log($, `usage read failed — ${String(err)}`)
  }
}

async function isTerminalSession($: EngineInterface): Promise<boolean> {
  try {
    return (await $.session.surfaces()).includes('terminal')
  } catch {
    return false
  }
}

async function isPaneShared($: EngineInterface): Promise<boolean> {
  if (await isTerminalSession($)) return false
  if (await isVscodeSession($)) return false
  return (await currentSettings($)).paneShared
}

async function wantedView($: EngineInterface): Promise<PaneView | null> {
  return read($, localPane)
}

let paneStartAt: number | null = null
let paneEventAt = 0

async function notePane($: EngineInterface, what: string): Promise<void> {
  let at = ''
  try {
    at = new Date(await $.clock.now()).toISOString().slice(11, 23)
  } catch {
  }
  paneLog.push(`${at} ${what}`)
  if (paneLog.length > 50) paneLog.splice(0, paneLog.length - 50)
}

async function setWantedView($: EngineInterface, view: PaneView | null): Promise<void> {
  const prev = await read($, localPane)
  await update($, localPane, () => view)
  if (prev !== view) {
    await notePane($, `want ${prev ?? '-'} → ${view ?? '-'}`)
    $.ui.invalidate('ui.render')
  }
  if (prev === view || !(await isPaneShared($))) return
  try {
    const at = await $.clock.now()
    paneEventAt = at
    await $.store.set(PANE_EVENT_KEY, { view, at, from: await $.session.id() })
  } catch {}
}

async function followPaneEvent($: EngineInterface): Promise<void> {
  if (!(await isPaneShared($))) return
  const raw = (await $.store.get(PANE_EVENT_KEY)) as Partial<PaneEvent> | undefined
  if (!raw || typeof raw.at !== 'number' || raw.at <= paneEventAt) return
  paneEventAt = raw.at
  if (raw.at < (paneStartAt ?? 0) || raw.from === (await $.session.id())) return
  await update($, localPane, () => (raw.view === 'usage' ? 'usage' : null))
  await notePane($, `follow ${raw.view ?? '-'} from ${String(raw.from ?? '?').slice(0, 8)}`)
}

let oldEngine: string | null = null

let engineNow: string | null = null

async function checkEngine($: EngineInterface): Promise<void> {
  try {
    const v = await $.session.version()
    const at = v.base ?? v.version
    oldEngine = engineBelow(at) ? at : null
    engineNow = engineOfLine(at) ?? null
  } catch {
    oldEngine = null
    engineNow = null
  }
}

async function autoOpenPane($: EngineInterface): Promise<void> {
  if (oldEngine) return
  if (!(await currentSettings($)).paneAutoOpen) return
  const id = await $.session.id()
  const raw = await $.store.get(PANE_AUTO_KEY)
  const seen = Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : []
  if (seen.includes(id)) return
  await $.store.set(PANE_AUTO_KEY, [...seen, id].slice(-PANE_AUTO_KEEP))
  await update($, localPane, () => 'usage')
  await notePane($, 'auto open')
}

let isPaneSeeded = false

async function syncPane($: EngineInterface): Promise<void> {
  if (paneStartAt === null) paneStartAt = await $.clock.now()
  const open = await $.ui.panes()
  const isOpen = open.some(pane => pane.id === PANE)
  if (!isPaneSeeded) {
    isPaneSeeded = true
    if (isOpen) {
      await update($, localPane, () => 'usage')
      await notePane($, 'seed: pane already open')
    }
  }
  await followPaneEvent($).catch(() => {})
  const want = await wantedView($)
  const have = await read($, paneView)
  if (want === null) {
    if (isOpen) {
      await $.ui.close({ id: PANE })
      await notePane($, 'close (sync)')
    }
    if (have !== null) {
      await update($, paneView, () => null)
      await update($, usageTab, () => 'main')
      await update($, paneModeLocal, () => null)
      await update($, settingsOpen, () => SETTINGS_OPEN_DEFAULT)
      await update($, settingsTab, () => 'bar')
      await update($, previewOpen, () => false)
      await update($, cardsOpen, () => CARDS_OPEN_DEFAULT)
      await closeUpdateDrawer($)
    }
    return
  }
  if (want === have && isOpen) return
  if (await $.session.surfaces().then(s => s.length === 0, () => false)) return
  if (want === 'usage') await refreshUsage($, { categories: false, pushHistory: false })
  await update($, paneView, () => want)
  void refreshSpend($).catch(() => {})
  void refreshUpdateInfo($).catch(() => {})
  await $.ui.open({ id: PANE, title: paneTitle() })
  await notePane($, `open ${want}${isOpen ? ' (was open)' : ''}`)
}

async function toggleView($: EngineInterface, view: PaneView): Promise<PaneView | null> {
  const want = (await wantedView($)) === view ? null : view
  await setWantedView($, want)
  await syncPane($)
  if (want === 'usage' && (await read($, summaryCard))) await closeSummary($)
  return want
}

async function setPaneOption($: EngineInterface, key: 'paneAutoOpen' | 'paneShared', isOn: boolean): Promise<void> {
  await saveSettings($, { ...(await currentSettings($)), [key]: isOn })
  if (key === 'paneShared' && isOn) paneEventAt = Math.max(paneEventAt, await $.clock.now())
}

async function switchView($: EngineInterface, view: PaneView): Promise<void> {
  await setWantedView($, view)
  await syncPane($)
  if (view === 'usage' && (await read($, summaryCard))) await closeSummary($)
}

let appliedSettings = ''

async function usedBefore($: EngineInterface): Promise<boolean> {
  try {
    if ((await $.store.keys()).some(k => k !== SETTINGS_KEY)) return true
  } catch {
  }
  try {
    const mine = `${await $.session.id()}.json`
    return (await $.fs.list(`${await dataDir($)}/flow`)).some(f => f.kind === 'file' && f.name !== mine)
  } catch {
    return false
  }
}

let gaugeNote: { isUpdate: boolean } | false = false

async function prepareGaugeNote($: EngineInterface): Promise<{ isUpdate: boolean } | false> {
  if (await isTerminalSession($)) return false
  if (await $.store.get(GAUGE_NOTE_KEY)) return false
  return { isUpdate: await usedBefore($) }
}

async function showGaugeNote($: EngineInterface): Promise<void> {
  const note = gaugeNote
  if (!note) return
  gaugeNote = false
  if (await $.store.get(GAUGE_NOTE_KEY)) return
  await $.store.set(GAUGE_NOTE_KEY, true)
  $.ui.toast(
    note.isUpdate
      ? L('패널 여는 자리가 바뀌었습니다. 바 오른쪽 ▯ 단추를 누르면 이지 컴팩트 패널이 열립니다 — 게이지는 이제 상태만 보입니다', 'The pane button moved. Click ▯ on the right of the bar to open the Easy Compact pane — the gauge now only shows status')
      : L('바 오른쪽 ▯ 단추를 누르면 이지 컴팩트 패널이 열립니다', 'Click ▯ on the right of the bar to open the Easy Compact pane'),
    { timeoutMs: GAUGE_NOTE_MS },
  )
}

async function seedSettings($: EngineInterface): Promise<Partial<Settings>> {
  const isUpdate = await usedBefore($)
  const seed: Partial<Settings> = isUpdate
    ? { ...OLD_DEFAULT_RANGE, screen: UPDATE_SCREEN }
    : { rangeStart: DEFAULT_SETTINGS.rangeStart, rangeEnd: DEFAULT_SETTINGS.rangeEnd, screen: NEW_INSTALL_SCREEN }
  try {
    await $.store.set(SETTINGS_KEY, seed)
    const own = isUpdate ? null : await ownVersion($)
    if (own) await $.store.set(SEEN_VERSION_KEY, own)
  } catch {
  }
  return seed
}

async function loadSettings($: EngineInterface): Promise<void> {
  let raw: unknown
  try {
    raw = await $.store.get(SETTINGS_KEY)
    if (raw === undefined) raw = await seedSettings($)
  } catch {
    raw = undefined
  }
  const norm = normalizeSettings(raw)
  const text = JSON.stringify(norm)
  if (text === appliedSettings) return
  appliedSettings = text
  setMotion(norm.motion !== 'reduce')
  setGaugeShape(norm.gaugeShape)
  setCurrency(norm.currency)
  await update($, settings, () => norm)
  await applyThresholds($)
  $.ui.invalidate('ui.render')
}

async function baseLoad($: EngineInterface, flow: Flow, model: string): Promise<number | null> {
  const head = (await read($, flowNote)) === null && flow.points.length < MAX_POINTS && !flow.compactions.some(c => c.index === 0) ? (flow.points[0] ?? null) : null
  const categories = baseOfCategories((await read($, usage))?.categories ?? [])
  const fixed = fixedHintOf(flow, model, await storedFixed($))
  const ref = categories ?? fixed
  const fresh = head && isFreshFirst(head.ctx, ref) ? head.ctx : null
  const first = head && (!head.model || !model || modelKey(head.model) === modelKey(model)) ? fresh : null
  if (flow.inherited === false) return first ?? categories ?? fixed ?? fresh
  if (flow.inherited === true) return categories ?? fixed
  return categories ?? fresh ?? fixed
}

async function measureOptimal($: EngineInterface, model: string): Promise<Optimal> {
  const flow = await readFlow($)
  const first = (await read($, flowNote)) === null ? (flow.points[0] ?? null) : null
  const base = await baseLoad($, flow, model)
  const measured = flow.compactions.filter(c => c.after !== null)
  const last = measured[measured.length - 1] ?? null
  const pcSummary = await storedCount($, SUMMARY_KEY)
  const sessionSummary = last ? compactSummary(flow, last, first) : null
  const summary = sessionSummary ?? pcSummary ?? SUMMARY_GUESS
  const summarySrc: Source = sessionSummary !== null ? 'session' : pcSummary !== null ? 'pc' : 'guess'
  const pending = pendingCompact(flow)
  const guess = pending ? afterGuess(flow, pending, model, base) : null
  let after: number | null = null
  let afterSrc: Source = 'guess'
  if (guess !== null) {
    after = guess
    afterSrc = 'session'
  } else if (last && last.after !== null) {
    after = afterInNowTokens(flow, last.after)
    afterSrc = 'session'
  } else if (base !== null) {
    const ctxNow = flow.points[flow.points.length - 1]?.ctx ?? null
    const stored = await storedCount($, KEPT_KEY)
    const pcKept = stored !== null && fitsBelow(base + stored, ctxNow) ? stored : null
    after = base + (pcKept ?? summary)
    afterSrc = pcKept !== null ? 'pc' : summarySrc === 'session' ? 'session' : summarySrc
  } else {
    const stored = await storedCount($, AFTER_KEY)
    after = stored !== null && fitsBelow(stored, flow.points[flow.points.length - 1]?.ctx ?? null) ? stored : null
    afterSrc = 'pc'
  }
  const pcOutput = await storedCount($, OUTPUT_KEY)
  const pcMix = await storedMixOrNull($)
  const pcSave = await storedSaveOrNull($)
  const { g, n } = growthPerStep(flow)
  const growth = n >= MIN_GROWTH_STEPS && g > 0 ? g : GROWTH_GUESS
  const growthSrc: Source = n >= MIN_GROWTH_STEPS && g > 0 ? 'session' : 'guess'
  const inputs: CompactInputs | null =
    after === null
      ? null
      : {
          after,
          summary: Math.min(summary, after),
          output: pcOutput ?? OUTPUT_GUESS,
          mix: pcMix ?? WARM_COMPACT,
          save: pcSave ?? SAVE_GUESS,
          ttl: ttlOf(await read($, usage)),
          ...(base !== null && base > 0 ? { fresh: base } : {}),
        }
  const best = inputs && model ? optimalAt(model, inputs, growth) : null
  return {
    model,
    inputs,
    src: { after: afterSrc, summary: summarySrc, output: pcOutput !== null ? 'pc' : 'guess', mix: pcMix ? 'pc' : 'guess', save: pcSave ? 'pc' : 'guess' },
    growth,
    growthN: n,
    growthSrc,
    at: best?.at ?? null,
    onceUsd: inputs && model ? onceUsd(model, inputs) : null,
    capped: best?.capped ?? null,
    shared: sharedFor(flow, model, await storedShared($)),
    perQuestion: await perQuestionOf($, flow, model),
  }
}


async function perQuestionOf($: EngineInterface, flow: Flow, model: string): Promise<{ steps: number; extraUsd: number; agentUsd: number } | null> {
  const recent = (await read($, turnSummaries)).slice(-PER_Q_WINDOW).filter(t => t.steps > 0)
  const extraUsd = extraPerCall(flow, model)
  if (recent.length < PER_Q_MIN || extraUsd === null) return null
  const avg = (pick: (t: TurnSummary) => number) => recent.reduce((s, t) => s + pick(t), 0) / recent.length
  return { steps: avg(t => t.steps), extraUsd, agentUsd: avg(t => agentSum(t.details)?.usd ?? 0) }
}

async function applyThresholds($: EngineInterface): Promise<void> {
  const s = await currentSettings($)
  const u = await read($, usage)
  const model = u?.model ?? (await read($, flowPoints)).at(-1)?.model ?? ''
  const fresh = await measureOptimal($, model)
  const opt = { ...keepOptimal(await read($, optimal), fresh), shared: fresh.shared, perQuestion: fresh.perQuestion }
  await update($, optimal, () => opt)
  setThresholds(thresholdsOf(s, model))
}

async function setPaneMode($: EngineInterface, mode: PaneMode): Promise<void> {
  await update($, paneModeLocal, () => mode)
  await $.store.set(PANE_MODE_KEY, mode).catch(() => {})
  $.ui.invalidate('ui.render')
  if (mode === 'detail') void refreshSpend($, 5_000).catch(() => {})
}

async function paneModeNow($: EngineInterface): Promise<PaneMode> {
  const kept = await $.store.get(PANE_MODE_KEY).catch(() => undefined)
  return (await read($, paneModeLocal)) ?? (kept === 'simple' || kept === 'detail' ? kept : paneModeOf(await currentSettings($)))
}

const FX_KEY = 'fxRate'

let fxTriedAt: number | null = null

async function ensureFx($: EngineInterface): Promise<void> {
  if ((await currentSettings($)).currency !== 'krw') return
  const nowMs = await $.clock.now()
  const saved = fxFrom(await $.store.get(FX_KEY).catch(() => undefined))
  if (setKrwRate(saved)) $.ui.invalidate('ui.render')
  const today = localDayOf(nowMs)
  if (!needsFx(saved, today, nowMs, fxTriedAt)) return
  fxTriedAt = nowMs
  try {
    const r = await $.http.fetch('https://api.frankfurter.app/latest?from=USD&to=KRW', { headers: { accept: 'application/json' } })
    const got = r.ok ? parseFx(r.text, today) : null
    if (!got) return
    await $.store.set(FX_KEY, got)
    if (setKrwRate(got)) $.ui.invalidate('ui.render')
    await syncStatusLine($)
  } catch {
  }
}

async function saveSettings($: EngineInterface, next: Settings): Promise<void> {
  const prev = await currentSettings($)
  if (prev.screen !== next.screen) await $.store.set(PANE_MODE_KEY, null).catch(() => {})
  await $.store.set(SETTINGS_KEY, next)
  await loadSettings($)
  await syncStatusLine($)
  if (next.currency === 'krw') void ensureFx($).catch(() => {})
  const [spNext, spPrev] = [spendOf(next), spendOf(prev)]
  const turnedOn = (spNext.today && !spPrev.today) || (spNext.month && !spPrev.month)
  if (spNext.today || spNext.month) void refreshSpend($, 5_000, false, turnedOn).catch(() => {})
}

async function allSpendOf($: EngineInterface, s: Settings, mode: PaneMode): Promise<AllSpendLine | null> {
  const isDetail = mode === 'detail'
  const sp = spendOf(s)
  if (!isDetail && !sp.today && !sp.month) return null
  const got = await read($, spend)
  if (!got) return { today: null, month: null, state: (await read($, spendFailed)) ? 'failed' : 'measuring' }
  const month = isDetail || sp.month ? got.month : null
  const today = isDetail || sp.today ? got.today : null
  return { today, month, ...spendColors(s, today, month), retro: month !== null ? (got.retroMonth ?? null) : null, state: 'ok' }
}

async function spendShownOf($: EngineInterface, s: Settings): Promise<SpendShown | null> {
  const sp = spendOf(s)
  if (!sp.today && !sp.month) return null
  const got = await read($, spend)
  if (!got) return null
  const today = sp.today ? got.today : null
  const month = sp.month ? got.month : null
  return { today, month, ...spendColors(s, today, month) }
}

async function currentSettings($: EngineInterface): Promise<Settings> {
  return (await read($, settings)) ?? DEFAULT_SETTINGS
}

let statusShown: string | undefined

async function syncStatusLine($: EngineInterface): Promise<void> {
  const s = await currentSettings($)
  let text: string | undefined
  if (s.statusLine) {
    const u = await read($, usage)
    const tokens = u && u.contextTokens > 0 ? u.contextTokens : null
    text = statusLineText({
      tokens,
      window: u?.window,
      level: tokens !== null ? levelOf(tokens) : null,
      thr: thresholds(),
      unit: s.ctxUnit,
      costUsd: u?.costUsd ?? null,
      phase: await read($, compactPhase),
    })
  }
  if (text === statusShown) return
  statusShown = text
  try {
    $.ui.status(text)
  } catch (err) {
    log($, `status line failed — ${String(err)}`)
  }
}

async function followModel($: EngineInterface): Promise<void> {
  const u = await read($, usage)
  if (!u) return
  const model = await $.session.model()
  if (!model) return
  const sums = await read($, turnSummaries)
  const used = (await read($, live))?.model ?? sums[sums.length - 1]?.model ?? null
  const switchedFrom = used !== null && modelKey(used) !== modelKey(model) ? used : null
  if (model === u.model && (u.switchedFrom ?? null) === switchedFrom) return
  const sharedTokens = sharedFor({ shared: await read($, flowShared) }, model, await storedShared($))
  await update($, usage, prev => (prev ? { ...prev, model, switchedFrom, sharedTokens } : prev))
  if (model !== u.model) {
    await applyThresholds($)
    setEngineAuto(undefined, undefined)
    setPctWindow(null)
    engineChange = null
    await readEngineLine($)
    $.clock.after(SAVED_TICK_MS, () => void savedTick($, model).catch(() => {}))
  }
  $.ui.invalidate('ui.render')
}

const SAVED_TICK_MS = 1_500

let measureAfterCompact = false
let missedCompact: { trigger: string; result: CompactResultLike } | null = null
let hookCompact: { isRecorded: boolean } | null = null
let mainTurn: string | null = null
let idleSummary: { atMs: number; after: number } | null = null
let engineHadTokens = false
let suspectCompact: { before: number; atMs: number; since: number; checks: number } | null = null
const BOUNDARY_CHECKS = 3
let startedAtSeen: number | null = null

let gaugeShrink: { from: number; to: number; at: number } | null = null
let timingErr: string | null = null

async function shrinkNow($: EngineInterface): Promise<{ from: number; to: number } | null> {
  if (gaugeShrink === null) return null
  return (await $.clock.now()) - gaugeShrink.at < GAUGE_SHRINK_MS ? gaugeShrink : null
}

let flashTimer: { cancel: () => void } | null = null
function startFlashTicker($: EngineInterface): void {
  flashTimer?.cancel()
  flashTimer = null
  try {
    const timer = $.clock.every(FLASH_STEP_MS, () => {
      const isMore = stepFlash()
      void update($, flashTick, (k: number) => k + 1).catch(() => {})
      if (!isMore) {
        timer.cancel()
        if (flashTimer === timer) flashTimer = null
      }
    })
    flashTimer = timer
  } catch {
    endFlash()
  }
}

function stopFlashTicker(): void {
  flashTimer?.cancel()
  flashTimer = null
  endFlash()
}

let arriveTimer: { cancel: () => void } | null = null

let lastMainAdvisor = false

async function recordStep(
  $: EngineInterface,
  turnId: string,
  cost: CostParts,
  tokens: Tokens,
  contextTokens: number,
  label: string,
  model: string,
  effort: string | number | undefined,
  switchedFrom: string | null,
  startAt: number | null = null,
  afterAdvisor = false,
): Promise<void> {
  trackedUsd += cost.usd
  const isSplit = contextTokens !== tokens.input_tokens + tokens.cache_read_input_tokens + tokens.cache_creation_input_tokens
  await settleSuspect($, contextTokens)
  const flow = await readFlow($)
  const ttl = await read($, ttlMeasured)
  const ttlUsed = ttl ?? ttlOf(await read($, usage))
  const prevCtx = lastCtxOf(flow)
  const rewrite = rewriteOf(tokens, model, prevCtx, ttlUsed, null, engineNow)
  const prevPoint = flow.points[flow.points.length - 1]
  const idleMs = startAt !== null && prevPoint ? startAt - prevPoint.atMs : null
  const ttlMin = prevPoint?.ttl ?? ttlUsed
  const rewhy =
    rewrite > 0 && prevCtx !== null
      ? rewriteWhyOf({
          tokens: rewriteTokensOf(tokens, prevCtx),
          prevCtx,
          prevModel: prevPoint?.model,
          model,
          idleMs,
          ttlMin,
          afterAdvisor,
        })
      : null
  const isWhole = (await read($, flowLoaded)) && (await read($, flowNote)) === null && !isSplit
  const nextFlow = withPoint(flow, { atMs: await $.clock.now(), ctx: contextTokens, usd: cost.usd, model, ...(ttl !== null ? { ttl } : {}), ...(engineNow ? { engine: engineNow } : {}) }, tokens, isWhole)
  await writeFlow($, nextFlow)
  await saveShared($, flow, nextFlow, model)
  if (nextFlow.compactions.length < flow.compactions.length) await syncCompactSteps($)
  await update($, live, prev => {
    const base: LiveTurn =
      prev && prev.turnId === turnId
        ? prev
        : { turnId, steps: 0, cost: ZERO_COST, prompt: '', contextTokens: 0, outputTokens: 0, details: [], ...(ultraTurn?.turnId === turnId && ultraTurn.isOn ? { ultra: true as const } : {}) }
    const effortText = effort === undefined ? undefined : String(effort)
    const switches = nextSwitches(base, model, effortText)
    const isTop = rewrite > 0 && rewrite > (base.rewriteTop ?? 0)
    const { rewriteWhy: oldWhy, ...rest } = base
    const why = isTop ? rewhy : (oldWhy ?? null)
    return {
      ...rest,
      steps: base.steps + 1,
      cost: addCost(base.cost, cost),
      contextTokens,
      outputTokens: base.outputTokens + tokens.output_tokens,
      details: trimDetails([...base.details, { label, usd: cost.usd, write: cost.write, ...(rewrite > 0 ? { rewrite, ...(rewhy ? { rewhy } : {}) } : {}) }], 60),
      ...(rewrite > 0 ? { rewriteUsd: (base.rewriteUsd ?? 0) + rewrite } : {}),
      ...(isTop ? { rewriteTop: rewrite } : {}),
      ...(why ? { rewriteWhy: why } : {}),
      model,
      ...(effortText === undefined ? {} : { effort: effortText }),
      ...(switchedFrom && !base.switchedFrom ? { switchedFrom } : {}),
      ...(switches ? { switches } : {}),
      outputByEffort: nextEffortOutput(base.outputByEffort, effortText, cost.output),
    }
  })
  if (!rewhy && rewrite >= REWRITE_NOTE_USD) askMissReason($, { turnId, rewrite, tokens, idleMs, ttlMin })
}

type MissAsk = { turnId: string; rewrite: number; tokens: Tokens; idleMs: number | null; ttlMin: number }

const MISS_WAITS = [500, 3_000, 10_000]

function askMissReason($: EngineInterface, ask: MissAsk, attempt = 0): void {
  const wait = MISS_WAITS[attempt]
  if (wait === undefined) return
  try {
    $.clock.after(wait, () => {
      void fillMissReason($, ask)
        .catch(err => {
          log($, `cache miss reason read failed — ${String(err)}`)
          return false
        })
        .then(isDone => {
          if (!isDone) askMissReason($, ask, attempt + 1)
        })
    })
  } catch {
  }
}

async function fillMissReason($: EngineInterface, ask: MissAsk): Promise<boolean> {
  const path = await transcriptPath($)
  const size = (await $.fs.stat(path)).size
  const text = size <= READ_LIMIT ? await $.fs.read(path) : await $.fs.read(path, { offset: size - READ_LIMIT, length: READ_LIMIT })
  const reason = missReasonIn(text, ask.tokens)
  if (reason === undefined) return false
  const why = rewriteWhyFrom(reason, ask.idleMs, ask.ttlMin)
  if ((await read($, live))?.turnId === ask.turnId) {
    let isSet = false
    await update($, live, prev => {
      isSet = prev?.turnId === ask.turnId
      return prev && isSet ? withRewriteWhy(prev, ask.rewrite, why) : prev
    })
    if (isSet) return true
  }
  if (!(await read($, turnSummaries)).some(t => t.turnId === ask.turnId)) return false
  await updateTurns($, list => list.map(t => (t.turnId === ask.turnId ? withRewriteWhy(t, ask.rewrite, why) : t)))
  return true
}

async function markAgentsDone($: EngineInterface, isDone: (agentId: string) => boolean): Promise<boolean> {
  let changed = false
  const mark = (details: readonly StepDetail[] | undefined) =>
    (details ?? []).map(d => {
      if (!d.agent || d.done !== false || !isDone(d.agent)) return d
      changed = true
      return { ...d, done: true }
    })
  await update($, live, prev => (prev ? { ...prev, details: mark(prev.details) } : prev))
  await updateTurns($, list => list.map(s => (s.details?.some(d => d.agent && d.done === false) ? { ...s, details: mark(s.details) } : s)))
  return changed
}

async function reconcileAgents($: EngineInterface): Promise<void> {
  const open = new Set<string>()
  for (const d of [...((await read($, live))?.details ?? []), ...(await read($, turnSummaries)).flatMap(s => s.details ?? [])]) {
    if (d.agent && d.done === false) open.add(d.agent)
  }
  if (open.size === 0) return
  const listed = new Map((await $.agent.list()).map(a => [a.id, a.status] as const))
  for (const id of listed.keys()) listedAgents.add(id)
  const isRunning = (status: string) => status === 'pending' || status === 'running' || status === 'waiting' || status === 'idle'
  const nowMs = await $.clock.now()
  const lastAt = new Map<string, number>()
  for (const d of [...((await read($, live))?.details ?? []), ...(await read($, turnSummaries)).flatMap(s => s.details ?? [])]) {
    if (d.agent && d.at !== undefined) lastAt.set(d.agent, Math.max(lastAt.get(d.agent) ?? 0, d.at))
  }
  await markAgentsDone($, id => {
    if (!open.has(id)) return false
    const status = listed.get(id)
    if (status !== undefined) return !isRunning(status)
    if (listedAgents.has(id)) return true
    const at = lastAt.get(id)
    return at !== undefined && nowMs - at > AGENT_QUIET_MS
  })
}

async function agentLabel($: EngineInterface, agentId: string): Promise<string> {
  const info = agentInfo.get(agentId)
  if (info && (info.tries === undefined || info.tries >= AGENT_LIST_TRIES)) return info.label
  let label = info?.label ?? L('하위 에이전트', 'subagent')
  let isFound = false
  try {
    const found = (await $.agent.list()).find(a => a.id === agentId)
    if (found) {
      label = found.description || found.type
      isFound = true
    }
  } catch {
  }
  const turnId = info ? info.turnId : ((await read($, live))?.turnId ?? null)
  agentInfo.set(agentId, { label, turnId, ...(isFound ? {} : { tries: (info?.tries ?? 0) + 1 }) })
  return label
}

async function recordAgentStep($: EngineInterface, agentId: string, cost: CostParts, model: string): Promise<void> {
  trackedUsd += cost.usd
  const label = await agentLabel($, agentId)
  const atMs = await $.clock.now()
  const info = agentInfo.get(agentId)
  const now = await read($, live)
  if (now && (!info?.turnId || info.turnId === now.turnId)) {
    await update($, live, prev =>
      prev ? { ...prev, cost: addCost(prev.cost, cost), details: withAgentStep(prev.details, agentId, label, cost, model, atMs) } : prev,
    )
  } else {
    await updateTurns($, list => {
      let i = list.length - 1
      if (info?.turnId) {
        const found = list.findLastIndex(s => s.turnId === info.turnId)
        if (found >= 0) i = found
      }
      const s = list[i]
      if (!s) {
        orphanAgent = [...orphanAgent, { agentId, label, cost, model, atMs }]
        return list
      }
      const added = { ...s, cost: addCost(s.cost, cost), details: withAgentStep(s.details ?? [], agentId, label, cost, model, atMs) }
      return [...list.slice(0, i), added, ...list.slice(i + 1)]
    })
  }
}

let trackedUsd = 0

let idleMark: { ledger: number; tracked: number; atMs: number; isFixed: boolean } | null = null

let turnMark: { turnId: string; ledger: number; tracked: number } | null = null

let orphanAgent: { agentId: string; label: string; cost: CostParts; model: string; atMs: number }[] = []

let suggestedSinceMark = false

let pendingSubmit: { text: string; counts: AttachCounts | null; isIdle: boolean; atMs: number } | null = null

let lastStepAnswer = ''

let liveCells: QuestionCells | null = null

async function ledgerUsd($: EngineInterface): Promise<number | null> {
  try {
    return (await $.session.usage()).cost?.usd ?? null
  } catch {
    return null
  }
}

async function markIdle($: EngineInterface): Promise<void> {
  const ledger = await ledgerUsd($)
  const mark = ledger === null ? null : { ledger, tracked: trackedUsd, atMs: await $.clock.now(), isFixed: false }
  idleMark = mark
  suggestedSinceMark = false
  if (!mark) return
  try {
    $.clock.after(APP_FIX_MS, () => void fixAppRequests($, mark))
  } catch {
  }
}

async function appExtraSince($: EngineInterface, mark: { ledger: number; tracked: number }): Promise<{ extra: number; ledger: number } | null> {
  const ledger = await ledgerUsd($)
  return ledger === null ? null : { extra: ledger - mark.ledger - (trackedUsd - mark.tracked), ledger }
}

async function ledgerMark($: EngineInterface): Promise<{ ledger: number; tracked: number } | null> {
  const ledger = await ledgerUsd($)
  return ledger === null ? null : { ledger, tracked: trackedUsd }
}

const ADVISOR_SHARE_DIR = 'plugins/data/advisor-use'

let advisorShared: string | null = null

async function shareAdvisor($: EngineInterface): Promise<void> {
  const sums = await read($, turnSummaries)
  const now = await read($, live)
  const older = await read($, turnsOlder)
  const cur = now && !sums.some(s => s.turnId === now.turnId) ? now : null
  const n = sums.reduce((s, t) => s + (t.advisorCalls ?? 0), 0) + (cur?.advisorCalls ?? 0) + (older?.advisorCalls ?? 0)
  const usd = Math.round((sums.reduce((s, t) => s + (t.advisorUsd ?? 0), 0) + (cur?.advisorUsd ?? 0) + (older?.advisorUsd ?? 0)) * 1e6) / 1e6
  if (n <= 0 && usd <= 0) return
  const id = await $.session.id()
  const key = `${id}:${n}:${usd}`
  if (key === advisorShared) return
  advisorShared = key
  await $.fs.write(`${await claudeHome($)}/${ADVISOR_SHARE_DIR}/${id}.json`, `${JSON.stringify({ v: 1, n, usd, at: await $.clock.now() })}\n`)
}

const ADVISOR_ONCE_MODELS: readonly (readonly [string, string])[] = [
  ['sonnet', 'claude-sonnet-5-5'],
  ['opus', 'claude-opus-5-5'],
  ['fable', 'claude-fable-5-2'],
]
let advisorOnceShared: string | null = null

async function shareAdvisorOnce($: EngineInterface, ctx: number | null | undefined): Promise<void> {
  if (typeof ctx !== 'number' || !Number.isFinite(ctx) || ctx <= 0) return
  const at = Math.round(ctx / 1000) * 1000
  const usd: Record<string, number> = {}
  for (const [alias, id] of ADVISOR_ONCE_MODELS) {
    const v = advisorOnceUsd(at, id, engineNow)
    if (v !== null) usd[alias] = Math.round(v * 100) / 100
  }
  if (Object.keys(usd).length === 0) return
  const id = await $.session.id()
  const key = `${id}:${at}:${JSON.stringify(usd)}`
  if (key === advisorOnceShared) return
  advisorOnceShared = key
  await $.fs.write(`${await claudeHome($)}/${ADVISOR_SHARE_DIR}/${id}.once.json`, `${JSON.stringify({ v: 1, ctx: at, usd, at: await $.clock.now() })}\n`)
}

async function recordAdvisor($: EngineInterface, mark: { ledger: number; tracked: number }, calls: number, turnId: string | null): Promise<boolean> {
  const got = await appExtraSince($, mark)
  if (!got || got.extra < APP_MIN_USD) return false
  trackedUsd += got.extra
  await addAdvisorCost($, got.extra, calls, turnId)
  return true
}

const ADVISOR_RETRY_MS = 3_000

const ADVISOR_PENDING_KEEP = 50

const advisorPending = atom({ plugin: 'easy-compact', key: 'advisorPending' } as const, [])

async function noteAdvisorIds($: EngineInterface, turnId: string, agentId: string | undefined, uses: readonly { id: string; name: string; endedAt?: number }[] | undefined): Promise<void> {
  const ids = (uses ?? []).filter(u => u.name === 'advisor' && u.endedAt !== undefined).map(u => u.id)
  if (ids.length === 0) return
  await update($, advisorPending, list => [...list, { turnId, ...(agentId !== undefined ? { agentId } : {}), ids }].slice(-ADVISOR_PENDING_KEEP))
}

async function resolveAdvisorModels($: EngineInterface, agentId: string | undefined): Promise<void> {
  let mine: { turnId: string; agentId?: string; ids: string[] }[] = []
  await update($, advisorPending, list => {
    mine = list.filter(p => p.agentId === agentId)
    return mine.length === 0 ? list : list.filter(p => p.agentId !== agentId)
  })
  if (mine.length === 0) return
  const main = await transcriptPath($)
  const path = agentId === undefined ? main : `${main.replace(/\.jsonl$/, '')}/subagents/${agentId.startsWith('agent-') ? agentId : `agent-${agentId}`}.jsonl`
  const left = await attachAdvisorModels($, path, mine)
  if (left.length === 0) return
  try {
    $.clock.after(ADVISOR_RETRY_MS, () => void attachAdvisorModels($, path, left).catch(err => log($, `advisor model retry failed — ${String(err)}`)))
  } catch {
  }
}

async function attachAdvisorModels($: EngineInterface, path: string, list: readonly { turnId: string; ids: string[] }[]): Promise<{ turnId: string; ids: string[] }[]> {
  const found = await advisorModelsIn($, path, list.flatMap(p => p.ids))
  const left: { turnId: string; ids: string[] }[] = []
  for (const p of list) {
    const models: Record<string, number> = {}
    for (const id of p.ids) {
      const m = found[id]
      if (m) models[m] = (models[m] ?? 0) + 1
    }
    if (Object.keys(models).length > 0) await addAdvisorModels($, p.turnId, models)
    const missing = p.ids.filter(id => !found[id])
    if (missing.length > 0) left.push({ turnId: p.turnId, ids: missing })
  }
  return left
}

async function advisorModelsIn($: EngineInterface, path: string, ids: readonly string[]): Promise<Record<string, string>> {
  try {
    const size = (await $.fs.stat(path)).size
    if (size <= READ_LIMIT) return advisorModelsByIds(await $.fs.read(path), ids)
    const ran = await $.process.run(['node', `${$.plugin.root}/tools/advisor-models.mjs`, path, ...ids], { timeoutMs: 20_000 }).catch((err: unknown) => ({ exitCode: -1, stdout: '', stderr: String(err) }))
    return ran.exitCode === 0 ? parseAdvisorModels(ran.stdout) : {}
  } catch (err) {
    log($, `advisor model scan failed — ${String(err)}`)
    return {}
  }
}

async function addAdvisorModels($: EngineInterface, turnId: string, models: Record<string, number>): Promise<void> {
  const now = await read($, live)
  if (now && now.turnId === turnId) {
    await update($, live, prev => (prev ? { ...prev, details: withAdvisorModelsUpTo(prev.details, prev.advisorCalls ?? 0, models) } : prev))
    return
  }
  await updateTurns($, list => {
    const i = list.findLastIndex(s => s.turnId === turnId)
    const s = list[i]
    return s ? [...list.slice(0, i), { ...s, details: withAdvisorModelsUpTo(s.details ?? [], s.advisorCalls ?? 0, models) }, ...list.slice(i + 1)] : list
  })
}

async function advisorCallsInFile($: EngineInterface, path: string): Promise<AdvisorCall[]> {
  const size = (await $.fs.stat(path)).size
  if (size <= READ_LIMIT) return advisorCallsIn(await $.fs.read(path))
  const ran = await $.process.run(['node', `${$.plugin.root}/tools/advisor-models.mjs`, '--all', path], { timeoutMs: 60_000 }).catch((err: unknown) => ({ exitCode: -1, stdout: '', stderr: String(err) }))
  if (ran.exitCode !== 0) log($, `advisor model fill could not read the transcript — node exit ${ran.exitCode} ${String(ran.stderr ?? '').trim().slice(0, 120)}`)
  return ran.exitCode === 0 ? parseAdvisorCalls(ran.stdout) : []
}

async function fillOldAdvisor($: EngineInterface): Promise<void> {
  if (!(await read($, turnSummaries)).some(t => (t.advisorCalls ?? 0) > advisorModelSum(t.details))) return
  const calls = await advisorCallsInFile($, await transcriptPath($))
  const skip = new Set((await read($, advisorPending)).map(p => p.turnId))
  const liveId = (await read($, live))?.turnId
  if (liveId) skip.add(liveId)
  const hasOlder = ((await read($, turnsOlder))?.count ?? 1) > 0
  const tried = fillAdvisorModels(await read($, turnSummaries), calls, skip, hasOlder)
  if (tried.filled === 0) return
  await updateTurns($, list => fillAdvisorModels(list, calls, skip, hasOlder).list)
  await shareAdvisor($).catch(() => {})
  $.ui.invalidate('ui.render')
}

async function trimAdvisor($: EngineInterface, over: number): Promise<void> {
  const now = await read($, live)
  const cut = Math.min(over, now?.advisorUsd ?? 0)
  if (!now || cut < APP_MIN_USD) return
  trackedUsd -= cut
  await addAdvisorCost($, -cut, 0, now.turnId)
}

async function fixAppRequests($: EngineInterface, mark: NonNullable<typeof idleMark>): Promise<void> {
  if (idleMark !== mark || mark.isFixed) return
  const got = await appExtraSince($, mark)
  if (idleMark !== mark) return
  if (!got || got.extra < APP_MIN_USD) {
    idleMark = { ...mark, isFixed: true }
    return
  }
  idleMark = { ledger: got.ledger, tracked: trackedUsd, atMs: mark.atMs, isFixed: true }
  const label = suggestedSinceMark
    ? L('답 뒤 · 다음 질문 제안', 'after the answer · next-prompt suggestion')
    : L('답 뒤 · 다음 질문 제안 · 메모리 정리 등', 'after the answer · next-prompt suggestion · memory upkeep, etc.')
  suggestedSinceMark = false
  await addAppCost($, got.extra, label)
}

async function appCarryAtStart($: EngineInterface): Promise<number> {
  const mark = idleMark
  if (!mark) return 0
  if (!mark.isFixed && (await $.clock.now()) - mark.atMs < APP_FIX_MS) {
    await fixAppRequests($, mark)
    idleMark = null
    return 0
  }
  idleMark = null
  const got = await appExtraSince($, mark)
  return got && got.extra >= APP_MIN_USD ? got.extra : 0
}

async function addExtraSpend($: EngineInterface, usd: number, compactBefore: number | null = null): Promise<void> {
  const isMoney = Number.isFinite(usd) && usd !== 0
  if (!isMoney && compactBefore === null) return
  try {
    const path = `${await dataDir($)}/extra/${await $.session.id()}.json`
    let days: Record<string, number> | null = null
    let compacts: [number, number][] = []
    try {
      const j = JSON.parse(await $.fs.read(path)) as { v?: unknown; days?: Record<string, number>; compacts?: unknown }
      if (j.v === 1 && j.days) {
        days = { ...j.days }
        if (Array.isArray(j.compacts)) compacts = j.compacts.filter((c): c is [number, number] => Array.isArray(c) && typeof c[0] === 'number' && typeof c[1] === 'number')
      }
    } catch {
    }
    if (!days) {
      days = {}
      let list: readonly TurnSummary[] = await read($, turnSummaries)
      if (list.length === 0) list = await $.fs.read(await turnsFile($)).then(parseTurnsFile, () => null) ?? []
      for (const s of list) {
        if (s.rebuilt) continue
        for (const d of s.details ?? []) {
          if (d.app || d.compact) days[spendDay(s.atMs)] = (days[spendDay(s.atMs)] ?? 0) + d.usd
          if (d.compact && d.compact.before > 0) compacts.push([d.compact.before, d.usd])
        }
        if (s.advisorUsd) days[spendDay(s.atMs)] = (days[spendDay(s.atMs)] ?? 0) + s.advisorUsd
      }
    }
    if (isMoney) {
      const day = spendDay(await $.clock.now())
      days[day] = Math.max(0, (days[day] ?? 0) + usd)
    }
    if (compactBefore !== null && compactBefore > 0) compacts.push([compactBefore, usd > 0 ? usd : 0])
    await $.fs.write(path, JSON.stringify({ v: 1, days, ...(compacts.length > 0 ? { compacts: compacts.slice(-LEDGER_COMPACTS_MAX) } : {}) }))
  } catch (err) {
    log($, `extra spend write failed: ${String(err)}`)
  }
}

async function addAppCost($: EngineInterface, usd: number, label: string): Promise<void> {
  await addExtraSpend($, usd)
  const add = <T extends { cost: CostParts; appUsd?: number }>(t: T, details: readonly StepDetail[]) => ({
    ...t,
    cost: { ...t.cost, usd: t.cost.usd + usd },
    appUsd: (t.appUsd ?? 0) + usd,
    details: withAppStep(details, label, usd),
  })
  if (await read($, live)) await update($, live, prev => (prev ? add(prev, prev.details) : prev))
  else {
    await updateTurns($, list => {
      const s = list[list.length - 1]
      return s ? [...list.slice(0, -1), add(s, s.details ?? [])] : list
    })
  }
}

async function addAdvisorCost($: EngineInterface, usd: number, calls: number, turnId: string | null): Promise<void> {
  await addExtraSpend($, usd)
  const add = <T extends { cost: CostParts; advisorUsd?: number; advisorCalls?: number }>(t: T, details: readonly StepDetail[]) => ({
    ...t,
    cost: { ...t.cost, usd: Math.max(0, t.cost.usd + usd) },
    advisorUsd: Math.max(0, (t.advisorUsd ?? 0) + usd),
    advisorCalls: (t.advisorCalls ?? 0) + calls,
    details: withAdvisorStep(details, usd, calls),
  })
  const now = await read($, live)
  if (now && (turnId === null || now.turnId === turnId)) {
    await update($, live, prev => (prev ? add(prev, prev.details) : prev))
  } else {
    await updateTurns($, list => {
      let i = list.length - 1
      if (turnId !== null) {
        const found = list.findLastIndex(s => s.turnId === turnId)
        if (found >= 0) i = found
      }
      const s = list[i]
      return s ? [...list.slice(0, i), add(s, s.details ?? []), ...list.slice(i + 1)] : list
    })
  }
  await shareAdvisor($).catch(() => {})
}

async function addCompactStep($: EngineInterface, parts: CostParts | null, before: number): Promise<void> {
  await addExtraSpend($, parts?.usd ?? 0, before)
  const add = <T extends { cost: CostParts }>(t: T, details: readonly StepDetail[]) => ({
    ...t,
    cost: parts ? addCost(t.cost, parts) : t.cost,
    details: [...details, { label: L('컴팩트', 'Compact'), usd: parts?.usd ?? 0, compact: { before, after: null } }],
  })
  if (await read($, live)) await update($, live, prev => (prev ? add(prev, prev.details) : prev))
  else {
    await updateTurns($, list => {
      const s = list[list.length - 1]
      return s ? [...list.slice(0, -1), add(s, s.details ?? [])] : list
    })
  }
  $.ui.invalidate('ui.render')
}

async function recordCompaction($: EngineInterface, trigger: string, result: CompactResultLike, via: string, mark?: { isRecorded: boolean }, atMs?: number): Promise<void> {
  measureAfterCompact = true
  suspectCompact = null
  idleSummary = null
  const mix = result.usage ? compactMixOf(result.usage) : null
  if (mix && isWarmMix(mix)) await $.store.set(MIX_KEY, mix)
  if (result.usage && result.usage.output_tokens > 0) await $.store.set(OUTPUT_KEY, result.usage.output_tokens)
  const flow = await readFlow($)
  const before0 = await read($, usage)
  const parts = result.usage && before0 ? costOf(result.usage, before0.model, undefined, null, engineNow) : null
  const measured = parts?.usd ?? null
  const before = result.tokensBefore ?? before0?.contextTokens ?? flow.points[flow.points.length - 1]?.ctx ?? 0
  const kept = typeof result.tokensAfter === 'number' && result.tokensAfter > 0 ? result.tokensAfter : null
  if (kept !== null && fitsBelow(kept, before)) await $.store.set(KEPT_KEY, kept)
  const event: CompactEvent = { atMs: atMs ?? (await $.clock.now()), trigger, before, after: null, costUsd: measured, index: flow.points.length, ...(kept !== null ? { kept } : {}), via }
  const withEvent: Flow = { points: flow.points, compactions: [...flow.compactions, event] }
  const after = afterGuess(withEvent, event, before0?.model ?? '', await baseLoad($, flow, before0?.model ?? ''))
  if (after !== null && before > after) {
    gaugeShrink = { from: before, to: after, at: await $.clock.now() }
    $.ui.invalidate('ui.render')
    try {
      $.clock.after(GAUGE_SHRINK_MS, () => {
        gaugeShrink = null
        $.ui.invalidate('ui.render')
      })
    } catch {
    }
  }
  await writeFlow($, withEvent)
  if (mark) mark.isRecorded = true
  await update($, autoDismissed, () => null)
  if (parts) trackedUsd += parts.usd
  await addCompactStep($, parts, before)
}

async function catchMissedCompact($: EngineInterface, engineTokens: number | undefined, startedAt: number): Promise<void> {
  const phase = await logicPhase($)
  const flow = await readFlow($)
  const last = flow.points[flow.points.length - 1]
  const r = judgeMeasure(
    { suspect: suspectCompact, engineHadTokens, startedAtSeen, missed: missedCompact },
    { engineTokens, startedAt, isBusy: phase === 'compacting' || phase === 'tidying', last: last ? { atMs: last.atMs, ctx: last.ctx } : null, hasCompactSince: compactSince(flow) !== null },
  )
  suspectCompact = r.st.suspect
  engineHadTokens = r.st.engineHadTokens
  startedAtSeen = r.st.startedAtSeen
  missedCompact = r.st.missed
  const next = r.next
  if (next.do === 'missed') {
    await recordCompaction($, next.missed.trigger, next.missed.result, 'catch')
    await noteCompact($, `compact the hook did not see (${next.missed.trigger}) — recorded from .catch`)
    return
  }
  if (next.do !== 'look') return
  const b = await findBoundary($, next.since)
  if (b !== null) {
    if (await recordBoundary($, b, next.before, 'boundary')) await noteCompact($, `compact the hook did not see — engine context went empty after ${next.before}, the transcript has its boundary`)
    return
  }
  suspectCompact = { before: next.before, atMs: await $.clock.now(), since: next.since, checks: 0 }
  await noteCompact($, `engine context went empty after ${next.before} — a compact if the transcript shows one or the next request is smaller`)
}

async function findBoundary($: EngineInterface, sinceMs: number): Promise<Boundary | null> {
  try {
    const path = await transcriptPath($)
    const own = await $.session.id()
    if ((await $.fs.stat(path)).size <= READ_LIMIT) return lastBoundaryAfter(await $.fs.read(path), own, sinceMs)
    const ran = await $.process.run(['node', `${$.plugin.root}/tools/last-compact.mjs`, path, own, String(sinceMs)], { timeoutMs: 20_000 })
    if (ran.exitCode !== 0) await noteCompact($, `could not read the transcript for a boundary — node exit ${ran.exitCode} ${ran.stderr.trim().slice(0, 120)}`)
    const out = ran.exitCode === 0 ? ran.stdout.trim() : '-'
    if (out === '-' || out === '') return null
    const b = JSON.parse(out) as Boundary
    return typeof b.atMs === 'number' && b.atMs > sinceMs ? b : null
  } catch (err) {
    await noteCompact($, `could not read the transcript for a boundary — ${String(err).slice(0, 120)}`)
    return null
  }
}

let isRecordingMissed = false

async function recordMissedOnce($: EngineInterface, trigger: string, result: CompactResultLike, atMs: number, via: string): Promise<boolean> {
  if (isRecordingMissed) return false
  isRecordingMissed = true
  try {
    if (compactSince(await readFlow($)) !== null) return false
    await recordCompaction($, trigger, result, via, undefined, atMs)
    return true
  } finally {
    isRecordingMissed = false
  }
}

function recordBoundary($: EngineInterface, b: Boundary, before: number, via: string): Promise<boolean> {
  return recordMissedOnce($, b.trigger, { tokensBefore: b.pre > 0 ? b.pre : before, ...(b.post !== undefined ? { tokensAfter: b.post } : {}) }, b.atMs, via)
}

async function settleSuspect($: EngineInterface, ctx: number): Promise<void> {
  const s = suspectCompact
  if (s === null) return
  suspectCompact = null
  const verdict = judgeRequest(s, isRecordingMissed, ctx)
  if (verdict === 'not-shrunk') await noteCompact($, `not a compact — engine context went empty but the next request is ${ctx} (before ${s.before})`)
  if (verdict !== 'shrink') return
  await recordCompaction($, 'manual', { tokensBefore: s.before }, 'shrink', undefined, s.atMs)
  await noteCompact($, `compact the hook did not see — engine context went empty after ${s.before}, next request ${ctx}`)
}

async function watchCompact($: EngineInterface): Promise<void> {
  const s = suspectCompact
  if (s !== null && s.checks < BOUNDARY_CHECKS) {
    s.checks += 1
    const b = await findBoundary($, s.since)
    if (b !== null && suspectCompact === s && (await recordBoundary($, b, s.before, 'watch'))) {
      await noteCompact($, `compact the hook did not see — the transcript has its boundary (look ${s.checks})`)
      await refreshUsage($, { categories: false, pushHistory: false })
      return
    }
    if (b === null && s.checks === BOUNDARY_CHECKS && suspectCompact === s) await noteCompact($, `no boundary after ${BOUNDARY_CHECKS} looks — the next request decides`)
  }
  if (missedCompact === null) {
    if (!engineHadTokens) return
    const tokens = (await $.session.usage()).context.tokens
    if (typeof tokens === 'number' && tokens > 0) return
  }
  await refreshUsage($, { categories: false, pushHistory: false })
}

async function syncCompactSteps($: EngineInterface): Promise<void> {
  const list = await read($, compactions)
  if (list.length === 0) return
  const turns = await read($, turnSummaries)
  const next = turns.map(t => {
    const details = t.details ? syncCompactAfter(t.details, list) : undefined
    return details === t.details ? t : { ...t, details }
  })
  if (next.some((t, i) => t !== turns[i])) await updateTurns($, () => next)
  await update($, live, prev => {
    if (!prev) return prev
    const details = syncCompactAfter(prev.details, list)
    return details === prev.details ? prev : { ...prev, details }
  })
}

async function measureFixed($: EngineInterface, atMs: number, read: number): Promise<void> {
  const bd = (await $.session.usage({ breakdown: 'summary' })).context.breakdown
  if (!bd) return
  let memory = 0
  for (const f of bd.memoryFiles ?? []) memory += await $.fs.read(f.path).then(text => fitTokens(String(text)), () => f.tokens)
  const flow = await readFlow($)
  const c = flow.compactions.find(x => x.atMs === atMs)
  const p = c ? flow.points[c.index] : undefined
  const fixed = c && p && c.fixed === undefined ? fixedOf(c, p, read, memory + (bd.skills?.tokens ?? 0)) : null
  if (fixed === null) return
  await writeFlow($, { ...flow, compactions: flow.compactions.map(x => (x === c ? { ...x, fixed } : x)) })
  await $.store.set(FIXED_KEY, { model: p?.model ? modelKey(p.model) : '', tokens: fixed }).catch(() => {})
  $.ui.invalidate('ui.render')
}

async function storedFixed($: EngineInterface): Promise<FixedStored | null> {
  try {
    const v = (await $.store.get(FIXED_KEY)) as Partial<FixedStored> | undefined
    return v && typeof v.tokens === 'number' && Number.isFinite(v.tokens) && v.tokens > 0 ? { model: typeof v.model === 'string' ? v.model : '', tokens: v.tokens } : null
  } catch {
    return null
  }
}

async function storedShared($: EngineInterface): Promise<Record<string, number>> {
  try {
    const v = (await $.store.get(SHARED_KEY)) as Record<string, unknown> | undefined
    if (!v || typeof v !== 'object') return {}
    return Object.fromEntries(Object.entries(v).filter((e): e is [string, number] => typeof e[1] === 'number' && Number.isFinite(e[1]) && e[1] > 0))
  } catch {
    return {}
  }
}

async function saveShared($: EngineInterface, before: Flow, after: Flow, model: string): Promise<void> {
  const key = modelKey(model)
  const v = after.shared?.[key]
  if (v === undefined || v <= 0 || v === before.shared?.[key]) return
  await $.store.set(SHARED_KEY, { ...(await storedShared($)), [key]: v }).catch(() => {})
}

async function fillCompactAfter($: EngineInterface, after: number): Promise<void> {
  const fill = (details: readonly StepDetail[]) =>
    details.map(d => (d.compact?.after === null ? { ...d, compact: { ...d.compact, after } } : d))
  const isEmpty = (details: readonly StepDetail[] | undefined) => (details ?? []).some(d => d.compact?.after === null)
  await update($, live, prev => (prev && isEmpty(prev.details) ? { ...prev, details: fill(prev.details) } : prev))
  await updateTurns($, list => {
    const i = list.findLastIndex(s => isEmpty(s.details))
    if (i < 0) return list
    const s = list[i]!
    return [...list.slice(0, i), { ...s, details: fill(s.details ?? []) }, ...list.slice(i + 1)]
  })
}

let ultraScan: { path: string; size: number; isOn: boolean } | null = null

async function ultraNow($: EngineInterface): Promise<boolean> {
  const path = await transcriptPath($)
  const size = (await $.fs.stat(path)).size
  const prev = ultraScan && ultraScan.path === path && ultraScan.size <= size ? ultraScan : null
  if (prev && prev.size === size) return prev.isOn
  let isOn: boolean
  if (size <= READ_LIMIT) isOn = ultraStateOf(await $.fs.read(path)) ?? false
  else {
    const ran = await $.process.run(['node', `${$.plugin.root}/tools/scan-transcript.mjs`, path, '--ultra', String(prev?.size ?? 0)], { timeoutMs: 60_000 })
    if (ran.exitCode !== 0) return prev?.isOn ?? false
    const v = ran.stdout.trim()
    isOn = v === 'on' ? true : v === 'off' ? false : (prev?.isOn ?? false)
  }
  ultraScan = { path, size, isOn }
  return isOn
}

let ultraTurn: { turnId: string; isOn: boolean } | null = null

async function watchUltra($: EngineInterface, turnId: string): Promise<void> {
  const isOn = await ultraNow($)
  ultraTurn = { turnId, isOn }
  if (isOn) await update($, live, prev => (prev && prev.turnId === turnId && !prev.ultra ? { ...prev, ultra: true as const } : prev))
}

async function markUltra($: EngineInterface, turnId: string): Promise<void> {
  if (!(await ultraNow($))) return
  await updateTurns($, list => list.map(t => (t.turnId === turnId ? { ...t, ultra: true as const } : t)))
}

async function cellScope($: EngineInterface, surface: string, cell: { toolIds?: readonly (string | undefined)[]; text?: string }): Promise<string | null> {
  if (surface === 'terminal') return null
  const s = await currentSettings($)
  if (!s.questionHover || slimViewOf(s).chip === 'off') return null
  return cellScopeOf(await read($, cellScopes), cell)
}

async function closeTurn($: EngineInterface, text: string, isAborted = false): Promise<void> {
  const now = await read($, live)
  await update($, live, () => null)
  if (!now || (now.steps === 0 && !isAborted)) return
  const measured = await read($, usage)
  const split = effortSplit(now.outputByEffort)
  const summary: TurnSummary = {
    tail: tailOf(text),
    steps: now.steps,
    cost: now.cost,
    ...(now.appUsd ? { appUsd: now.appUsd } : {}),
    ...(now.advisorUsd ? { advisorUsd: now.advisorUsd, advisorCalls: now.advisorCalls ?? 1 } : {}),
    ...(now.rewriteUsd ? { rewriteUsd: now.rewriteUsd, ...(now.rewriteWhy ? { rewriteWhy: now.rewriteWhy } : {}) } : {}),
    prompt: now.prompt,
    atMs: await $.clock.now(),
    contextTokens: measured?.contextTokens ?? (now.contextTokens || null),
    details: now.details,
    ...(now.model ? { model: now.model } : {}),
    ...(now.effort ? { effort: now.effort } : {}),
    ...(now.switchedFrom ? { switchedFrom: now.switchedFrom } : {}),
    ...(now.switches ? { switches: now.switches } : {}),
    ...(split ? { outputByEffort: split } : {}),
    ...(now.ultra ? { ultra: true as const } : {}),
    turnId: now.turnId,
    ...(isAborted ? { aborted: true as const } : {}),
  }
  await updateTurns($, list => [...list, summary])
  const cells = liveCells?.turnId === now.turnId ? liveCells : null
  liveCells = null
  if (cells) await update($, cellScopes, prev => withCellScopes(prev, cells, questionScope(summary.atMs)))
  if (!now.ultra) void markUltra($, now.turnId).catch(() => {})
}

async function startCompacting($: EngineInterface, kind: string): Promise<void> {
  await update($, compactKind, () => kind)
  await update($, compactPhase, () => 'compacting')
}

let compactLive = 0
let ownCompactKind: string | null = null

async function logicPhase($: EngineInterface) {
  const phase = await read($, compactPhase)
  return phase === 'idle' && compactLive > 0 ? 'compacting' : phase
}

async function healCompacting($: EngineInterface, why: string, force = false): Promise<void> {
  if ((await read($, compactPhase)) !== 'compacting') return
  if (!force && compactLive > 0) return
  await update($, compactPhase, () => 'idle')
  await noteCompact($, `"compacting" was left with no compact running — cleared (${why})`)
}

async function compactNow($: EngineInterface, args = '', kind?: string): Promise<boolean> {
  await update($, isConfirmingCompact, () => false)
  const ownKind = kind ?? (args === compactKeep(await currentSettings($)) ? kindTidy() : kindDirect())
  await startCompacting($, ownKind)
  const startMs = await $.clock.now()
  const countBefore = (await read($, compactions)).length
  let isDone = true
  compactLive++
  ownCompactKind = ownKind
  try {
    await $.command.run(args ? { command: 'compact', args } : { command: 'compact' })
  } catch (err) {
    isDone = false
    $.ui.toast(L(`컴팩트 실패: ${String(err)}`, `Compact failed: ${String(err)}`))
  } finally {
    compactLive--
    if (ownCompactKind === ownKind) ownCompactKind = null
    await update($, compactPhase, () => 'idle')
  }
  await refreshUsage($, { categories: false, pushHistory: false, line: true }).catch(() => {})
  if (isDone) await confirmOwnCompact($, startMs, countBefore).catch(err => log($, `own compact check failed — ${String(err)}`))
  return isDone
}

async function confirmOwnCompact($: EngineInterface, startMs: number, countBefore: number): Promise<void> {
  if ((await read($, compactions)).length > countBefore) return
  const s = suspectCompact
  const b = await findBoundary($, startMs)
  const verdict = judgeOwn(b !== null, s !== null && suspectCompact === s ? s : null)
  let how: string
  if (verdict === 'boundary' && b !== null) {
    if (!(await recordBoundary($, b, (await read($, flowPoints)).at(-1)?.ctx ?? 0, 'own-boundary'))) return
    how = 'the transcript has its boundary'
  } else if (verdict === 'empty' && s !== null) {
    if (!(await recordMissedOnce($, 'manual', { tokensBefore: s.before }, s.atMs, 'own-empty'))) return
    how = `engine context went empty after ${s.before}`
  } else {
    await noteCompact($, 'our /compact finished but shows no compact (engine context still there, no boundary)')
    return
  }
  await noteCompact($, `our /compact — the hook did not see it, ${how}`)
  await refreshUsage($, { categories: false, pushHistory: false })
}

async function clearNow($: EngineInterface): Promise<void> {
  await update($, isConfirmingCompact, () => false)
  await update($, isAskingClear, () => false)
  idleSummary = null
  try {
    await $.command.run({ command: 'clear' })
  } catch (err) {
    $.ui.toast(L(`클리어하지 못했습니다(${String(err)}). 입력창에 /clear 를 직접 치세요`, `Clear failed (${String(err)}). Type /clear in the prompt`))
  }
}

async function tidyThenCompact($: EngineInterface): Promise<void> {
  await update($, isConfirmingCompact, () => false)
  await update($, compactKind, () => '')
  await update($, compactPhase, () => 'tidying')
  try {
    await $.prompt.submit({ text: tidyPrompt(tidyBody(await currentSettings($))) })
  } catch (err) {
    await update($, compactPhase, () => 'idle')
    $.ui.toast(L(`저장 요청 실패: ${String(err)}`, `Save request failed: ${String(err)}`))
  }
}

async function tidyThenClear($: EngineInterface): Promise<void> {
  await update($, isConfirmingCompact, () => false)
  await update($, isAskingClear, () => false)
  clearSaveTurn = null
  await update($, compactKind, () => kindClearSave())
  await update($, compactPhase, () => 'tidying')
  try {
    await $.prompt.submit({ text: clearSavePrompt() })
  } catch (err) {
    await update($, compactPhase, () => 'idle')
    $.ui.toast(L(`저장 요청 실패: ${String(err)}`, `Save request failed: ${String(err)}`))
  }
}

let clearSaveTurn: string | null = null

async function endClearSave($: EngineInterface, e: { turnId: string; reason: string; answer: string }): Promise<void> {
  const isOurs = clearSaveTurn !== null && e.turnId === clearSaveTurn
  clearSaveTurn = null
  if (!isOurs) {
    await update($, compactPhase, () => 'idle')
    $.ui.toast(L('저장 턴을 알아보지 못해 대화를 지우지 않았습니다', 'Did not clear — the save turn was not recognized'))
    return
  }
  const verdict = clearVerdict(e.reason, e.answer)
  if (verdict === 'go') {
    await update($, compactPhase, () => 'idle')
    $.ui.toast(L('저장을 마쳐 대화를 지웁니다. 남긴 것은 메모리 · 작업 기록에 있습니다', 'Saved — clearing the conversation. What was kept is in memory and work notes'))
    $.clock.after(300, () => void clearNow($))
    return
  }
  await update($, compactPhase, () => (verdict === 'hold' ? 'held' : 'idle'))
  $.ui.toast(
    verdict === 'hold'
      ? L('세션이 지금은 지우지 않는 게 맞다고 답했습니다. 이유는 답에 있습니다', 'The session answered that it should not clear now. The reason is in the answer')
      : verdict === 'stopped'
        ? L('저장이 끝나지 않아 대화를 지우지 않았습니다', 'Did not clear — the save did not finish')
        : L(`답 끝 줄에 ${markClearGo()} 표시가 없어 대화를 지우지 않았습니다`, `Did not clear — the last line of the answer has no ${markClearGo()} mark`),
  )
}

let otherAt = 0
let autoCompacting: number | null = null
let autoSaveTurn: string | null = null

async function autoNow($: EngineInterface): Promise<AutoState> {
  return (await read($, auto)) ?? freshAuto(false, await $.clock.now())
}

async function setAuto($: EngineInterface, fn: (a: AutoState) => AutoState): Promise<boolean> {
  const nowMs = await $.clock.now()
  const box: { next: AutoState | null } = { next: null }
  await update($, auto, prev => {
    const cur = prev ?? freshAuto(false, nowMs)
    const out = fn(cur)
    if (out === cur) return prev
    box.next = { ...out, atMs: nowMs }
    return box.next
  })
  const saved = box.next
  if (saved === null) return false
  void (async () => $.store.set(autoKey(await $.session.id()), saved))().catch(() => {})
  return true
}

async function loadAuto($: EngineInterface, isInteractive = true): Promise<void> {
  if ((await read($, auto)) !== null) return
  const nowMs = await $.clock.now()
  const stored = autoFromStore(await $.store.get(autoKey(await $.session.id())).catch(() => undefined), nowMs)
  let isOn = isInteractive && (await currentSettings($)).autoNew === true
  await update($, auto, prev => prev ?? stored ?? freshAuto(isOn, nowMs))
}


async function isSmallWindow($: EngineInterface, z: AutoZone): Promise<boolean> {
  const below = await smallBelowNow($)
  return below !== null && z.start < below
}

async function smallBelowNow($: EngineInterface): Promise<number | null> {
  const opt = await read($, optimal)
  const after = opt?.inputs?.after ?? null
  return after !== null && opt?.src.after !== 'guess' && engineAutoNow().isKnown ? after * LITTLE_SHRINK : null
}

async function zoneNow($: EngineInterface): Promise<AutoZone> {
  const z = autoZoneFor(autoCompactAt(), (await currentSettings($)).autoPick, await smallBelowNow($))
  return z
}

let engineChange: EngineChange | null = null
let enginePending = false
let engineWait: { value: number | 'auto' } | null = null
let engineAsk: { model: string; value: number | 'auto'; isUndo: boolean; isSaved?: boolean; line: number; mine: number | null; over: { ctx: number; ago: string }[] } | null = null
let engineFail: { model: string; text: string } | null = null
let windowBusy = false
let canSetWindow = true

async function windowBusyNow($: EngineInterface): Promise<boolean> {
  const phase = await read($, compactPhase)
  windowBusy = phase === 'compacting' || phase === 'tidying'
  return windowBusy
}

function windowBusyToast($: EngineInterface): void {
  $.ui.toast(L('컴팩트 중에는 최대 컨텍스트를 바꿀 수 없습니다 · 끝난 뒤에 다시 바꿉니다', 'The max context cannot be changed while compacting · change it once the compact is done'), { timeoutMs: 8000 })
  $.ui.invalidate('ui.render')
}

function windowPendingToast($: EngineInterface): void {
  $.ui.toast(L('앞서 고른 값을 바꾸는 중입니다 · 끝난 뒤에 다시 고릅니다', 'An earlier change is still in progress · pick again once it is done'))
}

function windowAnswerToast($: EngineInterface): void {
  $.ui.toast(L('답이 도는 중에는 최대 컨텍스트를 바꿀 수 없습니다 · 답이 끝난 뒤에 다시 누릅니다', 'The max context cannot be changed while an answer is running · press again once the answer ends'), { timeoutMs: 8000 })
  $.ui.invalidate('ui.render')
}

async function windowHeld($: EngineInterface): Promise<boolean> {
  if (enginePending) {
    windowPendingToast($)
    return true
  }
  if (await windowBusyNow($)) {
    windowBusyToast($)
    return true
  }
  if ((await read($, live)) !== null) {
    windowAnswerToast($)
    return true
  }
  return false
}

const OTHER_SESSION_MS = 3 * 86_400_000

async function otherSessionsOver($: EngineInterface, key: string, line: number): Promise<{ ctx: number; ago: string }[]> {
  const out: { ctx: number; atMs: number }[] = []
  let nowMs = 0
  try {
    const dir = `${await dataDir($)}/flow`
    const mine = `${await $.session.id()}.json`
    nowMs = await $.clock.now()
    for (const f of await $.fs.list(dir)) {
      if (f.kind !== 'file' || f.name === mine || !f.name.endsWith('.json')) continue
      try {
        const path = `${dir}/${f.name}`
        if (nowMs - (await $.fs.stat(path)).mtimeMs > OTHER_SESSION_MS) continue
        const flow = parseFlowFile(await $.fs.read(path))
        const last = flow?.points[flow.points.length - 1]
        const ctx = flow ? lastCtxOf(flow) : null
        if (!last || ctx === null || ctx < line || !last.model || modelKey(last.model) !== key) continue
        out.push({ ctx, atMs: last.atMs })
      } catch {
      }
    }
  } catch {
    return []
  }
  return out.sort((a, b) => b.ctx - a.ctx).map(o => ({ ctx: o.ctx, ago: agoText(o.atMs, nowMs) }))
}

async function lowerAskOf($: EngineInterface, model: string, value: number | 'auto', before: EngineAuto, isWarned: boolean, isMineOnly = false): Promise<{ line: number; mine: number | null; over: { ctx: number; ago: string }[] } | null> {
  const key = model ? modelKey(model) : ''
  if (key === '') return null
  const next = value === 'auto' ? (baseWindowFrom((await currentSettings($)).engineSeen[key], engineNow, true)?.window ?? ruleWindowOf(AUTO_400K_FROM)!) : value
  if (next >= before.window) return null
  const line = engineLineOf(next)
  const ctx = (await read($, usage))?.contextTokens
  const mine = typeof ctx === 'number' && ctx >= line ? ctx : null
  const over = isMineOnly ? [] : await otherSessionsOver($, key, line)
  if (over.length === 0 && (mine === null || isWarned)) return null
  return { line, mine, over }
}

let engineDraft: { model: string; value: number } | null = null
let sliderRev = 0
let sliderFault = false
const SLIDER_KEY = 'engine-window-slider'

let sliderModel = ''
const wantNoticed = new Set<string>()

let setTarget = ''
let setDraft: { target: string; value: number; model: string } | null = null
let setRev = 0
const SET_SLIDER_KEY = 'engine-set-slider'

function dropSetDraft(): void {
  setDraft = null
  setRev += 1
}

function dropEngineDraft(): void {
  engineDraft = null
  sliderRev += 1
}

let otherWindows: { id: string; size: number | 'auto' | null }[] = []
let otherWindowsAt = 0
let otherWindowsOk = false
let topWindow: number | null = null
const OTHER_WINDOWS_MS = 5_000

async function readOtherWindows($: EngineInterface): Promise<void> {
  try {
    const nowMs = await $.clock.now()
    if (otherWindowsAt > 0 && nowMs - otherWindowsAt < OTHER_WINDOWS_MS) return
    otherWindowsAt = nowMs
    const j = JSON.parse(await $.fs.read(`${await claudeHome($)}/settings.json`)) as { autoCompactWindow?: unknown; modelSettings?: Record<string, { autoCompactWindow?: unknown } | null> } | null
    const sizeOf = (w: unknown): number | 'auto' | null =>
      w === 'auto' ? ('auto' as const) : typeof w === 'number' && Number.isFinite(w) && w > 0 ? w : typeof w === 'string' && /^\d+$/.test(w) ? Number(w) : null
    const out: { id: string; size: number | 'auto' | null }[] = []
    for (const [id, v] of Object.entries(j?.modelSettings ?? {})) out.push({ id, size: sizeOf(v?.autoCompactWindow) })
    const top = sizeOf(j?.autoCompactWindow)
    otherWindows = out
    topWindow = typeof top === 'number' ? top : null
    otherWindowsOk = j !== null && typeof j === 'object'
  } catch {
    otherWindows = []
    topWindow = null
    otherWindowsOk = false
  }
}

function savedWindowOf(key: string): number | 'auto' | null {
  const own = otherWindows.find(o => modelKey(o.id) === key)?.size ?? null
  return own !== null ? own : topWindow
}

let savedStuck = ''
const savedNoticed = new Set<string>()

function savedGapNow(key: string, eng: EngineAuto): number | 'auto' | null {
  if (!canSetWindow || !otherWindowsOk || key === '' || enginePending) return null
  const gap = savedGapOf(savedWindowOf(key), eng, contextWindowNow())
  return gap === null || savedStuck === `${key}|${gap}|${eng.source}|${eng.window}` ? null : gap
}

async function applySaved($: EngineInterface): Promise<void> {
  const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
  const key = model ? modelKey(model) : ''
  otherWindowsAt = 0
  await readOtherWindows($)
  await readEngineLine($)
  const gap = wantNow((await currentSettings($)).engineWant[key], engineAutoNow()) === null ? savedGapNow(key, engineAutoNow()) : null
  if (gap === null) {
    $.ui.invalidate('ui.render')
    return
  }
  if (await windowHeld($)) return
  dropEngineDraft()
  await setEngineWindow($, gap, { isSaved: true })
}

const AUTO_SYNC_AFTER_MS = 1_000
let autoSyncTried = ''
let autoSyncBusy = false

async function autoSyncSaved($: EngineInterface): Promise<boolean> {
  if (autoSyncBusy || !canSetWindow || enginePending || engineDraft !== null || setDraft !== null || engineAsk !== null || mainTurn !== null) return false
  autoSyncBusy = true
  try {
    if (!(await $.session.surfaces().catch(() => [] as string[])).includes('desktop')) return false
    const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
    const key = model ? modelKey(model) : ''
    if (key === '') return false
    otherWindowsAt = 0
    await readOtherWindows($)
    await readEngineLine($)
    const eng = engineAutoNow()
    if (wantNow((await currentSettings($)).engineWant[key], eng) !== null) return false
    const gap = savedGapNow(key, eng)
    if (typeof gap !== 'number' || gap <= eng.window) return false
    if ((await windowBusyNow($)) || (await read($, live)) !== null || engineDraft !== null || setDraft !== null) return false
    if ((await read($, auto))?.chain || (await hasDraft($))) return false
    const mark = `${key}|${gap}|${eng.source}|${eng.window}`
    if (autoSyncTried === mark) return false
    autoSyncTried = mark
    await setEngineWindow($, gap, { isAuto: true })
    return true
  } catch (err) {
    log($, `saved auto sync failed — ${String(err)}`)
    return false
  } finally {
    autoSyncBusy = false
  }
}

async function savedTick($: EngineInterface, model: string): Promise<void> {
  const key = model ? modelKey(model) : ''
  const nowModel = (await read($, usage))?.model ?? ''
  if (key === '' || (nowModel !== '' && modelKey(nowModel) !== key)) return
  otherWindowsAt = 0
  await readOtherWindows($)
  await readEngineLine($)
  const eng = engineAutoNow()
  if (wantNow((await currentSettings($)).engineWant[key], eng) !== null) return
  const gap = savedGapNow(key, eng)
  if (typeof gap === 'number' && gap > eng.window && (await autoSyncSaved($))) return
  const mark = `${key}|${gap}`
  if (gap === null || savedNoticed.has(mark)) return
  savedNoticed.add(mark)
  const text = gap === 'auto' ? L('기본값', 'the default') : fmtTokens(gap)
  $.ui.toast(
    L(
      `${modelName(model)} 의 저장된 최대 컨텍스트(${text})가 이 세션(${fmtTokens(eng.window)})에 안 걸려 있습니다 · 현황 › 컴팩트에서 [적용]`,
      `The saved max context for ${modelName(model)} (${text}) is not in effect in this session (${fmtTokens(eng.window)}) · press Apply in Overview › Compact`,
    ),
    { timeoutMs: 8000 },
  )
  $.ui.invalidate('ui.render')
}

const seenMemo = new Map<string, string>()
let seenOk = true

async function seenTick($: EngineInterface, total: number | undefined, model: string | undefined): Promise<void> {
  if (!seenOk) return
  const eng = engineAutoNow()
  if (!eng.isKnown || !eng.isOn || eng.source !== 'auto' || engineWindowIsGuess()) return
  if (typeof total !== 'number' || !Number.isFinite(total) || total >= SEEN_CTX_MAX) return
  const ver = engineNow
  const key = typeof model === 'string' ? modelKey(model) : ''
  const mark = `${ver}:${eng.window}`
  if (ver === null || key === '' || seenMemo.get(key) === mark) return
  if (((await read($, settings)) ?? null) === null) return
  let raw: unknown
  try {
    raw = await $.store.get(SETTINGS_KEY)
  } catch {
    return
  }
  if (raw === undefined || raw === null) return
  const s = normalizeSettings(raw)
  seenMemo.set(key, mark)
  const had = s.engineSeen[key]
  if (had !== undefined && had.window === eng.window && had.engine === ver) return
  await saveSettings($, { ...s, engineSeen: { ...s.engineSeen, [key]: { window: eng.window, engine: ver } } })
}

async function setAllWindows($: EngineInterface, value: number | 'auto', isWarned = false): Promise<void> {
  if (await windowHeld($)) return
  const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
  const key = model ? modelKey(model) : ''
  otherWindowsAt = 0
  await readOtherWindows($)
  const s = await currentSettings($)
  const ids = [...new Set([...CURRENT_MODELS, ...otherWindows.map(o => modelKey(o.id)), ...Object.keys(s.engineWant)])].filter(id => id !== '' && id !== key)
  const next = { ...s.engineWant }
  for (const id of ids) {
    const saved = savedWindowOf(id)
    const isSame = value === 'auto' ? saved === null || saved === 'auto' : saved === value
    if (isSame) delete next[id]
    else next[id] = value
  }
  if (key !== '') delete next[key]
  await saveSettings($, { ...s, engineWant: next })
  dropEngineDraft()
  $.ui.invalidate('ui.render')
  await setEngineWindow($, typeof value === 'number' ? Math.min(value, contextWindowNow()) : value, { isWarned })
}

async function autoInfoOf($: EngineInterface): Promise<AutoPaneInfo> {
  const z = await zoneNow($)
  const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
  await readOtherWindows($)
  const s = await currentSettings($)
  const modelId = model ? modelKey(model) : ''
  sliderModel = model
  if (engineDraft !== null && engineDraft.model !== model) dropEngineDraft()
  const eng = engineAutoNow()
  const savedOf = savedWindowOf
  const baseOf = (id: string) => baseWindowFrom(s.engineSeen[id], engineNow, CURRENT_MODELS.includes(id))
  const want = wantNow(s.engineWant[modelId], eng)
  if (engineAsk !== null && engineAsk.model !== model) engineAsk = null
  const ids = [...new Set([...CURRENT_MODELS, ...otherWindows.map(o => modelKey(o.id)), ...Object.keys(s.engineWant)])].filter(id => id !== '' && id !== modelId)
  if (setTarget !== '' && setTarget !== 'all' && !ids.includes(setTarget)) {
    setTarget = ''
    dropSetDraft()
  }
  if (setDraft !== null && (setDraft.target !== setTarget || setDraft.model !== model)) dropSetDraft()
  return {
    isOn: isAutoActive(await read($, auto)),
    isNewOn: s.autoNew === true,
    zone: { start: z.start, end: z.end, margin: z.margin },
    zoneHow: z.how ?? 'base',
    pick: s.autoPick,
    isSmall: await isSmallWindow($, z),
    margin: z.margin,
    engine: eng,
    model: model ? modelName(model) : L('이 모델', 'this model'),
    modelId,
    models: ids.map(id => {
      const b = baseOf(id)
      return { id, name: modelName(id), saved: savedOf(id), want: s.engineWant[id] ?? null, base: b?.window ?? null, ...(b?.isGuess ? { baseGuess: true } : {}) }
    }),
    isGuess: engineWindowIsGuess(),
    want,
    savedGap: want === null ? savedGapNow(modelId, eng) : null,
    smallBelow: await smallBelowNow($),
    windows: engineWindows(),
    canSet: canSetWindow,
    isPending: enginePending,
    wait: engineWait,
    isBusy: await windowBusyNow($),
    isAnswering: (await read($, live)) !== null,
    fail: engineFail !== null && engineFail.model === model ? engineFail.text : null,
    change: engineChange !== null && engineChange.model === model ? engineChange : null,
    ask: engineAsk !== null ? { value: engineAsk.value, line: engineAsk.line, mine: engineAsk.mine, over: engineAsk.over } : null,
    baseNow: eng.source !== 'settings' ? eng.window : (baseOf(modelId)?.window ?? null),
    draft: engineDraft?.value ?? null,
    rev: sliderRev,
    canSlide: !sliderFault,
    setTarget,
    setDraft: setDraft?.value ?? null,
    setRev,
  }
}

function takeSetSlide($: EngineInterface, data: unknown): void {
  const posted = data !== null && typeof data === 'object' ? (data as { slide?: unknown }).slide : undefined
  const eng = engineAutoNow()
  const isBlocked = windowBusy && (setTarget === '' || setTarget === 'all')
  const isOpen = !enginePending && !isBlocked && eng.isOn && eng.source !== 'env' && canSetWindow && !sliderFault
  const value = !isOpen ? null : setTarget === '' ? snapEngineWindow(posted) : snapWindowTo(posted, ENGINE_WINDOWS[ENGINE_WINDOWS.length - 1]!)
  if (value === null || value !== posted) setRev += 1
  if (value !== null) {
    engineFail = null
    engineAsk = null
    setDraft = setTarget === '' && eng.window === value ? null : { target: setTarget, value, model: sliderModel }
  }
  $.ui.invalidate('ui.render')
}

async function applySetDraft($: EngineInterface): Promise<void> {
  if (setDraft !== null && (setDraft.target === '' || setDraft.target === 'all') && (await windowHeld($))) return
  const d = setDraft
  dropSetDraft()
  $.ui.invalidate('ui.render')
  if (d === null || d.target !== setTarget) return
  if (d.target === '') return setEngineWindow($, d.value, { isWarned: true })
  if (d.target === 'all') return setAllWindows($, d.value, true)
  await setModelWant($, d.target, d.value)
}

function takeSlide($: EngineInterface, data: unknown): void {
  const posted = data !== null && typeof data === 'object' ? (data as { slide?: unknown }).slide : undefined
  const eng = engineAutoNow()
  const isOpen = !enginePending && !windowBusy && eng.isOn && eng.source !== 'env' && canSetWindow && !sliderFault
  const value = isOpen ? snapEngineWindow(posted) : null
  if (value === null || value !== posted) sliderRev += 1
  if (value !== null) {
    engineFail = null
    engineAsk = null
    engineDraft = eng.window === value ? null : { model: sliderModel, value }
  }
  $.ui.invalidate('ui.render')
}

function wantNow(w: number | 'auto' | undefined, eng: EngineAuto): number | 'auto' | null {
  if (w === undefined || !eng.isOn || eng.source === 'env') return null
  if (w === 'auto') return eng.source === 'settings' ? 'auto' : null
  const v = Math.min(w, contextWindowNow())
  return eng.source === 'settings' && eng.window === v ? null : v
}

async function dropWant($: EngineInterface, model: string): Promise<void> {
  const key = model ? modelKey(model) : ''
  const s = await currentSettings($)
  if (key === '' || s.engineWant[key] === undefined) return
  const next = { ...s.engineWant }
  delete next[key]
  await saveSettings($, { ...s, engineWant: next })
  $.ui.invalidate('ui.render')
}

async function setModelWant($: EngineInterface, id: string, value: number | 'auto' | null): Promise<void> {
  const key = modelKey(id)
  if (key === '') return
  const s = await currentSettings($)
  const saved = savedWindowOf(key)
  const isSame = value === null || (value === 'auto' ? saved === null || saved === 'auto' : saved === value)
  const next = { ...s.engineWant }
  if (isSame) delete next[key]
  else next[key] = value
  await saveSettings($, { ...s, engineWant: next })
  $.ui.invalidate('ui.render')
}

async function applyWant($: EngineInterface): Promise<void> {
  const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
  const w = wantNow((await currentSettings($)).engineWant[model ? modelKey(model) : ''], engineAutoNow())
  if (w === null) return wantTick($)
  if (await windowHeld($)) return
  dropEngineDraft()
  await setEngineWindow($, w)
  await wantTick($)
}

async function wantTick($: EngineInterface): Promise<void> {
  const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
  const key = model ? modelKey(model) : ''
  const want = (await currentSettings($)).engineWant[key]
  const eng = engineAutoNow()
  if (key === '' || want === undefined || !eng.isKnown || !eng.isOn || eng.source === 'env') return
  const left = wantNow(want, eng)
  if (left === null) return dropWant($, model)
  if (wantNoticed.has(key)) return
  wantNoticed.add(key)
  const text = left === 'auto' ? L('기본값', 'the default') : fmtTokens(left)
  $.ui.toast(L(`${modelName(model)} 의 최대 컨텍스트에 정해 둔 값이 있습니다(${text}) · 현황 › 컴팩트에서 [적용]`, `A max context value is waiting for ${modelName(model)} (${text}) · press Apply in Overview › Compact`), { timeoutMs: 8000 })
}

async function applyEngineDraft($: EngineInterface): Promise<void> {
  if (engineDraft !== null && (await windowHeld($))) return
  const d = engineDraft
  dropEngineDraft()
  $.ui.invalidate('ui.render')
  if (d === null) return
  const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
  if (d.model !== model) {
    $.ui.toast(L('모델이 바뀌어 적용하지 않았습니다 · 바를 다시 놓아 주세요', 'The model changed, so nothing was applied · set the bar again'), { timeoutMs: 8000 })
    return
  }
  await setEngineWindow($, d.value, { isWarned: true })
}

async function confirmEngineAsk($: EngineInterface): Promise<void> {
  const a = engineAsk
  if (a === null) return
  if (await windowHeld($)) return
  engineAsk = null
  $.ui.invalidate('ui.render')
  const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
  if (a.model !== model) {
    $.ui.toast(L('모델이 바뀌어 적용하지 않았습니다 · 값을 다시 정해 주세요', 'The model changed, so nothing was applied · set the value again'), { timeoutMs: 8000 })
    return
  }
  await setEngineWindow($, a.value, { isUndo: a.isUndo, isSure: true, ...(a.isSaved ? { isSaved: true } : {}) })
}

async function setEngineWindow($: EngineInterface, value: number | 'auto', opts: { isUndo?: boolean; isSure?: boolean; isWarned?: boolean; isSaved?: boolean; isAuto?: boolean } = {}): Promise<void> {
  const isUndo = opts.isUndo === true
  const isSaved = opts.isSaved === true || opts.isAuto === true
  const isAuto = opts.isAuto === true
  otherWindowsAt = 0
  const held = engineAutoNow()
  if (held.source === 'env' || !held.isOn) return
  if (enginePending) return windowPendingToast($)
  const isBusy = await windowBusyNow($)
  const isAnswering = !isBusy && (await read($, live)) !== null
  if ((isBusy || isAnswering) && (held.source === 'settings' ? held.window : 'auto') === value) return
  if (isBusy) return windowBusyToast($)
  if (isAnswering) return windowAnswerToast($)
  await readEngineLine($)
  const before = engineAutoNow()
  if (before.source === 'env' || !before.isOn) return
  const from: number | 'auto' = before.source === 'settings' ? before.window : 'auto'
  if (from === value) {
    $.ui.invalidate('ui.render')
    return
  }
  const model = (await read($, usage))?.model ?? ((await $.session.model().catch(() => '')) || '')
  const name = model ? modelName(model) : L('이 모델', 'this model')
  if (opts.isSure !== true) {
    const ask = await lowerAskOf($, model, value, before, opts.isWarned === true, isSaved)
    if (ask !== null) {
      engineAsk = { model, value, isUndo, ...(isSaved ? { isSaved } : {}), ...ask }
      $.ui.invalidate('ui.render')
      return
    }
  }
  engineAsk = null
  if (enginePending) return
  enginePending = true
  engineFail = null
  engineWait = { value }
  $.ui.invalidate('ui.render')
  let reply = ''
  let isRun = true
  try {
    const out = await $.command.run({ command: 'autocompact', args: value === 'auto' ? 'auto' : String(value) })
    reply = typeof out?.text === 'string' ? out.text : ''
  } catch (err) {
    isRun = false
    canSetWindow = false
    log($, `autocompact command failed — ${String(err)}`)
  } finally {
    enginePending = false
    engineWait = null
  }
  await readEngineLine($)
  otherWindowsAt = 0
  const after = engineAutoNow()
  const isSet = isRun && (value === 'auto' ? after.source !== 'settings' : after.source === 'settings' && after.window === value)
  const key = model ? modelKey(model) : ''
  savedStuck = isSaved && isRun && !isSet ? `${key}|${value}|${after.source}|${after.window}` : ''
  if (isSet) {
    const isRaise = typeof value === 'number' && value > before.window
    engineChange = isUndo || isSaved ? null : { model, from, to: value, ...(isRaise ? { isRaise } : {}) }
    await dropWant($, model)
    $.ui.toast(isAuto && typeof value === 'number' ? savedAutoText(name, value) : isSaved ? savedAppliedText(name, value, after.window) : engineChangeText(name, value, after.window, isUndo, isRaise))
  } else if (isRun) {
    engineFail = { model, text: reply }
    $.ui.toast(L(`최대 컨텍스트를 바꾸지 못했습니다${reply ? ` · ${reply}` : ''}`, `Could not change the auto-compact size${reply ? ` · ${reply}` : ''}`), { timeoutMs: 8000 })
  } else {
    $.ui.toast(L('여기서는 최대 컨텍스트를 바꾸지 못했습니다. Claude 설정의 Auto-compact window 또는 /autocompact 로 바꿉니다', 'Could not change the auto-compact size from here. Use Auto-compact window in Claude settings, or /autocompact'), { timeoutMs: 8000 })
  }
  await applyThresholds($)
  $.ui.invalidate('ui.render')
}

async function enableEngineAuto($: EngineInterface): Promise<void> {
  try {
    const out = await $.config.set({ key: 'autoCompact', value: true })
    if (out.deny !== undefined) $.ui.toast(L(`기본 오토 컴팩트를 켜지 못했습니다 · ${out.deny}`, `Could not turn auto-compact on · ${out.deny}`), { timeoutMs: 8000 })
  } catch (err) {
    log($, `autoCompact set failed — ${String(err)}`)
    $.ui.toast(L('여기서는 기본 오토 컴팩트를 켜지 못했습니다. Claude 설정의 Auto-compact 에서 켭니다', 'Could not turn auto-compact on from here. Turn on Auto-compact in Claude settings'), { timeoutMs: 8000 })
  }
  for (const ms of [500, 1500]) $.clock.after(ms, () => void readEngineLine($))
}

async function setAutoOn($: EngineInterface, isOn: boolean): Promise<void> {
  if (isAutoActive(await read($, auto)) === isOn) return
  await autoEvent($, { type: 'toggle' })
}

async function autoEvent($: EngineInterface, ev: AutoEvent, turnNow: LiveTurn | null = null): Promise<void> {
  const a = await autoNow($)
  const m: AutoMachine = { auto: a, otherAt, compacting: autoCompacting, saveTurn: autoSaveTurn }
  await runAuto($, autoStep(m, ev, await autoFacts($, a)), turnNow)
}

async function autoFacts($: EngineInterface, a: AutoState): Promise<AutoFacts> {
  const nowMs = await $.clock.now()
  const z = await zoneNow($)
  const u = await read($, usage)
  const est = u ? estimateFor(u, nowMs) : null
  const chainAt = a.chain?.atMs
  return {
    nowMs,
    ctx: u ? u.contextTokens : null,
    autoStart: z.start,
    autoEnd: z.end,
    isSmall: await isSmallWindow($, z),
    phase: await logicPhase($),
    loss: u ? autoLossOf(u, (await read($, optimal))?.inputs ?? null, await read($, turnSummaries), nowMs) : null,
    cold: est?.kind === 'cold' ? (est.reason === 'model' ? 'model' : 'cold') : null,
    isLive: (await read($, live)) !== null,
    flowLoaded: await read($, flowLoaded),
    compactedSince: chainAt === undefined ? false : (await read($, compactions)).some(x => x.atMs >= chainAt),
  }
}

async function runAuto($: EngineInterface, actions: readonly AutoAction[], turnNow: LiveTurn | null): Promise<void> {
  for (const x of actions) {
    switch (x.do) {
      case 'set':
        if ((await setAuto($, x.fn)) && x.then) await runAuto($, x.then, turnNow)
        break
      case 'end':
        await autoEnd($)
        break
      case 'otherAt':
        otherAt = x.at
        break
      case 'compacting':
        autoCompacting = x.at
        break
      case 'compactingDone':
        if (autoCompacting === x.at) autoCompacting = null
        break
      case 'saveTurn':
        autoSaveTurn = x.turnId
        break
      case 'toast':
        if (x.note === 'toggle' && (await isVscodeSession($))) break
        $.ui.toast(x.note === 'toggle' ? autoToggleNote(x.isOn === true, await zoneNow($), await currentSettings($), (await read($, usage))?.window) : autoDraftNote(x.note))
        break
      case 'after': {
        const ev = x.ev
        $.clock.after(x.ms, () => void autoEvent($, ev))
        break
      }
      case 'event':
        await autoEvent($, x.ev, turnNow)
        break
      case 'save':
        await autoSave($, x.path)
        break
      case 'abortSave': {
        const turnId = x.turnId
        $.clock.after(0, () =>
          void (async () => {
            await $.turn.abort({ turnId }).catch(err => log($, `auto abort failed — ${String(err)}`))
            await autoSave($, 'mid')
          })(),
        )
        break
      }
      case 'recordSaveTurn':
        if (turnNow) await recordSaveTurn($, turnNow)
        break
      case 'startCompacting':
        await startCompacting($, kindAuto())
        break
      case 'phaseIdle':
        await update($, compactPhase, () => 'idle')
        break
      case 'compactNow':
        try {
          if (await compactNow($, autoCompactKeep(), kindAuto())) await autoEvent($, { type: 'compactDone' })
          else await autoEnd($)
        } finally {
          if (autoCompacting === x.at) autoCompacting = null
        }
        break
      case 'continue':
        try {
          await $.prompt.submit({ text: autoContinuePrompt() })
        } catch (err) {
          log($, `auto continue failed — ${String(err)}`)
          await autoEnd($)
        }
        break
      case 'ifDraft':
        await runAuto($, (await hasDraft($)) ? x.yes : x.no, turnNow)
        break
    }
  }
}

async function autoEnd($: EngineInterface): Promise<void> {
  await setAuto($, a => (a.chain ? { ...a, chain: null } : a))
  if ((await read($, compactPhase)) === 'tidying' && isAutoSaveKind(await read($, compactKind))) await update($, compactPhase, () => 'idle')
}

async function hasDraft($: EngineInterface): Promise<boolean> {
  try {
    return (await $.prompt.read()).text.trim() !== ''
  } catch {
    return false
  }
}

async function autoSave($: EngineInterface, path: 'end' | 'mid'): Promise<void> {
  const z = await zoneNow($)
  const u = await read($, usage)
  const at = await $.clock.now()
  await setAuto($, a => ({ ...a, chain: { path, stage: 'saving', atMs: at, turnId: null, before: u?.contextTokens ?? 0 } }))
  await update($, isConfirmingCompact, () => false)
  await update($, summaryCard, () => false)
  await update($, compactKind, () => kindAutoSave())
  await update($, compactPhase, () => 'tidying')
  try {
    await $.prompt.submit({ text: autoSavePrompt(path, fmtTokens(path === 'mid' ? z.end : z.start)) })
  } catch (err) {
    log($, `auto save failed — ${String(err)}`)
    await autoEnd($)
  }
}

async function toggleExpanded($: EngineInterface, id: number): Promise<void> {
  await update($, expandedTurn, now => (now === id ? null : id))
}

async function dumpObject($: EngineInterface): Promise<Record<string, unknown>> {
  const inst = await installNow($)
  return {
    at: new Date(await $.clock.now()).toISOString(),
    version: await ownVersion($),
    install: inst ? inst.marketplace : (await read($, updateInfo)).devBuild ? 'dev' : 'folder',
    settings: await currentSettings($),
    usageTab: await read($, usageTab),
    paneModeLocal: await read($, paneModeLocal),
    localPane: await read($, localPane),
    expandedTurn: await read($, expandedTurn),
    historyAll: await read($, historyAll),
    effectsAll: await read($, effectsAll),
    flowAll: await read($, flowAll),
    settingsOpen: await read($, settingsOpen),
    previewOpen: await read($, previewOpen),
    answerOpen: await read($, answerOpen),
    usage: await read($, usage),
    live: await read($, live),
    turnSummaries: await read($, turnSummaries),
    turnsOlder: await read($, turnsOlder),
    paneView: await read($, paneView),
    cardsOpen: await read($, cardsOpen),
    compactPhase: await read($, compactPhase),
    compactVia: (await read($, compactions)).slice(-10).map(c => ({ at: new Date(c.atMs).toISOString(), trigger: c.trigger, via: c.via ?? null, before: c.before, after: c.after })),
    compactChecks,
    panes: await $.ui.panes().catch(() => null),
    paneLog,
    ledgerUsd: await ledgerUsd($),
    costBase,
    trackedUsd,
    questionsUsd: (await read($, turnSummaries)).reduce((sum, t) => sum + t.cost.usd, 0) + ((await read($, turnsOlder))?.usd ?? 0) + ((await read($, live))?.cost.usd ?? 0),
  }
}

async function dumpPath($: EngineInterface): Promise<string> {
  return `${await dataDir($)}/debug-${await $.session.id()}.json`
}


async function buildDiagSnap($: EngineInterface, redact: boolean): Promise<void> {
  const raw = await dumpObject($)
  const got = redactDump(raw, redact)
  const { text } = dumpText(got.state)
  const { head, lines } = diagHead(text)
  const turns = Array.isArray(raw.turnSummaries) ? raw.turnSummaries.length : 0
  diagSnap = { text, head, lines, turns, counts: got.counts, samples: got.samples }
}

async function openDiag($: EngineInterface, where: 'drawer' | 'gen'): Promise<void> {
  const cur = await read($, diagCard)
  if (cur.open && cur.where === where) return closeDiag($)
  try {
    await buildDiagSnap($, cur.redact)
  } catch (err) {
    $.ui.toast(L(`진단 내용을 만들지 못했습니다: ${String(err)}`, `Couldn't build the diagnostics: ${String(err)}`))
    return
  }
  await update($, diagCard, prev => ({ ...prev, open: true, where, copiedLines: null, savedPath: null }))
  $.ui.invalidate('ui.render')
}

async function closeDiag($: EngineInterface): Promise<void> {
  await update($, diagCard, prev => ({ ...prev, open: false, copiedLines: null, savedPath: null }))
  diagSnap = null
  $.ui.invalidate('ui.render')
}

async function diagViewOf($: EngineInterface, where: 'drawer' | 'gen'): Promise<DiagView | null> {
  const c = await read($, diagCard)
  if (!c.open || c.where !== where || !diagSnap) return null
  return { where, redact: c.redact, head: diagSnap.head, lines: diagSnap.lines, turns: diagSnap.turns, counts: diagSnap.counts, samples: diagSnap.samples, copiedLines: c.copiedLines, savedPath: c.savedPath }
}

async function setDiagRedact($: EngineInterface, isOn: boolean): Promise<void> {
  await buildDiagSnap($, isOn)
  await update($, diagCard, prev => ({ ...prev, redact: isOn, copiedLines: null, savedPath: null }))
  $.ui.invalidate('ui.render')
}

async function copyDiag($: EngineInterface, surface?: string): Promise<void> {
  if (!diagSnap) await buildDiagSnap($, (await read($, diagCard)).redact)
  const snap = diagSnap!
  let isCopied = false
  try {
    const got = await $.ui.copy({ text: snap.text, ...(surface ? { surface: surface as Parameters<typeof $.ui.copy>[0]['surface'] } : {}) })
    isCopied = got.isCopied
  } catch {
    isCopied = false
  }
  if (isCopied) {
    await update($, diagCard, prev => ({ ...prev, copiedLines: snap.lines }))
    $.ui.toast(L('복사했습니다. 제보 글에 붙여 넣으세요', 'Copied. Paste it into your report'))
  } else {
    $.ui.toast(L('복사하지 못했습니다. [파일로 저장] 으로 만든 파일을 붙여 주세요', "Couldn't copy. Use [Save as file] and attach the file"))
  }
  $.ui.invalidate('ui.render')
}

async function saveDiag($: EngineInterface): Promise<void> {
  if (!diagSnap) await buildDiagSnap($, (await read($, diagCard)).redact)
  const snap = diagSnap!
  try {
    const path = await dumpPath($)
    await $.fs.write(path, `${snap.text}\n`)
    await update($, diagCard, prev => ({ ...prev, savedPath: path }))
    $.ui.toast(L(`진단 파일을 만들었습니다: ${nativePath(path)}. 제보할 때 붙여 주세요`, `Saved a diagnostics file: ${nativePath(path)}. Attach it to your report`), { timeoutMs: HIDDEN_NOTE_MS })
  } catch (err) {
    $.ui.toast(L(`진단 파일을 만들지 못했습니다: ${String(err)}`, `Couldn't save the diagnostics file: ${String(err)}`))
  }
  $.ui.invalidate('ui.render')
}

async function revealDiag($: EngineInterface): Promise<void> {
  const path = (await read($, diagCard)).savedPath
  if (!path) return
  const argvs = revealArgv(path)
  if (argvs.length === 0) {
    $.ui.toast(L('경로에 특수 문자가 있어 폴더를 바로 열 수 없습니다. [경로 복사] 로 경로를 붙여 넣으세요', "The path has special characters, so the folder can't be opened directly. Use [Copy path] and paste it"))
    return
  }
  let why = ''
  for (const argv of argvs) {
    try {
      const ran = await $.process.run(argv, { timeoutMs: 15_000 })
      if (ran.exitCode === 0) return
      why = `${argv[0]} exit ${ran.exitCode}`
    } catch (err) {
      why = String(err)
    }
  }
  $.ui.toast(L(`폴더를 열지 못했습니다(${why}). [경로 복사] 로 경로를 붙여 넣으세요`, `Couldn't open the folder (${why}). Use [Copy path] and paste it`))
}

async function copyDiagPath($: EngineInterface, surface?: string): Promise<void> {
  const path = (await read($, diagCard)).savedPath
  if (!path) return
  let isCopied = false
  try {
    isCopied = (await $.ui.copy({ text: nativePath(path), ...(surface ? { surface: surface as Parameters<typeof $.ui.copy>[0]['surface'] } : {}) })).isCopied
  } catch {
    isCopied = false
  }
  $.ui.toast(isCopied ? L('경로를 복사했습니다', 'Copied the path') : L('경로를 복사하지 못했습니다', "Couldn't copy the path"))
}

async function togglePreview($: EngineInterface): Promise<void> {
  await update($, previewOpen, now => !now)
  $.ui.invalidate('ui.render')
}

async function toggleAnswer($: EngineInterface, id: number): Promise<void> {
  await update($, answerOpen, now => (now.includes(id) ? now.filter(x => x !== id) : [...now, id].slice(-50)))
  $.ui.invalidate('ui.render')
}

async function toggleStepsFull($: EngineInterface, id: number | 'live'): Promise<void> {
  await update($, stepsFull, now => (now.includes(id) ? now.filter(x => x !== id) : [...now, id].slice(-50)))
}

async function setHistoryAll($: EngineInterface, isAll: boolean): Promise<void> {
  await update($, historyAll, () => isAll)
  $.ui.invalidate('ui.render')
}

async function setEffectsAll($: EngineInterface, isAll: boolean): Promise<void> {
  await update($, effectsAll, () => isAll)
  $.ui.invalidate('ui.render')
}

async function setFlowAll($: EngineInterface, isAll: boolean): Promise<void> {
  await update($, flowAll, () => isAll)
  $.ui.invalidate('ui.render')
}

async function storedSaveOrNull($: EngineInterface): Promise<SaveTurn | null> {
  try {
    const list = (await $.store.get(SAVE_KEY)) as Partial<SaveTurn>[] | undefined
    const ok = (list ?? []).filter(
      (s): s is SaveTurn => typeof s?.steps === 'number' && typeof s.output === 'number' && typeof s.write === 'number',
    )
    if (ok.length === 0) return null
    const mid = (pick: (s: SaveTurn) => number) => {
      const v = ok.map(pick).sort((a, b) => a - b)
      const half = Math.floor(v.length / 2)
      return v.length % 2 === 1 ? v[half]! : (v[half - 1]! + v[half]!) / 2
    }
    return { steps: mid(s => s.steps), output: Math.round(mid(s => s.output)), write: Math.round(mid(s => s.write)) }
  } catch {
    return null
  }
}

async function recordSaveTurn($: EngineInterface, turn: LiveTurn): Promise<void> {
  const r = turn.model ? ratesFor(turn.model, 0, null, engineNow) : null
  if (!r || turn.steps <= 0) return
  const writeUsd = Math.max(0, turn.cost.write - (turn.rewriteUsd ?? 0))
  const one: SaveTurn = { steps: turn.steps, output: turn.outputTokens, write: Math.round((writeUsd / r.write1h) * 1e6) }
  try {
    const prev = ((await $.store.get(SAVE_KEY)) as SaveTurn[] | undefined) ?? []
    await $.store.set(SAVE_KEY, [...(Array.isArray(prev) ? prev : []), one].slice(-SAVE_KEEP))
  } catch {
  }
}

async function storedMixOrNull($: EngineInterface): Promise<CompactMix | null> {
  try {
    const m = (await $.store.get(MIX_KEY)) as Partial<CompactMix> | undefined
    if (m && typeof m.input === 'number' && typeof m.read === 'number' && typeof m.write === 'number' && isWarmMix(m as CompactMix)) return m as CompactMix
  } catch {
  }
  return null
}

async function saveTidyCustom($: EngineInterface, text: string): Promise<void> {
  await update($, tidyDraft, () => null)
  await saveSettings($, setTidyCustom(await currentSettings($), text))
}

async function saveCompactCustom($: EngineInterface, text: string): Promise<void> {
  await update($, compactDraft, () => null)
  await saveSettings($, setCompactCustom(await currentSettings($), text))
}

async function openUsageTab($: EngineInterface, tab: UsageTab): Promise<void> {
  if (tab === 'main' && (await read($, usageTab)) !== 'main') await update($, paneModeLocal, () => null)
  if ((await read($, usageTab)) !== tab) await closeUpdateDrawer($)
  await update($, usageTab, () => tab)
  if ((await read($, paneView)) !== 'usage') await switchView($, 'usage')
  $.ui.invalidate('ui.render')
  $.clock.after(120, () => {
    void $.ui.scroll({ to: { key: tab === 'settings' ? 'pane-settings' : 'pane-usage' }, in: PANE, block: 'start' }).catch(() => {})
  })
}

async function openSettingsTab($: EngineInterface, tab: SettingsTab): Promise<void> {
  await update($, settingsTab, () => tab)
  $.ui.invalidate('ui.render')
  $.clock.after(120, () => {
    void $.ui.scroll({ to: { key: `set-tab-${tab}` }, in: PANE, block: 'start' }).catch(() => {})
  })
}

async function toggleTidyRaw($: EngineInterface): Promise<void> {
  const isOpen = !(await read($, tidyRawOpen))
  await update($, tidyRawOpen, () => isOpen)
  $.ui.invalidate('ui.render')
}


async function urgencyNow($: EngineInterface): Promise<Urgency> {
  const u = await read($, usage)
  if (!u) return 'ok'
  const inputs = (await read($, optimal))?.inputs ?? null
  const est = estimateFor(u, await $.clock.now())
  const cold = inputs && est.kind === 'cold' ? coldFor(u, inputs) : null
  if (coldWins(cold)) return 'cold'
  return est.kind === 'cold' ? 'ok' : levelOf(u.contextTokens)
}

async function isBandTucked($: EngineInterface): Promise<boolean> {
  const mode = bandShowMode(await currentSettings($))
  if (mode === 'always') return false
  if (mode === 'never') return !(await read($, isConfirmingCompact))
  const phase = await logicPhase($)
  if (phase === 'tidying' || phase === 'compacting' || (await read($, isConfirmingCompact))) return false
  const urgency = await urgencyNow($)
  if (urgency === 'ok' || (urgency !== 'cold' && isAutoActive(await read($, auto)))) return true
  const dismissed = await read($, autoDismissed)
  return dismissed !== null && URGENCY_RANK[urgency]! <= (URGENCY_RANK[dismissed] ?? 0)
}

async function revealLabelOf($: EngineInterface, s: Settings): Promise<string> {
  const u = await read($, usage)
  const level = u && u.contextTokens > 0 ? levelOf(u.contextTokens) : null
  const value = u && u.contextTokens > 0 ? `${u.contextEstimated ? '~' : ''}${ctxNumText(u.contextTokens, u.window, s.ctxUnit)}` : null
  return revealLabel(bandShowMode(s) === 'never', level, value)
}

async function revealButton($: EngineInterface, ui: Ui) {
  const sNow = await currentSettings($)
  const isClosed = bandShowMode(sNow) === 'never'
  return (
    <ui.Button
      key="band-reveal"
      label={await revealLabelOf($, sNow)}
      {...(isClosed ? { variant: 'secondary' as const, dimColor: true } : { variant: 'primary' as const })}
      onPress={async () => {
        await update($, autoDismissed, () => null)
        await saveSettings($, setBandShow(await currentSettings($), 'always'))
      }}
    />
  )
}

async function foldBand($: EngineInterface): Promise<void> {
  await update($, isConfirmingCompact, () => false)
  const s = await currentSettings($)
  if (s.bandFolded) {
    const urgency = await urgencyNow($)
    await update($, autoDismissed, () => urgency)
    $.ui.invalidate('ui.render')
    return
  }
  const folded = setFolded(s, true)
  await saveSettings($, folded)
  if (await isVscodeSession($)) return
  $.ui.toast(hiddenNote(folded, await revealLabelOf($, folded)), { timeoutMs: HIDDEN_NOTE_MS })
}

async function toggleSummary($: EngineInterface): Promise<void> {
  const wasOpen = await read($, summaryCard)
  if (!wasOpen && (await wantedView($)) === 'usage') {
    await setWantedView($, null)
    await syncPane($)
    $.ui.invalidate('ui.render')
    return
  }
  await update($, summaryCard, () => !wasOpen)
  if (wasOpen) await update($, isConfirmingCompact, () => false)
  $.ui.invalidate('ui.render')
}

async function closeSummary($: EngineInterface): Promise<void> {
  await update($, summaryCard, () => false)
  await update($, isConfirmingCompact, () => false)
  $.ui.invalidate('ui.render')
}

async function dismissSlim($: EngineInterface): Promise<void> {
  const urgency = await urgencyNow($)
  await update($, isConfirmingCompact, () => false)
  await update($, autoDismissed, () => urgency)
  $.ui.invalidate('ui.render')
}

async function isSlimDismissedNow($: EngineInterface): Promise<boolean> {
  const dismissed = await read($, autoDismissed)
  if (dismissed === null) return false
  return URGENCY_RANK[await urgencyNow($)]! <= (URGENCY_RANK[dismissed] ?? 0)
}

async function slimButton($: EngineInterface, ui: Ui, s: Settings) {
  const u = await read($, usage)
  const view = slimViewOf(s)
  const parts = u ? slimParts(ui, u, await $.clock.now(), view, s.sessionColors, await spendShownOf($, s)) : []
  const isOpen = await read($, summaryCard)
  const isSide = !isOpen && (await wantedView($)) === 'usage'
  const level = u && u.contextTokens > 0 ? levelOf(u.contextTokens) : 'ok'
  return (
    <ui.Button
      key="slim-open"
      label={slimButtonText(u, parts, view, s.ctxUnit, isOpen ? true : isSide ? 'side' : false)}
      {...(level === 'ok' ? { variant: 'secondary' as const } : { variant: 'primary' as const })}
      onPress={() => void toggleSummary($)}
    />
  )
}

async function autoChip($: EngineInterface, ui: Ui, s: Settings, surface: string) {
  const a = await read($, auto)
  if (!a?.on) return null
  const u = await read($, usage)
  const zChip = await zoneNow($)
  const text = autoChipText(a, zChip, s, u?.contextTokens ?? null, u?.window, await isSmallWindow($, zChip))
  return <ui.Button key="auto-chip" label={surface === 'terminal' ? text : `🔄 ${text}`} variant="secondary" {...(a.stop ? { dimColor: true } : {})} onPress={() => void barActs($).toggleAuto!()} />
}

async function autoBarOf($: EngineInterface, s: Settings, u: Usage | null): Promise<NonNullable<BarData['auto']>> {
  const a = await read($, auto)
  const z = await zoneNow($)
  const isOn = isAutoActive(a)
  const isSmall = await isSmallWindow($, z)
  const eng = engineAutoNow()
  const near = lineLeft(eng, z, u?.contextTokens ?? null)
  return {
    isOn,
    label: autoChipText(a, z, s, u?.contextTokens ?? null, u?.window, isSmall),
    tip: autoBarTip(isOn, z, eng, s, u?.window, { ctx: u?.contextTokens ?? null, isSmall }),
    left: near?.left ?? null,
    isNear: near?.isNear === true,
    isSoon: near?.isNear === true && (!isOn || isSmall),
  }
}

async function barDataOf($: EngineInterface, sNow: Settings, isWorking: boolean, surface: string): Promise<BarData> {
  const u = await read($, usage)
  const view = await read($, paneView)
  const isConfirming = !isWorking && (await read($, isConfirmingCompact))
  const nowMs = u ? await $.clock.now() : 0
  const autoBar = await autoBarOf($, sNow, u)
  if (u) {
    const isMotion = sNow.motion !== 'reduce'
    const ranks = {
      ctx: autoBar.isOn ? 0 : CTX_RANK[levelOf(u.contextTokens)],
      sess: u.costUsd !== null ? sessRankOf(sessionColorOf(u.costUsd, sNow.sessionColors)) : 0,
      cache: cacheRankOf(u, nowMs),
    }
    const isCtxUp = noteRank('ctx', ranks.ctx, isMotion)
    const isSessUp = u.costUsd !== null && noteRank('sess', ranks.sess, isMotion)
    const isCacheUp = noteRank('cache', ranks.cache, isMotion)
    const isArrive = takeArrival(nowMs, ranks, isMotion)
    if (isCtxUp || isSessUp || isCacheUp || isArrive) startFlashTicker($)
  }
  await read($, flashTick)
  const sums = await read($, turnSummaries)
  const inputs = (await read($, optimal))?.inputs ?? null
  const phase = await read($, compactPhase)
  const kind = await read($, compactKind)
  const just = u?.isAfterCompact ? ((await read($, compactions)).at(-1) ?? null) : null
  const shrink = await shrinkNow($)
  const spendNow = await spendShownOf($, sNow)
  const isBusy = phase === 'compacting' || phase === 'tidying'
  const isSumOpen = surface !== 'terminal' && !isBusy && (await read($, summaryCard))
  const isSlimSummary = isSumOpen && isSlim(sNow)
  const isSlimDismissed = isSlim(sNow) ? await isSlimDismissedNow($) : false
  const drafts = { tidyDraft: await read($, tidyDraft), compactDraft: await read($, compactDraft) }
  const older = isConfirming && (await read($, isAskingClear)) ? await read($, turnsOlder) : undefined
  const clearAsk = older === undefined ? null : { questions: older === null ? null : sums.length + older.count }
  return { sNow, u, view, isConfirming, nowMs, sums, inputs, phase, kind, just, shrink, spendNow, isSlimDismissed, isSlimSummary, ...drafts, clearAsk, auto: autoBar }
}

async function autoNoteOf($: EngineInterface, ui: Ui, s: Settings) {
  const note = (await read($, auto))?.note ?? null
  if (note === null) return null
  const isStop = note === 'stuck' || note === 'again'
  return drawAutoNote(ui, autoNoteText(note, await zoneNow($), s, (await read($, usage))?.window), {
    resume: isStop ? () => void autoEvent($, { type: 'toggle' }) : null,
    dismiss: () => void setAuto($, a => ({ ...a, note: null })),
  })
}

async function toggleFold($: EngineInterface, key: string): Promise<void> {
  const cur = await read($, settingsOpen)
  await update($, settingsOpen, () => ({ ...cur, [key]: !cur[key] }))
  $.ui.invalidate('ui.render')
}

async function toggleCard($: EngineInterface, which: 'now' | 'history' | 'compact'): Promise<void> {
  const cur = await read($, cardsOpen)
  await update($, cardsOpen, () => ({ ...cur, [which]: !cur[which] }))
  $.ui.invalidate('ui.render')
}

async function toggleNarrow($: EngineInterface, key: string): Promise<void> {
  const cur = await read($, narrowOpen)
  await update($, narrowOpen, () => ({ ...cur, [key]: !cur[key] }))
  $.ui.invalidate('ui.render')
}


async function saveFromSettings($: EngineInterface, chosen: Settings): Promise<void> {
  const wasFolded = (await currentSettings($)).bandFolded
  await saveSettings($, chosen)
  if (!chosen.bandFolded) await update($, autoDismissed, () => null)
  if (chosen.bandFolded && !wasFolded) $.ui.toast(hiddenNote(chosen, await revealLabelOf($, chosen)), { timeoutMs: HIDDEN_NOTE_MS })
}

function settingsActs($: EngineInterface): SettingsActions {
  return {
    save: chosen => void saveFromSettings($, chosen),
    setTab: tab => void openSettingsTab($, tab),
    typeTidy: text => void update($, tidyDraft, () => text),
    saveTidy: text => void saveTidyCustom($, text),
    typeCompact: text => void update($, compactDraft, () => text),
    saveCompact: text => void saveCompactCustom($, text),
    toggleRaw: () => void toggleTidyRaw($),
    toggleFold: key => void toggleFold($, key),
    setLang: choice => void saveLang($, choice),
    setPaneOption: (key, isOn) => void setPaneOption($, key, isOn),
    checkUpdate: () => void checkUpdate($),
    applyUpdate: () => void applyUpdate($),
    toggleUpdate: key => void toggleUpdateOpen($, key),
    diagOpen: where => void openDiag($, where),
    diagClose: () => void closeDiag($),
    diagRedact: isOn => void setDiagRedact($, isOn),
    diagCopy: surface => void copyDiag($, surface),
    diagSave: () => void saveDiag($),
    diagReveal: () => void revealDiag($),
    diagCopyPath: surface => void copyDiagPath($, surface),
    sizeError: msg => {
      timingErr = msg
      $.ui.invalidate('ui.render')
    },
    ...autoPaneActs($),
  }
}

function autoPaneActs($: EngineInterface): AutoPaneActions {
  return {
    setAuto: isOn => void setAutoOn($, isOn),
    setAutoNew: isOn => void (async () => saveSettings($, { ...(await currentSettings($)), autoNew: isOn }))().catch(() => {}),
    setEngineWindow: value => {
      dropEngineDraft()
      void setEngineWindow($, value)
    },
    undoEngineWindow: () => {
      dropEngineDraft()
      void (engineChange ? setEngineWindow($, engineChange.from, { isUndo: true }) : Promise.resolve())
    },
    applyEngineDraft: () => void applyEngineDraft($),
    cancelEngineDraft: () => {
      engineFail = null
      dropEngineDraft()
      $.ui.invalidate('ui.render')
    },
    setModelWant: (id, value) => void setModelWant($, id, value).catch(() => {}),
    setAllWindows: value => void setAllWindows($, value).catch(() => {}),
    clearModelWant: id => void setModelWant($, id, null).catch(() => {}),
    applyWant: () => void applyWant($).catch(() => {}),
    applySaved: () => void applySaved($).catch(() => {}),
    pickSetTarget: target => {
      setTarget = target === 'now' ? '' : target
      dropSetDraft()
      $.ui.invalidate('ui.render')
    },
    applySetDraft: () => void applySetDraft($).catch(() => {}),
    confirmEngineAsk: () => void confirmEngineAsk($).catch(() => {}),
    cancelEngineAsk: () => {
      engineAsk = null
      $.ui.invalidate('ui.render')
    },
    cancelSetDraft: () => {
      dropSetDraft()
      $.ui.invalidate('ui.render')
    },
    enableEngineAuto: () => void enableEngineAuto($),
  }
}

function paneMainActs($: EngineInterface): PaneMainActions {
  return {
    toggleFull: id => void toggleStepsFull($, id),
    setEffectsAll: isAll => void setEffectsAll($, isAll),
    setFlowAll: isAll => void setFlowAll($, isAll),
    toggleCard: which => void toggleCard($, which),
    setHistoryAll: isAll => void setHistoryAll($, isAll),
    toggleExpanded: id => void toggleExpanded($, id),
    save: chosen => void saveFromSettings($, chosen),
    sizeError: msg => {
      timingErr = msg
      $.ui.invalidate('ui.render')
    },
    toggleFold: key => void toggleFold($, key),
    ...autoPaneActs($),
  }
}

function barActs($: EngineInterface): BarActions {
  return {
    toggleView: view => toggleView($, view),
    openConfirm: async () => {
      await update($, isAskingClear, () => false)
      return update($, isConfirmingCompact, () => true)
    },
    closeConfirm: () => update($, isConfirmingCompact, () => false),
    askClear: () => update($, isAskingClear, () => true),
    backFromClear: () => update($, isAskingClear, () => false),
    cancelTidy: async () => {
      clearSaveTurn = null
      await autoEnd($)
      return update($, compactPhase, () => 'idle')
    },
    toggleAuto: async () => {
      await update($, isConfirmingCompact, () => false)
      return autoEvent($, { type: 'toggle' })
    },
    tidyThenCompact: async () => {
      await update($, summaryCard, () => false)
      await flushTidyDrafts($)
      return tidyThenCompact($)
    },
    tidyThenClear: async () => {
      await update($, summaryCard, () => false)
      return tidyThenClear($)
    },
    compactNow: async keep => {
      await update($, summaryCard, () => false)
      const isCustom = await flushTidyDrafts($)
      return compactNow($, isCustom ? directKeep(await currentSettings($)) : keep)
    },
    clearNow: async () => {
      await update($, summaryCard, () => false)
      return clearNow($)
    },
    pickTidy: async id => {
      const s0 = await currentSettings($)
      await saveSettings($, id === 'custom' ? { ...s0, tidy: 'custom' } : chooseTidy(s0, id))
    },
    setBand: async band => {
      await update($, isConfirmingCompact, () => false)
      await saveSettings($, { ...(await currentSettings($)), band })
    },
    foldBand: () => foldBand($),
    toggleSummary: () => toggleSummary($),
    dismissSlim: () => dismissSlim($),
    typeTidy: text => update($, tidyDraft, () => text),
    typeCompact: text => update($, compactDraft, () => text),
    saveTidy: text => saveTidyCustom($, text),
    saveCompact: text => saveCompactCustom($, text),
  }
}

async function flushTidyDrafts($: EngineInterface): Promise<boolean> {
  const pre = await read($, tidyDraft)
  const post = await read($, compactDraft)
  if (pre !== null) await saveTidyCustom($, pre)
  if (post !== null) await saveCompactCustom($, post)
  return (await currentSettings($)).tidy === 'custom'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    wantNoticed.clear()
    seenMemo.clear()
    seenOk = (e as { isInteractive?: unknown }).isInteractive !== false
    await ensureLang($)
    await healCompacting($, 'the plugin loaded').catch(() => {})
    await checkEngine($)
    gaugeNote = await prepareGaugeNote($).catch(() => false as const)
    await refreshUsage($, { categories: false, pushHistory: false, line: true })
    await loadSettings($)
    otherWindowsAt = 0
    dropEngineDraft()
    sliderFault = false
    setTarget = ''
    dropSetDraft()
    await wantTick($).catch(() => {})
    await loadAuto($, (e as { isInteractive?: unknown }).isInteractive !== false).catch(() => {})
    await syncStatusLine($).catch(() => {})
    paneStartAt = await $.clock.now()
    await autoOpenPane($).catch(() => {})
    void loadTurns($)
      .catch(() => {})
      .then(() => loadCostBase($))
      .then(() => refreshUsage($, { categories: false, pushHistory: false }))
      .catch(() => {})
      .then(() => fillOlder($))
      .catch(() => {})
      .then(() => fillOldAdvisor($))
      .catch(err => log($, `advisor model fill failed — ${String(err)}`))
    void loadFlow($)
      .then(() => refreshUsage($, { categories: true, pushHistory: false }))
      .catch(() => {})
    void refreshUpdateInfo($).catch(() => {})
    void cleanupOwnData($)
    $.clock.every(1500, () => {
      void syncPane($).catch(() => {})
      void loadSettings($).catch(() => {})
      void followModel($).catch(() => {})
      void reconcileAgents($).catch(() => {})
      void syncStatusLine($).catch(() => {})
      void watchCompact($).catch(() => {})
      void autoEvent($, { type: 'watch' }).catch(() => {})
    })
    $.clock.every(60000, () => {
      $.ui.invalidate('ui.render')
      if (mainTurn === null) void readEngineLine($).then(() => autoSyncSaved($)).catch(() => {})
      void refreshSpend($, 300_000).catch(() => {})
      void ensureFx($).catch(() => {})
    })
    void refreshSpend($).catch(() => {})
    void ensureFx($).catch(() => {})
    return next(e)
  })

  on('session.attach', async ($, e, next) => {
    const r = await next(e)
    try {
      if (e.surface === 'desktop') {
        markArrival(await $.clock.now())
        void update($, flashTick, (k: number) => k + 1).catch(() => {})
        arriveTimer?.cancel()
        arriveTimer = $.clock.after(ARRIVE_SETTLE_MS + 50, () => {
          void update($, flashTick, (k: number) => k + 1).catch(() => {})
          void autoSyncSaved($).catch(() => {})
        })
        const u0 = await read($, usage)
        if (u0) {
          const rateLimits = await shareLimits($, u0.rateLimits, u0.lastActivityMs)
          if (JSON.stringify(rateLimits) !== JSON.stringify(u0.rateLimits)) await update($, usage, prev => (prev ? { ...prev, rateLimits } : prev))
        }
      }
    } catch {
    }
    return r
  })
  on('session.detach', async ($, e, next) => {
    const r = await next(e)
    try {
      if (e.surface === 'desktop') {
        clearArrival()
        arriveTimer?.cancel()
        arriveTimer = null
        stopFlashTicker()
        void update($, flashTick, (k: number) => k + 1).catch(() => {})
      }
    } catch {
    }
    return r
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      const rateLimits = await shareLimits(
        $,
        e.rateLimits.map(r => (r.resetsAt ? { kind: r.kind, percentUsed: r.percentUsed, resetsAt: r.resetsAt } : { kind: r.kind, percentUsed: r.percentUsed })),
        await $.clock.now(),
      )
      await update($, usage, prev => (prev ? { ...prev, rateLimits } : prev))
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    await ensureLang($)
    const isMain = e.agentId === undefined
    if (isMain) mainTurn = null
    if (!isMain) await markAgentsDone($, id => id === e.agentId)
    if (!isMain) void resolveAdvisorModels($, e.agentId).catch(err => log($, `advisor model failed — ${String(err)}`))
    if (isMain) {
      await refreshTtl($)
      await update($, ttlConfig, () => null)
    }
    await refreshUsage($, { categories: false, pushHistory: isMain, line: isMain })
    const turnNow = isMain ? await read($, live) : null
    if (isMain) {
      const mark = turnMark
      turnMark = null
      if (mark && mark.turnId === e.turnId) {
        const got = await appExtraSince($, mark)
        if (got && got.extra >= APP_MIN_USD) {
          await addAppCost($, got.extra, e.isAborted ? L('중단 · 도중 끊긴 요청 등', 'stopped · interrupted requests, etc.') : L('질문 도중 · 앱 자체 요청', 'during the question · app requests'))
        } else if (got && got.extra <= -APP_MIN_USD) await trimAdvisor($, -got.extra)
      }
      await closeTurn($, e.answer.trim() !== '' ? e.answer : lastStepAnswer, e.isAborted)
      void resolveAdvisorModels($, undefined).catch(err => log($, `advisor model failed — ${String(err)}`))
      lastStepAnswer = ''
      await markIdle($)
      void refreshSpend($).catch(() => {})
      await autoEvent($, { type: 'turnEnd', turnId: e.turnId, reason: e.reason, isGo: tidyVerdict(e.reason, e.answer) === 'go' }, turnNow).catch(err => log($, `auto turn end failed — ${String(err)}`))
    }
    const tidyKind = isMain && (await read($, compactPhase)) === 'tidying' ? await read($, compactKind) : null
    if (tidyKind !== null && isClearSaveKind(tidyKind)) await endClearSave($, e)
    else if (tidyKind !== null && !isAutoSaveKind(tidyKind)) {
      const verdict = tidyVerdict(e.reason, e.answer)
      if (verdict === 'go') {
        if (turnNow) await recordSaveTurn($, turnNow)
        await startCompacting($, kindTidy())
        compactLive++
        $.clock.after(300, () => {
          compactLive--
          void currentSettings($).then(s2 => compactNow($, compactKeep(s2)))
        })
      } else {
        await update($, compactPhase, () => (verdict === 'hold' ? 'held' : 'idle'))
        $.ui.toast(
          verdict === 'hold'
            ? L('세션이 지금은 컴팩트하지 않는 게 맞다고 답했습니다. 이유는 답에 있습니다', 'The session answered that it should not compact now. The reason is in the answer')
            : verdict === 'stopped'
              ? L('저장이 끝나지 않아 컴팩트를 하지 않았습니다', 'Did not compact — the save did not finish')
              : L(`답에 ${markGo()} 표시가 없어 컴팩트를 하지 않았습니다`, `Did not compact — the answer has no ${markGo()} mark`),
        )
      }
    }
    if (isMain) $.clock.after(AUTO_SYNC_AFTER_MS, () => void autoSyncSaved($).catch(() => {}))
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    await ensureLang($)
    if (e.agentId !== undefined) {
      if (!agentInfo.has(e.agentId)) agentInfo.set(e.agentId, { label: L('하위 에이전트', 'subagent'), turnId: (await read($, live))?.turnId ?? null, tries: 0 })
      return next(e)
    }
    if (e.agentId === undefined && (await read($, summaryCard))) await update($, summaryCard, () => false)
    if (gaugeNote && (e as { agentId?: string }).agentId === undefined) void showGaugeNote($).catch(() => {})
    if (e.agentId === undefined && (await read($, compactPhase)) === 'held') await update($, compactPhase, () => 'idle')
    if (e.agentId === undefined) await healCompacting($, 'a main turn started', true)
    const appCarry = await appCarryAtStart($)
    if ((e as { agentId?: string }).agentId === undefined) await writeFlow($, withQuestion(await readFlow($), await $.clock.now()))
    const submitAt = await $.clock.now()
    if (e.agentId === undefined) await autoEvent($, { type: 'turnStart', turnId: e.turnId, kind: autoTurnOf(e.text.replace(PLUGIN_SENT, '')) }).catch(() => {})
    if (e.agentId === undefined) lastStepAnswer = ''
    if (e.agentId === undefined && isClearSavePrompt(e.text.replace(PLUGIN_SENT, '')) && (await read($, compactPhase)) === 'tidying' && isClearSaveKind(await read($, compactKind))) clearSaveTurn = e.turnId
    if (e.agentId === undefined) mainTurn = e.turnId
    if (e.agentId === undefined) liveCells = { turnId: e.turnId, tools: [], tails: [] }
    const sent = e.agentId === undefined && pendingSubmit && submitAt - pendingSubmit.atMs < 60_000 ? pendingSubmit : null
    if (e.agentId === undefined) pendingSubmit = null
    const ownHead = promptHead(e.text)
    const head = ownHead || (sent ? promptHead(sent.text) : '')
    const attach = sent && (sent.isIdle || !ownHead) ? sent.counts : null
    await update($, live, () => ({
      turnId: e.turnId,
      steps: 0,
      cost: ZERO_COST,
      prompt: attachHead(head, attach) || (e.agentId === undefined ? continuedName() : ''),
      contextTokens: 0,
      outputTokens: 0,
      details: [],
    }))
    if (appCarry > 0) await addAppCost($, appCarry, L('앞 답 30초 뒤 ~ 이 질문 시작', 'from 30s after the last answer to this question'))
    if (orphanAgent.length > 0) {
      const carried = orphanAgent
      orphanAgent = []
      await update($, live, prev =>
        prev ? carried.reduce((t, a) => ({ ...t, cost: addCost(t.cost, a.cost), details: withAgentStep(t.details, a.agentId, a.label, a.cost, a.model, a.atMs) }), prev) : prev,
      )
    }
    const ledgerNow = await ledgerUsd($)
    turnMark = ledgerNow === null ? null : { turnId: e.turnId, ledger: ledgerNow, tracked: trackedUsd }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('prompt.submit', async ($, e, next) => {
    if (e.origin?.kind !== 'plugin') await autoEvent($, { type: 'other' }).catch(() => {})
    const r = await next(e)
    try {
      if (r.drop === undefined) {
        const files = e.attachments ?? []
        const image = files.filter(a => a.type === 'image').length
        pendingSubmit = { text: e.text, counts: files.length > 0 ? { image, other: files.length - image } : null, isIdle: e.turnId === undefined, atMs: await $.clock.now() }
      }
    } catch {
    }
    return r
  }).catch(($, e, next) => next(e))

  on('prompt.suggest', async ($, e, next) => {
    if (e.origin.kind === 'suggestion') suggestedSinceMark = true
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.agentId === undefined && liveCells && typeof e.tool_use_id === 'string') liveCells = nextQuestionCells(liveCells, { tool: e.tool_use_id })
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.step', async function* ($, e, next) {
    await ensureLang($)
    if (e.agentId === undefined) await autoEvent($, { type: 'step', turnId: e.turnId }).catch(() => {})
    if (e.agentId === undefined && e.index === 0) void watchUltra($, e.turnId).catch(() => {})
    const before = await ledgerMark($).catch(() => null)
    const startAt = e.agentId === undefined ? await $.clock.now() : null
    const result = yield* next(e)
    if (e.agentId === undefined && typeof result.answer === 'string' && result.answer.trim() !== '') {
      lastStepAnswer = result.answer
      if (liveCells?.turnId === e.turnId) liveCells = nextQuestionCells(liveCells, { answer: result.answer })
    }
    if (e.agentId !== undefined && result.usage) {
      try {
        const cost = costOf(result.usage, result.usage.model, 5, null, engineNow)
        if (cost) await recordAgentStep($, e.agentId, cost, result.usage.model)
      } catch {
      }
    }
    if (e.agentId === undefined && result.usage) {
      try {
        const cost = costOf(result.usage, result.usage.model, ttlOf(await read($, usage)), null, engineNow)
        const switchedFrom = (await read($, usage))?.switchedFrom ?? null
        const t = result.usage
        const sum = t.input_tokens + t.cache_read_input_tokens + t.cache_creation_input_tokens
        const ctxNow = stepCtxOf(t, result.serverToolUses, lastCtxOf(await readFlow($)))
        const afterAdvisor = lastMainAdvisor
        lastMainAdvisor = advisorCallsOf(result.serverToolUses) > 0
        if (cost) await recordStep($, e.turnId, cost, t, ctxNow, stepLabel(result.toolUses), t.model, e.effort, switchedFrom, startAt, afterAdvisor)
        void shareAdvisorOnce($, ctxNow).catch(() => {})
        const justMeasured = cost && ctxNow === sum ? compactJustMeasured(await readFlow($)) : null
        if (justMeasured) void measureFixed($, justMeasured.atMs, t.cache_read_input_tokens).catch(() => {})
        if (measureAfterCompact) {
          measureAfterCompact = false
          await $.store.set(AFTER_KEY, ctxNow)
          await fillCompactAfter($, ctxNow)
          const summary = (await read($, compactions)).at(-1)?.summary
          if (typeof summary === 'number' && summary > 0) await $.store.set(SUMMARY_KEY, summary)
        }
        const perCallExtraUsd = extraPerCall(await readFlow($), result.usage.model)
        const stepAt = await $.clock.now()
        idleSummary = null
        await update($, usage, prev =>
          prev
            ? {
                ...prev,
                idleSummary: null,
                contextTokens: ctxNow,
                percent: prev.window > 0 ? (ctxNow / prev.window) * 100 : prev.percent,
                contextEstimated: false,
                switchedFrom: null,
                perCallExtraUsd,
                lastActivityMs: Math.max(prev.lastActivityMs ?? 0, stepAt),
                isAfterCompact: false,
              }
            : prev,
        )
        await applyThresholds($)
        await autoEvent($, { type: 'afterStep', ctx: ctxNow })
      } catch {
      }
    }
    const calls = advisorCallsOf(result.serverToolUses)
    if (calls > 0 && before) {
      const turnId = e.agentId === undefined ? e.turnId : (agentInfo.get(e.agentId)?.turnId ?? null)
      const isAdded = await recordAdvisor($, before, calls, turnId).catch(err => {
        log($, `advisor record failed — ${String(err)}`)
        return false
      })
      if (isAdded && turnId !== null) await noteAdvisorIds($, turnId, e.agentId, result.serverToolUses).catch(err => log($, `advisor ids failed — ${String(err)}`))
    }
    return result
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    await ensureLang($)
    setSurface(e.surface)
    if (e.surface !== 'terminal') return next(e)
    const now = await read($, live)
    if (!now || now.steps === 0) {
      return next(e)
    }
    const sSpin = await currentSettings($)
    if (slimViewOf(sSpin).spin === 'off') {
      return next(e)
    }
    const agents = agentPart(now.details, viewOf(sSpin).info === 'full')
    const theirs = await next(e)
    return spinnerCost($.ui.resolve(e), theirs, now, agents)
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    await ensureLang($)
    setSurface(e.surface)
    if (e.props.isSummary) return next(e)
    const sums = await read($, turnSummaries)
    const summary = [...sums].reverse().find(s => endsWithTail(e.props.text, s.tail))
    if (!summary) {
      const scope = await cellScope($, e.surface, { text: e.props.text })
      return scope ? cellMark($.ui.resolve(e), await next(e), scope) : next(e)
    }
    const theirs = await next(e)
    const settings = await currentSettings($)
    if (slimViewOf(settings).chip === 'off') return theirs
    const isFull = viewOf(settings).info === 'full'
    const isOpen = isFull && e.surface !== 'terminal' && (await read($, answerOpen)).includes(summary.atMs)
    const isHover = e.surface !== 'terminal' && settings.questionHover
    return drawAnswerChip($.ui.resolve(e), { theirs, summary, isFull, surface: e.surface, isOpen, isHover }, { toggle: () => void toggleAnswer($, summary.atMs) })
  })

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const scope = await cellScope($, e.surface, { toolIds: [e.props.tool_use_id] })
    return scope ? cellMark($.ui.resolve(e), await next(e), scope) : next(e)
  })

  on('ui.render', { component: 'ToolResult' }, async ($, e, next) => {
    const scope = await cellScope($, e.surface, { toolIds: [e.props.tool_use_id] })
    return scope ? cellMark($.ui.resolve(e), await next(e), scope) : next(e)
  })

  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    const scope = await cellScope($, e.surface, { toolIds: e.props.calls.map(c => c.tool_use_id) })
    return scope ? cellMark($.ui.resolve(e), await next(e), scope) : next(e)
  })

  on('session.compact', async ($, e, next) => {
    const mark = { isRecorded: false }
    hookCompact = mark
    await ensureLang($)
    const isMine = e.agentId === undefined && e.trigger !== 'precompute'
    if (isMine && (await read($, compactPhase)) !== 'compacting') await startCompacting($, ownCompactKind ?? compactKindOf(e.trigger))
    if (isMine) compactLive++
    try {
      const isIdlePre = e.agentId === undefined && e.trigger === 'precompute' && !e.instructions && mainTurn === null
      const result = await next(isIdlePre ? { ...e, instructions: directKeep(await currentSettings($)) } : e)
      if (isIdlePre && !result.skip) idleSummary = { atMs: await $.clock.now(), after: (await read($, optimal))?.inputs?.after ?? 0 }
      if (e.agentId === undefined && e.trigger === 'precompute' && !result.skip && result.usage) {
        const pre = costOf(result.usage, (await read($, usage))?.model ?? (await $.session.model()), undefined, null, engineNow)
        if (pre) {
          trackedUsd += pre.usd
          await addAppCost($, pre.usd, L('컴팩트 미리 계산', 'compact precompute'))
        }
      }
      if (isMine && !result.skip) {
        await recordCompaction($, e.trigger, result, 'hook', mark)
        await noteCompact($, `compact (${e.trigger}) — the session.compact hook saw it`)
      }
      await refreshUsage($, { categories: false, pushHistory: false, line: isMine })
      return result
    } finally {
      if (isMine) {
        compactLive--
        ownCompactKind = null
        await update($, compactPhase, () => 'idle')
      }
    }
  }).catch(async (_$, e, next) => {
    const mark = hookCompact
    const result = await next(e)
    const wasRecorded = next.called && mark !== null && mark.isRecorded
    if (e.agentId === undefined && e.trigger !== 'precompute' && result && !result.skip && !wasRecorded) missedCompact = { trigger: e.trigger, result }
    return result
  })

  on('ui.close', async ($, e, next) => {
    if (e.id === PANE && e.origin.kind === 'person') {
      await notePane($, 'closed by person')
      await setWantedView($, null)
      await update($, paneView, () => null)
      await update($, usageTab, () => 'main')
      await update($, paneModeLocal, () => null)
      await update($, settingsOpen, () => SETTINGS_OPEN_DEFAULT)
      await update($, settingsTab, () => 'bar')
      await update($, previewOpen, () => false)
      await update($, cardsOpen, () => CARDS_OPEN_DEFAULT)
      await closeUpdateDrawer($)
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.message', async ($, e, next) => {
    if (e.module.endsWith('slider.tsx') && e.element === SLIDER_KEY) {
      takeSlide($, e.data)
      return {}
    }
    if (e.module.endsWith('slider.tsx') && e.element === SET_SLIDER_KEY) {
      takeSetSlide($, e.data)
      return {}
    }
    if (!e.module.endsWith('switch.tsx') || !e.element.startsWith('sw-')) return next(e)
    const id = e.element.slice(3)
    const s = await currentSettings($)
    let isOn: boolean
    switch (id) {
      case 'bandFolded':
        isOn = !s.bandFolded
        await saveFromSettings($, setFolded(s, isOn))
        break
      case 'bandAutoOpen':
        isOn = !s.bandAutoOpen
        await saveFromSettings($, { ...s, bandAutoOpen: isOn })
        break
      case 'statusLine':
        isOn = !s.statusLine
        await saveFromSettings($, { ...s, statusLine: isOn })
        break
      case 'paneAutoOpen':
      case 'paneShared':
        isOn = !s[id]
        await setPaneOption($, id, isOn)
        break
      case 'questionHover':
        isOn = !s.questionHover
        await saveFromSettings($, { ...s, questionHover: isOn })
        break
      case 'diagRedact':
        isOn = !(await read($, diagCard)).redact
        await setDiagRedact($, isOn)
        break
      case 'motion':
        isOn = s.motion === 'reduce'
        await saveFromSettings($, { ...s, motion: isOn ? 'system' : 'reduce' })
        break
      case 'chipDetail': {
        if (s.screen !== 'custom') return { props: { on: viewOf(s).info === 'full', disabled: true } }
        isOn = viewOf(s).info !== 'full'
        await saveFromSettings($, editView(s, v => ({ ...v, info: isOn ? 'full' : 'lean' })))
        break
      }
      default:
        return next(e)
    }
    return { props: { on: isOn, disabled: false } }
  })

  on('ui.fault', async ($, e, next) => {
    if (e.module.endsWith('slider.tsx') && !sliderFault) {
      sliderFault = true
      dropEngineDraft()
      log($, `slider fault — ${e.phase}: ${e.reason}`)
    }
    return next(e)
  })


  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    try {
    await ensureLang($)
    setSurface(e.surface)
    const isCondensed = paneIsCondensed(e.surface, e.props.placement)
    const narrowNow = isCondensed ? await read($, narrowOpen) : null
    const ui = narrowNow ? withNarrow($.ui.resolve(e), { isOpen: k => narrowNow[k] === true, toggle: k => void toggleNarrow($, k) }) : $.ui.resolve(e)
    const wantTitle = paneTitle()
    if (typeof e.props.title === 'string' && e.props.title !== wantTitle && retitledTo !== wantTitle) {
      retitledTo = wantTitle
      void $.ui.open({ id: PANE, title: wantTitle }).catch(() => {})
    }
    if (oldEngine) return oldEngineNote(ui, oldEngine)
    const { Box, Button } = ui
    const sNowPane = await currentSettings($)
    setCtxUnit(sNowPane.ctxUnit)
    const isSettings = (await read($, usageTab)) === 'settings'
    const updInst = await installNow($)
    const updNow = await read($, updateInfo)
    const upd: UpdateState = !updInst ? { ...updNow, phase: 'dev' } : updInst.marketplace === 'synced' ? { ...updNow, phase: 'synced' } : updNow
    const isTerminal = e.surface === 'terminal'
    const pad = isTerminal ? 1 : 2
    const cols = Math.max(24, e.props.bodyColumns - pad)
    const widthPx = isTerminal ? Math.max(120, (cols - CARD_INSET) * 6) : Math.max(120, Math.min(SVG_MAX_PX, Math.floor((cols - CARD_INSET) * CH_PX)))
    const u = await read($, usage)
    const allSums = await read($, turnSummaries)
    const nowMs = u || allSums.length > 0 ? await $.clock.now() : 0
    const flowNow = await readFlow($)
    const opt = await read($, optimal)
    const inputsNow = opt?.inputs ?? null
    const fixedHint = pendingCompact(flowNow) ? fixedHintOf(flowNow, u?.model ?? '', await storedFixed($)) : null
    const permRaw = permanentOf(flowNow, (await read($, flowNote)) !== null, inputsNow?.after ?? null, fixedHint)
    const ctxForPerm = u?.contextTokens ?? null
    const perm = permRaw && ctxForPerm !== null && ctxForPerm > 0 ? { ...permRaw, tokens: Math.min(permRaw.tokens, ctxForPerm) } : permRaw
    const g = gridOf(e.surface)
    if (e.props.placement === 'widget') {
      const liveG = await read($, live)
      return drawPaneGlance(ui, {
        u,
        sums: allSums,
        nowMs: nowMs || (await $.clock.now()),
        tally: { older: await read($, turnsOlder), liveUsd: liveG?.cost.usd ?? 0, costUsd: u?.costUsd ?? null },
        allLine: await allSpendOf($, sNowPane, await paneModeNow($)),
      })
    }
    let body: unknown
    if (isSettings) {
      const sSet = sNowPane
      const estSet = u ? estimateFor(u, nowMs) : null
      const lastSum = allSums.length > 0 ? allSums[allSums.length - 1]! : null
      const pvModel = u?.model ?? ((await $.session.model().catch(() => '')) || 'claude-opus-5-5')
      const pvTurn = lastSum ?? sampleTurn(nowMs, pvModel)
      setBandOrder(sSet.bandOrder)
      const setTab = await read($, settingsTab)
      const pvU = u ?? sampleUsage(nowMs, pvModel)
      const pvPhase = setTab === 'bar' && sSet.statusLine && !isSlim(sSet) ? await read($, compactPhase) : null
      const spendSet = setTab === 'bar' ? await spendShownOf($, sSet) : null
      const openSet = await read($, settingsOpen)
      const previews = settingsPreviews(
        ui,
        e.surface,
        { setTab, s: sSet, u, pvU, pvTurn, isSample: lastSum === null, nowMs, inputs: inputsNow, spend: spendSet, cols, phase: pvPhase, open: openSet, isPreviewOpen: setTab === 'chip' ? await read($, previewOpen) : false },
        { toggleFold: key => void toggleFold($, key), togglePreview: () => void togglePreview($) },
      )
      body = drawSettingsView(
        settingsActs($),
        ui,
        sSet,
        opt,
        await read($, tidyDraft),
        await read($, tidyRawOpen),
        await read($, compactPhase),
        await read($, compactKind),
        e.surface,
        (await read($, usage))?.contextTokens ?? null,
        autoLang,
        cols,
        await read($, settingsOpen),
        {
          ttl: ttlOf(await read($, usage)),
          measured: (await read($, usage))?.cacheTtlMeasured === true,
          minsLeft: estSet?.kind === 'warm' ? estSet.minsLeft : null,
          isCold: estSet?.kind === 'cold',
          config: (await read($, ttlConfig)) ?? (await readTtlConfig($)),
        },
        previews,
        u ? (u.rateLimits.length > 0 ? true : allSums.length > 0 ? false : null) : null,
        await read($, compactDraft),
        setTab,
        await diagViewOf($, 'gen'),
        timingErr,
        setTab === 'compact' ? await autoInfoOf($) : null,
      )
    } else {
      const nowTurn = await read($, live)
      const phase = await read($, compactPhase)
      const kind = await read($, compactKind)
      setPaneBarMotion({ compacting: phase === 'compacting', shrink: await shrinkNow($), on: sNowPane.motion !== 'reduce' })
      const qDetail = (await paneModeNow($)) === 'simple' ? 'summary' : 'steps'
      const tally: Tally = { older: await read($, turnsOlder), liveUsd: nowTurn?.cost.usd ?? 0, costUsd: u?.costUsd ?? null }
      const fullIds = await read($, stepsFull)
      const flowLoadedNow = await read($, flowLoaded)
      const flowNoteNow = await read($, flowNote)
      const effectsAllNow = await read($, effectsAll)
      const flowAllNow = await read($, flowAll)
      const open = await read($, cardsOpen)
      const expanded = await read($, expandedTurn)
      const historyAllNow = await read($, historyAll)
      const openNow = await read($, settingsOpen)
      const autoInfo = await autoInfoOf($)
      const shownMode = await paneModeNow($)
      const allLine = await allSpendOf($, sNowPane, shownMode)
      if (allLine?.state === 'measuring') void refreshSpend($, 5_000, true).catch(() => {})
      const rateSince = (await read($, spend))?.engineSince ?? null
      body = drawPaneMain(
        ui,
        e.surface,
        { u, sums: allSums, nowMs, now: nowTurn, phase, kind, detail: qDetail, tally, fullIds, flow: flowNow, flowLoaded: flowLoadedNow, flowNote: flowNoteNow, widthPx, effectsAll: effectsAllNow, flowAll: flowAllNow, opt, inputs: inputsNow, perm, cardsOpen: open, expanded, historyAll: historyAllNow, s: sNowPane, cols, g, timingErr, open: openNow, auto: autoInfo, mode: shownMode, allLine, rateSince },
        paneMainActs($),
      )
    }
    const paneMode = await paneModeNow($)
    const isDrawerOpen = await read($, updDrawer)
    const paneShrink = await shrinkNow($)
    const headPhase = await read($, compactPhase)
    const isYield = paneYieldsToCard(e.surface, e.props.placement) && (await read($, isConfirmingCompact))
    if (isYield) {
      return (
        <Box flexDirection="column" width={cols}>
          {drawPaneHead(
            ui,
            e.surface,
            { u, isSettings, paneMode, upd, isDrawerOpen: false, motion: sNowPane.motion !== 'reduce', shrink: paneShrink, phase: headPhase },
            { openTab: which => void openUsageTab($, which), setMode: mode => void setPaneMode($, mode), toggleDrawer: () => void toggleUpdateDrawer($) },
          )}
          <Box key="pane-yield" marginTop={1}>
            <ui.Text dimColor wrap="wrap">
              {L('확인 카드를 닫으면 패널 내용이 돌아옵니다', 'The pane comes back when the card closes')}
            </ui.Text>
          </Box>
        </Box>
      )
    }
    return (
      <Box flexDirection="column" width={cols}>
        {drawPaneHead(
          ui,
          e.surface,
          { u, isSettings, paneMode, upd, isDrawerOpen, motion: sNowPane.motion !== 'reduce', shrink: paneShrink, phase: headPhase },
          { openTab: which => void openUsageTab($, which), setMode: mode => void setPaneMode($, mode), toggleDrawer: () => void toggleUpdateDrawer($) },
        )}
        {isDrawerOpen ? drawUpdateDrawer(settingsActs($), ui, upd, await $.clock.now(), e.surface, await diagViewOf($, 'drawer')) : null}
        <Box marginTop={isCondensed ? 0 : 1} flexDirection="column">
          {body}
        </Box>
      </Box>
    )
    } catch (err) {
      log($, `pane render failed: ${String((err as Error)?.stack ?? err)}`)
      const { Box, Text } = $.ui.resolve(e)
      return (
        <Box key="pane-error" flexDirection="column">
          <Text color="error" wrap="wrap">{L('easy-compact 패널을 그리다 오류가 났습니다. 이 글을 알려 주세요', 'easy-compact failed to draw this pane. Please report this text')}</Text>
          <Text dimColor wrap="wrap">{String((err as Error)?.stack ?? err).slice(0, 1500)}</Text>
        </Box>
      )
    }
  })

  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    const inner = await next(e)
    if (e.surface === 'terminal') return inner
    const sMode = await currentSettings($)
    const isTucked = !isSlim(sMode) && (await isBandTucked($))
    await ensureLang($)
    setSurface(e.surface)
    const { Box } = $.ui.resolve(e)
    return (
      <Box key="ec-mode" columnGap={1} alignItems="center">
        {inner}
        {isSlim(sMode) ? await slimButton($, $.ui.resolve(e), sMode) : isTucked ? await revealButton($, $.ui.resolve(e)) : null}
        {isSlim(sMode) || isTucked ? await autoChip($, $.ui.resolve(e), sMode, e.surface) : null}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    await ensureLang($)
    setSurface(e.surface)
    const sNow = await currentSettings($)
    setBandOrder(sNow.bandOrder)
    if (e.props.hasSurvey || (!isSlim(sNow) && (await isBandTucked($)))) {
      if (!e.props.hasSurvey && foldsInBand(e.surface)) {
        const ui = $.ui.resolve(e)
        return (
          <ui.Box key="ec-band-folded" flexDirection="column">
            {await next(e)}
            {await autoNoteOf($, ui, sNow)}
            <ui.Box key="band-folded" justifyContent="flex-end" columnGap={1}>
              {await autoChip($, ui, sNow, e.surface)}
              {await revealButton($, ui)}
            </ui.Box>
          </ui.Box>
        )
      }
      if (e.surface !== 'terminal') {
        const ui = $.ui.resolve(e)
        const live0 = !e.props.hasSurvey && e.props.isWorking && slimViewOf(sNow).spin !== 'off' ? await read($, live) : null
        return (
          <ui.Box key="ec-band" flexDirection="column">
            {await next(e)}
            {e.props.hasSurvey ? null : await autoNoteOf($, ui, sNow)}
            {live0 ? liveStrip(ui, live0, viewOf(sNow).info === 'full', e.surface, { isAlone: true }) : null}
          </ui.Box>
        )
      }
      if (e.props.hasSurvey) return next(e)
      const ui = $.ui.resolve(e)
      return (
        <ui.Box key="band-folded-t" flexDirection="column">
          {await autoNoteOf($, ui, sNow)}
          <ui.Box key="band-folded" justifyContent="flex-end" columnGap={1}>
            {await autoChip($, ui, sNow, e.surface)}
            {await revealButton($, ui)}
          </ui.Box>
        </ui.Box>
      )
    }
    if (oldEngine) return oldEngineNote($.ui.resolve(e), oldEngine)

    const ui = $.ui.resolve(e)
    const d = await barDataOf($, sNow, e.props.isWorking, e.surface)
    Object.assign(d, vscodeBarLook(e.surface, e.props.bodyColumns))
    const now = e.props.isWorking ? await read($, live) : null
    const isStrip = e.surface !== 'terminal' && slimViewOf(sNow).spin !== 'off'
    const noteEl = await autoNoteOf($, ui, sNow)
    const others = await next(e).catch(() => null)
    const aboveRows = d.isConfirming && e.surface !== 'terminal' ? deskRows([others, noteEl], e.props.bodyColumns) : 0
    const bar = drawingBar(d.nowMs, () => drawBar(ui, e, { ...d, aboveRows }, barActs($)))
    let slimRow: Awaited<ReturnType<typeof slimButton>> | null = null
    if (isSlim(sNow) && slimInBand(e.surface))
      slimRow = (
        <ui.Box key="band-slim" justifyContent="flex-end" columnGap={1}>
          {await autoChip($, ui, sNow, e.surface)}
          {await slimButton($, ui, sNow)}
        </ui.Box>
      )
    if (e.surface === 'terminal') {
      return bar || noteEl ? (
        <ui.Box key="ec-band-t" flexDirection="column">
          {others}
          {noteEl}
          {bar}
        </ui.Box>
      ) : (
        others
      )
    }
    return (
      <ui.Box key="ec-band" flexDirection="column">
        {others}
        {noteEl}
        {bar}
        {isStrip && now ? liveStrip(ui, now, viewOf(sNow).info === 'full', e.surface, { isAlone: !bar }) : null}
        {slimRow}
      </ui.Box>
    )
  })
}
