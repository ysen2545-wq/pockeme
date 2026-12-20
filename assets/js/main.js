'use strict';

const year = document.querySelector('[data-copyright-year]');
if (year) {
  year.textContent = Math.max(2026, new Date().getFullYear());
}
