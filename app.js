(() => {
  'use strict';
  const one = (selector, root = document) => root.querySelector(selector);
  const prep = one('#preparo-cafe');
  const coffeeImage = one('img', prep);
  const replay = one('#rever-cafe');
  const ambientMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  replay.hidden = ambientMotion.matches;

  function brew() {
    if (ambientMotion.matches || !coffeeImage.naturalWidth) return;
    prep.classList.remove('is-brewing');
    // Commit the rest pose before a second pour, even on an immediate replay.
    void prep.offsetWidth;
    prep.classList.add('is-brewing');
  }

  function firstPour() {
    if (!location.hash || location.hash === '#inicio') brew();
  }

  if (coffeeImage.complete) firstPour();
  else coffeeImage.addEventListener('load', firstPour, {once:true});
  replay.addEventListener('click', brew);
  prep.addEventListener('animationend', event => {
    if (event.animationName === 'coffee-steam' && event.target.classList.contains('steam-wisp')) {
      prep.classList.remove('is-brewing');
    }
  });
  ambientMotion.addEventListener('change', () => {
    replay.hidden = ambientMotion.matches;
    if (ambientMotion.matches) prep.classList.remove('is-brewing');
  });

  const search = one('#busca');
  const searchBlock = one('.search');
  const searchShortcut = one('#atalho-busca');
  const clearButton = one('#limpar');
  const restartButton = one('#reiniciar');
  const status = one('#result-status');
  const results = one('#resultados');
  const featured = one('#destaques');
  const resultTitle = one('#result-title');
  const resultLabel = one('#result-label');
  const resultList = one('#result-list');
  const noResults = one('#no-results');
  const chapters = one('#capitulos');
  const chapterNav = one('.chapter-nav');
  const sections = Array.from(chapters.querySelectorAll('.chapter'));
  const entries = Array.from(chapters.querySelectorAll('.menu-row'));
  const rowsById = new Map(entries.map(row => [row.id,row]));
  const dialog = one('#prato-ampliado');
  if (typeof dialog.showModal === 'function') {
    const body = one('.plate-dialog-body', dialog);
    const close = one('.plate-close', dialog);
    let opener, destination;

    function showPlate(link) {
      const template = document.getElementById('foto-' + link.dataset.plate);
      if (!template || dialog.open) return false;
      opener = link;
      destination = null;
      body.replaceChildren(template.content.cloneNode(true));
      one('[data-plate-title]',body).id = 'plate-dialog-title';
      dialog.setAttribute('aria-labelledby', 'plate-dialog-title');
      dialog.scrollTop = 0;
      dialog.showModal();
      close.focus({preventScroll:true});
      return true;
    }

    document.querySelectorAll('.plate-link').forEach(link => link.setAttribute('aria-haspopup','dialog'));
    document.addEventListener('click', event => {
      const link = event.target.closest('.plate-link');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      if (showPlate(link)) event.preventDefault();
    });
    close.addEventListener('click', () => dialog.close());
    let backdropStart;
    dialog.addEventListener('pointerdown', event => { backdropStart = event.target === dialog; });
    dialog.addEventListener('click', event => {
      if (backdropStart && event.target === dialog) dialog.close();
      backdropStart = false;
    });
    body.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#prato-"]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      destination = rowsById.get(link.hash.slice(1));
      if (!destination) return;
      event.preventDefault();
      dialog.close();
    });
    dialog.addEventListener('close', () => {
      body.replaceChildren();
      dialog.removeAttribute('aria-labelledby');
      dialog.scrollTop = 0;
      if (destination) {
        if (location.hash !== '#' + destination.id) location.hash = destination.id;
        else {
          showHash();
          destination.scrollIntoView({block:'start'});
        }
      } else opener?.focus({preventScroll:true});
      opener = destination = null;
    });
  }

  const normalize = value => value.toLocaleLowerCase('pt-BR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const knownWords = [
    ['capuccino', 'cappuccino'], ['espresso', 'expresso'], ['karague', 'karaage'],
    ['shiitake', 'shitake'], ['yakisoba', 'yakissoba'], ['guioza', 'gyoza', 'gyouza'],
    ['affogato', 'afogato', 'afogatto'], ['croissant', 'croassant'], ['ovomaltine', 'ovamaltine'],
    ['parmegiana', 'parmeggiana', 'parmesana'], ['matte', 'mate']
  ];
  const aliases = new Map(knownWords.flatMap(words => words.map(word => [word, words])));
  const schedule = entries.map(row => {
    const section = row.closest('.chapter');
    const day = one('.serving-day', row.closest('.group'));
    const label = normalize(one('.dish-name', row).textContent);
    const content = normalize(one('.dish-name', row).textContent + ' ' + (one('.dish-description', row)?.textContent ?? ''));
    const context = normalize((day?.textContent ?? '') + ' ' + one('.group-title h4', row.closest('.group')).textContent + ' ' + section.dataset.label);
    return {row, label, content, context, day, section};
  });

  function current(id, reveal = false) {
    const prev = one('.active', chapterNav);
    const next = one('[href="#' + id + '"]', chapterNav);
    if (prev !== next) {
      if (prev) {
        prev.classList.remove('active');
        prev.removeAttribute('aria-current');
      }
      if (next) {
        next.classList.add('active');
        next.setAttribute('aria-current', 'true');
      }
    }
    if (next && (reveal || prev !== next)) {
      const visible = chapterNav.getBoundingClientRect();
      const box = next.getBoundingClientRect();
      if (box.left < visible.left + 3 || box.right > visible.right - 3) {
        chapterNav.scrollLeft += box.left - visible.left - (visible.width - box.width) / 2;
      }
    }
  }

  let searchMode = false;
  function syncSearch() {
    const value = search.value.trim();
    const query = normalize(value);
    clearButton.hidden = search.value.length === 0;
    if (!query) {
      searchMode = false;
      chapters.hidden = false;
      featured.hidden = false;
      results.hidden = true;
      noResults.hidden = true;
      resultList.replaceChildren();
      status.textContent = '';
      updateNav();
      return;
    }
    searchMode = true;
    chapters.hidden = true;
    featured.hidden = true;
    results.hidden = false;
    current('');
    const tokens = query.split(' ');
    const matches = schedule.map(item => {
      let score = item.label.startsWith(query) ? 10 : 0;
      for (const token of tokens) {
        const variants = aliases.get(token) ?? [token];
        if (variants.some(word => item.label.includes(word))) score += 6;
        else if (variants.some(word => item.content.includes(word))) score += 3;
        else if (variants.some(word => item.context.includes(word))) score += 1;
        else return null;
      }
      return {item, score};
    }).filter(Boolean).sort((a, b) => b.score - a.score);
    resultLabel.textContent = matches.length === 0 ? 'Nenhum item para “' + value + '”.'
      : matches.length === 1 ? '1 item para “' + value + '”.'
      : matches.length + ' itens para “' + value + '”.';
    status.textContent = resultLabel.textContent;
    noResults.hidden = matches.length !== 0;
    resultList.replaceChildren(...matches.map(({item}) => {
      const card = item.row.cloneNode(true);
      card.removeAttribute('id');
      card.removeAttribute('tabindex');
      const kicker = document.createElement('p');
      kicker.className = 'result-kicker';
      const link = document.createElement('a');
      link.href = '#' + item.row.id;
      link.textContent = item.section.dataset.label;
      link.setAttribute('aria-label', 'Ir para ' + one('.dish-name', item.row).textContent + ' na carta');
      kicker.append(link);
      if (item.day) {
        const badge = item.day.cloneNode(true);
        badge.className = 'result-day';
        kicker.append(badge);
      }
      const article = document.createElement('article');
      article.className = 'menu-row';
      article.append(kicker, ...card.childNodes);
      return article;
    }));
  }

  function clearSearch(focus = false) {
    search.value = '';
    syncSearch();
    if (focus) search.focus({preventScroll:true});
  }
  searchBlock.hidden = false;
  searchShortcut.hidden = false;
  searchShortcut.addEventListener('click', () => {
    search.focus({preventScroll:true});
    searchBlock.scrollIntoView({block:'center'});
  });
  search.addEventListener('input', syncSearch);
  search.addEventListener('search', syncSearch);
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape' && search.value) {
      event.preventDefault();
      clearSearch(true);
    } else if (event.key === 'Enter' && searchMode) {
      event.preventDefault();
      search.blur();
      resultTitle.focus({preventScroll:true});
      resultTitle.scrollIntoView({block:'start'});
    }
  });
  resultTitle.tabIndex = -1;
  clearButton.addEventListener('click', () => clearSearch(true));
  restartButton.addEventListener('click', () => {
    clearSearch(true);
    searchBlock.scrollIntoView({block:'center'});
  });
  let highlighted = null, highlightTimer, pendingAnchor;
  function showHash(onLoad = false) {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    const section = target?.closest('.chapter');
    if (!section) return;
    const wasSearching = searchMode;
    if (wasSearching) clearSearch();
    current(section.id, true);
    // Recalculate the anchor after the browser lays out sorted/visible menu content.
    if (wasSearching || onLoad) {
      requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
    }
    if (target.classList.contains('menu-row')) {
      if (highlighted !== target) highlighted?.classList.remove('is-highlight');
      highlighted = target;
      target.classList.add('is-highlight');
      if (!onLoad) target.focus({preventScroll:true});
      clearTimeout(highlightTimer);
      highlightTimer = setTimeout(() => target.classList.remove('is-highlight'), 1700);
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const id = link.hash.slice(1);
    const target = document.getElementById(id);
    if (!target || !target.closest('.chapter')) return;
    if (searchMode) clearSearch();
    if (location.hash === link.hash) {
      target.scrollIntoView({block:'start'});
      showHash();
    } else pendingAnchor = link.hash;
  });
  let frame = 0;
  function updateNav() {
    if (searchMode) return;
    const limit = chapterNav.closest('.chapter-bar').getBoundingClientRect().height + 105;
    let active = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top > limit) break;
      active = section;
    }
    current(active?.id ?? '');
  }
  const scrollTick = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; updateNav(); });
  };
  window.addEventListener('scroll', scrollTick, {passive:true});
  window.addEventListener('resize', scrollTick, {passive:true});
  window.addEventListener('hashchange', () => {
    const changedByLink = pendingAnchor === location.hash;
    pendingAnchor = undefined;
    if (changedByLink && searchMode) return;
    showHash();
  });
  if (search.value) syncSearch();
  updateNav();
  showHash(true);
})();
