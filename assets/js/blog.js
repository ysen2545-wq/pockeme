(() => {
  'use strict';
  const title = document.title;
  const englishTitle = document.querySelector('title').dataset.english;
  const metadata = Array.from(document.querySelectorAll('meta[data-english]'),
    el => [el, el.content, el.dataset.english]);
  const links = Array.from(document.querySelectorAll('a[data-english-href]'),
    el => [el, el.getAttribute('href'), el.dataset.englishHref]);

  document.addEventListener('pockeme-language', ({detail}) => {
    const en = detail === 'en';
    document.title = en ? englishTitle : title;
    for (const [el, ja, english] of metadata) el.content = en ? english : ja;
    for (const [el, ja, english] of links) el.setAttribute('href', en ? english : ja);
  });
})();
