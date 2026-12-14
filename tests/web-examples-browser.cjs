const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { loadCatalog } = require('../scripts/catalog/load-catalog.cjs');
const { withBrowser } = require('./helpers/browser.cjs');
withBrowser(async ({ call, evaluate, wait, navigate, origin, screenshot, profile }) => {
  const data = loadCatalog();
  for (const module of Object.values(data.modules))
    for (const resource of module.resources || []) resource.imageURL = origin + resource.path;
  await navigate('index.html', '', 'CodeCraft');
  const block = (id, activity) => {
    const find = (blocks) => {
      for (const entry of blocks) {
        if (entry.id === activity) return entry;
        const match = entry.blocks && find(entry.blocks);
        if (match) return match;
      }
    };
    return find(data.modules[id].blocks);
  };
  const mountExample = async (html, cssText) => {
    await evaluate('document.getElementById("pedagogy-test")?.remove()');
    await evaluate(
      `new Promise(resolve => { const f=document.createElement('iframe'); f.id='pedagogy-test'; f.onload=resolve; f.srcdoc=${JSON.stringify('<style>' + cssText + '</style>' + html)}; document.body.append(f); })`,
    );
  };
  const exampleEval = (js) =>
    evaluate(
      `(() => { const doc=document.getElementById('pedagogy-test').contentDocument; const style=el=>doc.defaultView.getComputedStyle(el); ${js} })()`,
    );
  // Dimensions : utiliser les extraits et les sources réels, sans code d'image fictif.
  const circle = data.modules['html-images'].resources.find((r) => r.id === 'cercle-orange');
  const square = data.modules['html-images'].resources.find((r) => r.id === 'carre-bleu');
  const sizingHTML = block('css-dimensions-images', 'html')
    .code.replace('src=""', 'src="' + circle.imageURL + '"')
    .replace('alt=""', 'alt="Un cercle orange"');
  const sizingCSS = block('css-dimensions-images', 'css').code;
  const near = (value, expected) =>
    assert(Math.abs(value - expected) < 0.1, value + ' attendu ' + expected);
  const resizeExample = async (width) => {
    await evaluate(
      'document.getElementById("pedagogy-test").style.width=' + JSON.stringify(width + 'px'),
    );
    await exampleEval(
      'return new Promise(resolve=>doc.defaultView.requestAnimationFrame(()=>resolve()));',
    );
  };
  const sizes = () =>
    exampleEval(
      'const c=doc.querySelector(".carte"),i=doc.querySelector("img"),cr=c.getBoundingClientRect(),ir=i.getBoundingClientRect();return {card:cr.width,image:ir.width,height:ir.height,ratio:i.naturalWidth/i.naturalHeight,parent:doc.body.clientWidth,overflows:doc.documentElement.scrollWidth>doc.documentElement.clientWidth};',
    );
  await mountExample(sizingHTML, sizingCSS);
  await resizeExample(500);
  let measured = await sizes();
  near(measured.card, 320);
  near(measured.image, 284);
  near(measured.height, 213);
  assert.equal(measured.overflows, false);
  await exampleEval('doc.styleSheets[0].cssRules[0].style.width="240px";');
  measured = await sizes();
  near(measured.card, 240);
  near(measured.image, 204);
  near(measured.height, 153);
  await exampleEval('doc.styleSheets[0].cssRules[0].style.width="320px";');
  for (const width of [260, 390, 500]) {
    await resizeExample(width);
    measured = await sizes();
    near(measured.card, Math.min(320, measured.parent));
    near(measured.image, measured.card - 36);
    near(measured.image / measured.height, measured.ratio);
    assert.equal(measured.overflows, false, 'Exemple contenu dans ' + width + 'px');
  }
  await exampleEval(
    'const i=doc.querySelector("img");i.src=' +
      JSON.stringify(square.imageURL) +
      ';i.alt="Un carré bleu";return i.decode();',
  );
  await exampleEval(
    'const s=doc.styleSheets[0].cssRules[0].style;s.width="280px";s.padding="24px";',
  );
  measured = await sizes();
  near(measured.card, 280);
  near(measured.image, 228);
  near(measured.height, 171);
  // Panne déformation, puis réparation par la seule hauteur.
  await mountExample(sizingHTML, sizingCSS + '\n' + block('css-dimensions-images', 'panne').code);
  await resizeExample(500);
  measured = await sizes();
  near(measured.height, 80);
  assert(Math.abs(measured.image / measured.height - measured.ratio) > 0.5);
  await exampleEval('doc.styleSheets[0].cssRules[2].style.height="auto";');
  measured = await sizes();
  near(measured.image / measured.height, measured.ratio);
  // La carte peut dépasser même avec une image proportionnée.
  await exampleEval('doc.styleSheets[0].cssRules[0].style.removeProperty("max-width");');
  await resizeExample(260);
  assert.equal((await sizes()).overflows, true);
  await exampleEval('doc.styleSheets[0].cssRules[0].style.maxWidth="100%";');
  assert.equal((await sizes()).overflows, false);
  // Bonus naturel : pas d'agrandissement, puis réduction quand le contenu manque.
  const naturalCSS = block('css-dimensions-images', 'bonus-detail').blocks[0].code;
  await mountExample(sizingHTML, sizingCSS + '\n' + naturalCSS);
  await resizeExample(500);
  measured = await sizes();
  near(measured.image, 160);
  near(measured.height, 120);
  await exampleEval('doc.styleSheets[0].cssRules[0].style.width="160px";');
  measured = await sizes();
  near(measured.image, 124);
  near(measured.height, 93);
  // Réalisation possible décrite dans le guide : ajout du second texte et style partagé.
  const projectHTML = sizingHTML
    .replace('<h2>Un dessin à observer</h2>', '<h1 class="titre">Un signal orange</h1>')
    .replace('<p>', '<p class="lecture">')
    .replace(
      '</p>',
      '</p><p class="lecture">Ce signe imaginaire invite à observer les détails.</p>',
    );
  const projectCSS =
    sizingCSS +
    '\n.lecture { font-family: sans-serif; font-size: 18px; line-height: 1.5; }\n.titre { font-size: 28px; }\n.carte { color: black; }';
  await mountExample(projectHTML, projectCSS);
  for (const width of [500, 260]) {
    await resizeExample(width);
    measured = await sizes();
    assert.equal(measured.overflows, false);
    near(measured.image / measured.height, measured.ratio);
  }
  const previousHeight = await exampleEval(
    'return doc.querySelector(".carte").getBoundingClientRect().height;',
  );
  assert(
    (await exampleEval(
      'const p=doc.querySelector("p");p.textContent+=" Je complète mon observation avec plusieurs mots ordinaires pour raconter ce que je vois.";return doc.querySelector(".carte").getBoundingClientRect().height;',
    )) > previousHeight,
  );
  assert.equal(await exampleEval('return doc.querySelectorAll(".lecture").length;'), 2);
  await exampleEval(
    'doc.styleSheets[0].cssRules[2].style.lineHeight="1.7";doc.styleSheets[0].cssRules[0].style.width="280px";',
  );
  assert.deepEqual(
    await exampleEval(
      'return Array.from(doc.querySelectorAll(".lecture"),p=>[style(p).fontSize,style(p).lineHeight]);',
    ),
    [
      ['18px', '30.6px'],
      ['18px', '30.6px'],
    ],
  );
  await resizeExample(500);
  near((await sizes()).card, 280);
  // Zones : vérifier l'arbre réel, pas seulement une page qui s'affiche.
  await mountExample(block('html-zones', 'exemple').code, '');
  assert.deepEqual(await exampleEval('return Array.from(doc.body.children,e=>e.tagName);'), [
    'HEADER',
    'MAIN',
    'FOOTER',
  ]);
  assert.equal(
    await exampleEval('return doc.querySelector("h1").parentElement.tagName;'),
    'HEADER',
  );
  assert.equal(await exampleEval('return doc.querySelector("h2").parentElement.tagName;'), 'MAIN');
  const sectionVariant = block('html-zones', 'sections').code;
  await mountExample(
    block('html-zones', 'exemple').code.replace(/<main>[\s\S]*?<\/main>/, sectionVariant),
    '',
  );
  assert.equal(await exampleEval('return doc.querySelectorAll("main").length;'), 1);
  assert.equal(await exampleEval('return doc.querySelectorAll("main > section > h2").length;'), 2);
  assert.deepEqual(
    await exampleEval(
      'const m=doc.querySelector("main");m.append(m.firstElementChild.cloneNode(true));return Array.from(m.children,s=>[s.tagName,s.parentElement.tagName,s.querySelector("h2").parentElement.tagName]);',
    ),
    Array(3).fill(['SECTION', 'MAIN', 'SECTION']),
  );
  await mountExample(block('html-zones', 'panne').code, '');
  assert.equal(
    await exampleEval('return doc.querySelector("main").parentElement.tagName;'),
    'HEADER',
  );
  assert.equal(
    await exampleEval(
      'const h=doc.querySelector("header"),m=doc.querySelector("main");h.after(m);return m.parentElement.tagName;',
    ),
    'BODY',
  );
  const navCode = block('html-zones', 'bonus-navigation').blocks[0].code;
  await mountExample(navCode, '');
  assert.deepEqual(
    await exampleEval(
      'return Array.from(doc.querySelectorAll("nav a"),a=>a.getAttribute("href"));',
    ),
    ['https://developer.mozilla.org/fr/', 'https://www.w3.org/'],
  );
  // Typographie : mêmes textes, vrais styles calculés et consigne sans nom de propriété.
  await mountExample(
    block('css-textes-lisibles', 'html').code,
    block('css-textes-lisibles', 'css').code,
  );
  await evaluate('document.getElementById("pedagogy-test").style.width="360px"');
  assert.deepEqual(
    await exampleEval(
      'return Array.from(doc.querySelectorAll("p"),p=>[style(p).fontSize,style(p).lineHeight,style(p).textAlign]);',
    ),
    Array(2).fill(['18px', '27px', 'left']),
  );
  assert(
    await exampleEval(
      'const p=doc.querySelector("p");return p.getBoundingClientRect().height>=3*parseFloat(style(p).lineHeight);',
    ),
    'Au moins trois lignes réellement visibles',
  );
  const setReading = (value) =>
    exampleEval(
      'doc.styleSheets[0].cssRules[1].style.lineHeight=' +
        JSON.stringify(value) +
        ';const p=doc.querySelector("p");return [style(p).fontSize,style(p).lineHeight,p.getBoundingClientRect().height];',
    );
  const tight = await setReading('1'),
    airy = await setReading('1.5');
  assert.deepEqual(tight.slice(0, 2), ['18px', '18px']);
  assert.deepEqual(airy.slice(0, 2), ['18px', '27px']);
  assert(airy[2] > tight[2], 'Interligne observable, lettres inchangées');
  const transferred = await setReading('1.7');
  assert.equal(transferred[0], '18px');
  assert(Math.abs(parseFloat(transferred[1]) - 30.6) < 0.01);
  assert.deepEqual(
    await exampleEval(
      'const h=doc.querySelector("h1");return [style(h).fontSize,style(h).lineHeight,style(h).textAlign];',
    ),
    ['28px', '33.6px', 'center'],
  );
  assert.deepEqual(
    await exampleEval(
      'const p=doc.querySelector("p").cloneNode(true);doc.body.append(p);return [style(p).fontSize,style(p).lineHeight];',
    ),
    ['18px', '30.6px'],
  );
  // Alignement des mots : la boîte ne se déplace pas.
  const boxBefore = await exampleEval(
    'const r=doc.querySelector("h1").getBoundingClientRect();return [r.x,r.width];',
  );
  assert.deepEqual(
    await exampleEval(
      'doc.styleSheets[0].cssRules[0].style.textAlign="right";const r=doc.querySelector("h1").getBoundingClientRect();return [r.x,r.width];',
    ),
    boxBefore,
  );
  await mountExample(
    block('css-textes-lisibles', 'html').code,
    block('css-textes-lisibles', 'panne').code,
  );
  assert.deepEqual(
    await exampleEval('const s=style(doc.querySelector("p"));return [s.fontSize,s.lineHeight];'),
    ['24px', '19.2px'],
  );
  assert.deepEqual(
    await exampleEval(
      'doc.styleSheets[0].cssRules[0].style.lineHeight="1.5";const s=style(doc.querySelector("p"));return [s.fontSize,s.lineHeight];',
    ),
    ['24px', '36px'],
  );
  // Boîtes : distances mesurées à gauche, sans dimensions/Flexbox injectés.
  await mountExample(
    block('css-boites-espacements', 'html').code,
    block('css-boites-espacements', 'css').code,
  );
  const boxGeometry = () =>
    exampleEval(
      'const a=doc.querySelector(".atelier"),c=doc.querySelector(".carte"),h=c.querySelector("h2"),ar=a.getBoundingClientRect(),cr=c.getBoundingClientRect(),hr=h.getBoundingClientRect();return {outside:cr.x-ar.x-parseFloat(style(a).borderLeftWidth),inside:hr.x-cr.x-parseFloat(style(c).borderLeftWidth),border:parseFloat(style(c).borderLeftWidth),parent:style(a).backgroundColor,card:style(c).backgroundColor,childMargin:style(h).marginLeft};',
    );
  const baseBox = await boxGeometry();
  assert.deepEqual(baseBox, {
    outside: 12,
    inside: 16,
    border: 2,
    parent: 'rgb(211, 211, 211)',
    card: 'rgb(255, 255, 255)',
    childMargin: '0px',
  });
  await exampleEval('doc.styleSheets[0].cssRules[1].style.padding="24px";');
  assert.deepEqual(await boxGeometry(), { ...baseBox, inside: 24 });
  await exampleEval('doc.styleSheets[0].cssRules[1].style.margin="24px";');
  assert.deepEqual(await boxGeometry(), { ...baseBox, outside: 24, inside: 24 });
  await exampleEval('doc.styleSheets[0].cssRules[1].style.borderWidth="6px";');
  assert.deepEqual(await boxGeometry(), { ...baseBox, outside: 24, inside: 24, border: 6 });
  assert.equal(
    await exampleEval(
      'const a=doc.querySelector(".atelier");a.append(a.firstElementChild.cloneNode(true));return Array.from(a.children).filter(c=>style(c).paddingLeft==="24px" && style(c).marginLeft==="24px").length;',
    ),
    3,
  );
  await mountExample(
    block('css-boites-espacements', 'html').code,
    block('css-boites-espacements', 'css').code +
      '\n' +
      block('css-boites-espacements', 'panne').code,
  );
  assert.deepEqual(await boxGeometry(), { ...baseBox, outside: 32, inside: 0 });
  await exampleEval('doc.styleSheets[0].cssRules[4].style.padding="16px";');
  assert.deepEqual(await boxGeometry(), { ...baseBox, outside: 32, inside: 16 });
  // Deux variantes facultatives : ne changent ni police ni épaisseur.
  await mountExample(
    block('css-boites-espacements', 'html').code,
    block('css-boites-espacements', 'css').code,
  );
  for (const [padding, margin] of [
    [8, 8],
    [24, 20],
  ]) {
    await exampleEval(
      'const s=doc.styleSheets[0].cssRules[1].style;s.padding=' +
        JSON.stringify(padding + 'px') +
        ';s.margin=' +
        JSON.stringify(margin + 'px') +
        ';',
    );
    assert.deepEqual(await boxGeometry(), { ...baseBox, outside: margin, inside: padding });
  }
  await mountExample(block('css-decouverte', 'html').code, block('css-decouverte', 'regle').code);
  assert.deepEqual(
    await exampleEval(
      'return [style(doc.querySelector("h1")).color, style(doc.querySelector("h1")).backgroundColor, ...Array.from(doc.querySelectorAll("p"),p=>style(p).backgroundColor)];',
    ),
    ['rgb(0, 0, 255)', 'rgb(255, 255, 255)', 'rgb(255, 255, 224)', 'rgb(255, 255, 224)'],
  );
  assert.deepEqual(
    await exampleEval(
      'const p=doc.createElement("p");p.textContent="Troisième";doc.body.append(p);return [style(p).color,style(p).backgroundColor];',
    ),
    ['rgb(0, 0, 0)', 'rgb(255, 255, 224)'],
  );
  assert.deepEqual(
    await exampleEval(
      'doc.styleSheets[0].cssRules[1].style.backgroundColor="white";return [style(doc.querySelector("p")).color,style(doc.querySelector("p")).backgroundColor];',
    ),
    ['rgb(0, 0, 0)', 'rgb(255, 255, 255)'],
  );
  await mountExample(
    block('css-classes-couleurs', 'panne').code,
    block('css-classes-couleurs', 'panne-css').code,
  );
  assert.deepEqual(
    await exampleEval('return Array.from(doc.querySelectorAll("p"),p=>style(p).color);'),
    ['rgb(0, 128, 0)', 'rgb(0, 0, 0)'],
  );
  assert.deepEqual(
    await exampleEval(
      'doc.querySelectorAll("p")[1].className="info";return Array.from(doc.querySelectorAll("p"),p=>style(p).color);',
    ),
    ['rgb(0, 128, 0)', 'rgb(0, 128, 0)'],
  );
  await mountExample(
    block('web-affiche-numerique', 'exemple-html').code,
    block('web-affiche-numerique', 'exemple-css').code,
  );
  assert.deepEqual(
    await exampleEval(
      'return [style(doc.querySelector("h1")).color,style(doc.querySelector("h1")).backgroundColor];',
    ),
    ['rgb(255, 255, 255)', 'rgb(0, 0, 128)'],
  );
  assert.deepEqual(
    await exampleEval(
      'const p=doc.querySelector("p");doc.body.append(p.cloneNode(true),p.cloneNode(true));doc.styleSheets[0].cssRules[1].style.backgroundColor="white";return Array.from(doc.querySelectorAll("p"),p=>[style(p).color,style(p).backgroundColor]);',
    ),
    Array(3).fill(['rgb(0, 0, 0)', 'rgb(255, 255, 255)']),
  );
  await navigate('index.html', '#module/css-decouverte?parcours=web-css', 'Découvrir le CSS');
  assert.deepEqual(
    await evaluate(
      "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
    ),
    ['demarrer', 'essayer', 'mission'],
  );
  assert.equal(await evaluate("document.querySelectorAll('[data-activity-id=bilan]').length"), 1);
  assert.equal(
    await evaluate(
      "document.querySelector('[data-activity-id=mission] details[data-activity-id=reparer]').open",
    ),
    false,
  );
  await screenshot('css-decouverte-pilote');

  for (const [id, steps, practice, help, next] of [
    [
      'css-classes-couleurs',
      ['comprendre', 'essayer', 'defi'],
      'essayer',
      'aide-classe',
      'web-affiche-numerique',
    ],
    [
      'web-affiche-numerique',
      ['projet', 'realisation', 'prolongements'],
      'projet',
      'exemple',
      'css-quiz-classes',
    ],
  ]) {
    await navigate('index.html', '#module/' + id + '?parcours=web-css', data.modules[id].title);
    assert.deepEqual(
      await evaluate(
        "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
      ),
      steps,
    );
    assert.equal(
      await evaluate(`document.querySelector('[data-activity-id="${practice}"] a').href`),
      'https://codepen.io/pen',
    );
    assert.equal(await evaluate("document.querySelectorAll('[data-activity-id=bilan]').length"), 1);
    assert.ok(
      (
        await evaluate(
          'document.querySelector(".site-footer--course .module-navigation__next").hash',
        )
      ).includes('#module/' + next),
    );
    const helpSelector = `details[data-activity-id="${help}"]`;
    assert.equal(await evaluate(`document.querySelector('${helpSelector}').open`), false);
    await evaluate(`document.querySelector('${helpSelector} > summary').focus()`);
    for (const type of ['keyDown', 'keyUp'])
      await call('Input.dispatchKeyEvent', {
        type,
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 13,
        text: type === 'keyDown' ? '\r' : undefined,
      });
    assert.equal(await evaluate(`document.querySelector('${helpSelector}').open`), true);
    await evaluate(
      `document.querySelector('${helpSelector}').open = false; document.querySelector('[data-activity-id="${steps[1]}"]').scrollIntoView()`,
    );
    await screenshot(id + '-pilote');
  }

  await evaluate('document.querySelector(".course-footer__action").click()');
  await wait('location.hash === "#module/css-quiz-classes?parcours=web-css"');
  await wait('document.querySelectorAll(".quiz-answer").length === 9');
  assert.equal(
    await evaluate('document.querySelector(".course-footer__action").hash'),
    '#module/css-feuille-style?parcours=web-css',
  );
  for (const [question, correct] of [1, 2, 0].entries()) {
    const card = `document.querySelectorAll('.quiz-answers')[${question}].parentElement`;
    for (const choice of [0, 1, 2]) {
      await evaluate(`${card}.querySelectorAll('.quiz-answer')[${choice}].focus()`);
      for (const type of ['keyDown', 'keyUp'])
        await call('Input.dispatchKeyEvent', {
          type,
          key: 'Enter',
          code: 'Enter',
          windowsVirtualKeyCode: 13,
          text: type === 'keyDown' ? '\r' : undefined,
        });
      assert.equal(
        await evaluate(`${card}.querySelector('[role=status]').textContent.startsWith("Exact.")`),
        choice === correct,
      );
      assert.equal(await evaluate(`${card}.querySelectorAll('[aria-pressed=true]').length`), 1);
      assert.ok(await evaluate(`${card}.querySelector('iframe').srcdoc.includes('<body>')`));
    }
  }
  await evaluate(
    "document.querySelectorAll('.quiz-answers')[1].parentElement.scrollIntoView({behavior: 'instant'})",
  );
  await screenshot('quiz-css');
  await call('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 850,
    mobile: true,
    deviceScaleFactor: 1,
  });
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    "document.querySelectorAll('.quiz-answers')[1].parentElement.scrollIntoView({behavior: 'instant'})",
  );
  await screenshot('quiz-css-mobile');
  await call('Emulation.clearDeviceMetricsOverride');

  for (const [id, opening, tool] of [
    ['css-feuille-style', 'liaison', 'VS Code'],
    ['css-textes-lisibles', 'notions', 'CodePen'],
    ['css-boites-espacements', 'couches', 'CodePen'],
    ['css-dimensions-images', 'proportions', 'CodePen'],
  ]) {
    await navigate('index.html', '#module/' + id + '?parcours=web-css', data.modules[id].title);
    assert.deepEqual(
      await evaluate(
        "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
      ),
      [opening, 'essayer', 'mission'],
    );
    assert.match(
      await evaluate("document.querySelector('[data-activity-id=essayer] > h2').textContent"),
      new RegExp(tool),
    );
    assert.equal(
      await evaluate(
        'document.querySelector(\'[data-activity-id=essayer] a[href^="https://codepen.io/"]\')?.pathname ?? null',
      ),
      tool === 'CodePen' ? '/pen' : null,
    );
    assert.equal(await evaluate("document.querySelectorAll('[data-activity-id=bilan]').length"), 1);
    const hint = '[data-activity-id=mission] > .task-list .task-item details';
    await evaluate(`document.querySelector('${hint} > summary').focus()`);
    for (const type of ['keyDown', 'keyUp'])
      await call('Input.dispatchKeyEvent', {
        type,
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 13,
        text: type === 'keyDown' ? '\r' : undefined,
      });
    assert.equal(await evaluate(`document.querySelector('${hint}').open`), true);
    assert.equal(await evaluate(`document.querySelector('${hint} details')`), null);
    await evaluate(
      "document.querySelector('[data-activity-id=mission]').scrollIntoView({ behavior: 'instant' })",
    );
    await screenshot(id + '-pilote');
  }

  await evaluate('document.querySelector(".course-footer__action").click()');
  await wait('location.hash === "#module/css-quiz-espacements-dimensions?parcours=web-css"');
  await wait('document.querySelectorAll(".quiz-answer").length === 9');
  for (const [question, correct] of [1, 2, 0].entries()) {
    const card = `document.querySelectorAll('.quiz-answers')[${question}].parentElement`;
    for (const choice of [(correct + 1) % 3, correct]) {
      await evaluate(`${card}.querySelectorAll('.quiz-answer')[${choice}].focus()`);
      for (const type of ['keyDown', 'keyUp'])
        await call('Input.dispatchKeyEvent', {
          type,
          key: 'Enter',
          code: 'Enter',
          windowsVirtualKeyCode: 13,
          text: type === 'keyDown' ? '\r' : undefined,
        });
      assert.equal(
        await evaluate(`${card}.querySelector('[role=status]').textContent.startsWith("Exact.")`),
        choice === correct,
      );
      assert.equal(await evaluate(`${card}.querySelectorAll('[aria-pressed=true]').length`), 1);
      if (question < 2)
        assert.equal(await evaluate(`${card}.querySelector('iframe').hidden`), false);
    }
  }
  await evaluate(
    "document.querySelectorAll('.quiz-answers')[1].parentElement.scrollIntoView({ behavior: 'instant' })",
  );
  await screenshot('css-quiz-espacements-dimensions');
  await evaluate('document.querySelector(".course-footer__action").click()');
  await wait('location.hash === "#module/web-carte-personnelle?parcours=web-css"');
  await wait('document.querySelector("[data-activity-id=realisation]") !== null');
  assert.deepEqual(
    await evaluate(
      "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
    ),
    ['intention', 'preparer', 'realisation'],
  );
  assert.match(
    await evaluate("document.querySelector('[data-activity-id=preparer] > h2').textContent"),
    /VS Code/,
  );
  await evaluate('document.querySelector("[data-activity-id=illustration] > summary").click()');
  await wait('document.querySelector("[data-activity-id=source-image] img")?.naturalWidth === 160');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-activity-id=source-image] a[download]").download',
    ),
    'cercle-orange.png',
  );
  await call('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 850,
    mobile: true,
    deviceScaleFactor: 1,
  });
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    "document.querySelector('[data-activity-id=realisation]').scrollIntoView({ behavior: 'instant' })",
  );
  await screenshot('web-carte-personnelle-pilote');
  await call('Emulation.clearDeviceMetricsOverride');

  await evaluate('document.getElementById("pedagogy-test")?.remove()');
  for (const [id, steps, practice, local] of [
    ['html-titres-paragraphes', ['cours', 'preparer', 'autonome'], 'autonome'],
    ['html-listes', ['cours', 'preparer', 'defi'], 'defi'],
    ['html-mini-page-fondations', ['preparer', 'defi'], 'defi'],
    ['html-liens', ['cours', 'preparer', 'autonome'], 'autonome'],
    ['html-revision', ['preparer', 'consigne'], 'consigne'],
    ['html-images', ['cours', 'essayer', 'mission'], 'mission'],
    ['html-mini-page', ['defi', 'exigences'], 'exigences'],
    ['html-document', ['comprendre', 'depart', 'mission'], 'mission', true],
    ['html-fichiers-chemins', ['chemin', 'depart', 'mission'], 'mission', true],
    ['html-parent-enfants', ['relations', 'essayer', 'defi'], 'defi', true],
    ['html-zones', ['roles', 'depart', 'mission'], 'mission', true],
    ['html-formulaires', ['comprendre', 'essayer', 'defi'], 'defi', true],
  ]) {
    await navigate('index.html', '#module/' + id + '?parcours=web-html', data.modules[id].title);
    assert.deepEqual(
      await evaluate(
        "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
      ),
      steps,
    );
    const pen = await evaluate(
      `document.querySelector('.lesson-page a[href^="https://codepen.io/"]')?.href ?? null`,
    );
    assert.equal(pen, local ? null : 'https://codepen.io/pen');
    if (local)
      assert.match(
        await evaluate(
          `document.querySelector('[data-activity-id="${steps[1]}"] > h2').textContent`,
        ),
        /Dans VS Code/,
      );
    const hint = `[data-activity-id=${practice}] .task-list details`;
    await evaluate(`document.querySelector('${hint} > summary').focus()`);
    for (const type of ['keyDown', 'keyUp'])
      await call('Input.dispatchKeyEvent', {
        type,
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 13,
        text: type === 'keyDown' ? '\r' : undefined,
      });
    assert.equal(await evaluate(`document.querySelector('${hint}').open`), true);
    assert.equal(await evaluate(`document.querySelector('${hint} details')`), null);
    if (id === 'html-images') {
      await wait(
        'Array.from(document.querySelectorAll("[data-activity-id=essayer] .image-resource img")).filter(img => img.naturalWidth === 160).length === 2',
      );
      await evaluate(
        "document.querySelector('[data-activity-id=essayer]').scrollIntoView({ behavior: 'instant' })",
      );
      await screenshot('html-images-pilote');
    }
    if (id === 'html-fichiers-chemins') {
      assert.equal(
        await evaluate('document.querySelector("[data-activity-id=ressource] a").hash'),
        '#module/html-images?parcours=web-html&activite=ressource-carre',
      );
      await evaluate(
        "document.querySelector('[data-activity-id=depart]').scrollIntoView({ behavior: 'instant' })",
      );
      await screenshot('html-fichiers-chemins-pilote');
    }
  }

  await navigate(
    'index.html',
    '#module/web-projet-cartes?parcours=web-mise-en-page',
    data.modules['web-projet-cartes'].title,
  );
  const cardsModel = '[data-activity-id=secours]';
  assert.equal(await evaluate(`document.querySelector('${cardsModel}').open`), false);
  await evaluate(`document.querySelector('${cardsModel} > summary').click()`);
  assert.equal(await evaluate(`document.querySelectorAll('${cardsModel} .code-editor').length`), 2);

  await navigate(
    'index.html',
    '#module/css-flexbox?parcours=web-mise-en-page',
    data.modules['css-flexbox'].title,
  );
  assert.deepEqual(
    await evaluate(
      "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
    ),
    ['cours', 'essayer', 'mission'],
  );
  const axes = '[data-activity-id=axes-demo]';
  assert.equal(await evaluate(`document.querySelector('${axes}').open`), false);
  await evaluate(`document.querySelector('${axes} > summary').focus()`);
  for (const type of ['keyDown', 'keyUp'])
    await call('Input.dispatchKeyEvent', {
      type,
      key: 'Enter',
      code: 'Enter',
      windowsVirtualKeyCode: 13,
      text: type === 'keyDown' ? '\r' : undefined,
    });
  assert.equal(await evaluate(`document.querySelector('${axes}').open`), true);
  assert.equal(
    await evaluate(`(() => {
      const demo = document.querySelector('${axes}');
      const control = demo.querySelector('select');
      control.value = 'column';
      control.dispatchEvent(new Event('change'));
      return getComputedStyle(demo.querySelector('.flex-property-demo__cards')).flexDirection;
    })()`),
    'column',
  );
  assert.match(
    await evaluate('document.querySelector("[data-activity-id=essayer] > h2").textContent'),
    /Dans VS Code/,
  );
  await evaluate(`document.querySelector('${axes}').scrollIntoView({ behavior: 'instant' })`);
  await screenshot('flexbox-pilote');
  await evaluate('document.querySelector(".course-footer__action").click()');
  await wait(
    'location.hash === "#module/css-flexbox-alignement?parcours=web-mise-en-page" && document.querySelector("[data-activity-id=retour-ligne-demo]")',
  );
  assert.equal(await evaluate("document.querySelectorAll('.flex-property-demo').length"), 3);
  await evaluate("document.querySelector('[data-activity-id=retour-ligne-demo] summary').click()");
  await screenshot('flexbox-alignement');
  const cardsHtml = block('web-projet-cartes', 'base-html').code;
  const cardsCss = block('css-flexbox', 'apparence').code;
  const layout = block('css-flexbox-alignement', 'apparence').code;
  await mountExample(cardsHtml, cardsCss + layout + '.cartes {flex-wrap: wrap;}');
  const cardRows = (width) =>
    exampleEval(
      `
    const group=doc.querySelector('.cartes');
    doc.defaultView.frameElement.width = 700;
    group.style.maxWidth = '${width}px';
    return Array.from(group.children, el=>el.offsetTop);
  `,
    );
  const wide = await cardRows(520);
  assert.equal(new Set(wide).size, 1);
  const narrow = await cardRows(519);
  assert.equal(narrow[0], narrow[1]);
  assert.ok(narrow[2] > narrow[1]);
  await evaluate('document.getElementById("pedagogy-test").remove()');
  await evaluate('document.querySelector(".course-footer__action").click()');
  await wait('location.hash === "#module/web-collection-cartes?parcours=web-mise-en-page"');

  const files = path.join(profile, 'local-project');
  fs.mkdirSync(path.join(files, 'images'), { recursive: true });
  const image = path.join(files, 'images/carre-bleu.png');
  fs.copyFileSync(path.resolve(__dirname, '../assets/exercices/carre-bleu.png'), image);
  const htmlFile = path.join(files, 'index.html');
  const source = block('html-fichiers-chemins', 'exemple').code;
  const openFile = async () => {
    await call('Page.navigate', { url: pathToFileURL(htmlFile).href });
    await wait('document.readyState === "complete" && location.protocol === "file:"');
  };
  const documentSource = block('html-document', 'exemple').code;
  fs.writeFileSync(htmlFile, documentSource);
  await openFile();
  await wait(
    'document.title === "Mon carnet" && document.querySelector("h1")?.textContent === "Ma page locale"',
  );
  const renamedTab = documentSource.replace(
    '<title>Mon carnet</title>',
    '<title>Carnet des idées</title>',
  );
  fs.writeFileSync(htmlFile, renamedTab);
  await openFile();
  await wait(
    'document.title === "Carnet des idées" && document.querySelector("h1")?.textContent === "Ma page locale"',
  );
  fs.writeFileSync(
    htmlFile,
    renamedTab.replace('<h1>Ma page locale</h1>', '<h1>Mes découvertes</h1>'),
  );
  await openFile();
  await wait(
    'document.title === "Carnet des idées" && document.querySelector("h1")?.textContent === "Mes découvertes"',
  );
  fs.writeFileSync(htmlFile, source);
  await openFile();
  await wait('document.querySelector("img")?.naturalWidth === 160');
  assert.equal(await evaluate('document.querySelector("a").href'), pathToFileURL(image).href);
  fs.renameSync(image, path.join(files, 'images/forme.png'));
  await call('Page.reload', { ignoreCache: true });
  await wait(
    'document.querySelector("img")?.complete && document.querySelector("img").naturalWidth === 0',
  );
  fs.writeFileSync(htmlFile, source.replaceAll('images/carre-bleu.png', 'images/forme.png'));
  await openFile();
  await wait('document.querySelector("img")?.naturalWidth === 160');
  await screenshot('local-image-path');
  await evaluate('document.querySelector("a").click()');
  await wait('location.pathname.endsWith("/images/forme.png")');
  fs.writeFileSync(htmlFile, block('css-feuille-style', 'html').code);
  fs.writeFileSync(path.join(files, 'style.css'), block('css-feuille-style', 'css').code);
  await openFile();
  await wait('document.title === "Mon premier style externe"');
  assert.equal(
    await evaluate('getComputedStyle(document.querySelector("h1")).color'),
    'rgb(0, 0, 255)',
  );
  fs.writeFileSync(path.join(files, 'style.css'), 'h1 { color: green; }');
  await call('Page.reload', { ignoreCache: true });
  await wait('getComputedStyle(document.querySelector("h1")).color === "rgb(0, 128, 0)"');
  await screenshot('local-stylesheet');
  fs.renameSync(path.join(files, 'style.css'), path.join(files, 'theme.css'));
  await call('Page.reload', { ignoreCache: true });
  await wait('getComputedStyle(document.querySelector("h1")).color === "rgb(0, 0, 0)"');
  fs.writeFileSync(
    htmlFile,
    block('css-feuille-style', 'html').code.replace('style.css', 'theme.css'),
  );
  await openFile();
  await wait('getComputedStyle(document.querySelector("h1")).color === "rgb(0, 128, 0)"');

  const responsive = 'css-adaptation-ecrans';
  const responsiveHTML = block(responsive, 'html').code;
  const baseCSS = block(responsive, 'css').code;
  const mediaCSS = block(responsive, 'seuil').code;
  const cssFile = path.join(files, 'style.css');
  const setWidth = (width) =>
    call('Emulation.setDeviceMetricsOverride', {
      width,
      height: 950,
      deviceScaleFactor: 1,
      mobile: width < 500,
    });
  const collection = () =>
    evaluate(`(() => {
      const parent = document.querySelector('.cartes');
      const cards = Array.from(parent.children, (card) => card.getBoundingClientRect());
      return {
        direction: getComputedStyle(parent).flexDirection,
        rows: new Set(cards.map((card) => card.top)).size,
        fillsWidth: cards.every((card) => card.width === parent.clientWidth),
        overflows: document.documentElement.scrollWidth > innerWidth,
      };
    })()`);
  fs.writeFileSync(htmlFile, responsiveHTML);
  fs.writeFileSync(cssFile, baseCSS);
  await setWidth(420);
  await openFile();
  await wait('document.title === "Ma collection de cartes" && innerWidth === 420');
  assert.deepEqual(await collection(), {
    direction: 'row',
    rows: 2,
    fillsWidth: false,
    overflows: false,
  });

  const expectedColumn = (rows) => ({
    direction: 'column',
    rows,
    fillsWidth: true,
    overflows: false,
  });
  const reloadExample = () => call('Page.reload', { ignoreCache: true });
  fs.writeFileSync(cssFile, baseCSS + '\n' + mediaCSS);
  await reloadExample();
  await wait('getComputedStyle(document.querySelector(".cartes")).flexDirection === "column"');
  assert.deepEqual(await collection(), expectedColumn(4));
  await setWidth(520);
  assert.deepEqual(await collection(), expectedColumn(4));
  await setWidth(521);
  assert.equal((await collection()).direction, 'row');
  await setWidth(760);
  assert.deepEqual(await collection(), {
    direction: 'row',
    rows: 1,
    fillsWidth: false,
    overflows: false,
  });

  const fifthCard =
    '<article class="carte"><h2>Pont</h2><p>Un passage étroit entre deux rives.</p></article>';
  fs.writeFileSync(htmlFile, responsiveHTML.replace('</div>', fifthCard + '</div>'));
  fs.writeFileSync(cssFile, baseCSS + '\n' + mediaCSS.replace('520px', '600px'));
  await setWidth(560);
  await reloadExample();
  await wait(
    'document.readyState === "complete" && document.querySelectorAll(".carte").length === 5',
  );
  assert.deepEqual(await collection(), expectedColumn(5));
  await setWidth(420);
  assert.deepEqual(await collection(), expectedColumn(5));
  await setWidth(760);
  assert.equal((await collection()).direction, 'row');

  await setWidth(390);
  await navigate(
    'index.html',
    '#module/web-collection-cartes?parcours=web-mise-en-page',
    data.modules['web-collection-cartes'].title,
  );
  assert.deepEqual(
    await evaluate(
      "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
    ),
    ['projet', 'preparer', 'realisation'],
  );
  assert.equal(
    await evaluate(
      'document.querySelector("[data-activity-id=verification]").closest("[data-activity-id=realisation]") !== null',
    ),
    true,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await navigate(
    'index.html',
    '#module/' + responsive + '?parcours=web-avances&activite=seuil',
    data.modules[responsive].title,
  );
  assert.deepEqual(
    await evaluate(
      "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
    ),
    ['comprendre', 'preparation', 'defi'],
  );
  assert.equal(await evaluate('document.activeElement.dataset.activityId'), 'seuil');
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await screenshot('web-adaptation-ecrans-390');

  const navigation = 'html-multipage';
  const miniSite = 'web-mini-site';
  const siteFolder = path.join(files, 'mini-site');
  fs.mkdirSync(path.join(siteFolder, 'images'), { recursive: true });
  fs.copyFileSync(
    path.resolve(__dirname, '../assets/exercices/carre-bleu.png'),
    path.join(siteFolder, 'images/carre-bleu.png'),
  );
  const homePath = path.join(siteFolder, 'index.html');
  const discoveryPath = path.join(siteFolder, 'decouvertes.html');
  const ideasPath = path.join(siteFolder, 'idees.html');
  const homeHTML = block(navigation, 'accueil').code;
  const discoveryHTML = block(navigation, 'seconde').code;
  const openSitePage = async (file) => {
    const address = pathToFileURL(file).href;
    await call('Page.navigate', { url: address });
    await wait(
      `document.readyState === "complete" && location.href === ${JSON.stringify(address)}`,
    );
  };
  const followSiteLink = async (name) => {
    await evaluate(`document.querySelector('nav a[href="${name}"]').click()`);
    await wait(`document.readyState === "complete" && location.pathname.endsWith("/${name}")`);
  };
  fs.writeFileSync(homePath, homeHTML);
  fs.writeFileSync(discoveryPath, discoveryHTML);
  await openSitePage(homePath);
  await followSiteLink('decouvertes.html');
  assert.equal(await evaluate('document.querySelector("h1").textContent'), 'Mes découvertes');
  await followSiteLink('index.html');
  fs.renameSync(discoveryPath, ideasPath);
  assert.equal(
    await evaluate('document.querySelector("nav a:last-child").getAttribute("href")'),
    'decouvertes.html',
  );
  assert.equal(fs.existsSync(discoveryPath), false);
  const sharedLink = block(miniSite, 'liaison').code;
  for (const [file, html] of [
    [homePath, homeHTML],
    [ideasPath, discoveryHTML],
  ]) {
    let page = html
      .replace('</head>', sharedLink + '\n</head>')
      .replace('<h1>', '<h1 class="titre">')
      .replaceAll('decouvertes.html', 'idees.html');
    if (file === ideasPath)
      page = page.replace(
        '</body>',
        '<img src="images/carre-bleu.png" alt="Un carré bleu">\n</body>',
      );
    fs.writeFileSync(file, page);
  }
  const siteStyles = path.join(siteFolder, 'style.css');
  const sharedRules = block(miniSite, 'partage').code;
  fs.writeFileSync(siteStyles, sharedRules);
  await openSitePage(ideasPath);
  await wait('document.querySelector("img")?.naturalWidth === 160');
  await followSiteLink('index.html');
  assert.equal(
    await evaluate('getComputedStyle(document.querySelector("h1")).color'),
    'rgb(0, 0, 128)',
  );
  await followSiteLink('idees.html');
  assert.equal(
    await evaluate('getComputedStyle(document.querySelector("h1")).color'),
    'rgb(0, 0, 128)',
  );
  fs.writeFileSync(siteStyles, sharedRules.replace('navy', 'darkgreen'));
  for (const file of [homePath, ideasPath]) {
    await openSitePage(file);
    await wait('getComputedStyle(document.querySelector("h1")).color === "rgb(0, 100, 0)"');
  }

  await navigate(
    'index.html',
    '#module/web-mini-site?parcours=web-mini-site&activite=source-image',
    data.modules[miniSite].title,
  );
  await wait('document.querySelector("[data-activity-id=source-image] img")?.naturalWidth === 160');
  assert.equal(
    await evaluate('document.querySelector("[data-activity-id=aide-image]").open'),
    true,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    'document.querySelector("[data-activity-id=realisation]").scrollIntoView({behavior:"instant"})',
  );
  await screenshot('web-mini-site-pilote-390');

  const formLesson = 'html-formulaires';
  const classes = 'css-classes-couleurs';
  const formPage =
    '<!doctype html><html lang="fr"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<link rel="stylesheet" href="style.css"><h1 class="titre">Un robot</h1>' +
    block(formLesson, 'exemple').code +
    '<a class="lien-menu" href="#suite">Continuer</a></html>';
  fs.writeFileSync(htmlFile, formPage);
  fs.writeFileSync(
    cssFile,
    block(classes, 'inspecteur-css').code + '\n' + block(classes, 'focus-clavier').code,
  );
  await openFile();
  await wait('!!document.querySelector("form")');
  assert.equal(
    await evaluate('getComputedStyle(document.querySelector("h1")).color'),
    'rgb(128, 0, 128)',
  );
  assert.equal(await evaluate('document.querySelector("form").checkValidity()'), false);
  await evaluate('document.querySelector("label").click()');
  assert.equal(await evaluate('document.activeElement.id'), 'nom-robot');
  for (const tag of ['BUTTON', 'A']) {
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', windowsVirtualKeyCode: 9 });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', windowsVirtualKeyCode: 9 });
    assert.equal(await evaluate('document.activeElement.tagName'), tag);
  }
  assert.equal(await evaluate('getComputedStyle(document.activeElement).outlineWidth'), '3px');
  await evaluate(
    'document.querySelector("input").value = "Bip"; document.querySelector("form").requestSubmit()',
  );
  await wait('new URLSearchParams(location.search).get("robot") === "Bip"');
  const colorHint = block(formLesson, 'defi').items.find(
    (item) => item.id === 'ajouter-couleur',
  ).hint;
  const additionalField = Array.from(colorHint.matchAll(/`([^`]+)`/g), (match) => match[1]);
  fs.writeFileSync(htmlFile, formPage.replace('<button', additionalField.join('\n') + '\n<button'));
  await openFile();
  await wait('document.querySelectorAll("form input").length === 2');
  await evaluate('document.querySelector("label[for=couleur-robot]").click()');
  assert.equal(await evaluate('document.activeElement.id'), 'couleur-robot');
  await evaluate(
    'document.querySelector("#nom-robot").value = "Bip"; document.querySelector("#couleur-robot").value = "orange"; document.querySelector("form").requestSubmit()',
  );
  await wait('new URLSearchParams(location.search).get("couleur") === "orange"');
  assert.equal(await evaluate('new URLSearchParams(location.search).get("robot")'), 'Bip');
  await navigate(
    'index.html',
    '#module/' + formLesson + '?parcours=web-html',
    data.modules[formLesson].title,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await screenshot('web-formulaires-390');

  // Exécuter les extraits JavaScript du cours dans les deux vrais fichiers locaux.
  const jsPage = block('js-premier-script', 'page').code;
  const jsFile = path.join(files, 'script.js');
  const captureLog = await call('Page.addScriptToEvaluateOnNewDocument', {
    source: `window.lessonLogs = [];
      const log = console.log.bind(console);
      console.log = (...values) => { window.lessonLogs.push(...values); log(...values); };`,
  });
  fs.writeFileSync(htmlFile, jsPage);
  fs.writeFileSync(jsFile, block('js-premier-script', 'exemple').code);
  await openFile();
  assert.deepEqual(await evaluate('window.lessonLogs'), ['Le script fonctionne.']);
  fs.appendFileSync(jsFile, "\nconsole.log('Deuxième message.');");
  await openFile();
  assert.deepEqual(await evaluate('window.lessonLogs'), [
    'Le script fonctionne.',
    'Deuxième message.',
  ]);
  const variables = 'js-valeurs-variables';
  fs.writeFileSync(
    jsFile,
    block(variables, 'exemple').code + '\n' + block(variables, 'texte-nombre').code,
  );
  await openFile();
  assert.deepEqual(await evaluate('window.lessonLogs'), ['Bienvenue !', 2, 3, 5, '23']);
  fs.appendFileSync(
    jsFile,
    '\nlet total = 4;\ntotal = total + 3;\nconsole.log(total);\ntotal = total + 2;\nconsole.log(total);',
  );
  await openFile();
  assert.deepEqual(await evaluate('window.lessonLogs.slice(-2)'), [7, 9]);
  await call('Page.removeScriptToEvaluateOnNewDocument', captureLog);

  const message = () => evaluate('document.querySelector("#message").textContent');
  const initial = 'Prêt à commencer ?';
  const welcome = 'Bienvenue dans mon site !';
  fs.writeFileSync(jsFile, block('js-modifier-texte', 'exemple').code);
  await openFile();
  assert.equal(await message(), welcome);
  fs.writeFileSync(htmlFile, jsPage.replace('</body>', '<p id="suite">À suivre</p></body>'));
  fs.writeFileSync(
    jsFile,
    block('js-modifier-texte', 'exemple').code.replace('#message', '#suite'),
  );
  await openFile();
  assert.equal(await message(), initial);
  assert.equal(await evaluate('document.querySelector("#suite").textContent'), welcome);

  const clickLesson = 'js-reagir-clic';
  const clickScript = block(clickLesson, 'exemple').code;
  const clickPage = jsPage.replace(
    block('js-modifier-texte', 'page').code,
    block(clickLesson, 'page').code,
  );
  fs.writeFileSync(htmlFile, clickPage);
  fs.writeFileSync(jsFile, clickScript);
  await openFile();
  assert.equal(await message(), initial);
  const clickAt = async (id) => {
    const { x, y } = await evaluate(`(() => {
      const box = document.getElementById(${JSON.stringify(id)}).getBoundingClientRect();
      return {x: box.x + box.width / 2, y: box.y + box.height / 2};
    })()`);
    for (const type of ['mousePressed', 'mouseReleased'])
      await call('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  };
  const press = async (key, code, windowsVirtualKeyCode, text) => {
    for (const type of ['keyDown', 'keyUp'])
      await call('Input.dispatchKeyEvent', {
        type,
        key,
        code,
        windowsVirtualKeyCode,
        text: type === 'keyDown' ? text : undefined,
      });
  };
  await clickAt('demarrer');
  assert.equal(await message(), welcome);
  await reloadExample();
  await wait(`document.readyState === "complete" &&
    document.querySelector("#message")?.textContent === ${JSON.stringify(initial)}`);
  await press('Tab', 'Tab', 9);
  assert.equal(await evaluate('document.activeElement.id'), 'demarrer');
  assert.ok(await evaluate('document.activeElement.matches(":focus-visible")'));
  await press('Enter', 'Enter', 13, '\r');
  assert.equal(await message(), welcome);

  // Réaliser le défi avec les mêmes blocs, puis vérifier le retour au texte initial.
  fs.writeFileSync(
    htmlFile,
    clickPage.replace(
      '</body>',
      '<button id="recommencer" type="button">Recommencer</button></body>',
    ),
  );
  fs.writeFileSync(
    jsFile,
    clickScript +
      `
const recommencer = document.querySelector('#recommencer');
function restaurerMessage() {
  message.textContent = 'Prêt à commencer ?';
}
recommencer.addEventListener('click', restaurerMessage);`,
  );
  await openFile();
  await clickAt('demarrer');
  assert.equal(await message(), welcome);
  await press('Tab', 'Tab', 9);
  assert.equal(await evaluate('document.activeElement.id'), 'recommencer');
  await press(' ', 'Space', 32, ' ');
  assert.equal(await message(), initial);

  const pilotLessons = data.pathways['web-javascript'].chapters
    .slice(0, 4)
    .flatMap((chapter) => chapter.moduleIds);
  for (const id of pilotLessons) {
    await navigate(
      'index.html',
      '#module/' + id + '?parcours=web-javascript',
      data.modules[id].title,
    );
    assert.deepEqual(
      await evaluate(
        "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
      ),
      id === 'js-generer-cartes'
        ? ['objectif', 'depart', 'defi', 'correction-defi']
        : ['comprendre', 'essayer', 'defi'],
    );
    const hint = '[data-activity-id=defi] > .task-list details';
    await evaluate(`document.querySelector('${hint} > summary').focus()`);
    await press('Enter', 'Enter', 13, '\r');
    assert.equal(await evaluate(`document.querySelector('${hint}').open`), true);
    assert.equal(await evaluate(`document.querySelector('${hint} details')`), null);
    if (id === 'js-generer-cartes') {
      await evaluate(
        "document.querySelector('[data-activity-id=correction-defi] > summary').focus()",
      );
      await press('Enter', 'Enter', 13, '\r');
      assert.ok(
        await evaluate("document.querySelector('[data-activity-id=correction-defi]').open"),
      );
      await evaluate(
        "document.querySelector('[data-activity-id=solution]').scrollIntoView({behavior:'instant'})",
      );
      await screenshot('web-javascript-collection-correction-390');
    }
    if (id === 'js-conditions' || id === 'js-lire-saisie') {
      await evaluate(
        `document.querySelector('${hint}').scrollIntoView({block: 'center', behavior: 'instant'})`,
      );
      await screenshot(id + '-pilote');
    }
  }

  await navigate(
    'index.html',
    '#module/' + clickLesson + '?parcours=web-javascript&activite=exemple',
    data.modules[clickLesson].title,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  assert.equal(
    await evaluate(
      'document.querySelector(\'[data-activity-id="exemple"] .editor-code\').textContent',
    ),
    clickScript,
  );
  await evaluate(
    'document.querySelector(\'[data-activity-id="exemple"] .code-editor\').scrollIntoView({ block: "center", behavior: "instant" })',
  );
  await screenshot('web-javascript-bouton-390');

  const openLessonExample = async (lesson, button, handler) => {
    fs.writeFileSync(htmlFile, block(lesson, 'page').code.replace('</body>', button + '</body>'));
    fs.writeFileSync(jsFile, block(lesson, 'exemple').code + '\n' + handler);
    await openFile();
  };
  const cardLesson = 'js-changer-classe';
  fs.writeFileSync(cssFile, block(cardLesson, 'style').code);
  await openLessonExample(
    cardLesson,
    '<button type="button" id="retirer">Retirer la mise en avant</button>',
    `document.querySelector('#retirer').addEventListener('click', retirerMiseEnAvant);
function retirerMiseEnAvant() {
  carte.classList.remove('mise-en-avant');
}`,
  );
  const cardState = () =>
    evaluate(`(() => {
      const card = document.querySelector('#carte');
      return [card.className, getComputedStyle(card).backgroundColor];
    })()`);
  const normal = await cardState();
  assert.equal(normal[0], 'carte');
  await clickAt('activer');
  const highlighted = await cardState();
  assert.equal(highlighted[0], 'carte mise-en-avant');
  assert.notEqual(highlighted[1], normal[1]);
  await press('Tab', 'Tab', 9);
  assert.equal(await evaluate('document.activeElement.id'), 'retirer');
  await press('Enter', 'Enter', 13, '\r');
  assert.deepEqual(await cardState(), normal);

  const counterLesson = 'js-compteur';
  await openLessonExample(
    counterLesson,
    '<button type="button" id="zero">Remettre à zéro</button>',
    `document.querySelector('#zero').addEventListener('click', remettreAZero);
function remettreAZero() {
  points = 0;
  total.textContent = points;
}`,
  );
  const score = () => evaluate('document.querySelector("#total").textContent');
  assert.equal(await score(), '0');
  for (const value of ['1', '2']) {
    await clickAt('ajouter');
    assert.equal(await score(), value);
  }
  await press('Tab', 'Tab', 9);
  assert.equal(await evaluate('document.activeElement.id'), 'zero');
  await press(' ', 'Space', 32, ' ');
  assert.equal(await score(), '0');
  await clickAt('ajouter');
  assert.equal(await score(), '1');
  await reloadExample();
  await wait(
    'document.readyState === "complete" && document.querySelector("#total")?.textContent === "0"',
  );

  await navigate(
    'index.html',
    '#module/' + counterLesson + '?parcours=web-javascript&activite=exemple',
    data.modules[counterLesson].title,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    'document.querySelector(\'[data-activity-id="exemple"] .code-editor\').scrollIntoView({ block: "center", behavior: "instant" })',
  );
  await screenshot('web-javascript-compteur-390');

  const conditions = 'js-conditions';
  const conditionScript = block(conditions, 'exemple').code;
  const result = () => evaluate('document.querySelector("#resultat").textContent');
  const success = 'Bien joué, un hexagone a six côtés.';
  const retry = 'Essaie encore. Compte les côtés.';
  fs.writeFileSync(htmlFile, block(conditions, 'page').code);
  for (const [answer, expected] of [
    ['5', retry],
    ['6', success],
    ["'6'", retry],
  ]) {
    fs.writeFileSync(
      jsFile,
      conditionScript.replace('const reponse = 5;', 'const reponse = ' + answer + ';'),
    );
    await openFile();
    await clickAt('verifier');
    assert.equal(await result(), expected);
  }

  const quiz = 'js-lire-saisie';
  await openLessonExample(quiz, '', '');
  const fill = (value) =>
    evaluate('document.querySelector("#reponse").value = ' + JSON.stringify(value));
  await evaluate(`document.querySelector('form').addEventListener('submit', () => {
    document.body.dataset.attempts = Number(document.body.dataset.attempts || 0) + 1;
  });`);
  const attempts = () => evaluate('Number(document.body.dataset.attempts || 0)');
  await evaluate('document.querySelector("label").click()');
  assert.equal(await evaluate('document.activeElement.id'), 'reponse');
  for (const value of ['', '5.5']) {
    await fill(value);
    await press('Enter', 'Enter', 13, '\r');
    assert.equal(await result(), '');
    assert.equal(await attempts(), 0);
  }
  await fill('5');
  await press('Enter', 'Enter', 13, '\r');
  assert.equal(await result(), retry);
  await fill('6');
  assert.equal(await evaluate('document.querySelector("#reponse").value'), '6');
  await press('Tab', 'Tab', 9);
  assert.equal(await evaluate('document.activeElement.type'), 'submit');
  await press('Enter', 'Enter', 13, '\r');
  assert.equal(await result(), success);
  assert.equal(await attempts(), 2);
  assert.equal(await evaluate('location.href'), pathToFileURL(htmlFile).href);

  await navigate(
    'index.html',
    '#module/' + quiz + '?parcours=web-javascript&activite=exemple',
    data.modules[quiz].title,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    'document.querySelector(\'[data-activity-id="exemple"] .code-editor\').scrollIntoView({ block: "center", behavior: "instant" })',
  );
  await screenshot('web-javascript-quiz-390');

  const functions = 'js-fonctions';
  const functionsPage = block(functions, 'page').code;
  const functionsScript = block(functions, 'exemple').code;
  const functionLogs = await call('Page.addScriptToEvaluateOnNewDocument', {
    source: 'window.lessonLogs = []; console.log = (value) => window.lessonLogs.push(value);',
  });
  fs.writeFileSync(htmlFile, functionsPage);
  fs.writeFileSync(jsFile, block(functions, 'console').code);
  await openFile();
  assert.deepEqual(await evaluate('window.lessonLogs'), [false, true, true]);
  await call('Page.removeScriptToEvaluateOnNewDocument', functionLogs);

  await openLessonExample(functions, '', '');
  await evaluate('document.querySelector("#reponse").focus()');
  for (const [value, expected] of [
    ['5', retry],
    ['6', success],
  ]) {
    await fill(value);
    await press('Enter', 'Enter', 13, '\r');
    assert.equal(await result(), expected);
  }

  const squareSuccess = 'Bien joué, un carré a quatre côtés.';
  fs.writeFileSync(htmlFile, functionsPage.replace('un hexagone ?', 'un carré ?'));
  fs.writeFileSync(
    jsFile,
    functionsScript
      .replace('estCorrecte(reponse, 6)', 'estCorrecte(reponse, 4)')
      .replace(success, squareSuccess),
  );
  await openFile();
  await evaluate('document.querySelector("#reponse").focus()');
  for (const [value, expected] of [
    ['4', squareSuccess],
    ['6', retry],
  ]) {
    await fill(value);
    await press('Enter', 'Enter', 13, '\r');
    assert.equal(await result(), expected);
  }

  await navigate(
    'index.html',
    '#module/' + functions + '?parcours=web-javascript&activite=exemple',
    data.modules[functions].title,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    'document.querySelector(\'[data-activity-id="exemple"] .code-editor\').scrollIntoView({ block: "center", behavior: "instant" })',
  );
  await screenshot('web-javascript-fonctions-390');

  const arrays = 'js-tableaux';
  const arrayScript = block(arrays, 'exemple').code + '\n' + block(arrays, 'dernier').code;
  const arrayLogs = await call('Page.addScriptToEvaluateOnNewDocument', {
    source: 'window.lessonLogs = []; console.log = (value) => window.lessonLogs.push(value);',
  });
  fs.writeFileSync(htmlFile, block(arrays, 'page').code);
  fs.writeFileSync(jsFile, arrayScript);
  await openFile();
  assert.deepEqual(await evaluate('window.lessonLogs.slice(0, 4)'), ['Phare', 'Pont', 3, 'Refuge']);
  assert.ok(await evaluate('window.lessonLogs.length === 6 && window.lessonLogs[4] === undefined'));
  assert.equal(await evaluate('window.lessonLogs[5]'), 'Refuge');
  fs.writeFileSync(
    jsFile,
    arrayScript.replace("'Pont', 'Refuge'", "'Cascade', 'Refuge', 'Grotte'"),
  );
  await openFile();
  assert.deepEqual(await evaluate('window.lessonLogs'), [
    'Phare',
    'Cascade',
    4,
    'Refuge',
    'Grotte',
    'Grotte',
  ]);
  await call('Page.removeScriptToEvaluateOnNewDocument', arrayLogs);

  await navigate(
    'index.html',
    '#module/' + arrays + '?parcours=web-javascript&activite=exemple',
    data.modules[arrays].title,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    'document.querySelector(\'[data-activity-id="exemple"] .code-editor\').scrollIntoView({ block: "center", behavior: "instant" })',
  );
  await screenshot('web-javascript-tableaux-390');

  const loops = 'js-boucles';
  const loopScript = block(loops, 'exemple').code;
  const withEnd = (code) => code + "\nconsole.log('Fin de la liste');";
  const expanded = loopScript.replace("'Refuge'", "'Refuge', 'Grotte'");
  const empty = loopScript.replace("['Phare', 'Pont', 'Refuge']", '[]');
  const ownCollection =
    block(loops, 'fonction').code +
    '\n' +
    loopScript
      .replace("['Phare', 'Pont', 'Refuge']", "['Dune', 'Île']")
      .replace('console.log(titre)', 'afficherCarte(titre)');
  const loopLogs = await call('Page.addScriptToEvaluateOnNewDocument', {
    source: 'window.lessonLogs = []; console.log = (value) => window.lessonLogs.push(value);',
  });
  fs.writeFileSync(htmlFile, block(loops, 'page').code);
  for (const [script, expected] of [
    [loopScript, ['Phare', 'Pont', 'Refuge']],
    [withEnd(expanded), ['Phare', 'Pont', 'Refuge', 'Grotte', 'Fin de la liste']],
    [withEnd(empty), ['Fin de la liste']],
    [withEnd(ownCollection), ['Carte : Dune', 'Carte : Île', 'Fin de la liste']],
  ]) {
    fs.writeFileSync(jsFile, script);
    await openFile();
    assert.deepEqual(await evaluate('window.lessonLogs'), expected);
  }
  await call('Page.removeScriptToEvaluateOnNewDocument', loopLogs);

  await navigate(
    'index.html',
    '#module/' + loops + '?parcours=web-javascript&activite=exemple',
    data.modules[loops].title,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    'document.querySelector(\'[data-activity-id="exemple"] .code-editor\').scrollIntoView({ block: "center", behavior: "instant" })',
  );
  await screenshot('web-javascript-boucles-390');

  const cards = 'js-generer-cartes';
  const singleCard = block(cards, 'exemple').code;
  const cardLoop = block(cards, 'boucle').code;
  const generator = singleCard.slice(
    0,
    singleCard.lastIndexOf("\nconst carte = creerCarte('Phare');"),
  );
  const cardTitles = () =>
    evaluate(`Array.from(
      document.querySelectorAll('#cartes > article.carte > h2'),
      heading => heading.textContent
    )`);
  fs.writeFileSync(htmlFile, block(cards, 'page').code);
  fs.writeFileSync(cssFile, block(cards, 'style').code);
  await setWidth(560);
  fs.writeFileSync(jsFile, singleCard);
  await openFile();
  assert.deepEqual(await cardTitles(), ['Phare']);
  const checkCollection = async (titles, expected) => {
    const code = cardLoop.replace("['Phare', 'Pont', 'Refuge']", titles);
    fs.writeFileSync(jsFile, generator + '\n' + code);
    await openFile();
    assert.deepEqual(await cardTitles(), expected);
    assert.equal(
      await evaluate('document.querySelector("#cartes").children.length'),
      expected.length,
    );
  };
  await checkCollection("['Phare', 'Pont', 'Refuge']", ['Phare', 'Pont', 'Refuge']);
  await checkCollection('[]', []);
  assert.equal(
    await evaluate('document.querySelector("h1").textContent'),
    'Ma collection de cartes',
  );
  const extended = ['Refuge', 'Pont', 'Phare', 'Grotte'];
  await checkCollection(JSON.stringify(extended), extended);
  assert.deepEqual(await collection(), {
    direction: 'row',
    rows: 2,
    fillsWidth: false,
    overflows: false,
  });
  await setWidth(390);
  await wait(
    'innerWidth === 390 && getComputedStyle(document.querySelector("#cartes")).flexDirection === "column"',
  );
  assert.deepEqual(await collection(), expectedColumn(4));
  assert.deepEqual(await cardTitles(), extended);

  const cardPage = block(cards, 'page').code;
  fs.writeFileSync(
    htmlFile,
    cardPage.replace(
      '<div id="cartes"',
      '<button type="button" id="activer">Mettre en avant</button><div id="cartes"',
    ),
  );
  fs.appendFileSync(cssFile, '\n.selection { outline: 2px solid navy; }');
  fs.appendFileSync(jsFile, '\n' + block(cards, 'solution').code);
  await openFile();
  await press('Tab', 'Tab', 9);
  await press('Enter', 'Enter', 13, '\r');
  assert.equal(
    await evaluate("getComputedStyle(document.querySelector('#cartes')).outlineWidth"),
    '2px',
  );
  assert.deepEqual(await cardTitles(), extended);
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  fs.writeFileSync(htmlFile, cardPage);

  await navigate(
    'index.html',
    '#module/' + cards + '?parcours=web-javascript&activite=boucle',
    data.modules[cards].title,
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    'document.querySelector(\'[data-activity-id="boucle"] .code-editor\').scrollIntoView({ block: "center", behavior: "instant" })',
  );
  await screenshot('web-javascript-collection-390');

  const objects = 'js-objets';
  await evaluate('document.querySelector(".course-footer__action").click()');
  await wait(
    'location.hash === "#module/js-objets?parcours=web-javascript" && document.querySelector("h1")?.textContent === "Décrire une carte avec un objet"',
  );
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await evaluate(
    'document.querySelector(\'[data-activity-id="collection"] .code-editor\').scrollIntoView({ block: "center", behavior: "instant" })',
  );
  await screenshot('web-javascript-objets-390');

  const objectExample = block(objects, 'exemple').code;
  const objectLoop = block(objects, 'collection').code;
  const lessonConsole = block(objects, 'objet').code;
  assert.deepEqual(
    await evaluate(`(() => {
    const messages = [];
    const console = { log: value => messages.push(value) };
    ${lessonConsole}
    return messages;
  })()`),
    ['Phare', 'Littoral'],
  );

  const places = [
    ['Phare', 'Littoral'],
    ['Pont', 'Rivière'],
    ['Refuge', 'Montagne'],
  ];
  const renderPlaces = async (script, expected) => {
    fs.writeFileSync(jsFile, script);
    await openFile();
    assert.deepEqual(
      await evaluate(`Array.from(document.querySelectorAll('#cartes > article.carte'), card =>
      [card.querySelector('h2').textContent, card.querySelector('h2 + p').textContent])`),
      expected,
    );
  };
  await renderPlaces(objectExample, places.slice(0, 1));
  const withPlaces = (loop) =>
    objectExample.slice(0, objectExample.indexOf('const phare =')) + loop;
  await renderPlaces(withPlaces(objectLoop), places);
  const edited = objectLoop
    .replace("'Rivière'", "'Canal'")
    .replace('const lieux = [', "const lieux = [\n  { titre: 'Dune', categorie: 'Littoral' },");
  await renderPlaces(withPlaces(edited), [
    ['Dune', 'Littoral'],
    places[0],
    ['Pont', 'Canal'],
    places[2],
  ]);
  assert.deepEqual(await collection(), expectedColumn(4));
  console.log(
    'Web examples passed: local HTML, CSS and JavaScript files, responsive layout and keyboard activation.',
  );
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
