/* ==========================================================================
   ANALYTICS.JS: Google Analytics 4 com consentimento (Consent Mode v2)

   - Modo BÁSICO: o gtag.js (googletagmanager.com) só é baixado depois do
     "Aceitar". Antes disso nenhum pedido vai ao Google e nenhum cookie _ga
     é gravado.
   - Na fila do dataLayer: consent default (tudo negado, com
     wait_for_update), depois consent update (analytics_storage granted),
     depois js e config. Só então o script é baixado.
   - "Aceitar" libera só analytics_storage. Anúncio fica sempre negado.
   - A escolha fica no localStorage; quem volta não vê o aviso de novo.
   - [data-consent-open] (rodapé e política) reabre o aviso.
   - Eventos (só com consentimento): whatsapp_click, guia_cfm_click,
     ver_projetos_saude_click e form_submit (chamado por contact.js).
   - Sem JS: o aviso não aparece e o GA não carrega.
   ========================================================================== */

(function () {
  'use strict';

  var GA_ID = 'G-N0G4DWFD09';
  var STORAGE_KEY = 'lc_consent_v1';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  });

  // A escolha vale 12 meses; depois o aviso aparece de novo
  var MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

  var state = readChoice(); // 'granted', 'denied' ou null
  var loaded = false;
  var configured = false;

  function readChoice() {
    var saved;
    try {
      saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    } catch (e) { return null; /* localStorage bloqueado ou valor inválido */ }
    if (!saved) return null;
    var time = saved.date ? new Date(saved.date).getTime() : NaN;
    var valid = (saved.analytics === 'granted' || saved.analytics === 'denied') &&
      !isNaN(time) && Date.now() - time <= MAX_AGE_MS;
    if (valid) return saved.analytics;
    // Vencida, sem data ou inválida: conta como sem escolha
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* sem acesso */ }
    clearGaCookies();
    return null;
  }

  function saveChoice(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        analytics: value,
        date: new Date().toISOString() // data e hora da escolha, prova do consentimento
      }));
    } catch (e) { /* sem localStorage: vale só nesta página */ }
  }

  function loadGtag() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function grant() {
    state = 'granted';
    window['ga-disable-' + GA_ID] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (!configured) {
      configured = true;
      gtag('js', new Date());
      // Sem Google Signals e sem personalização de anúncio
      gtag('config', GA_ID, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
    }
    loadGtag();
  }

  function deny() {
    state = 'denied';
    window['ga-disable-' + GA_ID] = true;
    gtag('consent', 'update', { analytics_storage: 'denied' });
    clearGaCookies();
  }

  // Apaga _ga e _ga_* no host e nos domínios-pai (quem aceitou e depois recusou)
  function clearGaCookies() {
    var names = document.cookie.split(';')
      .map(function (c) { return c.split('=')[0].trim(); })
      .filter(function (n) { return n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid'; });
    if (!names.length) return;
    var parts = window.location.hostname.split('.');
    var domains = [''];
    for (var i = 0; i < parts.length - 1; i++) {
      domains.push('; domain=.' + parts.slice(i).join('.'));
    }
    names.forEach(function (n) {
      domains.forEach(function (d) {
        document.cookie = n + '=; Max-Age=0; path=/' + d;
      });
    });
  }

  if (state === 'granted') grant();

  // Evento só sai com consentimento
  function track(name, params) {
    if (state !== 'granted') return;
    gtag('event', name, params || {});
  }
  window.lcTrack = track;

  function locationOf(el) {
    var tagged = el.closest('[data-ga-location]');
    if (tagged) return tagged.getAttribute('data-ga-location');
    var section = el.closest('section[id], footer, header');
    if (section) return section.id || section.tagName.toLowerCase();
    return 'outro';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';

    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) {
      track('whatsapp_click', { link_location: locationOf(a) });
    }

    var custom = a.getAttribute('data-ga-event');
    if (custom) {
      track(custom, { link_location: locationOf(a) });
    }

    if (a.pathname && a.pathname.indexOf('/guia-cfm-site-clinica') === 0 &&
        a.pathname !== window.location.pathname) {
      track('guia_cfm_click', { link_location: locationOf(a) });
    }
  }, true);

  /* ── Aviso de cookies ─────────────────────────────────────────────────── */

  var banner = null;
  var opener = null;

  // Textos da Carol (textos-banner-politica-carol-2026-12-14.md, variante A)
  var CURRENT_TEXT = {
    granted: 'Sua escolha hoje: medição aceita.',
    denied: 'Sua escolha hoje: medição recusada.',
    none: 'Você ainda não escolheu.'
  };
  var SAVED_TEXT = {
    granted: 'Escolha salva: medição aceita.',
    denied: 'Escolha salva: medição recusada.'
  };

  function buildBanner() {
    var el = document.createElement('section');
    el.className = 'consent';
    el.id = 'consent';
    el.setAttribute('aria-label', 'Cookies e privacidade');
    el.tabIndex = -1;
    el.hidden = true;
    el.innerHTML =
      '<div class="consent__inner">' +
        '<div class="consent__copy">' +
          '<p class="consent__current" data-consent-current hidden></p>' +
          '<p class="consent__text">Eu uso o Google Analytics (com cookies) para medir visitas e cliques e melhorar o site. Só começa se você aceitar, e nada é usado para anúncio. ' +
            'Os dados ficam com o Google por 14 meses. ' +
            '<a href="/politica-de-privacidade/">Política de privacidade</a></p>' +
        '</div>' +
        '<div class="consent__actions">' +
          '<button type="button" class="consent__btn" data-consent-choice="granted">Aceitar</button>' +
          '<button type="button" class="consent__btn" data-consent-choice="denied">Recusar</button>' +
        '</div>' +
      '</div>';

    el.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent-choice]');
      if (!btn) return;
      var choice = btn.getAttribute('data-consent-choice');
      saveChoice(choice);
      if (choice === 'granted') grant(); else deny();
      hideBanner();
      announce(SAVED_TEXT[choice]);
    });

    // Esc fecha o aviso só nesta página, sem aceitar nada (o GA continua desligado)
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        hideBanner();
      }
    });

    // Logo depois do link "Pular para o conteúdo": quem usa teclado chega nele cedo
    var skip = document.querySelector('.skip-link');
    if (skip && skip.parentNode === document.body) {
      skip.insertAdjacentElement('afterend', el);
    } else {
      document.body.insertBefore(el, document.body.firstChild);
    }
    return el;
  }

  // Anúncio para leitor de tela depois da escolha (fica fora do aviso, que some)
  var live = null;
  function announce(text) {
    if (!live) {
      live = document.createElement('p');
      live.className = 'sr-only';
      live.setAttribute('role', 'status');
      document.body.appendChild(live);
    }
    live.textContent = '';
    setTimeout(function () { live.textContent = text; }, 50);
  }

  // Altura do aviso: o botão do WhatsApp sobe e a página ganha espaço no fim
  var resizeObs = null;
  function syncHeight() {
    if (!banner || banner.hidden) return;
    var h = banner.getBoundingClientRect().height;
    var gap = parseFloat(window.getComputedStyle(banner).bottom) || 0;
    document.documentElement.style.setProperty('--consent-h', Math.ceil(h + gap) + 'px');
  }

  function showBanner(fromEl) {
    if (!banner) banner = buildBanner();
    opener = fromEl || null;
    // Reaberto pelo rodapé: uma linha a mais no começo com a escolha de hoje
    var current = banner.querySelector('[data-consent-current]');
    if (opener) {
      current.textContent = CURRENT_TEXT[state || 'none'];
      current.hidden = false;
    } else {
      current.hidden = true;
    }
    banner.hidden = false;
    document.documentElement.classList.add('has-consent');
    syncHeight();
    if (window.ResizeObserver) {
      if (!resizeObs) resizeObs = new ResizeObserver(syncHeight);
      resizeObs.observe(banner);
    } else {
      window.addEventListener('resize', syncHeight);
    }
    if (opener) banner.focus();
  }

  function hideBanner() {
    if (!banner) return;
    var hadFocus = banner.contains(document.activeElement);
    banner.hidden = true;
    document.documentElement.classList.remove('has-consent');
    document.documentElement.style.removeProperty('--consent-h');
    if (resizeObs) resizeObs.disconnect();
    if (hadFocus && opener) opener.focus();
    opener = null;
  }

  function init() {
    document.querySelectorAll('[data-consent-show]').forEach(function (el) {
      el.hidden = false;
    });
    document.querySelectorAll('[data-consent-open]').forEach(function (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        showBanner(btn);
      });
    });
    if (!state) showBanner(null);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
