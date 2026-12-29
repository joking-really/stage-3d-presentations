// Optional build step. Only open a local deck you trust.
const fs = require('node:fs/promises')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright')

async function main () {
  const [file, dir] = process.argv.slice(2)
  if (!file || !dir) throw new Error('Usage: node tools/posters.cjs talk.html NEW_DIR')
  await fs.access(file)
  await fs.mkdir(dir)
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined})
  try {
    const page = await browser.newPage({viewport: {width: 1600, height: 900}})
    const errors = []
    page.on('pageerror', error => errors.push(error))
    await page.context().setOffline(true)
    await page.goto(pathToFileURL(file).href + '?proof=1')
    await page.waitForFunction(() => window.__ready, null, {timeout: 90000})
    const count = await page.evaluate(() => window.stage3D.state().count)
    for (let i = 0; i < count; i++) {
      const data = await page.evaluate(i => {
        window.stage3D.go(i)
        if (window.stage3D.state().low) throw new Error('WebGL 2 required for poster capture')
        return document.querySelector('#view').toDataURL('image/webp', 0.94)
      }, i)
      if (errors.length) throw errors[0]
      if (!data.startsWith('data:image/webp;base64,')) throw new Error('No WebP output')
      const out = path.join(dir, String(i+1).padStart(2,'0') + '.webp')
      await fs.writeFile(out, Buffer.from(data.split(',')[1], 'base64'), {flag:'wx'})
      console.log(out)
    }
  } finally { await browser.close() }
}
main().catch(error => {console.error(error.message); process.exitCode=1})
