(function () {
  'use strict';

  const CONTACT_EMAIL = 'vvcafeph@gmail.com';
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_PATTERN = /^[0-9+()\-\s]{7,}$/;
  const PRELOADER_MIN_MS = 300;

  const $ = (id) => document.getElementById(id);
  const today = () => new Date().toISOString().split('T')[0];
  const firstName = (fullName) => fullName.split(' ')[0];

  function openMailClient(subject, body) {
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;
  }

  /* Theme follows the time of day: night from 4 pm to 5 am. */
  function initTheme() {
    const hour = new Date().getHours();
    document.documentElement.dataset.mode = hour >= 16 || hour < 5 ? 'night' : 'day';
  }

  function initMobileNav() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = $('nav');
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') setOpen(false);
    });
  }

  function initPreloader() {
    const preloader = $('preloader');
    if (!preloader) return;
    const started = Date.now();

    const hide = () => {
      const wait = Math.max(0, PRELOADER_MIN_MS - (Date.now() - started));
      setTimeout(() => {
        preloader.classList.add('is-done');
        setTimeout(() => { preloader.hidden = true; }, 300);
      }, wait);
    };

    if (document.readyState === 'complete') hide();
    else window.addEventListener('load', hide);
  }

  /* ---------- Home page: menu tabs ---------- */
  function initMenuTabs() {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    if (!tabs.length) return;

    const showTab = (name) => {
      tabs.forEach((tab) => {
        const active = tab.dataset.tab === name;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        $(tab.getAttribute('aria-controls')).hidden = !active;
      });
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => showTab(tab.dataset.tab));
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        next.focus();
        showTab(next.dataset.tab);
      });
    });

    document.querySelectorAll('.panel').forEach(paginate);
  }

  /* Shows one menu group per page and adds prev/next controls. */
  function paginate(panel) {
    const pages = [...panel.querySelectorAll('.menu-group')].map((heading) => {
      const page = document.createElement('div');
      page.className = 'menu-page';
      const list = heading.nextElementSibling;
      heading.before(page);
      page.append(heading, list);
      return page;
    });
    if (pages.length < 2) return;

    const pager = document.createElement('nav');
    pager.className = 'pager';
    pager.setAttribute('aria-label', 'Menu pages');
    panel.append(pager);

    let current = 0;

    const addButton = (label, ariaLabel, onClick) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-label', ariaLabel);
      button.addEventListener('click', onClick);
      pager.append(button);
      return button;
    };

    const prev = addButton('‹ Prev', 'Previous page', () => goTo(current - 1));
    const numbers = pages.map((page, i) => {
      const title = page.querySelector('.menu-group').textContent;
      return addButton(String(i + 1), `Page ${i + 1}: ${title}`, () => goTo(i));
    });
    const next = addButton('Next ›', 'Next page', () => goTo(current + 1));

    function goTo(index) {
      current = index;
      pages.forEach((page, i) => { page.hidden = i !== index; });
      numbers.forEach((button, i) => {
        if (i === index) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      });
      prev.disabled = index === 0;
      next.disabled = index === pages.length - 1;
    }

    goTo(0);
  }

  /* ---------- Home page: branch map ---------- */
  function initBranchMap() {
    const map = $('branch-map');
    if (!map) return;

    const mapLink = $('map-link');
    const branches = [...document.querySelectorAll('.branch')];

    const showBranch = (selected) => {
      const query = encodeURIComponent(selected.querySelector('.branch-btn').dataset.map);
      map.src = `https://www.google.com/maps?q=${query}&z=17&output=embed`;
      mapLink.href = `https://www.google.com/maps/search/?api=1&query=${query}`;
      branches.forEach((branch) => {
        const active = branch === selected;
        branch.classList.toggle('is-active', active);
        branch.querySelector('.branch-btn').setAttribute('aria-pressed', String(active));
      });
    };

    branches.forEach((branch) => {
      branch.addEventListener('click', (e) => {
        if (e.target.closest('a') || branch.classList.contains('is-active')) return;
        showBranch(branch);
      });
    });
  }

  /* ---------- Booking page ---------- */
  function initBookingForm() {
    const form = $('booking-form');
    if (!form) return;

    const status = $('booking-status');
    const otherEvent = $('eventOther');
    $('eventDate').min = today();

    const value = (name) => form.elements[name].value.trim();
    const checked = (name) => {
      const input = form.querySelector(`input[name="${name}"]:checked`);
      return input ? input.value : '';
    };
    const updateOtherEvent = (focus = false) => {
      const isOther = checked('eventType') === 'Others';
      otherEvent.disabled = !isOther;
      otherEvent.required = isOther;
      otherEvent.setAttribute('aria-required', String(isOther));
      if (isOther && focus) otherEvent.focus();
      else if (!isOther) otherEvent.value = '';
    };

    const showError = (id, message) => {
      $(`err-${id}`).textContent = message;
      return !message;
    };
    const checkField = (id, message) => {
      const valid = showError(id, message);
      $(id).setAttribute('aria-invalid', String(!valid));
      return valid;
    };
    const requireField = (id, message) => checkField(id, value(id) ? '' : message);

    form.querySelectorAll('input[name="eventType"]').forEach((radio) => {
      radio.addEventListener('change', () => updateOtherEvent(true));
    });
    updateOtherEvent();

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const eventType = checked('eventType');
      const services = [...form.querySelectorAll('input[name="service"]:checked')].map((input) => input.value);
      const guests = value('guests');

      let eventTypeError = '';
      if (!eventType) eventTypeError = 'Choose an event type.';
      else if (eventType === 'Others' && !value('eventOther')) {
        eventTypeError = 'Tell us what kind of event.';
      }
      otherEvent.setAttribute('aria-invalid', String(Boolean(eventTypeError && eventType === 'Others')));

      const results = [
        checkField('email', EMAIL_PATTERN.test(value('email')) ? '' : 'Enter a valid email address.'),
        requireField('fullname', 'Enter your full name.'),
        checkField('mobile', PHONE_PATTERN.test(value('mobile')) ? '' : 'Enter a valid mobile number.'),
        showError('eventType', eventTypeError),
        requireField('eventAddress', 'Enter the address of the event.'),
        requireField('startTime', 'Choose a start time.'),
        requireField('setupTime', 'Choose a setup access time.'),
        requireField('venue', 'Enter the venue name and address.'),
        showError('service', services.length ? '' : 'Choose Cafe Service, Bar Service, or both.')
      ];

      if (!results.every(Boolean)) {
        status.textContent = 'Please fix the highlighted fields.';
        const firstInvalid = form.querySelector('[aria-invalid="true"]') || form.querySelector('.error:not(:empty)');
        if (firstInvalid) firstInvalid.scrollIntoView({ block: 'center' });
        return;
      }

      const details = [
        ['Email', value('email')],
        ['Full Name', value('fullname')],
        ['Mobile Number', value('mobile')],
        ['Company/Organization', value('company') || '-'],
        ['Event Type', eventType === 'Others' && value('eventOther')
          ? `Others - ${value('eventOther')}`
          : eventType],
        ['Address of event', value('eventAddress')],
        ['Number of guests', guests || '-'],
        ['Date of Event', value('eventDate') || '-'],
        ['Service Start Time', value('startTime')],
        ['Service Duration', value('duration') || '-'],
        ['Setup Access Time', value('setupTime')],
        ['Venue Name & Address', value('venue')],
        ['Setup Area', value('setupArea') || '-'],
        ['Power & Water Access', checked('utilities') || '-'],
        ['Services', services.join(', ')],
        ['Drinks or flavors', value('flavors') || '-']
      ];

      // No backend yet: open the visitor's email app with the request pre-filled.
      openMailClient(
        `Mobile Bar Booking: ${value('fullname')}`,
        details.map(([label, text]) => `${label}: ${text}`).join('\n')
      );
      status.textContent = `Thanks, ${firstName(value('fullname'))}! Your email app should open with your request. ` +
        'Just press send to complete the booking.';
    });
  }

  /* ---------- Feedback page ---------- */
  function initFeedbackForm() {
    const form = $('feedback-form');
    if (!form) return;

    const status = $('feedback-status');
    const value = (name) => form.elements[name].value.trim();

    const check = (id, message, field = $(id)) => {
      $(`err-${id}`).textContent = message;
      if (field) field.setAttribute('aria-invalid', String(Boolean(message)));
      return !message;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const rating = form.querySelector('input[name="rating"]:checked');

      const results = [
        check('fb-name', value('name') ? '' : 'Enter your name.'),
        check('fb-email', EMAIL_PATTERN.test(value('email')) ? '' : 'Enter a valid email address.'),
        check('fb-visit', value('visit') ? '' : 'Choose an option.'),
        check('fb-rating', rating ? '' : 'Choose a rating.', null),
        check('fb-message', value('message') ? '' : 'Write your feedback.')
      ];

      if (!results.every(Boolean)) {
        status.textContent = 'Please fix the highlighted fields.';
        const firstInvalid = form.querySelector('[aria-invalid="true"]') || form.querySelector('.error:not(:empty)');
        if (firstInvalid) firstInvalid.scrollIntoView({ block: 'center' });
        return;
      }

      const details = [
        ['Name', value('name')],
        ['Email', value('email')],
        ['Experience', value('visit')],
        ['Rating', `${rating.value} out of 5`],
        ['Feedback', value('message')]
      ];

      // No backend yet: open the visitor's email app with the feedback pre-filled.
      openMailClient(
        `Feedback from ${value('name')}`,
        details.map(([label, text]) => `${label}: ${text}`).join('\n')
      );
      status.textContent = `Thank you, ${firstName(value('name'))}! Your email app should open. ` +
        'Just press send to share your feedback.';
    });
  }

  /* ---------- Testimonials page: screenshot lightbox ---------- */
  function initGallery() {
    const lightbox = $('lightbox');
    if (lightbox) {
      const image = $('lightbox-img');

      document.querySelectorAll('.shot').forEach((shot) => {
        shot.addEventListener('click', () => {
          const thumb = shot.querySelector('img');
          image.src = shot.dataset.full;
          image.alt = thumb.alt;
          lightbox.showModal();
        });
      });

      lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.close();
      });
    }

    const eventLightbox = $('event-lightbox');
    if (eventLightbox) {
      const eventImage = $('event-lightbox-img');
      const closeButton = $('event-lightbox-close');

      document.querySelectorAll('.home .slider .photo').forEach((photo) => {
        photo.tabIndex = 0;
        photo.setAttribute('role', 'button');
        photo.setAttribute('aria-label', `View ${photo.alt || 'event photo'} full size`);

        const openPhoto = () => {
          eventImage.src = photo.currentSrc || photo.src;
          eventImage.alt = photo.alt;
          eventLightbox.showModal();
          closeButton.focus();
        };

        photo.addEventListener('click', openPhoto);
        photo.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openPhoto();
          }
        });
      });

      closeButton.addEventListener('click', () => eventLightbox.close());
      eventLightbox.addEventListener('click', (event) => {
        if (event.target === eventLightbox) eventLightbox.close();
      });
    }
  }

  /* ---------- Homepage: recent events slider ---------- */
  function initHomeSlider() {
    const slides = [...document.querySelectorAll('.home .slider figure')];
    if (!slides.length) return;

    let current = slides.findIndex((slide) => !slide.hidden);
    if (current < 0) current = 0;

    document.querySelectorAll('.home .slider [data-step]').forEach((button) => {
      button.addEventListener('click', () => {
        slides[current].hidden = true;
        current = (current + Number(button.dataset.step) + slides.length) % slides.length;
        slides[current].hidden = false;
      });
    });
  }

  /* ---------- Homepage: quote form ---------- */
  function initQuoteForm() {
    const form = $('quote');
    if (!form) return;

    form.elements.date.min = today();

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const value = (name) => form.elements[name].value.trim();
      const addons = [...form.querySelectorAll('input[name="addon"]:checked')].map((input) => input.value);
      const details = [
        ['Full name', value('name')],
        ['Contact number', value('phone')],
        ['Email', value('email') || '-'],
        ['Event date', value('date') || '-'],
        ['Setup', value('setup')],
        ['Event type', value('type')],
        ['Package', value('package')],
        ['Add-ons', addons.join(', ') || 'None'],
        ['Event details', value('details') || '-']
      ];

      openMailClient(
        `Event Quote: ${value('name')}`,
        details.map(([label, text]) => `${label}: ${text}`).join('\n')
      );
      form.querySelector('output').textContent = 'Your email app has been opened with the quote details.';
    });
  }

  /* ---------- Footer inquiry form ---------- */
  function initInquiryForm() {
    const form = $('inquiry-form');
    const status = $('inquiry-status');

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const emailValid = EMAIL_PATTERN.test(email);

      form.email.setAttribute('aria-invalid', String(!emailValid));
      form.message.setAttribute('aria-invalid', String(!message));
      status.classList.toggle('is-error', !emailValid || !message);

      if (!emailValid || !message) {
        status.textContent = emailValid ? 'Write a message first.' : 'Enter a valid email address.';
        return;
      }

      // No backend yet: open the visitor's email app with the inquiry pre-filled.
      openMailClient(`Website inquiry from ${email}`, `${message}\n\nReply to: ${email}`);
      status.textContent = 'Thanks! Your email app should open. Press send to finish.';
      form.reset();
    });
  }

  /* ---------- Menu page: drink search and filters ---------- */
  function initDrinkMenu() {
    const grid = $('grid');
    if (!grid) return;

    const CATEGORIES = [
      ['all', 'All'],
      ['cafe', 'Cafe List'],
      ['bar', 'Bar List'],
      ['tea', 'Tea'],
      ['korean', 'Korean Specials']
    ];

    // Prices are [hot, cold] pairs, listed in the same order as the names.
    const drinks = [];
    const addGroup = (category, group, names, prices = []) => {
      names.forEach((name, i) => {
        const [hot, cold] = prices[i] || [];
        drinks.push({ name, category, group, hot, cold });
      });
    };

    addGroup('cafe', 'Coffee',
      ['Americano', 'Cafe Latte', 'Cappuccino', 'Salted Caramel', 'Cafe Mocha', 'Spanish Latte'],
      [[85, 100], [100, 120], [100, 120], [110, 130], [110, 130], [110, 130]]);
    addGroup('cafe', 'Non-Coffee',
      ['Matcha Latte', 'Oreo Matcha', 'Strawberry Matcha', 'Strawberry Latte'],
      [[110, 130], [null, 130], [null, 130], [null, 130]]);
    addGroup('bar', 'Classic Cocktails',
      ['Bela Luna', 'Amaretto Sour', 'Margarito', 'White Russian', 'Black Russian', 'Mudslide', 'Mai Tai']);
    addGroup('bar', 'Signature Cocktails',
      ['Taguig Sunset', 'Rainbow Paradise', 'Lago Verde', 'Laguna Punch', 'Gewang', 'Basag', 'V&V Slammer']);
    addGroup('bar', 'V&V Shooters',
      ['B52', 'Blowjob', '4th of July', 'AMF', 'Tequila Shot', 'Flaming', 'Ferrari']);
    addGroup('tea', 'Milk Tea',
      ['V&V Classic Thai', 'Premium Taro', 'Red Velvet', 'Matcha', 'Okinawa', 'Brown Sugar']);
    addGroup('tea', 'Fruit Tea',
      ['Lychee', 'Strawberry', 'Wintermelon', 'Yakult', 'Strawberry Yakult', 'Lychee Yakult']);
    addGroup('korean', 'Korean Specials',
      [
        'Yogurt Soju', 'Korean Screwdriver', 'Cojinganmek', 'Ujjujju Melony',
        'Energizer', 'Soju Coffee', 'Pineapple Soju', 'Soju Margarita', 'Korean Fruit Punch'
      ]);

    const svg = (paths) => `<svg viewBox="0 0 24 24">${paths}</svg>`;
    const ICONS = {
      cafe: svg(`
        <path d="M5 8h11v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V8z"/>
        <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/>
        <path d="M8 3v2M12 3v2"/>
      `),
      bar: svg(`
        <path d="M4 5h16l-8 9z"/>
        <path d="M12 14v6M8 20h8"/>
        <path d="M15 5l3-3"/>
      `),
      tea: svg(`
        <path d="M6 8h12l-1.5 12h-9z"/>
        <path d="M5 8h14"/>
        <path d="M13 8l2-5"/>
        <circle cx="10" cy="17" r=".7"/>
        <circle cx="12.5" cy="17.6" r=".7"/>
        <circle cx="14" cy="16" r=".7"/>
      `),
      korean: svg(`
        <path d="M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z"/>
        <path d="M8 13h8M8 18h8"/>
      `)
    };

    const state = { category: 'all', group: 'all', query: '' };
    const filtersButton = $('fbtn');
    const filtersPanel = $('panel');
    const badge = $('badge');
    const searchInput = $('q');

    const createElement = (tag, className, text) => {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text !== undefined) el.textContent = text;
      return el;
    };

    const createChip = (label, pressed, onClick) => {
      const chip = createElement('button', 'chip', label);
      chip.type = 'button';
      chip.setAttribute('aria-pressed', pressed);
      chip.addEventListener('click', onClick);
      return chip;
    };

    const createPrice = (label, amount) => {
      const price = document.createElement('span');
      price.append(createElement('b', '', `₱${amount}`), createElement('small', '', label));
      return price;
    };

    const createCard = (drink) => {
      const card = createElement('li', 'drink-card');
      card.dataset.cat = drink.category;

      const art = createElement('div', 'drink-ph');
      art.setAttribute('aria-hidden', 'true');
      art.innerHTML = ICONS[drink.category];

      card.append(art, createElement('div', 'drink-group', drink.group), createElement('h3', '', drink.name));

      if (drink.hot || drink.cold) {
        const prices = createElement('div', 'drink-prices');
        if (drink.hot) prices.append(createPrice('Hot · 12oz', drink.hot));
        if (drink.cold) prices.append(createPrice('Cold · 16oz', drink.cold));
        card.append(prices);
      }
      return card;
    };

    const resetFilters = () => {
      Object.assign(state, { category: 'all', group: 'all', query: '' });
      searchInput.value = '';
      render();
    };

    const createEmptyState = () => {
      const empty = createElement('li', 'menu-empty', 'No drinks match your search.');
      empty.append(document.createElement('br'), createChip('Clear filters', false, resetFilters));
      return empty;
    };

    function renderFilters() {
      $('cats').replaceChildren(...CATEGORIES.map(([key, label]) =>
        createChip(label, state.category === key, () => {
          Object.assign(state, { category: key, group: 'all' });
          render();
        })));

      const groups = state.category === 'all'
        ? []
        : [...new Set(drinks.filter((d) => d.category === state.category).map((d) => d.group))];
      const options = groups.length > 1 ? [['all', 'All types'], ...groups.map((g) => [g, g])] : [];

      $('groups').replaceChildren(...options.map(([key, label]) =>
        createChip(label, state.group === key, () => {
          state.group = key;
          render();
        })));
    }

    function render() {
      renderFilters();

      const activeFilters = (state.category !== 'all') + (state.group !== 'all');
      badge.hidden = !activeFilters;
      badge.textContent = activeFilters;

      const term = state.query.trim().toLowerCase();
      const results = drinks.filter((d) =>
        (state.category === 'all' || d.category === state.category) &&
        (state.group === 'all' || d.group === state.group) &&
        (!term || `${d.name} ${d.group}`.toLowerCase().includes(term)));

      grid.replaceChildren(...(results.length ? results.map(createCard) : [createEmptyState()]));
      $('count').textContent = results.length ? `${results.length} ${results.length === 1 ? 'drink' : 'drinks'}` : '';
    }

    searchInput.addEventListener('input', (e) => {
      state.query = e.target.value;
      render();
    });
    filtersButton.addEventListener('click', () => {
      filtersPanel.hidden = !filtersPanel.hidden;
      filtersButton.setAttribute('aria-expanded', String(!filtersPanel.hidden));
    });

    render();
  }

  initTheme();
  initPreloader();
  initMobileNav();
  initInquiryForm();
  initMenuTabs();
  initBranchMap();
  initBookingForm();
  initFeedbackForm();
  initGallery();
  initHomeSlider();
  initQuoteForm();
  initDrinkMenu();
})();
