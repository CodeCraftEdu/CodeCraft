const webParts = {
  'web-html': { visual: 'html', tech: 'HTML', symbol: '</>' },
  'web-css': { visual: 'css', tech: 'CSS' },
  'web-mise-en-page': { visual: 'layout', tech: 'CSS · Flexbox' },
  'web-mini-site': { visual: 'site', tech: 'HTML · CSS' },
  'web-javascript': { visual: 'js', tech: 'JavaScript', symbol: '{ }' },
};

const domainIcons = {
  'jeux-video': 'game',
  python: 'python',
  robotique: 'robotique',
  ia: 'ia',
};

const gameEntries = {
  'scratch-debutants': {
    label: 'Découverte',
    title: 'Premiers pas',
    description: 'Découvre les blocs et fais bouger ton personnage.',
    illustration: 'scratch-book-bases.svg',
  },
  'scratch-avances': {
    label: 'Projet guidé',
    title: 'Mission balises',
    description: 'Construis un jeu avec des balises, des obstacles et des vies.',
    illustration: 'scratch-book-plateforme.svg',
  },
  'scratch-recettes': {
    label: 'Bibliothèque',
    title: 'Recettes Scratch',
    description: 'Choisis un livre et ajoute une mécanique à ton jeu.',
    illustration: 'scratch-book-interface.svg',
  },
  'gdevelop-debutants': {
    label: 'Découverte',
    title: 'GDevelop',
    description: 'Crée tes premiers jeux avec des événements et des actions.',
    visual: 'site',
  },
};

function decorative(element, className, text) {
  const node = element('span', className, text);
  node.setAttribute('aria-hidden', 'true');
  return node;
}

// Même présentation horizontale pour les liens de parcours et de parties.
function fillLibraryCard(
  entry,
  { visual, symbol, illustration, label, count, unit = 'module', tech, showArrow = true },
  element,
) {
  const art = decorative(element, 'student-library__art');
  if (visual) art.append(decorative(element, 'student-library__drawing', symbol));
  else {
    const image = element('img', 'student-library__illustration');
    image.src = 'images/' + illustration;
    image.alt = '';
    art.append(image);
  }
  const copy = element('span', 'student-library__copy');
  if (label) copy.append(element('span', 'student-library__part', label));
  copy.append(...entry.children);
  const meta = element('span', 'student-library__meta');
  meta.append(
    element('span', 'student-library__count', count + ' ' + unit + (count === 1 ? '' : 's')),
  );
  if (tech) meta.append(element('span', 'student-library__tech', tech));
  entry.classList.add('student-library__card');
  if (visual) entry.classList.add('student-library__card--' + visual);
  entry.append(art, copy, meta);
  if (showArrow) entry.append(decorative(element, 'student-library__arrow'));
  else entry.classList.add('student-library__card--no-arrow');
}

export function createLibrarySidebar({
  data,
  active,
  element,
  link,
  routes,
  current = 'page',
  courseMenu = null,
}) {
  const icon = (name) => {
    const image = element('img', 'student-library__icon');
    image.src = 'images/home-icon-' + name + '.svg';
    image.alt = '';
    image.width = 24;
    image.height = 24;
    return image;
  };

  const sidebar = element('aside', 'student-library__rail');
  sidebar.id = 'student-sidebar';
  const header = element('header', 'page-header page-header--compact');
  const brand = link(data.site.name, '#', 'brand');
  brand.prepend(icon('web'));
  header.append(brand);
  sidebar.append(header);
  if (courseMenu) {
    sidebar.classList.add('student-library__rail--course');
    sidebar.append(
      link('← Toutes les leçons', routes.domainUrl(active), 'student-library__back'),
      courseMenu,
    );
    return sidebar;
  }
  const menu = element('nav', 'student-library__menu');
  menu.setAttribute('aria-label', 'Navigation principale');
  const home = link('Accueil', '#', 'student-library__nav-link');
  if (!active) home.setAttribute('aria-current', 'page');
  home.prepend(decorative(element, 'student-library__icon student-library__icon--home'));
  menu.append(home);
  for (const [id, domain] of Object.entries(data.domains)) {
    const entry = link(domain.title, routes.domainEntryUrl(id), 'student-library__nav-link');
    if (id === active) entry.setAttribute('aria-current', current);
    entry.prepend(
      id === 'web'
        ? decorative(element, 'student-library__icon student-library__icon--screen')
        : icon(domainIcons[id] || 'web'),
    );
    menu.append(entry);
  }
  const contact = link('Contact', '#contact', 'student-library__nav-link');
  contact.prepend(decorative(element, 'student-library__icon student-library__icon--mail'));
  if (active === 'contact') contact.setAttribute('aria-current', 'page');
  menu.append(contact);
  sidebar.append(menu);
  return sidebar;
}

export function createDomainLibrary({ data, domainId, home, element, card, routes }) {
  const domain = data.domains[domainId];
  const isWeb = domainId === 'web';
  const isGame = domainId === 'jeux-video';
  const { moduleUrl, pathwayStartUrl } = routes;
  const showHeading = domainId !== 'python' && !isGame;
  const heading = element('h2', 'student-library__heading', 'Cours');
  heading.id = 'library-course-title';
  heading.prepend(decorative(element, 'student-library__book'));
  const navigation = element('nav', 'student-library__courses');
  if (showHeading) navigation.setAttribute('aria-labelledby', heading.id);
  else {
    navigation.setAttribute('aria-label', domain.title);
    navigation.classList.add('student-library__courses--direct');
  }
  const entries = [];
  if (domainId === 'python') {
    for (const id of domain.pathwayIds) {
      const pathway = data.pathways[id];
      for (const [index, chapter] of (pathway.chapters || []).entries()) {
        const item = element('li', 'student-library__item');
        const section = element('div', 'student-library__chapter');
        const entry = card(
          chapter.title,
          chapter.description,
          moduleUrl(chapter.moduleIds[0], id),
          pathway.theme,
        );
        fillLibraryCard(
          entry,
          {
            visual: 'python',
            symbol: ['>_', '< >', '↻', 'f(x)'][index % 4],
            label: 'Partie ' + (index + 1),
            count: chapter.moduleIds.length,
            unit: 'leçon',
            showArrow: false,
          },
          element,
        );
        section.append(entry);
        item.append(section);
        entries.push(item);
      }
    }
  }
  for (const [index, id] of domain.pathwayIds.entries()) {
    if (domainId === 'python' && data.pathways[id].chapters?.length) continue;
    const pathway = data.pathways[id];
    const game = isGame && gameEntries[id];
    const { visual, tech, symbol } = webParts[id] || game || {};
    const entry = card(
      game?.title || pathway.title,
      game?.description || pathway.objective,
      pathwayStartUrl(id),
      pathway.theme,
    );
    fillLibraryCard(
      entry,
      {
        visual,
        tech,
        symbol,
        illustration: game?.illustration || 'home-' + (domainIcons[domainId] || 'web') + '.svg',
        label: isWeb ? 'Partie ' + (index + 1) : game?.label,
        count: pathway.moduleIds.length,
        unit: pathway.books ? 'recette' : 'module',
        showArrow: !isGame && domainId !== 'python',
      },
      element,
    );
    const item = element('li', 'student-library__item');
    item.append(entry);
    entries.push(item);
  }
  const diagnostics = (domain.diagnosticModuleIds || []).map((id) => {
    const module = data.modules[id];
    const item = element('li', 'student-library__item');
    item.append(card(module.title, module.objective, moduleUrl(id), module.theme));
    return item;
  });
  function addList(items, title) {
    if (!items.length) return;
    const list = element('ul', 'student-library__list');
    list.append(...items);
    if (title) {
      const section = element('section', 'student-library__group');
      section.append(element('h3', 'student-library__group-heading', title), list);
      navigation.append(section);
    } else navigation.append(list);
  }
  if (isGame) {
    addList(
      entries.filter((_, index) => domain.pathwayIds[index].startsWith('scratch-')),
      'Scratch',
    );
    addList(
      [
        ...entries.filter((_, index) => !domain.pathwayIds[index].startsWith('scratch-')),
        ...diagnostics,
      ],
      'Autres parcours',
    );
  } else addList([...entries, ...diagnostics]);
  const content = element('div', 'student-library__content');
  if (!home) {
    const banner = element('header', 'domain-banner student-library__banner');
    banner.append(element('h1', '', domain.title), element('p', '', domain.homeDescription));
    content.append(banner);
  }
  if (showHeading) content.append(heading);
  content.append(navigation);
  return content;
}
