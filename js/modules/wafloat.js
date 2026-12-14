/* ==========================================================================
   WAFLOAT.JS — Botão flutuante de WhatsApp (só aparece no celular, via CSS)

   - Aparece depois de 600px de rolagem
   - Some quando o CTA final, o CTA do meio dos projetos, o botão de
     "Como funciona", os filtros ou o "Ver todos"
     (data-wa-hide) ou o formulário de contato estão na tela
   - Some só enquanto a pessoa arrasta um comparador antes/depois
     (do toque/clique até soltar)
   ========================================================================== */

const WaFloatModule = (function () {
  'use strict';

  var SHOW_AFTER = 600;

  function init() {
    var btn = document.querySelector('[data-wa-float]');
    if (!btn) return;

    var scrolledEnough = false;
    var visibleSections = 0;
    var dragging = false;

    function update() {
      btn.classList.toggle('wa-float--visible',
        scrolledEnough && visibleSections === 0 && !dragging);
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

    // Comparadores: some só enquanto a pessoa arrasta um comparador
    var sliders = document.querySelectorAll('[data-slider]');
    if (sliders.length) {
      function startDrag() {
        if (dragging) return;
        dragging = true;
        update();
      }
      function endDrag() {
        if (!dragging) return;
        dragging = false;
        update();
      }
      sliders.forEach(function (s) {
        s.addEventListener('pointerdown', startDrag, { passive: true });
        s.addEventListener('touchstart', startDrag, { passive: true });
      });
      ['pointerup', 'pointercancel', 'touchend', 'touchcancel'].forEach(function (ev) {
        window.addEventListener(ev, endDrag, { passive: true });
      });
    }
  }

  return { init: init };
})();

if (typeof window !== 'undefined') {
  window.WaFloatModule = WaFloatModule;
}
