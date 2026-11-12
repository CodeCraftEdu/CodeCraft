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
  'minecraft-algorithmes': {
    label: 'Code.org',
    title: 'Minecraft',
    description: 'Résous des défis de déplacement, de construction et d’automatisation.',
    illustration: 'minecraft-reperes.svg',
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

export function createLibrarySidebar({ data, active, element, link, routes, current = 'page' }) {
  const icon = (name) => {
    const image = element('img', 'student-library__icon');
    image.src = 'images/home-icon-' + name + '.svg';
    image.alt = '';
    image.width = 24;
    image.height = 24;
    return image;
  };

  const sidebar = element('div', 'student-library__rail');
  const header = element('header', 'page-header page-header--compact');
  const brand = link(data.site.name, '#', 'brand');
  brand.prepend(icon('web'));
  header.append(brand);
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
  sidebar.append(header, menu);
  return sidebar;
}

export function createDomainLibrary({ data, domainId, home, element, card, routes }) {
  const domain = data.domains[domainId];
  const isWeb = domainId === 'web';
  const isGame = domainId === 'jeux-video';
  const { moduleUrl, pathwayStartUrl } = routes;
  const heading = element('h2', 'student-library__heading', 'Cours');
  heading.id = 'library-course-title';
  heading.prepend(decorative(element, 'student-library__book'));
  const navigation = element('nav', 'student-library__courses');
  navigation.setAttribute('aria-labelledby', heading.id);
  const entries = [];
  for (const [index, id] of domain.pathwayIds.entries()) {
    const pathway = data.pathways[id];
    const game = isGame && gameEntries[id];
    const { visual, tech, symbol } = webParts[id] || game || {};
    const entry = card(
      game?.title || pathway.title,
      game?.description || pathway.objective,
      pathwayStartUrl(id),
      pathway.theme,
    );
    const art = decorative(element, 'student-library__art');
    if (visual) art.append(decorative(element, 'student-library__drawing', symbol));
    else {
      const illustration = element('img', 'student-library__illustration');
      illustration.src =
        'images/' + (game?.illustration || 'home-' + (domainIcons[domainId] || 'web') + '.svg');
      illustration.alt = '';
      art.append(illustration);
    }
    const copy = element('span', 'student-library__copy');
    const label = isWeb ? 'Partie ' + (index + 1) : game?.label;
    if (label) copy.append(element('span', 'student-library__part', label));
    copy.append(...entry.children);
    const meta = element('span', 'student-library__meta');
    const count = pathway.moduleIds.length;
    const unit = pathway.books ? 'recette' : 'module';
    meta.append(
      element('span', 'student-library__count', count + ' ' + unit + (count === 1 ? '' : 's')),
    );
    if (tech) meta.append(element('span', 'student-library__tech', tech));
    entry.classList.add('student-library__card');
    if (visual) entry.classList.add('student-library__card--' + visual);
    entry.append(art, copy, meta, decorative(element, 'student-library__arrow'));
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
  content.append(heading, navigation);
  return content;
}
