/* ==========================================================================
   WAFLOAT.JS — Botão flutuante de WhatsApp (só aparece no celular, via CSS)

   - Aparece depois de 600px de rolagem
   - Some quando o CTA final ou o formulário de contato estão na tela
   ========================================================================== */

const WaFloatModule = (function () {
  'use strict';

  var SHOW_AFTER = 600;

  function init() {
    var btn = document.querySelector('[data-wa-float]');
    if (!btn) return;

    var scrolledEnough = false;
    var visibleSections = 0;

    function update() {
      btn.classList.toggle('wa-float--visible', scrolledEnough && visibleSections === 0);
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
  }

  return { init: init };
})();

if (typeof window !== 'undefined') {
  window.WaFloatModule = WaFloatModule;
}
