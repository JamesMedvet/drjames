// portfolio.js — Busca e filtros do catálogo de cursos e certificações
(() => {
  'use strict';

  const catalog = document.getElementById('pfCatalog');
  if (!catalog) return;

  const cards = Array.from(catalog.querySelectorAll('.pf-cert-card, .pf-group-card'));
  const filterBtns = Array.from(document.querySelectorAll('.pf-filter'));
  const searchInput = document.getElementById('pfSearch');
  const clearBtn = document.getElementById('pfClearSearch');
  const results = document.getElementById('pfResults');
  const empty = document.getElementById('pfEmpty');
  const resetBtn = document.getElementById('pfReset');

  const TOTAL = cards.reduce((sum, card) => sum + (parseInt(card.dataset.count, 10) || 1), 0);
  let activeFilter = 'all';
  let searchTimer = null;

  // Normaliza texto: minúsculas e sem acentos
  const normalize = (value) => (value || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  function applyFilters() {
    const query = normalize(searchInput ? searchInput.value.trim() : '');
    let visibleItems = 0;

    cards.forEach((card) => {
      const category = card.dataset.category || '';
      const matchesCategory = activeFilter === 'all' || category === activeFilter;
      const isGroup = card.classList.contains('pf-group-card');
      let cardVisible = false;

      if (isGroup) {
        const items = Array.from(card.querySelectorAll('.pf-item'));
        const title = card.querySelector('.pf-group-brand h3');
        const groupContext = normalize(`${card.dataset.group || ''} ${title ? title.textContent : ''}`);
        let matched = 0;

        items.forEach((item) => {
          const haystack = normalize(item.textContent) + ' ' + groupContext;
          const show = matchesCategory && (!query || haystack.includes(query));
          item.hidden = !show;
          if (show) matched += 1;
        });

        cardVisible = matched > 0;
        if (cardVisible) visibleItems += matched;

        const counter = card.querySelector('[data-group-count]');
        if (counter) {
          const unit = counter.dataset.unit || 'itens';
          counter.textContent = (query && matched !== items.length)
            ? `${matched} de ${items.length} ${unit}`
            : `${items.length} ${unit}`;
        }
      } else {
        const haystack = normalize(card.textContent) + ' ' + category;
        cardVisible = matchesCategory && (!query || haystack.includes(query));
        if (cardVisible) visibleItems += 1;
      }

      card.hidden = !cardVisible;
    });

    if (results) {
      results.textContent = (!query && activeFilter === 'all')
        ? `Exibindo ${TOTAL} cursos e certificações`
        : `Exibindo ${visibleItems} de ${TOTAL} cursos e certificações`;
    }

    if (empty) empty.hidden = visibleItems !== 0;
    if (clearBtn) clearBtn.hidden = query.length === 0;
  }

  function setFilter(filter) {
    activeFilter = filter || 'all';
    filterBtns.forEach((btn) => {
      const isActive = btn.dataset.filter === activeFilter;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    applyFilters();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(applyFilters, 120);
    });

    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        searchInput.value = '';
        applyFilters();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      applyFilters();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      setFilter('all');
    });
  }

  applyFilters();
})();
