import { createCourseNavigation, createCourseOverview } from './course-navigation.mjs';
import { createContactPage } from './contact.mjs';
import { createSupportPanel } from './support.mjs';
import { createAiSources } from './ai-support.mjs';
import { createRecipeBook } from './recipe-book.mjs';
import { bookRecipeIds, createRecipeLibrary } from './recipe-library.mjs';
import { createDomainLibrary, createLibrarySidebar } from './student-library.mjs';
import { mountStudentSidebar } from './student-sidebar.mjs';

export function createRouter({
  data,
  pedagogy,
  main,
  demoCleanups,
  element,
  studentTitle,
  setInlineText,
  link,
  createBlock,
  routes,
}) {
  const { moduleUrl, pathwayStartUrl, singlePathway, domainEntryUrl, domainUrl } = routes;
  const own = (collection, id) =>
    Object.prototype.hasOwnProperty.call(collection, id) ? collection[id] : null;

  function start(title, theme, compact = true, domainId = null) {
    while (demoCleanups.length) demoCleanups.pop()();
    main.classList.remove('site-shell--student-library');
    delete document.body.dataset.lessonLayout;
    document.title = title + ' : ' + data.site.name;
    if (theme) document.body.dataset.route = theme;
    else delete document.body.dataset.route;
    if (domainId) document.body.dataset.domain = domainId;
    else delete document.body.dataset.domain;
    main.replaceChildren();
    main.classList.toggle('home-page', !compact);
    document.body.classList.toggle('student-home', !compact);
    const header = element('header', compact ? 'page-header page-header--compact' : 'page-header');
    const brand = link(data.site.name, '#', 'brand');
    if (compact) header.append(brand);
    else {
      header.classList.add('home-header');
      const copy = element('div', 'home-header__copy');
      const heading = element('h1', 'home-title');
      heading.append(element('span', 'brand', data.site.name));
      copy.append(heading, element('p', 'home-intro', data.site.homeIntro));
      header.append(copy);
    }
    main.append(header);
    return header;
  }

  function card(title, description, href, theme) {
    const node = link('', href, 'route-card route-card--' + (theme || 'fondations'));
    node.append(element('span', 'route-card-title', title));
    node.append(element('span', 'route-card-description', description));
    return node;
  }

  function mountLibrary(content, active = null, courseMenu = null, current = 'page') {
    main.classList.add('site-shell--student-library');
    const sidebar = createLibrarySidebar({
      data,
      active,
      element,
      link,
      routes,
      current,
      courseMenu,
    });
    demoCleanups.push(mountStudentSidebar({ main, sidebar, content, element }));
  }

  function renderDomain(id, home = false) {
    const domain = data.domains[id];
    if (!home && id !== 'python' && singlePathway(domain))
      return renderPathway(domain.pathwayIds[0]);
    const header = start(home ? data.site.subtitle : domain.title, null, !home, home ? null : id);
    const content = createDomainLibrary({ data, domainId: id, home, element, link, card, routes });
    if (home) content.prepend(header);
    mountLibrary(content, home ? null : id);
  }

  function renderHome() {
    const domains = Object.keys(data.domains);
    if (domains.length === 1) return renderDomain(domains[0], true);
    const header = start(data.site.subtitle, null, false);
    const content = element('div', 'student-library__content');
    content.append(header, element('h2', 'home-choice', data.site.homeChoiceLabel));
    const navigation = element('nav', 'route-grid home-domains');
    navigation.setAttribute('aria-label', 'Choisir un domaine');
    const homeVisuals = {
      'jeux-video': { name: 'game', tag: 'Scratch · GDevelop' },
      python: { name: 'python', tag: 'Thonny' },
      web: { name: 'web', tag: 'HTML · CSS' },
      robotique: { name: 'robotique', tag: 'Circuits virtuels' },
      ia: { name: 'ia', tag: 'Expériences interactives' },
    };
    domains.forEach((id) => {
      const domain = data.domains[id];
      const visual = homeVisuals[id] || homeVisuals.web;
      const entry = card(
        domain.title,
        domain.homeDescription || 'Découvrir les parcours',
        domainEntryUrl(id),
      );
      entry.classList.add('home-domain', 'home-domain--' + visual.name);
      const top = element('span', 'home-domain__top');
      top.setAttribute('aria-hidden', 'true');
      const scene = element('img', 'home-domain__scene');
      scene.src = 'images/home-' + visual.name + '.svg';
      scene.alt = '';
      scene.width = 400;
      scene.height = 108;
      top.append(scene);
      const pictogram = element('img', 'home-domain__pictogram');
      pictogram.src = scene.src.replace('/home-', '/home-icon-');
      pictogram.alt = '';
      pictogram.width = 40;
      pictogram.height = 30;
      top.append(pictogram);
      entry.prepend(top);
      entry
        .querySelector('.route-card-title')
        .after(element('span', 'home-domain__tag', visual.tag));
      entry.append(
        element(
          'span',
          'home-domain__action',
          id === 'python'
            ? 'Voir les leçons →'
            : singlePathway(domain)
              ? 'Commencer le parcours →'
              : 'Choisir un parcours →',
        ),
      );
      navigation.append(entry);
    });
    content.append(navigation);
    mountLibrary(content);
  }

  function intro(title, objective, codepen = false, tool = null) {
    const header = element('header', 'lesson-intro');
    header.append(element('h1', 'lesson-title', title));
    header.append(element('h2', 'objective-label', 'Objectif'));
    header.append(element('p', 'objective', objective));
    if (codepen) {
      const button = link(
        tool ? tool.label : data.site.codepenLabel,
        tool ? tool.url : data.site.codepenUrl,
        'button button--primary',
      );
      button.target = '_blank';
      button.rel = 'noopener noreferrer';
      header.append(button);
    }
    return header;
  }

  function renderPathway(id, bookId, query) {
    const pathway = data.pathways[id];
    if (pathway.books) {
      const book = pathway.books.find((item) => item.id === bookId);
      if (book) return renderModule(book.moduleIds[0], id, bookId, true);
      start(pathway.title, pathway.theme, true, pathway.domainId);
      const libraryUrl = pathwayStartUrl(id);
      const content = element('div', 'student-library__content');
      content.append(
        createRecipeLibrary({ pathway, url: (id) => libraryUrl + '?livre=' + id, element, link }),
      );
      mountLibrary(content, pathway.domainId, null, 'location');
      return;
    }
    // Compatibilité des anciens liens : remplacer la route sans ajouter un écran à l'historique.
    const target = new URLSearchParams();
    for (const key of ['activite', 'tache']) {
      if (query?.has(key)) target.set(key, query.get(key));
    }
    history.replaceState(null, '', pathwayStartUrl(id) + (target.size ? '&' + target : ''));
    renderModule(pathway.moduleIds[0], id);
  }

  function renderModule(id, requestedPathway, bookId, openCover = false) {
    const item = data.modules[id];
    const candidate = own(data.pathways, requestedPathway);
    // Une URL partagée peut contenir un contexte périmé : ne conserver que celui
    // qui appartient réellement au module pour le fil d'Ariane et la navigation.
    const explicitPathway =
      candidate && candidate.domainId === item.domainId && candidate.moduleIds.includes(id)
        ? requestedPathway
        : null;
    const webPartIds = item.domainId === 'web' ? data.domains.web.pathwayIds : [];
    const contextId =
      explicitPathway || webPartIds.find((partId) => data.pathways[partId].moduleIds.includes(id));
    const pathway = own(data.pathways, contextId);
    const containing = Object.entries(data.pathways).filter(
      ([, value]) => value.domainId === item.domainId && value.moduleIds.includes(id),
    );
    // Une entrée directe peut retrouver son étape, mais pas choisir arbitrairement
    // entre plusieurs parcours contenant la même leçon.
    const sequenceId = pathway ? contextId : containing.length === 1 ? containing[0][0] : null;
    const sequence = sequenceId ? data.pathways[sequenceId] : null;
    const book =
      sequence?.books?.find((book) => book.id === bookId && bookRecipeIds(book).includes(id)) ||
      sequence?.books?.find((book) => book.moduleIds.includes(id));
    const stagePosition = pedagogy.pathwayStage(id, sequence);
    const showCover = book && (openCover || bookId === 'couverture');
    start(
      showCover ? book.title : item.title,
      pathway ? pathway.theme : item.theme,
      true,
      item.domainId,
    );
    document.body.dataset.lessonLayout = 'standard';
    const article = element('article', 'lesson-page');
    const aiChapter = item.blocks.some(
      (block) => block.aiExperience || block.aiDiscovery || block.aiTraining,
    );
    if (aiChapter) article.classList.add('lesson-page--ai');
    let aiSources;
    if (item.presentation === 'workshop') article.classList.add('lesson-page--workshop');
    if (item.presentation === 'recipe') article.classList.add('lesson-page--recipe');
    const back = element('nav', 'library-links');
    back.setAttribute('aria-label', 'Fil d’Ariane');
    {
      back.classList.add('lesson-breadcrumbs');
      const trail = element('ol', 'lesson-breadcrumbs__list');
      const domain = element('li');
      domain.append(
        link(data.domains[item.domainId].title, domainUrl(item.domainId), 'lesson-text-link'),
      );
      trail.append(domain);
      if (pathway || book) {
        const parent = element('li');
        parent.append(link(sequence.title, pathwayStartUrl(sequenceId), 'lesson-text-link'));
        trail.append(parent);
      }
      const current = element(
        'li',
        'lesson-breadcrumbs__current',
        showCover ? book.title : item.title,
      );
      current.setAttribute('aria-current', 'page');
      trail.append(current);
      back.append(trail);
    }
    if (book) {
      const view = createRecipeBook({
        book,
        currentId: id,
        openCover: showCover,
        libraryUrl: pathwayStartUrl(sequenceId),
        data,
        element,
        link,
        createBlock,
        recipeUrl: (id) => moduleUrl(id, sequenceId) + '&livre=' + book.id,
        onRecipeChange: (selectedId) => {
          main.querySelector('.lesson-breadcrumbs__current').textContent =
            data.modules[selectedId].title;
        },
      });
      demoCleanups.push(view.dispose);
      const content = element('div', 'student-library__content student-library__content--book');
      content.append(back, view.node);
      mountLibrary(content, item.domainId, null, 'location');
      return;
    }
    article.append(back);
    if (stagePosition) {
      const { stage, number, position, total } = stagePosition;
      article.append(
        element(
          'p',
          'lesson-stage-location',
          'Étape ' +
            number +
            ' · ' +
            stage.title +
            (stage.upcoming ? ' : Leçon disponible' : ' : Module ' + position + ' sur ' + total),
        ),
      );
    }
    if (item.presentation === 'recipe') {
      article.append(element('h1', 'lesson-title', item.title));
    } else article.append(intro(item.title, item.objective));
    if (sequence) article.append(createCourseOverview(sequence, element));
    // Le téléchargement de Thonny n'est utile qu'à l'installation. Scratch et
    // CodePen restent accessibles là où ils constituent l'environnement de travail.
    const showTool =
      item.showTool !== false &&
      (Boolean(item.tool) ||
        item.domainId === 'jeux-video' ||
        id === 'python-thonny' ||
        item.domainId === 'web');
    const preparationBlock = item.blocks.find(
      (block) =>
        block.type === 'callout' &&
        (block.id === 'preparer' || block.title.startsWith('Avant de commencer')),
    );
    let preparation = null;
    if (preparationBlock) {
      preparation = createBlock(preparationBlock, id);
      preparation.classList.add('lesson-preparation');
      if (!item.prerequisitesInContent) {
        const prerequisites = pedagogy.prerequisites(item);
        const list = prerequisites.querySelector('ul');
        if (list?.childElementCount) {
          [...list.children].forEach((row, index) => {
            setInlineText(row, item.prerequisiteSkills[index].expectation);
          });
          preparation.append(list);
        }
      }
      article.append(preparation);
    } else if (!item.prerequisitesInContent) {
      preparation = pedagogy.prerequisites(item);
      preparation.classList.add('lesson-preparation');
      preparation.querySelector('.section-title').textContent =
        item.prerequisiteSkills?.length === 0 ? 'Pour travailler' : 'Avant de commencer';
      preparation.querySelector('.section-intro').remove();
      const list = preparation.querySelector('ul');
      if (list) {
        [...list.children].forEach((row, index) => {
          setInlineText(row, item.prerequisiteSkills[index].expectation);
        });
        if (!list.childElementCount) list.remove();
      }
      article.append(preparation);
    }
    const toolLink = showTool
      ? link(
          item.tool?.label || data.site.codepenLabel,
          item.tool?.url || data.site.codepenUrl,
          'lesson-text-link lesson-tool-link',
        )
      : null;
    if (toolLink) {
      toolLink.append(' ↗');
      toolLink.target = '_blank';
      toolLink.rel = 'noopener noreferrer';
    }
    const scratchProject = pedagogy.scratchProject(item);
    const practice = item.blocks.find(
      (block) => block.id === 'scratch-pratique' || block.id === 'gdevelop-pratique',
    );
    if (scratchProject && !practice) article.append(scratchProject);
    item.blocks.forEach((block) => {
      if (block === preparationBlock) return;
      if (aiChapter && block.id === 'sources') {
        aiSources = createAiSources(block, { element, createBlock, routeId: id });
        return;
      }
      const rendered = createBlock(block, id);
      if (block === practice) {
        const firstStep = rendered.querySelector(':scope > [data-activity-id]');
        const reference = rendered.querySelector('[data-activity-id="reference-complete"]');
        if (toolLink) {
          if (reference) reference.append(toolLink);
          else rendered.insertBefore(toolLink, firstStep);
        }
        if (scratchProject) {
          scratchProject.className = 'lesson-step-part';
          const heading = scratchProject.querySelector('h2');
          heading.replaceWith(element('h3', 'subheading', heading.textContent));
          if (id === 'scratch-pilotage' || id === 'scratch-projet-personnel') {
            const alternative = element('details', 'hint');
            alternative.append(
              element('summary', '', 'Utiliser la base Chat et Cible (facultatif)'),
              scratchProject,
            );
            rendered.insertBefore(alternative, firstStep);
          } else rendered.insertBefore(scratchProject, firstStep);
        }
      }
      article.append(rendered);
    });
    if (toolLink && !practice) {
      if (preparation) {
        const illustration = preparation.querySelector('.lesson-illustration');
        if (illustration) illustration.before(toolLink);
        else preparation.append(toolLink);
      } else article.querySelector('.lesson-intro').after(toolLink);
    }
    let criteria;
    if (item.masteryCriteria?.length && !article.querySelector('[data-activity-id="bilan"]')) {
      criteria = element('section', 'lesson-checkpoint');
      criteria.setAttribute('aria-labelledby', 'lesson-checkpoint-title');
      criteria.dataset.activityId = 'bilan';
      criteria.tabIndex = -1;
      const heading = element('h2', 'lesson-checkpoint__title', 'À retenir');
      heading.id = 'lesson-checkpoint-title';
      const points = element('ul', 'lesson-checkpoint__list');
      item.masteryCriteria.forEach((text) => points.append(element('li', '', text)));
      criteria.append(heading, points);
    }
    // Les orientations restent dans les données et le guide professeur.
    if (criteria) article.append(criteria);
    if (aiSources) article.append(aiSources);
    const specificSupport = createSupportPanel(item, element);
    if (specificSupport) article.append(specificSupport);
    if (stagePosition?.isLast && !stagePosition.stage.upcoming)
      article.append(
        element(
          'p',
          'lesson-stage-pause',
          stagePosition.stage.endMessage ||
            'Fin de l’étape ' +
              stagePosition.number +
              (stagePosition.stage.projectBlockId
                ? ' : conserve ton mini-projet : tu pourras le reprendre à la prochaine étape.'
                : ' : un bon moment pour faire une pause et reprendre ton projet avec une modification personnelle.'),
        ),
      );
    const navigation = element('nav', 'module-navigation module-navigation--lesson');
    let nextCourse = null;
    navigation.setAttribute('aria-label', 'Navigation entre modules');
    if (sequence && sequence.navigationMode !== 'library') {
      const position = sequence.moduleIds.indexOf(id);
      const partIndex = webPartIds.indexOf(sequenceId);
      const previousPart = partIndex > 0 ? webPartIds[partIndex - 1] : null;
      const nextPart = partIndex >= 0 ? webPartIds[partIndex + 1] : null;
      const previousInPart = sequence.moduleIds[position - 1];
      const nextInPart = sequence.moduleIds[position + 1];
      const previous = previousInPart || data.pathways[previousPart]?.moduleIds.at(-1);
      const next = nextInPart || data.pathways[nextPart]?.moduleIds[0];
      if (next)
        nextCourse = {
          title: data.modules[next].title,
          url: moduleUrl(next, nextInPart ? contextId : nextPart),
        };
      if (previous)
        navigation.append(
          link(
            '←\u00a0' + data.modules[previous].title,
            moduleUrl(previous, previousInPart ? contextId : previousPart),
            'button button--secondary module-navigation__previous',
          ),
        );
      if (next)
        navigation.append(
          link(
            'Cours suivant : ' + data.modules[next].title + '\u00a0→',
            moduleUrl(next, nextInPart ? contextId : nextPart),
            'button button--primary module-navigation__next',
          ),
        );
      else if (pathway && item.finalPathwayAction)
        navigation.append(
          link(
            item.finalPathwayAction,
            '#parcours/' + encodeURIComponent(contextId),
            'button button--primary module-navigation__next',
          ),
        );
    }
    if (navigation.childElementCount) article.append(navigation);
    let courseMenu = null;
    if (sequence) {
      // Les cinq parties Web partagent un sommaire, avec le contexte réel de chaque lien.
      const canonicalWeb = webPartIds.includes(sequenceId);
      const menuSequence = canonicalWeb
        ? {
            moduleIds: webPartIds.flatMap((partId) => data.pathways[partId].moduleIds),
            chapters: webPartIds.map((partId) => ({
              ...data.pathways[partId],
              sequenceId: partId,
            })),
          }
        : sequence;
      const navigation = createCourseNavigation(menuSequence, sequenceId, id, {
        data,
        element,
        link,
        moduleUrl,
        studentTitle,
      });
      courseMenu = navigation.node;
    }
    const content = element('div', 'student-library__content student-library__content--course');
    content.append(article);
    mountLibrary(content, item.domainId, courseMenu, 'location');
    const footer = document.querySelector('.site-footer');
    if (footer) {
      const original = [...footer.childNodes];
      const originalLabel = footer.getAttribute('aria-labelledby');
      const copy = element('div', 'course-footer__copy');
      const heading = element(
        'h2',
        '',
        'Une question sur cette leçon ou envie d’aller plus loin ?',
      );
      heading.id = 'course-footer-title';
      copy.append(
        heading,
        element(
          'p',
          '',
          'Besoin d’aide sur « ' + item.title + ' » ou envie d’approfondir le sujet ?',
        ),
        footer.querySelector('.site-footer__actions').cloneNode(true),
      );
      copy.querySelector('.site-footer__contact').href =
        '#contact?module=' + encodeURIComponent(id);
      const action =
        navigation.querySelector('.module-navigation__next') || link('', domainUrl(item.domainId));
      action.className = 'course-footer__action module-navigation__next';
      action.href = nextCourse?.url || domainUrl(item.domainId);
      action.replaceChildren(
        element(
          'span',
          'course-footer__label',
          nextCourse ? 'Cours suivant' : 'Explorer le parcours',
        ),
        element('strong', '', nextCourse?.title || 'Toutes les leçons'),
      );
      const arrow = element('span', 'course-footer__arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      action.append(arrow);
      footer.classList.add('site-footer--course');
      footer.setAttribute('aria-labelledby', heading.id);
      footer.replaceChildren(copy, action);
      if (!navigation.childElementCount) navigation.remove();
      demoCleanups.push(() => {
        footer.classList.remove('site-footer--course');
        footer.replaceChildren(...original);
        if (originalLabel) footer.setAttribute('aria-labelledby', originalLabel);
        else footer.removeAttribute('aria-labelledby');
      });
    }
  }

  function notFound() {
    start('Page introuvable');
    main.append(element('h1', 'library-heading', 'Ce contenu est introuvable.'));
    main.append(link('Retour à l’accueil', '#'));
  }

  function navigate() {
    try {
      let hash = location.hash.slice(1);
      const aliasRoute = hash.split('?')[0];
      if (own(data.aliases, aliasRoute)) {
        hash = data.aliases[aliasRoute] + hash.slice(aliasRoute.length);
        history.replaceState(null, '', '#' + hash);
      }
      const separator = hash.indexOf('?');
      const route = separator < 0 ? hash : hash.slice(0, separator);
      const query = new URLSearchParams(separator < 0 ? '' : hash.slice(separator + 1));
      const segments = route.split('/').map(decodeURIComponent);
      // Les liens d’activité partagés avant la séparation des deux leçons Flexbox.
      if (route === 'module/css-flexbox' && query.has('activite')) {
        const ref = { blockId: query.get('activite'), itemId: query.get('tache') };
        const next = 'css-flexbox-alignement';
        if (
          !pedagogy.target({ moduleId: segments[1], ...ref }) &&
          pedagogy.target({ moduleId: next, ...ref })
        ) {
          segments[1] = next;
          history.replaceState(null, '', '#module/' + next + '?' + query);
        }
      }
      const [kind, id] = segments;
      if (!route) renderHome();
      else if (route === 'contact') {
        start('Contact');
        const lesson = own(data.modules, query.get('module'));
        mountLibrary(createContactPage(lesson?.title), 'contact');
      } else if (segments.length !== 2) notFound();
      else if (kind === 'domaine' && own(data.domains, id)) renderDomain(id);
      else if (kind === 'parcours' && own(data.pathways, id))
        renderPathway(id, query.get('livre'), query);
      else if (kind === 'module' && own(data.modules, id))
        renderModule(id, query.get('parcours'), query.get('livre'));
      else notFound();
    } catch (error) {
      console.error('Impossible d’afficher ce contenu.', error);
      notFound();
    }
    main.focus({ preventScroll: true });
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const activity = [...main.querySelectorAll('[data-activity-id]')].find(
      (el) => el.dataset.activityId === params.get('activite'),
    );
    const target =
      activity &&
      ([...activity.querySelectorAll('[data-task-id]')].find(
        (el) => el.dataset.taskId === params.get('tache'),
      ) ||
        activity);
    if (target) {
      // Un lien vers une tâche imbriquée doit ouvrir ses encarts repliés avant
      // le focus et le défilement ; une tâche absente revient au bloc trouvé.
      for (let el = target; el && el !== main; el = el.parentElement)
        if (el.tagName === 'DETAILS') el.open = true;
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
      // Les illustrations sans dimensions connues peuvent déplacer la cible
      // après le premier défilement. Recaler seulement le cours encore affiché.
      const loadingImages = [...main.querySelectorAll('img')].filter((image) => !image.complete);
      if (loadingImages.length) {
        Promise.all(
          loadingImages.map(
            (image) =>
              new Promise((resolve) => {
                image.addEventListener('load', resolve, { once: true });
                image.addEventListener('error', resolve, { once: true });
              }),
          ),
        ).then(() => {
          if (main.contains(target)) target.scrollIntoView({ block: 'start', behavior: 'instant' });
        });
      }
    } else window.scrollTo({ top: 0, behavior: 'auto' });
  }

  return { navigate };
}
