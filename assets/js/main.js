'use strict';

const year = document.querySelector('[data-copyright-year]');
if (year) {
  year.textContent = Math.max(2026, new Date().getFullYear());
}

const latestNews = document.querySelector("[data-latest-news]");
if (latestNews) {
  fetch(latestNews.href)
    .then(response => response.ok ? response.text() : "")
    .then(html => {
      const newsPage = new DOMParser().parseFromString(html, "text/html");
      const firstArticle = newsPage.querySelector(".news-list article");
      const date = firstArticle?.querySelector("time[datetime]");
      const title = firstArticle?.querySelector("h2");
      if (!date || !title) return;
      const previewDate = latestNews.querySelector("time");
      previewDate.dateTime = date.dateTime;
      previewDate.textContent = date.textContent;
      latestNews.querySelector("span").textContent = title.textContent;
    })
    .catch(() => { /* Keep the published headline if the request fails. */ });
}
