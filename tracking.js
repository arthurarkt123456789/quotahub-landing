/*
 * Suivi Google (Analytics + Ads) et consentement, pour TOUTES les pages.
 * Ne pas recopier ce code dans une page : charger ce fichier dans <head> avec
 *   <script src="/tracking.js"></script>
 */
(function () {
  var GA_ID = 'G-XKXKBHGNNS';
  var ADS_ID = 'AW-17452501333';
  var ADS_CONVERSION = 'AW-17452501333/r9dgCIW6_OgcENWSgIJB'; // "Invio modulo contatti"
  var CLICK_IDS = ['gclid', 'gbraid', 'wbraid'];
  var UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term'];
  var KEY = 'qh_origin';

  function store(area, key, value) {
    try {
      if (value === undefined) return window[area].getItem(key);
      window[area].setItem(key, value);
    } catch (e) { return null; }
  }
  function accepted() { return store('localStorage', 'cookie_consent') === 'accepted'; }
  function consent(granted) {
    var v = granted ? 'granted' : 'denied';
    return { analytics_storage: v, ad_storage: v, ad_user_data: v, ad_personalization: v };
  }

  /* Google tag + Consent Mode v2 */
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  var defaults = consent(false);
  defaults.wait_for_update = 500;
  gtag('consent', 'default', defaults);
  if (accepted()) gtag('consent', 'update', consent(true));
  gtag('js', new Date());
  gtag('config', GA_ID);
  gtag('config', ADS_ID);
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);

  /* Origine du visiteur, lue dans l'adresse de la page */
  var params = new URLSearchParams(location.search);
  var origin = {};
  CLICK_IDS.concat(UTMS).forEach(function (k) {
    var v = params.get(k);
    if (v) origin[k] = v.slice(0, 200);
  });
  function saveOrigin() {
    if (Object.keys(origin).length) store('sessionStorage', KEY, JSON.stringify(origin));
  }
  if (accepted()) {
    if (Object.keys(origin).length) saveOrigin();
    else { try { origin = JSON.parse(store('sessionStorage', KEY)) || {}; } catch (e) { origin = {}; } }
  }

  function describeOrigin() {
    var fromAds = CLICK_IDS.some(function (k) { return origin[k]; });
    var parts = [fromAds ? 'Google Ads' : (origin.utm_source || 'non rilevata')];
    UTMS.slice(1).forEach(function (k) { if (origin[k]) parts.push(k + '=' + origin[k]); });
    // L'identifiant du clic n'est transmis qu'avec l'accord du visiteur.
    if (accepted()) CLICK_IDS.forEach(function (k) { if (origin[k]) parts.push(k + '=' + origin[k]); });
    parts.push('pagina=' + location.pathname);
    return '[Origine: ' + parts.join(' | ') + ']';
  }

  window.QH = {
    /* Ajoute l'origine au message : elle arrive dans le mail et dans le Google Sheet. */
    withOrigin: function (message) {
      return (message ? message + '\n' : '') + describeOrigin();
    },
    /* A appeler une seule fois, apres un envoi reussi. */
    conversion: function () {
      gtag('event', 'conversion', { send_to: ADS_CONVERSION, value: 1.0, currency: 'EUR' });
    }
  };

  /* Bandeau cookies */
  window.cookieChoice = function (ok) {
    store('localStorage', 'cookie_consent', ok ? 'accepted' : 'rejected');
    var b = document.getElementById('cookie-banner');
    if (b) b.style.display = 'none';
    gtag('consent', 'update', consent(ok));
    if (ok) saveOrigin();
  };
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('cookie-banner');
    if (b && !store('localStorage', 'cookie_consent')) b.style.display = 'block';
  });
})();
