export function createContactPage(lessonTitle) {
  const page = document.querySelector('#contact-page').content.firstElementChild.cloneNode(true);
  const email = document.querySelector('.site-footer__email').cloneNode(true);
  email.className = 'contact-email';
  page.querySelector('.contact-intro').append(email);

  const form = page.querySelector('form');
  const subject = form.elements.namedItem('subject');
  const message = form.elements.namedItem('message');
  const status = form.querySelector('[role="status"]');
  if (lessonTitle) subject.value = lessonTitle;

  for (const field of [subject, message]) {
    field.addEventListener('input', () => {
      field.setCustomValidity('');
      status.textContent = '';
    });
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    for (const field of [subject, message]) {
      if (!field.value.trim()) {
        field.setCustomValidity(
          field === subject ? 'Précisez l’objet de votre message.' : 'Écrivez votre message.',
        );
        field.reportValidity();
        return;
      }
    }

    const title = encodeURIComponent(subject.value.trim());
    const body = encodeURIComponent(message.value.trim().replace(/\n/g, '\r\n'));
    status.textContent =
      'Si rien ne s’ouvre, copiez votre message dans un e-mail à ' + email.textContent + '.';
    window.location.href = email.href + '?subject=' + title + '&body=' + body;
  });
  return page;
}
