/**
 * 把 assets/shots-src 下的源 PNG 转成 public/shots 下的 WebP。
 *
 * 用无头浏览器的 canvas 做编码，不引入 sharp 之类的原生依赖。
 * 目录结构一一对应：assets/shots-src/<组>/<名>.png → public/shots/<组>/<名>.webp
 * 前提：先启动一个带调试端口的 Chrome，例如
 *   chrome --headless=new --disable-gpu --remote-debugging-port=9334 --user-data-dir=<临时目录>
 * 用法：node scripts/png-to-webp.mjs [质量 0-1] [调试端口] [最大宽度 0=不限] [仓库根目录]
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const quality = Number(process.argv[2] ?? 0.78)
const PORT = Number(process.argv[3] ?? 9334)
const maxWidth = Number(process.argv[4] ?? 0)
const ROOT = resolve(process.argv[5] ?? process.cwd())

const SRC_DIR = join(ROOT, 'assets/shots-src')
const OUT_DIR = join(ROOT, 'public/shots')

/** 递归列出源 PNG */
function collect(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...collect(full))
    else if (name.toLowerCase().endsWith('.png')) out.push(full)
  }
  return out
}

const files = collect(SRC_DIR)
  .map((src) => ({
    src,
    out: join(OUT_DIR, relative(SRC_DIR, src).replace(/\.png$/i, '.webp')),
  }))
  .sort((a, b) => a.out.localeCompare(b.out))

if (files.length === 0) {
  console.log(`没有找到 ${SRC_DIR} 下的 PNG`)
  process.exit(0)
}

const version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()
const ws = new WebSocket(version.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data)
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg)
    pending.delete(msg.id)
  }
})
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    const msgId = ++id
    pending.set(msgId, (m) => (m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result)))
    ws.send(JSON.stringify({ id: msgId, method, params, sessionId }))
  })

const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
await send('Page.enable', {}, sessionId)
await send('Runtime.enable', {}, sessionId)

const payload = files.map((f) => ({
  out: f.out,
  dataUrl: `data:image/png;base64,${readFileSync(f.src).toString('base64')}`,
}))

const res = await send(
  'Runtime.evaluate',
  {
    expression: `Promise.all(${JSON.stringify(payload)}.map(async (f) => {
      const blob = await fetch(f.dataUrl).then((r) => r.blob())
      const bmp = await createImageBitmap(blob)
      const scale = ${maxWidth} > 0 && bmp.width > ${maxWidth} ? ${maxWidth} / bmp.width : 1
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(bmp.width * scale)
      canvas.height = Math.round(bmp.height * scale)
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
      return { out: f.out, w: canvas.width, h: canvas.height, dataUrl: canvas.toDataURL('image/webp', ${quality}) }
    })).then((a) => JSON.stringify(a))`,
    returnByValue: true,
    awaitPromise: true,
  },
  sessionId,
)

let total = 0
for (const item of JSON.parse(res.result.value)) {
  const bytes = Buffer.from(item.dataUrl.slice(item.dataUrl.indexOf(',') + 1), 'base64')
  mkdirSync(dirname(item.out), { recursive: true })
  writeFileSync(item.out, bytes)
  total += bytes.length
  console.log(`${item.out}  ${item.w}x${item.h}  ${Math.round(bytes.length / 1024)}KB`)
}
console.log(`共 ${files.length} 张，合计 ${Math.round(total / 1024)}KB`)
await send('Target.closeTarget', { targetId })
ws.close()
