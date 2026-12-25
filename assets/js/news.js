(() => {
  'use strict';
  const key = 'pockeme_lang';
  const feed = document.querySelector('[data-news]');
  const preview = feed?.dataset.news === 'latest';
  const sorted = feed ? [...pockemeNews].sort((a, b) => b.date.localeCompare(a.date)) : [];
  const entries = preview ? sorted.slice(0, 3) : sorted;
  const categories = {
    game: {ja: '新作公開', en: 'NEW GAME'},
    crossword: {ja: 'クロスワード', en: 'Crosswords'},
    site: {ja: 'サイト情報', en: 'Site update'}
  };
  const buttons = document.querySelectorAll('.lang-switch button');
  const texts = document.querySelectorAll('[data-en]');
  for (const el of texts) el.dataset.ja = el.textContent;

  const labels = document.querySelectorAll('[data-label]');
  for (const el of labels) el.dataset.originalLabel = el.getAttribute('aria-label');

  function node(tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  }

  function article(entry, lang) {
    const {title, body} = entry[lang];
    const row = node('li');
    const content = node(preview ? 'div' : 'article');
    const date = node('time', entry.date.replaceAll('-', '.'));
    date.dateTime = entry.date;
    const tag = node('span', categories[entry.category]?.[lang] || entry.category);
    tag.className = 'news-category';
    const meta = node('div');
    meta.className = 'news-meta';
    meta.append(date, tag);
    const headline = node(entry.url ? 'a' : 'span', title);
    if (entry.url) headline.href = entry.url;
    content.append(meta);
    if (preview) {
      content.append(headline);
    } else {
      row.className = 'card post';
      const heading = node('h2');
      heading.append(headline);
      content.append(heading, node('p', body));
      if (entry.games) {
        const actions = node('div');
        actions.className = 'actions';
        for (const game of entry.games) {
          const link = node('a', game[lang]);
          link.href = game.url;
          link.className = 'news-related';
          actions.append(link);
        }
        content.append(actions);
      }
    }
    if (entry.related) {
      const link = node('a', entry.related[lang]);
      link.href = entry.related.url;
      link.className = 'news-related';
      content.append(link);
    }
    row.append(content);
    return row;
  }

  function render(lang) {
    document.documentElement.lang = lang;
    for (const el of texts) el.textContent = el.dataset[lang];
    for (const el of labels) el.setAttribute('aria-label', lang === 'en' ? el.dataset.label : el.dataset.originalLabel);
    for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.lang === lang);
    feed?.replaceChildren(...entries.map(entry => article(entry, lang)));
    document.dispatchEvent(new CustomEvent('pockeme-language', {detail: lang}));
  }

  function sync() {
    let saved;
    try { saved = localStorage.getItem(key); } catch {}
    const fallback = /^ja(?:-|$)/i.test(navigator.language) ? 'ja' : 'en';
    render(saved === 'ja' || saved === 'en' ? saved : fallback);
  }
  for (const button of buttons) button.addEventListener('click', () => {
    const lang = button.dataset.lang;
    try { localStorage.setItem(key, lang); } catch {}
    render(lang);
  });
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  window.addEventListener('storage', event => { if (event.key === key) sync(); });
  sync();
})();
