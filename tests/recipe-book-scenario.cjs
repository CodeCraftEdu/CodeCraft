const assert = require('node:assert/strict');
const { loadCatalog } = require('../scripts/catalog/load-catalog.cjs');

module.exports = async function recipeBookScenario({ navigate, evaluate, wait, call, screenshot }) {
  const data = loadCatalog();
  const pathway = data.pathways['scratch-recettes'];
  const library = '#parcours/scratch-recettes';
  const route = (id, book = '') =>
    '#module/' + id + '?parcours=scratch-recettes' + (book ? '&livre=' + book : '');
  const ready = () =>
    wait('document.querySelector(".recipe-book")?.dataset.engine === "stpageflip"');
  const settled = () =>
    wait('document.querySelector(".recipe-book")?.dataset.flipState === "read"');
  const page = (n) => wait('document.querySelector(".recipe-book")?.dataset.page === "' + n + '"');
  const openLibrary = () => navigate('index.html', library, pathway.title);
  const resize = (width, mobile) =>
    call('Emulation.setDeviceMetricsOverride', {
      width,
      height: 1000,
      deviceScaleFactor: 1,
      mobile,
    });
  const click = (selector) =>
    evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()');
  const visible = '.recipe-book__page[aria-hidden=false]';
  const mobileScript = '.recipe-book__script-page[aria-hidden=false] .recipe-book__body';
  const next = '.recipe-book__toolbar button:nth-child(3)';

  await call('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  });
  await resize(1280, false);
  await navigate('index.html', '#domaine/jeux-video', data.domains['jeux-video'].title);
  assert.deepEqual(
    await evaluate(`Array.from(document.querySelectorAll('.student-library__group'), section =>
      Array.from(section.querySelectorAll('.route-card-title'), title => title.textContent))`),
    [['Premiers pas', 'Mission balises', 'Recettes Scratch'], ['GDevelop']],
  );
  assert.deepEqual(
    await evaluate(`Array.from(document.querySelectorAll('.student-library__card'), card =>
      card.getAttribute('href'))`),
    data.domains['jeux-video'].pathwayIds.map((id) =>
      id === 'scratch-recettes'
        ? library
        : '#module/' + data.pathways[id].moduleIds[0] + '?parcours=' + id,
    ),
  );
  assert.equal(
    await evaluate(
      'document.querySelector(".student-library__menu [aria-current=page]").textContent',
    ),
    data.domains['jeux-video'].title,
  );
  await evaluate('window.scrollTo({top: 0, behavior: "instant"})');
  await screenshot('jeu-video-parcours');
  await resize(320, true);
  await wait('innerWidth === 320');
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await resize(1280, false);
  await wait('innerWidth === 1280');
  await click('.route-card[href="#parcours/scratch-recettes"]');
  await wait('document.querySelectorAll(".recipe-library__volume").length === 6');
  await wait(
    'Array.from(document.querySelectorAll(".recipe-library img")).every(img => img.complete && img.naturalWidth > 0)',
  );
  await evaluate('window.scrollTo({top: 0, behavior: "instant"})');
  await screenshot('scratch-bibliotheque');
  for (const book of pathway.books) {
    await click('.recipe-library__volume[data-book="' + book.id + '"]');
    await ready();
    assert.equal(
      await evaluate(
        'document.querySelector(".student-library__menu [aria-current=location]").textContent',
      ),
      data.domains['jeux-video'].title,
    );
    await page(0);
    assert.equal(await evaluate('document.querySelector(".recipe-book__stage").hidden'), false);
    assert.equal(await evaluate('document.querySelector("main h1").textContent'), book.title);
    assert.equal(await evaluate('document.querySelector(".recipe-book").dataset.book'), book.id);
    await click('.recipe-book__cover button');
    await wait('document.querySelector(".recipe-book").dataset.flipState === "flipping"');
    assert.ok(await evaluate('document.querySelector(".stf__hardShadow") !== null'));
    await page(1);
    await settled();
    const rows = await evaluate(
      "Array.from(document.querySelectorAll('" +
        visible +
        ' .recipe-book__contents li a\'), (a) => a.getAttribute("href"))',
    );
    const members = [...book.moduleIds, ...(book.relatedModuleIds || [])];
    const ordered = ['Facile', 'Moyen', 'Avancé'].flatMap((level) =>
      members.filter((id) => data.modules[id].recipeDifficulty === level),
    );
    assert.deepEqual(
      rows,
      ordered.map((id) => route(id, book.id)),
    );
    assert.equal(await evaluate('document.querySelector(".course-sidebar")'), null);
    await click(visible + ' .recipe-book__contents a');
    await page(3);
    await settled();
    assert.equal(await evaluate('location.hash'), route(ordered[0], book.id));
    assert.ok(
      await evaluate(
        'document.querySelector(".recipe-book__script-page[aria-hidden=false] .scratch-script__block") !== null',
      ),
    );
    if (book.id === 'plateforme') {
      const bounds = await evaluate(
        '(() => {const b=document.querySelector(".recipe-book__script-page[aria-hidden=false]").getBoundingClientRect(); return {x:b.right-8,y:b.top+8,w:b.width*2};})()',
      );
      await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: bounds.x, y: bounds.y });
      await call('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x: bounds.x,
        y: bounds.y,
        button: 'left',
        clickCount: 1,
      });
      for (let step = 1; step <= 8; step++)
        await call('Input.dispatchMouseEvent', {
          type: 'mouseMoved',
          x: bounds.x - (step * bounds.w) / 10,
          y: bounds.y + 25,
          button: 'left',
          buttons: 1,
        });
      await call('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x: bounds.x - bounds.w * 0.8,
        y: bounds.y + 25,
        button: 'left',
        clickCount: 1,
      });
      await page(5);
      await settled();
      assert.equal(await evaluate('location.hash'), route(ordered[1], book.id));
    }
    await click('.recipe-book__toolbar a[href="#parcours/scratch-recettes"]');
    await wait('document.querySelectorAll(".recipe-library__volume").length === 6');
  }

  for (const [recipe, primary, secondary] of [
    ['scratch-recette-marche', 'bases', 'plateforme'],
    ['scratch-recette-score', 'arcade', 'combat'],
    ['scratch-recette-vies', 'combat', 'plateforme'],
  ]) {
    for (const book of ['', secondary, 'interface']) {
      const address = route(recipe, book);
      await navigate('index.html', address, data.modules[recipe].title);
      await ready();
      assert.equal(await evaluate('location.hash'), address);
      assert.equal(
        await evaluate('document.querySelector(".recipe-book").dataset.book'),
        book === secondary ? secondary : primary,
      );
    }
  }

  await navigate('index.html', route('scratch-recette-marche', 'couverture'), 'Bases communes');
  await ready();
  await page(0);

  await resize(320, true);
  await openLibrary();
  await wait('document.querySelectorAll(".recipe-library__volume").length === 6');
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await screenshot('scratch-bibliotheque-mobile');

  const advanced = 'scratch-recette-gravite-collisions';
  await navigate('index.html', route(advanced), data.modules[advanced].title);
  await ready();
  await wait('document.querySelector(".recipe-book").dataset.orientation === "portrait"');
  await click(next);
  await settled();
  assert.deepEqual(
    await evaluate(
      "Array.from(document.querySelectorAll('" +
        mobileScript +
        " .scratch-script__stack > .scratch-script__block--custom .scratch-script__reporter--custom'), block => block.textContent)",
    ),
    ['dx', 'dy'],
  );
  assert.ok(
    await evaluate(
      "(() => {const body=document.querySelector('" +
        mobileScript +
        "'); body.scrollTop=body.scrollHeight; return body.scrollTop>0 && body.scrollWidth<=body.clientWidth && document.documentElement.scrollWidth<=innerWidth;})()",
    ),
  );
  await call('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await wait('!document.querySelector(".recipe-book__flat").hidden');
  assert.ok(await evaluate('document.querySelector(".recipe-book__stage").hidden'));
  await call('Emulation.setEmulatedMedia', { features: [] });
  await call('Emulation.clearDeviceMetricsOverride');
};
