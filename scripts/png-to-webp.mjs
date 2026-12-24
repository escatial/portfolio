/**
 * 把 assets/shots-src 下的源 PNG 转成 public/shots 下的 WebP。
 *
 * 用无头浏览器的 canvas 做编码，不引入 sharp 之类的原生依赖。
 * 前提：先启动一个带调试端口的 Chrome，例如
 *   chrome --headless=new --disable-gpu --remote-debugging-port=9334 --user-data-dir=<临时目录>
 * 用法：node scripts/png-to-webp.mjs [质量 0-1] [调试端口]
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

const quality = Number(process.argv[2] ?? 0.78)
const PORT = Number(process.argv[3] ?? 9334)

const files = [
  { src: 'assets/shots-src/invoice-ocr/architecture.png', out: 'public/shots/invoice-ocr/architecture.webp' },
  { src: 'assets/shots-src/simulink-workbench/work.png', out: 'public/shots/simulink-workbench/work.webp' },
  { src: 'assets/shots-src/simulink-workbench/ai.png', out: 'public/shots/simulink-workbench/ai.webp' },
  { src: 'assets/shots-src/simulink-workbench/library-mobile.png', out: 'public/shots/simulink-workbench/library-mobile.webp' },
]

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
      const canvas = document.createElement('canvas')
      canvas.width = bmp.width
      canvas.height = bmp.height
      canvas.getContext('2d').drawImage(bmp, 0, 0)
      return { out: f.out, w: bmp.width, h: bmp.height, dataUrl: canvas.toDataURL('image/webp', ${quality}) }
    })).then((a) => JSON.stringify(a))`,
    returnByValue: true,
    awaitPromise: true,
  },
  sessionId,
)

for (const item of JSON.parse(res.result.value)) {
  const bytes = Buffer.from(item.dataUrl.slice(item.dataUrl.indexOf(',') + 1), 'base64')
  mkdirSync(dirname(item.out), { recursive: true })
  writeFileSync(item.out, bytes)
  console.log(`${item.out}  ${item.w}x${item.h}  ${Math.round(bytes.length / 1024)}KB`)
}
await send('Target.closeTarget', { targetId })
ws.close()
