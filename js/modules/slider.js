/* ==========================================================================
   SLIDER.JS — Image Comparison Slider (Antes / Depois)

   Técnica:
   - Imagem "antes" fica por baixo (posição absoluta, cobrindo tudo)
   - Imagem "depois" fica por cima, com clip-path controlado via JS
   - "Antes" à esquerda, "Depois" à direita (ordem de leitura)
   - Input range invisível captura interação (mouse + touch)
   - Divisor + handle seguem a posição do range

   REVISÃO QA — CORREÇÕES APLICADAS:
   ✅ touch-action: none no CSS do range (permite controle total do gesto)
   ✅ e.preventDefault() no touchmove { passive: false } do container
   ✅ Classe --dragging para feedback visual durante arraste
   ✅ Handle 44px (touch target mínimo Apple/Google)
   ✅ Teclado: setas de 5 em 5, Page Up/Down de 10, Home/End; aria-valuetext
   ✅ overscroll-behavior: contain no body durante arraste (anti pull-to-refresh)
   ========================================================================== */

const SliderModule = (function () {
  'use strict';

  function initSlider(sliderEl) {
    const range    = sliderEl.querySelector('[data-range]');
    const imgAfter = sliderEl.querySelector('.project-card__img--after');
    const divider  = sliderEl.querySelector('[data-divider]');
    const handle   = sliderEl.querySelector('[data-handle]');

    if (!range || !imgAfter || !divider || !handle) return;

    let isDragging = false;

    // ── Atualizar posição visual do slider ──
    function updateSlider(value) {
      const percent = value;
      imgAfter.style.clipPath = 'inset(0 0 0 ' + percent + '%)';
      divider.style.left  = percent + '%';
      handle.style.left   = percent + '%';
    }

    // ── Texto lido pelo leitor de tela (Antes à esquerda, Depois à direita) ──
    function updateValueText(value) {
      const v = Math.round(value);
      // Rótulos por card (data-before-text / data-after-text); padrão: antes e depois
      const beforeText = range.getAttribute('data-before-text') || 'do antes';
      const afterText  = range.getAttribute('data-after-text') || 'do depois';
      range.setAttribute('aria-valuetext', 'Mostrando ' + v + '% ' + beforeText + ' e ' + (100 - v) + '% ' + afterText);
    }

    // ── Input event (funciona com mouse, touch e teclado) ──
    range.addEventListener('input', function () {
      updateSlider(this.value);
      updateValueText(this.value);
    });

    // ── Teclado: setas andam de 5 em 5, Page Up/Down de 10, Home/End vão às pontas ──
    range.addEventListener('keydown', function (e) {
      const current = Number(range.value);
      let next = null;
      switch (e.key) {
        case 'ArrowLeft': case 'ArrowDown': next = current - 5; break;
        case 'ArrowRight': case 'ArrowUp': next = current + 5; break;
        case 'PageDown': next = current - 10; break;
        case 'PageUp': next = current + 10; break;
        case 'Home': next = 0; break;
        case 'End': next = 100; break;
        default: return;
      }
      e.preventDefault();
      range.value = Math.max(0, Math.min(100, next));
      updateSlider(range.value);
      updateValueText(range.value);
    });

    // ── Início do arraste ──
    function startDrag() {
      isDragging = true;
      sliderEl.classList.add('project-card__slider--dragging');
      // Prevenir pull-to-refresh no Chrome
      document.body.style.overscrollBehavior = 'contain';
    }

    // ── Fim do arraste ──
    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      sliderEl.classList.remove('project-card__slider--dragging');
      document.body.style.overscrollBehavior = '';
    }

    // Mouse
    range.addEventListener('mousedown', startDrag);
    document.addEventListener('mouseup', endDrag);

    // Touch
    range.addEventListener('touchstart', startDrag, { passive: true });
    range.addEventListener('touchend', endDrag, { passive: true });
    range.addEventListener('touchcancel', endDrag, { passive: true });

    // ── Bloquear scroll vertical no container durante arraste ──
    sliderEl.addEventListener('touchmove', function (e) {
      if (isDragging) {
        e.preventDefault();
      }
    }, { passive: false });

    // Inicializar na posição 50%
    updateSlider(50);
    updateValueText(50);
  }

  function init() {
    const sliders = document.querySelectorAll('[data-slider]');
    sliders.forEach(initSlider);
  }

  return { init };
})();

if (typeof window !== 'undefined') {
  window.SliderModule = SliderModule;
}
