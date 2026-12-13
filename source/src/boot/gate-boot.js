/*
 * The opening doors are written into the page at build time (staticGate() in vite.config.js), so the
 * names and "Open the Invitation" show before the page's script (about half a megabyte) has loaded.
 * This small script makes them work until then. The build puts it at the top of the page, so it runs
 * before the doors are drawn:
 *  · it picks the language the page will open in (as initialLanguage() in src/i18n.jsx) and shows the
 *    doors' words in it, and greets the guest by name on a personal link (as readGuest() in src/guest.js);
 *  · a tap on English · اردو · سنڌي switches at once (and is remembered, so the page keeps it);
 *  · a tap on "Open the Invitation", "Open without music" or anywhere on the doors is kept until
 *    the page is ready, which then carries it out (OpeningGate), and the button shows it is on its way.
 * A plain script (no modules or newer syntax), inlined by the build.
 */
(function () {
  var root = document.documentElement;
  var codes = ['en', 'ur', 'sd'];
  var lang = null;
  var guest = '';

  var setLanguage = function (code) {
    lang = code;
    root.lang = code;
    root.dir = code === 'en' ? 'ltr' : 'rtl';
    root.setAttribute('data-boot-lang', code);
    var gate = document.querySelector('[data-static-gate]');
    if (gate) gate.setAttribute('aria-labelledby', 'gate-title-' + code);
  };

  try {
    lang = localStorage.getItem('wedding-language');
  } catch (e) {
    /* storage unavailable */
  }
  if (codes.indexOf(lang) < 0) {
    lang = 'en';
    var preferred = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < preferred.length; i += 1) {
      var code = String(preferred[i]).slice(0, 2).toLowerCase();
      if (codes.indexOf(code) >= 0) {
        lang = code;
        break;
      }
    }
  }
  setLanguage(lang);

  try {
    guest = new URLSearchParams(window.location.search).get('to') || '';
  } catch (e) {
    /* very old browser: no personal greeting until the page has loaded */
  }
  guest = guest.replace(/\s+/g, ' ').trim();
  if (guest.length > 64) {
    var cut = guest.slice(0, 65);
    var lastSpace = cut.lastIndexOf(' ');
    guest = (lastSpace > 0 ? cut.slice(0, lastSpace) : guest.slice(0, 64)).replace(/[,;:\s]+$/, '');
  }
  if (!guest) {
    try {
      var saved = JSON.parse(localStorage.getItem('pamoora-guest') || 'null');
      guest = saved && saved.to ? String(saved.to) : '';
    } catch (e) {
      guest = '';
    }
  }
  if (guest) {
    // "Dear Sharma Family," appears with the doors, even if the page arrives slowly (gate-boot.css)
    root.setAttribute('data-boot-guest', '');
    root.style.setProperty('--boot-guest', JSON.stringify(guest));
  }

  // Run just after the doors in the page: the doors' label in this language
  window.__gateFill = function () {
    setLanguage(lang);
    // The doors' words begin to rise into place now; the page's own doors carry on from here (OpeningGate)
    window.__gateShownAt = window.performance && performance.now ? performance.now() : undefined;
  };

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (window.__gateLive || !target.closest || !target.closest('[data-static-gate]')) return;
    var choice = target.closest('[role="group"] button[lang]');
    if (choice) {
      try {
        localStorage.setItem('wedding-language', choice.getAttribute('lang'));
      } catch (e) {
        /* storage unavailable: the page opens in the language it picked */
      }
      setLanguage(choice.getAttribute('lang'));
      // The other language's words show at once, without replaying the reveal (gate-boot.css)
      root.setAttribute('data-boot-switched', '');
      return;
    }
    var action = target.closest('[data-gate-action]');
    if (!action && target.closest('button, a, [role="group"]')) return;
    window.__gateRequest = action ? action.getAttribute('data-gate-action') : 'open';
    root.setAttribute('data-boot-pending', '');
  });
})();
