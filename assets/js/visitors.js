/* SDG SGO visitor recognition (Apollo) with an organization filter. Runs for every visitor, all regions.
 *
 *  1. Browsers that send Global Privacy Control are never tracked and no lookup is made (silent opt-out).
 *  2. Bots and headless browsers are skipped.
 *  3. We ask our own small Cloudflare service (/visit) who owns the visitor's network. It answers load true/false:
 *     homes, schools, churches, small businesses = true; cloud/data-center traffic and large non-school companies = false.
 *  4. Only when true is Apollo's tracker loaded.
 *  5. Skipped visits are logged by the service as: network owner name, reason, page path, country, time. No IP address.
 * Debug: add ?apollodebug=1 to any page to see the decision in the browser console.
 */
(function () {
  'use strict';
  var APOLLO_APP_ID = '6a74e7186eb280001427515e'; // the account's single Apollo tracker; SDG SGO is told apart by its own tracked domain (sdgsgo.org)
  var VISIT_URL = 'https://sdgsgo-lead.annasis.workers.dev/visit';
  var CACHE_KEY = 'sdgsgoVisitDecision';       // sessionStorage: remembered filter answer
  var TIMEOUT_MS = 2500;
  var BOT_UA = /bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|selenium|lighthouse|pingdom|uptime|monitor|scan|curl|wget|python|httpclient|java\//i;
  var debug = /[?&]apollodebug=1/.test(location.search);
  function log(m, x) { if (debug && window.console) console.log('[SDG SGO visitors] ' + m, x || ''); }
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

  function apply(d) {
    window.__sdgsgoVisitDecision = d;
    if (!d.load) { log('SKIP Apollo', d.why); return; }
    log('LOAD Apollo', d.why);
    loadApollo();
  }

  function decide() {
    if (gpc() || isBot()) { log('no tracking (Global Privacy Control or bot)'); return; }
    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { }
    if (cached && !debug) { apply(cached); return; }
    var done = false;
    function finish(d) {
      if (done) return; done = true;
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) { }
      apply(d);
    }
    var t = setTimeout(function () { finish({ load: true, why: 'lookup timeout, allow' }); }, TIMEOUT_MS);
    fetch(VISIT_URL + '?p=' + encodeURIComponent(location.pathname), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) { clearTimeout(t); finish({ load: !!d.load, why: d.why || '' }); })
      .catch(function () { clearTimeout(t); finish({ load: true, why: 'lookup error, allow' }); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decide); else decide();
})();
