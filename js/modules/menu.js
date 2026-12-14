/* ==========================================================================
   MENU.JS — Navegação mobile (hambúrguer)

   - Abre e fecha pelo botão; o rótulo acompanha o estado
   - Fecha ao clicar num link, ao clicar fora e com Esc (foco volta ao botão)
   ========================================================================== */

const MenuModule = (function () {
  'use strict';

  function init() {
    const toggle  = document.getElementById('navToggle');
    const navList = document.getElementById('navList');

    if (!toggle || !navList) return;

    function setOpen(isOpen) {
      navList.classList.toggle('nav__list--open', isOpen);
      toggle.classList.toggle('nav__toggle--active', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    }

    function isOpen() {
      return navList.classList.contains('nav__list--open');
    }

    toggle.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    // Fechar menu ao clicar em um link
    navList.querySelectorAll('.nav__link').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    // Fechar menu ao clicar fora
    document.addEventListener('click', function (e) {
      if (isOpen() && !navList.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });

    // Fechar com Esc e devolver o foco ao botão
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  return { init };
})();

if (typeof window !== 'undefined') {
  window.MenuModule = MenuModule;
}
