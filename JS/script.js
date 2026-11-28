(function () {
  var root = document.documentElement;
  var modeButtons = document.querySelectorAll('[data-set-mode]');
  var modeNote = document.getElementById('mode-note');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  var notes = {
    day: 'Open 7:00 am to 4:00 pm. Espresso, filter and pastries.',
    night: 'Open 4:00 pm to 11:00 pm. Cocktails, wine and small plates.'
  };

  /* ---------- Day / night mode ---------- */
  function setMode(mode, userChosen) {
    root.setAttribute('data-mode', mode);
    modeButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-mode') === mode));
    });
    modeNote.textContent = notes[mode];
    showTab(mode === 'night' ? 'cocktails' : 'coffee');
    if (userChosen) {
      try { localStorage.setItem('tinypour-mode', mode); } catch (e) {}
    }
  }

  function initialMode() {
    try {
      var saved = localStorage.getItem('tinypour-mode');
      if (saved === 'day' || saved === 'night') return saved;
    } catch (e) {}
    var hour = new Date().getHours();
    return hour >= 16 || hour < 5 ? 'night' : 'day';
  }

  modeButtons.forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-set-mode'), true); });
  });

  /* ---------- Menu tabs ---------- */
  function showTab(name) {
    tabs.forEach(function (t) {
      var active = t.getAttribute('data-tab') === name;
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
    });
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showTab(t.getAttribute('data-tab')); });
    t.addEventListener('keydown', function (e) {
      var next;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); next.focus(); showTab(next.getAttribute('data-tab')); }
    });
  });

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- Reservation form ---------- */
  var form = document.getElementById('reserve-form');
  var status = document.getElementById('form-status');
  var dateInput = document.getElementById('date');
  dateInput.min = new Date().toISOString().split('T')[0];

  function setError(id, message) {
    var input = document.getElementById(id);
    document.getElementById('err-' + id).textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var date = form.date.value;

    var ok = [
      setError('name', name ? '' : 'Enter your name.'),
      setError('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Enter a valid email address.'),
      setError('date', date ? '' : 'Choose a date.')
    ].every(Boolean);

    if (!ok) { status.textContent = ''; return; }

    /* TODO: send the data to your backend or a form service here. */
    status.textContent = 'Thanks, ' + name.split(' ')[0] + '. We’ll email ' + email + ' to confirm your stool.';
    form.reset();
    form.guests.value = '2';
  });

  /* ---------- Preloader ---------- */
  var preloader = document.getElementById('preloader');
  var started = Date.now();
  var MIN_SHOW = 1500; /* one full pour, in milliseconds */

  function hidePreloader() {
    var wait = Math.max(0, MIN_SHOW - (Date.now() - started));
    setTimeout(function () {
      preloader.classList.add('is-done');
      setTimeout(function () { preloader.hidden = true; }, 600);
    }, wait);
  }
  if (document.readyState === 'complete') hidePreloader();
  else window.addEventListener('load', hidePreloader);

  document.getElementById('year').textContent = new Date().getFullYear();
  setMode(initialMode(), false);
})();