#!/usr/bin/env node
// vk — 편집 계획(plan.json) → 레이어별 투명 렌더(캐시) → ffmpeg 합성. Win/Mac 공통 (Node + ffmpeg)
//   vk ls                         레이어 목록 (짧게)
//   vk nudge <id[,id]> <±초> [--dur ±초]   앞뒤 이동 / 길이 조절 (재렌더 없음)
//   vk set <id> key=값 ...         값 바꾸기 (글자·스타일 바뀌면 그 레이어만 재렌더)
//   vk render [--preview] [--from s --to s] [--alpha | --both]   바뀐 레이어만 렌더 + 합성 (--alpha = 투명 MOV out_alpha.mov, --both = mp4 + MOV)
//   vk from-words <words.json> [--max 10] [--gap 0.3] [--tempo fast]   받아쓰기 → 말자막 레이어 (기존 sub 교체)
//   vk from-script <대본.txt> [--rate 7]   대본 → 말자막 초안(시간 추정) + 시각 메모 목록. 녹화 후 vk align
//   vk align <words.json>        대본 말자막·anchor 레이어를 받아쓰기 시각에 맞춤 (글자는 대본 그대로)
//   vk split <id> <n> / vk merge <id,id>   말자막 묶음 다시 나누기·합치기 (단어 시각 기준)
//   vk silence [--db -35] [--min 0.3] [--keep 0.12] | --clear   무음 구간을 찾아 컷 (plan.cuts, 렌더 때만 적용)
//   vk studio [--port N] [--no-open]   브라우저 편집 화면: 자막 문구·종류·모션·위치(슬라이드바), 자막 길이, 컷 구간 늘리고 줄이기 → 저장하면 plan.json 에 반영, 화면에서 렌더도 가능
//   vk scenes [--th 0.3] [--min 1]   음성 없는 영상: 장면이 바뀌는 시각 찾기 (plan.scenes 에 저장)
//   vk from-lines <문구.txt> [--style 스타일] [--y 1290] [--cps 6]   음성 없는 영상: 줄마다 한 자막. 시각은 장면 전환 + 읽는 시간, '12.5 | 문구' 로 직접 지정도 가능
//   vk add '<레이어 JSON>'   레이어 추가 (type: sub | stroke | clip | fx | sfx | bub | opening | tear)
//   vk sfx [검색어]               효과음 폴더(VK_SFX)에서 파일 찾기
//   vk setup                      처음 한 번: 얼굴 추적용 파이썬 환경 만들기 + ffmpeg·node 점검
//   vk face <영상>                얼굴 위치 추적 → face.json (plan.face 자동 연결)
//   vk transcribe <영상> [--hint ..]   받아쓰기 → words.json (단어 시작 시각은 음성 구간 기준으로 보정, 끄려면 VK_VAD=0)
//   vk prep <영상> [--out src.mp4]   정확히 9:16 인 큰 영상(예: 1440×2560)을 1080×1920 복사본으로 줄임 (원본은 그대로)
//   vk demo [폴더]                 설치 확인용 데모 렌더 (내 영상 필요 없음)
//   vk kit <style|motion|el> [검색어] [--top N]   키트에서 id 찾기 (전체를 읽지 않음)
process.removeAllListeners('warning') // 키트 파일(.js ESM) 경고가 출력을 더럽힘 → 토큰 낭비
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import { spawn, spawnSync } from 'node:child_process'
import { pathToFileURL, fileURLToPath } from 'node:url'

const TPL_VER = 31 // 레이어 템플릿을 바꾸면 올림 → 캐시 전부 무효 (코드 내용 해시도 키에 들어감: codeVer)
const HF = 'hyperframes@0.8.203'
const SELF_DIR = path.dirname(fileURLToPath(import.meta.url))
const KIT_PATH = process.env.VK_KIT || [path.join(SELF_DIR, '..', 'edit-kit.js'), path.join(os.homedir(), '.claude', 'skills', '편집키트', 'edit-kit.js')].find((p) => fs.existsSync(p)) || path.join(SELF_DIR, '..', 'edit-kit.js') // 스킬 폴더 안 vk/ 이면 바로 옆 키트
const KIT_DIR = path.dirname(KIT_PATH)
const IS_WIN = process.platform === 'win32'
const VK_HOME = process.env.VK_HOME || path.join(os.homedir(), '.vk') // 얼굴 추적용 파이썬 환경이 사는 곳 (vk setup)
const GSAP_VER = '3.14.2'
// gsap 은 렌더 때 CDN(jsdelivr)에서 받는다. vk setup 이 npm 으로 받아 둔 로컬 파일이 있으면 그것을 쓴다 (VK_GSAP 로 직접 지정도 가능)
const gsapLocal = () => [process.env.VK_GSAP, path.join(VK_HOME, 'gsap', 'node_modules', 'gsap', 'dist', 'gsap.min.js')].find((p) => p && fs.existsSync(p)) || null
const gsapSrc = () => (gsapLocal() ? './gsap.min.js' : `https://cdn.jsdelivr.net/npm/gsap@${GSAP_VER}/dist/gsap.min.js`)
const VENV_PY = path.join(VK_HOME, 'venv', IS_WIN ? 'Scripts' : 'bin', IS_WIN ? 'python.exe' : 'python')
const PY_ENV = { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' } // Windows 한국어 기본(cp949)이면 파이썬 출력의 한글·기호가 깨지거나(✗) 받아쓰기 출력에서 멈춤 → 항상 UTF-8
const FX_OK = ['확대-120', '급확대-150-170', '느린-확대', '천천히-당겼다-딱', '빨려듦', '화면-흔들', '확대-140-컷', '빠른-축소', '원형-조명'] // 확대·이동(scale·pos)으로 되는 화면 효과 + 원형 조명(어둡게 덮개)
const TEAR_FILES = ['maskL.png', 'rimL.png', 'maskR.png', 'rimR.png'] // 종이 찢김: 가운데 세로 찢김선 기준 왼·오 조각 마스크 + 흰 종이 단면·그림자 (직접 제작)
const OPEN_SETS = { 레몬: ['#f9f9b8', '#f3e080'], 연두: ['#cef2b8', '#a5e088'], 민트: ['#b8f2e3', '#7fe3cd'], 라벤더: ['#d8caf9', '#b9a1f3'], 분홍: ['#fbd5e3', '#f7b5d1'] } // 오프닝 큰 제목 세트색 [채움, 강조]
const HF_TYPES = ['sub', 'stroke', 'opening', 'bub'] // 브라우저 렌더가 필요한 종류. clip은 ffmpeg가 바로 얹음
// ── 효과음 레이어: {"type":"sfx","start":2.0,"dur":1.0,"sfx":"파일이름.wav","db":-12}  sfx = 파일(절대경로·효과음 폴더 기준·plan 폴더 기준)
const SFX_DIR = process.env.VK_SFX || '' // 효과음 파일은 키트에 없음: 사용자가 폴더를 정하거나 sfx 에 파일 경로를 직접 적음
function sfxFile(l) {
  const cands = [l.sfx, ...(SFX_DIR ? [path.join(SFX_DIR, l.sfx)] : []), path.resolve(root, l.sfx)]
  return cands.find((f) => path.isAbsolute(f) && fs.existsSync(f)) || null
}
const sfxCheck = (l) => !l.sfx ? 'sfx(파일)가 비었음' : sfxFile(l) ? null : `효과음 못 찾음 '${l.sfx}' → 파일 경로를 확인하거나 효과음 폴더(VK_SFX)에 넣으세요`

const args = process.argv.slice(2)
const flag = (k, d) => { const i = args.indexOf('--' + k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v }
const has = (k) => { const i = args.indexOf('--' + k); if (i < 0) return false; args.splice(i, 1); return true }
const planPath = path.resolve(flag('plan', 'plan.json'))
const root = path.dirname(planPath)
const vkDir = path.join(root, '.vk')
const die = (m) => { console.error('✗ ' + m); process.exit(1) }

const loadPlan = () => {
  if (!fs.existsSync(planPath)) die(`plan.json 이 없어요 (${planPath}) — 이 영상 작업 폴더에 plan.json 을 먼저 만드세요 (CLAUDE.md 3장 뼈대)`)
  try { return JSON.parse(fs.readFileSync(planPath, 'utf8')) } catch (e) { die(`plan.json 형식 오류 — ${e.message}`) }
}
// 레이어 1개 = 1줄 (Claude가 읽을 때 토큰 적게, diff도 레이어 단위로 보임)
const savePlan = (p) => {
  const { layers, ...head } = p
  const top = Object.entries(head).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
  const ls = [...layers].sort((a, b) => a.start - b.start).map((l) => '  ' + JSON.stringify(l))
  fs.writeFileSync(planPath, `{\n${top.join(',\n')},\n "layers": [\n${ls.join(',\n')}\n ]\n}\n`)
}
const r3 = (x) => Math.round(x * 1000) / 1000
const findLayer = (p, id) => p.layers.find((l) => l.id === id) || die(`레이어 없음: ${id}`)
let K
const kit = async () => { if (!K) K = await import(pathToFileURL(KIT_PATH).href); return K }

// ── 렌더에 영향을 주는 값만 해시 (start는 빠짐 → 앞뒤 이동은 재렌더 없음)
// 키트 코드(vk·edit-kit)가 바뀌면 캐시가 저절로 무효가 되게 내용 해시를 키에 넣음 (업데이트 뒤 예전 렌더를 그대로 쓰던 문제: 모션 정지 수정이 캐시 때문에 안 보였음)
let CODE_VER
const codeVer = () => CODE_VER ??= (() => { const h = crypto.createHash('sha1'); for (const f of [fileURLToPath(import.meta.url), KIT_PATH]) { try { h.update(fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')) } catch {} } return h.digest('hex').slice(0, 8) })()
const layerKey = (l, plan) => {
  const { id, start, ...rest } = l
  if (l.kind === 'card' && l.src) { try { const st = fs.statSync(path.resolve(root, l.src)); rest._f = [st.size, Math.round(st.mtimeMs)] } catch {} } // 이미지가 바뀌면 다시 렌더
  return crypto.createHash('sha1').update(JSON.stringify([TPL_VER, codeVer(), plan.size, plan.fps, rest])).digest('hex').slice(0, 12)
}
const cssStr = (o) => Object.entries(o).map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}:${String(v).replace(/"/g, '&quot;')}`).join(';') // 말풍선 배경 url("data:…")의 따옴표가 style 속성을 끊지 않게

// 새 말풍선 6종 (편집기 captionKit 'NB' 그대로): 동글체, 흰 바탕+검정 펜선 / 검정 폭발만 검정 바탕+흰 글자
const BUB_INK = '#2b2522'
const BUB = {
  '검정폭발': { shape: 'burst', tail: 'none', bg: '#111111', edge: '', text: '#ffffff' },
  '꼬리왼': { shape: 'comic', tail: 'bl', bg: '#ffffff', edge: BUB_INK, text: BUB_INK },
  '꼬리오': { shape: 'comic', tail: 'br', bg: '#ffffff', edge: BUB_INK, text: BUB_INK },
  '꼬리없음': { shape: 'comic', tail: 'none', bg: '#ffffff', edge: BUB_INK, text: BUB_INK },
  '삐죽폭발': { shape: 'comicburst', tail: 'none', bg: '#ffffff', edge: BUB_INK, text: BUB_INK },
  '생각구름': { shape: 'thought', tail: 'br', bg: '#ffffff', edge: BUB_INK, text: BUB_INK },
}

async function validate(plan) {
  const { KIT } = await kit()
  const has = (arr, id) => arr.some((x) => x.id === id)
  for (const l of plan.layers) {
    if (l.type === 'tear' && !l.dur) l.dur = 0.6 // 종이 찢김 기본 0.6초
    if (!(l.dur > 0)) die(`${l.id}: dur가 0 이하`)
    if (l.type === 'sub') {
      if (!has(KIT.textStyles, l.style)) die(`${l.id}: 없는 스타일 '${l.style}' → vk kit style <검색어>`)
      for (const m of [l.in, l.out]) if (m && m !== 'none' && !has(KIT.motions, m)) die(`${l.id}: 없는 모션 '${m}' → vk kit motion <검색어>`)
    } else if (l.type === 'stroke' || l.type === 'clip') {
      const el = KIT.elements.find((e) => e.id === l.el)
      if (!el || el.type !== l.type) die(`${l.id}: ${l.type} 요소 아님 '${l.el}' → vk kit el ${l.type}`)
      if (l.type === 'clip' && !fs.existsSync(path.join(KIT_DIR, el.src))) die(`${l.id}: 파일 없음 ${el.src}`)
      if (l.type === 'clip' && l.fit && plan.layers.find((x) => x.id === l.fit)?.type !== 'sub') die(`${l.id}: fit 은 글자 종이 sub 레이어의 id 여야 해요 ('${l.fit}')`)
    } else if (l.type === 'fx') {
      const m = KIT.motions.find((x) => x.id === l.fx)
      if (!m || m.group !== 'camera') die(`${l.id}: 화면 효과 아님 '${l.fx}' → vk kit motion 화면`)
      if (!FX_OK.includes(l.fx)) die(`${l.id}: '${l.fx}'은 아직 미지원 (확대·이동만: ${FX_OK.join(', ')})`)
    } else if (l.type === 'sfx') {
      const e = sfxCheck(l); if (e) die(`${l.id}: ${e}`)
    } else if (l.type === 'opening') {
      if (!Array.isArray(l.lines) || !l.lines.length) die(`${l.id}: opening 은 lines(줄 배열)가 필요`)
      if (!OPEN_SETS[l.set] && !(l.fill && l.accent)) die(`${l.id}: set(${Object.keys(OPEN_SETS).join('·')}) 또는 fill+accent 필요`)
    } else if (l.type === 'bub') {
      if (!BUB[l.kind]) die(`${l.id}: 말풍선 kind '${l.kind}' 없음 (${Object.keys(BUB).join('·')})`)
      if (!l.text) die(`${l.id}: bub 은 text 가 필요`)
      for (const m of [l.in, l.out]) if (m && !has(KIT.motions, m)) die(`${l.id}: 없는 모션 '${m}'`)
    } else if (l.type === 'tear') {
      for (const n of TEAR_FILES) if (!fs.existsSync(path.join(KIT_DIR, 'assets', '찢김', n))) die(`${l.id}: 찢김 파일 없음 assets/찢김/${n}`)
    } else die(`${l.id}: 모르는 type '${l.type}' (sub | stroke | clip | fx | sfx | tear | opening | bub)`)
  }
}

// Google 폰트(주아·검은고딕 등)는 fontFaceCSS에 안 들어감 → <link>로 따로 불러와야 렌더에 반영
const gfonts = (fonts) => { const g = [...new Set(Object.values(fonts).filter((f) => f.google).map((f) => f.google))]; return g.length ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${g.map((x) => 'family=' + x.replace(/ /g, '+')).join('&')}&display=block">\n` : '' }

// 새 키트: kit.json 글꼴의 file(.kit 기준 상대 경로)을 렌더 폴더(.vk/work/fonts)에 영문 이름으로 복사하고 상대 주소로 불러옴 → CDN·설치 없이 같은 글꼴로 렌더
// (예전엔 base64 로 HTML 안에 넣었는데 글꼴 21MB → HTML 28MB 가 되어 Chrome 이 페이지 여는 데만 50초씩 걸렸음. 파일로 두면 실제로 쓰인 글꼴만 불러옴)
// 이 영상에서 실제로 쓰는 글꼴만 복사·선언 (레이어 HTML·모션 정보에 글꼴 이름이 나오는 것만). 안 쓰는 글꼴(예: 스타일리시 10.9MB)은 렌더 폴더에 넣지 않음, 예전에 복사해 둔 안 쓰는 글꼴 파일은 지움
const usedFonts = (fonts, s) => Object.fromEntries(Object.entries(fonts).filter(([k, f]) => s.includes(f.family) || s.includes(`"font":"${k}"`)))
const fileFonts = (fonts) => { const dir = path.join(vkDir, 'work', 'fonts'); fs.mkdirSync(dir, { recursive: true }); const keep = new Set()
  const css = Object.entries(fonts).filter(([, f]) => f.file && fs.existsSync(path.join(KIT_DIR, f.file))).map(([key, f]) => { const src = path.join(KIT_DIR, f.file), e = path.extname(f.file).slice(1).toLowerCase(), fmt = { woff2: 'woff2', ttf: 'truetype', otf: 'opentype' }[e] || e, name = key.replace(/[^A-Za-z0-9_-]/g, '_') + '.' + e, dst = path.join(dir, name)
    keep.add(name); if (!fs.existsSync(dst) || fs.statSync(dst).size !== fs.statSync(src).size) fs.copyFileSync(src, dst)
    return `@font-face{font-family:'${f.family}';src:url('fonts/${name}') format('${fmt}');font-display:block}` }).join('\n')
  for (const n of fs.readdirSync(dir)) if (!keep.has(n)) fs.rmSync(path.join(dir, n), { force: true })
  return css }
const noFileFonts = (fonts) => Object.fromEntries(Object.entries(fonts).filter(([, f]) => !(f.file && fs.existsSync(path.join(KIT_DIR, f.file))))) // 내장 파일이 있는 글꼴은 local() 전용 선언을 뺌: 설치 안 된 컴퓨터(Windows)에서 document.fonts.load 가 NetworkError 로 실패해 모든 모션이 멈췄음
// ── 아틀라스: 새로 렌더할 레이어를 시간순으로 이어 붙인 HTML 1개 → Chrome 1번만 띄움
async function atlasHTML(items, plan) {
  const FACE = plan.face ? JSON.parse(fs.readFileSync(path.resolve(root, plan.face), 'utf8')) : null
  const { KIT, textStyleCSS, textStyleHTML, fontFaceCSS, strokeShadows } = await kit()
  const [W, H] = plan.size, k = W / 1080
  const specs = [], bodies = []
  items.forEach(({ l, T, D }, i) => {
    let body
    if (l.type === 'sub') {
      const ts = KIT.textStyles.find((s) => s.id === l.style)
      const ks = k * (l.scale || 1), css = textStyleCSS(ts, ks, KIT.fonts), inId = l.in === 'none' ? null : (l.in || ts.defaultIn || null), inM = inId && KIT.motions.find((m) => m.id === inId)
      // 도입부 제목 7·8·9: 괄호(parens)는 글자와 따로 얇게, 작은 윗줄(label)은 글자 상자 위에 붙임, smallWords(vs 등)는 작게
      let text = l.text
      const par = ts.parens && /^\(.*\)$/s.test(text) && (text = text.slice(1, -1), true), lab = ts.label && l.label
      let html = textStyleHTML(ts, text)
      if (ts.smallWords) html = html.split(/(<[^>]+>)/).map((p) => p.startsWith('<') ? p : Object.entries(ts.smallWords).reduce((a, [w, sz]) => a.split(w).join(`<span style="font-size:${sz}em">${w}</span>`), p)).join('')
      let inner = `<div class="tx" style="${cssStr(css)};max-width:${W - 120}px">${html}</div>`
      // stars(별점 줄)·twinkle(반짝이)·arc(위로 휜 글자)·label badge(번호 동그라미)·label pos center(비스듬한 사인)
      const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'), nStars = ts.stars ? (l.stars ?? ts.stars.count) : 0, twk = ts.twinkle && (l.twinkle ?? ts.twinkle.on) ? ts.twinkle : null
      const STAR5 = 'M50 4 L62 36 L96 38 L69 59 L79 93 L50 73 L21 93 L31 59 L4 38 L38 36 Z'
      if (ts.arc) { // 글자를 원호 위에 하나씩 놓음 (A.step = 글자 사이 각도, A.radius = 반지름 px)
        const A = ts.arc, R = A.radius * ks, ch = [...text], n = ch.length, sz = ts.size * ks, rad = (a) => a * Math.PI / 180, half = (n - 1) / 2 * A.step
        const tf = (a) => `rotate(${a}deg)${ts.scaleX && ts.scaleX !== 100 ? ` scaleX(${ts.scaleX / 100})` : ''}`
        const one = (c, a) => `<div style="${cssStr({ ...css, transform: tf(a) })};position:absolute;left:${W / 2 + Math.sin(rad(a)) * R - sz}px;top:${R - Math.cos(rad(a)) * R}px;width:${sz * 2}px;line-height:1">${esc(c)}</div>`
        const st = A.star ? [-1, 1].map((sd) => { const a = sd * (half + A.star.gap), s = A.star.size * ks; return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="position:absolute;left:${W / 2 + Math.sin(rad(a)) * R - s / 2}px;top:${R - Math.cos(rad(a)) * R + sz * 0.5 - s / 2}px;transform:rotate(${a}deg);overflow:visible;filter:drop-shadow(0 0 ${3 * ks}px #333) drop-shadow(0 0 ${3 * ks}px #333)"><path d="${STAR5}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>` }).join('') : ''
        inner = `<div class="tw" style="position:relative;width:${W}px;height:${R - Math.cos(rad(half)) * R + sz * 1.3}px">${ch.map((c, j) => one(c, (j - (n - 1) / 2) * A.step)).join('')}${st}</div>`
      } else if (par || lab || inM?.neon || nStars || twk) {
        const L = ts.label, lf = lab && KIT.fonts[L.font], lsh = lab ? [L.stroke ? strokeShadows([L.stroke], ks) : L.shadow === false || L.badge ? '' : `0 ${ks}px ${6 * ks}px rgba(0,0,0,.6)`, ...(L.glows || []).map(([x, y, b, c, a]) => `${x * ks}px ${y * ks}px ${b * ks}px ${c}${Math.round((a ?? 1) * 255).toString(16).padStart(2, '0')}`)].filter(Boolean).join(', ') || 'none' : ''
        const lpos = !lab ? '' : L.badge ? `bottom:calc(100% + ${(L.gap ?? 10) * ks}px);left:50%;transform:translateX(-50%);width:${L.size * 1.55 * ks}px;height:${L.size * 1.55 * ks}px;border-radius:50%;background:${L.badge};display:flex;align-items:center;justify-content:center;box-shadow:0 ${ks}px ${4 * ks}px rgba(0,0,0,.35)`
          : L.pos === 'center' ? `left:50%;top:50%;transform:translate(-50%,-50%) translate(${(L.dx || 0) * ks}px,${(L.dy || 0) * ks}px) rotate(${L.rotate || 0}deg)` : `bottom:calc(100% + ${(L.gap ?? 10) * ks}px);${L.align === 'left' ? 'left:0' : 'left:50%;transform:translateX(-50%)'}`
        const lst = lab ? `position:absolute;${lpos};white-space:pre;line-height:1.1;font-family:${lf ? lf.css : L.font};font-size:${L.size * ks}px;color:${L.color};text-shadow:${lsh}` : ''
        const stars = nStars ? `<div class="srow" style="position:absolute;left:50%;top:calc(100% + ${(ts.stars.gap ?? 10) * ks}px);transform:translateX(-50%);display:flex;gap:${8 * ks}px">${Array.from({ length: nStars }, () => `<svg width="${ts.stars.size * ks}" height="${ts.stars.size * ks}" viewBox="0 0 100 100" style="filter:drop-shadow(0 0 ${8 * ks}px rgba(255,255,255,.9))"><path d="${STAR5}" fill="${ts.stars.fill || '#ffd84a'}" stroke="${ts.stars.edge || '#e8a21a'}" stroke-width="3" stroke-linejoin="round"/></svg>`).join('')}</div>` : ''
        inner = `<div class="tw" style="position:relative;display:inline-block">${lab ? `<div class="lb" style="${lst}">${L.type ? [...String(l.label)].map((c) => `<span style="opacity:0">${esc(c)}</span>`).join('') : esc(l.label)}</div>` : ''}${inner}${stars}</div>`
        if (par) { const P = ts.parens, pf = KIT.fonts[P.font], ps = `display:inline-block;font-family:${pf ? pf.css : P.font};font-size:${ts.size * P.size * ks}px;line-height:1;color:${P.color};transform:scaleY(${P.scaleY || 1});margin:0 ${14 * ks}px;text-shadow:0 0 ${3 * ks}px rgba(0,0,0,.5)`
          inner = `<div style="display:inline-flex;align-items:center"><span style="${ps}">(</span>${inner}<span style="${ps}">)</span></div>` }
      }
      body = `<div class="box" style="top:${l.y ?? ts.defaultY ?? 1290}px${ts.anchor === 'center' ? ';transform:translateY(-50%)' : ''}"><div class="mv">${inner}</div></div>` // anchor center = y 가 글자 묶음의 가운데 (줄이 늘어도 위아래로 같이 늘어남)
      specs.push({ T, D, in: inId, typ: l.typing ?? ts.typing ?? null, out: l.out || null, loop: l.loop || ts.defaultLoop || null, wiggle: l.wiggle === false ? null : (l.wiggle || ts.wiggle || null), ...(inM?.neon && { nz: { fill: ts.fill, strokes: ts.strokes, glow: ts.neonGlow || ts.strokes[0]?.color || '#ffffff', k: ks } }), ...(lab && ts.label.type && { lt: { s: ts.label.type, at: ts.label.at ?? 0 } }),
        ...(ts.cursor && { cur: ks }), ...(lab && ts.label.in && { lin: { ...ts.label.in, k: ks } }), ...(nStars && ts.stars.pop && { pop: ts.stars.pop }), ...(twk && { twk: { ...twk, k: ks } }), ...(ts.flash && { fl: { ...ts.flash, strokes: ts.strokes, glows: ts.glows || [], k: ks } }) }) // 스타일에 defaultIn·defaultLoop 가 있으면 레이어에서 안 적어도 적용
    } else if (l.type === 'opening') {
      const [F, A] = OPEN_SETS[l.set] || [l.fill, l.accent]
      body = `<div class="mv" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px"></div>`
      specs.push({ T, D, open: { lines: l.lines, F, A, seed: l.seed ?? 4, y: l.y ?? 940, font: l.font || 'chosun', width: l.width ?? 570, tscale: l.tscale ?? 0.82, star: l.star ?? 0.7, below: l.starBelow ?? false, cps: l.cps ?? 0.07, spin: l.spin ?? 14, period: l.period ?? 4.2, ls: l.ls ?? -0.14, sx: l.sx ?? 0.85 } })
    } else if (l.type === 'bub') {
      const B = BUB[l.kind], sc = l.scale ?? (/^꼬리(왼|오)$/.test(l.kind) ? 0.85 : 1.1) // 기본 크기: 꼬리왼·꼬리오 85%, 나머지 110%
      body = `<div class="box bubbox" style="top:${l.y ?? 1040}px;left:${l.dx ?? 0}px"><div class="mv" style="position:relative"><div class="bt" style="position:relative;z-index:1;padding:${16 * sc * k}px;font-family:'Kit dongle';font-size:${76 * sc * k}px;line-height:1.1;white-space:pre;text-align:center;color:${B.text}">${String(l.text).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div></div></div>`
      specs.push({ T, D, in: l.in || null, out: l.out || null, loop: l.loop || null, bub: { ...B, k: sc * k } })
    } else {
      body = `<div class="mv" style="position:absolute;left:${l.x - l.size / 2}px;top:${l.y - l.size / 2}px;width:${l.size}px;height:${l.size}px"></div>`
      specs.push({ T, D, el: l.el, color: l.color, width: l.width, size: l.size })
    }
    bodies.push(`<div class="clip" id="L${i}" data-start="${T}" data-duration="${D}">${body}</div>`)
  })
  const total = items.reduce((a, x) => a + x.D, 0)
  return `<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=${W}, height=${H}">
<script src="${gsapSrc()}"></script>
${gfonts(KIT.fonts)}<style>${fontFaceCSS(noFileFonts(KIT.fonts))}
${fileFonts(usedFonts(KIT.fonts, bodies.join('\n') + JSON.stringify(specs)))}
*{margin:0;padding:0;box-sizing:border-box} html,body{width:${W}px;height:${H}px;overflow:hidden;background:transparent}
#root{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.box{position:absolute;left:0;width:${W}px;display:flex;justify-content:center} .box .mv{display:inline-block;transform-origin:50% 50%} .bubbox{height:0;align-items:center}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${r3(total)}" data-width="${W}" data-height="${H}">
${bodies.join('\n')}</div>
<script type="module">
import { KIT, sampleMotion, stateToStyle, applyStyle, strokeSVG, displaceAttrs, waveOffset, strokeShadows } from './edit-kit.js'
const SP = ${JSON.stringify(specs)}, W = ${W}, H = ${H}
const M = (id) => KIT.motions.find((m) => m.id === id), mv = SP.map((_, i) => document.querySelector('#L' + i + ' .mv'))
// 제자리 꾸불꾸불: 글자마다 span 으로 나눠 프레임(fps)마다 위치·기울기를 조금씩 바꿈 (스타일의 wiggle = {amp 픽셀, rot 도, fps})
SP.forEach((S, i) => { if (!S.wiggle) return; const w = document.createTreeWalker(mv[i], NodeFilter.SHOW_TEXT), ns = []; while (w.nextNode()) ns.push(w.currentNode)
  ns.forEach((n) => { const f = document.createDocumentFragment(); for (const ch of n.textContent) { if (/\s/.test(ch)) f.append(ch); else { const sp = document.createElement('span'); sp.className = 'wg'; sp.style.display = 'inline-block'; sp.textContent = ch; f.append(sp) } } n.replaceWith(f) }) })

// 글자 단위 물결(wave 가 있는 반복 모션): 글자마다 span(.wv)으로 나눠 draw 에서 세로로 흔듦
SP.forEach((S, i) => { if (S.wiggle || S.bub) return; const mo = S.loop ? M(S.loop) : null, wv = !!(mo && mo.layers.some((L) => L.waveH)), cl = mo && mo.layers.find((L) => L.chMode); if (cl) S.chm = { mode: cl.chMode, f: cl.chF || 0.5, ph: cl.chPh || 0.5, amp: cl.chAmp || 0, rot: cl.chRot || 0, duty: cl.chDuty || 0.35, origin: cl.chOrigin || '50% 100%' }; if (!wv && !S.typ && !S.chm) return; S.wvS = wv; S.tyS = !!S.typ; if (wv) { const L0 = mo.layers.find((L) => L.waveH); if (L0.wobRot || L0.wobSq) S.wob = { rot: L0.wobRot || 0, sq: L0.wobSq || 0, h: L0.waveH } } const w = document.createTreeWalker(mv[i], NodeFilter.SHOW_TEXT), ns = []; while (w.nextNode()) ns.push(w.currentNode)
  ns.forEach((n) => { const f = document.createDocumentFragment(); for (const ch of n.textContent) { if (ch.trim() === '') f.append(ch); else { const sp = document.createElement('span'); sp.className = 'wv'; sp.style.display = 'inline-block'; sp.textContent = ch; f.append(sp) } } n.replaceWith(f) }) })

// ── 도입부 모션: 글자마다-톡(charPop) = 글자마다 span(.cp), 줄(<br>)마다 0번부터 다시 세서 여러 줄이 동시에 진행
const bz = (cp, x) => { let lo = 0, hi = 1, u = x; for (let n = 0; n < 24; n++) { u = (lo + hi) / 2; const bx = 3 * cp[0] * u * (1 - u) * (1 - u) + 3 * cp[2] * u * u * (1 - u) + u * u * u; if (bx < x) lo = u; else hi = u } return 3 * cp[1] * u * (1 - u) * (1 - u) + 3 * cp[3] * u * u * (1 - u) + u * u * u }
const c01 = (v) => Math.max(0, Math.min(1, v)), EZ = [0.2, 0.8, 0.3, 1]
SP.forEach((S, i) => { const mo = S.in && M(S.in); if (!mo || !mo.charPop) return; const tx = mv[i].querySelector('.tx'); if (!tx) return; S.cps = []; let line = 0, j = 0
  const walk = (node) => { for (const n of [...node.childNodes]) { if (n.nodeName === 'BR') { line++; j = 0 } else if (n.nodeType === 3) { const f = document.createDocumentFragment(); for (const ch of n.textContent) { if (ch.trim() === '') { f.append(ch); continue } const sp = document.createElement('span'); sp.className = 'cp'; sp.style.display = 'inline-block'; sp.style.transformOrigin = '50% 60%'; sp.style.opacity = '0'; sp.textContent = ch; f.append(sp); S.cps.push({ e: sp, j: j++ }) } n.replaceWith(f) } else walk(n) } }
  walk(tx) })
// 네온-써짐-이중선(neon) = 글자 상자 위에 반짝이 별 SVG
SP.forEach((S, i) => { const mo = S.in && M(S.in); if (!mo || !mo.neon || !S.nz) return; const tw = mv[i].querySelector('.tw'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none'
  S.stars = []; for (let n = 0; n < mo.neon.sparkles; n++) { const pa = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pa.setAttribute('d', 'M0,-1C.1,-.25 .25,-.1 1,0C.25,.1 .1,.25 0,1C-.1,.25 -.25,.1 -1,0C-.25,-.1 -.1,-.25 0,-1Z'); pa.setAttribute('fill', '#fff'); pa.setAttribute('opacity', '0'); pa.style.filter = 'drop-shadow(0 0 ' + (6 * S.nz.k) + 'px #fff)'; svg.append(pa); S.stars.push(pa) }
  tw.append(svg) })
const hx = (h) => [1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16)), hr = (n, s) => { const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x) }
function neonDraw(S, i, t) { const N = M(S.in).neon, Z = S.nz, tx = mv[i].querySelector('.tx'), k = Z.k
  const w = bz([0.3, 0.2, 0.4, 1], c01((t - N.at) / N.write)), set = c01((t - N.at - N.write) / N.settle), g = 1 - set
  tx.style.clipPath = w >= 1 ? 'none' : 'inset(-40% ' + ((1 - w) * 110 - 10).toFixed(2) + '% -40% -10%)' // 왼쪽부터 써짐 (끝나면 자르기 없앰: 외곽선이 잘리지 않게)
  const G = hx(Z.glow), Fi = hx(Z.fill), lt = G.map((c) => c + (255 - c) * N.lighten)
  tx.style.color = 'rgb(' + lt.map((c, j) => Math.round(c + (Fi[j] - c) * set)).join(',') + ')' // 네온일 땐 밝은 강조색 → 굳으며 스타일 글자색
  const sh = []; if (set > 0.01) sh.push(strokeShadows(Z.strokes.map((s) => ({ color: s.color, width: s.width * set })), k))
  if (g > 0.01) sh.push('0 0 ' + (18 * k) + 'px rgba(' + G.join(',') + ',' + g.toFixed(3) + '),0 0 ' + (40 * k) + 'px rgba(' + G.join(',') + ',' + (0.8 * g).toFixed(3) + ')')
  tx.style.textShadow = sh.join(',')
  const bw = tx.offsetWidth * (S.sxw ? S.sxw.sx : 1), bh = tx.offsetHeight, n = S.stars.length // 장평을 줄였으면 보이는 폭 기준
  S.stars.forEach((pa, j) => { const age = t - (N.at + j / n * N.write); if (age < 0 || age > N.linger) { pa.setAttribute('opacity', '0'); return }
    const x = j / n * bw + (hr(j, 3) - 0.5) * 50 * k, y = bh * (0.1 + hr(j, 5) * 0.8) - age * 90 * k, r = (9 + hr(j, 7) * 14) * k * (1 - age / 0.8)
    pa.setAttribute('opacity', (1 - age / N.linger).toFixed(3)); pa.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (age * 200).toFixed(1) + ') scale(' + r.toFixed(2) + ')') }) }

// 반짝이(twinkle) = 글자 상자 둘레(ring) 또는 안쪽에 별·작은 점·하트가 각자 다른 박자로 반짝임
const HEART = 'M0,.85C-1.1,0 -1,-.85 -.5,-.85C-.2,-.85 0,-.6 0,-.45C0,-.6 .2,-.85 .5,-.85C1,-.85 1.1,0 0,.85Z', STAR4 = 'M0,-1C.1,-.25 .25,-.1 1,0C.25,.1 .1,.25 0,1C-.1,.25 -.25,.1 -1,0C-.25,-.1 -.1,-.25 0,-1Z'
SP.forEach((S, i) => { if (!S.twk) return; const tw = mv[i].querySelector('.tw'); if (!tw) return; const Z = S.twk, NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none'
  S.tws = []; for (let n = 0; n < Z.n; n++) { const kind = n % 4 === 2 ? 'dot' : n % 4 === 3 ? 'heart' : 'star', el = document.createElementNS(NS, kind === 'dot' ? 'circle' : 'path'); if (kind === 'dot') el.setAttribute('r', '1'); else el.setAttribute('d', kind === 'heart' ? HEART : STAR4)
    el.setAttribute('fill', '#fff'); el.style.filter = 'drop-shadow(0 0 ' + (5 * Z.k) + 'px #fff) drop-shadow(0 0 ' + (10 * Z.k) + 'px rgba(255,255,255,.8))'; svg.append(el)
    const a = hr(n, Z.seed) * 6.2832, rr = 0.8 + hr(n, Z.seed + 1) * 0.35
    S.tws.push({ el: el, ux: Z.ring ? Math.cos(a) * rr : (hr(n, Z.seed + 2) - 0.5) * 2, uy: Z.ring ? Math.sin(a) * rr : (hr(n, Z.seed + 3) - 0.5) * 2, s: (kind === 'dot' ? 2.5 + hr(n, Z.seed + 4) * 2.5 : kind === 'heart' ? 8 + hr(n, Z.seed + 4) * 8 : 8 + hr(n, Z.seed + 4) * 16) * Z.k, ph: hr(n, Z.seed + 5) * 6.28, f: 2 + hr(n, Z.seed + 6) * 3 }) }
  tw.append(svg); S.twE = tw })
function refDraw(S, i, t) { // 커서·라벨·별점·플래시·반짝이 프레임별 처리
  if (S.cur) { if (!S.cE) { S.cE = document.createElement('span'); S.cE.style.cssText = 'display:inline-block;width:' + (5 * S.cur) + 'px;height:.95em;background:currentColor;vertical-align:-.12em;margin-left:' + (6 * S.cur) + 'px' } // 타자기 커서: 다 쓰고 0.25초 뒤 사라짐
    const sp = mv[i].querySelectorAll('.wv'), n = [...sp].filter((e, j) => t >= 0.08 + j * S.typ).length, end = 0.08 + (sp.length - 1) * S.typ
    if (sp.length && t >= 0.03 && t < end + 0.25) { if (n) sp[n - 1].after(S.cE); else sp[0].before(S.cE) } else S.cE.remove() }
  if (S.lin) { const lb = mv[i].querySelector('.lb'), v = 1 - Math.pow(1 - c01((t - S.lin.at) / S.lin.dur), 3); lb.style.opacity = v; lb.style.marginLeft = ((1 - v) * (S.lin.dx || 0) * S.lin.k).toFixed(1) + 'px' } // 사인 등 윗칸이 옆에서 스윽
  if (S.pop) mv[i].querySelectorAll('.srow svg').forEach((e, j) => { const w = c01((t - S.pop.at - j * S.pop.stagger) / S.pop.dur), sc = w < 0.6 ? w / 0.6 * 1.1 : 1.1 - (w - 0.6) / 0.4 * 0.1; e.style.transform = 'scale(' + sc.toFixed(4) + ')'; e.style.opacity = w > 0 ? 1 : 0 }) // 별 하나씩 뿅
  let amp = c01(t / 0.12)
  if (S.fl) { const F = S.fl, f = Math.sin(Math.PI * c01((t - F.at) / F.dur)), tx = mv[i].querySelector('.tx'); amp *= 1 + f * 1.6 // 반짝 플래시: 네온이 확 커졌다 가라앉음
    tx.style.textShadow = [strokeShadows(F.strokes, F.k)].concat(F.glows.map((g) => { const c = hx(g[3]); return (g[0] * F.k) + 'px ' + (g[1] * F.k) + 'px ' + (g[2] * F.k * (1 + f * 1.2)).toFixed(1) + 'px rgba(' + c.join(',') + ',' + Math.min(1, (g[4] ?? 1) + f * 0.4).toFixed(3) + ')' })).join(',') }
  if (S.tws) { const bw = S.twE.offsetWidth, bh = S.twE.offsetHeight, Z = S.twk; for (const q of S.tws) { const v = 0.5 + 0.5 * Math.sin(t * q.f * 6.2832 + q.ph), s = q.s * (0.35 + 0.65 * v) * amp
    q.el.setAttribute('opacity', ((0.25 + 0.75 * v) * c01(amp * 3)).toFixed(3)); q.el.setAttribute('transform', 'translate(' + (bw / 2 + q.ux * bw / 2 * Z.sx).toFixed(1) + ' ' + (bh / 2 + q.uy * bh / 2 * Z.sy).toFixed(1) + ') scale(' + Math.max(0.01, s).toFixed(2) + ')') } }
}

// ── 말풍선: 편집기 comicPath 이식. 글자 상자를 재서 윤곽(SVG)을 px로 그림 (글자 상자 × [kx,ky] = 말풍선 크기)
const BK = { burst: [1.5, 1.8], comic: [1.4, 1.55], comicburst: [1.6, 1.9], thought: [1.4, 1.55] }
function bubParts(shape, W, H, tail) {
  const flip = tail === 'br' ? -1 : 1, f = (n) => n.toFixed(1)
  const wob = (a) => 1 + 0.04 * Math.sin(2 * a + 0.6) + 0.03 * Math.sin(3 * a + 1.7) + 0.018 * Math.sin(5 * a) + 0.009 * Math.sin(9 * a + 2.1) + 0.006 * Math.sin(14 * a)
  const edge = (a) => { const q = wob(a); return [Math.cos(a) * (W / 2) * q, Math.sin(a) * (H / 2) * q] }
  let body = '', tl = ''
  if (shape === 'burst') { const n = 14; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? 0.8 : 1; body += (i ? 'L' : 'M') + f(Math.cos(a) * W / 2 * q) + ' ' + f(Math.sin(a) * H / 2 * q) } return [body + 'Z', ''] }
  if (shape === 'comicburst') { const n = 9; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2 + 0.2, q = i % 2 ? 0.66 : 1 - 0.07 * Math.sin(i * 2.3); body += (i ? 'L' : 'M') + f(Math.cos(a) * W / 2 * q) + ' ' + f(Math.sin(a) * H / 2 * q) } return [body + 'Z', ''] }
  for (let i = 0; i <= 72; i++) { const e = edge(i / 72 * Math.PI * 2); body += (i ? 'L' : 'M') + f(e[0]) + ' ' + f(e[1]) }
  body += 'Z'
  if (shape === 'thought') {
    if (tail !== 'none') { const c = [[flip * 0.3 * W, 0.58 * H, 0.055 * H], [flip * 0.4 * W, 0.7 * H, 0.03 * H]]; for (const q of c) tl += 'M' + f(q[0] + q[2]) + ' ' + f(q[1]) + 'A' + f(q[2]) + ' ' + f(q[2]) + ' 0 1 0 ' + f(q[0] - q[2]) + ' ' + f(q[1]) + 'A' + f(q[2]) + ' ' + f(q[2]) + ' 0 1 0 ' + f(q[0] + q[2]) + ' ' + f(q[1]) + 'Z' }
    return [body, tl]
  }
  if (tail === 'bl' || tail === 'br') {
    const e1 = edge(Math.PI * 0.5), e2 = edge(flip === 1 ? Math.PI * 0.75 : Math.PI * 0.25)
    const bx1 = e1[0] * 0.86, by1 = e1[1] * 0.86, bx2 = e2[0] * 0.86, by2 = e2[1] * 0.86, tx = -flip * 0.44 * W, ty = 0.58 * H
    tl = 'M' + f(bx1) + ' ' + f(by1) + 'Q' + f((bx1 + tx) / 2) + ' ' + f((by1 + ty) / 2 + 0.07 * H) + ' ' + f(tx) + ' ' + f(ty) + 'Q' + f((bx2 + tx) / 2) + ' ' + f((by2 + ty) / 2 + 0.06 * H) + ' ' + f(bx2) + ' ' + f(by2) + 'Z'
  }
  return [body, tl]
}
const fontWait = (css) => document.fonts.load('100px ' + css.split(',')[0]).catch((e) => console.log('vk-font-fail ' + css.split(',')[0] + ' ' + (e && e.name))) // 글꼴이 안 불러와져도 아래 타임라인 등록까지 가야 함(여기서 멈추면 모든 모션이 정지)
if (SP.some((S) => S.bub)) await fontWait(KIT.fonts.dongle.css)
SP.forEach((S, i) => {
  if (!S.bub) return
  const B = S.bub, tb = mv[i].firstChild, bw = tb.offsetWidth, bh = tb.offsetHeight, kk = BK[B.shape], Wd = bw * kk[0], Hd = bh * kk[1], ps = bubParts(B.shape, Wd, Hd, B.tail)
  const sw = B.edge ? 7.2 * B.k + '' : '0', st = B.edge ? ' stroke="' + B.edge + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"' : ''
  const fill = ' fill="' + B.bg + '"'
  let g = ''
  if (B.edge) g += '<path d="' + ps[0] + '" fill="none"' + st + '/>' + (ps[1] ? '<path d="' + ps[1] + '" fill="none"' + st + '/>' : '')
  g += '<path d="' + ps[0] + '"' + fill + '/>' + (ps[1] ? '<path d="' + ps[1] + '"' + fill + '/>' : '') + '<path d="' + ps[0] + '"' + fill + '/>'
  const d = document.createElement('div')
  d.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (-Wd / 2) + ' ' + (-Hd / 2) + ' ' + Wd + ' ' + Hd + '" style="position:absolute;overflow:visible;left:' + (bw / 2 - Wd / 2) + 'px;top:' + (bh / 2 - Hd / 2) + 'px;width:' + Wd + 'px;height:' + Hd + 'px">' + g + '</svg>'
  mv[i].insertBefore(d.firstChild, tb)
})

// ── 오프닝 큰 제목: 타자기(글자 cps초) + 흩뿌린 별(시드) 제자리 회전
const SPATH = 'M0,-1C.1,-.25 .25,-.1 1,0C.25,.1 .1,.25 0,1C-.1,.25 -.25,.1 -1,0C-.25,-.1 -.1,-.25 0,-1Z'
function rngf(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
if (SP.some((S) => S.open)) for (const S of SP) if (S.open) await fontWait(KIT.fonts[S.open.font].css)
const OPS = SP.map((S, i) => {
  if (!S.open) return null
  const O = S.open, fam = KIT.fonts[O.font].css, cv = document.createElement('canvas').getContext('2d'); cv.font = '100px ' + fam; cv.letterSpacing = (O.ls * 100) + 'px'
  const meas = (t) => cv.measureText(t).width * O.sx
  const n = O.lines.length, sz = Math.min(104 * 3 * O.tscale, ...O.lines.map((t) => O.width / meas(t) * 100)), lh = sz * 1.04
  const wmax = Math.max(...O.lines.map((t) => meas(t) * sz / 100)), cy = O.y
  const b = { x0: W / 2 - wmax / 2, x1: W / 2 + wmax / 2, y0: cy - lh * (n / 2 - 0.05), y1: cy + lh * (n / 2 - 0.05) }
  const root = mv[i]; root.style.filter = 'drop-shadow(0 6px 7px rgba(0,0,0,.22))'
  const chars = []
  O.lines.forEach((t, li) => {
    const row = document.createElement('div'); row.style.cssText = 'position:absolute;left:0;width:' + W + 'px;top:' + (cy - (n - 1) / 2 * lh + li * lh - lh / 2) + 'px;height:' + lh + 'px;line-height:' + lh + 'px;text-align:center;white-space:pre;font-family:' + fam + ';font-size:' + sz + 'px;letter-spacing:' + (O.ls * sz) + 'px;color:' + O.F + ';transform:scaleX(' + O.sx + ');transform-origin:50% 50%'
    for (const ch of t) { const sp = document.createElement('span'); sp.textContent = ch; sp.style.opacity = '0'; row.append(sp); chars.push(sp) }
    root.append(row)
  })
  // 별 흩뿌림 (360x640 좌표에서 시드로 뽑고 x3): 위·아래·좌·우 번갈아, 큰 별은 위·아래, 글자에서 간격 유지
  const R = rngf(O.seed), GAP = 28, bb = { x0: b.x0 / 3, x1: b.x1 / 3, y0: b.y0 / 3, y1: b.y1 / 3 }, out = []
  const sizes = [20, 15, 13, 11, 10, 8, 17, 12], kinds = ['f', 'o', 'f', 'f', 'o', 'f', 'f', 'o'], order = [0, 1, 2, 3, 1, 0, 3, 2]
  for (let k = 0; k < 8; k++) {
    const sec = order[k]; let r = sizes[k]; if (sec > 1) r = Math.min(r, 13)
    for (let tr = 0; tr < 400; tr++) {
      let x, y
      if (sec === 0) { x = 30 + R() * 300; y = 70 + R() * (bb.y0 - GAP - r - 70) }
      else if (sec === 1) { x = 30 + R() * 300; y = bb.y1 + GAP + r + R() * (590 - (bb.y1 + GAP + r)) }
      else if (sec === 2) { x = 14 + R() * (bb.x0 - GAP - r - 14); y = bb.y0 - 10 + R() * (bb.y1 - bb.y0 + 20) }
      else { x = bb.x1 + GAP + r + R() * (346 - (bb.x1 + GAP + r)); y = bb.y0 - 10 + R() * (bb.y1 - bb.y0 + 20) }
      if (x < r + 8 || x > 352 - r || y < r + 8 || y > 632 - r) continue
      const dx = Math.max(bb.x0 - x, 0, x - bb.x1), dy = Math.max(bb.y0 - y, 0, y - bb.y1)
      if (Math.hypot(dx, dy) < GAP + r) continue
      if (out.some((o) => Math.hypot(o.x - x, o.y - y) < (o.r + r) * 1.25 + 14)) continue
      out.push({ x: x * 3, y: y * 3, r: r * 3 * O.star, k: kinds[k], ph: R() * 6.283, sec }); break
    }
  }
  if (!O.below) out.splice(0, out.length, ...out.filter((s) => s.sec !== 1)) // 글자 아래 별은 기본 끔 (starBelow:true 로 켬). 나머지 별 자리는 그대로
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.style.cssText = 'position:absolute;left:0;top:0'
  const gs = out.map((s) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), pa = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pa.setAttribute('d', SPATH)
    if (s.k === 'f') pa.setAttribute('fill', O.A); else { pa.setAttribute('fill', 'none'); pa.setAttribute('stroke', O.F); pa.setAttribute('stroke-width', (6 / s.r).toFixed(3)); pa.setAttribute('stroke-linejoin', 'round') }
    g.append(pa); svg.append(g); return g })
  root.append(svg)
  return { chars, out, gs, O }
})
const backOut = (u) => { u = Math.max(0, Math.min(1, u)); const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2) }
function openDraw(i, t) {
  const q = OPS[i], O = q.O, N = q.chars.length
  q.chars.forEach((c, k) => { c.style.opacity = t >= 0.1 + k * O.cps ? '1' : '0' })
  const t0 = 0.1 + N * O.cps * 0.45
  q.gs.forEach((g, k) => { const s = q.out[k], u = (t - t0 - k * 0.07) / 0.28, sc = backOut(u), a = u > 0 ? O.spin * Math.sin(6.283 * (t - t0) / O.period + s.ph) : 0
    g.setAttribute('transform', 'translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ') rotate(' + a.toFixed(2) + ') scale(' + (s.r * sc).toFixed(2) + ')') })
}
// 뒤틀기 모션: 요소마다 SVG 필터(feTurbulence+feDisplacementMap)를 한 번 만들고 프레임마다 값을 바꿈
const NSV = 'http://www.w3.org/2000/svg', DSV = document.createElementNS(NSV, 'svg'); DSV.setAttribute('width', '0'); DSV.setAttribute('height', '0'); DSV.style.position = 'absolute'; document.body.append(DSV)
const DFL = {}
function dispId(i, st) {
  let f = DFL[i]
  if (!f) {
    const fl = document.createElementNS(NSV, 'filter'), tb = document.createElementNS(NSV, 'feTurbulence'), dm = document.createElementNS(NSV, 'feDisplacementMap')
    fl.setAttribute('id', 'dsp' + i); fl.setAttribute('x', '-25%'); fl.setAttribute('y', '-25%'); fl.setAttribute('width', '150%'); fl.setAttribute('height', '150%')
    tb.setAttribute('type', 'fractalNoise'); tb.setAttribute('result', 'n'); dm.setAttribute('in', 'SourceGraphic'); dm.setAttribute('in2', 'n'); dm.setAttribute('xChannelSelector', 'R'); dm.setAttribute('yChannelSelector', 'G')
    fl.append(tb, dm); DSV.append(fl); f = DFL[i] = { tb, dm }
  }
  const a = displaceAttrs(st, W, H)
  f.tb.setAttribute('baseFrequency', a.baseFrequency); f.tb.setAttribute('numOctaves', a.numOctaves); f.tb.setAttribute('seed', a.seed); f.dm.setAttribute('scale', a.scale)
  return 'dsp' + i
}
const rnd = (a) => { const x = Math.sin(a) * 43758.5453; return x - Math.floor(x) }
const p = { t: 0 }
function draw() {
  SP.forEach((S, i) => {
    const t = p.t - S.T
    if (t < -1e-6 || t >= S.D) return
    if (S.open) { openDraw(i, t); return }
    if (S.el) { mv[i].innerHTML = strokeSVG({ ...KIT.elements.find((e) => e.id === S.el), ...(S.color && { color: S.color }), ...(S.width && { width: S.width }) }, t, S.size); return }
    let st = null
    if (S.in) st = sampleMotion(M(S.in), t)
    if (S.loop) { const di = S.in ? M(S.in).duration : 0; if (t >= di) st = sampleMotion(M(S.loop), t - di) } // 등장이 끝나면 유지 모션이 이어서 계속
    if (S.out) { const m = M(S.out), u = t - (S.D - m.duration); if (u >= 0) st = sampleMotion(m, u) }
    applyStyle(mv[i], st ? stateToStyle(st, W, H, st.displace ? dispId(i, st) : undefined) : {})
    if (S.wvS || S.tyS) { const sp = mv[i].querySelectorAll('.wv'); if (!S.cx) { S.cx = []; sp.forEach((e) => { S.cx.push(e.offsetLeft + e.offsetWidth / 2); if (S.wob) e.style.transformOrigin = '50% 100%' }) } sp.forEach((e, j) => { const wo = S.wvS && st && st.wave ? waveOffset(st, S.cx[j], W, H) : 0; e.style.transform = S.wob ? 'translateY(' + wo + 'px) rotate(' + (wo / S.wob.h * S.wob.rot) + 'deg) scaleY(' + (1 + wo / S.wob.h * S.wob.sq) + ')' : 'translateY(' + wo + 'px)'; if (S.tyS) e.style.opacity = t >= 0.08 + j * S.typ ? '1' : '0' }) }
    if (S.chm) { const C = S.chm, sp = mv[i].querySelectorAll('.wv'), tl = Math.max(0, t - (S.in ? M(S.in).duration : 0)); sp.forEach((e, j) => { let tr = ''
      if (C.mode === 'sway') { const a = Math.sin(6.2832 * C.f * tl - j * C.ph); tr = 'translateX(' + (a * C.amp) + 'px) rotate(' + (a * C.rot) + 'deg)' }
      else if (C.mode === 'melt') { const a = 0.5 + 0.5 * Math.sin(6.2832 * C.f * tl - j * C.ph); tr = 'scaleY(' + (1 + a * C.amp) + ') skewX(' + ((a - 0.5) * C.rot) + 'deg)' }
      else if (C.mode === 'hop') { const u = (((C.f * tl - j * C.ph) % 1) + 1) % 1, k = u < C.duty ? Math.sin(Math.PI * u / C.duty) : 0; tr = 'translateY(' + (-k * C.amp) + 'px)' }
      else if (C.mode === 'pulse') { const a = Math.max(0, Math.sin(6.2832 * C.f * tl - j * C.ph)); tr = 'scale(' + (1 + a * C.amp) + ')' }
      else if (C.mode === 'tilt') { const a = Math.sin(6.2832 * C.f * tl - j * C.ph); tr = 'rotate(' + (a * C.rot) + 'deg)' }
      e.style.transformOrigin = C.origin; e.style.transform = tr; if (S.tyS) e.style.opacity = t >= 0.08 + j * S.typ ? '1' : '0' }) }
    if (S.wiggle) { const k = Math.floor(t * S.wiggle.fps), A = S.wiggle.amp, R = S.wiggle.rot; mv[i].querySelectorAll('.wg').forEach((sp, j) => { sp.style.transform = 'translate(' + ((rnd(k * 12.9898 + j * 78.233) - 0.5) * 2 * A).toFixed(2) + 'px,' + ((rnd(k * 39.346 + j * 11.135) - 0.5) * 2 * A).toFixed(2) + 'px) rotate(' + ((rnd(k * 26.651 + j * 5.918) - 0.5) * 2 * R).toFixed(2) + 'deg)' }) } // (이 안은 템플릿 문자열 안이라 백틱 금지)
    if (S.cps) { const C = M(S.in).charPop; for (const q of S.cps) { const v = bz(EZ, c01((t - C.at - q.j * C.stagger) / C.dur)); q.e.style.opacity = c01(v * 2); q.e.style.transform = 'scale(' + (C.from / 100 + (1 - C.from / 100) * v).toFixed(4) + ')' } }
    if (S.sxw === undefined) { const tx = mv[i].querySelector('.tw > .tx'), tf = tx ? tx.style.transform : '', p = tf.indexOf('scaleX('); S.sxw = p >= 0 ? { tx: tx, sx: parseFloat(tf.slice(p + 7)) } : null } // 괄호·윗줄과 묶인 글자에 장평(scaleX)이 있으면 (템플릿 문자열 안이라 정규식 백슬래시 금지)
    if (S.sxw) { const q = S.sxw, mg = (-(q.tx.offsetWidth * (1 - q.sx) / 2)).toFixed(2) + 'px'; q.tx.style.marginLeft = mg; q.tx.style.marginRight = mg } // 줄어든 만큼 양옆 빈자리를 당김 (안 하면 괄호와 글자 사이가 벌어짐)
    if (S.stars) neonDraw(S, i, t)
    if (S.lt) mv[i].querySelectorAll('.lb span').forEach((e, j) => { e.style.opacity = t >= S.lt.at + j * S.lt.s ? '1' : '0' })
    if (S.cur || S.lin || S.pop || S.fl || S.tws) refDraw(S, i, t)
  })
}
draw()
const tl = gsap.timeline({ paused: true }); tl.to(p, { t: ${r3(total)}, duration: ${r3(total)}, ease: 'none', onUpdate: draw }, 0)
window.__timelines = window.__timelines || {}; window.__timelines['main'] = tl
</script></body></html>`
}

function run(cmd, a, opts = {}) {
  return new Promise((res, rej) => {
    const sh = IS_WIN && cmd === 'npx' // npx는 .cmd라 shell 필요. 나머지(ffmpeg 등 .exe)는 shell 없이 → 인자 그대로 전달
    const pr = spawn(cmd, sh ? a.map((x) => `"${x}"`) : a, { shell: sh, stdio: ['ignore', 'pipe', 'pipe'], ...opts })
    let err = '', buf = ''
    const warns = new Set(), WARN = /PAGEERROR|readiness_timeout|runtime-error|sub_timeline_script_failure|vk-font-fail/ // 렌더 엔진은 이런 문제를 "성공"으로 끝내므로 따로 잡아서 알림
    const scan = (d) => { buf += d; if (buf.length > 50000) buf = buf.slice(-5000); const ls = buf.split(/\r?\n/); buf = ls.pop(); for (const l of ls) if (WARN.test(l)) warns.add(l.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').trim().slice(0, 200)) }
    pr.stdout.on('data', scan); pr.stderr.on('data', (d) => { err += d; scan(d) })
    pr.on('close', (c) => {
      if (warns.size) console.log(`  ⚠ 렌더 엔진 경고 ${warns.size}건 — 글꼴·스크립트 오류가 있었어요. 결과의 글꼴·모션·오프닝·말풍선을 꼭 확인하세요:\n    ` + [...warns].slice(0, 5).join('\n    '))
      c === 0 ? res() : rej(new Error(`${cmd} 실패(${c})\n${err.slice(-1500)}`))
    })
  })
}

function pruneCache(plan) {
  const cache = path.join(vkDir, 'cache')
  if (!fs.existsSync(cache)) return
  fs.writeFileSync(path.join(vkDir, 'used-' + path.basename(planPath).replace(/[^A-Za-z0-9._-]/g, '_') + '.json'), JSON.stringify(plan.layers.filter((l) => HF_TYPES.includes(l.type)).map((l) => layerKey(l, plan))))
  const keep = new Set()
  for (const n of fs.readdirSync(vkDir)) if (/^used-.*\.json$/.test(n)) { try { for (const k of JSON.parse(fs.readFileSync(path.join(vkDir, n), 'utf8'))) keep.add(k) } catch {} }
  let n = 0, bytes = 0
  for (const name of fs.readdirSync(cache)) {
    if (!name.endsWith('.mov') || keep.has(name.replace(/(\.tmp)?\.mov$/, '')) && !name.endsWith('.tmp.mov')) continue
    const p = path.join(cache, name); try { bytes += fs.statSync(p).size; fs.rmSync(p, { force: true }); n++ } catch {}
  }
  if (n) console.log(`  안 쓰는 옛 캐시 ${n}개 정리 (${(bytes / 1e6).toFixed(0)}MB)`)
}

async function renderLayers(plan) {
  const work = path.join(vkDir, 'work'), cache = path.join(vkDir, 'cache')
  fs.mkdirSync(work, { recursive: true }); fs.mkdirSync(cache, { recursive: true })
  fs.copyFileSync(KIT_PATH, path.join(work, 'edit-kit.js'))
  if (gsapLocal()) fs.copyFileSync(gsapLocal(), path.join(work, 'gsap.min.js'))
  if (!fs.existsSync(path.join(work, 'meta.json'))) fs.writeFileSync(path.join(work, 'meta.json'), '{"id":"vk-layers","name":"vk-layers"}')
  const hfl = plan.layers.filter((l) => HF_TYPES.includes(l.type))
  const todo = hfl.filter((l) => !fs.existsSync(path.join(cache, layerKey(l, plan) + '.mov')))
  const seen = new Set(), jobs = todo.filter((l) => { const h = layerKey(l, plan); return !seen.has(h) && seen.add(h) })
  console.log(`렌더 레이어 ${hfl.length}개 · 캐시 ${hfl.length - todo.length} · 새로 ${jobs.length}` + (plan.layers.length > hfl.length ? ` (영상 소스 ${plan.layers.filter((l) => l.type === 'clip').length}개는 렌더 없이 합성)` : ''))
  if (!jobs.length) return
  // 프레임 단위로 붙여서 나중에 정확히 자름
  let F = 0
  const items = jobs.map((l) => { const n = Math.max(1, Math.round(l.dur * plan.fps)), it = { l, F, n, T: r3(F / plan.fps), D: r3(n / plan.fps) }; F += n; return it })
  fs.writeFileSync(path.join(work, 'atlas.html'), await atlasHTML(items, plan))
  const atlas = path.join(work, 'atlas.mov'), t0 = Date.now()
  // 작업자 수: Mac 은 1명이 가장 빠름 (1명일 때만 빠른 캡처(drawElement)가 켜짐 — 실측 1862프레임 130초 → 60초). Windows 등은 렌더 엔진 자동(메모리 8GB 이하면 알아서 1명). VK_WORKERS 로 바꿀 수 있음
  const workers = process.env.VK_WORKERS || (process.platform === 'darwin' ? '1' : null)
  await run('npx', ['--yes', '--prefer-offline', HF, 'render', work, '-c', 'atlas.html', '-o', atlas, '--format', 'mov', '--fps', String(plan.fps), ...(workers ? ['--workers', workers] : []), '--quiet'])
  const t1 = Date.now()
  // ProRes = 모든 프레임이 키프레임 → 재인코딩 없이 정확히 잘림
  for (const { l, F, n } of items) {
    const h = layerKey(l, plan), tmp = path.join(cache, h + '.tmp.mov')
    await run('ffmpeg', ['-y', '-nostdin', '-ss', String(F / plan.fps), '-i', atlas, '-frames:v', String(n), '-c', 'copy', tmp])
    fs.renameSync(tmp, path.join(cache, h + '.mov'))
  }
  fs.rmSync(atlas)
  console.log(`  아틀라스 ${F}프레임 렌더 ${((t1 - t0) / 1000).toFixed(1)}s · 자르기 ${((Date.now() - t1) / 1000).toFixed(1)}s`)
}

// ── 얼굴 위치 (plan.face = [[t, x, y, w, h], ...] 출력 좌표)
function faceAt(face, t) {
  if (!face?.length) return null
  let a = face[0], b = face[face.length - 1]
  for (let i = 0; i < face.length - 1; i++) if (face[i][0] <= t && face[i + 1][0] >= t) { a = face[i]; b = face[i + 1]; break }
  const u = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0, L = (k) => a[k] + (b[k] - a[k]) * u
  return { x: L(1), y: L(2), w: L(3), h: L(4) }
}

// 종이 펴짐 자동 맞춤: fit = 글자 종이(sub) 레이어 id. 그 레이어의 렌더 결과(캐시)에서 종이가 차지한 영역을 재고, 기울기(deg)를 되돌려 원래 사각형 크기·가운데를 구함
function paperBox(fitL, plan, deg) {
  const file = path.join(vkDir, 'cache', layerKey(fitL, plan) + '.mov'), [W, H] = plan.size
  if (!fs.existsSync(file)) return null
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-v', 'error', '-ss', '0.1', '-i', file, '-frames:v', '1', '-vf', 'alphaextract,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: W * H * 2 + 1e6 })
  const buf = r.stdout
  if (r.status !== 0 || !buf || buf.length < W * H) return null
  let x0 = W, x1 = -1, y0 = H, y1 = -1 // 불투명한 부분(알파 > 128)의 바깥 사각형. 옅은 그림자는 빠짐
  for (let y = 0; y < H; y++) for (let x = 0, o = y * W; x < W; x++) if (buf[o + x] > 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (x1 < 0) return null
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, th = Math.abs(deg || 0) * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th), den = c * c - sn * sn
  return { cx: x0 + bw / 2, cy: y0 + bh / 2, w: (bw * c - bh * sn) / den, h: (bh * c - bw * sn) / den }
}
async function clipBox(l, plan, face) {
  const { KIT, faceFit } = await kit()
  const el = KIT.elements.find((e) => e.id === l.el), [W, H] = plan.size
  if (l.fit) { // 글자 종이에 맞춤: 펴진 사각형(el.flat)이 종이 크기·가운데에 딱 맞게 가로·세로를 따로 키움 (윤곽선 px 만큼은 바깥으로 나오므로 뺌)
    const fl = plan.layers.find((x) => x.id === l.fit), pb = fl && paperBox(fl, plan, l.rotate)
    if (!pb) die(`${l.id}: fit '${l.fit}' 종이 레이어를 못 찾았거나 아직 렌더되지 않았어요 (vk render 로 먼저 렌더)`)
    const flat = el.flat || { w: el.w, h: el.h }, o = (l.outline?.px || 0) * 2, sx = Math.max(0.05, (pb.w - o) / flat.w), sy = Math.max(0.05, (pb.h - o) / flat.h), w = (el.w || 1080) * sx, h = (el.h || 1080) * sy
    return { left: pb.cx - w / 2, top: pb.cy - h / 2, width: w, height: h, fitCenter: [pb.cx, pb.cy] }
  }
  if (l.w) { const s = l.w / (el.w || 1080); return { left: l.x - l.w / 2, top: l.y - (el.h || 1080) * s / 2, width: l.w, height: (el.h || 1080) * s } } // 직접 지정
  const fit = { ...(el.fit || {}), ...(l.at && { at: l.at }), ...(l.size && { face: l.size }) }
  const b = faceFit({ ...el, fit }, faceAt(face, l.start), null, W, H)
  return { ...b, left: b.left + (l.dx || 0), top: b.top + (l.dy || 0) } // dx·dy = 자동 배치 뒤 미세 조정(px, +는 오른쪽·아래)
}

// ── 받아쓰기 단어 읽기: [{words:[{w,s,e}]}] (Whisper) 또는 [{w,s,e}] (강제 정렬) 둘 다
const readWords = (file) => JSON.parse(fs.readFileSync(path.resolve(root, file), 'utf8')).flatMap((s) => s.words || [s]).map((w) => ({ ...w, w: w.w.trim().replace(/[.,]+$/, ''), eos: /[.?!]$/.test(w.w.trim()) })) // 자막엔 끝 마침표·쉼표 안 넣음(? !는 유지), eos = 문장 끝

// terms 정정 적용: 통째로 맞으면 그대로, 아니면 "정정어 + 조사"로 풀어서 적용 (받아쓰기 단어엔 조사가 붙어 있음: 두쫑크를 → 두쫀쿠를).
// 조사는 바뀐 말의 받침에 맞춰 고침 (리마이+는, 리마이→리마인 이면 리마인은). 맞는 정정이 없으면 null.
const JOSA_FIX = { 은: ['은', '는'], 는: ['은', '는'], 이: ['이', '가'], 가: ['이', '가'], 을: ['을', '를'], 를: ['을', '를'], 과: ['과', '와'], 와: ['과', '와'], 으로: ['으로', '로'], 로: ['으로', '로'], 이랑: ['이랑', '랑'], 랑: ['이랑', '랑'], 이에요: ['이에요', '예요'], 예요: ['이에요', '예요'], 이야: ['이야', '야'], 야: ['이야', '야'] }
const JOSA_SAME = ['의', '에', '에게', '에서', '한테', '도', '만', '까지', '부터', '처럼', '보다']
function applyTerm(terms, raw) {
  if (terms[raw] !== undefined) return terms[raw]
  const m = raw.match(/^(.*?)([?!…~]*)$/), body = m[1], tail = m[2]
  if (tail && terms[body] !== undefined) return terms[body] + tail
  const keys = Object.keys(terms).filter((k) => k && body.length > k.length && body.startsWith(k)).sort((a, b) => b.length - a.length)
  for (const k of keys) {
    const j = body.slice(k.length), to = terms[k]
    if (JOSA_SAME.includes(j)) return to + j + tail
    if (!JOSA_FIX[j]) continue
    const c = to.charCodeAt(to.length - 1), hang = c >= 0xac00 && c <= 0xd7a3
    if (!hang) return to + j + tail // 한글로 안 끝나면(숫자·영문) 조사는 그대로
    const jong = (c - 0xac00) % 28, [withB, withoutB] = JOSA_FIX[j], isRo = j === '로' || j === '으로'
    return to + (jong === 0 || (isRo && jong === 8) ? withoutB : withB) + tail
  }
  return null
}

// 렌더 전에 사람이 확인할 단어: 숫자·영문이 섞인 말, 직접 고친 적 없는 것. (terms에 이미 있으면 제외)
function suspects(plan, file) {
  const terms = plan.terms || {}, out = new Map()
  readWords(file).forEach((w, i, a) => {
    const t = w.w.trim()
    if (!/[0-9A-Za-z]/.test(t) || applyTerm(terms, t) !== null) return
    const ctx = a.slice(Math.max(0, i - 2), i + 3).map((x) => x.w.trim()).join(' ')
    if (!out.has(t)) out.set(t, `${w.s.toFixed(1)}s ${ctx}`)
  })
  return [...out]
}

// ── 화면 효과(확대·이동) → ffmpeg sendcmd 파일. 프레임마다 crop 창(폭 W/s)을 얼굴 기준으로 옮김
async function fxCommands(fxs, plan, face, a0, tm = (t) => t - a0) {
  if (!fxs.length) return false
  const { KIT, sampleMotion } = await kit(), [W, H] = plan.size, ev = (x) => Math.max(2, Math.round(x / 2) * 2)
  const lines = []
  for (const l of fxs) {
    const m = KIT.motions.find((x) => x.id === l.fx)
    const n0 = Math.max(0, Math.round((a0 - l.start) * plan.fps)), n1 = Math.round(l.dur * plan.fps)
    for (let n = n0; n < n1; n++) {
      const u = n / plan.fps, st = sampleMotion(m, u), s = Math.max(1, st.sx, st.sy) // 빠른-축소는 scaleY 키(350→100%)만 있음 → 줌으로 읽음
      const f = faceAt(face, l.start + u) || { x: W / 2, y: H * 0.52 }, ox = l.at?.[0] ?? f.x, oy = l.at?.[1] ?? f.y // 확대 기준점 = 얼굴 (at으로 직접 지정 가능)
      const cw = ev(W / s), ch = ev(H / s)
      const x = Math.min(W - cw, Math.max(0, ox * (1 - 1 / s) - st.dx * W / s)), y = Math.min(H - ch, Math.max(0, oy * (1 - 1 / s) - st.dy * H / s))
      lines.push(`${r3(tm(l.start + u))} crop@fx w ${cw}, crop@fx h ${ch}, crop@fx x ${Math.round(x)}, crop@fx y ${Math.round(y)};`)
    }
    lines.push(`${r3(tm(l.start + l.dur))} crop@fx w ${W}, crop@fx h ${H}, crop@fx x 0, crop@fx y 0;`) // 끝나면 원래대로
  }
  fs.mkdirSync(path.join(vkDir, 'work'), { recursive: true })
  fs.writeFileSync(path.join(vkDir, 'work', 'fx.cmd'), lines.join('\n') + '\n')
  return true
}

// ── 무음 컷: plan.cuts = [[시작초, 끝초], …] (원본 시간). 렌더할 때만 출력 시간으로 바꿈
function cutMap(cuts, D, fps = 24) {
  const sn = (t) => Math.round(t * fps) / fps // 프레임 격자
  const cs = cuts.map(([s, e]) => [sn(s), sn(e)]).filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0]), keep = []; let p = 0
  for (const [s, e] of cs) { if (s > p) keep.push([p, s]); p = Math.max(p, e) }
  if (p < D) keep.push([p, D])
  const m = (t) => { let rm = 0; for (const [s, e] of cs) { if (t >= e) rm += e - s; else if (t > s) rm += t - s } return t - rm } // 원본 시간 → 출력 시간
  return { keep, m, cuts: cs }
}
const cutInside = (cuts, a, b) => cuts.reduce((x, [s, e]) => x + Math.max(0, Math.min(e, b) - Math.max(s, a)), 0)

// 원형 조명 덮개: 바깥은 검정(dim), 원 안은 투명 (edit-kit spotlightStyle과 같은 값: r·soft는 1080 기준 px)
async function spotPng(sp, W, H) {
  const k = W / 1080, key = crypto.createHash('sha1').update(JSON.stringify([sp, W, H])).digest('hex').slice(0, 10), out = path.join(vkDir, 'cache', `spot-${key}.png`)
  if (fs.existsSync(out)) return out
  fs.mkdirSync(path.dirname(out), { recursive: true })
  const cx = (W * sp.cx / 100).toFixed(1), cy = (H * sp.cy / 100).toFixed(1), r0 = ((sp.r - sp.soft) * k).toFixed(1), soft = (sp.soft * k).toFixed(1)
  await run('ffmpeg', ['-y', '-nostdin', '-f', 'lavfi', '-i', `color=c=black:s=${W}x${H}`, '-vf', `format=gbrap,geq=r=0:g=0:b=0:a='255*${sp.dim}*clip((hypot(X-${cx},Y-${cy})-${r0})/${soft},0,1)',format=rgba`, '-frames:v', '1', out])
  return out
}

async function compose(plan, { preview, from, to, alpha }) { // alpha = 영상 없이 자막·꾸밈만 투명 MOV (다른 편집 프로그램에 얹는 용도, 컷·시간은 mp4와 같음)
  const { KIT } = await kit()
  const [W, H] = plan.size, cache = path.join(vkDir, 'cache')
  const out = path.resolve(root, alpha ? 'out_alpha.mov' : preview ? 'preview.mp4' : (plan.output || 'out.mp4'))
  fs.mkdirSync(path.dirname(out), { recursive: true }) // 03_최종/<영상이름>/ 이 아직 없을 수 있음
  const face = plan.face ? JSON.parse(fs.readFileSync(path.resolve(root, plan.face), 'utf8')) : null
  const a0 = from ?? 0, a1 = to ?? null
  const vpath = path.resolve(root, plan.video), probe = (a) => spawnSync('ffprobe', ['-v', 'error', ...a, vpath], { encoding: 'utf8' }).stdout.trim()
  const D = Number(probe(['-show_entries', 'format=duration', '-of', 'csv=p=0'])), hasA = probe(['-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0']) !== ''
  const cm = plan.cuts?.length ? cutMap(plan.cuts, D, plan.fps) : null
  const tm = cm ? (t) => cm.m(t) - cm.m(a0) : (t) => t - a0 // 원본 시간 → 이번 출력 안의 시간
  const tears = alpha ? [] : plan.layers.filter((l) => l.type === 'tear' && tm(l.start) >= 0 && (a1 == null || l.start < a1))
  const ls = plan.layers.filter((l) => l.type !== 'fx' && l.type !== 'sfx' && l.type !== 'tear' && l.start + l.dur > a0 && (a1 == null || l.start < a1) && (!cm || l.dur - cutInside(cm.cuts, l.start, l.start + l.dur) > 0.03))
  const inputs = cm ? ['-y', '-nostdin', '-i', vpath] : ['-y', '-nostdin', '-ss', String(a0), ...(a1 != null ? ['-to', String(a1)] : []), '-i', vpath]
  const fxs = plan.layers.filter((l) => l.type === 'fx' && l.start + l.dur > a0 && (a1 == null || l.start < a1))
  const cmdFile = await fxCommands(fxs, plan, face, a0, tm)
  const spots = alpha ? [] : fxs.filter((l) => l.fx === '원형-조명') // 바깥 어둡게 덮개(투명 MOV엔 영상이 없어 생략)
  let f = ''
  if (cm) { // 남길 구간만 이어 붙임 (구간마다 4ms 페이드로 끊김 소리 방지)
    const segs = cm.keep.map(([s, e]) => [Math.max(s, a0), Math.min(e, a1 ?? D)]).filter(([s, e]) => e - s > 0.02)
    if (process.env.VK_DEBUG) console.log('남길 구간', segs.map(([s, e]) => `${r3(s)}~${r3(e)}`).join(' '), '합', r3(segs.reduce((x, [s, e]) => x + e - s, 0)))
    // 구간을 16개씩 묶어 2단으로 자름: 원본을 구간 수(예: 202개)만큼 한꺼번에 나누면 프레임마다 202갈래를 거쳐 11분 영상 합성이 13분 걸렸음 → 묶음당 1갈래 + 묶음 안 16갈래로 줄여 실측 합성 777초 → 1분대
    const G = 16
    for (let g = 0; g < segs.length; g += G) {
      const grp = segs.slice(g, g + G), cs = grp[0][0], ce = grp[grp.length - 1][1], CS = cs.toFixed(6), CE = ce.toFixed(6), n = grp.length
      f += `[0:v]trim=start=${CS}:end=${CE},setpts=PTS-STARTPTS${n > 1 ? `,split=${n}` : ''}${grp.map((_, j) => `[gv${g + j}]`).join('')};`
      if (hasA) f += `[0:a]atrim=start=${CS}:end=${CE},asetpts=PTS-STARTPTS${n > 1 ? `,asplit=${n}` : ''}${grp.map((_, j) => `[ga${g + j}]`).join('')};`
      grp.forEach(([s, e], j) => { const i = g + j, S = (s - cs).toFixed(6), E = (e - cs).toFixed(6) // 소수 3자리로 반올림하면 프레임 경계가 올라가서 프레임이 하나 더 포함됨 → 정밀하게
        f += `[gv${i}]trim=start=${S}:end=${E},setpts=PTS-STARTPTS[v${i}];` + (hasA ? `[ga${i}]atrim=start=${S}:end=${E},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st=${(e - s - 0.004).toFixed(6)}:d=0.004[a${i}];` : '') })
    }
    f += segs.map((_, i) => `[v${i}]${hasA ? `[a${i}]` : ''}`).join('') + `concat=n=${segs.length}:v=1:a=${hasA ? 1 : 0}[cv]${hasA ? '[ca]' : ''};`
  }
  f += `${cm ? '[cv]' : '[0:v]'}scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${plan.fps},setsar=1${cmdFile ? `,sendcmd=f=fx.cmd,crop@fx=w=${W}:h=${H}:x=0:y=0,scale=${W}:${H}` : ''}${alpha ? ',format=rgba,colorchannelmixer=rr=0:gg=0:bb=0:aa=0' : ''}[${tears.length ? 'bt0' : spots.length ? 'bb' : 'b0'}]`
  for (const [i, l] of ls.entries()) {
    const off = r3(Math.max(0, a0 - l.start)), s = r3(Math.max(0, tm(l.start))), d = r3(l.dur - off - (cm ? cutInside(cm.cuts, l.start, l.start + l.dur) : 0)) // 미리보기 구간이 레이어 중간에서 시작할 때 · 레이어 안에 든 잘린 쉼은 뺌
    let src, xy = '0:0'
    if (l.type === 'clip') {
      const el = KIT.elements.find((e) => e.id === l.el), b = await clipBox(l, plan, face)
      const loop = el.loop || l.dur > (el.dur || 0) ? ['-stream_loop', '-1'] : []
      inputs.push(...loop, '-c:v', 'libvpx-vp9', '-i', path.join(KIT_DIR, el.src)) // vp9 디코더 지정해야 알파가 살아남
      const color = l.color || (el.recolor === 'mono' && plan.main) // 단색 입히기 (흰·검정 선 → 메인 색)
      const rgb = color && [1, 3, 5].map((j) => parseInt(color.slice(j, j + 2), 16))
      src = `[${i + 1}:v]trim=start=${r3(off + (l.from || 0))}:duration=${l.srcDur ? Math.min(d * (l.speed || 1), l.srcDur) : d * (l.speed || 1)},setpts=(PTS-STARTPTS)/${l.speed || 1},${l.smooth ? `fps=${plan.fps},format=rgba,tmix=frames=7:weights='1 2 3 4 3 2 1',lutrgb=a='clip((val-70)*4,0,255)',` : ''}${l.srcDur ? `tpad=stop_mode=clone:stop_duration=${d},` : ''}setpts=PTS+${s}/TB,fps=${plan.fps},format=rgba,scale=${Math.round(b.width)}:${Math.round(b.height)}${l.flip ? ',hflip' : ''}${l.rotate ? (() => { const a = (l.rotate * Math.PI / 180).toFixed(5); return `,rotate=a=${a}:c=none:ow='rotw(${a})':oh='roth(${a})'` })() : ''}${rgb ? `,lutrgb=r=${rgb[0]}:g=${rgb[1]}:b=${rgb[2]}` : ''}${l.tint ? `,lutrgb=r='val*${parseInt(l.tint.slice(1, 3), 16)}/255':g='val*${parseInt(l.tint.slice(3, 5), 16)}/255':b='val*${parseInt(l.tint.slice(5, 7), 16)}/255'` : ''}`
      if (l.outline) { // 테두리: 알파를 px만큼 부풀려 단색 선으로 깔고 본체를 올림 (종이 박스 선과 맞출 때)
        const oc = l.outline.color || '#3a312d', n = l.outline.px || 2, oo = [1, 3, 5].map((j) => parseInt(oc.slice(j, j + 2), 16))
        src += `,split=2[ob${i}][oc${i}];[ob${i}]format=yuva444p${',dilation'.repeat(n)},format=rgba,lutrgb=r=${oo[0]}:g=${oo[1]}:b=${oo[2]}[od${i}];[od${i}][oc${i}]overlay=format=auto`
      }
      xy = `${Math.round(b.left)}:${Math.round(b.top)}`
      if (b.fitCenter && l.rotate) { const ra = Math.abs(l.rotate) * Math.PI / 180, rw = b.width * Math.cos(ra) + b.height * Math.sin(ra), rh = b.width * Math.sin(ra) + b.height * Math.cos(ra); xy = `${Math.round(b.fitCenter[0] - rw / 2)}:${Math.round(b.fitCenter[1] - rh / 2)}` } // fit: 회전으로 커진 캔버스의 가운데를 종이 가운데에
    } else {
      inputs.push('-i', path.join(cache, layerKey(l, plan) + '.mov'))
      src = `[${i + 1}:v]trim=start=${off},setpts=PTS-STARTPTS+${s}/TB`
    }
    f += `;${src}[o${i}];[b${i}][o${i}]overlay=${xy}:eof_action=pass${alpha ? ':format=auto' : ''}:enable='between(t,${s},${r3(s + d)})'[b${i + 1}]`
  }
  let nIn = ls.length + 1
  for (const [k, l] of spots.entries()) { // 원형 조명: 화면 줌(fxCommands)이 끝난 영상 위, 자막 아래에 어둡게 덮개 (자막은 안 어둡게)
    const sp = { ...KIT.motions.find((x) => x.id === l.fx).spot, ...(l.spot || {}) }
    const off = r3(Math.max(0, a0 - l.start)), st = r3(Math.max(0, tm(l.start))), d = r3(l.dur - off)
    inputs.push('-loop', '1', '-framerate', String(plan.fps), '-t', String(d), '-i', await spotPng(sp, W, H))
    f += `;[${nIn}:v]format=rgba,fade=t=in:st=0:d=${sp.fade}:alpha=1,setpts=PTS-STARTPTS+${st}/TB[sp${k}];[${k ? 'bs' + (k - 1) : 'bb'}][sp${k}]overlay=0:0:eof_action=pass:enable='between(t,${st},${r3(st + d)})'[${k === spots.length - 1 ? 'b0' : 'bs' + k}]`
    nIn++
  }
  for (const [k, l] of tears.entries()) { // 종이 찢김: 컷 직전 마지막 프레임을 고정해 가운데가 세로로 찢어지며 양옆으로 밀려남 → 틈으로 컷 뒤 장면(실시간 영상)이 보임
    const T = Math.max(1 / plan.fps, tm(l.start)), Dt = l.dur, dist = Math.round(W * 0.65), cur = `bt${k}`, nxt = k === tears.length - 1 ? (spots.length ? 'bb' : 'b0') : `bt${k + 1}`
    const ids = []
    for (const n of TEAR_FILES) { inputs.push('-loop', '1', '-framerate', String(plan.fps), '-t', String(Dt), '-i', path.join(KIT_DIR, 'assets', '찢김', n)); ids.push(nIn++) }
    const ease = `(1-pow(1-min(1,(t-${r3(T)})/${Dt}),3))*${dist}`
    f += `;[${cur}]split=2[tk${k}a][tk${k}b]`
    f += `;[tk${k}b]trim=start=${(T - 1 / plan.fps).toFixed(4)}:end=${T.toFixed(4)},setpts=PTS-STARTPTS,format=rgba,tpad=stop_mode=clone:stop_duration=${Dt},fps=${plan.fps},trim=duration=${Dt},split=2[thl${k}][thr${k}]`
    f += `;[${ids[0]}:v]scale=${W}:${H},format=gray[mL${k}];[${ids[1]}:v]scale=${W}:${H},format=rgba[rL${k}];[${ids[2]}:v]scale=${W}:${H},format=gray[mR${k}];[${ids[3]}:v]scale=${W}:${H},format=rgba[rR${k}]`
    f += `;[thl${k}][mL${k}]alphamerge[hlm${k}];[hlm${k}][rL${k}]overlay=format=auto,setpts=PTS+${r3(T)}/TB[hlf${k}]`
    f += `;[thr${k}][mR${k}]alphamerge[hrm${k}];[hrm${k}][rR${k}]overlay=format=auto,setpts=PTS+${r3(T)}/TB[hrf${k}]`
    f += `;[tk${k}a][hlf${k}]overlay=x='-${ease}':y=0:enable='between(t,${r3(T)},${r3(T + Dt)})':eof_action=pass:format=auto[tl${k}]`
    f += `;[tl${k}][hrf${k}]overlay=x='${ease}':y=0:enable='between(t,${r3(T)},${r3(T + Dt)})':eof_action=pass:format=auto[${nxt}]`
  }
  const sfxs = alpha ? [] : plan.layers.filter((l) => l.type === 'sfx' && l.start + l.dur > a0 && (a1 == null || l.start < a1) && tm(l.start) >= 0)
  let aOut = cm && hasA ? '[ca]' : '0:a?'
  if (sfxs.length) {
    const sl = [], SR = 48000
    for (const [k, l] of sfxs.entries()) {
      const file = sfxFile(l), from = l.from ?? 0, dur = l.dur, db = l.db ?? -12
      const pk = spawnSync('ffmpeg', ['-hide_banner', '-ss', String(from), '-t', String(dur), '-i', file, '-af', 'volumedetect', '-vn', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/max_volume: (-?[\d.]+) dB/)
      const norm = -3 - (pk ? Number(pk[1]) : 0), ms = Math.round(tm(l.start) * 1000) // 효과음마다 최대치 -3dB로 맞춘 뒤 큐 dB (make_sfx.py와 같은 방식)
      inputs.push('-ss', String(from), '-i', file)
      f += `;[${nIn}:a]aformat=sample_rates=${SR}:channel_layouts=stereo,volume=${norm.toFixed(2)}dB,silenceremove=start_periods=1:start_threshold=-36dB:start_silence=0.005,atrim=0:${dur},afade=t=out:st=${Math.max(0, dur - 0.12).toFixed(3)}:d=0.12,volume=${db}dB,adelay=${ms}|${ms}[sx${k}]`
      sl.push(`[sx${k}]`); nIn++
    }
    const base = hasA ? (cm ? '[ca]' : '[0:a]') : ''
    f += `;${base}${sl.join('')}amix=inputs=${sl.length + (hasA ? 1 : 0)}:normalize=0:duration=${hasA ? 'first' : 'longest'}:dropout_transition=0,alimiter=limit=0.95[am]`
    aOut = '[am]'
  }
  const last = `[b${ls.length}]`
  if (preview && !alpha) f += `;${last}scale=${W / 2}:-2[v]`; else f += `;${last}${alpha ? 'format=yuva444p10le' : 'null'}[v]`
  const enc = alpha ? ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le'] : preview ? ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28'] : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p'] // veryfast: medium 대비 압축 약 2.5배 빠름(60초 분량 21초 → 8초), 같은 CRF 라 화질 차이는 눈으로 거의 없음, 파일만 조금 커짐
  const t0 = Date.now()
  // 필터는 파일로 넘김: 무음 컷 200개쯤이면 필터 글자 수가 Windows 명령줄 한도(32,767자)를 넘어 spawn ENAMETOOLONG 이 났음
  const wd = path.join(vkDir, 'work'), ffMajor = Number((spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' }).stdout.match(/ffmpeg version n?(\d+)/) || [])[1] || 7)
  fs.mkdirSync(wd, { recursive: true }); fs.writeFileSync(path.join(wd, 'compose.filter'), f)
  await run('ffmpeg', [...inputs, ffMajor >= 7 ? '-/filter_complex' : '-filter_complex_script', 'compose.filter', '-map', '[v]', '-map', aOut, '-c:a', 'aac', '-b:a', '256k', ...enc, ...(alpha ? [] : ['-movflags', '+faststart']), out], { cwd: path.join(vkDir, 'work') })
  if (cm) console.log(`무음 컷 ${cm.cuts.length}개 · ${r3(cm.cuts.reduce((x, [s, e]) => x + e - s, 0))}초 제거`)
  console.log(`합성 ${ls.length}개 레이어 → ${path.relative(process.cwd(), out)} (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
}

// ── 받아쓰기 → 말자막 묶음 (글자 수·쉼·문장 경계로 끊음)
// ── 한국어 자막 끊기 (tempo fast): 글자·어절 수만 보면 "한 | 번에"처럼 쪼개지므로, 끊어도 되는 곳·안 되는 곳을 점수로 매겨 최적으로 나눔 (DP)
const DEP = new Set(['수', '거', '것', '줄', '뿐', '번에', '때', '데', '중', '동안', '만큼', '정도', '듯', '채', '바', '리', '적', '번', '개', '명', '분', '곳', '쪽', '대로', '처럼', '같이', '마다']) // 앞 말에 붙는 의존명사·조사성 말
const DET = new Set(['한', '이', '그', '저', '새', '첫', '각', '모든', '어떤', '이런', '그런', '저런', '다른', '몇', '여러', '온갖', '아무', '어느', '무슨', '별', '총', '약', '단', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열']) // 뒤 명사에 붙는 말
const ADV = new Set(['안', '못', '잘', '더', '덜', '꼭', '좀', '다', '또', '막', '진짜', '너무', '정말', '완전', '엄청', '아주', '매우', '가장', '제일', '원래', '바로', '이미', '아직', '항상', '계속', '결국', '그냥', '훨씬', '특히', '거의']) // 뒤 동사·형용사에 붙는 부사
const OPENER = new Set(['이제', '지금', '그럼', '그리고', '근데', '그런데', '사실', '그래서', '하지만', '와', '여러분', '자', '혹시', '만약', '일단', '먼저', '이번에', '오늘', '그러면']) // 문장 머리말: 뒤에서 끊어도 자연스러움
const SUBJ = new Set(['제가', '내가', '저는', '나는', '우리가', '우리는', '네가', '너는', '저도', '나도', '이것도', '이건', '이게', '그건', '그게', '이거', '그거', '저건']) // 주어: 뒤 서술어와 한 덩어리
const CLAUSE_END = /(요|다|죠|까|네|군|야|라|거든|니다)$/, CLAUSE_MID = /(고|서|면|는데|은데|인데|지만|니까|라서|해서|하고|며|도록|니|려고)$/
const ADNOMINAL = /(는|은|던|할|될|인|한|운|된|온|난|본|준|쓴|든)$/ // 관형형: 뒤에 명사가 이어짐
const PHRASE_END = /(을|를|이|가|도|에|에서|와|과|로|으로|만|의|께|한테|부터|까지|랑|이랑)$/ // 조사로 끝난 어절: 끊어도 자연스러움
const known = (a) => CLAUSE_END.test(a.t) || CLAUSE_MID.test(a.t) || PHRASE_END.test(a.t) || ADNOMINAL.test(a.t) || DET.has(a.t) || ADV.has(a.t) || OPENER.has(a.t)
function badness(a, b) { // 둘 사이를 끊을 때의 어색함
  let c = 0
  if (DET.has(a.t)) c += 9
  if (SUBJ.has(a.t)) c += 5
  if (DEP.has(b.t)) c += 8
  if (a.t === '수') c += 9
  if (ADV.has(a.t)) c += 6
  if (/^(있|없)/.test(b.t) && !a.eos) c += 5 // 필요 없어요, 상관 없어
  if (ADNOMINAL.test(a.t) && !CLAUSE_END.test(a.t)) c += 3 // 관형형 뒤는 명사가 이어짐
  if (!known(a) && !a.eos) c += 2.5 // 조사·어미 없는 맨 명사(예: 얼굴|공개, AI|영상)는 뒤와 한 덩어리일 가능성이 큼
  return c
}
function bonus(a, b) { // 끊는 게 좋은 곳(이어 붙이면 손해)
  let c = 0
  if (CLAUSE_END.test(a.t)) c += 3
  else if (CLAUSE_MID.test(a.t)) c += 2.5
  else if (PHRASE_END.test(a.t) || OPENER.has(a.t)) c += 1
  if (ADV.has(b.t)) c += 1 // 부사 앞에서 새로 시작
  const gap = b.s - a.e
  if (gap >= 0.35) c += 4; else if (gap >= 0.2) c += 2.5
  return c
}
function smartGroups(tk, maxChars, maxTok = 4) { // 4어절까지 허용(3어절 초과는 벌점) — "원래 AI 영상 생성이" 같은 한 구절을 살리려고
  const n = tk.length, chars = (i, j) => tk.slice(i, j).reduce((a, w) => a + w.t.replace(/\s/g, '').length, 0)
  const dp = Array(n + 1).fill(Infinity), bk = Array(n + 1).fill(0); dp[0] = 0
  for (let j = 1; j <= n; j++) for (let i = Math.max(0, j - maxTok); i < j; i++) {
    if (tk.slice(i, j - 1).some((w) => w.eos)) continue // 문장 끝은 넘지 않음
    const L = chars(i, j), k = j - i, shown = (j < n && tk[j].s - tk[j - 1].e < 0.6 ? tk[j].s : tk[j - 1].e + 0.3) - tk[i].s
    let c = 1.5 + (k > 3 ? 2 : 0) + (L < 4 ? (4 - L) * 1.0 : 0) + (L > maxChars ? (L - maxChars) * (L > maxChars + 4 ? 6 : 2) : 0) + (shown < 0.3 ? 8 : shown < 0.4 ? 3 : 0)
    if (i > 0) c += badness(tk[i - 1], tk[i])
    if (k === 1 && i > 0 && CLAUSE_END.test(tk[i].t) && !tk[i - 1].eos && L <= 5) c += 5 // 서술어 하나만 홀로 남는 자막 방지 (…가 | 해줬어요)
    for (let m = i; m < j - 1; m++) c += bonus(tk[m], tk[m + 1]) // 좋은 끊김을 지나쳐 붙이면 손해
    if (dp[i] + c < dp[j]) { dp[j] = dp[i] + c; bk[j] = i }
  }
  const out = []; for (let j = n; j > 0; j = bk[j]) out.unshift(tk.slice(bk[j], j))
  return out
}

function fromWords(file, plan, max, gap, tempo) {
  // tempo fast = 빠른 말자막 템포: 1~3어절·8자 이내, 교체 간격 약 0.5초. 쉼 0.25초에도 끊고, 0.35초 미만으로 뜨는 묶음만 합침
  const fast = tempo === 'fast', maxTok = fast ? 3 : Infinity, minShow = fast ? 0.35 : 0.45
  if (fast) { max = Math.min(max, 8); gap = Math.min(gap, 0.25) }
  const terms = plan.terms || {}, d = plan.defaults || {}, lag = d.lag || 0 // lag = 자막을 말보다 늦출 초 (자막이 빠를 때 +)
  const groups = []
  let cur = []
  const len = (ws) => ws.reduce((a, w) => a + w.t.replace(/\s/g, '').length, 0)
  readWords(file).forEach((w) => {
    const t = (applyTerm(terms, w.w.trim()) ?? w.w.trim()), prev = cur[cur.length - 1] // terms = 사람이 확인해 준 정정 (예: 10인 → 시댄스 2.5)
    if (cur.length && (len(cur) + t.replace(/\s/g, '').length > max || w.s - prev.e >= gap || prev.eos || cur.length >= maxTok)) { groups.push(cur); cur = [] } // 문장이 끝나면 무조건 끊음
    cur.push({ t, s: w.s + lag, e: w.e + lag, eos: w.eos })
  })
  if (cur.length) groups.push(cur)
  if (fast) { const flat = groups.flat(); const out = []; let seg = []; for (const w of flat) { seg.push(w); if (w.eos) { out.push(...smartGroups(seg, max)); seg = [] } } if (seg.length) out.push(...smartGroups(seg, max)); groups.length = 0; groups.push(...out) } // fast = 한국어 규칙 기반 DP (문장 단위로 따로)
  else for (let i = 0; i < groups.length - 1; i++) { // 0.45초보다 짧게 뜨는 묶음은 다음과 합침 (번쩍 하고 사라지는 자막 방지)
    const g = groups[i] // 너무 짧게 뜨는 묶음은 토큰 제한 안에서, 글자 제한은 6자까지 넘겨도 합침
    if (groups[i + 1][0].s - g[0].s < minShow && !g[g.length - 1].eos && g.length + groups[i + 1].length <= maxTok && len(g) + len(groups[i + 1]) <= max + 6) { groups[i + 1] = [...g, ...groups[i + 1]]; groups.splice(i--, 1) }
  }
  return groups.map((g, i) => {
    const s = g[0].s, e = g[g.length - 1].e, nx = groups[i + 1]?.[0].s
    const end = nx != null && nx - e < 0.6 ? nx : e + 0.3 // 다음 자막까지 이어 붙이되, 쉼이 길면 말 끝나고 0.3초 뒤 사라짐
    return { id: 's' + (i + 1), type: 'sub', start: r3(s), dur: r3(end - s), text: g.map((w) => w.t).join(' '), style: d.style, in: d.in, y: d.y ?? 1290 }
  })
}

// ── 대본 → 말자막 초안 (영상 녹화 전). 시간은 글자 수로 추정, 녹화 후 vk align 으로 실제 말 시각에 맞춤
// 대본 형식: 말하는 줄은 그대로. 줄 전체가 [..] (..) 이거나 #으로 시작하면 '시각 메모'(말 아님), 줄 안의 [..]도 메모로 빼냄
const normKo = (t) => t.toLowerCase().replace(/[^0-9a-z가-힣]/g, '') // 맞춰 볼 때 쓰는 글자만 (한글·영문·숫자)
const sylOf = (t) => [...t].reduce((a, c) => a + (/[가-힣]/.test(c) ? 1 : /[0-9a-zA-Z]/.test(c) ? 0.6 : 0), 0)
function parseScript(file, rate) {
  const toks = [], cues = []
  let t = 0
  for (const raw of fs.readFileSync(path.resolve(root, file), 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) { t += 0.3; continue }
    if (/^(\[.*\]|\(.*\)|#.*)$/.test(line)) { cues.push({ at: toks.length, note: line.replace(/^#\s*|^[\[(]|[\])]$/g, '').trim() }); continue }
    const spoken = line.replace(/\[([^\]]*)\]/g, (_, n) => { cues.push({ at: toks.length, note: n.trim(), inline: true }); return ' ' })
    const words = spoken.split(/\s+/).filter(Boolean)
    words.forEach((w, k) => {
      const eos = /[.?!…~]$/.test(w) || k === words.length - 1, d = Math.max(0.12, sylOf(w) / rate)
      toks.push({ t: w.replace(/[.,…]+$/, ''), n: normKo(w), s: r3(t), e: r3(t + d), eos })
      t += d + (eos ? 0.35 : /,$/.test(w) ? 0.15 : 0.02)
    })
  }
  return { toks, cues }
}
function groupsToSubs(groups, d) {
  const subs = groups.map((g, i) => {
    const s = g[0].s, e = g[g.length - 1].e, nx = groups[i + 1]?.[0].s, end = nx != null && nx - e < 0.6 ? nx : e + 0.3
    return { id: 's' + (i + 1), type: 'sub', start: r3(s), dur: r3(end - s), text: g.map((w) => w.t).join(' '), style: d.style, in: d.in, y: d.y ?? 1290, tok: [g[0].i, g[g.length - 1].i] }
  })
  return subs
}
// 대본 글자 ↔ 받아쓰기 글자 맞춤(편집 거리 DP) → 대본 글자마다 실제 시각. 대본이 정답 글자, 받아쓰기는 시각만 씀
function alignTimes(toks, words) {
  const S = [], T = []
  toks.forEach((w, i) => [...w.n].forEach((c) => S.push({ c, i })))
  words.forEach((w) => { const n = normKo(w.w), L = [...n].length; [...n].forEach((c, k) => T.push({ c, s: w.s + (w.e - w.s) * k / L, e: w.s + (w.e - w.s) * (k + 1) / L })) })
  const n = S.length, m = T.length, W = m + 1, D = new Uint32Array((n + 1) * W), B = new Uint8Array((n + 1) * W) // B: 1 대각 2 위(대본만) 3 왼쪽(받아쓰기만)
  for (let i = 0; i <= n; i++) { D[i * W] = i; B[i * W] = 2 }
  for (let j = 0; j <= m; j++) { D[j] = j; B[j] = 3 }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const dg = D[(i - 1) * W + j - 1] + (S[i - 1].c === T[j - 1].c ? 0 : 1), up = D[(i - 1) * W + j] + 1, lf = D[i * W + j - 1] + 1
    if (dg <= up && dg <= lf) { D[i * W + j] = dg; B[i * W + j] = 1 } else if (up <= lf) { D[i * W + j] = up; B[i * W + j] = 2 } else { D[i * W + j] = lf; B[i * W + j] = 3 }
  }
  const at = Array(n).fill(null); let same = 0
  for (let i = n, j = m; i > 0 || j > 0;) {
    const b = B[i * W + j]
    if (b === 1 && i > 0 && j > 0) { at[i - 1] = T[j - 1]; if (S[i - 1].c === T[j - 1].c) same++; i--; j-- } else if (b === 2 && i > 0) i--; else j--
  }
  for (let i = 0; i < n; i++) if (!at[i]) { // 받아쓰기에 없는 대본 글자(말 안 함·오인식) = 앞뒤 맞은 글자 사이 비율로
    let a = i - 1; while (a >= 0 && !at[a]) a--
    let b = i + 1; while (b < n && !at[b]) b++
    const ta = a >= 0 ? at[a].e : (b < n ? at[b].s : 0), tb = b < n ? at[b].s : ta + 0.3, k = (i - a) / (b - a)
    at[i] = { s: ta + (tb - ta) * k, e: ta + (tb - ta) * k, guess: true }
  }
  const res = toks.map(() => ({ s: Infinity, e: -Infinity, miss: 0, n: 0 }))
  S.forEach((x, k) => { const r = res[x.i]; r.s = Math.min(r.s, at[k].s); r.e = Math.max(r.e, at[k].e); r.n++; if (at[k].guess) r.miss++ })
  return { tokTimes: res, rate: n ? same / n : 0 }
}

const cmd = args.shift()
if (cmd === 'ls') {
  const p = loadPlan()
  for (const l of [...p.layers].sort((a, b) => a.start - b.start))
    console.log(`${l.id.padEnd(5)} ${l.type.padEnd(6)} ${l.start.toFixed(2).padStart(6)}–${(l.start + l.dur).toFixed(2).padEnd(6)} ${String(l.text ?? l.lines?.join(' / ') ?? l.el ?? l.fx ?? l.sfx ?? '').replace(/\n/g, " / ")}${l.style ? ` [${l.style}${l.in ? ' / ' + l.in : ''}]` : ''}${l.at ? ` @${l.at}` : ''}`)
} else if (cmd === 'nudge') {
  const p = loadPlan(), dDur = flag('dur', null), [ids, d] = args
  for (const id of ids === 'subs' ? p.layers.filter((x) => x.type === 'sub').map((x) => x.id) : ids.split(',')) { // 'subs' = 말자막 전부
    const l = findLayer(p, id)
    if (d && d !== '0') l.start = r3(Math.max(0, l.start + Number(d)))
    if (dDur) l.dur = r3(Math.max(0.05, l.dur + Number(dDur)))
    console.log(`${id}: ${l.start}–${r3(l.start + l.dur)}`)
  }
  savePlan(p)
} else if (cmd === 'set') {
  const p = loadPlan(), l = findLayer(p, args.shift())
  for (const kv of args) { const i = kv.indexOf('='), k = kv.slice(0, i), v = kv.slice(i + 1); l[k] = v === 'true' ? true : v !== '' && !isNaN(v) ? Number(v) : v }
  await validate(p); savePlan(p); console.log(`${l.id}: 저장 (${layerKey(l, p)})`)
} else if (cmd === 'setup') {
  const ok = (c, a) => { const r = spawnSync(c, a, { shell: IS_WIN && c === 'npx', encoding: 'utf8' }); return r.status === 0 ? (r.stdout || '').split('\n')[0] : null }
  const nodeMajor = Number(process.versions.node.split('.')[0])
  console.log(nodeMajor >= 20 ? `✓ node ${process.version}` : `✗ node ${process.version} — 20 이상 필요 (https://nodejs.org)`)
  const ff = ok('ffmpeg', ['-version']); console.log(ff ? `✓ ${ff.slice(0, 40)}` : '✗ ffmpeg 없음 → mac: brew install ffmpeg / win: winget install Gyan.FFmpeg (설치 후 터미널 새로 열기)')
  if (!fs.existsSync(VENV_PY)) {
    fs.mkdirSync(VK_HOME, { recursive: true })
    const hasUv = ok('uv', ['--version'])
    // Windows(Claude 앱)에서는 uv 기본 파이썬 위치(%APPDATA%)가 앱 안에서 가상화돼 링크 오류가 남 → 홈 아래 .vk/python 에 설치
    if (IS_WIN && !process.env.UV_PYTHON_INSTALL_DIR) process.env.UV_PYTHON_INSTALL_DIR = path.join(VK_HOME, 'python')
    // mediapipe는 파이썬 3.9~3.12만 지원 → uv가 있으면 3.12를 알아서 받고, 없으면 시스템 파이썬을 씀
    const mk = hasUv ? ['uv', ['venv', '-q', '--python', '3.12', path.join(VK_HOME, 'venv')]] : [IS_WIN ? 'python' : 'python3', ['-m', 'venv', path.join(VK_HOME, 'venv')]]
    console.log(`… 파이썬 환경 만드는 중 (${hasUv ? 'uv, 파이썬 3.12' : '시스템 파이썬 — 3.9~3.12여야 함'})`)
    if (spawnSync(mk[0], mk[1], { stdio: 'inherit' }).status !== 0) die(hasUv ? '환경 만들기 실패 — uv 는 있는데 파이썬 환경을 못 만들었어요. 위 오류 문구를 그대로 사용자에게 보여주세요' : '환경 만들기 실패 — 시스템 파이썬(3.9~3.12)이 없어요. uv 를 설치(허락 받고)한 뒤 터미널을 새로 열고 다시: mac: brew install uv / win: winget install astral-sh.uv')
  }
  const PKGS = ['mediapipe', 'numpy', 'faster-whisper']
  const need = spawnSync(VENV_PY, ['-c', 'import mediapipe, numpy, faster_whisper'], { encoding: 'utf8', env: PY_ENV }).status !== 0
  if (need) {
    const hasUv = ok('uv', ['--version'])
    const inst = hasUv ? ['uv', ['pip', 'install', '-q', '--python', VENV_PY, ...PKGS]] : [VENV_PY, ['-m', 'pip', 'install', '-q', ...PKGS]]
    console.log('… 얼굴 추적·받아쓰기 도구 설치 중 (처음 한 번, 1~3분)')
    if (spawnSync(inst[0], inst[1], { stdio: 'inherit' }).status !== 0) die('설치 실패 (파이썬이 3.13 이상이면 안 됨 → uv 설치 후 ~/.vk 폴더 지우고 다시)')
  }
  const t = spawnSync(VENV_PY, ['-c', 'import mediapipe, faster_whisper; print(mediapipe.__version__, faster_whisper.__version__)'], { encoding: 'utf8', env: PY_ENV })
  console.log(t.status === 0 ? `✓ 얼굴 추적 mediapipe ${t.stdout.trim().split(' ')[0]} · 받아쓰기 faster-whisper ${t.stdout.trim().split(' ')[1]}` : '✗ 파이썬 도구 불러오기 실패')
  if (!gsapLocal()) { // 렌더용 gsap 을 npm 으로 받아 둠 (CDN 이 막힌 환경 대비) — 실패해도 계속
    const g = spawnSync('npm', ['install', '--prefix', path.join(VK_HOME, 'gsap'), `gsap@${GSAP_VER}`, '--no-audit', '--no-fund', '--silent'], { stdio: 'inherit', shell: IS_WIN })
    console.log(g.status === 0 && gsapLocal() ? `✓ gsap ${GSAP_VER} (렌더용, 로컬 사본)` : '△ gsap 로컬 사본을 못 받았어요 — 렌더 때 CDN(jsdelivr)에서 받아요')
  } else console.log('✓ gsap (렌더용, 로컬 사본)')
  console.log(fs.existsSync(KIT_PATH) ? `✓ 편집 키트 ${KIT_PATH}` : `✗ 편집 키트 없음: ${KIT_PATH} (VK_KIT 로 위치 지정)`)
  console.log(ok('npx', ['--version']) ? '✓ npx (렌더 엔진 HyperFrames는 첫 렌더 때 자동 설치)' : '✗ npx 없음 (node 다시 설치)')
} else if (cmd === 'transcribe') { // vk transcribe [영상] [--hint "고유명사, 힌트"] → words.json
  const hint = flag('hint', ''), p = fs.existsSync(planPath) ? loadPlan() : null
  const video = args[0] ? path.resolve(args[0]) : p ? path.resolve(root, p.video) : die('vk transcribe <영상>')
  if (!fs.existsSync(VENV_PY)) die('받아쓰기 환경 없음 → vk setup')
  let wModel = process.env.VK_WHISPER // 모델 정하는 순서: 환경변수 → .kit/받아쓰기모델.txt → medium
  if (!wModel) { try { wModel = fs.readFileSync(path.join(SELF_DIR, '..', '받아쓰기모델.txt'), 'utf8').trim() } catch {} }
  wModel = wModel || 'medium'
  const from = flag('from', ''), to = flag('to', '') // 일부 구간만 만들 때: --from 0 --to 130 (초) → 그 구간만 받아쓰기, 단어 시각은 원본 영상 기준 그대로
  console.log(`… 받아쓰기 중 (모델 ${wModel}${from || to ? `, ${from || 0}~${to || '끝'}초만` : ''}, 처음 쓰는 모델이면 내려받는 데 시간이 걸려요: small 약 0.5GB · medium 약 1.5GB · large-v3 약 3GB)`)
  const tq = Date.now()
  const r = spawnSync(VENV_PY, [path.join(SELF_DIR, 'transcribe.py'), video, path.join(root, 'words.json'), hint], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...PY_ENV, VK_WHISPER: wModel, VK_FROM: String(from), VK_TO: String(to) } })
  console.log(`  (받아쓰기 ${((Date.now() - tq) / 1000).toFixed(0)}초)`)
  if (r.status !== 0) die((r.stderr || '').split('\n').slice(-4).join('\n'))
  const n = readWords('words.json').length, fixN = ((r.stderr || '').match(/단어 시작 보정 (\d+)개/) || [])[1]
  if (fixN) console.log(`  (말 사이 쉼에 끌려 일찍 잡힌 단어 시작 ${fixN}개를 말이 시작되는 시각으로 보정했어요)`)
  console.log(`✓ words.json (${n}단어) → 다음: vk terms words.json (확인할 단어를 사용자에게 묻기)`)
} else if (cmd === 'prep') { // vk prep <영상> [--out src.mp4] → 9:16 큰 영상을 1080×1920 복사본으로 (원본은 그대로)
  const out = flag('out', 'src.mp4'), src = args[0] ? path.resolve(args[0]) : die('vk prep <영상> [--out src.mp4]')
  if (!fs.existsSync(src)) die(`영상이 없어요: ${src}`)
  const pr = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:stream_side_data=rotation:stream_tags=rotate', '-of', 'json', src], { encoding: 'utf8' })
  let st; try { st = JSON.parse(pr.stdout).streams[0] } catch { die('ffprobe 로 영상 정보를 못 읽었어요 (ffmpeg 설치 확인: vk setup)') }
  let [w, h] = [st.width, st.height]; const rot = Math.abs(Number(st.side_data_list?.find((x) => x.rotation !== undefined)?.rotation ?? st.tags?.rotate ?? 0)) % 180; if (rot === 90) [w, h] = [h, w]
  console.log(`원본 ${w}×${h}`)
  if (w === 1080 && h === 1920) { console.log('이미 1080×1920 이라 줄일 필요 없어요. 원본을 그대로 쓰세요.'); process.exit(0) }
  if (Math.abs(w / h - 9 / 16) > 0.01) die(`9:16 이 아니라 자동으로 못 줄여요 (${w}×${h}). 자르거나 여백을 둘지 사용자에게 물어보세요`)
  const dst = path.resolve(out); if (dst === src) die('--out 이 원본과 같아요')
  console.log(`… 1080×1920 으로 줄이는 중 → ${dst} (원본은 그대로)`)
  await run('ffmpeg', ['-y', '-nostdin', '-i', src, '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', dst]) // veryfast: 작업용 복사본이라 medium 과 화질 차이 거의 없음(SSIM 0.99), 2.3배 빠름
  console.log(`✓ ${dst} — plan.json 의 "video" 를 이 파일로 바꾸세요 (받아쓰기·렌더 모두 이 파일 기준)`)
} else if (cmd === 'demo') { // 내 영상 없이 설치 확인: 합성 영상에 자막·체크·하트·줌을 얹어 렌더
  const dir = path.resolve(args[0] || 'vk-demo'); fs.mkdirSync(dir, { recursive: true })
  const vid = path.join(dir, 'demo.mp4'), t0 = Date.now()
  await run('ffmpeg', ['-y', '-nostdin', '-f', 'lavfi', '-i', 'color=c=0x2b2540:s=1080x1920:r=24:d=4,drawgrid=w=120:h=120:t=3:c=white@0.35', '-f', 'lavfi', '-i', 'sine=frequency=330:duration=4', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', vid])
  const demo = { video: 'demo.mp4', size: [1080, 1920], fps: 24, main: '#ff4fa3', layers: [
    { id: 's1', type: 'sub', start: 0, dur: 1.3, text: '편집 키트 데모예요', style: '말강조9-분홍', y: 1290 },
    { id: 'k1', type: 'stroke', start: 0.3, dur: 1.7, el: 'draw-ellipse', x: 540, y: 700, size: 360 },
    { id: 's2', type: 'sub', start: 1.3, dur: 1.3, text: '설치가 잘 됐어요', style: '말강조11-레몬', y: 1290 },
    { id: 'c1', type: 'stroke', start: 1.3, dur: 1.3, el: 'check', x: 540, y: 1080, size: 220 },
    { id: 's3', type: 'sub', start: 2.6, dur: 1.4, text: '이제 영상을 주세요', style: '말강조9-민트', y: 1290 },
    { id: 'f1', type: 'fx', start: 2.6, dur: 1.0, fx: '확대-120' }] }
  fs.writeFileSync(path.join(dir, 'plan.json'), JSON.stringify(demo, null, 1))
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'render', '--plan', path.join(dir, 'plan.json')], { stdio: 'inherit' })
  if (r.status !== 0) die('데모 렌더 실패 — 위 오류를 Claude에게 보여주세요')
  const sheet = path.join(dir, 'demo_check.jpg')
  await run('ffmpeg', ['-y', '-nostdin', '-i', path.join(dir, 'out.mp4'), '-vf', "select='eq(n\\,12)+eq(n\\,40)+eq(n\\,72)',scale=360:-2,tile=3x1", '-frames:v', '1', '-fps_mode', 'vfr', sheet])
  console.log(`✓ 데모 완료 ${((Date.now() - t0) / 1000).toFixed(0)}초 → ${path.join(dir, 'out.mp4')}\n  확인 이미지: ${sheet} (자막 3개·동그라미·체크·줌이 보이면 정상)`)
} else if (cmd === 'face') {
  const p = loadPlan(), video = args[0] ? path.resolve(args[0]) : path.resolve(root, p.video)
  if (!fs.existsSync(VENV_PY)) die('얼굴 추적 환경 없음 → vk setup')
  const out = path.join(root, 'face.json')
  const r = spawnSync(VENV_PY, [path.join(SELF_DIR, 'face.py'), video, out, String(p.size[0]), String(p.size[1])], { encoding: 'utf8', env: PY_ENV })
  if (r.status !== 0) die((r.stderr || r.stdout || '').split('\n').filter((x) => !/^[WI]\d{4}|INFO|WARNING/.test(x)).slice(-3).join('\n'))
  p.face = 'face.json'; savePlan(p); console.log(r.stdout.trim())
} else if (cmd === 'add') { // vk add '{"type":"fx","start":8.7,"dur":0.17,"fx":"화면-흔들"}'  (id 생략 시 자동) · 여러 개는 배열로 한 번에: vk add '[{...},{...}]'
  const p = loadPlan(), arg = JSON.parse(args[0] || die('vk add <레이어 JSON 또는 [배열]>')), list = Array.isArray(arg) ? arg : [arg]
  for (const l of list) {
    if (!l.id) { // 종류마다 글자 하나 + 번호, 이미 쓰는 id 면 번호를 올림 (말풍선·오프닝도 s1 과 겹치지 않게)
      const pre = { fx: 'f', clip: 'k', stroke: 'c', sfx: 'x', bub: 'b', opening: 'o', tear: 't' }[l.type] || 's'
      let n = p.layers.filter((x) => x.type === l.type).length + 1
      while (p.layers.some((x) => x.id === pre + n)) n++
      l.id = pre + n
    }
    if (p.layers.some((x) => x.id === l.id)) die(`id 중복: ${l.id}`)
    p.layers.push(l)
  }
  await validate(p); savePlan(p); for (const l of list) console.log(`추가: ${l.id} ${l.start}–${r3(l.start + l.dur)}`)
} else if (cmd === 'sfx') { // vk sfx [검색어]  → 효과음 폴더(VK_SFX)에서 파일 찾기
  const q = args[0]
  const walk = (d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : []
  if (!SFX_DIR) console.log('효과음 폴더가 정해지지 않았어요. 환경변수 VK_SFX 에 폴더를 적거나, 레이어의 sfx 에 파일 경로를 직접 적으세요.')
  else if (q) for (const f of walk(SFX_DIR).filter((f) => f.normalize('NFC').includes(q.normalize('NFC'))).slice(0, 30)) console.log(path.relative(SFX_DIR, f))
  else console.log(`효과음 폴더: ${SFX_DIR} (파일 ${walk(SFX_DIR).length}개)`)
  console.log(`\n레이어: vk add '{"type":"sfx","start":2.0,"dur":1.0,"sfx":"파일이름.wav","db":-12}'`)
} else if (cmd === 'silence') { // vk silence [--db -35] [--min 0.3] [--keep 0.12] | --clear   쉼(무음)을 찾아 plan.cuts 에 저장
  const p = loadPlan()
  if (has('clear')) { delete p.cuts; delete p.silence; savePlan(p); console.log('무음 컷 해제'); process.exit(0) }
  const db = Number(flag('db', -35)), min = Number(flag('min', 0.3)), keep = Number(flag('keep', 0.12))
  const r = spawnSync('ffmpeg', ['-v', 'info', '-nostdin', '-i', path.resolve(root, p.video), '-af', `silencedetect=noise=${db}dB:d=${min}`, '-f', 'null', '-'], { encoding: 'utf8' })
  const st = [...r.stderr.matchAll(/silence_start: (-?[0-9.]+)/g)].map((x) => Math.max(0, Number(x[1]))), en = [...r.stderr.matchAll(/silence_end: ([0-9.]+)/g)].map((x) => Number(x[1]))
  const D = Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.resolve(root, p.video)], { encoding: 'utf8' }).stdout)
  const cuts = []
  st.forEach((s, i) => { const e = en[i] ?? D; const a = s === 0 ? 0 : s + keep, b = e >= D - 0.05 ? D : e - keep; if (b - a >= 0.08) cuts.push([r3(a), r3(b)]) })
  p.cuts = cuts; p.silence = { db, min, keep }; savePlan(p)
  const removed = cuts.reduce((x, [s, e]) => x + e - s, 0)
  console.log(`무음 구간 ${cuts.length}개 · ${r3(removed)}초 제거 (${r3(D)}초 → ${r3(D - removed)}초, ${Math.round(removed / D * 100)}%)`)
  console.log(cuts.slice(0, 14).map(([s, e]) => `${s}~${e}`).join('  ') + (cuts.length > 14 ? ' …' : ''))
} else if (cmd === 'terms') { // vk terms <words.json>  → 확인할 단어 목록. 답은 vk terms --set "10인=시댄스 2.5"
  const p = loadPlan(), set = flag('set', null)
  if (set) { const i = set.indexOf('='); p.terms = { ...(p.terms || {}), [set.slice(0, i)]: set.slice(i + 1) }; savePlan(p); console.log(`정정 저장: ${set} (다시 from-words)`) }
  else { const file = args[0] || p.words || die('vk terms <words.json>'), s = suspects(p, file); console.log(s.length ? `확인할 단어 ${s.length}개:` : '확인할 단어 없음'); s.forEach(([t, c]) => console.log(`  ${t}  ← ${c}`)) }
} else if (cmd === 'from-words') {
  const p = loadPlan(), file = args[0] || die('vk from-words <words.json>')
  const sus = suspects(p, file)
  if (sus.length && !has('force')) { console.log(`⚠ 확인 안 된 단어 ${sus.length}개 — 사용자에게 물어본 뒤 vk terms --set "틀린=맞는" 로 정정. 맞으면 --force`); sus.forEach(([t, c]) => console.log(`  ${t}  ← ${c}`)); process.exit(2) }
  const tempo = flag('tempo', null) // --tempo fast
  let subs = fromWords(file, p, Number(flag('max', 10)), Number(flag('gap', 0.3)), tempo)
  const kept = p.layers.filter((l) => l.type !== 'sub')
  p.layers = [...subs, ...kept]; p.words = file // split이 단어 시각을 찾을 때 씀
  await validate(p); savePlan(p); console.log(`말자막 ${subs.length}개 (기존 sub 교체, 다른 레이어 ${kept.length}개 유지)`)
} else if (cmd === 'from-script') { // vk from-script <대본.txt> [--rate 7] → 시간 추정 말자막 + 시각 메모 목록 (녹화 전 초안)
  const p = loadPlan(), file = args[0] || die('vk from-script <대본.txt>'), rate = Number(flag('rate', 7)), max = Number(flag('max', 8))
  const { toks, cues } = parseScript(file, rate), d = p.defaults || {}
  toks.forEach((w, i) => { w.i = i })
  const groups = [], seg = []
  for (const w of toks) { seg.push(w); if (w.eos) { groups.push(...smartGroups(seg.splice(0), max)) } }
  if (seg.length) groups.push(...smartGroups(seg, max))
  const subs = groupsToSubs(groups, d)
  const kept = p.layers.filter((l) => l.type !== 'sub' && !l.tok)
  p.layers = [...subs, ...kept]; p.script = file; p.scriptToks = toks.map(({ t, n, s, e, eos }) => ({ t, n, s, e, eos })); p.timing = 'estimate'
  await validate(p); savePlan(p)
  console.log(`말자막 ${subs.length}개 (시간 = 추정, 초당 ${rate}음절 · 총 ${r3(toks.at(-1)?.e ?? 0)}초). 녹화 후 vk transcribe → vk align words.json`)
  if (cues.length) { console.log(`시각 메모 ${cues.length}개 (말 아님 — 꾸밈 레이어로 옮길 것, anchor = 바로 뒤 대본 문구):`); cues.forEach((c) => console.log(`  @${toks[c.at]?.s ?? '끝'}s  "${toks.slice(c.at, c.at + 3).map((w) => w.t).join(' ')}…"  ← ${c.note}`)) }
} else if (cmd === 'align') { // vk align <words.json> → 대본 말자막·anchor 레이어를 실제 말 시각으로 옮김 (글자는 대본 그대로)
  const p = loadPlan(), file = args[0] || p.words || die('vk align <words.json>')
  if (!p.scriptToks) die('먼저 vk from-script <대본.txt>')
  const lag = (p.defaults || {}).lag || 0, toks = p.scriptToks, { tokTimes, rate } = alignTimes(toks, readWords(file))
  let subs = p.layers.filter((l) => l.tok).sort((a, b) => a.tok[0] - b.tok[0])
  if (p.timing === 'estimate' || has('regroup')) { // 처음 맞출 때는 실제 말 시각으로 묶음을 다시 나눔 (추정 시간으로 나눈 묶음은 번쩍 자막이 생김). 이미 맞춘 뒤 split·merge 한 건 --regroup 없으면 유지
    const real = toks.map((w, i) => ({ t: w.t, s: tokTimes[i].s + lag, e: tokTimes[i].e + lag, eos: w.eos, i })), groups = [], seg = []
    for (const w of real) { seg.push(w); if (w.eos) groups.push(...smartGroups(seg.splice(0), 8)) }
    if (seg.length) groups.push(...smartGroups(seg, 8))
    const o = subs[0] || {}
    const fresh = groupsToSubs(groups, p.defaults || {}).map((l) => (o.y ? { ...l, y: o.y, in: o.in ?? l.in } : l))
    p.layers = [...fresh, ...p.layers.filter((l) => !l.tok)]; subs = fresh
  } else {
    subs.forEach((l) => { l.start = r3(tokTimes[l.tok[0]].s + lag); l._e = tokTimes[l.tok[1]].e + lag })
    subs.forEach((l, k) => { const nx = subs[k + 1]; const end = nx && nx.start - l._e < 0.6 ? nx.start : l._e + 0.3; l.dur = r3(Math.max(0.2, end - l.start)); delete l._e })
  }
  const flat = toks.map((w) => w.n).join(''), starts = []; let acc = 0; toks.forEach((w) => { starts.push(acc); acc += w.n.length })
  let anc = 0
  for (const l of p.layers.filter((x) => x.anchor)) { // anchor = 대본 문구 (예: "시댄스"), 같은 문구가 여러 번이면 "시댄스#2"
    const [ph, nth] = String(l.anchor).split('#'), q = normKo(ph); let pos = -1
    for (let c = 0; c < (Number(nth) || 1); c++) pos = flat.indexOf(q, pos + 1)
    if (pos < 0) { console.log(`  ⚠ ${l.id}: 대본에 없는 anchor "${l.anchor}"`); continue }
    const ti = starts.findLastIndex((x) => x <= pos); l.start = r3(tokTimes[ti].s + lag + (l.offset ?? 0)); anc++
  }
  const miss = []; let run = []
  toks.forEach((w, i) => { if (tokTimes[i].miss === tokTimes[i].n && tokTimes[i].n) run.push(w.t); else { if (run.length >= 2) miss.push(run.join(' ')); run = [] } })
  if (run.length >= 2) miss.push(run.join(' '))
  p.words = file; p.timing = 'aligned'; savePlan(p)
  console.log(`맞춤 완료: 대본 글자 일치 ${(rate * 100).toFixed(0)}% · 말자막 ${subs.length}개 · anchor 레이어 ${anc}개`)
  if (rate < 0.7) console.log('  ⚠ 일치율이 낮음 — 대본과 다르게 말했거나 다른 영상일 수 있음. vk ls 로 확인')
  if (miss.length) { console.log(`  대본엔 있는데 말에서 못 찾은 곳 ${miss.length}개 (말 안 했거나 오인식 — 자막 빼거나 고칠지 확인):`); miss.forEach((x) => console.log(`    "${x}"`)) }
} else if (cmd === 'split') { // vk split s1 3 → 앞 3단어 / 나머지(새 id s1b), 나뉘는 시각 = 4번째 단어 시작
  const p = loadPlan(), l = findLayer(p, args[0]), n = Number(args[1]), toks = l.text.split(' ')
  if (!(n > 0 && n < toks.length)) die(`1~${toks.length - 1} 사이로`)
  const ws = p.words ? readWords(p.words).filter((w) => w.s >= l.start - 1e-3 && w.s < l.start + l.dur) : []
  const cut = r3(ws.length === toks.length ? ws[n].s : l.start + l.dur * n / toks.length) // 단어 수가 다르면(글자 수정됨) 비율로
  const b = { ...l, id: l.id + 'b', start: cut, dur: r3(l.start + l.dur - cut), text: toks.slice(n).join(' ') }
  Object.assign(l, { dur: r3(cut - l.start), text: toks.slice(0, n).join(' ') })
  p.layers.push(b); savePlan(p); console.log(`${l.id}: ${l.text} | ${b.id}: ${b.text} (${cut}s)`)
} else if (cmd === 'merge') { // vk merge s1,s2 → s1 하나로
  const p = loadPlan(), ls = args[0].split(',').map((id) => findLayer(p, id)).sort((a, b) => a.start - b.start), [a] = ls
  const end = Math.max(...ls.map((x) => x.start + x.dur))
  Object.assign(a, { text: ls.map((x) => x.text).join(' '), dur: r3(end - a.start) })
  p.layers = p.layers.filter((x) => x === a || !ls.includes(x)); savePlan(p); console.log(`${a.id}: ${a.text} (${a.start}–${r3(end)})`)
} else if (cmd === 'studio') {
  loadPlan()
  const { startStudio } = await import('./studio.mjs')
  await startStudio({ planPath, kitDir: KIT_DIR, kitPath: KIT_PATH, vkPath: fileURLToPath(import.meta.url), port: Number(flag('port', 0)), open: !has('no-open') })
} else if (cmd === 'scenes') {
  const p = loadPlan(), th = Number(flag('th', 0.3)), min = Number(flag('min', 1)), vid = path.resolve(root, p.video)
  const D = Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vid], { encoding: 'utf8' }).stdout)
  if (!(D > 0)) die('영상 길이를 못 읽었어요: ' + vid)
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', vid, '-an', '-vf', `fps=8,scale=320:-2,select='gt(scene,${th})',showinfo`, '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 })
  const raw = [...r.stderr.matchAll(/pts_time:([0-9.]+)/g)].map((m) => Number(m[1]))
  const sc = [0]; for (const t of raw) if (t - sc[sc.length - 1] >= min && D - t >= min) sc.push(r3(t))
  p.scenes = sc; p.sceneTh = th; savePlan(p)
  console.log(`장면 ${sc.length}개 (영상 ${r3(D)}초, 민감도 ${th}): ` + sc.join('  ') + (sc.length < 3 ? '\n  장면이 너무 적으면 --th 0.2, 너무 많으면 --th 0.45 로 다시' : ''))
} else if (cmd === 'from-lines') {
  const p = loadPlan(), file = args[0] || die('vk from-lines <문구.txt>  (한 줄 = 자막 하나. "12.5 | 문구" = 시각 직접 지정, " / " = 줄바꿈)')
  const d = p.defaults || {}, cps = Number(flag('cps', 6)), minD = Number(flag('min', 1.2)), maxD = Number(flag('max', 4.5)), style = flag('style', d.style || '말자막박스3-흰'), y = Number(flag('y', d.y ?? 1290))
  const vid = path.resolve(root, p.video), D = Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vid], { encoding: 'utf8' }).stdout)
  if (!(D > 0)) die('영상 길이를 못 읽었어요: ' + vid)
  if (!p.scenes) { console.log('장면 전환을 먼저 찾아요 (vk scenes)…'); spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'scenes', '--plan', planPath], { stdio: 'inherit' }); Object.assign(p, loadPlan()) }
  const B = p.scenes || [0]
  const items = fs.readFileSync(path.resolve(file), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => { const tm = l.match(/^@\s*([0-9]+(?:[.:][0-9]+)?)\s*\|?\s*(.+)$/) || l.match(/^([0-9]+(?:[.:][0-9]+)?)\s*\|\s*(.+)$/); return tm ? { t: tm[1].includes(':') ? tm[1].split(':').reduce((a, x) => a * 60 + Number(x), 0) : Number(tm[1]), text: tm[2] } : { t: null, text: l.replace(/^[|]\s*/, '') } }).map((x) => ({ ...x, text: x.text.replace(/\s+\/\s+/g, '\n') }))
  if (!items.length) die('문구 파일이 비었어요')
  const read = (t) => Math.min(maxD, Math.max(minD, t.replace(/\s/g, '').length / cps + 0.5))
  const starts = items.map((x) => x.t), n = items.length
  let i = 0
  while (i < n) {
    if (starts[i] != null) { i++; continue }
    let j = i; while (j < n && starts[j] == null) j++
    const w0 = i > 0 ? starts[i - 1] + read(items[i - 1].text) : 0, w1 = j < n ? starts[j] : D, cnt = j - i
    const cand = B.filter((t) => t >= w0 - 0.01 && t <= w1 - 0.8)
    for (let k = 0; k < cnt; k++) {
      let t
      if (cand.length >= cnt) t = cand[Math.floor(k * cand.length / cnt)]
      else { const even = w0 + k * (w1 - w0) / cnt, near = cand.filter((c) => Math.abs(c - even) < 0.6 && !starts.slice(i, i + k).some((u) => Math.abs(u - c) < 0.5))[0]; t = near ?? even }
      starts[i + k] = r3(Math.max(t, k ? starts[i + k - 1] + 0.5 : t))
    }
    i = j
  }
  const order = starts.map((t, k) => k).sort((a, b) => starts[a] - starts[b])
  const layers = order.map((k, pos) => { const s0 = r3(Math.min(starts[k], D - 0.5)), nx = starts[order[pos + 1]], nb = B.find((b) => b > s0 + minD - 0.01); let end = Math.min(s0 + read(items[k].text), nx != null ? nx - 0.05 : D, D); if (nb != null && nb < end) end = nb; return { id: 'l' + (pos + 1), type: 'sub', start: s0, dur: r3(Math.max(0.5, end - s0)), text: items[k].text, style, ...(d.in ? { in: d.in } : {}), y, line: true } })
  p.layers = [...layers, ...p.layers.filter((l) => !l.line)]
  await validate(p); savePlan(p)
  console.log(`자막 ${layers.length}개 (영상 ${r3(D)}초, 장면 ${B.length}개). 기획표:`)
  for (const l of layers) console.log(`  ${String(l.start).padStart(6)}초 → ${String(r3(l.start + l.dur)).padStart(6)}초  ${l.text.replace(/\n/g, ' / ')}${items.find((x) => x.text === l.text)?.t != null ? '  (직접 지정)' : B.some((b) => Math.abs(b - l.start) < 0.02) ? '  (장면 전환)' : ''}`)
  console.log('시각은 vk nudge <id> ±초 로 옮기고, 문구는 vk set <id> text=… 로 고쳐요. 승인되면 vk render')
} else if (cmd === 'render') {
  const p = loadPlan(), preview = has('preview'), from = flag('from', null), to = flag('to', null)
  await validate(p)
  const t0 = Date.now()
  await renderLayers(p)
  const both = has('both'), alpha = has('alpha'), rng = { from: from == null ? null : Number(from), to: to == null ? null : Number(to) }
  if (!alpha) await compose(p, { preview, ...rng })
  if (alpha || both) await compose(p, { ...rng, alpha: true }) // --alpha = 투명 MOV만, --both = mp4 + 투명 MOV
  pruneCache(p)
  console.log(`전체 ${((Date.now() - t0) / 1000).toFixed(1)}s`)
} else if (cmd === 'kit') {
  const { KIT } = await kit(), top = Number(flag('top', 8)), [kind, ...q] = args, qs = q.join(' ')
  const src = { style: KIT.textStyles, motion: KIT.motions, el: KIT.elements }[kind] || die('vk kit <style|motion|el> [검색어]')
  const hit = src.filter((x) => !qs || [x.id, x.name, x.use, x.kind, x.type, x.situation].join(' ').includes(qs))
  hit.slice(0, top).forEach((x) => console.log(`${x.id} — ${(x.use || x.name || '').slice(0, 50)}${x.kind ? ` (${x.kind})` : x.type ? ` (${x.type})` : ''}`))
  if (hit.length > top) console.log(`… ${hit.length - top}개 더 (--top)`)
} else {
  console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 17).map((s) => s.replace(/^\/\/ ?/, '')).join('\n'))
}
