import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { serve } from './serve.mjs'
import { STORE, quick, packet } from '../src/model.mjs'

const server = await serve()
let browser
try {
  browser = await chromium.launch({ args: ['--no-sandbox'], executablePath: process.env.CHROMIUM_PATH || undefined })
  for (const width of [1360, 375]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 500 ? 812 : 900 },
      reducedMotion: width < 500 ? 'reduce' : 'no-preference'
    })
    page.setDefaultTimeout(50000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const ready = async () => {
      await page.locator('#app[aria-busy=false]').waitFor()
      assert.equal(await page.locator('#error').textContent(), '')
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    }
    const act = async id => {
      await page.locator(`[data-do="${id}"]:visible`).first().click()
      await ready()
    }
    const file = async (id, data) => {
      await act('campaign')
      const chooser = page.waitForEvent('filechooser')
      await page.locator(`[data-do="${id}"]`).click()
      await (await chooser).setFiles({name:'game.json', mimeType:'application/json', buffer:Buffer.from(data)})
    }
    const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), STORE)
    const points = async n => assert.equal((await page.locator('.points').innerText()).includes(n+' pts'), true)
    const start = performance.now()
    await page.goto(server.url)
    await ready()
    const cold = Math.round(performance.now() - start)
    assert.deepEqual((await saved()).runs[0], [])
    await act('guide')
    await page.keyboard.press('Escape')
    await act('port3')
    await act('qty2')
    await act('send')
    assert.deepEqual((await saved()).runs[0], quick.slice(0,1))
    await act('port2')
    await act('qty1')
    await act('send')
    await act('port0')
    await page.locator('[data-do=send]').press('Enter')
    await ready()
    await points(300)
    await act('receipt3')
    assert.match(await page.locator('#details').innerText(), /0x[0-9a-f]{64}/i)
    await page.keyboard.press('Escape')
    await page.reload()
    await ready()
    await points(300)
    await act('undo')
    await points(0)
    await file('import', packet(0,quick.slice(0,3)))
    await page.locator('[data-do=receipt3]').waitFor()
    await ready()
    await points(300)
    await file('import', packet(0,quick.slice(0,3)))
    await page.getByText(/Expected turn 4/).waitFor()
    assert.deepEqual((await saved()).runs[0], quick.slice(0,3))
    const time = performance.now()
    await act('sample')
    const sample = Math.round(performance.now()-time)
    await page.locator('#transport input').press('End')
    await points(680)
    await act('prev')
    await act('resume')
    await act('confirm')
    await act('Wait')
    await act('send')
    assert.match(await page.locator('#status').textContent(), /Window missed/)
    await act('undo')
    await act('port0')
    await act('send')
    await points(680)
    assert.match(await page.locator('#status').textContent(), /Launch cleared/)
    await act('campaign')
    const download = page.waitForEvent('download')
    await act('backup')
    const data = await readFile(await (await download).path(), 'utf8')
    assert.deepEqual(JSON.parse(data), await saved())
    await page.keyboard.press('Escape')
    await act('reset')
    await act('confirm')
    await points(0)
    await file('load',await readFile('test/v1.json','utf8'))
    await act('confirm')
    await points(300)
    assert.equal((await saved()).version, 2)
    assert.deepEqual(errors,[])
    console.log({width, node:process.version, chromium:browser.version(), coldMs:cold, twelveTurnReplayMs:sample})
    await page.close()
  }
} finally {
  await browser?.close()
  server.close()
}
