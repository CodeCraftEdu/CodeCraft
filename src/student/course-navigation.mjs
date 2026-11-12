export function createCourseOverview(sequence, element) {
  const overview = element('details', 'course-overview');
  overview.append(
    element(
      'summary',
      '',
      sequence.navigationMode === 'library' ? 'Utiliser le carnet' : 'Objectif du parcours',
    ),
    element('p', '', sequence.objective),
  );
  return overview;
}

export function createCourseNavigation(
  sequence,
  sequenceId,
  currentId,
  { data, element, link, moduleUrl, studentTitle },
) {
  const sidebar = element('aside', 'course-sidebar');
  const library = sequence.navigationMode === 'library';
  const toggle = element('button', 'course-sidebar__toggle', library ? 'Les recettes' : 'Sommaire');
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', 'course-contents');
  const contents = element('nav', 'course-sidebar__contents');
  contents.id = 'course-contents';
  contents.setAttribute('aria-label', library ? 'Carnet de recettes' : 'Sommaire du parcours');
  const grouped = new Set();
  function addModules(ids, title, part) {
    if (!ids.length) return;
    const group = element(title ? 'details' : 'div', 'course-sidebar__group');
    if (title) {
      group.open = ids.includes(currentId);
      const summary = element('summary', 'course-sidebar__chapter');
      if (part) summary.append(element('span', 'course-sidebar__part', part));
      summary.append(element('span', '', title));
      group.append(summary);
    }
    const list = element('ol', 'course-sidebar__list');
    ids.forEach((moduleId) => {
      grouped.add(moduleId);
      const row = element('li');
      const entry = link('', moduleUrl(moduleId, sequenceId), 'course-sidebar__link');
      entry.append(element('span', '', studentTitle(data.modules[moduleId].title)));
      if (moduleId === currentId) entry.setAttribute('aria-current', 'page');
      row.append(entry);
      list.append(row);
    });
    group.append(list);
    contents.append(group);
  }
  (sequence.chapters || sequence.stages || []).forEach((stage, index) => {
    addModules(
      sequence.moduleIds.filter(
        (moduleId) => stage.moduleIds.includes(moduleId) && !grouped.has(moduleId),
      ),
      stage.title,
      sequence.chapters ? 'Partie ' + (index + 1) : '',
    );
  });
  addModules(sequence.moduleIds.filter((moduleId) => !grouped.has(moduleId)));
  sidebar.append(element('h2', 'course-sidebar__heading', 'Table des matières'));
  sidebar.append(toggle, contents);
  const desktop = window.matchMedia('(min-width: 961px)');
  let expanded = false;
  function sync() {
    contents.hidden = !desktop.matches && !expanded;
    toggle.setAttribute('aria-expanded', String(!contents.hidden));
  }
  toggle.addEventListener('click', () => {
    expanded = !expanded;
    sync();
  });
  desktop.addEventListener('change', sync);
  const dispose = () => desktop.removeEventListener('change', sync);
  sync();
  // Garder la leçon active dans la fenêtre du sommaire sans déplacer le cours.
  if (desktop.matches)
    requestAnimationFrame(() => {
      if (!contents.isConnected) return;
      const active = contents.querySelector('[aria-current="page"]');
      if (active) {
        const bounds = contents.getBoundingClientRect();
        const current = active.getBoundingClientRect();
        if (current.bottom > bounds.bottom || current.top < bounds.top) {
          contents.scrollTop += current.top - bounds.top - contents.clientHeight / 2;
        }
      }
    });
  return { node: sidebar, dispose };
}
