/* ==========================================================================
   SHOWCASE.JS — Galeria 3D + Contador de stats

   - Pausa animação do marquee ao hover
   - Anima contadores de números ao entrar na viewport
   ========================================================================== */

const ShowcaseModule = (function () {
  'use strict';

  function initShowcase() {
    var track = document.querySelector('.showcase__track');
    if (!track) return;

    var section = track.closest('.showcase');
    var pauseBtn = section && section.querySelector('.showcase__pause');

    // Botão de pausa (WCAG 2.2.2): o estado fica em aria-pressed e na classe da seção
    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        var paused = pauseBtn.getAttribute('aria-pressed') !== 'true';
        pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        section.classList.toggle('showcase--paused', paused);
      });
    }

    // Movimento reduzido: a galeria vira faixa rolável, então precisa ser
    // alcançável pelo teclado e se anunciar como região.
    if (section && window.matchMedia) {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var syncScrollable = function () {
        if (mq.matches) {
          section.setAttribute('role', 'region');
          section.setAttribute('tabindex', '0');
        } else {
          section.removeAttribute('role');
          section.removeAttribute('tabindex');
        }
      };
      syncScrollable();
      if (mq.addEventListener) mq.addEventListener('change', syncScrollable);
    }

    track.addEventListener('mouseenter', function () {
      track.style.animationPlayState = 'paused';
    });
    track.addEventListener('mouseleave', function () {
      track.style.animationPlayState = '';
    });
  }

  function initCounters() {
    var counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    // O valor real já vem no HTML; a contagem é só efeito visual.
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var animated = false;

    function animateCounters() {
      if (animated) return;
      animated = true;

      counters.forEach(function (counter) {
        var target = parseInt(counter.getAttribute('data-count'), 10);
        var duration = 1600;
        var start = 0;
        var startTime = null;

        function step(timestamp) {
          if (!startTime) startTime = timestamp;
          var progress = Math.min((timestamp - startTime) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.floor(eased * target);
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            counter.textContent = target;
          }
        }

        requestAnimationFrame(step);
      });
    }

    var statsSection = document.querySelector('.stats');
    if (!statsSection) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounters();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    observer.observe(statsSection);
  }

  function init() {
    initShowcase();
    initCounters();
  }

  return { init: init };
})();

if (typeof window !== 'undefined') {
  window.ShowcaseModule = ShowcaseModule;
}
