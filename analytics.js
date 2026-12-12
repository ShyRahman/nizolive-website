(function () {
  var KEY = 'niz_cookie_consent';

  function sendEvent(name, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params || {});
    }
  }

  function applyConsent(state) {
    try {
      localStorage.setItem(KEY, state);
    } catch (e) {}
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: state === 'granted' ? 'granted' : 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
  }

  function mountBanner() {
    var existing = null;
    try {
      existing = localStorage.getItem(KEY);
    } catch (e) {}
    if (existing === 'granted' || existing === 'denied') return;

    var bar = document.createElement('aside');
    bar.id = 'niz-cookie-bar';
    bar.setAttribute('aria-label', 'Cookie preferences');
    bar.style.cssText =
      'position:fixed;bottom:16px;left:16px;right:16px;max-width:440px;z-index:9999;' +
      'background:#141412;color:#F7F5F0;border:1px solid rgba(198,162,89,0.45);' +
      'border-radius:10px;padding:14px 16px;box-shadow:0 12px 32px rgba(0,0,0,0.55);' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:13px;line-height:1.5;';

    bar.innerHTML =
      '<div style="margin-bottom:10px;color:#E5E0D5;">' +
        'We use privacy-friendly analytics cookies to understand site visits and improve your NizOlive UK experience. ' +
        '<a href="/privacy-policy.html" style="color:#C6A259;text-decoration:underline;">Privacy Policy</a>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" id="niz-cookie-accept" style="flex:1;min-width:120px;background:#C6A259;color:#0B0B0A;border:none;border-radius:6px;padding:8px 12px;font-weight:600;cursor:pointer;font-size:12px;">Accept Analytics</button>' +
        '<button type="button" id="niz-cookie-deny" style="flex:1;min-width:120px;background:transparent;color:#E5E0D5;border:1px solid rgba(255,255,255,0.25);border-radius:6px;padding:8px 12px;font-weight:500;cursor:pointer;font-size:12px;">Essential Only</button>' +
      '</div>';

    document.body.appendChild(bar);

    var acceptBtn = document.getElementById('niz-cookie-accept');
    var denyBtn = document.getElementById('niz-cookie-deny');
    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        applyConsent('granted');
        bar.remove();
      });
    }
    if (denyBtn) {
      denyBtn.addEventListener('click', function () {
        applyConsent('denied');
        bar.remove();
      });
    }
  }

  document.addEventListener('click', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('a, button') : null;
    if (!target) return;

    var href = (target.getAttribute('href') || '').trim();
    var text = (target.textContent || '').trim().slice(0, 80);

    if (/\.(pdf|xlsx|csv|zip)(\?|$)/i.test(href)) {
      sendEvent('file_download', { file_name: href, link_text: text });
      return;
    }

    if (href && /^https?:\/\//i.test(href) && href.indexOf('nizolive.co.uk') === -1) {
      sendEvent('outbound_click', { link_url: href, link_text: text });
    }

    var id = (target.id || '').toLowerCase();
    var cls = (typeof target.className === 'string' ? target.className : '').toLowerCase();
    if (/checkout/.test(id) || /checkout/.test(cls) || /checkout|pay now|complete order/i.test(text)) {
      sendEvent('begin_checkout', { button_text: text });
    } else if (/add-to-bag|add-to-cart|add-btn/.test(id + ' ' + cls) || /add to (bag|basket|cart)/i.test(text)) {
      sendEvent('add_to_cart', { button_text: text });
    } else if (/lab|certificate|coa|polyphenol/i.test(id + ' ' + text) && target.tagName === 'BUTTON') {
      sendEvent('view_lab_report', { button_text: text });
    }
  }, { passive: true });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountBanner);
  } else {
    mountBanner();
  }
})();
