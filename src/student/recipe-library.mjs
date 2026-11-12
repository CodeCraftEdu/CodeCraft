const levels = ['Facile', 'Moyen', 'Avancé'];

export const bookRecipeIds = (book) => [...book.moduleIds, ...(book.relatedModuleIds || [])];

export function orderedRecipes(book, modules) {
  return bookRecipeIds(book).sort(
    (a, b) =>
      levels.indexOf(modules[a].recipeDifficulty) - levels.indexOf(modules[b].recipeDifficulty),
  );
}

export function recipeCoverArt(element, book) {
  const art = element('img', 'recipe-cover-art');
  art.src = 'images/scratch-book-' + book.id + '.svg';
  art.alt = '';
  art.width = 320;
  art.height = 170;
  return art;
}

export function createRecipeLibrary({ pathway, url, element, link }) {
  const library = element('section', 'recipe-library');
  const intro = element('header', 'recipe-library__intro');
  intro.append(
    element('p', 'recipe-library__label', 'CodeCraft · Scratch'),
    element('h1', 'lesson-title', pathway.title),
    element('p', '', pathway.objective),
  );
  const shelf = element('nav', 'recipe-library__shelf');
  shelf.setAttribute('aria-label', 'Livres de recettes Scratch');
  for (const book of pathway.books) {
    const card = link('', url(book.id), 'recipe-library__volume');
    card.dataset.book = book.id;
    const cover = element('span', 'recipe-library__cover');
    cover.append(
      element('span', 'recipe-library__label', 'Carnet Scratch'),
      recipeCoverArt(element, book),
      element('strong', 'recipe-library__title', book.title),
    );
    const details = element('span', 'recipe-library__details');
    const count = bookRecipeIds(book).length;
    details.append(
      element('span', '', book.description),
      element('span', 'recipe-library__count', count + (count === 1 ? ' recette' : ' recettes')),
    );
    card.append(cover, details);
    shelf.append(card);
  }
  library.append(intro, shelf);
  return library;
}
