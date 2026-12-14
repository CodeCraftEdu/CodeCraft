const assert = require('node:assert/strict');
const { loadCatalog } = require('../scripts/catalog/load-catalog.cjs');
const { withBrowser } = require('./helpers/browser.cjs');
const { createRouteUrls } = require('../src/student/routes.mjs');
const data = loadCatalog();
const { studentScope } = require('./helpers/student-scope.cjs');
const scope = studentScope(data);
withBrowser(async ({ navigate, evaluate, wait, call, screenshot }) => {
  const open = (id, query = '') =>
    navigate('index.html', '#module/' + id + query, data.modules[id].title);
  const key = async (key, windowsVirtualKeyCode, modifiers = 0) => {
    for (const type of ['keyDown', 'keyUp'])
      await call('Input.dispatchKeyEvent', {
        type,
        key,
        windowsVirtualKeyCode,
        modifiers,
        text: type === 'keyDown' && key === 'Enter' ? '\r' : undefined,
      });
  };
  const showFooter = () =>
    evaluate(
      'document.querySelector(".site-footer").scrollIntoView({ block: "end", behavior: "instant" })',
    );
  const footerJoinsSidebar = () =>
    evaluate(`(() => {
      const sidebar = document.querySelector('.student-library__rail').getBoundingClientRect();
      const footer = document.querySelector('.site-footer').getBoundingClientRect();
      const content = document.querySelector('.student-library__content').getBoundingClientRect();
      return Math.abs(sidebar.right - footer.left) < 1
        && Math.abs(sidebar.bottom - footer.bottom) < 1
        && Math.abs(content.bottom - footer.top) < 1
        && document.elementFromPoint(footer.left + 1, footer.top + 1)?.matches('.site-footer');
    })()`);
  async function checkContextualSidebar(id, pathway, domain) {
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await open(id, '?parcours=' + pathway);
    assert.equal(await evaluate('document.querySelectorAll(".student-library__rail").length'), 1);
    assert.equal(await evaluate('document.querySelector(".student-library__menu")'), null);
    assert.ok(
      await evaluate(`(() => {
      const rail = document.querySelector('.student-library__rail');
      const contents = rail.querySelector('.course-sidebar__contents');
      const close = rail.querySelector('.student-sidebar__close');
      return Math.round(rail.getBoundingClientRect().width) === 358
        && getComputedStyle(contents).overflowY === 'visible'
        && close.closest('.page-header') !== null
        && close.getAttribute('aria-label') === 'Replier le sommaire'
        && !close.textContent.includes('Fermer');
    })()`),
    );
    assert.equal(
      await evaluate('document.querySelector(".student-library__back").textContent'),
      '← Toutes les leçons',
    );
    assert.equal(
      await evaluate('document.querySelector(".student-library__back").hash'),
      '#domaine/' + domain,
    );
    const width = await evaluate('document.querySelector(".student-library__content").clientWidth');
    await evaluate('document.querySelector(".student-sidebar__close").click()');
    assert.ok(await evaluate('document.querySelector(".student-library__rail").hidden'));
    assert.ok(
      (await evaluate('document.querySelector(".student-library__content").clientWidth')) > width,
    );
    assert.equal(await evaluate('document.activeElement.className'), 'student-sidebar__open');
    await evaluate('document.querySelector(".student-sidebar__open").click()');
    assert.equal(await evaluate('document.querySelector(".student-library__rail").hidden'), false);
    await evaluate('window.scrollTo({ top: 0, behavior: "instant" })');
    await screenshot(domain + '-navigation-1280');
    if (id === 'python-affichage') {
      assert.equal(
        await evaluate('document.querySelectorAll(".module-navigation__next").length'),
        1,
      );
      assert.equal(
        await evaluate('document.querySelector(".module-navigation .module-navigation__next")'),
        null,
      );
      assert.equal(
        await evaluate(
          'document.querySelector(".course-footer__copy .site-footer__email").getAttribute("href")',
        ),
        'mailto:admin.codecraft@gmail.com',
      );
      assert.ok(
        await evaluate(
          'document.querySelector(".course-footer__copy p").textContent.includes("Afficher des messages")',
        ),
      );
      assert.equal(
        await evaluate('document.querySelector(".course-footer__action").getAttribute("href")'),
        '#module/python-variables?parcours=python-debutants',
      );
      await showFooter();
      assert.ok(await evaluate('scrollY > 0'));
      assert.ok(await footerJoinsSidebar(), 'Le sommaire rejoint le footer au bas de la leçon');
      await screenshot('python-jonction-footer');
      await evaluate('window.scrollTo({ top: 0, behavior: "instant" })');
    }
    for (const width of [768, 390, 320]) {
      await call('Emulation.setDeviceMetricsOverride', {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: width < 500,
      });
      await wait('document.querySelector(".student-library__rail").hidden');
      await evaluate('document.querySelector(".student-sidebar__open").click()');
      assert.ok(
        await evaluate(`(() => {
        const brand = document.querySelector('.student-library__rail .brand').getBoundingClientRect();
        const close = document.querySelector('.student-sidebar__close').getBoundingClientRect();
        return Math.abs(brand.top + brand.height / 2 - close.top - close.height / 2) < 2;
      })()`),
        'Le logo et le contrôle discret restent sur la même ligne',
      );
      assert.ok(
        await evaluate(
          'document.querySelector(".student-library__content").inert && document.querySelector(".site-footer").inert',
        ),
      );
      assert.equal(
        await evaluate(
          'document.querySelector(".student-library__rail").getAttribute("aria-modal")',
        ),
        'true',
      );
      await evaluate('document.querySelector(".student-library__rail .brand").focus()');
      await key('Tab', 9, 8);
      assert.ok(
        await evaluate(
          'document.querySelector(".student-library__rail").contains(document.activeElement)',
        ),
      );
      await key('Tab', 9);
      assert.equal(await evaluate('document.activeElement.className'), 'brand');
      if (width === 390) await screenshot(domain + '-navigation-mobile');
      await key('Escape', 27);
      if (id === 'python-affichage' && width === 390) {
        await showFooter();
        await screenshot('python-footer-mobile');
      }
      assert.equal(await evaluate('document.activeElement.className'), 'student-sidebar__open');
      assert.ok(
        await evaluate(
          'document.querySelector(".student-library__rail").hidden && !document.querySelector(".student-library__content").inert',
        ),
      );
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    }
    await evaluate(
      'document.querySelector(".student-sidebar__open").click(); document.querySelector(".student-library__back").click()',
    );
    await wait('location.hash === "#domaine/' + domain + '"');
    await wait('Boolean(document.querySelector(".student-library__menu"))');
    assert.ok(
      await evaluate(
        '!document.body.classList.contains("student-sidebar-modal") && !document.querySelector(".site-footer").inert',
      ),
    );
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 960,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await wait('!document.querySelector(".student-library__rail").hidden');
    await evaluate('window.scrollTo({ top: 0, behavior: "instant" })');
    await screenshot(domain + '-accueil');
    await evaluate('document.querySelector(".student-library__rail .brand").click()');
    await wait('Boolean(document.querySelector(".home-domains"))');
  }
  for (const width of [1280, 320]) {
    await call('Emulation.setDeviceMetricsOverride', {
      width,
      height: width === 1280 ? 1100 : 1000,
      deviceScaleFactor: 1,
      mobile: width < 500,
    });
    if (width === 1280) await navigate('index.html', '#domaine/python', 'Python');
    else await navigate('index.html', '#', data.site.name);
    await showFooter();
    if (width === 1280) {
      assert.equal(await evaluate('scrollY'), 0, 'Le footer tient à l’écran sur la page courte');
      assert.ok(await footerJoinsSidebar(), 'Le menu rejoint le footer au bas du catalogue');
    } else {
      assert.ok(
        await evaluate(`(() => {
          const footer = document.querySelector('.site-footer').getBoundingClientRect();
          return footer.left === 0 && footer.right === document.documentElement.clientWidth;
        })()`),
        'Le footer occupe toute la largeur sur mobile',
      );
    }
    assert.equal(await evaluate('document.querySelectorAll("footer").length'), 1);
    assert.equal(
      await evaluate('document.querySelector(".site-footer__contact").getAttribute("href")'),
      '#contact',
    );
    assert.equal(
      await evaluate('document.querySelector(".site-footer__email").textContent.trim()'),
      'admin.codecraft@gmail.com',
    );
    assert.equal(await evaluate('document.querySelector(".course-footer__action")'), null);
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    await screenshot('site-footer-' + width);
    if (width === 1280) {
      await navigate('index.html', '#', data.site.name);
      await showFooter();
      await screenshot('accueil-footer');
      await open('scratch-boucles', '?parcours=scratch-debutants');
      await showFooter();
      assert.ok(await footerJoinsSidebar());
      assert.equal(
        await evaluate('document.querySelectorAll(".module-navigation__next").length'),
        1,
      );
      await screenshot('scratch-footer');
    }
    await evaluate('document.querySelector(".site-footer__contact").focus()');
    await key('Enter', 13);
    await wait('Boolean(document.querySelector(".contact-form"))');
    assert.equal(
      await evaluate('document.querySelector("#contact-subject").value'),
      width === 1280 ? data.modules['scratch-boucles'].title : '',
    );
    assert.equal(
      await evaluate('document.querySelector(".contact-email").getAttribute("href")'),
      'mailto:admin.codecraft@gmail.com',
    );
    assert.equal(
      await evaluate('document.querySelector(".student-library__menu [aria-current]").textContent'),
      'Contact',
    );
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    await evaluate('window.scrollTo({top:0, behavior:"instant"})');
    await screenshot('contact-' + width);
    await evaluate('document.querySelector("#contact-subject").focus()');
    await key('Tab', 9);
    assert.equal(await evaluate('document.activeElement.id'), 'contact-message');
    await key('Tab', 9);
    assert(await evaluate('document.activeElement.matches(".contact-form button")'));
  }
  await call('Emulation.clearDeviceMetricsOverride');
  if (scope.includes('python-affichage')) {
    const chapterSelector = '.student-library__chapter > a';
    for (const width of [1920, 1280, 390, 320]) {
      await call('Emulation.setDeviceMetricsOverride', {
        width,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: width < 500,
      });
      await navigate('index.html', '#', data.site.name);
      await navigate('index.html', '#domaine/python', 'Python');
      assert.equal(await evaluate(`document.querySelectorAll('${chapterSelector}').length`), 4);
      assert.equal(
        await evaluate(
          'document.querySelectorAll(".student-library__courses details, .student-library__courses summary, .student-library__heading, .student-library__arrow").length',
        ),
        0,
      );
      for (let i = 0; i < 4; i++) {
        const height = await evaluate(
          `document.querySelectorAll('${chapterSelector}')[${i}].getBoundingClientRect().height`,
        );
        if (width >= 1280) assert.ok(height < 190, 'Carte horizontale compacte');
      }
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
      if (width === 1280 || width === 390) await screenshot('python-cartes-directes-' + width);
      await evaluate(`document.querySelector('${chapterSelector}').focus()`);
      await key('Enter', 13);
      await wait('location.hash === "#module/python-thonny?parcours=python-debutants"');
    }
    // Chaque carte ouvre directement la première leçon de sa partie.
    for (const [index, chapter] of data.pathways['python-debutants'].chapters.entries()) {
      const id = chapter.moduleIds[0];
      await navigate('index.html', '#domaine/python', 'Python');
      await evaluate(`document.querySelectorAll('${chapterSelector}')[${index}].click()`);
      await wait(
        'document.querySelector(".lesson-title")?.textContent === ' +
          JSON.stringify(data.modules[id].title),
      );
    }
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await navigate('index.html', '#domaine/jeux-video', data.domains['jeux-video'].title);
    assert.equal(
      await evaluate(
        'document.querySelectorAll(".student-library__heading, .student-library__arrow").length',
      ),
      0,
    );
    await screenshot('reference-cartes-jeu-video-1280');
    await call('Emulation.clearDeviceMetricsOverride');
  }
  if (scope.includes('python-affichage'))
    await checkContextualSidebar('python-affichage', 'python-debutants', 'python');
  if (scope.includes('html-titres-paragraphes')) {
    await checkContextualSidebar('html-titres-paragraphes', 'web-html', 'web');
    await open('html-titres-paragraphes', '?parcours=web-html');
    assert.equal(
      await evaluate('document.querySelectorAll(".course-sidebar__contents > details").length'),
      5,
    );
    assert.deepEqual(
      await evaluate(
        'Array.from(document.querySelectorAll(".course-sidebar__contents > details:last-child > details"), chapter => chapter.querySelectorAll("a").length)',
      ),
      [4, 2, 2, 5, 6, 7, 7, 9, 8, 5],
    );
    assert.deepEqual(
      await evaluate('Array.from(document.querySelectorAll(".course-sidebar a"), a => a.hash)'),
      data.domains.web.pathwayIds.flatMap((part) =>
        data.pathways[part].moduleIds.map((id) => '#module/' + id + '?parcours=' + part),
      ),
    );
  }
  if (scope.includes('html-titres-paragraphes')) {
    await navigate('index.html', '#domaine/web', data.domains.web.title);
    const pathwayIds = data.domains.web.pathwayIds;
    const routes = createRouteUrls(data);
    assert.deepEqual(
      await evaluate(`Array.from(document.querySelectorAll('.student-library__card'), card => ({
        href: card.getAttribute('href'),
        title: card.querySelector('.route-card-title').textContent,
        count: card.querySelector('.student-library__count').textContent,
      }))`),
      pathwayIds.map((id) => {
        const pathway = data.pathways[id];
        const count = pathway.moduleIds.length;
        return {
          href: routes.pathwayStartUrl(id),
          title: pathway.title,
          count: count + (count === 1 ? ' module' : ' modules'),
        };
      }),
    );
    assert.deepEqual(
      await evaluate(
        `Array.from(document.querySelectorAll('.student-library__menu a'), link => link.getAttribute('href'))`,
      ),
      ['#', ...Object.keys(data.domains).map(routes.domainEntryUrl), '#contact'],
    );
    assert.equal(
      await evaluate(
        'document.querySelector(".student-library__menu [aria-current=page]").textContent',
      ),
      data.domains.web.title,
    );
    for (const width of [1440, 768, 390, 320]) {
      await call('Emulation.setDeviceMetricsOverride', {
        width,
        height: 960,
        deviceScaleFactor: 1,
        mobile: width < 500,
      });
      await wait('innerWidth === ' + width);
      await evaluate(`new Promise(resolve => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })`);
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
      assert.ok(
        await evaluate(`(() => {
          const rail = document.querySelector('.student-library__rail').getBoundingClientRect();
          const content = document.querySelector('.student-library__content').getBoundingClientRect();
          return ${width > 960 ? 'rail.right <= content.left' : 'document.querySelector(".student-library__rail").hidden'};
        })()`),
      );
      if (width === 1440 || width === 390) await screenshot('student-library-' + width);
    }
    await evaluate('document.querySelector(".student-library__card--js").focus()');
    await call('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Enter',
      windowsVirtualKeyCode: 13,
    });
    await call('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: 'Enter',
      windowsVirtualKeyCode: 13,
    });
    await wait('location.hash === "#module/js-premier-script?parcours=web-javascript"');
    await wait('Boolean(document.querySelector(".student-library__rail .course-sidebar"))');
    await call('Emulation.clearDeviceMetricsOverride');
  }
  if (scope.includes('scratch-recette-marche')) {
    await require('./recipe-book-scenario.cjs')({ navigate, evaluate, wait, call, screenshot });
  }
  if (scope.includes('python-affichage')) {
    const chapters = '.course-sidebar details.course-sidebar__group';
    const openChapters = `Array.from(document.querySelectorAll('${chapters}'), chapter => chapter.open)`;
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 960,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await open('python-affichage', '?parcours=python-debutants');
    assert.ok(
      await evaluate(`(() => {
        const rail = document.querySelector('.student-library__rail');
        const back = rail.querySelector('.student-library__back');
        const lesson = document.querySelector('.lesson-page');
        return rail.getBoundingClientRect().left === 0
          && rail.getBoundingClientRect().width === 400
          && rail.contains(document.querySelector('.course-sidebar'))
          && rail.getBoundingClientRect().right <= lesson.getBoundingClientRect().left
          && !rail.querySelector('.student-library__menu')
          && back?.getAttribute('href') === '#domaine/python';
      })()`),
    );
    assert.equal(
      await evaluate('document.querySelector(".course-sidebar__heading").textContent'),
      'Table des matières',
    );
    assert.deepEqual(await evaluate(openChapters), [true, false, false, false]);
    await evaluate('window.scrollTo({ top: 0, behavior: "instant" })');
    await screenshot('python-sommaire-1920');
    await evaluate(`document.querySelectorAll('${chapters} summary')[1].focus()`);
    for (const type of ['keyDown', 'keyUp']) {
      await call('Input.dispatchKeyEvent', {
        type,
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 13,
        text: type === 'keyDown' ? '\r' : undefined,
      });
    }
    assert.deepEqual(await evaluate(openChapters), [true, true, false, false]);
    await evaluate(`document.querySelectorAll('${chapters}')[1].querySelector('a').click()`);
    await wait('location.hash === "#module/python-calculs?parcours=python-debutants"');
    await wait(
      'document.querySelector(".course-sidebar__link[aria-current=page]").hash === location.hash',
    );
    assert.deepEqual(await evaluate(openChapters), [false, true, false, false]);
    await call('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 960,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await wait('document.querySelector(".student-library__rail").hidden');
    await evaluate('document.querySelector(".student-sidebar__open").click()');
    assert.equal(await evaluate('document.querySelector(".student-library__rail").hidden'), false);
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    await evaluate('window.scrollTo({ top: 0, behavior: "instant" })');
    await screenshot('python-sommaire-390');
    await open('python-variables', '?parcours=python-debutants');
    const hint = '[data-task-id="remplacer-valeur"] details';
    await evaluate(`document.querySelector('${hint} summary').focus()`);
    await key('Enter', 13);
    await wait(`document.querySelector('${hint}').open`);
    assert.equal(await evaluate(`document.querySelectorAll('${hint} > p').length`), 1);
    await evaluate(
      `document.querySelector('${hint}').scrollIntoView({block:'center',behavior:'instant'})`,
    );
    await screenshot('python-indice-390');
    await key('Enter', 13);
    await wait(`!document.querySelector('${hint}').open`);
    await open(
      'python-variables',
      '?parcours=python-debutants&activite=bonus&tache=reutiliser-valeur',
    );
    await wait('document.activeElement.dataset.taskId === "reutiliser-valeur"');
    assert.ok(await evaluate('document.activeElement.closest("details").open'));
    // Les liens d'origine continuent à ouvrir les variantes désormais repliées.
    await open(
      'python-retour',
      '?parcours=python-debutants&activite=autonomie&tache=modifier-bonus',
    );
    await wait('document.activeElement.dataset.taskId === "modifier-bonus"');
    assert.ok(await evaluate('document.activeElement.closest("details").open'));
    await open('python-quiz', '?parcours=python-debutants');
    await evaluate('document.querySelector("[data-activity-id=preparer] a").focus()');
    await key('Enter', 13);
    await wait('document.activeElement.dataset.activityId === "deux-issues"');
    assert.ok(
      await evaluate("location.hash.startsWith('#module/python-retour?parcours=python-debutants')"),
    );
    await open('python-affichage', '?parcours=python-debutants');
    for (const width of [1280, 320]) {
      await call('Emulation.setDeviceMetricsOverride', {
        width,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: width < 500,
      });
      const panel = '[data-activity-id=exemple] .code-diagram__console';
      assert.equal(await evaluate(`document.querySelector('${panel}').tagName`), 'DIV');
      assert.equal(await evaluate(`document.querySelector('${panel} summary')`), null);
      assert.equal(
        await evaluate(`document.querySelector('${panel} .code-diagram__header').textContent`),
        'Console',
      );
      await evaluate(
        'document.querySelector("[data-activity-id=exemple] .code-diagram").scrollIntoView({block:"start",behavior:"instant"})',
      );
      assert.equal(
        await evaluate(`document.querySelector('${panel} pre').textContent`),
        data.modules['python-affichage'].blocks.find((block) => block.id === 'exemple')
          .consoleOutput,
      );
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
      await screenshot('python-editeur-console-' + width);
    }
    await call('Emulation.clearDeviceMetricsOverride');
  }
  if (scope.includes('minecraft-trajets')) {
    await open('minecraft-trajets', '?parcours=minecraft-algorithmes');
    await evaluate('document.querySelector("[data-activity-id=entree-scratch] a").click()');
    // Verify the navigation result, not a font- and viewport-dependent pixel offset.
    await wait(
      `(() => {
        const target = document.querySelector('[data-activity-id=niveau-trois]');
        const title = target?.querySelector('h2, h3');
        if (!title || document.activeElement !== target) return false;
        const bounds = title.getBoundingClientRect();
        return location.hash.includes('activite=niveau-trois') && bounds.top >= 0 && bounds.top < innerHeight / 3 && bounds.bottom <= innerHeight;
      })()`,
    );
    await screenshot('minecraft-entree-codeorg');
  }
  // The sidebar stays pinned through the course; the public footer follows outside its grid.
  const [sidebarPathwayId, sidebarPathway] =
    scope.pathways.find(([id]) => id === 'web-debutants') || scope.pathways[0] || [];
  if (sidebarPathway) {
    await open(sidebarPathway.moduleIds[0], '?parcours=' + sidebarPathwayId);
    const sidebarBoundary = '.student-library__content';
    for (const height of [900, 600]) {
      await call('Emulation.setDeviceMetricsOverride', {
        width: 1280,
        height,
        deviceScaleFactor: 1,
        mobile: false,
      });
      const positions = [];
      for (const position of ['middle', 'bottom']) {
        await evaluate(
          `(()=>{const end=document.querySelector('${sidebarBoundary}').getBoundingClientRect().bottom+scrollY;window.scrollTo({top:${position === 'middle' ? 'end/2' : 'end-innerHeight'},behavior:'instant'});return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))})()`,
        );
        positions.push(
          await evaluate(
            'document.querySelector(".student-library__rail").getBoundingClientRect().top',
          ),
        );
      }
      assert.ok(Math.abs(positions[0]) < 1, 'Sidebar pinned mid-page');
      assert.ok(Math.abs(positions[1] - positions[0]) < 1, 'Sidebar stays pinned at course end');
      await screenshot('sidebar-page-end-' + height);
    }
    await call('Emulation.clearDeviceMetricsOverride');
  }
  if (scope.includes('html-titres-paragraphes')) {
    await open('html-titres-paragraphes', '?parcours=web-debutants');
    for (const width of [1280, 390, 320]) {
      await call('Emulation.setDeviceMetricsOverride', {
        width,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: width < 500,
      });
      assert.equal(
        await evaluate('document.querySelector("details.support-card--done").open'),
        false,
      );
      assert.ok(
        await evaluate(
          `Math.abs(document.querySelector('.support-grid').getBoundingClientRect().width - document.querySelector('[data-activity-id=autonome]').getBoundingClientRect().width) < 1`,
        ),
      );
      await evaluate('document.querySelector("details.support-card--done summary").click()');
      assert.ok(
        await evaluate(
          'document.querySelector("details.support-card--done").open && document.querySelector("details.support-card--done p").getBoundingClientRect().height > 0',
        ),
      );
      await evaluate(
        'document.querySelector("details.support-card--done summary").click();document.querySelector("[data-activity-id=bilan]").scrollIntoView({block:"start",behavior:"instant"})',
      );
      await evaluate(
        'new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))',
      );
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
      await screenshot('course-ending-' + width);
    }
    await call('Emulation.clearDeviceMetricsOverride');
  }
  for (const [id, pathway] of scope.pathways) {
    if (pathway.books) continue;
    const order = pathway.moduleIds;
    const webParts = data.domains.web.pathwayIds;
    const partIndex = webParts.indexOf(id);
    const previousPart = partIndex > 0 ? webParts[partIndex - 1] : null;
    const nextPart = partIndex >= 0 ? webParts[partIndex + 1] : null;
    await navigate('index.html', '#parcours/' + id, data.modules[order[0]].title);
    for (let i = 0; i < order.length; i++) {
      await wait(
        'document.querySelector("main h1")?.textContent === ' +
          JSON.stringify(data.modules[order[i]].title),
      );
      const expected = (pathway.navigationMode === 'library' ? [] : [order[i - 1], order[i + 1]])
        .filter(Boolean)
        .map((module) => '#module/' + module + '?parcours=' + id);
      if (i === 0 && previousPart)
        expected.unshift(
          '#module/' + data.pathways[previousPart].moduleIds.at(-1) + '?parcours=' + previousPart,
        );
      if (i === order.length - 1 && nextPart)
        expected.push('#module/' + data.pathways[nextPart].moduleIds[0] + '?parcours=' + nextPart);
      const neighbours = await evaluate(
        'Array.from(document.querySelectorAll(".module-navigation a, .course-footer__action"), a => a.getAttribute("href")).filter(href => href.startsWith("#module/"))',
      );
      assert.deepEqual(neighbours, expected, 'Neighbours: ' + id + '/' + order[i]);
      assert.equal(
        await evaluate(`Array.from(document.querySelectorAll('.code-editor, .web-comparison__source, .flex-display-demo__source, .flex-property-demo__source')).every(editor => {
          const header = editor.querySelector('.code-diagram__header');
          const zone = header?.querySelector('.code-diagram__zone')?.textContent;
          const file = header?.querySelector('.code-diagram__file');
          return zone === 'Arborescence' ? !file : zone === 'Éditeur' && Boolean(file?.textContent);
        })`),
        true,
        'Shared editor headers: ' + order[i],
      );
      if (i + 1 < order.length && pathway.navigationMode === 'library')
        await open(order[i + 1], '?parcours=' + id);
      else if (i + 1 < order.length)
        await evaluate('document.querySelector(".module-navigation__next").click()');
    }
  }
  if (scope.includes('html-images')) {
    await open('html-images');
    assert.equal(
      await evaluate(`(() => {
        const tree = document.querySelector('.image-resource .code-editor');
        tree.scrollIntoView({block:'center',behavior:'instant'});
        return tree.querySelector('.code-diagram__zone').textContent === 'Arborescence' && !tree.querySelector('.code-diagram__file');
      })()`),
      true,
    );
    await screenshot('html-images-arborescence');
    await open('html-images', '?activite=depannage&tache=source-incorrecte');
    await wait('document.activeElement.dataset.taskId === "source-incorrecte"');
    await call('Page.reload');
    await wait('document.activeElement.dataset.taskId === "source-incorrecte"');
    await evaluate('document.querySelector("main input[type=checkbox]").click()');
    assert(await evaluate('document.querySelector("main input[type=checkbox]").checked'));
    await call('Page.reload');
    await wait('document.querySelector("main h1")?.textContent === "Images HTML"');
    assert.equal(
      await evaluate('document.querySelector("main input[type=checkbox]").checked'),
      false,
    );
    assert.equal(await evaluate('localStorage.length + sessionStorage.length'), 0);
  }
  if (scope.includes('css-flexbox')) {
    await open('css-flexbox', '?parcours=web-avances');
    await evaluate(
      '(()=>{const select=document.querySelector(".flex-display-demo select");select.value="flex";select.dispatchEvent(new Event("change"));})()',
    );
    assert.equal(
      await evaluate(
        'getComputedStyle(document.querySelector(".flex-display-demo .cartes")).display',
      ),
      'flex',
    );
    assert(
      (await evaluate('document.querySelector(".flex-display-demo code").textContent')).includes(
        'display: flex',
      ),
    );
    await call('Page.reload');
    await wait('document.querySelector(".flex-display-demo select")?.value === "block"');
  }
  if (scope.includes('gdevelop-projet')) {
    const pathway = '?parcours=gdevelop-debutants';
    await open('gdevelop-projet', pathway);
    assert.equal(
      await evaluate(
        'document.querySelector("[data-activity-id=gdevelop-pratique] .lesson-tool-link").href',
      ),
      'https://gdevelop.io/download',
    );
    const kit = await evaluate(`(async () => {
      const links = document.querySelectorAll('[data-activity-id=kit] a[download]');
      return Promise.all(Array.from(links, async link => {
        const response = await fetch(link.href);
        return [link.download, response.status, (await response.arrayBuffer()).byteLength > 0];
      }));
    })()`);
    assert.deepEqual(kit, [
      ['kit-codecraft-gdevelop.zip', 200, true],
      ['NOTICE.txt', 200, true],
    ]);
    await evaluate('document.querySelector(".course-footer__action").click()');
    await wait('document.querySelector("[data-task-id=gd04-reglage]") !== null');
    assert.equal(await evaluate('location.hash'), '#module/gdevelop-deplacement' + pathway);
    assert.equal(await evaluate('document.querySelectorAll(".lesson-tool-link").length'), 0);
    const hint = '[data-task-id=gd04-reglage] details';
    await evaluate(`document.querySelector('${hint} summary').focus()`);
    await key('Enter', 13);
    await wait(`document.querySelector('${hint}').open`);
    assert.equal(await evaluate(`document.querySelectorAll('${hint} > p').length`), 1);
    await key('Enter', 13);
    await wait(`!document.querySelector('${hint}').open`);
    for (const [id, task] of [
      ['gdevelop-projet', 'gd01-copie'],
      ['gdevelop-deplacement', 'gd04-diagonales'],
    ]) {
      await open(id, pathway + '&activite=bonus&tache=' + task);
      await wait(`document.activeElement.dataset.taskId === "${task}"`);
      assert.ok(await evaluate('document.activeElement.closest("details").open'));
    }
  }
  const scratchCourses = new Set(
    ['scratch-debutants', 'scratch-avances'].flatMap((key) => data.pathways[key].moduleIds),
  );
  const sampleIds = scope.modules;
  for (const width of [1280, 390, 320]) {
    await call('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: width < 500,
    });
    for (const id of sampleIds) {
      await open(id);
      const gdevelopPilot = ['gdevelop-projet', 'gdevelop-deplacement'].includes(id);
      if (data.modules[id].domainId === 'python' || scratchCourses.has(id) || gdevelopPilot) {
        assert.deepEqual(
          await evaluate(
            "Array.from(document.querySelectorAll('.lesson-page > .content-card > h2'), h => h.textContent)",
          ),
          data.modules[id].blocks.map((b) => b.title),
          id,
        );
        assert.equal(
          await evaluate('document.querySelectorAll("[data-activity-id=bilan]").length'),
          1,
        );
        if (gdevelopPilot) {
          assert.equal(
            await evaluate('document.querySelector("[data-activity-id=option]").open'),
            false,
          );
          if (id === 'gdevelop-deplacement') {
            await evaluate(
              'document.querySelector("[data-activity-id=vitesse]").scrollIntoView({block:"center",behavior:"instant"})',
            );
            await screenshot(id + '-vitesse-' + width);
          }
        }
        if (scratchCourses.has(id)) {
          assert.deepEqual(
            Array.from(data.modules[id].blocks, (b) => b.id),
            ['scratch-lecture', 'scratch-pratique', 'scratch-autonomie'],
            id,
          );
          assert(
            await evaluate(
              '!!document.querySelector("[data-activity-id=scratch-pratique] .lesson-tool-link")',
            ),
            id,
          );
          if (width === 1280 && ['scratch-pilotage', 'scratch-vies-contacts'].includes(id))
            await screenshot(id + '-pilote');
        }
        if (width === 1280 && ['python-variables', 'python-quiz'].includes(id))
          await screenshot(id + '-pilote');
      }
      assert(
        await evaluate('document.documentElement.scrollWidth <= innerWidth'),
        id + ' overflows at ' + width,
      );
      assert.equal(await evaluate('document.querySelectorAll("main h1").length'), 1);
    }
    for (const [id, name] of [
      ['scratch-boucles', 'scratch'],
      ['python-affichage', 'python'],
      ['css-flexbox', 'flexbox'],
      ['robotique-lumiere', 'robotics'],
      ['gdevelop-projet', 'gdevelop'],
      ['minecraft-trajets', 'minecraft-trajets'],
      ['minecraft-repetitions', 'minecraft-repetitions'],
      ['minecraft-passage', 'minecraft-passage'],
      ['minecraft-procedures', 'minecraft-procedures'],
      ['minecraft-motifs', 'minecraft-motifs'],
      ['minecraft-decisions', 'minecraft-decisions'],
      ['minecraft-strategies', 'minecraft-strategies'],
      ['minecraft-automatisation', 'minecraft-automatisation'],
    ]) {
      if (scope.includes(id)) {
        await open(id);
        await screenshot(name + '-' + width);
        if (width !== 390 && ['scratch-boucles', 'gdevelop-projet'].includes(id)) {
          await evaluate(
            `document.querySelector(${JSON.stringify(id === 'scratch-boucles' ? '.scratch-script, .scratch-scripts' : '.game-window')}).scrollIntoView({block:'center',behavior:'instant'})`,
          );
          await screenshot(name + '-window-' + width);
        }
        if (['html-images', 'css-flexbox', 'gdevelop-projet'].includes(id)) {
          const target = await evaluate(`(() => {
            const node = document.querySelector('.code-editor, .flex-display-demo__source, .inline-code');
            if (!node) return false;
            node.scrollIntoView({block:'center',behavior:'instant'});
            return true;
          })()`);
          if (target) await screenshot(name + '-code-' + width);
        }
        if (id.startsWith('minecraft-')) {
          const activity = {
            'minecraft-trajets': 'agent-joueur',
            'minecraft-repetitions': 'niveau-quatre',
            'minecraft-passage': 'reparer',
            'minecraft-procedures': 'choisir-dix',
            'minecraft-motifs': 'guide',
            'minecraft-decisions': 'transfert',
            'minecraft-strategies': 'transfert',
            'minecraft-automatisation': 'essai',
          }[id];
          await evaluate(
            `document.querySelector('[data-activity-id="${activity}"]').scrollIntoView({block:'start',behavior:'instant'})`,
          );
          await screenshot(name + '-activity-' + width);
        }
      }
    }
  }
  await navigate('index.html', '#module/missing', 'Ce contenu est introuvable.');
  console.log(
    'Student checks passed: ' +
      sampleIds.length +
      ' modules, ' +
      scope.pathways.length +
      ' pathways, applicable interactions and responsive layouts (1280/390/320).',
  );
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
