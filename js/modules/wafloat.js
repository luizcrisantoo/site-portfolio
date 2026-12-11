/* ==========================================================================
   WAFLOAT.JS — Botão flutuante de WhatsApp (só aparece no celular, via CSS)

   - Aparece depois de 600px de rolagem
   - Some quando o CTA final, o CTA do meio dos projetos, o botão de
     "Como funciona", os filtros ou o "Ver todos"
     (data-wa-hide) ou o formulário de contato estão na tela
   - Some enquanto um comparador antes/depois passa pela faixa de baixo da
     tela, onde o botão fica (para não cobrir a borda direita do comparador)
   ========================================================================== */

const WaFloatModule = (function () {
  'use strict';

  var SHOW_AFTER = 600;

  function init() {
    var btn = document.querySelector('[data-wa-float]');
    if (!btn) return;

    var scrolledEnough = false;
    var visibleSections = 0;
    var slidersUnderBtn = 0;

    function update() {
      btn.classList.toggle('wa-float--visible',
        scrolledEnough && visibleSections === 0 && slidersUnderBtn === 0);
    }

    function onScroll() {
      var next = window.scrollY > SHOW_AFTER;
      if (next !== scrolledEnough) {
        scrolledEnough = next;
        update();
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var targets = ['cta', 'contact']
      .map(function (id) { return document.getElementById(id); })
      .concat([].slice.call(document.querySelectorAll('[data-projects-cta], [data-wa-hide]')))
      .filter(Boolean);

    if (targets.length && 'IntersectionObserver' in window) {
      var seen = new Map();
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          seen.set(entry.target, entry.isIntersecting);
        });
        visibleSections = 0;
        seen.forEach(function (on) { if (on) visibleSections++; });
        update();
      });
      targets.forEach(function (t) { observer.observe(t); });
    }

    // Comparadores: observa só a faixa de 96px no pé da tela (onde o botão fica)
    var sliders = document.querySelectorAll('[data-slider]');
    if (sliders.length && 'IntersectionObserver' in window) {
      var sliderSeen = new Map();
      var sliderObserver = null;
      var lastHeight = 0;

      function watchSliders() {
        var h = window.innerHeight;
        if (h === lastHeight) return;
        lastHeight = h;
        if (sliderObserver) sliderObserver.disconnect();
        sliderSeen.clear();
        sliderObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            sliderSeen.set(entry.target, entry.isIntersecting);
          });
          slidersUnderBtn = 0;
          sliderSeen.forEach(function (on) { if (on) slidersUnderBtn++; });
          update();
        }, { rootMargin: '-' + Math.max(h - 96, 0) + 'px 0px 0px 0px' });
        sliders.forEach(function (s) { sliderObserver.observe(s); });
      }

      watchSliders();
      var resizeTimer;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(watchSliders, 150);
      });
    }
  }

  return { init: init };
})();

if (typeof window !== 'undefined') {
  window.WaFloatModule = WaFloatModule;
}
