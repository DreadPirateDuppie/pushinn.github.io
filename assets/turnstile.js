// Cloudflare Turnstile check for every page that sends an email sign-in, sign-up or reset to Supabase.
// Supabase's captcha switch is ON (20-11-26), so those calls are refused without a token.
// Usage: PushinnCaptcha.mount('captcha') once the container is visible; PushinnCaptcha.token() when sending; PushinnCaptcha.reset() after a failed send.
(function () {
  var SITE_KEY = '0x4AAAAAAGKfAg3nDRF4IjMh'; // public site key of the "Pushinn website sign-up" widget (pushinn.app)
  var token = null, widgetId = null, pending = null, loading = false;

  function render() {
    if (!pending || !window.turnstile || widgetId !== null) return;
    var el = document.getElementById(pending);
    if (!el) return;
    widgetId = window.turnstile.render(el, {
      sitekey: SITE_KEY,
      theme: 'dark',
      callback: function (t) { token = t; },
      'expired-callback': function () { token = null; },
      'error-callback': function () { token = null; }
    });
  }

  function load() {
    if (loading) return;
    loading = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = render;
    document.head.appendChild(s);
  }

  window.PushinnCaptcha = {
    mount: function (id) {
      // A page can mount again into a fresh container (the admin form is rebuilt each time it opens).
      if (window.turnstile && widgetId !== null) { try { window.turnstile.remove(widgetId); } catch (e) {} }
      widgetId = null; token = null; pending = id;
      if (window.turnstile) render(); else load();
    },
    token: function () { return token; },
    reset: function () { token = null; if (window.turnstile && widgetId !== null) window.turnstile.reset(widgetId); }
  };
})();
