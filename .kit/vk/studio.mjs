import http from 'node:http'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { pathToFileURL, fileURLToPath } from 'node:url'

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webm': 'image/webm', '.mp4': 'video/mp4', '.mov': 'video/quicktime' }

function sendFile(req, res, file) {
  let st
  try { st = fs.statSync(file) } catch { res.writeHead(404); res.end('not found'); return }
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', range = req.headers.range
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range), s = m[1] ? Number(m[1]) : 0, e = m[2] ? Number(m[2]) : st.size - 1
    res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Content-Length': e - s + 1 })
    fs.createReadStream(file, { start: s, end: e }).pipe(res)
  } else {
    res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': st.size, 'Cache-Control': 'no-store' })
    fs.createReadStream(file).pipe(res)
  }
}

const readBody = (req) => new Promise((ok, no) => { let b = ''; req.on('data', (d) => { b += d; if (b.length > 5e6) req.destroy() }); req.on('end', () => ok(b)); req.on('error', no) })
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)) }

export async function startStudio({ planPath, kitDir, kitPath, vkPath, port = 0, open = true }) {
  const root = path.dirname(planPath), studioDir = path.dirname(fileURLToPath(import.meta.url))
  const { KIT } = await import(pathToFileURL(kitPath).href + '?studio=' + Date.now())
  const job = { running: false, log: [], out: null, code: null, preview: false }
  let backedUp = false
  const token = crypto.randomBytes(24).toString('hex')
  const cookieOk = (req) => { const m = /(?:^|;\s*)studio=([0-9a-f]+)/.exec(req.headers.cookie || ''); if (!m || m[1].length !== token.length) return false; return crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(token)) }

  const fontsCSS = () => Object.values(KIT.fonts).filter((f) => f.file && fs.existsSync(path.join(kitDir, f.file)))
    .map((f) => `@font-face{font-family:'${f.family}';src:url('/kit/${f.file.split('/').map(encodeURIComponent).join('/')}');font-display:block}`).join('\n')

  const state = () => {
    const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'))
    return {
      plan,
      planName: path.basename(planPath),
      styles: KIT.textStyles.map((s) => ({ id: s.id, name: s.name, category: s.category, use: s.use, defaultIn: s.defaultIn || null, defaultY: s.defaultY ?? null })),
      motions: KIT.motions.filter((m) => ['in', 'out', 'loop'].includes(m.kind)).map((m) => ({ id: m.id, name: m.name, kind: m.kind, group: m.group, duration: m.duration })),
      categories: KIT.categories,
    }
  }

  const server = http.createServer(async (req, res) => {
    try {
      const u = new URL(req.url, 'http://127.0.0.1'), p = decodeURIComponent(u.pathname)
      if (req.headers.host && !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host)) { res.writeHead(403); res.end(); return }
      if (p === '/' && u.searchParams.get('k') === token) { res.writeHead(302, { 'Set-Cookie': `studio=${token}; HttpOnly; SameSite=Strict; Path=/`, Location: '/' }); res.end(); return }
      if (!cookieOk(req)) { res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('열기 주소(터미널에 나온 주소)로 다시 접속하세요'); return }
      if (p === '/' || p === '/index.html') return sendFile(req, res, path.join(studioDir, 'studio', 'index.html'))
      if (p === '/fonts.css') { res.writeHead(200, { 'Content-Type': MIME['.css'], 'Cache-Control': 'no-store' }); res.end(fontsCSS()); return }
      if (p.startsWith('/kit/')) {
        const f = path.resolve(kitDir, '.' + p.slice(4))
        if (!f.startsWith(path.resolve(kitDir) + path.sep)) { res.writeHead(403); res.end(); return }
        return sendFile(req, res, f)
      }
      if (p === '/video') { const plan = JSON.parse(fs.readFileSync(planPath, 'utf8')); return sendFile(req, res, path.resolve(root, plan.video)) }
      if (p === '/result') return job.out && fs.existsSync(job.out) ? sendFile(req, res, job.out) : (res.writeHead(404), res.end())
      if (p === '/api/state' && req.method === 'GET') return json(res, 200, state())
      if (req.method === 'POST') {
        if (req.headers['x-studio'] !== '1') { res.writeHead(403); res.end(); return }
        if (p === '/api/plan') {
          const plan = JSON.parse(await readBody(req))
          if (!plan || !Array.isArray(plan.layers) || typeof plan.video !== 'string') return json(res, 400, { error: 'plan 형식이 아니에요' })
          const cur = JSON.parse(fs.readFileSync(planPath, 'utf8'))
          if (plan.video !== cur.video || plan.output !== cur.output || plan.face !== cur.face) return json(res, 400, { error: '영상·출력·얼굴 파일 경로는 화면에서 바꿀 수 없어요' })
          if (!backedUp) { fs.copyFileSync(planPath, planPath + '.bak-studio'); backedUp = true }
          fs.writeFileSync(planPath, JSON.stringify(plan, null, 1))
          return json(res, 200, { ok: true })
        }
        if (p === '/api/reveal') {
          if (!job.out || !fs.existsSync(job.out)) return json(res, 404, { error: '아직 만들어진 영상이 없어요' })
          const cmd = process.platform === 'darwin' ? ['open', ['-R', job.out]] : process.platform === 'win32' ? ['explorer', ['/select,', job.out]] : ['xdg-open', [path.dirname(job.out)]]
          try { spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }).unref() } catch {}
          return json(res, 200, { ok: true })
        }
        if (p === '/api/render') {
          if (job.running) return json(res, 409, { error: '이미 렌더 중이에요' })
          const { preview } = JSON.parse((await readBody(req)) || '{}'), plan = JSON.parse(fs.readFileSync(planPath, 'utf8'))
          job.running = true; job.log = []; job.code = null; job.preview = !!preview
          job.out = path.resolve(root, preview ? 'preview.mp4' : (plan.output || 'out.mp4'))
          const pr = spawn(process.execPath, [vkPath, 'render', '--plan', planPath, ...(preview ? ['--preview'] : [])], { cwd: root })
          const add = (d) => { for (const l of String(d).split(/\r?\n/)) if (l.trim()) job.log.push(l.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').slice(0, 300)); if (job.log.length > 200) job.log.splice(0, job.log.length - 200) }
          pr.stdout.on('data', add); pr.stderr.on('data', add)
          pr.on('close', (c) => { job.running = false; job.code = c })
          return json(res, 200, { ok: true })
        }
      }
      if (p === '/api/render' && req.method === 'GET') return json(res, 200, { running: job.running, code: job.code, log: job.log.slice(-12), out: job.out, preview: job.preview })
      res.writeHead(404); res.end('not found')
    } catch (e) { json(res, 500, { error: String(e.message || e) }) }
  })

  await new Promise((ok) => server.listen(port, '127.0.0.1', ok))
  const url = `http://127.0.0.1:${server.address().port}/?k=${token}`
  console.log(`편집 화면: ${url}\n  (끝내려면 이 창에서 Ctrl+C)`)
  if (open) {
    const cmd = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]]
    try { spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }).unref() } catch {}
  }
  return server
}
