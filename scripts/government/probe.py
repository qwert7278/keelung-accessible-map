"""Inspect government report workflows. Never send email or submit a case.
Requires Python Playwright and Chromium; no model or desktop control required.
"""
import argparse
import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright

async def run(args):
    workflows = json.loads(Path(__file__).with_name('workflows.json').read_text())
    workflow = workflows[args.city]
    output = Path(args.output) / args.city
    output.mkdir(parents=True, exist_ok=True)
    result = {'city': args.city, 'channel': workflow['channel'], 'checkpoints': [],
              'email_sent': False, 'case_submitted': False,
              'verified_scope': 'none'}
    async with async_playwright() as p:
        options = dict(executable_path=args.chromium, headless=True,
                       args=['--no-sandbox', '--disable-dev-shm-usage'])
        proxy = os.environ.get('HTTPS_PROXY')
        if proxy:
            options['proxy'] = {'server': proxy}
        browser = await p.chromium.launch(**options)
        page = await browser.new_page(viewport={'width': 1280, 'height': 900})
        try:
            await page.goto(workflow['entry'], wait_until='domcontentloaded', timeout=45000)
            async def block_mutation(route):
                if route.request.method not in ('GET', 'HEAD', 'OPTIONS'):
                    await route.abort()
                else:
                    await route.continue_()
            for step in workflow['steps']:
                if step['action'] == 'checkpoint':
                    await page.get_by_text(step['text'], exact=False).first.wait_for()
                    result['checkpoints'].append(step['name'])
                elif step['action'] == 'check':
                    await page.locator(step['selector']).check()
                elif step['action'] == 'click':
                    await page.get_by_role(step['role'], name=step['name'], exact=True).click()
                elif step['action'] == 'text_click':
                    await page.get_by_text(step['text'], exact=True).click()
                elif step['action'] == 'block_mutations':
                    await page.route('**/*', block_mutation)
                elif step['action'] == 'select':
                    await page.locator(step['selector']).select_option(label=step['label'])
                elif step['action'] == 'fill':
                    await page.locator(step['selector']).fill(step['value'])
                elif step['action'] == 'wait':
                    await page.locator(step['selector']).wait_for()
                else:
                    raise ValueError('Unsupported workflow action')
            # Halt before ALL subsequent form mutations, including verification emails.
            await page.route('**/*', block_mutation)
            result.update(status=workflow['stop'], verified_scope=workflow['verified_scope'], url=page.url, title=await page.title())
            result['fields'] = await page.locator('input:not([type=hidden]),select,textarea').evaluate_all(
                "es=>es.map(e=>({tag:e.tagName,type:e.type,id:e.id,name:e.name,required:e.required,placeholder:e.placeholder}))")
            result['text'] = (await page.locator('body').inner_text())[:20000]
            result['links'] = await page.locator('a').evaluate_all(
                "es=>es.map(e=>({text:e.innerText.trim(),href:e.href})).filter(e=>e.text)")
            await page.screenshot(path=str(output / 'checkpoint.png'), full_page=True)
        except Exception as error:
            result.update(status='workflow_failed', error=type(error).__name__)
            raise
        finally:
            (output / 'result.json').write_text(json.dumps(result, ensure_ascii=False, indent=2))
            await browser.close()
    print(json.dumps({k: v for k, v in result.items() if k not in ('text', 'fields', 'links')}, ensure_ascii=False))

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--city', choices=['keelung', 'taichung', 'tainan'], default='keelung')
    parser.add_argument('--output', default='output/government-probe')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    asyncio.run(run(parser.parse_args()))
