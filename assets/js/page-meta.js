// Keep the static Japanese metadata intact until the page selects its language.
(() => {
  const title = document.querySelector('title');
  const description = document.querySelector('meta[name="description"]');
  const ja = [title.textContent, description.content];
  const en = [title.dataset.english, description.dataset.english];
  // Vol. 1 and 2 switch the guide independently from the Japanese board.
  const source = document.querySelector('#game-guide[lang]') || document.documentElement;
  // Standalone strategy guides have no site-wide language switcher.
  const footerLabels = {'about.html':'About', 'privacy.html':'Privacy Policy', 'contact.html':'Contact', 'news/':'News'};
  const guideLinks = [...document.querySelectorAll('footer.site-footer nav a')].map(link => {
    const path = link.getAttribute('href').replace(/^(?:\.\.)?\//, '');
    return [link, link.textContent, footerLabels[path]];
  });
  function update() {
    let lang = source.lang;
    if (title.hasAttribute('data-use-preference')) {
      try { lang = localStorage.getItem('pockeme_lang') || lang; } catch {}
      for (const [link, original, translation] of guideLinks) {
        link.textContent = lang === 'en' && translation ? translation : original;
      }
    }
    const english = lang === 'en';
    const daily = window.crosswordDaily?.metadata;
    const [name, summary] = daily ? daily[english ? 'en' : 'ja'] : english ? en : ja;
    document.title = name;
    description.content = summary;
  }
  new MutationObserver(update).observe(source, {attributes: true, attributeFilter: ['lang']});
  window.addEventListener('pageshow', update);
  window.addEventListener('storage', update);
  document.addEventListener("DOMContentLoaded", update);
  update();
})();
