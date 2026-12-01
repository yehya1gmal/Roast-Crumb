(() => {
  const state = { menu: [], categories: [], activeCategory: 'All', cart: {}, orderType: 'delivery' };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const money = value => `$${Number(value).toFixed(2)}`;
  const escapeHtml = value => String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

  async function loadMenu() {
    try {
      const response = await fetch('./menu.json');
      if (!response.ok) throw new Error('Menu request failed');
      const payload = await response.json();
      state.menu = payload.items || [];
      state.categories = payload.categories || ['All'];
      renderFilters();
      renderMenu();
      renderReceipt();
    } catch (error) {
      $('[data-menu-list]').innerHTML = '<p class="form-cart-error">The menu could not be loaded. Please check that the frontend is being served from a web server.</p>';
      console.error(error);
    }
  }

  function renderFilters() {
    $('[data-filters]').innerHTML = state.categories.map(category => `<button type="button" class="filter-button ${state.activeCategory === category ? 'filter-button--active' : ''}" data-filter="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('');
  }

  function renderMenu() {
    const items = state.activeCategory === 'All' ? state.menu : state.menu.filter(item => item.category === state.activeCategory);
    $('[data-menu-list]').innerHTML = items.map(item => `<article class="menu-item"><a class="menu-item-link" href="#order" data-add-link="${escapeHtml(item.id)}"><div class="menu-photo"><img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}"><span class="menu-photo-logo">R&amp;C</span></div><div class="menu-item-copy"><span>${escapeHtml(item.category)} · ${escapeHtml(item.type)}</span><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.note)}</p></div></a><strong class="menu-price">${money(item.price)}</strong><button class="add-button" type="button" data-add="${escapeHtml(item.id)}" aria-label="Add ${escapeHtml(item.name)} to order">+</button></article>`).join('');
  }

  function cartLines() { return Object.values(state.cart); }
  function cartQuantity() { return cartLines().reduce((sum, line) => sum + line.quantity, 0); }
  function subtotal() { return cartLines().reduce((sum, line) => sum + line.price * line.quantity, 0); }
  function deliveryFee() { return state.orderType === 'delivery' && subtotal() > 0 && subtotal() < 35 ? 3.5 : 0; }
  function total() { return subtotal() + deliveryFee(); }

  function renderReceipt(target = $('[data-receipt]')) {
    if (!target) return;
    const lines = cartLines();
    target.innerHTML = `<div class="receipt-topline"><div><p class="receipt-kicker">Today’s table</p><h3>Your order</h3></div><span class="cart-count">${cartQuantity()}</span></div>${lines.length ? `<div class="cart-lines">${lines.map(line => `<div class="cart-line"><div class="cart-line-info"><strong>${escapeHtml(line.name)}</strong><span>${money(line.price)} each</span></div><div class="cart-line-actions"><div class="quantity-control"><button type="button" data-decrease="${line.id}">−</button><span>${line.quantity}</span><button type="button" data-increase="${line.id}">+</button></div><strong class="line-total">${money(line.price * line.quantity)}</strong><button class="remove-line" type="button" data-remove="${line.id}">×</button></div></div>`).join('')}</div>` : '<div class="empty-cart"><strong>Your table is waiting.</strong><span>Add something from the menu to begin.</span></div>'}<div class="receipt-summary"><div><span>Subtotal</span><strong>${money(subtotal())}</strong></div><div><span>Delivery</span><strong>${state.orderType === 'pickup' ? 'Pickup' : deliveryFee() === 0 && subtotal() > 0 ? 'On us' : money(deliveryFee())}</strong></div><div class="receipt-total"><span>Total</span><strong>${money(total())}</strong></div></div>`;
    $$('[data-cart-count]').forEach(node => node.textContent = cartQuantity());
  }

  function renderDrawer() { renderReceipt($('[data-drawer-content]')); }
  function changeCart(id, amount) { if (!state.cart[id]) return; state.cart[id].quantity += amount; if (state.cart[id].quantity <= 0) delete state.cart[id]; renderReceipt(); renderDrawer(); }
  function addToCart(id) { const item = state.menu.find(record => record.id === id); if (!item) return; state.cart[id] = state.cart[id] || { ...item, quantity: 0 }; state.cart[id].quantity += 1; renderReceipt(); renderDrawer(); }

  function validateForm(form) {
    const data = new FormData(form); const errors = [];
    if (!String(data.get('fullName') || '').trim()) errors.push('Please enter your full name.');
    if (!/^\\+?[0-9 ()-]{7,}$/.test(String(data.get('phone') || '').trim())) errors.push('Please enter a valid phone number.');
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(data.get('email') || '').trim())) errors.push('Please enter a valid email address.');
    if (state.orderType === 'delivery' && !String(data.get('address') || '').trim()) errors.push('Please enter your delivery address.');
    if (!cartLines().length) errors.push('Please add at least one item before submitting your order.');
    return { data, errors };
  }

  async function submitOrder(event) {
    event.preventDefault(); const form = event.currentTarget; const { data, errors } = validateForm(form); const errorNode = $('[data-form-error]');
    if (errors.length) { errorNode.textContent = errors.join(' '); errorNode.hidden = false; return; }
    errorNode.hidden = true;
    const payload = { customer: { fullName: data.get('fullName'), phone: data.get('phone'), email: data.get('email'), address: data.get('address'), instructions: data.get('instructions') }, orderType: state.orderType, payment: data.get('payment'), items: cartLines().map(line => ({ id: line.id, quantity: line.quantity })), totals: { subtotal: subtotal(), delivery: deliveryFee(), total: total() } };
    try {
      const response = await fetch('../backend/api/order.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Order could not be submitted');
      $('[data-confirmation-name]').textContent = String(data.get('fullName')).split(' ')[0] || 'friend';
      $('[data-confirmation-phone]').textContent = data.get('phone'); $('[data-confirmation-total]').textContent = money(total()); $('[data-confirmation]').hidden = false;
      state.cart = {}; renderReceipt(); renderDrawer(); document.querySelector('#confirmation').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (error) {
      errorNode.textContent = `${error.message}. If PHP is not running, you can still preview the frontend; start the backend server to submit orders.`; errorNode.hidden = false;
    }
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('[data-filter],[data-add],[data-add-link],[data-increase],[data-decrease],[data-remove],[data-open-cart],[data-close-cart],[data-toggle-nav],[data-breakfast]'); if (!target) return;
    if (target.dataset.filter) { state.activeCategory = target.dataset.filter; renderFilters(); renderMenu(); }
    if (target.dataset.add || target.dataset.addLink) { event.preventDefault(); addToCart(target.dataset.add || target.dataset.addLink); }
    if (target.dataset.increase) changeCart(target.dataset.increase, 1);
    if (target.dataset.decrease) changeCart(target.dataset.decrease, -1);
    if (target.dataset.remove) { delete state.cart[target.dataset.remove]; renderReceipt(); renderDrawer(); }
    if (target.dataset.openCart) { $('.cart-drawer').classList.add('cart-drawer--open'); $('.cart-drawer').setAttribute('aria-hidden', 'false'); renderDrawer(); }
    if (target.dataset.closeCart) { $('.cart-drawer').classList.remove('cart-drawer--open'); $('.cart-drawer').setAttribute('aria-hidden', 'true'); }
    if (target.dataset.toggleNav) $('.nav-links').classList.toggle('nav-links--open');
    if (target.dataset.breakfast) { state.activeCategory = 'Breakfast'; renderFilters(); renderMenu(); document.querySelector('#menu').scrollIntoView({ behavior: 'smooth' }); }
  });
  $$('input[name="orderType"]').forEach(input => input.addEventListener('change', event => { state.orderType = event.target.value; $$('[data-address]').forEach(node => node.hidden = state.orderType !== 'delivery'); $$('.order-type').forEach(node => node.classList.toggle('order-type--selected', $('input', node).checked)); renderReceipt(); }));
  $('#order-form').addEventListener('submit', submitOrder);
  loadMenu();
})();
