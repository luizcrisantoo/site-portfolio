/* ==========================================================================
   FILTER.JS: filtro de projetos e "Ver todos" (spec Lara 3.4)

   - "Destaques" (data-filter="todos"): mostra os 6 em destaque + CTA do meio + botão "Ver todos".
   - Outro filtro: mostra todos os projetos da categoria (extras abertos),
     esconde o CTA do meio e o botão.
   - "Ver todos" abre os 5 extras e leva o foco ao título do 1º card novo;
     "Mostrar menos" recolhe e devolve o foco ao botão.
   - Sem JavaScript: todos os cards ficam visíveis (o JS é quem recolhe).
   ========================================================================== */

const FilterModule = (function () {
  'use strict';

  var reduced = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  function showCard(card, animate) {
    card.classList.remove('project-card--hidden');
    // O IntersectionObserver pode não ter visto cards que estavam ocultos
    card.classList.add('reveal--visible');
    card.classList.remove('project-card--fade');
    if (animate && !reduced.matches) {
      void card.offsetWidth;
      card.classList.add('project-card--fade');
    }
  }

  function init() {
    var buttons = document.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('.projects__grid [data-category]');
    var more = document.getElementById('projetos-extras');
    var moreWrap = document.querySelector('[data-more-wrap]');
    var moreBtn = document.querySelector('[data-more-toggle]');
    var midCtas = document.querySelectorAll('[data-projects-cta]');

    if (!cards.length) return;

    var expanded = false;
    var moreLabel = moreBtn ? moreBtn.textContent : '';
    var current = 'todos';

    function setExpanded(open, moveFocus) {
      expanded = open;
      if (!more || !moreBtn) return;
      more.hidden = !open;
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      moreBtn.textContent = open ? 'Mostrar menos' : moreLabel;

      if (open) {
        more.querySelectorAll('[data-category]').forEach(function (c) {
          showCard(c, true);
        });
        if (moveFocus) {
          var title = more.querySelector('.project-card__title');
          if (title) {
            title.setAttribute('tabindex', '-1');
            title.focus();
          }
        }
      } else if (moveFocus) {
        moreBtn.focus();
      }
    }

    // Estado inicial com JS: extras recolhidos, botão visível
    if (more && moreBtn && moreWrap) {
      moreWrap.hidden = false;
      setExpanded(false, false);
      moreBtn.addEventListener('click', function () {
        setExpanded(!expanded, true);
      });
    }

    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.classList.contains('filter-btn--active') ? 'true' : 'false');

      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        if (filter === current) return;
        current = filter;

        buttons.forEach(function (b) {
          b.classList.remove('filter-btn--active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('filter-btn--active');
        btn.setAttribute('aria-pressed', 'true');

        var all = filter === 'todos';

        if (more) more.hidden = all ? !expanded : false;
        if (moreWrap) moreWrap.hidden = !all || !more;
        midCtas.forEach(function (c) { c.hidden = !all; });

        cards.forEach(function (card) {
          if (all || card.getAttribute('data-category') === filter) {
            showCard(card, true);
          } else {
            card.classList.add('project-card--hidden');
            card.classList.remove('project-card--fade');
          }
        });
      });
    });
  }

  return { init: init };
})();

if (typeof window !== 'undefined') {
  window.FilterModule = FilterModule;
}
