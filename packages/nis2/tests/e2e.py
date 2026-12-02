import asyncio, json, sys
from playwright.async_api import async_playwright
import os
from pathlib import Path
OUT = Path(os.environ.get('NIS2_TEST_OUTPUT', 'test-output'))
OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get('NIS2_TEST_URL', 'http://127.0.0.1:8765').rstrip('/')
async def run():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--no-sandbox'])
        errs=[]
        for name,vp in [('desk',{'width':1440,'height':900}),('mob',{'width':390,'height':844})]:
            pg=await b.new_page(viewport=vp)
            pg.on('console',lambda m: errs.append(f'{name} console {m.type}: {m.text}') if m.type in ('error','warning') else None)
            pg.on('pageerror',lambda e: errs.append(f'{name} pageerror: {e}'))
            await pg.goto(BASE + '/check.html?review=1'); await pg.wait_for_timeout(1600)
            await pg.screenshot(path=f'{OUT}/{name}-1-landing.png',full_page=True)
            await pg.click('text=Check your readiness'); await pg.wait_for_timeout(500)
            await pg.click('#lead-form button[type=submit]'); await pg.wait_for_timeout(300)
            nerr=await pg.locator('.field.has-error').count()
            await pg.screenshot(path=f'{OUT}/{name}-2-form-errors.png',full_page=True)
            vals={'#f-first':'Ana','#f-last':'Popescu','#f-email':'ana@acme.ro','#f-phone':'721555203','#f-company':'Acme Logistics','#f-post':'010011'}
            for k,v in vals.items(): await pg.fill(k,v)
            await pg.select_option('#f-job',label='IT or security'); await pg.select_option('#f-cust','Yes')
            await pg.select_option('#f-emp','50-249'); await pg.select_option('#f-turn','10-50'); await pg.select_option('#f-sector','transport'); await pg.select_option('#f-sup','yes')
            await pg.screenshot(path=f'{OUT}/{name}-3-form-filled.png',full_page=False)
            await pg.click('#lead-form button[type=submit]'); await pg.wait_for_timeout(2600)
            await pg.screenshot(path=f'{OUT}/{name}-4-q1.png',full_page=True)
            seq=['yes','yes','partly','yes','partly','partly','yes','no','notsure','no']
            metas=[]
            for i,a in enumerate(seq):
                metas.append(await pg.inner_text('#q-num'))
                await pg.click(f'.answer[data-a="{a}"]'); await pg.wait_for_timeout(700)
                if i==4: await pg.screenshot(path=f'{OUT}/{name}-5-q5.png',full_page=True)
            await pg.wait_for_timeout(2200)
            await pg.screenshot(path=f'{OUT}/{name}-6-results.png',full_page=True)
            stage=await pg.inner_text('#v-results .p-stage'); scope=await pg.inner_text('#r-scope'); lead=await pg.inner_text('#sol-lead h3')
            await pg.click('text=Your answers'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{OUT}/{name}-7-answers.png')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
            await pg.click('text=How we score'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{OUT}/{name}-8-method.png')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
            await pg.locator('#sol-lead .more-link').click(); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{OUT}/{name}-9-solution.png')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
            await pg.locator('#deeper [data-open=dlg-expert]').click(); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{OUT}/{name}-10-expert.png')
            await pg.click('#expert-form button[type=submit]'); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'{OUT}/{name}-11-thanks.png',full_page=True)
            ty=await pg.inner_text('#h-thanks')
            print(name,'errors-on-empty',nerr,'metas',metas[0],'|',metas[3],'|',metas[9],'stage',stage,'scope',scope,'lead',lead,'thanks',ty.replace('\n',' '))
            if name=='desk':
                await pg.emulate_media(media='print')
                await pg.pdf(path=f'{OUT}/report.pdf',prefer_css_page_size=True,print_background=True)
                await pg.emulate_media(media='screen')
                # samples
                for s in ['not','largely']:
                    await pg.click('#proto-btn'); await pg.click(f'[data-sample="{s}"]'); await pg.wait_for_timeout(2300)
                    await pg.screenshot(path=f'{OUT}/desk-12-sample-{s}.png',full_page=True)
                    print('sample',s,await pg.inner_text('#v-results .p-stage'),'|',await pg.inner_text('#r-scope'),'|',await pg.inner_text('#sol-lead h3'))
            await pg.close()
        print('ERRORS',errs)
        await b.close()
asyncio.run(run())
