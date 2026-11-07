const assert = require('node:assert/strict');
module.exports = async function recipeBookScenario({ navigate, evaluate, wait, call, screenshot }) {
  const ready = () =>
    wait('document.querySelector(".recipe-book")?.dataset.engine === "stpageflip"');
  const settled = () =>
    wait('document.querySelector(".recipe-book")?.dataset.flipState === "read"');
  const page = (n) => wait(`document.querySelector('.recipe-book')?.dataset.page === '${n}'`);
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await navigate('index.html', '#parcours/scratch-recettes', 'Animer la marche de mon personnage');
  await ready();
  await page(0);
  await screenshot('scratch-livre-couverture');
  await evaluate('document.querySelector(".recipe-book__cover button").click()');
  await wait('document.querySelector(".recipe-book").dataset.flipState === "flipping"');
  assert.ok(await evaluate('document.querySelector(".stf__hardShadow") !== null'));
  await page(1);
  await settled();
  for (const id of [
    'scratch-recette-ramassage',
    'scratch-recette-score',
    'scratch-recette-porte',
    'scratch-recette-patrouille',
    'scratch-recette-vies',
    'scratch-recette-projectiles',
    'scratch-recette-impact',
    'scratch-recette-compte-a-rebours',
    'scratch-recette-game-over',
    'scratch-recette-rejouer',
  ]) {
    assert.ok(
      await evaluate(
        `document.querySelector('.recipe-book__page[aria-hidden=false] a[href="#module/${id}?parcours=scratch-recettes"]') !== null`,
      ),
    );
  }
  await evaluate('document.querySelector(".recipe-book__page[aria-hidden=false] a").click()');
  await page(3);
  await settled();
  assert.equal(await evaluate('document.querySelector(".course-sidebar")'), null);
  assert.ok(
    await evaluate(
      'document.querySelector(".recipe-book__page[data-recipe] .scratch-script__block") !== null || document.querySelector(".recipe-book__script-page .scratch-script__block") !== null',
    ),
  );
  assert.ok(
    await evaluate(
      'Array.from(document.querySelectorAll(".scratch-script__choice")).every(menu => getComputedStyle(menu).color === "rgb(51, 38, 0)")',
    ),
  );
  assert.equal(
    await evaluate(
      'document.querySelectorAll(".scratch-script__closing, .recipe-book img").length',
    ),
    0,
  );
  await screenshot('scratch-livre-double-page');
  // Native corner drag on the right paper, outside its scrollable text area.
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
  const jumpRoute = '#module/scratch-recette-saut?parcours=scratch-recettes';
  const jumpScriptPage = '.recipe-book__script-page[data-recipe="scratch-recette-saut"]';
  assert.equal(await evaluate('location.hash'), jumpRoute);
  assert.equal(
    await evaluate(`document.querySelectorAll('${jumpScriptPage} .scratch-script').length`),
    3,
  );
  await screenshot('scratch-livre-saut');
  await evaluate('document.querySelector(".recipe-book__toolbar button").click()');
  await page(3);
  await settled();
  await navigate(
    'index.html',
    '#module/scratch-recette-marche?parcours=scratch-recettes',
    'Animer la marche de mon personnage',
  );
  await ready();
  await page(3);
  for (const width of [390, 320]) {
    await call('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await wait('document.querySelector(".recipe-book").dataset.orientation === "portrait"');
    if ((await evaluate('document.querySelector(".recipe-book").dataset.page')) !== '4') {
      await evaluate('document.querySelector(".recipe-book__toolbar button:nth-child(3)").click()');
      await page(4);
      await settled();
    }
    await evaluate(
      'document.querySelector(".recipe-book__script-page .recipe-book__body").scrollTop=100000',
    );
    assert.ok(
      await evaluate(
        'document.querySelector(".recipe-book__script-page .recipe-book__body").scrollTop > 0',
      ),
    );
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    assert.ok(
      await evaluate(
        'getComputedStyle(document.querySelector(".scratch-script__block")).fontSize === "14px"',
      ),
    );
    await screenshot('scratch-livre-blocs-' + width);
  }
  await call('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await wait('!document.querySelector(".recipe-book__flat").hidden');
  assert.ok(await evaluate('document.querySelector(".recipe-book__stage").hidden'));
  assert.ok(
    await evaluate(
      'document.querySelector(".recipe-book__flat .scratch-script").getBoundingClientRect().height > 0',
    ),
  );
  await screenshot('scratch-livre-lecture-accessible');
  await call('Emulation.setEmulatedMedia', { features: [] });
  await navigate('index.html', jumpRoute, 'Faire sauter mon personnage');
  await ready();
  await page(5);
  await evaluate('document.querySelector(".recipe-book__toolbar button:nth-child(3)").click()');
  await page(6);
  await settled();
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  const jumpBody = jumpScriptPage + ' .recipe-book__body';
  assert.ok(
    await evaluate(`(() => {
      const body = document.querySelector('${jumpBody}');
      body.scrollTop = body.scrollHeight;
      const link = body.querySelector('a').getBoundingClientRect();
      const bounds = body.getBoundingClientRect();
      return body.scrollWidth <= body.clientWidth && link.bottom <= bounds.bottom;
    })()`),
  );
  await evaluate(`document.querySelector('${jumpBody} a').click()`);
  await wait('location.hash === "#module/scratch-recette-marche?parcours=scratch-recettes"');
  await ready();
  await page(3);
  await navigate(
    'index.html',
    '#module/scratch-recette-score?parcours=scratch-recettes',
    'Ajouter un compteur de points',
  );
  await ready();
  await page(9);
  const nextPage = () =>
    evaluate('document.querySelector(".recipe-book__toolbar button:nth-child(3)").click()');
  await nextPage();
  await page(10);
  await settled();
  const activeScripts = '.recipe-book__script-page[aria-hidden=false] .recipe-book__body';
  assert.equal(
    await evaluate(`document.querySelectorAll('${activeScripts} .scratch-script').length`),
    2,
  );
  assert.ok(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      body.scrollTop = body.scrollHeight;
      return body.scrollWidth <= body.clientWidth &&
        body.querySelector('a').getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom;
    })()`),
  );
  await evaluate(`document.querySelector('${activeScripts} a').click()`);
  await wait('location.hash === "#module/scratch-recette-ramassage?parcours=scratch-recettes"');
  await ready();
  await page(7);
  await nextPage();
  await page(8);
  await settled();
  assert.ok(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      return document.documentElement.scrollWidth <= innerWidth &&
        body.scrollWidth <= body.clientWidth &&
        body.querySelector('.scratch-script__condition .scratch-script__choice')?.firstChild.textContent === 'Personnage';
    })()`),
  );
  const doorRoute = '#module/scratch-recette-porte?parcours=scratch-recettes';
  await navigate('index.html', doorRoute, 'Entrer dans une porte');
  await ready();
  await page(11);
  await nextPage();
  await page(12);
  await settled();
  assert.deepEqual(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      const operator = body.querySelector('.scratch-script__condition--operator');
      return Array.from(operator.querySelectorAll('.scratch-script__choice'), (menu) => menu.firstChild.textContent);
    })()`),
    ['Personnage', 'e'],
  );
  assert.deepEqual(
    await evaluate(
      `Array.from(document.querySelectorAll('${activeScripts} a'), (link) => link.hash)`,
    ),
    ['#module/scratch-recette-marche?parcours=scratch-recettes', jumpRoute],
  );
  assert.ok(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      body.scrollTop = body.scrollHeight;
      const lastLink = body.querySelector('a[href*="scratch-recette-saut"]');
      return document.documentElement.scrollWidth <= innerWidth &&
        body.scrollWidth <= body.clientWidth &&
        lastLink.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom;
    })()`),
  );
  await evaluate(
    `document.querySelector('${activeScripts} a[href*="scratch-recette-saut"]').click()`,
  );
  await wait(`location.hash === '${jumpRoute}'`);
  await ready();
  await page(5);
  const patrolRoute = '#module/scratch-recette-patrouille?parcours=scratch-recettes';
  await navigate('index.html', patrolRoute, 'Faire patrouiller un ennemi');
  await ready();
  await page(13);
  await nextPage();
  await page(14);
  await settled();
  assert.deepEqual(
    await evaluate(`Array.from(document.querySelectorAll(
      '${activeScripts} .scratch-script__children > .scratch-script__block'
    ), (block) => block.textContent)`),
    ['Mouvement : avancer de 3 pas', 'Mouvement : rebondir si le bord est atteint'],
  );
  assert.equal(
    await evaluate(`document.querySelector('${activeScripts} a[target="_blank"]').href`),
    'https://projects.raspberrypi.org/en/projects/getting-started-scratch',
  );
  assert.ok(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      return document.documentElement.scrollWidth <= innerWidth && body.scrollWidth <= body.clientWidth;
    })()`),
  );
  const livesRoute = '#module/scratch-recette-vies?parcours=scratch-recettes';
  await navigate('index.html', livesRoute, 'Perdre une vie en touchant un ennemi');
  await ready();
  await page(15);
  await nextPage();
  await page(16);
  await settled();
  assert.match(
    await evaluate(
      `document.querySelector('${activeScripts} .scratch-script__stack > li > .scratch-script__children').lastElementChild.textContent`,
    ),
    /attendre jusqu’à ce que non touche le Ennemi/,
  );
  assert.deepEqual(
    await evaluate(
      `Array.from(document.querySelectorAll('${activeScripts} a'), (link) => link.getAttribute('href'))`,
    ),
    [
      '#module/scratch-recette-marche?parcours=scratch-recettes',
      jumpRoute,
      patrolRoute,
      'https://projects.raspberrypi.org/en/projects/dodgeball',
    ],
  );
  assert.ok(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      body.scrollTop = body.scrollHeight;
      const source = body.querySelector('a[target="_blank"]');
      return document.documentElement.scrollWidth <= innerWidth &&
        body.scrollWidth <= body.clientWidth &&
        source.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom;
    })()`),
  );
  const projectileRoute = '#module/scratch-recette-projectiles?parcours=scratch-recettes';
  await navigate('index.html', projectileRoute, 'Tirer des projectiles');
  await ready();
  await page(17);
  await nextPage();
  await page(18);
  await settled();
  assert.deepEqual(
    await evaluate(`Array.from(document.querySelectorAll(
      '${activeScripts} .scratch-script__block--motion .scratch-script__reporter--sensing .scratch-script__choice'
    ), (menu) => menu.firstChild.textContent)`),
    ['direction', 'Personnage'],
  );
  assert.equal(
    await evaluate(`document.querySelectorAll('${activeScripts} .scratch-script').length`),
    2,
  );
  assert.deepEqual(
    await evaluate(
      `Array.from(document.querySelectorAll('${activeScripts} a'), (link) => link.getAttribute('href'))`,
    ),
    [
      '#module/scratch-recette-marche?parcours=scratch-recettes',
      jumpRoute,
      patrolRoute,
      'https://projects.raspberrypi.org/en/projects/clone-wars',
    ],
  );
  assert.ok(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      body.scrollTop = body.scrollHeight;
      const source = body.querySelector('a[target="_blank"]');
      return document.documentElement.scrollWidth <= innerWidth &&
        body.scrollWidth <= body.clientWidth &&
        source.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom;
    })()`),
  );
  const impactRoute = '#module/scratch-recette-impact?parcours=scratch-recettes';
  await navigate('index.html', impactRoute, 'Détruire un ennemi avec un projectile');
  await ready();
  await page(19);
  await nextPage();
  await page(20);
  await settled();
  const impactDetails = await evaluate(`(() => {
    const body = document.querySelector('${activeScripts}');
    const choices = (selector) => Array.from(body.querySelectorAll(selector), (menu) => menu.firstChild.textContent);
    body.scrollTop = body.scrollHeight;
    return {
      conditions: choices('.scratch-script__condition--operator .scratch-script__choice'),
      messages: choices('.scratch-script__block--events .scratch-script__choice'),
      links: Array.from(body.querySelectorAll('a'), (link) => link.getAttribute('href')),
      fits: document.documentElement.scrollWidth <= innerWidth && body.scrollWidth <= body.clientWidth &&
        body.querySelector('a[target="_blank"]').getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom,
    };
  })()`);
  assert.deepEqual(impactDetails, {
    conditions: ['Ennemi', 'bord'],
    messages: ['Ennemi touché', 'Ennemi touché'],
    links: [patrolRoute, projectileRoute, 'https://scratch.mit.edu/discuss/post/7175789/'],
    fits: true,
  });
  const timerRoute = '#module/scratch-recette-compte-a-rebours?parcours=scratch-recettes';
  await navigate('index.html', timerRoute, 'Créer un compte à rebours');
  await ready();
  await page(21);
  await nextPage();
  await page(22);
  await settled();
  assert.deepEqual(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      const stack = body.querySelector('.scratch-script__stack');
      return {
        loop: stack.querySelector('.scratch-script__children').children.length,
        lastBlock: stack.lastElementChild.textContent,
        links: Array.from(body.querySelectorAll('a'), (link) => link.hash),
        fits: body.scrollWidth <= body.clientWidth,
      };
    })()`),
    {
      loop: 2,
      lastBlock: 'Contrôle : stop tout ▾',
      links: [
        '#module/scratch-recette-score?parcours=scratch-recettes',
        livesRoute,
        '#add-a-timer',
      ],
      fits: true,
    },
  );
  const gameOverRoute = '#module/scratch-recette-game-over?parcours=scratch-recettes';
  await navigate('index.html', gameOverRoute, 'Créer un écran Game Over');
  await ready();
  await page(23);
  await nextPage();
  await page(24);
  await settled();
  assert.deepEqual(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      const stacks = body.querySelectorAll('.scratch-script__stack');
      return {
        stacks: Array.from(stacks, (stack) => stack.children.length),
        menus: Array.from(body.querySelectorAll('.scratch-script__choice'), (menu) => menu.firstChild.textContent),
        links: Array.from(body.querySelectorAll('a'), (link) => link.getAttribute('href')),
        fits: body.scrollWidth <= body.clientWidth,
      };
    })()`),
    {
      stacks: [2, 3, 2],
      menus: ['Fin de partie', 'avant', 'Fin de partie', 'tout'],
      links: [
        livesRoute,
        timerRoute,
        'https://projects.raspberrypi.org/en/projects/getting-started-scratch',
      ],
      fits: true,
    },
  );
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await navigate(
    'index.html',
    '#module/scratch-recette-score?parcours=scratch-recettes',
    'Ajouter un compteur de points',
  );
  await ready();
  await page(9);
  await screenshot('scratch-livre-score');
  await navigate('index.html', doorRoute, 'Entrer dans une porte');
  await ready();
  await page(11);
  await screenshot('scratch-livre-porte');
  await nextPage();
  await page(13);
  await settled();
  assert.equal(await evaluate('location.hash'), patrolRoute);
  await screenshot('scratch-livre-patrouille');
  await nextPage();
  await page(15);
  await settled();
  assert.equal(await evaluate('location.hash'), livesRoute);
  await screenshot('scratch-livre-vies');
  await nextPage();
  await page(17);
  await settled();
  assert.equal(await evaluate('location.hash'), projectileRoute);
  await screenshot('scratch-livre-projectiles');
  await nextPage();
  await page(19);
  await settled();
  assert.equal(await evaluate('location.hash'), impactRoute);
  await screenshot('scratch-livre-impact');
  await nextPage();
  await page(21);
  await settled();
  assert.equal(await evaluate('location.hash'), timerRoute);
  await screenshot('scratch-livre-compte-a-rebours');
  await nextPage();
  await page(23);
  await settled();
  assert.equal(await evaluate('location.hash'), gameOverRoute);
  await screenshot('scratch-livre-game-over');
  const replayRoute = '#module/scratch-recette-rejouer?parcours=scratch-recettes';
  await nextPage();
  await page(25);
  await settled();
  assert.equal(await evaluate('location.hash'), replayRoute);
  await screenshot('scratch-livre-rejouer');
  await call('Emulation.setDeviceMetricsOverride', {
    width: 320,
    height: 900,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await wait('document.querySelector(".recipe-book").dataset.orientation === "portrait"');
  if ((await evaluate('document.querySelector(".recipe-book").dataset.page')) !== '26') {
    await nextPage();
    await page(26);
    await settled();
  }
  assert.deepEqual(
    await evaluate(`(() => {
      const body = document.querySelector('${activeScripts}');
      const stacks = body.querySelectorAll('.scratch-script__stack');
      body.scrollTop = body.scrollHeight;
      const source = body.querySelector('a[target="_blank"]');
      return {
        stacks: Array.from(stacks, (stack) => stack.children.length),
        links: Array.from(body.querySelectorAll('a'), (link) => link.hash),
        fits: body.scrollWidth <= body.clientWidth &&
          source.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom,
      };
    })()`),
    {
      stacks: [2, 4, 2, 3, 2, 2, 3, 2],
      links: [
        '#module/scratch-recette-score?parcours=scratch-recettes',
        livesRoute,
        timerRoute,
        gameOverRoute,
        '#page=15',
      ],
      fits: true,
    },
  );
  await call('Emulation.clearDeviceMetricsOverride');
};
