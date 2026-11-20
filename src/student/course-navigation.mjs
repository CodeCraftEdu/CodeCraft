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
  const sidebar = element('div', 'course-sidebar');
  const library = sequence.navigationMode === 'library';
  const contents = element('nav', 'course-sidebar__contents');
  contents.id = 'course-contents';
  contents.setAttribute('aria-label', library ? 'Carnet de recettes' : 'Sommaire du parcours');
  const grouped = new Set();
  function addModules(
    ids,
    { title, part, context = sequenceId, chapters, parent = contents } = {},
  ) {
    if (!ids.length) return;
    const group = element(title ? 'details' : 'div', 'course-sidebar__group');
    if (title) {
      group.open = ids.includes(currentId);
      const summary = element('summary', 'course-sidebar__chapter');
      if (part) summary.append(element('span', 'course-sidebar__part', part));
      summary.append(element('span', '', title));
      group.append(summary);
    }
    for (const chapter of chapters || []) {
      addModules(
        ids.filter((moduleId) => chapter.moduleIds.includes(moduleId) && !grouped.has(moduleId)),
        { title: chapter.title, context, parent: group },
      );
    }
    const list = element('ol', 'course-sidebar__list');
    const remaining = ids.filter((moduleId) => !grouped.has(moduleId));
    remaining.forEach((moduleId) => {
      grouped.add(moduleId);
      const row = element('li');
      const entry = link('', moduleUrl(moduleId, context), 'course-sidebar__link');
      entry.append(element('span', '', studentTitle(data.modules[moduleId].title)));
      if (moduleId === currentId) entry.setAttribute('aria-current', 'page');
      row.append(entry);
      list.append(row);
    });
    if (remaining.length) group.append(list);
    parent.append(group);
  }
  (sequence.chapters || sequence.stages || []).forEach((stage, index) => {
    addModules(
      sequence.moduleIds.filter(
        (moduleId) => stage.moduleIds.includes(moduleId) && !grouped.has(moduleId),
      ),
      {
        title: stage.title,
        part: sequence.chapters ? 'Partie ' + (index + 1) : '',
        context: stage.sequenceId,
        chapters: stage.chapters,
      },
    );
  });
  addModules(sequence.moduleIds.filter((moduleId) => !grouped.has(moduleId)));
  sidebar.append(element('h2', 'course-sidebar__heading', 'Table des matières'));
  sidebar.append(contents);
  return { node: sidebar };
}
