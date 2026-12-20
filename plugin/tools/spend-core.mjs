// 오늘 · 이번 달 사용량을 세는 규칙 — 누가 파일을 읽든 같은 값이 나오게 여기 한 곳에 둔다. 읽기는 부르는 쪽이 io 로 준다:
// tools/scan-spend.mjs(node)와 hooks/register.tsx(node 를 못 쓸 때 mod 가 직접). node 기능도 엔진 기능도 부르지 않는다.
//
// 쓰는 법: await measureSpend({ root, since, cacheFile, data, io })
//   root = projects 폴더 · since = 시작 시각 ms · cacheFile = 캐시 파일 · data = mod 데이터 폴더(없으면 장부를 안 더한다)
//   io.list(폴더) → [{ name, kind: 'file' | 'dir' | 'other', size, mtimeMs }]  못 읽으면 던진다
//   io.eachLine(파일, 크기, onLine)  줄마다 onLine(글). 던지면 그 파일만 건너뛴다 — 오류에 stop: true 가 있으면 통째로 멈춘다
//   io.exists(경로) · io.readText(경로) · io.writeText(경로, 글)
// 돌려주는 것: { days: { "YYYY-MM-DD": { "<model>|<엔진 버전>": { S: [input, output, cacheRead, write5m, write1h], L: [...] } } }, extra: { "YYYY-MM-DD": 달러 },
//   retro: { "YYYY-MM-DD": { "<model>": [개수, 컴팩트 전 크기 합] } }, calib: [[컴팩트 전 크기, 모델, 달러], …], files, scanned, gone }
//   모델 칸의 "|<엔진 버전>" = 그 요청을 보낸 Claude Code 버전(기록 줄의 version — 요율이 버전으로 갈린다). 버전이 없는 줄은 "<model>" 만
//   extra = 대화 기록에 없는 요청(컴팩트 요청 · 앱 자체 요청 · mod 가 잰 advisor) — 데이터 폴더의 extra/ · turns/ 만 읽는다
//   days 의 advisor 몫(usage.iterations 의 advisor_message — 맨 위 usage 엔 없다)은 mod 장부(extra/ · turns/)가 없는 세션만 — 있으면 장부가 이미 셌다
//   retro = 기록의 컴팩트 경계 중 mod 가 잰 값이 없는 것 — 값은 mod 가 잰 컴팩트(calib)로 어림
//   S = 프롬프트(입력 + 캐시 읽기 + 쓰기) 10만 이하 요청, L = 넘는 요청 — 긴 프롬프트 요율을 가른다
// 캐시: 파일마다 크기 · 수정 시각이 같으면 다시 안 읽는다 — 처음 켤 때만 이번 달 기록을 다 읽는다(기록이 크면 수십 초).

const LONG_OVER = 100_000
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const two = n => String(n).padStart(2, '0')
const dayOf = ms => {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`
}

function slot(obj, key, empty) {
  if (obj[key] === undefined) obj[key] = empty
  return obj[key]
}

const keyOf = path => path.replace(/\\/g, '/')

async function walk(io, dir, depth, since, out) {
  let entries
  try {
    entries = await io.list(dir)
  } catch (err) {
    if (depth === 0) throw err
    return
  }
  for (const e of entries) {
    const path = `${dir}/${e.name}`
    if (e.kind === 'dir') {
      if (depth < 8) await walk(io, path, depth + 1, since, out)
    } else if (e.kind === 'file' && e.name.endsWith('.jsonl') && e.mtimeMs >= since) {
      out.push({ path, key: keyOf(path), size: e.size, mtimeMs: e.mtimeMs, isAgent: /[\\/]subagents[\\/]/.test(path) })
    }
  }
}

const SID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/

export async function linesByRange(size, step, readRange, onLine) {
  let rest = ''
  for (let at = 0; at < size; at += step) {
    const text = await readRange(at, Math.min(step, size - at))
    let from = 0
    for (let end = text.indexOf('\n'); end >= 0; end = text.indexOf('\n', from)) {
      onLine(rest + text.slice(from, end))
      rest = ''
      from = end + 1
    }
    rest += text.slice(from)
  }
  if (rest !== '') onLine(rest)
}

async function scanFile(io, f, own, since) {
  const days = {}
  const compacts = []
  const seenCompact = new Set()
  let lastModel = '?'
  const seen = new Map()
  const adv = {}
  const advised = new Set()
  const addAdvisor = r => {
    const list = (Array.isArray(r.message.usage.iterations) ? r.message.usage.iterations : []).filter(x => x && x.type === 'advisor_message')
    if (list.length === 0) return
    advised.add(r.message.id)
    const at = Date.parse(String(r.timestamp ?? '')) || 0
    if (at < since) return
    const engine = typeof r.version === 'string' && /^\d+\.\d+\.\d+/.test(r.version) ? r.version : ''
    for (const a of list) {
      const input = num(a.input_tokens)
      const read = num(a.cache_read_input_tokens)
      const write = num(a.cache_creation_input_tokens)
      const w1 = Math.min(write, num(a.cache_creation?.ephemeral_1h_input_tokens))
      const model = typeof a.model === 'string' ? a.model : '?'
      const t = slot(slot(slot(adv, dayOf(at), {}), engine ? `${model}|${engine}` : model, {}), input + read + write > LONG_OVER ? 'L' : 'S', [0, 0, 0, 0, 0])
      t[0] += input
      t[1] += num(a.output_tokens)
      t[2] += read
      t[3] += write - w1
      t[4] += w1
    }
  }
  await io.eachLine(f.path, f.size, line => {
    const isCompact = line.includes('"compact_boundary"')
    if (!isCompact && !line.includes('"usage"')) return
    let r
    try {
      r = JSON.parse(line)
    } catch {
      return
    }
    if (isCompact && r.type === 'system' && r.subtype === 'compact_boundary') {
      const at = Date.parse(String(r.timestamp ?? '')) || 0
      const pre = num(r.compactMetadata?.preTokens)
      const key = `${at}|${pre}`
      if (at >= since && pre > 0 && !seenCompact.has(key)) {
        seenCompact.add(key)
        compacts.push([at, pre, lastModel])
      }
      return
    }
    const m = r.message
    if (r.type !== 'assistant' || !m?.usage || !m.id) return
    if (typeof m.model === 'string' && m.model !== '<synthetic>') lastModel = m.model
    if (own && typeof r.sessionId === 'string' && r.sessionId !== own) return
    if (!advised.has(m.id)) addAdvisor(r)
    const prev = seen.get(m.id)
    if (prev) {
      const more = num(m.usage.output_tokens) - prev.output
      if (more > 0) {
        prev.t[1] += more
        prev.output += more
      }
      return
    }
    const at = Date.parse(String(r.timestamp ?? '')) || 0
    if (at < since) return
    const u = m.usage
    const input = num(u.input_tokens)
    const output = num(u.output_tokens)
    const read = num(u.cache_read_input_tokens)
    const write = num(u.cache_creation_input_tokens)
    if (input + output + read + write === 0) return
    const cc = u.cache_creation ?? {}
    let w5 = num(cc.ephemeral_5m_input_tokens)
    let w1 = num(cc.ephemeral_1h_input_tokens)
    const rest = Math.max(0, write - w5 - w1)
    if (f.isAgent) w5 += rest
    else w1 += rest
    const day = dayOf(at)
    const model = typeof m.model === 'string' ? m.model : '?'
    const engine = typeof r.version === 'string' && /^\d+\.\d+\.\d+/.test(r.version) ? r.version : ''
    const tier = input + read + write > LONG_OVER ? 'L' : 'S'
    const t = slot(slot(slot(days, day, {}), engine ? `${model}|${engine}` : model, {}), tier, [0, 0, 0, 0, 0])
    t[0] += input
    t[1] += output
    t[2] += read
    t[3] += w5
    t[4] += w1
    seen.set(m.id, { t, output })
  })
  return { days, compacts, adv }
}

const CACHE_V = 6
async function loadCache(io, cacheFile) {
  try {
    const old = JSON.parse(await io.readText(cacheFile))
    if (!old || !old.files || (old.v !== CACHE_V && old.v !== 5)) return {}
    const kept = Object.entries(old.files).filter(([, hit]) => old.v === CACHE_V || hit?.gone)
    return Object.fromEntries(kept.map(([path, hit]) => [keyOf(path), hit]))
  } catch {
    return {}
  }
}

export async function measureSpend({ root, since, cacheFile, data, io }) {
  const partsOf = path => path.slice(root.length).split(/[\\/]/).filter(Boolean)
  const sessionOf = path => SID.exec(partsOf(path)[1] ?? '')?.[0] ?? null
  const placeOf = path => partsOf(path).slice(1).join('/')
  const cached = await loadCache(io, cacheFile)
  const files = []
  await walk(io, root, 0, since, files)
  const next = { v: CACHE_V, files: {} }
  let scanned = 0
  for (const f of files) {
    const hit = cached[f.key]
    if (hit && hit.size === f.size && hit.mtimeMs === f.mtimeMs) {
      next.files[f.key] = hit
      continue
    }
    try {
      const got = await scanFile(io, f, sessionOf(f.path), since)
      next.files[f.key] = { size: f.size, mtimeMs: f.mtimeMs, days: got.days, compacts: got.compacts, ...(Object.keys(got.adv).length > 0 ? { adv: got.adv } : {}) }
      scanned++
    } catch (err) {
      if (err?.stop) throw err
    }
  }
  const firstDay = dayOf(since)
  const walked = new Set(files.map(f => placeOf(f.path)))
  let gone = 0
  for (const [path, hit] of Object.entries(cached)) {
    if (next.files[path] || walked.has(placeOf(path)) || (await io.exists(path))) continue
    if (!Object.keys(hit.days ?? {}).some(day => day >= firstDay)) continue
    next.files[path] = { ...hit, gone: true }
    gone++
  }
  try {
    await io.writeText(cacheFile, JSON.stringify(next))
  } catch {
  }
  const namesIn = async sub => {
    if (!data) return []
    try {
      return (await io.list(`${data}/${sub}`)).filter(e => e.kind === 'file' && e.name.endsWith('.json')).map(e => e.name)
    } catch {
      return []
    }
  }
  const books = { extra: await namesIn('extra'), turns: await namesIn('turns') }
  const days = {}
  const merge = from => {
    for (const [day, byModel] of Object.entries(from ?? {})) {
      if (day < firstDay) continue
      for (const [model, tiers] of Object.entries(byModel)) {
        for (const [tier, t] of Object.entries(tiers)) {
          const sum = slot(slot(slot(days, day, {}), model, {}), tier, [0, 0, 0, 0, 0])
          for (let i = 0; i < 5; i++) sum[i] += t[i] ?? 0
        }
      }
    }
  }
  const ledgers = new Set([...books.extra, ...books.turns])
  const hasLedger = sid => sid !== null && ledgers.has(`${sid}.json`)
  for (const [path, entry] of Object.entries(next.files)) {
    merge(entry.days)
    if (entry.adv && !hasLedger(sessionOf(path))) merge(entry.adv)
  }
  const { extra, measured } = await readBooks(io, data, books, firstDay)
  return { days, extra, ...compactsOf(next.files, measured, firstDay, sessionOf), files: files.length, scanned, gone }
}

async function readBooks(io, data, books, firstDay) {
  const extra = {}
  const measured = new Map()
  const addMeasured = (n, before, usd) => {
    let list = measured.get(n)
    if (!list) measured.set(n, (list = []))
    if (!list.some(([b]) => b === before)) list.push([before, usd])
  }
  const addDay = (day, usd) => {
    if (day >= firstDay && usd > 0) extra[day] = (extra[day] ?? 0) + usd
  }
  const booked = new Set()
  for (const n of books.extra) {
    try {
      const j = JSON.parse(await io.readText(`${data}/extra/${n}`))
      if (j?.v !== 1 || !j.days) continue
      booked.add(n)
      for (const [day, usd] of Object.entries(j.days)) addDay(day, num(usd))
      for (const c of Array.isArray(j.compacts) ? j.compacts : []) if (Array.isArray(c) && num(c[0]) > 0) addMeasured(n, num(c[0]), num(c[1]))
    } catch {
    }
  }
  for (const n of books.turns) {
    try {
      const j = JSON.parse(await io.readText(`${data}/turns/${n}`))
      for (const t of j?.turns ?? []) {
        if (t?.rebuilt || typeof t?.atMs !== 'number') continue
        for (const d of t.details ?? []) {
          if (d?.compact && num(d.compact.before) > 0) addMeasured(n, num(d.compact.before), num(d.usd))
          if (!booked.has(n) && (d?.app || d?.compact)) addDay(dayOf(t.atMs), num(d.usd))
        }
        if (!booked.has(n)) addDay(dayOf(t.atMs), num(t.advisorUsd))
      }
    } catch {
    }
  }
  return { extra, measured }
}

function compactsOf(entries, measured, firstDay, sessionOf) {
  const retro = {}
  const calib = []
  const bounds = new Map()
  for (const [path, entry] of Object.entries(entries)) {
    const sid = sessionOf(path)
    for (const [at, pre, model] of entry.compacts ?? []) {
      if (dayOf(at) < firstDay) continue
      const key = `${at}|${pre}`
      const b = bounds.get(key)
      if (!b) bounds.set(key, { at, pre, model, sids: new Set(sid ? [sid] : []) })
      else {
        if (sid) b.sids.add(sid)
        if (b.model === '?') b.model = model
      }
    }
  }
  for (const b of [...bounds.values()].sort((x, y) => x.at - y.at)) {
    let hit = null
    for (const sid of b.sids) {
      const list = measured.get(`${sid}.json`) ?? []
      const i = list.findIndex(([before]) => Math.abs(before - b.pre) <= Math.max(1000, b.pre * 0.001))
      if (i >= 0) {
        hit = list.splice(i, 1)[0]
        break
      }
    }
    if (hit) calib.push([b.pre, b.model, hit[1]])
    else {
      const sum = slot(slot(retro, dayOf(b.at), {}), b.model, [0, 0])
      sum[0] += 1
      sum[1] += b.pre
    }
  }
  return { retro, calib }
}
