const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = (process.env.SITE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');

(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.BROWSER_EXECUTABLE, args:['--no-sandbox']});
  try {
    const context = await browser.newContext({viewport:{width:1440,height:1000}});
    await context.route('https://static.cloudflareinsights.com/**', route => route.fulfill({body:'', contentType:'text/javascript'}));
    const page = await context.newPage();
    const errors = [];
    const videoRequests = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('request', request => { if (request.url().endsWith('gameplay-preview.mp4')) videoRequests.push(request.url()); });
    await page.goto(base);
    assert.equal(videoRequests.length, 0, 'video waits for a click');
    await page.locator('.home-actions [data-play-gameplay]').click();
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0);
    assert.ok(videoRequests.length > 0);
    assert.equal(await page.locator('video').evaluate(el => Math.round(el.duration)), 32);
    await page.locator('.primary-nav a[data-page="vehicles"]').click();
    assert.equal(await page.locator('video').evaluate(el => el.paused), true);
    await page.getByRole('button', {name:'Simpler text'}).click();
    for (const filename of ['index.html','vehicles.html','locations.html','sounds.html','faq.html','about.html','credits.html','modders.html']) {
      await page.goto(base + '/' + filename);
      assert.match(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily), /Arial/);
      assert.match(await page.locator('h1').first().evaluate(el => getComputedStyle(el).fontFamily), /Monofonto/);
      assert.equal(await page.getByRole('button', {name:'Simpler text'}).getAttribute('aria-pressed'), 'true');
      assert.ok(await page.locator('meta[name="description"]').getAttribute('content'));
      assert.match(await page.locator('meta[property="og:image"]').getAttribute('content'), /^https:\/\/into-the-rough\.github\.io\/new-vegas-drivables\/assets\/monster-truck\.jpg$/);
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://into-the-rough.github.io/new-vegas-drivables/' + (filename === 'index.html' ? '' : filename));
    }
    await page.getByRole('button', {name:'Simpler text'}).click();
    await page.goto(base + '/#driving');
    await page.locator('#control-device').selectOption('keyboard');
    for (const ride of await page.locator('#control-ride option').evaluateAll(options => options.map(o => o.value))) {
      await page.locator('#control-ride').selectOption(ride);
      assert.equal(await page.locator('.keyboard-diagram').isVisible(), true);
      assert.doesNotMatch(await page.locator('#control-rows').textContent(), /undefined|D-pad|Left stick|Right stick/);
      const key = {wingsuit:'Space', 'mounted-lasso':'Left Ctrl', customise:'Space'}[ride] || 'E';
      assert.ok((await page.locator('#control-rows kbd').allTextContents()).includes(key), ride);
    }
    await page.locator('#control-ride').selectOption('car');
    const row = action => page.locator('#control-rows li').filter({has:page.locator('strong', {hasText:action})});
    assert.equal(await row('Handbrake').locator('kbd').textContent(), 'Left Alt');
    assert.equal(await row('Boost, where fitted').locator('kbd').textContent(), 'Left Shift');
    await page.locator('#control-weapon').check();
    assert.equal(await row('Fire weapon').locator('kbd').textContent(), 'Left mouse');
    assert.equal(await row('Reload / holster').locator('kbd').textContent(), 'R');
    assert.match(await row('Reload / holster').textContent(), /Tap \/ hold/);
    await page.locator('#control-ride').selectOption('plane');
    assert.equal(await row('Landing gear').locator('kbd').textContent(), 'N');
    assert.equal(await row('Cruise hold').locator('kbd').textContent(), 'Numpad 5');
    await page.locator('#control-ride').selectOption('horse');
    assert.equal(await row('Footwork / sidestep').locator('kbd').textContent(), 'X');
    assert.equal(await row('Free look').locator('kbd').textContent(), 'F');
    await page.locator('#control-device').selectOption('xbox');
    assert.equal(await row('Free look').locator('kbd').textContent(), '←');
    await page.locator('#control-ride').selectOption('vtol');
    assert.equal(await row('Flares').locator('kbd').textContent(), 'LT');
    await page.locator('#control-device').selectOption('keyboard');
    await page.locator('#control-ride').selectOption('industrial');
    assert.equal(await row('Sweeper / work mode').locator('kbd').textContent(), 'N');
    await page.locator('#control-ride').selectOption('balloon');
    assert.equal(await row('Burner / climb').locator('kbd').textContent(), 'Space');
    await page.screenshot({path:'artifacts/keyboard-desktop.png', fullPage:false});
    await page.locator('.section-nav:visible a[href="#start"]').click();
    assert.ok((await page.locator('#installation').boundingBox()).y < (await page.locator('.first-ride').boundingBox()).y);
    await page.goto(base + '/#stunts');
    await page.locator('#stunt-device').selectOption('keyboard');
    await page.locator('#stunt-filters').getByRole('button', {name:'All', exact:true}).click();
    assert.equal(await page.locator('[data-pad-stunt] kbd').count() > 15, true);
    assert.doesNotMatch(await page.locator('#stunts').textContent(), /undefined/);
    assert.deepEqual(await page.locator('[data-pad-stunt="Skateboard/Kickflip"] kbd').allTextContents(), ['W','Space']);
    await page.goto(base + '/#ride=v-000c3b');
    assert.match(await page.locator('#discovery-detail').textContent(), /Volare/);
    await page.locator('#spoilers').uncheck();
    assert.doesNotMatch(await page.locator('#discovery-detail').textContent(), /Volare|Nellis/);
    assert.match(await page.locator('#map-scope').textContent(), /map only/);
    await page.reload();
    assert.doesNotMatch(await page.locator('#discovery-detail').textContent(), /Volare|Nellis/);
    await page.locator('#search').fill('no-such-discovery');
    assert.equal(await page.locator('.ride-row').count(), 0);
    assert.match(await page.locator('#map-message').textContent(), /Locations hidden/);
    await page.locator('#search').fill('');
    await page.locator('#spoilers').check();
    for (const id of ['stunt-biplane', 'monster-truck']) {
      await page.goto(base + '/#ride=' + id);
      assert.match(await page.locator('#discovery-detail').textContent(), /Arena loan/);
      assert.match(await page.locator('#discovery-detail').textContent(), /Both stay in the arena/);
      assert.equal(await page.locator('#focus-pin').count(), 0);
    }
    await page.goto(base + '/#category=Industrial');
    assert.equal(await page.locator('.ride-row').count(), 9);
    await page.locator('#region').selectOption('Long 15');
    assert.equal(await page.locator('.ride-row').count(), 2);
    assert.equal(await page.locator('#focus-pin').count(), 0);
    assert.match(await page.locator('#discovery-detail').textContent(), /New Vegas Drivables - Long15.esp/);
    await page.goto(base + '/faq.html#ttw');
    await page.locator('#ttw a').click();
    await page.locator('#discovery-list .ride-row').first().waitFor();
    assert.equal(await page.locator('#region').inputValue(), 'Capital Wasteland');
    assert.equal(await page.locator('.ride-row').count(), 11);
    assert.equal(await page.locator('.map-marker').count(), 0);
    assert.match(await page.locator('#map-message').textContent(), /Capital Wasteland/);
    for (const [id, hasPin] of [['v-000e4a', true], ['v-030f05', false], ['v-000e4e', true]]) {
      await page.goto(base + '/#ride=' + id);
      assert.equal(await page.locator('#focus-pin').count(), Number(hasPin));
      await page.locator('.detail-image a').click();
      assert.equal(await page.locator('dialog[open] img').evaluate(async image => {
        await image.decode();
        return image.naturalWidth;
      }), 1024);
      await page.getByRole('button', {name:'Close image'}).click();
    }
    await page.goto(base + '/#existing-save');
    assert.match(await page.locator('#existing-save:visible').textContent(), /separate manual save/);
    await page.goto(base + '/faq.html#nvforever');
    assert.match(await page.locator('#nvforever').textContent(), /currently unsupported.*2027/);
    await page.goto(base + '/#menu-defaults');
    assert.equal(await page.locator('#menu').isVisible(), true);
    const defaults = page.locator('table').filter({has:page.locator('caption', {hasText:'Supplied defaults'})});
    assert.match(await defaults.textContent(), /Handling presetBalanced/);
    assert.match(await defaults.textContent(), /Vehicles to findOn/);
    assert.match(await defaults.textContent(), /Debug free spawningOff/);
    assert.match(await defaults.textContent(), /Potato modeOffEasy roadsOffRemember vehicle POVOff/);
    assert.match(await defaults.textContent(), /Camera motionReduced/);
    assert.doesNotMatch(await defaults.textContent(), /Loading wheel|Main menu background/);
    await page.goto(base + '/#new');
    assert.equal(await page.locator('#new > article').count(), 10);
    await page.locator('.kit-list summary').click();
    assert.equal(await page.locator('.kit-list li').count(), 16);
    const topics = await page.locator('#new a[href^="#controls="]').evaluateAll(links => links.map(a => a.hash.slice(10)));
    assert.equal(topics.length, 9);
    for (const id of topics) {
      await page.goto(base + '/#controls=' + id);
      await page.waitForFunction(id => document.querySelector('#control-ride').value === id, id);
      assert.equal(await page.locator('#driving-controls').isVisible(), true);
      if (['wingsuit','lasso','mounted-lasso','customise'].includes(id))
        assert.doesNotMatch(await page.locator('#control-rows').textContent(), /Get off|Open Pip-Boy/);
    }
    await page.goto(base + '/#lasso');
    await page.locator('#lasso a[href="#ride=lasso-goodsprings"]').click();
    await page.locator('.detail-description a[href="#ride=bighorner-goodsprings"]').click();
    await page.locator('.ride-row[data-id="bighorner-goodsprings"][aria-current="true"]').waitFor();
    assert.match(await page.locator('.requirements').textContent(), /Survival40/);
    await page.locator('#spoilers').uncheck();
    assert.equal(await page.locator('#discovery-detail a[href^="#"]').count(), 0);
    await page.locator('#spoilers').check();
    await page.locator('#search').fill('wing suit');
    assert.equal(await page.locator('.ride-row').count(), 2);
    await page.locator('.detail-actions a[href="#wingsuit"]').click();
    await page.locator('#wingsuit a[href="#controls=wingsuit"]').click();
    await page.locator('#control-device').selectOption('deck');
    assert.equal(await row('Spread / fold wings').locator('kbd').textContent(), 'Y');
    assert.equal(await row('Change camera').locator('kbd').textContent(), 'L1');
    await page.locator('#control-ride').selectOption('mounted-lasso');
    assert.equal(await row('Cast / release').locator('kbd').textContent(), 'R1');
    await page.locator('#control-ride').selectOption('lasso');
    assert.equal(await row('Cast / release').locator('kbd').textContent(), 'R2');
    for (const width of [390,360]) {
      await page.setViewportSize({width, height:844});
      await page.goto(base + '/#new');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'new chapters fit on a phone');
      await page.locator('#new .guide-jumps a[href="#crusher"]').click();
      await page.locator('#crusher .field-links a').click();
      await page.locator('.ride-row[data-id="gibson-crusher"][aria-current="true"]').waitFor();
      assert.match(await page.locator('#discovery-detail').textContent(), /Scrap Metal/);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'crusher details fit on a phone');
      await page.goto(base + '/#driving');
      await page.getByRole('button', {name:'Simpler text'}).click();
      await page.locator('#control-device').selectOption('keyboard');
      await page.locator('#control-ride').selectOption('vtol');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'keyboard guide fits a phone');
      await page.screenshot({path:`artifacts/keyboard-${width}.png`, fullPage:false});
    }
    await context.addInitScript(() => {Storage.prototype.getItem = Storage.prototype.setItem = () => {throw new Error('storage disabled');};});
    await page.goto(base);
    await page.getByRole('button', {name:'Simpler text'}).click();
    assert.match(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily), /Arial/);
    assert.deepEqual(errors, []);
    console.log('Review checks passed: metadata, reading font, keyboard rides and stunts, installation order, map scope and phone layouts.');
  } finally { await browser.close(); }
})();
