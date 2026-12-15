(() => {
  const { hostname, pathname, search } = window.location;
  const privateRoute = /(?:^|\/)(?:admin|api|crm|dashboard|lead-radar|login|staff)(?:\/|\.html$|$)/i;
  // The legacy Next.js contact form can put its GET fields in the URL.
  if (!['livanerenovation.com', 'www.livanerenovation.com'].includes(hostname) ||
      privateRoute.test(pathname) || (pathname === '/contact' && search)) return;

  const preferenceCookie = 'livane_analytics';
  const siteCookie = 'Path=/; Domain=livanerenovation.com; SameSite=Lax; Secure';
  const clarityId = 'livane-clarity-tag';
  const readChoice = () => document.cookie.match(/(?:^|;\s*)livane_analytics=(granted|denied)(?:;|$)/)?.[1];

  function clearClarityCookies() {
    for (const name of ['_clck', '_clsk']) {
      document.cookie = `${name}=; Max-Age=0; ${siteCookie}`;
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure`;
    }
  }

  function signalConsent(analytics) {
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: analytics });
  }


  // Consent-gated business events; fixed labels only, no form values or raw URLs.
  let businessEventsBound = false;
  function bindBusinessEvents() {
    if (businessEventsBound) return;
    businessEventsBound = true;
    const canMeasure = () => readChoice() !== 'denied' &&
      navigator.globalPrivacyControl !== true && !privateRoute.test(location.pathname) &&
      !(location.pathname === '/contact' && location.search);
    const canCollect = () => canMeasure() && readChoice() === 'granted' &&
      typeof window.clarity === 'function';
    let pendingEvents = [];
    function flush() {
      if (!canMeasure()) { pendingEvents = []; return; }
      if (!pendingEvents.length) return;
      const events = pendingEvents.splice(0, 25);
      fetch('/api/public-analytics', { method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({type:pageType, events}),
        referrerPolicy: 'no-referrer', keepalive: true }).catch(() => {});
    }
    const event = name => {
      if (!canMeasure()) return;
      pendingEvents.push(name);
      if (pendingEvents.length >= 20) flush();
      if (name !== 'pageview' && canCollect()) window.clarity('event', name);
    };
    const route = location.pathname.replace(/\.html$/i, '').replace(/\/$/, '') || '/';
    const pageType = /^\/(?:v71\/)?blog(?:\/|$)/i.test(route) ? 'blog' :
      /^\/(?:v71\/)?projects(?:\/|$)/i.test(route) ? 'projects' :
      /\/(?:quote|contact)$/i.test(route) ? 'inquiry' :
      /\/thank-you$/i.test(route) ? 'confirmation' :
      route === '/' || /\/index$/i.test(route) ? 'home' : 'public_content';
    if (canCollect()) window.clarity('set', 'livane_page_type', pageType);
    event('pageview');
    flush();
    setInterval(flush, 30000);
    addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
    if (pageType === 'confirmation') event('quote_confirmation_page');
    const startedForms = new WeakSet();
    const isInquiry = () => /\/(?:quote|contact)(?:\.html)?\/?$/i.test(location.pathname);
    document.addEventListener('focusin', e => {
      const form = e.target.closest?.('form');
      if (form && isInquiry() && canMeasure() && !startedForms.has(form)) {
        startedForms.add(form); event('inquiry_form_started');
      }
    }, true);
    document.addEventListener('submit', e => {
      if (e.target.matches?.('form') && isInquiry()) event('inquiry_submit_attempt');
    }, true);
    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (/^tel:/i.test(href)) event('phone_click');
      else if (/^mailto:/i.test(href)) event('email_click');
      else if (/^https?:\/\/(?:wa\.me|(?:api\.)?whatsapp\.com)\//i.test(href)) event('whatsapp_click');
      else {
        let target; try { target = new URL(href, location.href); } catch { return; }
        if (!['livanerenovation.com','www.livanerenovation.com'].includes(target.hostname)) return;
        const p = target.pathname;
        if (/\/(?:quote|contact)(?:\.html)?\/?$/i.test(p)) event('inquiry_cta_click');
        else if (/\/projects(?:\/|\.html$|$)/i.test(p)) event('project_click');
        else if (/\/(?:kitchen-remodeling|bathroom-remodeling|tile-installation|interior-door-installation|millwork-installation|marble-restoration|terrazzo-restoration|concrete-polishing|floor-restoration|floor-polishing|epoxy-flooring|patio-remodeling)(?:\.html)?\/?$/i.test(p)) event('service_click');
      }
    }, true);
    const reached = new Set();
    let pending = false;
    function measure() {
      pending = false;
      if (!canMeasure()) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max <= 0) return;
      const percent = 100 * Math.max(0, scrollY) / max;
      for (const n of [25, 50, 75, 90]) {
        if (percent >= n && !reached.has(n)) { reached.add(n); event('scroll_' + n); }
      }
    }
    addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(measure); } }, {passive:true});
    requestAnimationFrame(measure);
  }

  function startClarity() {
    if (document.getElementById(clarityId) || navigator.globalPrivacyControl === true) return;

    window.clarity ||= function (...args) {
      (window.clarity.q ||= []).push(args);
    };
    signalConsent('granted');

    const tag = document.createElement('script');
    tag.id = clarityId;
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = 'https://www.clarity.ms/tag/zstfw32u2f';
    document.head.append(tag);
  }

  function initialize() {
    if (document.getElementById('livane-analytics-preferences')) return;

    const styles = document.createElement('link');
    styles.rel = 'stylesheet';
    styles.href = '/analytics-consent.css';
    document.head.append(styles);

    const preferences = document.createElement('div');
    preferences.id = 'livane-analytics-preferences';
    preferences.innerHTML = `
      <section id="livane-analytics-options" aria-labelledby="livane-analytics-title" hidden>
        <h2 id="livane-analytics-title">Your Website Experience</h2>
        <p>We use anonymous website measurements to improve our service. You may also allow optional session recordings with Microsoft Clarity, or decline all optional analytics.
          <a href="/privacy-policy.html">Privacy policy</a></p>
        <div class="livane-analytics-actions">
          <button type="button" data-analytics-choice="granted">Accept</button>
          <button type="button" data-analytics-choice="denied">Decline</button>
        </div>
      </section>
      <button type="button" data-analytics-settings aria-controls="livane-analytics-options"
        aria-expanded="false">Analytics preferences</button>
    `;
    document.body.append(preferences);

    const options = preferences.querySelector('section');
    const settings = preferences.querySelector('[data-analytics-settings]');
    const allow = preferences.querySelector('[data-analytics-choice="granted"]');

    function showOptions(open) {
      options.hidden = !open;
      settings.setAttribute('aria-expanded', String(open));
    }

    let choice = readChoice();
    showOptions(false);
    if (choice === 'granted') startClarity();
    else clearClarityCookies();
    bindBusinessEvents();

    settings.addEventListener('click', () => {
      showOptions(options.hidden);
      if (!options.hidden) allow.focus();
    });

    function applyChoice(nextChoice) {
      choice = nextChoice;
      if (choice === 'granted') {
        startClarity();
      } else if (document.getElementById(clarityId)) {
        signalConsent('denied');
        clearClarityCookies();
        // A fresh document removes the loaded tracker and its listeners.
        window.location.reload();
      } else {
        clearClarityCookies();
      }
    }

    for (const button of options.querySelectorAll('[data-analytics-choice]')) {
      button.addEventListener('click', () => {
        const nextChoice = button.dataset.analyticsChoice;
        document.cookie = `${preferenceCookie}=${nextChoice}; Max-Age=15552000; ${siteCookie}`;
        applyChoice(nextChoice);
        showOptions(false);
        settings.focus();
      });
    }

    function syncChoice() {
      const saved = readChoice();
      if (saved !== choice) {
        applyChoice(saved);
        showOptions(false);
      }
    }

    window.addEventListener('pageshow', syncChoice);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') syncChoice();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
