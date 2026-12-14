/* ==========================================================================
   CONTACT.JS — Envio de formulário via AJAX + Modal de confirmação

   - Envia dados para Formsubmit sem redirecionar a página
   - Exibe modal de sucesso após envio
   - Tratamento de erro com feedback visual
   ========================================================================== */

const ContactModule = (function () {
  'use strict';

  const FORMSUBMIT_URL = 'https://formsubmit.co/ajax/luiz.crisanto@gmail.com';
  const SEND_TIMEOUT_MS = 15000; // 15 s

  function init() {
    const form = document.getElementById('contactForm');
    const modal = document.getElementById('modal');
    const submitBtn = document.getElementById('contactSubmit');
    const statusEl = document.getElementById('contactStatus');

    // Mensagem anunciada pelo leitor de tela (role="status")
    function setStatus(text, isError) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.classList.toggle('contact__status--error', !!isError);
    }

    function link(href, label, gaLocation) {
      var a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      if (gaLocation) a.setAttribute('data-ga-location', gaLocation);
      if (href.indexOf('http') === 0) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      return a;
    }

    // Erro com o WhatsApp e o e-mail clicáveis
    function setErrorStatus() {
      if (!statusEl) return;
      statusEl.textContent = '';
      statusEl.classList.add('contact__status--error');
      statusEl.append(
        'Não consegui enviar agora. Tente de novo ou me chame no WhatsApp, ',
        link('https://wa.me/5581998080009', '(81) 99808-0009', 'contato'),
        ', ou por ',
        link('mailto:luiz.crisanto@gmail.com', 'e-mail'),
        '.'
      );
    }

    if (!form || !modal) return;

    // ── Envio do formulário via fetch ──
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const formData = new FormData(form);

      // Honeypot preenchido = bot
      if (formData.get('_honey')) return;

      // Montar objeto JSON
      var data = {
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message'),
        _subject: 'Nova mensagem do portfólio',
        _captcha: 'false'
      };

      // Desabilitar botão durante envio
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';
      setStatus('Enviando sua mensagem...');

      // Se o formsubmit.co demorar demais, desiste e mostra o erro
      var controller = window.AbortController ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, SEND_TIMEOUT_MS) : null;

      fetch(FORMSUBMIT_URL, {
        method: 'POST',
        signal: controller ? controller.signal : undefined,
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })
      .then(function (response) {
        return response.json().then(function (json) {
          return { ok: response.ok, body: json };
        });
      })
      .then(function (result) {
        // O formsubmit/ajax responde {"success":"true"} (texto). "false", false ou erro HTTP = falha.
        if (result.ok && result.body && String(result.body.success) === 'true') {
          form.reset();
          setStatus('Mensagem enviada. Vou responder em breve.');
          // GA4: só depois do envio confirmado, e só com consentimento (analytics.js)
          if (window.lcTrack) window.lcTrack('form_submit', { form_name: 'contato' });
          openModal(modal);
        } else {
          throw new Error('Erro no envio');
        }
      })
      .catch(function () {
        setErrorStatus();
      })
      .finally(function () {
        if (timer) clearTimeout(timer);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar mensagem';
      });
    });

    // ── Fechar modal ──
    var closers = modal.querySelectorAll('[data-modal-close]');
    closers.forEach(function (el) {
      el.addEventListener('click', function () {
        closeModal(modal);
      });
    });

    // Fechar com Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('modal--open')) {
        closeModal(modal);
      }
    });
  }

  function openModal(modal) {
    modal.classList.add('modal--open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var btn = modal.querySelector('.modal__btn');
    if (btn) setTimeout(function () { btn.focus(); }, 50);
  }

  function closeModal(modal) {
    modal.classList.remove('modal--open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // Devolve o foco ao formulário para quem navega pelo teclado
    var submit = document.getElementById('contactSubmit');
    if (submit) submit.focus();
  }

  return { init: init };
})();

if (typeof window !== 'undefined') {
  window.ContactModule = ContactModule;
}
