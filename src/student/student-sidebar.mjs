// Un seul panneau : navigation générale ou sommaire, selon le contenu fourni.
export function mountStudentSidebar({ main, sidebar, content, element }) {
  const desktop = window.matchMedia('(min-width: 961px)');
  const isCourse = sidebar.classList.contains('student-library__rail--course');
  const opener = element('button', 'student-sidebar__open');
  const closer = element('button', 'student-sidebar__close');
  for (const [button, symbol, label] of [
    [opener, '☰', isCourse ? 'Ouvrir le sommaire' : 'Ouvrir la navigation'],
    [closer, '‹', isCourse ? 'Replier le sommaire' : 'Fermer la navigation'],
  ]) {
    const icon = element('span', '', symbol);
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  for (const button of [opener, closer]) {
    button.type = 'button';
    button.setAttribute('aria-controls', sidebar.id);
  }
  const backdrop = element('div', 'student-sidebar__backdrop');
  backdrop.setAttribute('aria-hidden', 'true');
  sidebar.querySelector('.page-header').append(closer);
  main.replaceChildren(opener, backdrop, sidebar, content);
  const footer = document.querySelector('.site-footer');
  let desktopExpanded = true;
  let mobileExpanded = false;

  function sync() {
    const expanded = desktop.matches ? desktopExpanded : mobileExpanded;
    const modal = !desktop.matches && expanded;
    sidebar.hidden = !expanded;
    opener.hidden = expanded;
    backdrop.hidden = !modal;
    main.classList.toggle('student-library--collapsed', !expanded);
    document.body.classList.toggle('student-sidebar-modal', modal);
    content.inert = modal;
    if (footer) footer.inert = modal;
    opener.setAttribute('aria-expanded', String(expanded));
    closer.setAttribute('aria-expanded', String(expanded));
    if (modal) {
      sidebar.setAttribute('role', 'dialog');
      sidebar.setAttribute('aria-modal', 'true');
      sidebar.setAttribute('aria-label', isCourse ? 'Sommaire du cours' : 'Navigation principale');
    } else {
      sidebar.removeAttribute('role');
      sidebar.removeAttribute('aria-modal');
      sidebar.removeAttribute('aria-label');
    }
    if (expanded)
      requestAnimationFrame(() => {
        if (!sidebar.isConnected || sidebar.hidden) return;
        const contents = sidebar.querySelector('.course-sidebar__contents');
        const active = contents?.querySelector('[aria-current="page"]');
        if (!active) return;
        const bounds = sidebar.getBoundingClientRect();
        const headerBottom = sidebar.querySelector('.page-header').getBoundingClientRect().bottom;
        const current = active.getBoundingClientRect();
        if (current.bottom > bounds.bottom || current.top < headerBottom)
          sidebar.scrollTop += current.top - bounds.top - sidebar.clientHeight / 2;
      });
  }
  function setExpanded(expanded) {
    if (desktop.matches) desktopExpanded = expanded;
    else mobileExpanded = expanded;
    sync();
    (expanded
      ? desktop.matches && !isCourse
        ? sidebar.querySelector('.brand')
        : closer
      : opener
    ).focus({ preventScroll: true });
  }
  opener.addEventListener('click', () => setExpanded(true));
  closer.addEventListener('click', () => setExpanded(false));
  backdrop.addEventListener('click', () => setExpanded(false));
  function onKeydown(event) {
    if (sidebar.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setExpanded(false);
    } else if (!desktop.matches && event.key === 'Tab') {
      const focusable = [...sidebar.querySelectorAll('a[href], button, summary')].filter((node) => {
        const parent = node.parentElement;
        const container = node.matches('summary') ? parent.parentElement : parent;
        return node.getClientRects().length > 0 && !container.closest('details:not([open])');
      });
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }
  function onResize() {
    const wasInside = sidebar.contains(document.activeElement);
    mobileExpanded = false;
    sync();
    if (wasInside && sidebar.hidden) opener.focus({ preventScroll: true });
    else if (document.activeElement === opener && opener.hidden)
      (isCourse ? closer : sidebar.querySelector('.brand')).focus({ preventScroll: true });
  }
  desktop.addEventListener('change', onResize);
  sidebar.addEventListener('keydown', onKeydown);
  sync();
  return () => {
    desktop.removeEventListener('change', onResize);
    sidebar.removeEventListener('keydown', onKeydown);
    document.body.classList.remove('student-sidebar-modal');
    main.classList.remove('student-library--collapsed');
    content.inert = false;
    if (footer) footer.inert = false;
  };
}
