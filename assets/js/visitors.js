/* SDG SGO visitor recognition (Apollo) with a consent notice and an organization filter.
 *
 * What happens:
 *  1. Visitors who declined, or whose browser sends Global Privacy Control, are never tracked and no lookup is made.
 *  2. Bots and headless browsers are skipped.
 *  3. We ask our own small Cloudflare service (/visit) who owns the visitor's network. It answers load true/false:
 *     homes, schools, churches, small businesses = true; cloud/data-center traffic and large non-school companies = false.
 *  4. Only when true is Apollo's tracker loaded. Visitors in the EU, UK and Switzerland (or when the region is unknown)
 *     must click Accept first. Elsewhere the tracker runs unless the visitor clicks Decline.
 *  5. Skipped visits are logged by the service as: network owner name, reason, page path, country, time. No IP address.
 * Debug: add ?apollodebug=1 to any page to see the decision in the browser console.
 */
(function () {
  'use strict';
  var APOLLO_APP_ID = '6a74e7186eb280001427515e'; // the account's single Apollo tracker; SDG SGO is told apart by its own tracked domain (sdgsgo.org)
  var VISIT_URL = 'https://sdgsgo-lead.annasis.workers.dev/visit';
  var CONSENT_KEY = 'sdgsgo_cookie_consent';   // localStorage: accepted | declined
  var CACHE_KEY = 'sdgsgoVisitDecision';       // sessionStorage: remembered filter answer
  var TIMEOUT_MS = 2500;
  var BOT_UA = /bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|selenium|lighthouse|pingdom|uptime|monitor|scan|curl|wget|python|httpclient|java\//i;
  var debug = /[?&]apollodebug=1/.test(location.search);
  function log(m, x) { if (debug && window.console) console.log('[SDG SGO visitors] ' + m, x || ''); }

  function getConsent() { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) { } }
  function isBot() { return navigator.webdriver === true || BOT_UA.test(navigator.userAgent || ''); }
  function gpc() { return navigator.globalPrivacyControl === true; }

  function loadApollo() {
    if (window.__sdgsgoApolloLoaded) { run(); return; }
    window.__sdgsgoApolloLoaded = true;
    var s = document.createElement('script');
    s.src = 'https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache=' + Math.random().toString(36).substring(7);
    s.async = true; s.defer = true; s.onload = run;
    document.head.appendChild(s);
    function run() { if (window.trackingFunctions && window.trackingFunctions.onLoad) window.trackingFunctions.onLoad({ appId: APOLLO_APP_ID }); }
  }

  var waiting = false; // true when an opt-in visitor still needs to click Accept

  function decide() {
    if (getConsent() === 'declined' || gpc() || isBot()) { log('no tracking (declined, GPC or bot)'); return; }
    var accepted = getConsent() === 'accepted';
    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { }
    if (cached && !debug && (cached.c === accepted || !cached.optIn)) { apply(cached); return; }
    var done = false;
    function finish(d) {
      if (done) return; done = true;
      d.c = accepted;
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) { }
      apply(d);
    }
    var t = setTimeout(function () { finish({ load: true, optIn: true, why: 'lookup timeout, allow after consent' }); }, TIMEOUT_MS);
    fetch(VISIT_URL + '?p=' + encodeURIComponent(location.pathname) + (accepted ? '&c=1' : ''), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) { clearTimeout(t); finish({ load: !!d.load, optIn: !!d.optIn, why: d.why || '' }); })
      .catch(function () { clearTimeout(t); finish({ load: true, optIn: true, why: 'lookup error, allow after consent' }); });
  }

  function apply(d) {
    window.__sdgsgoVisitDecision = d;
    if (!d.load) { log('SKIP Apollo', d.why); return; }
    if (d.optIn && getConsent() !== 'accepted') { waiting = true; log('WAIT for Accept (opt-in region)', d.why); return; }
    log('LOAD Apollo', d.why);
    loadApollo();
  }

  // ---- consent notice ----
  var banner;
  function closeBanner() { if (banner && banner.parentNode) banner.parentNode.removeChild(banner); banner = null; }
  function choose(v) {
    setConsent(v); closeBanner();
    try { sessionStorage.removeItem(CACHE_KEY); } catch (e) { }
    if (v === 'accepted') decide();
    else log('declined: tracker will not load on later pages');
    var st = document.querySelector('.cookie-status'); if (st) st.textContent = v === 'accepted' ? 'Accepted' : 'Declined';
  }
  function showBanner() {
    if (banner || document.getElementById('cookie-banner')) return;
    var priv = document.querySelector('a[href$="privacy/"]');
    var href = priv ? priv.getAttribute('href') : '/privacy/';
    banner = document.createElement('div');
    banner.id = 'cookie-banner'; banner.className = 'cookie-banner';
    banner.setAttribute('role', 'region'); banner.setAttribute('aria-label', 'Cookie notice');
    banner.innerHTML = '<p>We use a visitor-recognition cookie from Apollo to learn which schools and organizations visit this site, so we can reach the ones that may want to help. It is not used for ads. <a href="' + href + '#cookies">How it works</a></p>' +
      '<div class="cookie-actions"><button type="button" class="btn btn-secondary btn-sm cookie-decline">Decline</button><button type="button" class="btn btn-primary btn-sm cookie-accept">Accept</button></div>';
    document.body.appendChild(banner);
    banner.querySelector('.cookie-accept').addEventListener('click', function () { choose('accepted'); });
    banner.querySelector('.cookie-decline').addEventListener('click', function () { choose('declined'); });
  }

  function init() {
    // Footer / privacy page "Cookie settings" link reopens the notice.
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
      if (a) { e.preventDefault(); showBanner(); }
    });
    if (gpc()) { log('Global Privacy Control on: not tracking'); return; }
    if (!getConsent() && !isBot()) showBanner();
    decide();
  }
  window.__sdgsgoVisitors = { decide: decide, consent: getConsent };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
