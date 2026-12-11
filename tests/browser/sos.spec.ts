import {test, expect, type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.BASE_PATH || '/';
const sos = base + 'sos/';

test.beforeEach(async ({page}) => {
  // Never launch the operating system's phone, SMS, clipboard or share handlers.
  await page.addInitScript(() => {
    const calls: string[] = [];
    Object.assign(window, {calls});
    document.addEventListener('click', event => {
      const link = (event.target as Element).closest('a');
      if (link && /^(tel|sms):/.test(link.protocol)) {
        event.preventDefault();
        calls.push('phone');
      }
    }, true);
    Object.defineProperty(navigator, 'share', {configurable:true, value: async ({text}) => calls.push('share:' + text)});
    Object.defineProperty(navigator, 'clipboard', {configurable:true, value: {writeText: async text => calls.push('copy:' + text)}});
    navigator.geolocation.getCurrentPosition = (success, failure) => {
      calls.push('location');
      Object.assign(window, {success, failure});
    };
  });
});

async function calls(page: Page) {
  return page.evaluate(() => (window as any).calls);
}

async function audit(page: Page) {
  const icons = page.locator('svg:visible use');
  await expect.poll(() => icons.evaluateAll(nodes => nodes.filter(node =>
    (node as SVGUseElement).getBBox().width === 0
  ).map(node => node.getAttribute('href')))).toEqual([]);
  const scan = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(scan.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
}

test('four existing home pages lead to the three SOS locales', async ({page}, testInfo) => {
  for (const [lang, target] of [['zh-hant','zh-Hant'],['zh-hans','zh-Hans'],['en','en'],['fr','en']]) {
    await page.goto(base + lang + '/');
    await expect(page.locator('.opening-actions a').first()).toHaveAttribute('href', base + lang + '/resources/');
    const shortcut = page.locator('.site-header .nav-sos');
    const href = sos + '#' + target;
    await expect(page.locator('.sos-entry a')).toHaveAttribute('href', href);
    await expect(shortcut).toHaveAttribute('href', href);
    await expect(shortcut).toHaveAccessibleName(/^SOS · /);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1280, 951, 950, 541, 390, 320]) {
      await page.setViewportSize({width, height: 850});
      await expect(shortcut).toBeVisible();
      const bounds = await shortcut.boundingBox();
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), lang + width).toBe(true);
      if (lang === 'zh-hant' && (width === 1280 || width === 390)) {
        await page.screenshot({path:testInfo.outputPath(`home-${width}.png`), scale:'css'});
      }
    }
    await page.click('.mobile-menu');
    const menuLink = page.locator('#mobile-navigation a[href*="/sos/"]');
    await expect(menuLink).toBeVisible();
    await expect(menuLink).toHaveAttribute('href', href);
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-navigation')).toBeHidden();
    await page.setViewportSize({width:testInfo.project.use.isMobile ? 390 : 1280, height:850});
    await shortcut.click();
    await expect(page.locator('#friends')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', target);
    await expect(page.locator('.emergency')).toHaveAttribute('href', 'tel:911');
    expect(await calls(page)).toEqual([]);
  }
});

test('three languages, keyboard focus, axe and narrow viewports', async ({page}, testInfo) => {
  const mobile = testInfo.project.use.isMobile;
  await page.goto(sos);
  for (const lang of ['zh-Hant', 'zh-Hans', 'en']) {
    await page.selectOption('#language', lang);
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await audit(page);
    if (lang === 'zh-Hant') {
      await page.locator('h1').click();
      await page.screenshot({path:testInfo.outputPath(mobile ? 'phone.png' : 'desktop.png'),fullPage:true});
    }
    await page.click('#size');
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({width,height:844});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), lang + width).toBe(true);
    }
    await page.click('#size');
    await page.setViewportSize({width:390,height:844});
    if (lang === 'zh-Hant' && !mobile) {
      await page.setViewportSize({width:390,height:1300});
      await page.screenshot({path:testInfo.outputPath('phone.png')});
      await page.setViewportSize({width:390,height:844});
    }
    await page.locator('#card').press('Enter');
    await expect(page.locator('#close')).toBeFocused();
    await expect(page.locator('.english')).toContainText('I speak Cantonese.');
    await page.selectOption('#voice','Mandarin');
    await page.selectOption('#need','5');
    await expect(page.locator('.english')).toContainText('I am lost.');
    await expect(page.locator('#spoken')).toHaveText('I speak Mandarin.');
    await audit(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#card')).toBeFocused();
    await page.setViewportSize({width:1280,height:850});
  }
});

test('one contact button can share or copy a message without location', async ({page}) => {
  await page.goto(sos);
  for (const lang of ['zh-Hant','zh-Hans','en']) {
    await page.selectOption('#language', lang);
    await expect(page.locator('#location')).toHaveCount(0);
    await expect(page.locator('#friends .hint')).toContainText(lang === 'en' ? 'location' : '位置');
  }
  await page.click('#friends');
  await page.selectOption('#situation','5');
  const message = await page.locator('#preview').innerText();
  expect(message).toContain('I am lost.');
  expect(message).not.toContain('https:');
  await page.click('#share');
  await page.click('#copy');
  expect(await calls(page)).toEqual(['share:'+message, 'copy:'+message]);
});

test('one-shot location, seven messages, deliberate handoff, clear and late callbacks', async ({page,context}) => {
  const requests: string[] = [];
  context.on('request', request => requests.push(request.method() + ' ' + request.url()));
  await page.goto(sos);
  await page.click('#friends');
  await audit(page);
  expect(await calls(page)).toEqual([]);
  for (let i=0; i<7; i++) {
    await page.selectOption('#situation',String(i));
    const chinese = await page.locator('#situation option:checked').textContent();
    await expect(page.locator('#preview')).toContainText(chinese!);
    await expect(page.locator('#preview [lang=en]')).toContainText('Please help');
  }
  const success = () => page.evaluate(() => (window as any).success({
    timestamp:Date.UTC(2026,0,1),coords:{latitude:12.345678,longitude:-23.456789,accuracy:18.2}
  }));
  await page.click('#locate');
  await success();
  await expect(page.locator('#fix')).toContainText('±19 m');
  await expect(page.locator('#preview')).toContainText('https://www.openstreetmap.org/#map=18/12.345678/-23.456789');
  await expect(page.locator('a[href*="openstreetmap"]')).toHaveCount(0);
  expect(await calls(page)).toEqual(['location']);
  const preview = await page.locator('#preview').textContent();
  await page.click('#share');
  await page.click('#copy');
  expect(await calls(page)).toEqual(['location','share:'+preview,'copy:'+preview]);
  await page.click('#clear');
  await expect(page.locator('body')).not.toContainText('12.345678');
  await page.click('#locate');
  await page.click('#clear');
  await success();
  await expect(page.locator('body')).not.toContainText('12.345678');
  await page.click('#locate');
  await success();
  await page.click('#close');
  await page.click('#friends');
  await expect(page.locator('body')).not.toContainText('12.345678');
  const root = new URL(sos,page.url()).href;
  expect(requests.filter(r => !r.startsWith('GET '+root) || /\?|12\.345678|23\.456789/.test(r))).toEqual([]);
  expect(page.url()).toBe(root);
  expect(await page.evaluate(async () => [
    localStorage.length, sessionStorage.length, document.cookie, (await indexedDB.databases()).length
  ])).toEqual([0,0,'',0]);
});

test('refused, unavailable, timeout, manual copy and unsupported share', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'share',{value:undefined, configurable:true});
    Object.defineProperty(navigator,'clipboard',{value:undefined, configurable:true});
  });
  await page.goto(sos + '#en');
  await page.click('#friends');
  await expect(page.locator('#share')).toHaveCount(0);
  for (const [code, reason] of [[1,'denied'],[2,'unavailable'],[3,'timed out']] as const) {
    await page.click('#locate');
    await page.evaluate(code => (window as any).failure({code}),code);
    await expect(page.locator('#fix')).toContainText(reason);
    await expect(page.locator('#preview')).not.toContainText('https:');
  }
  await page.click('#copy');
  await expect(page.locator('#feedback')).toContainText('Press and hold');
  await page.click('#close');
  await expect(page.locator('.emergency')).toHaveAttribute('href','tel:911');
});

test('permission prompt deadline ignores a late fix and allows a fresh attempt', async ({page}) => {
  await page.clock.install();
  await page.goto(sos + '#en');
  await page.click('#friends');
  await page.click('#locate');
  await page.clock.fastForward(21000);
  await expect(page.locator('#fix')).toContainText('timed out');
  await page.evaluate(() => {
    (window as any).lateFix = (window as any).success;
  });
  await page.click('#locate');
  await page.evaluate(() => {
    const sample = {timestamp:Date.UTC(2026,0,1), coords:{latitude:10,longitude:20,accuracy:10}};
    (window as any).lateFix(sample);
  });
  await expect(page.locator('#preview')).not.toContainText('https:');
  await page.evaluate(() => (window as any).success({
    timestamp:Date.UTC(2026,0,1), coords:{latitude:30,longitude:40,accuracy:10}
  }));
  await expect(page.locator('#preview')).toContainText('30.000000/40.000000');
  await page.goto(sos + 'practice.html');
  await page.goBack();
  await expect(page.locator('#friends')).toBeVisible();
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('30.000000');
});

test('CSP blocks connections and official links omit referrer and opener', async ({page,context}) => {
  const attempts: string[] = [];
  // Intercept the entire test destination so no request reaches the official site.
  await context.route('https://vpd.ca/**', async route => {
    attempts.push(route.request().url());
    await route.fulfill({contentType:'text/html',body:'<title>Local test</title>'});
  });
  for (const path of ['practice.html', '']) {
    await page.goto(sos + path);
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content','no-referrer');
    const policy = await page.evaluate(async () => {
      const violation = new Promise<string>(resolve => {
        document.addEventListener('securitypolicyviolation', event => resolve(event.effectiveDirective), {once:true});
      });
      try {
        await fetch('https://vpd.ca/blocked-test');
        return 'permitted';
      } catch {
        return violation;
      }
    });
    expect(policy).toBe('connect-src');
  }
  expect(attempts).toEqual([]);
  await page.click('#resources');
  const opened = context.waitForEvent('page');
  await page.locator('.services a[href="https://vpd.ca/report-a-crime/"]').first().click();
  const official = await opened;
  await expect(official).toHaveTitle('Local test');
  expect(await official.evaluate(() => [document.referrer, window.opener === null])).toEqual(['',true]);
  expect(attempts).toEqual(['https://vpd.ca/report-a-crime/']);
  await official.close();
});

test('practice never invokes real actions, including after reload', async ({page}) => {
  await page.goto(sos+'practice.html');
  for (const lang of ['zh-Hant','zh-Hans','en']) {
    await page.selectOption('#language',lang);
    await expect(page.locator('a')).toHaveCount(0);
    await audit(page);
    await page.click('#call');
    await expect(page.locator('a')).toHaveCount(0);
    await page.click('#close');
    await expect(page.locator('#location')).toHaveCount(0);
    for (const withLocation of [false, true]) {
      await page.click('#friends');
      await page.selectOption('#situation','3');
      if (withLocation) await page.click('#locate');
      await expect(page.locator('#clear')).toBeVisible({visible:withLocation});
      await expect(page.locator('#preview')).toContainText('PRACTICE ONLY');
      await expect(page.locator('#preview')).not.toContainText('https:');
      await page.click('#simulate');
      await expect(page.locator('#feedback')).not.toBeEmpty();
      if (withLocation) await page.click('#clear');
      await page.click('#close');
    }
    expect(await calls(page)).toEqual([]);
    await page.reload();
    await expect(page.locator('[href^="tel:"], [href^="sms:"]')).toHaveCount(0);
  }
});

test('static cache only, correct scope, offline help, numbers and practice', async ({page,context}) => {
  await page.goto(sos);
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toBe(new URL(sos,page.url()).href);
  const files = await page.evaluate(async () => {
    const names = await caches.keys();
    return (await (await caches.open(names[0])).keys()).map(request => request.url);
  });
  expect(files.map(url => url.slice(scope.length)).sort()).toEqual([
    'index.html','practice.html','sos.css','ui.js','words.js','live.js','practice.js',
    'manifest.webmanifest','icons.svg','icon-192.png','icon-512.png','harbour.webp','qr.png'
  ].sort());
  const failures: string[] = [];
  page.on('requestfailed', req => failures.push(req.url()));
  await context.setOffline(true);
  await page.reload();
  await page.click('#card');
  await expect(page.locator('.english')).toContainText('Please call 911.');
  await page.click('#close');
  await page.click('#resources');
  for (const number of ['911','604-717-3321','604-515-8300','877777','1-800-563-0808']) {
    await expect(page.locator('.services')).toContainText(number);
  }
  await audit(page);
  await page.click('#close');
  await page.click('#practice');
  await expect(page.locator('#call')).toBeVisible();
  expect(failures).toEqual([]);
  expect(await calls(page)).toEqual([]);
});

test('offline guide detects eviction and restores only missing static files online', async ({page,context}) => {
  await page.goto(sos + '#en');
  const missing = await page.evaluate(async () => {
    const {scope} = await navigator.serviceWorker.ready;
    const name = (await caches.keys()).find(key => key.startsWith('everlearn-sos-' + scope + '-'));
    const cache = await caches.open(name!);
    const file = new URL('live.js', scope).href;
    if (!await cache.delete(file)) throw new Error('Expected live.js in the fresh offline cache');
    return file;
  });
  await context.setOffline(true);
  await page.click('#guide');
  await expect(page.locator('#ready')).toHaveText('Offline access is not ready. Reconnect and reopen this guide.');
  await page.click('#close');
  await context.setOffline(false);
  await page.click('#guide');
  await expect(page.locator('#ready')).toHaveText('Numbers and the English card are ready offline.');
  expect(await page.evaluate(async url => Boolean(await caches.match(url)), missing)).toBe(true);
  await page.click('#close');
  await context.setOffline(true);
  await page.reload();
  await page.click('#card');
  await expect(page.locator('.english')).toContainText('Please call 911.');
});

test('alarm requires opt-in and can be stopped, text survives missing speech', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window,'speechSynthesis',{value:undefined});
    class SilentAudio {
      constructor() { (window as any).calls.push('start'); }
      resume() {}
      createOscillator() { return {frequency:{},connect:()=>this.createGain(),start() {}}; }
      createGain() { return {gain:{},connect() {}}; }
      async close() { (window as any).calls.push('stop'); }
    }
    Object.defineProperty(window,'AudioContext',{value:SilentAudio});
  });
  await page.goto(sos);
  await page.click('#card');
  await expect(page.locator('#speak')).toBeHidden();
  await expect(page.locator('.english')).toContainText('PLEASE HELP ME.');
  await page.click('#close');
  await page.click('#alarm');
  expect(await calls(page)).toEqual([]);
  await page.click('#start');
  await page.click('#stop');
  await page.click('#start');
  await page.click('#close');
  await expect.poll(() => calls(page)).toEqual(['start','stop','start','stop']);
});

test('small-screen dialogs reflow in all languages, including enlarged text', async ({page}) => {
  await page.setViewportSize({width:320,height:640});
  await page.goto(sos);
  await page.click('#size');
  for (const lang of ['zh-Hant','zh-Hans','en']) {
    await page.selectOption('#language', lang);
    for (const id of ['friends','card','alarm','resources','guide','qr']) {
      await page.click('#' + id);
      const modal = page.locator('dialog[open]');
      await expect(modal).toBeVisible();
      expect(await modal.evaluate(el => el.scrollWidth <= el.clientWidth), lang + ' ' + id).toBe(true);
      if (lang === 'zh-Hant') await audit(page);
      await page.click('#close');
    }
  }
});

test('cancelled sharing and local-only speech selection', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'share',{configurable:true,value:async () => {
      throw new DOMException('Cancelled','AbortError');
    }});
    const speech = Object.assign(new EventTarget(), {
      getVoices:() => [{lang:'en-US',localService:false},{lang:'en-CA',localService:true}],
      speak: utterance => (window as any).calls.push(utterance.voice.lang + ' ' + utterance.text),
      cancel: () => (window as any).calls.push('cancel')
    });
    Object.defineProperty(window,'speechSynthesis',{value:speech});
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {
      constructor(public text: string) {}
    }});
  });
  await page.goto(sos + '#en');
  await page.click('#friends');
  await page.click('#share');
  await expect(page.locator('#feedback')).toHaveText('Sharing cancelled.');
  await page.click('#close');
  await page.click('#card');
  await page.click('#speak');
  await page.click('#close');
  await expect.poll(() => calls(page)).toEqual(['en-CA PLEASE HELP ME. Please call 911. I speak Cantonese.','cancel']);
});

test('script-free fallback isolates the practice page', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false});
  const origin = test.info().project.use.baseURL!;
  await page.goto(new URL(sos, origin).href);
  await expect(page.locator('a.emergency')).toHaveAttribute('href','tel:911');
  await page.goto(new URL(sos + 'practice.html',origin).href);
  await expect(page.locator('a')).toHaveCount(0);
  await page.close();
});
