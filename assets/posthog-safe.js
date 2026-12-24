/*
 * Bezpieczny moduł analityki PostHog EU Cloud dla DoRoboty.ai
 * Repozytorium: https://github.com/mpivo/do-roboty-ai
 * Projekt PostHog ID: 398407 (EU Cloud)
 *
 * Uwaga dot. bezpieczeństwa:
 * - Token phc_... jest publicznym kluczem zapisu (write-only) przeznaczonym do kodu przeglądarki.
 * - NIGDY nie umieszczaj w repozytorium klucza osobistego (Personal API Key: phx_...).
 */
(function () {
  'use strict';

  var CONFIG = {
    token: 'phc_ryUBJMWFcQtHpDwhNtLDL5XguToKTBFhn8fqzKMh4SkJ',
    apiHost: 'https://eu.i.posthog.com',
    uiHost: 'https://eu.posthog.com',
    assetsUrl: 'https://eu-assets.i.posthog.com/static/array.js',
    allowedHosts: ["mpivo.github.io","doroboty.ai","www.doroboty.ai"],
    privacyMode: 'opt-in',
    consentStorageKey: 'doroboty_analytics_consent_v1',
    maskPii: true,
    disableSessionRecording: false,
    respectDnt: true,
    enableAutocapture: true
  };

  var FORBIDDEN_PROP_KEYS = [
    'email', 'contact_email', 'company', 'company_name',
    'prod_scale', 'team_challenge', 'tradeoff_question',
    'search_query', 'phone', 'telephone', 'name', 'full_name'
  ];

  var SENSITIVE_QUERY_PARAM = /^(token|key|api_key|secret|email|mail|phone|tel|name|imie|nazwisko|company|firma|auth|code|session|pwd|pass|password|redirect)$/i;
  var EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  var PHONE_REGEX = /(?:\+?48[\s-]?)?(?:\d[\s-]?){9}\b/g;

  function isHostAllowed() {
    var host = (window.location.hostname || '').toLowerCase();
    if (!host) return false;
    return CONFIG.allowedHosts.some(function (allowed) {
      return host === allowed || host.endsWith('.' + allowed);
    });
  }

  function isDntEnabled() {
    if (!CONFIG.respectDnt) return false;
    var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    return dnt === '1' || dnt === 'yes';
  }

  function scrubUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl) return rawUrl;
    try {
      var parsed = new URL(rawUrl, window.location.origin);
      var keysToRemove = [];
      parsed.searchParams.forEach(function (_, key) {
        if (SENSITIVE_QUERY_PARAM.test(key)) {
          keysToRemove.push(key);
        }
      });
      keysToRemove.forEach(function (key) {
        parsed.searchParams.set(key, '[redacted]');
      });
      var cleaned = parsed.toString().replace(EMAIL_REGEX, '[email]');
      return cleaned;
    } catch (_) {
      return rawUrl.replace(EMAIL_REGEX, '[email]').replace(PHONE_REGEX, '[telefon]');
    }
  }

  function scrubString(val) {
    if (typeof val !== 'string') return val;
    return val
      .replace(EMAIL_REGEX, '[email]')
      .replace(PHONE_REGEX, '[telefon]');
  }

  function sanitizeEvent(event) {
    if (!event) return null;
    if (!isHostAllowed() || isDntEnabled()) return null;

    var props = event.properties || {};
    var cleanProps = {};

    Object.keys(props).forEach(function (key) {
      if (CONFIG.maskPii && FORBIDDEN_PROP_KEYS.indexOf(key.toLowerCase()) !== -1) {
        return;
      }
      var value = props[key];
      if (CONFIG.maskPii && typeof value === 'string') {
        if (key === '$current_url' || key === '$referrer' || key === '$initial_referrer' || key === '$pathname') {
          value = scrubUrl(value);
        } else if (key === '$el_text' || key === '$elements_chain') {
          // Nie wysyłamy treści wpisywanej lub odczytywanej z pól formularza
          value = scrubString(value).slice(0, 120);
        } else {
          value = scrubString(value);
        }
      }
      cleanProps[key] = value;
    });

    if (CONFIG.maskPii) {
      // Usuwamy automatyczne dane elementów DOM przy zdarzeniach z formularzy
      if (cleanProps.$event_type === 'change' || cleanProps.$event_type === 'input') {
        delete cleanProps.$el_text;
      }
    }

    event.properties = cleanProps;
    return event;
  }

  var initialized = false;

  function loadPostHogSdkAndInit(hasExplicitConsent) {
    if (initialized) {
      if (window.posthog && typeof window.posthog.opt_in_capturing === 'function') {
        if (hasExplicitConsent) window.posthog.opt_in_capturing();
      }
      return;
    }
    if (!isHostAllowed() || isDntEnabled()) return;

    initialized = true;

    // Lekki loader PostHog (kolejkuje zdarzenia bez blokowania renderowania strony)
    if (!window.posthog) {
      window.posthog = [];
    }
    var posthog = window.posthog;
    if (!posthog.__SV) {
      posthog._i = posthog._i || [];
      posthog.init = function (token, config, name) {
        function stub(target, method) {
          var parts = method.split('.');
          if (parts.length === 2) {
            target = target[parts[0]];
            method = parts[1];
          }
          target[method] = function () {
            target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
          };
        }
        var script = document.createElement('script');
        script.type = 'text/javascript';
        script.crossOrigin = 'anonymous';
        script.async = true;
        script.src = CONFIG.assetsUrl;
        var first = document.getElementsByTagName('script')[0];
        if (first && first.parentNode) {
          first.parentNode.insertBefore(script, first);
        } else {
          document.head.appendChild(script);
        }
        var instance = posthog;
        if (name !== undefined) {
          instance = posthog[name] = [];
        } else {
          name = 'posthog';
        }
        instance.people = instance.people || [];
        var methods = 'init capture identify alias people.set people.set_once register reset opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing get_distinct_id'.split(' ');
        for (var i = 0; i < methods.length; i++) {
          stub(instance, methods[i]);
        }
        posthog._i.push([token, config, name]);
      };
      posthog.__SV = 1;
    }

    var initConfig = {
      api_host: CONFIG.apiHost,
      ui_host: CONFIG.uiHost,
      person_profiles: 'identified_only',
      persistence: 'localStorage+cookie',
      opt_out_capturing_persistence_type: 'localStorage',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: CONFIG.enableAutocapture ? {
        dom_event_allowlist: ['click'],
        element_allowlist: ['a', 'button'],
        css_selector_ignorelist: ['.ph-no-capture', '[data-ph-no-capture]', 'input', 'textarea', 'select', 'form']
      } : false,
      disable_session_recording: CONFIG.disableSessionRecording,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: '.ph-mask, input, textarea, select, [data-ph-no-capture]'
      },
      mask_all_element_attributes: CONFIG.maskPii,
      mask_all_text: CONFIG.maskPii,
      respect_dnt: CONFIG.respectDnt,
      secure_cookie: window.location.protocol === 'https:',
      cross_subdomain_cookie: false,
      opt_out_capturing_by_default: true,
      before_send: sanitizeEvent,
      loaded: function (ph) {
        if (hasExplicitConsent) {
          ph.opt_in_capturing();
        }
      }
    };

    window.posthog.init(CONFIG.token, initConfig);
  }

  function getStoredConsent() {
    try {
      return window.localStorage.getItem(CONFIG.consentStorageKey);
    } catch (_) {
      return null;
    }
  }

  function setStoredConsent(value) {
    try {
      window.localStorage.setItem(CONFIG.consentStorageKey, value);
    } catch (_) {}
  }

  function clearPostHogStorage() {
    try {
      Object.keys(window.localStorage).forEach(function (k) {
        if (k.indexOf('ph_') === 0 || k.indexOf('__ph_opt') === 0) {
          window.localStorage.removeItem(k);
        }
      });
    } catch (_) {}
    document.cookie.split(';').forEach(function (cookie) {
      var eqPos = cookie.indexOf('=');
      var name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      if (name.indexOf('ph_') === 0) {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
      }
    });
  }

  // Publiczne, bezpieczne API zdarzeń używane w plikach HTML
  window.doRobotyTrack = function (eventName, properties) {
    if (!eventName || typeof eventName !== 'string') return;
    if (!isHostAllowed() || isDntEnabled()) return;
    if (CONFIG.privacyMode === 'opt-in' && getStoredConsent() !== 'granted') return;
    if (!window.posthog || typeof window.posthog.capture !== 'function') return;

    var safeProps = {};
    if (properties && typeof properties === 'object') {
      Object.keys(properties).forEach(function (k) {
        if (CONFIG.maskPii && FORBIDDEN_PROP_KEYS.indexOf(k.toLowerCase()) !== -1) return;
        var val = properties[k];
        safeProps[k] = typeof val === 'string' && CONFIG.maskPii ? scrubString(val).slice(0, 120) : val;
      });
    }
    safeProps.site_section = window.location.pathname || '/';
    window.posthog.capture(eventName, safeProps);
  };

  window.doRobotyConsent = {
    accept: function () {
      setStoredConsent('granted');
      removeBanner();
      loadPostHogSdkAndInit(true);
    },
    deny: function () {
      setStoredConsent('denied');
      removeBanner();
      if (window.posthog && typeof window.posthog.opt_out_capturing === 'function') {
        window.posthog.opt_out_capturing();
        window.posthog.reset();
      }
      clearPostHogStorage();
    },
    open: function () {
      renderBanner(true);
    }
  };

  function removeBanner() {
    var existing = document.getElementById('dr-consent-banner');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function renderBanner(force) {
    if (!force && CONFIG.privacyMode !== 'opt-in') return;
    if (document.getElementById('dr-consent-banner')) return;

    var wrap = document.createElement('div');
    wrap.id = 'dr-consent-banner';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'Ustawienia prywatności i analityki');
    wrap.style.cssText = [
      'position:fixed',
      'left:16px',
      'right:16px',
      'bottom:16px',
      'max-width:680px',
      'margin:0 auto',
      'z-index:9999',
      'background:var(--sk-fill, #ffffff)',
      'color:var(--sk-body-text, #1d1d1f)',
      'border:1px solid rgba(0,0,0,0.12)',
      'border-radius:16px',
      'padding:16px 20px',
      'box-shadow:0 12px 32px rgba(0,0,0,0.12)',
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
      'font-size:13px',
      'line-height:1.45',
      'display:flex',
      'flex-wrap:wrap',
      'align-items:center',
      'justify-content:space-between',
      'gap:14px'
    ].join(';');

    var text = document.createElement('div');
    text.style.cssText = 'flex:1 1 320px;min-width:220px;';
    text.innerHTML = '<strong>Prywatność i statystyki (UE)</strong><br>' +
      '<span style="color:var(--sk-text-secondary, #6e6e73);">Używamy PostHog (EU Cloud) wyłącznie do zanonimizowanych statystyk ruchu. Nie zapisujemy treści formularzy ani adresów e-mail.</span>';

    var actions = document.createElement('div');
    actions.style.cssText = 'display:flex;align-items:center;gap:8px;flex-shrink:0;';

    var btnDeny = document.createElement('button');
    btnDeny.type = 'button';
    btnDeny.textContent = 'Odrzuć';
    btnDeny.style.cssText = 'padding:8px 14px;border-radius:999px;border:1px solid rgba(0,0,0,0.16);background:transparent;color:var(--sk-body-text, #1d1d1f);font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap;';
    btnDeny.onclick = window.doRobotyConsent.deny;

    var btnAccept = document.createElement('button');
    btnAccept.type = 'button';
    btnAccept.textContent = 'Akceptuj analitykę';
    btnAccept.style.cssText = 'padding:8px 16px;border-radius:999px;border:none;background:var(--sk-link-blue, #0071e3);color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;';
    btnAccept.onclick = window.doRobotyConsent.accept;

    actions.appendChild(btnDeny);
    actions.appendChild(btnAccept);
    wrap.appendChild(text);
    wrap.appendChild(actions);
    document.body.appendChild(wrap);
  }

  function injectFooterLink() {
    var footer = document.querySelector('footer');
    if (!footer || document.getElementById('dr-privacy-trigger')) return;
    var row = footer.querySelector('.container') || footer;
    var link = document.createElement('button');
    link.id = 'dr-privacy-trigger';
    link.type = 'button';
    link.textContent = 'Ustawienia prywatności';
    link.style.cssText = 'background:none;border:none;padding:0;color:var(--sk-link-blue, #0071e3);font-size:inherit;font-family:inherit;cursor:pointer;text-decoration:none;';
    link.onclick = window.doRobotyConsent.open;

    var sep = document.createElement('span');
    sep.textContent = ' · ';
    sep.style.color = 'var(--sk-text-secondary, #6e6e73)';

    var target = row.lastElementChild || row;
    target.appendChild(sep);
    target.appendChild(link);
  }

  function boot() {
    injectFooterLink();
    if (!isHostAllowed() || isDntEnabled()) return;

    if (CONFIG.privacyMode === 'cookieless') {
      loadPostHogSdkAndInit(true);
      return;
    }

    var consent = getStoredConsent();
    if (consent === 'granted') {
      loadPostHogSdkAndInit(true);
    } else if (consent === null) {
      renderBanner(false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
