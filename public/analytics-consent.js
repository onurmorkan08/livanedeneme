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

  function startClarity() {
    if (document.getElementById(clarityId)) return;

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
        <h2 id="livane-analytics-title">Optional analytics</h2>
        <p>We use Microsoft Clarity to understand how visitors use our public pages.
          <a href="/privacy-policy.html">Privacy policy</a></p>
        <div class="livane-analytics-actions">
          <button type="button" data-analytics-choice="granted">Allow analytics</button>
          <button type="button" data-analytics-choice="denied">Decline analytics</button>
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
    showOptions(!choice);
    if (choice === 'granted') startClarity();
    else clearClarityCookies();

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
        showOptions(!saved);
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
