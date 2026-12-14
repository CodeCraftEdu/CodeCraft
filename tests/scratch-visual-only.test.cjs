const test = require('node:test');
const assert = require('node:assert/strict');
const { studentDom } = require('./helpers/student-dom.cjs');

test('Scratch illustré : pas de doublon en pseudo-code, explications et autres codes conservés', () => {
  const dom = studentDom();
  try {
    const block = {
      type: 'lesson',
      id: 'exemple',
      title: 'Exemple',
      code: 'NE PAS AFFICHER',
      shortSteps: ['Observer'],
      paragraphs: ['Repère les blocs.'],
      visualScript: {
        caption: 'Script',
        blocks: [
          { category: 'events', label: 'Départ', parts: [{ flag: true }], explanation: 'Au clic' },
        ],
      },
    };
    const preview = dom.blocks.createBlock(block, 'scratch-pilotage');
    assert(preview.querySelector('.scratch-script'));
    assert.equal(preview.querySelector('.code-editor'), null);
    assert(!preview.textContent.includes('NE PAS AFFICHER'));
    assert.equal(
      preview.querySelector('.scratch-explanations summary').textContent,
      'Explications et repères supplémentaires',
    );
    assert.equal(preview.querySelector('.scratch-explanations p').textContent, 'Repère les blocs.');
    const code = dom.blocks.createBlock(
      { type: 'lesson', title: 'Python', code: 'print("Bonjour")' },
      'python-affichage',
    );
    assert.equal(code.querySelector('code').textContent, 'print("Bonjour")');
  } finally {
    dom.close();
  }
});

test('Scratch illustré : blocs de valeur distincts des saisies, légendes utiles uniquement', () => {
  const dom = studentDom();
  try {
    const preview = dom.blocks.createBlock(
      {
        type: 'lesson',
        title: 'Comparer',
        visualScript: {
          caption: 'Valeurs',
          blocks: [
            {
              category: 'control',
              label: 'Contrôle',
              parts: [
                {
                  condition: [{ reporter: 'score', category: 'variables' }, ' > ', { value: '5' }],
                  operator: true,
                },
              ],
            },
          ],
        },
      },
      'scratch-niveaux-etats',
    );
    assert.equal(
      preview.querySelector('.scratch-script__reporter--variables').textContent,
      'score',
    );
    assert.equal(preview.querySelector('.scratch-script__value').textContent, '5');
    assert.equal(preview.querySelector('.scratch-script__explanations'), null);
    assert(preview.querySelector('.scratch-script__layout--single'));
    const explained = dom.blocks.createBlock(
      {
        type: 'lesson',
        title: 'Départ',
        visualScript: {
          caption: 'Script',
          blocks: [
            {
              category: 'events',
              label: 'Événements',
              parts: [{ flag: true }],
              explanation: 'Au drapeau',
            },
            { category: 'looks', label: 'Apparence', parts: ['montrer'] },
          ],
        },
      },
      'scratch-pilotage',
    );
    assert.equal(explained.querySelectorAll('.scratch-script__explanations li').length, 1);
    assert.equal(explained.querySelector('.scratch-script__category').textContent, 'Événements');
    assert(explained.querySelector('.scratch-script__category-name--events'));
    const mixed = dom.blocks.createBlock(
      {
        type: 'lesson',
        title: 'Deux catégories',
        visualScript: {
          caption: 'Condition',
          blocks: [
            {
              category: 'control',
              label: 'Contrôle + Opérateurs',
              parts: ['si'],
              explanation: 'Teste une comparaison.',
            },
          ],
        },
      },
      'scratch-pilotage',
    );
    assert.equal(
      mixed.querySelector('.scratch-script__category').textContent,
      'Contrôle + Opérateurs',
    );
    assert.equal(
      mixed.querySelector('.scratch-script__category-name--control').textContent,
      'Contrôle',
    );
    assert.equal(
      mixed.querySelector('.scratch-script__category-name--operators').textContent,
      'Opérateurs',
    );
  } finally {
    dom.close();
  }
});

test('Scratch : voir chaque indice sous sa panne, retrouver les tâches par leur ancienne URL', (t) => {
  const dom = studentDom();
  t.after(() => dom.close());
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  dom.navigate(
    '#module/scratch-debogage?parcours=scratch-debutants&activite=autonomie&tache=seuil-trois',
  );
  assert.equal(dom.window.document.activeElement.dataset.taskId, 'seuil-trois');
  const tasks = dom.main.querySelector('[data-activity-id=autonomie]');
  assert.deepEqual(
    [...tasks.querySelectorAll('[data-activity-id]')].map((el) => el.dataset.activityId),
    ['score', 'test-score', 'seuil', 'test-seuil'],
  );
  for (const name of ['score-fixe', 'seuil-trois']) {
    const row = tasks.querySelector('[data-task-id="' + name + '"]');
    assert.equal(row.querySelectorAll('details').length, 1);
    assert.equal(row.closest('details'), null);
  }
  for (const id of ['mini-jeu', 'projet-personnel']) {
    const url = '#module/scratch-' + id + '?parcours=scratch-debutants';
    dom.navigate(url);
    assert.equal(dom.main.querySelector('[data-activity-id=guide]').closest('details').open, false);
    assert.equal(dom.main.querySelector('[data-activity-id=autonomie]').closest('details'), null);
    dom.navigate(url + '&activite=verification');
    assert.equal(
      dom.main.querySelector('[data-activity-id=verification]').closest('details').open,
      true,
    );
  }
});
