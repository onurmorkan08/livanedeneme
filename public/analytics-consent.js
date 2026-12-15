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


  // US-only business events; fixed labels only, no form values or raw URLs.
  let regionAllowed = false;
  let businessEventsBound = false;
  function bindBusinessEvents() {
    if (businessEventsBound) return;
    businessEventsBound = true;
    const canMeasure = () => regionAllowed && readChoice() !== 'denied' &&
      navigator.globalPrivacyControl !== true && !privateRoute.test(location.pathname) &&
      !(location.pathname === '/contact' && location.search);
    const canCollect = () => canMeasure() &&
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
    if (!regionAllowed || readChoice() === 'denied' || document.getElementById(clarityId) || navigator.globalPrivacyControl === true || privateRoute.test(location.pathname) || (location.pathname === '/contact' && location.search)) return;
    // Public static documents are isolated from the CRM's Next.js client navigation.
    if (location.pathname !== '/' && !/\.html$/i.test(location.pathname)) return;

    window.clarity ||= function (...args) {
      (window.clarity.q ||= []).push(args);
    };
    signalConsent(readChoice() === 'granted' ? 'granted' : 'denied');
    const maskFields = root => {
      if (root.matches?.('form,input,textarea,select,[contenteditable]')) root.setAttribute('data-clarity-mask','true');
      root.querySelectorAll?.('form,input,textarea,select,[contenteditable]').forEach(el => el.setAttribute('data-clarity-mask','true'));
    };
    maskFields(document);
    new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(n => { if (n.nodeType === 1) maskFields(n); }))).observe(document.body,{childList:true,subtree:true});

    const tag = document.createElement('script');
    tag.id = clarityId;
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = 'https://www.clarity.ms/tag/zstfw32u2f';
    document.head.append(tag);
  }

  async function initialize() {
    // No banner or prompt. The opt-out is an ordinary control on the privacy policy.
    const optOut = document.getElementById('livane-analytics-optout');
    if (optOut) {
      const paint = () => {
        optOut.textContent = readChoice() === 'denied' ? 'Optional analytics disabled' : 'Disable optional analytics';
        optOut.disabled = readChoice() === 'denied';
      };
      paint();
      optOut.addEventListener('click', () => {
        document.cookie = preferenceCookie + '=denied; Max-Age=31536000; ' + siteCookie;
        if (typeof window.clarity === 'function') signalConsent('denied');
        clearClarityCookies();
        window.location.reload();
      });
    }
    function syncChoice() {
      if (readChoice() === 'denied' || navigator.globalPrivacyControl === true) {
        regionAllowed = false;
        clearClarityCookies();
        if (document.getElementById(clarityId)) {
          signalConsent('denied');
          window.location.reload();
        }
      }
    }
    addEventListener('pageshow', syncChoice);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncChoice(); });
    if (readChoice() === 'denied' || navigator.globalPrivacyControl === true) {
      clearClarityCookies();
      return;
    }
    try {
      const response = await fetch('/api/public-analytics', { cache:'no-store', credentials:'same-origin', referrerPolicy:'no-referrer' });
      if (!response.ok || (await response.json()).enabled !== true) return;
    } catch { return; }
    if (readChoice() === 'denied' || navigator.globalPrivacyControl === true) return;
    regionAllowed = true;
    startClarity();
    bindBusinessEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
