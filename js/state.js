// Shared LocalStorage State Manager & Business Logic

const AppState = {
  data: null,
  session: {
    userId: null,
    view: 'dashboard',
    sidebarCollapsed: false,
    mobileMenuOpen: false
  },
  cart: [], // [{ productId, qty }]

  init() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        this.data = JSON.parse(saved);
      } catch (e) {
        this.data = JSON.parse(JSON.stringify(DEFAULT_SEED_DATA));
      }
    } else {
      this.data = JSON.parse(JSON.stringify(DEFAULT_SEED_DATA));
      this.save();
    }

    const savedSession = sessionStorage.getItem(STORAGE_KEY + '_session');
    if (savedSession) {
      try {
        Object.assign(this.session, JSON.parse(savedSession));
      } catch (e) {}
    }

    const savedCart = localStorage.getItem(STORAGE_KEY + '_cart');
    if (savedCart) {
      try {
        this.cart = JSON.parse(savedCart);
      } catch (e) {}
    }
  },

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  },

  saveSession() {
    sessionStorage.setItem(STORAGE_KEY + '_session', JSON.stringify(this.session));
  },

  saveCart() {
    localStorage.setItem(STORAGE_KEY + '_cart', JSON.stringify(this.cart));
  },

  resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY + '_cart');
    sessionStorage.removeItem(STORAGE_KEY + '_session');
    this.data = JSON.parse(JSON.stringify(DEFAULT_SEED_DATA));
    this.cart = [];
    this.session = { userId: null, view: 'dashboard', sidebarCollapsed: false, mobileMenuOpen: false };
    this.save();
    showToast('Demo dataset reset to clean initial state.');
    renderApp();
  },

  getCurrentUser() {
    return this.data.users.find(u => u.id === this.session.userId) || null;
  },

  login(email, password) {
    const user = this.data.users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) return { ok: false, message: 'Invalid email or password.' };
    if (user.status !== 'Active') return { ok: false, message: 'Account is suspended. Contact EcoTexTech Admin.' };
    this.session.userId = user.id;
    this.session.view = user.role === 'admin' ? 'overview' : 'dashboard';
    this.saveSession();
    return { ok: true, user };
  },

  quickDemoLogin(role) {
    const user = this.data.users.find(u => u.role === role && u.status === 'Active');
    if (!user) return;
    this.session.userId = user.id;
    this.session.view = role === 'admin' ? 'overview' : 'dashboard';
    this.saveSession();
    showToast(`Switched to ${role === 'admin' ? 'Admin Panel' : 'Customer App'} (${user.name})`);
    renderApp();
  },

  registerCustomer({ name, email, phone, address, city, password }) {
    if (this.data.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, message: 'An account with this email already exists.' };
    }
    const newUser = {
      id: 'USR-' + (1000 + this.data.users.length + 1),
      role: 'customer',
      name: name.trim(),
      email: email.trim(),
      password,
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      status: 'Active',
      joinedDate: new Date().toISOString().slice(0, 10),
      wallet: { available: 0, earned: 0, redeemed: 0 }
    };
    this.data.users.push(newUser);
    this.save();
    this.session.userId = newUser.id;
    this.session.view = 'dashboard';
    this.saveSession();
    return { ok: true, user: newUser };
  },

  logout() {
    this.session.userId = null;
    this.session.view = 'dashboard';
    this.saveSession();
    renderApp();
  },

  // Customer Collection Submission
  submitCollection(payload) {
    const user = this.getCurrentUser();
    const colId = 'COL-' + new Date().getFullYear() + '-' + Math.floor(100 + Math.random() * 900);
    const record = {
      id: colId,
      customerId: user.id,
      customerName: user.name,
      category: payload.category,
      estimatedWeight: Number(payload.estimatedWeight),
      actualWeight: 0,
      acceptedWeight: 0,
      description: payload.description,
      method: payload.method,
      address: payload.address,
      city: payload.city,
      preferredDate: payload.preferredDate,
      preferredTime: payload.preferredTime,
      status: 'Submitted',
      assignedStaff: 'Unassigned',
      inspectionNotes: '',
      calculatedCoins: 0,
      rewardApproved: false,
      image: payload.image || svgThumb(`${payload.category} Waste (${payload.estimatedWeight} KG)`),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    this.data.collections.unshift(record);
    this.save();
    return record;
  },

  // Admin: Update Collection / Verify Weight
  updateCollection(colId, updates) {
    const col = this.data.collections.find(c => c.id === colId);
    if (!col) return null;
    Object.assign(col, updates);

    if (col.acceptedWeight > 0) {
      col.calculatedCoins = Math.round(col.acceptedWeight * this.data.settings.rewardRatePerKg);
    } else {
      col.calculatedCoins = 0;
    }

    this.save();
    return col;
  },

  // Admin: Approve & Credit EcoCoins Reward (Ledger-enforced)
  approveCollectionReward(colId) {
    const col = this.data.collections.find(c => c.id === colId);
    if (!col || col.rewardApproved) return { ok: false, message: 'Reward already credited or invalid batch.' };
    if (!col.acceptedWeight || col.acceptedWeight <= 0) {
      return { ok: false, message: 'Enter accepted weight (> 0 KG) before approving rewards.' };
    }

    const customer = this.data.users.find(u => u.id === col.customerId);
    if (!customer) return { ok: false, message: 'Customer record not found.' };

    const coins = Math.round(col.acceptedWeight * this.data.settings.rewardRatePerKg);
    col.calculatedCoins = coins;
    col.rewardApproved = true;
    col.status = 'Rewards Credited';

    customer.wallet.available += coins;
    customer.wallet.earned += coins;

    this.data.transactions.unshift({
      id: 'TXN-' + Math.floor(1000 + Math.random() * 9000),
      date: new Date().toISOString().slice(0, 10),
      customerId: customer.id,
      customerName: customer.name,
      type: 'Collection Reward',
      referenceId: col.id,
      coinsDelta: coins,
      balanceAfter: customer.wallet.available,
      note: `Verified ${col.acceptedWeight} KG ${col.category} @ ${this.data.settings.rewardRatePerKg} EcoCoins/KG (Demo)`
    });

    this.save();
    return { ok: true, coins, customer };
  },

  // Cart & Checkout
  addToCart(productId, qty = 1) {
    const product = this.data.products.find(p => p.id === productId);
    if (!product || product.stock <= 0) return;
    const existing = this.cart.find(item => item.productId === productId);
    if (existing) {
      existing.qty = Math.min(product.stock, existing.qty + qty);
    } else {
      this.cart.push({ productId, qty: Math.min(product.stock, qty) });
    }
    this.saveCart();
  },

  updateCartQty(productId, delta) {
    const idx = this.cart.findIndex(i => i.productId === productId);
    if (idx === -1) return;
    const product = this.data.products.find(p => p.id === productId);
    const nextQty = this.cart[idx].qty + delta;
    if (nextQty <= 0) {
      this.cart.splice(idx, 1);
    } else if (product && nextQty <= product.stock) {
      this.cart[idx].qty = nextQty;
    }
    this.saveCart();
  },

  removeFromCart(productId) {
    this.cart = this.cart.filter(i => i.productId !== productId);
    this.saveCart();
  },

  placeOrder({ coinsToRedeem, shippingAddress, paymentChoice }) {
    const user = this.getCurrentUser();
    if (!user || this.cart.length === 0) return { ok: false, message: 'Cart is empty.' };

    let subtotalPkr = 0;
    const orderItems = [];
    for (const item of this.cart) {
      const prod = this.data.products.find(p => p.id === item.productId);
      if (!prod || prod.stock < item.qty) {
        return { ok: false, message: `Insufficient stock for ${prod ? prod.name : 'item'}.` };
      }
      subtotalPkr += prod.pricePkr * item.qty;
      orderItems.push({
        productId: prod.id,
        name: prod.name,
        qty: item.qty,
        pricePkr: prod.pricePkr
      });
    }

    const coinRate = this.data.settings.coinToPkrRate;
    const maxCoinsBySubtotal = Math.floor(subtotalPkr / coinRate);
    const validCoins = Math.max(0, Math.min(Number(coinsToRedeem) || 0, user.wallet.available, maxCoinsBySubtotal));
    const coinDiscountPkr = validCoins * coinRate;
    const cashPayablePkr = Math.max(0, subtotalPkr - coinDiscountPkr);

    if (paymentChoice === 'EcoCoins Only' && cashPayablePkr > 0) {
      return { ok: false, message: 'Available EcoCoins do not cover the full order total. Select Split Payment or Cash on Delivery.' };
    }

    // Deduct stock
    for (const item of orderItems) {
      const prod = this.data.products.find(p => p.id === item.productId);
      prod.stock -= item.qty;
    }

    const orderId = 'ORD-' + new Date().getFullYear() + '-' + Math.floor(100 + Math.random() * 900);

    // Deduct coins and record ledger transaction
    if (validCoins > 0) {
      user.wallet.available -= validCoins;
      user.wallet.redeemed += validCoins;
      this.data.transactions.unshift({
        id: 'TXN-' + Math.floor(1000 + Math.random() * 9000),
        date: new Date().toISOString().slice(0, 10),
        customerId: user.id,
        customerName: user.name,
        type: 'Marketplace Redemption',
        referenceId: orderId,
        coinsDelta: -validCoins,
        balanceAfter: user.wallet.available,
        note: `Redeemed ${validCoins} EcoCoins (PKR ${coinDiscountPkr}) on ${orderId} (Demo)`
      });
    }

    let finalMethod = 'Cash on Delivery';
    if (validCoins > 0 && cashPayablePkr === 0) finalMethod = 'EcoCoins Full Redemption';
    else if (validCoins > 0 && cashPayablePkr > 0) finalMethod = 'EcoCoins + Cash on Delivery';

    const order = {
      id: orderId,
      customerId: user.id,
      customerName: user.name,
      customerPhone: user.phone,
      shippingAddress: shippingAddress || `${user.address}, ${user.city}`,
      items: orderItems,
      subtotalPkr,
      coinsRedeemed: validCoins,
      coinDiscountPkr,
      cashPayablePkr,
      paymentMethod: finalMethod,
      status: 'Pending',
      createdAt: new Date().toISOString().slice(0, 10)
    };

    this.data.orders.unshift(order);
    this.cart = [];
    this.saveCart();
    this.save();
    return { ok: true, order };
  }
};
