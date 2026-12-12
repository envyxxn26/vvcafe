/* Order Now page: browse drinks, add them to a cart and place an order. */
(function () {
  'use strict';

  const menuEl = document.getElementById('order-menu');
  if (!menuEl) return;

  const $ = (id) => document.getElementById(id);
  const peso = (n) => `₱${n.toLocaleString('en-PH')}`;

  // Bar drinks are sold by the pint; Korean specials are served by the 12oz glass.
  const PINT_ML = 'Pint (16oz)';
  const KOREAN_SIZE = '12oz';
  const DESCRIPTIONS = {
    'Americano': 'Bold espresso lengthened with water for a clean, smooth cup.',
    'Cafe Latte': 'Espresso with silky steamed milk and a light layer of foam.',
    'Cappuccino': 'Equal parts espresso, steamed milk and thick velvety foam.',
    'Salted Caramel': 'Espresso and milk sweetened with caramel and a pinch of sea salt.',
    'Cafe Mocha': 'Espresso, rich chocolate and steamed milk in one comforting cup.',
    'Spanish Latte': 'Espresso with sweetened condensed milk for a creamy, sweet finish.',
    'Matcha Latte': 'Ceremonial-style matcha whisked with creamy milk.',
    'Oreo Matcha': 'Matcha latte topped with crushed Oreo cookies.',
    'Strawberry Matcha': 'Fresh strawberry layered with earthy matcha and milk.',
    'Strawberry Latte': 'Strawberry puree layered with cold milk.',
    'Bela Luna': 'Our house cocktail, smooth and lightly sweet.',
    'Amaretto Sour': 'Almond-sweet amaretto balanced with fresh citrus.',
    'Margarita': 'Tequila, lime and orange liqueur with a salted rim.',
    'White Russian': 'Vodka and coffee liqueur topped with cream.',
    'Black Russian': 'Vodka and coffee liqueur served simple and strong.',
    'Mudslide': 'Vodka, coffee and Irish cream blended into a dessert-like drink.',
    'Mai Tai': 'Rum, orange liqueur and almond syrup with a citrus kick.',
    'Taguig Sunset': 'A fruity layered cocktail that fades from orange to red.',
    'Rainbow Paradise': 'A colourful tropical blend, sweet and refreshing.',
    'Lago Verde': 'A cool green cocktail with melon and lime notes.',
    'Laguna Punch': 'A fruity punch-style cocktail made to share.',
    'Gewang': 'A signature V&V mix with a bright, citrusy bite.',
    'Basag': 'A bold house cocktail with a strong kick.',
    'V&V Slammer': 'Our signature slammer, built to be taken in one go.',
    'B52': 'Layered coffee liqueur, Irish cream and orange liqueur.',
    'Blowjob': 'A creamy layered shooter finished with whipped cream.',
    '4th of July': 'A red, white and blue layered shooter.',
    'AMF': 'Adios Motherf*cker: a potent mix of spirits with a blue citrus twist.',
    'Tequila Shot': 'Classic tequila served with salt and lime.',
    'Flaming': 'A layered shooter set alight for a warm, bold finish.',
    'Ferrari': 'A smooth red shooter with a sweet herbal edge.',
    'V&V Classic Thai': 'Strong Thai tea with creamy milk and brown sugar pearls.',
    'Premium Taro': 'Sweet, nutty taro blended with creamy milk tea.',
    'Red Velvet': 'Rich red velvet flavour over milk tea with a cream cheese finish.',
    'Matcha': 'Earthy matcha green tea with fresh milk.',
    'Okinawa': 'Roasted brown sugar milk tea with a deep caramel flavour.',
    'Brown Sugar': 'Milk tea sweetened with slow-cooked brown sugar syrup.',
    'Lychee': 'Fragrant green tea with sweet lychee fruit.',
    'Strawberry': 'Fresh strawberry fruit tea, light and tangy.',
    'Wintermelon': 'Mellow, caramel-sweet wintermelon tea.',
    'Yakult': 'Fruit tea with creamy, tangy Yakult.',
    'Strawberry Yakult': 'Strawberry tea blended with tangy Yakult.',
    'Lychee Yakult': 'Lychee tea blended with tangy Yakult.',
    'Yogurt Soju': 'Soju mixed with creamy yogurt, sweet and smooth.',
    'Korean Screwdriver': 'Soju and orange juice, a simple and refreshing pour.',
    'Cojinganmek': 'A Korean-style soju mix, easy to drink.',
    'Ujjujju Melony': 'Soju with sweet melon flavour.',
    'Energizer': 'Soju with an energy drink kick.',
    'Soju Coffee': 'Soju with coffee for a bittersweet twist.',
    'Pineapple Soju': 'Soju with sweet pineapple, bright and tropical.',
    'Soju Margarita': 'A soju take on the classic margarita.',
    'Korean Fruit Punch': 'A fruity soju punch, perfect for sharing.'
  };
  const servingOptions = (prices) => Object.entries(prices).map(([serving, price]) => (
    serving === 'Hot' ? { serving: 'Hot', size: '12oz', price } : { serving: 'Iced', size: '16oz', price }));
  const groups = [];
  const addGroup = (category, name, items, price, alcoholic) => {
    const unit = category === 'korean' ? 'glass' : alcoholic ? 'pint' : 'drink';
    groups.push({
      category,
      name,
      alcoholic,
      unit,
      drinks: items.map((item) => {
        const [drink, prices] = Array.isArray(item) ? item : [item, null];
        return {
          name: drink,
          group: name,
          category,
          alcoholic,
          unit,
          description: DESCRIPTIONS[drink] || `${drink} from our ${name.toLowerCase()} menu.`,
          options: alcoholic
            ? [{ serving: null, size: unit === 'glass' ? KOREAN_SIZE : PINT_ML, price }]
            : servingOptions(prices)
        };
      })
    });
  };

  addGroup('cafe', 'Coffee', [
    ['Americano', { Hot: 85, Cold: 100 }],
    ['Cafe Latte', { Hot: 100, Cold: 120 }],
    ['Cappuccino', { Hot: 100, Cold: 120 }],
    ['Salted Caramel', { Hot: 110, Cold: 130 }],
    ['Cafe Mocha', { Hot: 110, Cold: 130 }],
    ['Spanish Latte', { Hot: 110, Cold: 130 }]
  ]);
  addGroup('cafe', 'Non-Coffee', [
    ['Matcha Latte', { Hot: 110, Cold: 130 }],
    ['Oreo Matcha', { Cold: 130 }],
    ['Strawberry Matcha', { Cold: 130 }],
    ['Strawberry Latte', { Cold: 130 }]
  ]);
  addGroup('bar', 'Classic Cocktails',
    ['Bela Luna', 'Amaretto Sour', 'Margarito', 'White Russian', 'Black Russian', 'Mudslide', 'Mai Tai'], 380, true);
  addGroup('bar', 'Signature Cocktails',
    ['Taguig Sunset', 'Rainbow Paradise', 'Lago Verde', 'Laguna Punch', 'Gewang', 'Basag', 'V&V Slammer'], 450, true);
  addGroup('bar', 'V&V Shooters',
    ['B52', 'Blowjob', '4th of July', 'AMF', 'Tequila Shot', 'Flaming', 'Ferrari'], 420, true);
  addGroup('tea', 'Milk Tea',
    ['V&V Classic Thai', 'Premium Taro', 'Red Velvet', 'Matcha', 'Okinawa', 'Brown Sugar']
      .map((n) => [n, { Cold: 120 }]));
  addGroup('tea', 'Fruit Tea',
    ['Lychee', 'Strawberry', 'Wintermelon', 'Yakult', 'Strawberry Yakult', 'Lychee Yakult']
      .map((n) => [n, { Cold: 110 }]));
  addGroup('korean', 'Korean Specials',
    [
      'Yogurt Soju', 'Korean Screwdriver', 'Cojinganmek', 'Ujjujju Melony',
      'Energizer', 'Soju Coffee', 'Pineapple Soju', 'Soju Margarita', 'Korean Fruit Punch'
    ],
    400, true);

  // Best sellers, most popular first; everything else follows in menu order.
  const POPULAR = ['Cafe Latte', 'Spanish Latte', 'Matcha Latte', 'V&V Classic Thai', 'Premium Taro', 'Brown Sugar',
    'Americano', 'Salted Caramel', 'Okinawa', 'Mai Tai', 'White Russian', 'Margarito', 'Taguig Sunset',
    'V&V Slammer', 'Soju Margarita', 'Yogurt Soju', 'Korean Fruit Punch', 'Strawberry Matcha'];
  const allDrinks = groups.flatMap((g) => g.drinks);
  allDrinks.forEach((d, i) => {
    d.order = i;
    d.minPrice = Math.min(...d.options.map((o) => o.price));
    const rank = POPULAR.indexOf(d.name);
    d.popularity = rank === -1 ? POPULAR.length + i : rank;
  });

  const state = { mode: 'delivery', query: '', category: 'all', sort: 'relevance', cart: [], confirmation: '' };
  const svg = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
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

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  /* ---------- Delivery / pick-up ---------- */
  const locationInput = $('delivery-location');
  const branchSelect = $('pickup-branch');
  const modeButtons = [...document.querySelectorAll('[data-order-mode]')];

  function setMode(mode) {
    state.mode = mode;
    modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.orderMode === mode)));
    locationInput.hidden = mode !== 'delivery';
    branchSelect.hidden = mode !== 'pickup';
    renderCart();
  }
  modeButtons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.orderMode)));
  locationInput.addEventListener('input', renderCart);
  branchSelect.addEventListener('change', renderCart);

  const fulfilment = () => (state.mode === 'delivery'
    ? (locationInput.value.trim() ? `Delivery to ${locationInput.value.trim()}` : '')
    : branchSelect.value ? `Pick-up at ${branchSelect.value.replace(/^Pick-up at /, '')}` : '');

  /* ---------- Menu ---------- */
  function addToCart(item) {
    const key = [item.name, item.details.join('|'), item.note].join('||');
    const existing = state.cart.find((l) => l.key === key);
    if (existing) existing.qty += item.qty;
    else state.cart.push({ ...item, key });
    $('cart-status').textContent = '';
    state.confirmation = '';
    renderCart();
  }

  function createCard(drink) {
    const card = el('li', 'card');
    card.dataset.cat = drink.category;

    const img = el('div', 'card-img');
    if (drink.name === 'Tequila Shot' || drink.name === 'Margarito') {
      img.classList.add('tequila-gradient');
    }
    img.innerHTML = ICONS[drink.category];
    if (drink.alcoholic) img.append(el('span', 'card-badge', '21+'));

    const info = el('div', 'card-info');
    info.append(el('p', 'text-title', drink.name), el('p', 'text-body', drink.description));

    const price = el('span', 'text-title', `${drink.options.length > 1 ? 'From ' : ''}${peso(drink.minPrice)}`);
    if (drink.alcoholic) price.append(el('small', 'card-unit', ` / ${drink.unit}`));

    const add = el('button', 'cart-btn');
    add.type = 'button';
    const cartLoader = el('span', 'cart-loader');
    cartLoader.setAttribute('aria-hidden', 'true');
    cartLoader.innerHTML = `
      <span class="cart-icon">
        <svg viewBox="0 0 140 120" aria-hidden="true">
          <g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="35" y1="90" x2="110" y2="90"/>
            <line x1="40" y1="90" x2="50" y2="70"/>
            <polyline points="10,15 25,15 40,30"/>
            <line x1="40" y1="30" x2="50" y2="70"/>
            <line x1="68" y1="30" x2="71" y2="70"/>
            <line x1="96" y1="30" x2="93" y2="70"/>
            <line x1="125" y1="30" x2="115" y2="70"/>
            <line x1="40" y1="30" x2="125" y2="30"/>
            <line x1="43" y1="43" x2="122" y2="43"/>
            <line x1="47" y1="57" x2="118" y2="57"/>
            <line x1="50" y1="70" x2="115" y2="70"/>
            <circle cx="45" cy="105" r="8"/>
            <circle cx="105" cy="105" r="8"/>
          </g>
        </svg>
      </span>`;
    add.append(cartLoader, el('span', 'sr-only', `Order ${drink.name}`));
    add.addEventListener('click', () => openProduct(drink));

    const footer = el('div', 'card-footer');
    footer.append(price, add);
    card.append(img, info, footer);
    return card;
  }

  /* ---------- Product pop-up ---------- */
  const modal = $('product-modal');
  const SUGAR_LEVELS = ['0%', '25%', '50%', '75%', '100%'];
  const ALCOHOL_LEVELS = ['Light', 'Regular', 'Strong'];
  const product = { drink: null, serving: null, sugar: '100%', alcohol: 'Regular', qty: 1 };

  // Builds a row of radio "pills"; each item is { value, label, sub }.
  function fillChoices(container, name, items, selected, onChange) {
    container.replaceChildren();
    items.forEach((item) => {
      const label = el('label', 'pm-choice');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = item.value;
      input.checked = item.value === selected;
      input.addEventListener('change', () => onChange(item.value));
      const text = el('span', 'pm-choice-text');
      text.append(el('strong', '', item.label));
      if (item.sub) text.append(el('small', '', item.sub));
      label.append(input, text);
      container.append(label);
    });
  }

  const selectedOption = () => product.drink.options.find(
    (o) => o.serving === product.serving
  ) || product.drink.options[0];

  function renderProduct() {
    const { drink } = product;
    const option = selectedOption();
    const hasSugar = !drink.alcoholic;

    $('pm-serving-wrap').hidden = !option.serving;
    $('pm-sugar-wrap').hidden = !hasSugar;
    $('pm-alcohol-wrap').hidden = !drink.alcoholic;

    if (option.serving) {
      fillChoices($('pm-serving'), 'pm-serving', drink.options.map((o) => ({ value: o.serving, label: o.serving })),
        product.serving, (v) => { product.serving = v; renderProduct(); });
    }
    fillChoices($('pm-size'), 'pm-size', [{ value: option.size, label: option.size, sub: peso(option.price) }],
      option.size, () => {});
    if (hasSugar) {
      fillChoices($('pm-sugar'), 'pm-sugar', SUGAR_LEVELS.map((v) => ({ value: v, label: v })),
        product.sugar, (v) => { product.sugar = v; });
    } else {
      fillChoices($('pm-alcohol'), 'pm-alcohol', ALCOHOL_LEVELS.map((v) => ({ value: v, label: v })),
        product.alcohol, (v) => { product.alcohol = v; });
    }

    $('pm-qty').textContent = product.qty;
    $('pm-qty-label').textContent = drink.unit === 'pint' ? 'Pints'
      : drink.unit === 'glass' ? 'Glasses' : 'Quantity';
    const total = peso(option.price * product.qty);
    $('pm-add-price').textContent = total;
    $('pm-add').setAttribute('aria-label', `Add to Cart. Total ${total}`);
  }

  function openProduct(drink) {
    Object.assign(product, {
      drink,
      serving: drink.options[drink.options.length - 1].serving,
      sugar: '100%',
      alcohol: 'Regular',
      qty: 1
    });
    $('pm-art').innerHTML = ICONS[drink.category];
    $('pm-art').dataset.cat = drink.category;
    $('pm-art').classList.toggle('tequila-gradient', drink.name === 'Tequila Shot' || drink.name === 'Margarito');
    $('pm-name').textContent = drink.name;
    $('pm-desc').textContent = drink.description;
    $('pm-note').value = '';
    renderProduct();
    modal.showModal();
  }

  $('pm-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  $('pm-minus').addEventListener('click', () => { product.qty = Math.max(1, product.qty - 1); renderProduct(); });
  $('pm-plus').addEventListener('click', () => { product.qty = Math.min(20, product.qty + 1); renderProduct(); });

  $('pm-add').addEventListener('click', () => {
    const { drink } = product;
    const option = selectedOption();
    const details = [option.serving, option.size,
      drink.alcoholic ? `${product.alcohol} strength` : `${product.sugar} sugar`].filter(Boolean);
    addToCart({
      name: drink.name,
      details,
      note: $('pm-note').value.trim(),
      price: option.price,
      qty: product.qty,
      alcoholic: drink.alcoholic,
      unit: drink.unit
    });
    modal.close();
  });

  const SORTS = {
    'price-asc': (x, y) => x.minPrice - y.minPrice || x.order - y.order,
    'price-desc': (x, y) => y.minPrice - x.minPrice || x.order - y.order,
    popularity: (x, y) => x.popularity - y.popularity
  };

  // Higher is a better match for the search text.
  const matchScore = (d, q) => {
    const name = d.name.toLowerCase();
    if (name.startsWith(q)) return 3;
    if (name.includes(q)) return 2;
    return d.group.toLowerCase().includes(q) ? 1 : 0;
  };

  function renderMenu() {
    const q = state.query.trim().toLowerCase();
    menuEl.replaceChildren();
    const inType = (d) => state.category === 'all' || d.category === state.category;
    const matches = allDrinks.filter((d) => inType(d) && (!q || matchScore(d, q) > 0));

    const sorted = state.sort !== 'relevance' || q;
    if (sorted) {
      matches.sort(state.sort === 'relevance'
        ? (x, y) => matchScore(y, q) - matchScore(x, q) || x.order - y.order
        : SORTS[state.sort]);
      const list = el('ul', 'menu-grid');
      matches.forEach((d) => list.append(createCard(d)));
      if (matches.length) menuEl.append(list);
    } else {
      groups.forEach((group) => {
        const items = matches.filter((d) => d.group === group.name);
        if (!items.length) return;
        const section = el('section', 'order-group');
        section.append(el('h2', 'order-group-title', group.name));
        if (group.alcoholic) {
          section.append(el(
            'p',
            'order-note',
            group.unit === 'glass'
              ? 'Alcoholic · served by the glass (12oz). Must be of legal drinking age.'
              : 'Alcoholic · served by the pint. Must be of legal drinking age.'
          ));
        }
        const list = el('ul', 'menu-grid');
        items.forEach((d) => list.append(createCard(d)));
        section.append(list);
        menuEl.append(section);
      });
    }

    $('order-count').textContent = matches.length
      ? `${matches.length} ${matches.length === 1 ? 'drink' : 'drinks'}`
      : '';
    if (!matches.length) menuEl.append(el('p', 'menu-empty', 'No drinks match your search.'));
  }

  document.querySelectorAll('input[name="sort"], input[name="type"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (input.name === 'sort') state.sort = input.value;
      else state.category = input.value;
      renderMenu();
    });
  });

  $('order-search').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderMenu();
  });

  /* ---------- Cart ---------- */
  const cartEl = $('cart');
  const layout = $('order-layout');

  function renderCart() {
    const has = state.cart.length > 0;
    const visible = has || Boolean(state.confirmation);
    cartEl.hidden = !visible;
    layout.classList.toggle('has-cart', visible);
    $('cart-body').hidden = !has;
    $('cart-confirmation').hidden = has || !state.confirmation;
    $('cart-confirmation').textContent = state.confirmation;
    $('cart-fulfil').textContent = fulfilment() || (state.mode === 'delivery' ? 'Set a delivery location above.' : '');

    const list = $('cart-items');
    list.replaceChildren();
    let total = 0;
    state.cart.forEach((line) => {
      total += line.price * line.qty;
      const li = el('li', 'cart-line');
      const info = el('div', 'cart-line-info');
      info.append(el('strong', '', line.name), el('span', '', `${line.details.join(' · ')} · ${peso(line.price)}`));
      if (line.note) info.append(el('em', 'cart-note', `“${line.note}”`));

      const qty = el('div', 'cart-qty');
      const mk = (text, label, delta) => {
        const b = el('button', '', text);
        b.type = 'button';
        b.setAttribute('aria-label', `${label} ${line.name}`);
        b.addEventListener('click', () => {
          line.qty += delta;
          if (line.qty <= 0) state.cart = state.cart.filter((l) => l !== line);
          renderCart();
        });
        return b;
      };
      const count = el('span', '', String(line.qty));
      const unit = line.unit === 'glass' ? 'glasses' : line.unit === 'pint' ? 'pints' : 'drinks';
      count.setAttribute('aria-label', `${line.qty} ${unit}`);
      qty.append(mk('−', 'Decrease', -1), count, mk('+', 'Increase', 1));

      li.append(info, qty, el('span', 'cart-line-total', peso(line.price * line.qty)));
      list.append(li);
    });
    $('cart-total').textContent = peso(total);
    const items = state.cart.reduce((n, l) => n + l.qty, 0);
    $('cart-badge').textContent = items;
    $('cart-badge').hidden = !items;
  }

  $('clear-cart').addEventListener('click', () => {
    state.cart = [];
    state.confirmation = '';
    $('cart-status').textContent = '';
    renderCart();
  });

  /* ---------- Checkout pop-up ---------- */
  const checkout = $('checkout-modal');
  const form = $('checkout-form');
  const PHONE_PATTERN = /^[0-9+()\-\s]{7,}$/;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const subtotal = () => state.cart.reduce((n, l) => n + l.price * l.qty, 0);
  const typeInput = (value) => form.querySelector(`input[name="co-type"][value="${value}"]`);
  const checkoutType = () => form.querySelector('input[name="co-type"]:checked').value;

  function tipAmount() {
    if (checkoutType() !== 'delivery') return 0;
    const choice = form.querySelector('input[name="co-tip"]:checked').value;
    if (choice !== 'custom') return Number(choice);
    return Math.max(0, Math.round(Number($('co-tip-custom').value) || 0));
  }

  function renderCheckout() {
    const delivery = checkoutType() === 'delivery';
    $('co-delivery').hidden = !delivery;
    $('co-pickup').hidden = delivery;
    $('co-tip-wrap').hidden = !delivery;
    $('co-tip-row').hidden = !delivery;
    $('co-tip-custom').hidden = form.querySelector('input[name="co-tip"]:checked').value !== 'custom';

    const chosen = form.querySelector('input[name="co-payment"]:checked');
    $('co-card-form').hidden = !(chosen && chosen.hasAttribute('data-card'));

    const lines = $('co-lines');
    lines.replaceChildren();
    state.cart.forEach((line) => {
      const li = el('li', 'co-line');
      const info = el('span', 'co-line-info');
      info.append(el('strong', '', `${line.qty} × ${line.name}`), el('small', '', line.details.join(' · ')));
      if (line.note) info.append(el('small', 'cart-note', `“${line.note}”`));
      li.append(info, el('span', '', peso(line.price * line.qty)));
      lines.append(li);
    });

    const tip = tipAmount();
    const total = subtotal() + tip;
    $('co-subtotal').textContent = peso(subtotal());
    $('co-tip-amount').textContent = peso(tip);
    $('co-total').textContent = peso(total);
    $('co-pay-total').textContent = peso(total);
  }

  function openCheckout() {
    const user = window.vvAuth && window.vvAuth.currentUser();
    if (!user) {
      awaitingSignIn = true;
      $('cart-status').textContent = '';
      window.vvAuth.openSignIn('Please sign in or create an account to place your order.');
      return;
    }
    typeInput(state.mode).checked = true;
    if (!$('co-address').value) $('co-address').value = locationInput.value.trim();
    if (!$('co-name').value) $('co-name').value = user.name;
    $('co-branch').value = branchSelect.value;
    $('co-status').textContent = '';
    renderCheckout();
    checkout.showModal();
  }

  // After signing in from the checkout prompt, carry on to checkout.
  let awaitingSignIn = false;
  document.addEventListener('vv:auth', (e) => {
    if (awaitingSignIn && e.detail.user && state.cart.length) {
      awaitingSignIn = false;
      openCheckout();
    }
  });
  document.addEventListener('close', (e) => {
    if (e.target.classList && e.target.classList.contains('auth-modal')) awaitingSignIn = false;
  }, true);

  const digits = (v) => v.replace(/\D/g, '');
  const luhn = (num) => [...num].reverse().reduce((sum, ch, i) => {
    let d = Number(ch);
    if (i % 2) { d *= 2; if (d > 9) d -= 9; }
    return sum + d;
  }, 0) % 10 === 0;
  const cardBrand = (num) => (/^4/.test(num) ? 'Visa'
    : /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d\d|27[01]\d|2720)/.test(num) ? 'Mastercard' : '');

  // Returns an error message, or '' when the card details look valid. Card data is never stored.
  function cardError(method) {
    const num = digits($('co-card-number').value);
    const brand = cardBrand(num);
    if (num.length < 13 || num.length > 19 || !luhn(num)) {
      return ['Please enter a valid card number.', $('co-card-number')];
    }
    if (method !== 'Credit/Debit Card' && brand !== method) {
      return [`That card number is not a ${method} card.`, $('co-card-number')];
    }
    if (!$('co-card-name').value.trim()) return ['Please enter the name on the card.', $('co-card-name')];
    const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec($('co-card-expiry').value.trim());
    const now = new Date();
    if (!m || new Date(2000 + Number(m[2]), Number(m[1]), 1) <= now) {
      return ['Please enter a valid expiry date (MM/YY).', $('co-card-expiry')];
    }
    if (!/^\d{3,4}$/.test($('co-card-cvc').value)) {
      return ['Please enter the 3 or 4 digit security code.', $('co-card-cvc')];
    }
    return ['', null];
  }

  $('co-card-number').addEventListener('input', (e) => {
    e.target.value = digits(e.target.value).slice(0, 19).replace(/(.{4})(?=.)/g, '$1 ');
  });
  $('co-card-expiry').addEventListener('input', (e) => {
    const d = digits(e.target.value).slice(0, 4);
    e.target.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  });

  form.addEventListener('change', (e) => {
    $('co-status').textContent = '';
    if (e.target.name === 'co-type') setMode(e.target.value);
    if (e.target.name === 'co-tip' && e.target.value === 'custom') $('co-tip-custom').focus();
    renderCheckout();
  });
  $('co-tip-custom').addEventListener('input', renderCheckout);
  $('co-close').addEventListener('click', () => checkout.close());
  checkout.addEventListener('click', (e) => { if (e.target === checkout) checkout.close(); });
  $('place-order').addEventListener('click', openCheckout);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const delivery = checkoutType() === 'delivery';
    const name = $('co-name').value.trim();
    const payment = form.querySelector('input[name="co-payment"]:checked');
    const fail = (message, field) => {
      $('co-status').textContent = message;
      if (field) field.focus();
    };

    if (delivery && !$('co-address').value.trim()) return fail('Please enter your delivery address.', $('co-address'));
    if (delivery && !$('co-city').value.trim()) return fail('Please enter your city.', $('co-city'));
    if (!name) return fail('Please enter your full name.', $('co-name'));
    if (!PHONE_PATTERN.test($('co-phone').value.trim())) {
      return fail('Please enter a valid mobile number.', $('co-phone'));
    }
    const email = $('co-email').value.trim();
    if (email && !EMAIL_PATTERN.test(email)) return fail('Please enter a valid email address.', $('co-email'));
    if (!payment) return fail('Please choose a payment method.');
    if (payment.hasAttribute('data-card')) {
      const [message, field] = cardError(payment.value);
      if (message) return fail(message, field);
    }
    if (!window.vvAuth.currentUser()) {
      awaitingSignIn = false;
      return window.vvAuth.openSignIn('Please sign in or create an account to place your order.');
    }

    const where = delivery
      ? `delivery to ${$('co-address').value.trim()}, ${$('co-city').value.trim()}`
      : `pick-up at ${$('co-branch').value}`;
    locationInput.value = $('co-address').value.trim();
    branchSelect.value = $('co-branch').value;
    const paidWith = payment.hasAttribute('data-card')
      ? `${payment.value === 'Credit/Debit Card'
        ? cardBrand(digits($('co-card-number').value)) || 'card'
        : payment.value} ending ${digits($('co-card-number').value).slice(-4)}`
      : payment.value;
    state.confirmation = `Thank you, ${name.split(' ')[0]}! Your order has been placed for ${where}. ` +
      `Total ${peso(subtotal() + tipAmount())}, paid with ${paidWith}.`;
    state.cart = [];
    form.reset();
    checkout.close();
    renderCart();
  });

  renderMenu();
  renderCart();
})();
