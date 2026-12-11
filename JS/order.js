/* Order Now page: browse drinks, add them to a cart and place an order. */
(function () {
  'use strict';

  const menuEl = document.getElementById('order-menu');
  if (!menuEl) return;

  const $ = (id) => document.getElementById(id);
  const peso = (n) => `₱${n.toLocaleString('en-PH')}`;

  // Alcoholic drinks are sold by the pint only; others come hot (12oz) or iced (16oz).
  const PINT_ML = 'Pint (16oz)';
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
    'Margarito': 'Tequila, lime and orange liqueur with a salted rim.',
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
    groups.push({
      category,
      name,
      alcoholic,
      drinks: items.map((item) => {
        const [drink, prices] = Array.isArray(item) ? item : [item, null];
        return {
          name: drink,
          group: name,
          category,
          alcoholic,
          description: DESCRIPTIONS[drink] || `${drink} from our ${name.toLowerCase()} menu.`,
          options: alcoholic ? [{ serving: null, size: PINT_ML, price }] : servingOptions(prices)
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

  const CART_ICON = `
    <svg class="svg-icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M17.72,5.011H8.026
        c-0.271,0-0.49,0.219-0.49,0.489
        c0,0.271,0.219,0.489,0.49,0.489
        h8.962l-1.979,4.773H6.763L4.935,5.343
        C4.926,5.316,4.897,5.309,4.884,5.286
        c-0.011-0.024,0-0.051-0.017-0.074
        C4.833,5.166,4.025,4.081,2.33,3.908
        C2.068,3.883,1.822,4.075,1.795,4.344
        C1.767,4.612,1.962,4.853,2.231,4.88
        c1.143,0.118,1.703,0.738,1.808,0.866
        l1.91,5.661c0.066,0.199,0.252,0.333,0.463,0.333
        h8.924c0.116,0,0.22-0.053,0.308-0.128
        c0.027-0.023,0.042-0.048,0.063-0.076
        c0.026-0.034,0.063-0.058,0.08-0.099
        l2.384-5.75c0.062-0.151,0.046-0.323-0.045-0.458
        C18.036,5.092,17.883,5.011,17.72,5.011z"/>
      <path d="M8.251,12.386c-1.023,0-1.856,0.834-1.856,1.856
        s0.833,1.853,1.856,1.853c1.021,0,1.853-0.83,1.853-1.853
        S9.273,12.386,8.251,12.386z
        M8.251,15.116c-0.484,0-0.877-0.393-0.877-0.874
        c0-0.484,0.394-0.878,0.877-0.878
        c0.482,0,0.875,0.394,0.875,0.878
        C9.126,14.724,8.733,15.116,8.251,15.116z"/>
      <path d="M13.972,12.386c-1.022,0-1.855,0.834-1.855,1.856
        s0.833,1.853,1.855,1.853s1.854-0.83,1.854-1.853
        S14.994,12.386,13.972,12.386z
        M13.972,15.116c-0.484,0-0.878-0.393-0.878-0.874
        c0-0.484,0.394-0.878,0.878-0.878
        c0.482,0,0.875,0.394,0.875,0.878
        C14.847,14.724,14.454,15.116,13.972,15.116z"/>
    </svg>`;

  function createCard(drink) {
    const card = el('li', 'card');
    card.dataset.cat = drink.category;

    const img = el('div', 'card-img');
    img.innerHTML = ICONS[drink.category];
    if (drink.alcoholic) img.append(el('span', 'card-badge', '21+'));

    const info = el('div', 'card-info');
    info.append(el('p', 'text-title', drink.name), el('p', 'text-body', drink.description));

    const price = el('span', 'text-title', `${drink.options.length > 1 ? 'From ' : ''}${peso(drink.minPrice)}`);
    if (drink.alcoholic) price.append(el('small', 'card-unit', ' / pint'));

    const add = el('button', 'card-button');
    add.type = 'button';
    add.setAttribute('aria-label', `Order ${drink.name}`);
    add.innerHTML = CART_ICON;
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
    $('pm-qty-label').textContent = drink.alcoholic ? 'Pints' : 'Quantity';
    $('pm-add-price').textContent = peso(option.price * product.qty);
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
      alcoholic: drink.alcoholic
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
            'Alcoholic · served by the pint. Must be of legal drinking age.'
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
      count.setAttribute('aria-label', `${line.qty} ${line.alcoholic ? 'pints' : 'drinks'}`);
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

    // Cash on Delivery only makes sense when the order is delivered.
    const cod = $('co-cod');
    const codInput = cod.querySelector('input');
    cod.classList.toggle('is-disabled', !delivery);
    codInput.disabled = !delivery;
    if (!delivery && codInput.checked) codInput.checked = false;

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
    if (payment.value === 'Cash on Delivery' && !delivery) {
      return fail('Cash on Delivery is only available for delivery orders.');
    }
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
