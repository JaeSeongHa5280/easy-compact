// 오늘 · 이번 달 사용량 재료 — 모든 세션 기록(메인 <세션>.jsonl + 하위 에이전트 <세션>/subagents/*.jsonl)의 요청 토큰을
// 날짜(UTC) · 모델 · 크기 묶음별로 합한다. 값(달러)은 mod 가 공식 요율표(hooks/cost.ts)로 센다 — 요율은 한 곳에만.
// 세는 규칙은 spend-core.mjs 에 있다(node 를 못 쓰면 mod 가 같은 규칙으로 직접 센다). 여기는 node 로 파일을 읽어 주는 몫만.
//
// 쓰는 법: node scan-spend.mjs <projects 폴더> <캐시 파일> <시작 시각 ms> [<mod 데이터 폴더>]
// 출력(JSON 한 줄): spend-core.mjs measureSpend 가 돌려주는 것 그대로 — 꼴은 그 파일 맨 위

import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { dirname, join } from 'node:path'
import { measureSpend } from './spend-core.mjs'

const [root, cacheFile, sinceArg, data] = process.argv.slice(2)
if (!root || !cacheFile) {
  console.error('쓰는 법: node scan-spend.mjs <projects 폴더> <캐시 파일> <시작 시각 ms>')
  process.exit(2)
}

function list(dir) {
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const out = []
  for (const e of entries) {
    if (e.isDirectory()) out.push({ name: e.name, kind: 'dir', size: 0, mtimeMs: 0 })
    else if (e.isFile() && e.name.endsWith('.jsonl')) {
      try {
        const st = statSync(join(dir, e.name))
        out.push({ name: e.name, kind: 'file', size: st.size, mtimeMs: st.mtimeMs })
      } catch {
      }
    } else if (e.isFile()) out.push({ name: e.name, kind: 'file', size: 0, mtimeMs: 0 })
  }
  return out
}

async function eachLine(path, _size, onLine) {
  for await (const line of createInterface({ input: createReadStream(path, 'utf8'), crlfDelay: Infinity })) onLine(line)
}

const io = {
  list,
  eachLine,
  exists: existsSync,
  readText: path => readFileSync(path, 'utf8'),
  writeText: (path, text) => {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
  },
}
measureSpend({ root, since: Number(sinceArg) || 0, cacheFile, data, io })
  .then(out => process.stdout.write(JSON.stringify(out)))
  .catch(err => {
    console.error(String(err?.stack ?? err))
    process.exitCode = 1
  })
