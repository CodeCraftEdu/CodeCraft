const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCatalog } = require('../scripts/catalog/load-catalog.cjs');
const { createRouteUrls } = require('../src/student/routes.mjs');
const { studentDom } = require('./helpers/student-dom.cjs');
const data = loadCatalog();
const routes = createRouteUrls(data);

test('fin de cours : résumé avant le bonus replié et navigation contextualisée', (t) => {
  const dom = studentDom(data);
  t.after(() => dom.close());
  dom.navigate('#module/html-titres-paragraphes?parcours=web-debutants');
  const checkpoint = dom.main.querySelector('[data-activity-id=bilan]');
  const bonus = dom.main.querySelector('details.support-card--done');
  const next = dom.main.querySelector('.module-navigation__next');
  assert.equal(checkpoint.querySelector('h3').textContent, 'À retenir');
  assert.equal(bonus.querySelector('summary').textContent, 'Pour aller plus loin');
  assert.equal(bonus.open, false);
  assert.equal(bonus.querySelector('p').textContent, data.modules['html-titres-paragraphes'].bonus);
  assert.ok(
    checkpoint.compareDocumentPosition(bonus) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING,
  );
  assert.ok(bonus.compareDocumentPosition(next) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.match(next.textContent, /^Cours suivant : Listes HTML/);
  assert.equal(next.hash, '#module/html-listes?parcours=web-debutants');
});

test('accueil Python : parties et leçons existantes, autres destinations conservées', () => {
  for (const [domain, pathway, first] of [
    ['robotique', 'robotique-debutants', 'robotique-lumiere'],
  ]) {
    assert.equal(routes.domainEntryUrl(domain), `#module/${first}?parcours=${pathway}`);
  }
  for (const domain of ['python', 'web', 'jeux-video'])
    assert.equal(routes.domainEntryUrl(domain), '#domaine/' + domain);
  const dom = studentDom(data);
  try {
    dom.navigate('#domaine/python');
    assert.equal(dom.window.location.hash, '#domaine/python');
    assert.equal(dom.main.querySelectorAll('.student-library__chapter').length, 4);
    const cards = [
      ...dom.main.querySelectorAll('.student-library__chapter a.student-library__card'),
    ];
    assert.equal(cards.length, 4);
    for (const entry of cards) {
      assert.ok(entry.querySelector('.student-library__art'));
      assert.equal(entry.querySelector('.student-library__count').textContent, '5 leçons');
    }
    assert.deepEqual(
      cards.map((a) => a.hash),
      data.pathways['python-debutants'].chapters.map((chapter) =>
        routes.moduleUrl(chapter.moduleIds[0], 'python-debutants'),
      ),
    );
    for (const domain of ['python', 'jeux-video']) {
      dom.navigate('#domaine/' + domain);
      const courses = dom.main.querySelector('.student-library__courses');
      assert.ok(courses.getAttribute('aria-label'));
      assert.equal(courses.querySelector('details, summary, .student-library__arrow'), null);
      assert.equal(dom.main.querySelector('.student-library__heading'), null);
    }
    dom.navigate('#domaine/web');
    assert.equal(
      dom.main.querySelectorAll('.route-card').length,
      data.domains.web.pathwayIds.length,
    );
    for (const link of dom.main.querySelectorAll('.route-card'))
      assert.match(link.hash, /^#module\/[^?]+\?parcours=/);
  } finally {
    dom.close();
  }
});

test('anciennes routes de parcours : premier cours, contexte conservé et historique remplacé', () => {
  const dom = studentDom(data);
  try {
    const before = dom.window.history.length;
    for (const [id, pathway] of Object.entries(data.pathways)) {
      dom.navigate('#parcours/' + id);
      assert.equal(dom.window.location.hash, routes.pathwayStartUrl(id));
      if (!pathway.books) {
        assert.equal(dom.main.querySelector('.student-library__menu'), null);
        assert.equal(
          dom.main.querySelector('.student-library__back').textContent,
          '← Toutes les leçons',
        );
        assert.equal(
          dom.main.querySelector('.student-library__back').hash,
          routes.domainUrl(pathway.domainId),
        );
      }
      if (pathway.books) {
        assert.equal(dom.main.querySelector('.lesson-title').textContent, pathway.title);
        assert.equal(
          dom.main.querySelectorAll('.recipe-library__volume').length,
          pathway.books.length,
        );
        assert.equal(dom.mediaListeners.size, 1);
        continue;
      }
      assert.equal(
        dom.main.querySelector('.lesson-title').textContent,
        data.modules[pathway.moduleIds[0]].title,
      );
      const parent = dom.main.querySelectorAll('.lesson-breadcrumbs a')[1];
      assert.equal(parent.hash, routes.pathwayStartUrl(id));
      assert.equal(dom.window.history.length, before);
      assert.ok(dom.main.querySelector('.student-library__rail .course-sidebar'));
      assert.equal(
        dom.main.querySelector('.lesson-page .course-overview summary').textContent,
        pathway.navigationMode === 'library' ? 'Utiliser le carnet' : 'Objectif du parcours',
      );
      assert.equal(dom.mediaListeners.size, 1);
    }
    dom.navigate('');
    assert.equal(dom.mediaListeners.size, 1);
    assert.equal(dom.main.querySelector('.course-sidebar'), null);
    assert.equal(dom.window.document.body.dataset.domain, undefined);
    assert.equal(dom.window.document.body.dataset.route, undefined);
  } finally {
    dom.close();
  }
});

test('Web : partie principale en entrée directe et compatibilité des anciens parcours', () => {
  assert.deepEqual(
    data.domains.web.pathwayIds.flatMap((id) => data.pathways[id].moduleIds).sort(),
    Object.keys(data.modules)
      .filter((id) => data.modules[id].domainId === 'web')
      .sort(),
  );
  const dom = studentDom(data);
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  try {
    dom.navigate('#module/html-titres-paragraphes?parcours=python-debutants');
    assert.equal(
      dom.main.querySelectorAll('.lesson-breadcrumbs a')[1].hash,
      routes.pathwayStartUrl('web-html'),
    );
    assert(dom.main.querySelector('.course-sidebar'));
    assert.equal(dom.window.document.body.dataset.domain, 'web');
    dom.navigate('#module/html-parent-enfants?parcours=web-avances&activite=defi');
    assert.equal(
      dom.main.querySelectorAll('.lesson-breadcrumbs a')[1].hash,
      routes.pathwayStartUrl('web-avances'),
    );
    assert.equal(dom.window.document.activeElement.dataset.activityId, 'defi');
    dom.navigate('#module/css-flexbox?parcours=web-mise-en-page&activite=retour-ligne');
    assert.equal(
      dom.window.location.hash,
      '#module/css-flexbox-alignement?parcours=web-mise-en-page&activite=retour-ligne',
    );
    assert.equal(dom.window.document.activeElement.dataset.activityId, 'retour-ligne');
    dom.navigate('#module/css-flexbox?parcours=web-avances&activite=mission&tache=mission-wrap');
    assert.equal(dom.window.document.activeElement.dataset.taskId, 'mission-wrap');
    dom.navigate('#fondations?activite=exemple');
    assert.equal(
      dom.window.location.hash,
      routes.pathwayStartUrl('web-fondations') + '&activite=exemple',
    );
    for (const [last, next] of data.domains.web.pathwayIds
      .slice(0, -1)
      .map((id, index) => [
        data.pathways[id].moduleIds.at(-1),
        data.domains.web.pathwayIds[index + 1],
      ])) {
      dom.navigate('#module/' + last);
      assert.equal(
        dom.main.querySelector('.module-navigation__next').hash,
        routes.pathwayStartUrl(next),
      );
    }
    dom.navigate('#module/python-affichage');
    assert(dom.main.querySelector('.course-sidebar'));
    dom.navigate('#module/inconnu');
    assert.equal(dom.main.querySelector('.course-sidebar'), null);
    assert.equal(dom.mediaListeners.size, 0);
    assert.equal(dom.window.document.body.dataset.domain, undefined);
  } finally {
    dom.close();
  }
});

test('contact : préparer un seul brouillon, conserver les accents et les retours à la ligne', (t) => {
  const { readFileSync } = require('node:fs');
  const { JSDOM } = require('jsdom');
  const { bindGlobals } = require('./helpers/fixtures.cjs');
  const { createContactPage } = require('../src/student/contact.mjs');
  const dom = new JSDOM(readFileSync(require.resolve('../index.html'), 'utf8'));
  const location = { href: '' };
  const restore = bindGlobals({ document: dom.window.document, window: { location } });
  t.after(() => {
    restore();
    dom.window.close();
  });
  const page = createContactPage();
  dom.window.document.body.append(page);
  const form = page.querySelector('form');
  const subject = form.elements.namedItem('subject');
  const message = form.elements.namedItem('message');
  assert.equal(form.checkValidity(), false);
  subject.value = 'CSS & HTML ? #1';
  message.value = '   ';
  form.requestSubmit();
  assert.equal(location.href, '');
  assert.equal(message.validity.customError, true);
  message.value = 'Bonjour,\nUne idée ? &cc=test@example.org + 50 %';
  message.dispatchEvent(new dom.window.Event('input'));
  form.requestSubmit();
  const draft = new URL(location.href);
  assert.equal(draft.protocol, 'mailto:');
  assert.equal(draft.pathname, 'admin.codecraft@gmail.com');
  assert.deepEqual(
    [...draft.searchParams],
    [
      ['subject', subject.value],
      ['body', message.value.replace('\n', '\r\n')],
    ],
  );
  assert.match(page.querySelector('[role="status"]').textContent, /copiez/);
});
