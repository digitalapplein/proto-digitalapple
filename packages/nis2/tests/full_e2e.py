import asyncio, sys
from playwright.async_api import async_playwright
import os
from pathlib import Path
OUT = Path(os.environ.get('NIS2_TEST_OUTPUT', 'test-output'))
OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get('NIS2_TEST_URL', 'http://127.0.0.1:8765').rstrip('/')
U = BASE + '/full.html?review=1'
errs=[]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome', args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
    await pg.goto(U); await pg.wait_for_timeout(600)
    await pg.screenshot(path=f'{OUT}/f1-landing.png',full_page=True)
    await pg.click('#v-landing [data-go=form]'); await pg.wait_for_timeout(300)
    await pg.click('#lead-form [type=submit]'); await pg.wait_for_timeout(200)
    print('errors shown', await pg.locator('.field.has-error').count())
    await pg.click('#proto-btn'); await pg.click('[data-fill]'); await pg.wait_for_timeout(200)
    await pg.screenshot(path=f'{OUT}/f2-form.png',full_page=True)
    await pg.click('#lead-form [type=submit]'); await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'{OUT}/f3-scope.png')
    # walk all steps
    n=0
    for i in range(80):
      txt=await pg.locator('#fq-sec-n').inner_text()
      if txt=='Last step': break
      await pg.locator('#fq-answers .answer').first.click()
      await pg.wait_for_timeout(120)
      if await pg.locator('#fq-next').is_visible():
        if n==0: await pg.screenshot(path=f'{OUT}/f4-follow.png'); 
        n+=1
        await pg.click('#fq-next')
      await pg.wait_for_timeout(500)
      if i==8: await pg.screenshot(path=f'{OUT}/f4-q.png')
    print('steps walked',i, 'followups',n)
    await pg.screenshot(path=f'{OUT}/f5-last.png')
    await pg.locator('#fq-answers .answer').nth(1).click(); await pg.click('#fq-next'); await pg.wait_for_timeout(1500)
    print('results h1:', await pg.locator('#h-results').inner_text())
    for lv in ['explorer','defender','guardian']:
      await pg.goto(U+'#sample-'+lv); await pg.wait_for_timeout(1500)
      print(lv, await pg.locator('#h-results').inner_text(),'|',await pg.locator('#fr-scope').inner_text())
      await pg.screenshot(path=f'{OUT}/f6-results-{lv}.png')
      await pg.click("#v-results [data-go=report]"); await pg.wait_for_timeout(3000)
      print('  pct',await pg.locator('#rp-count').inner_text(),'pri',[await x.inner_text() for x in await pg.locator('.pcard-area').all()])
      await pg.screenshot(path=f'{OUT}/f7-report-{lv}.png',full_page=True)
      if lv=='defender':
        await pg.locator('.area-row').nth(1).click(); await pg.wait_for_timeout(400)
        await pg.locator('#area-1').screenshot(path=f'{OUT}/f8-area.png')
        await pg.locator('.scard .go-link').first.click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/f9-sol.png'); await pg.keyboard.press('Escape')
        await pg.locator('#v-report [data-open=dlg-method]').click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/f10-method.png'); await pg.keyboard.press('Escape')
        await pg.evaluate("document.querySelector('[data-action=pdf]') && 0")
        await pg.evaluate("window.print=()=>{}")
        await pg.locator('#v-report .r-bar [data-action=pdf], #v-report [data-action=pdf]').first.click(); await pg.wait_for_timeout(500)
        pages=await pg.locator('#print-report .pr-page').count(); print('  pdf pages',pages)
        await pg.emulate_media(media='print'); 
        await pg.pdf(path=f'{OUT}/full-report.pdf',width='1280px',height='720px',print_background=True)
        await pg.emulate_media(media='screen')
        await pg.keyboard.press('Escape'); await pg.locator('#v-report [data-open=dlg-expert]').click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUT}/f11-expert.png')
        await pg.locator('#expert-form [type=submit]').click(); await pg.wait_for_timeout(600)
        print('  thanks', await pg.locator('#h-thanks').inner_text())
        await pg.screenshot(path=f'{OUT}/f12-thanks.png')
    # mobile
    m=await b.new_page(viewport={'width':390,'height':844}); await m.goto(U+'#sample-defender'); await m.wait_for_timeout(1200)
    await m.click('#v-results [data-go=report]'); await m.wait_for_timeout(1500)
    await m.screenshot(path=f'{OUT}/f13-mobile.png',full_page=True)
    sw=await m.evaluate('document.documentElement.scrollWidth'); print('mobile scrollWidth',sw)
    await b.close()
asyncio.run(main()); print('\n'.join(errs) or 'no console errors')
