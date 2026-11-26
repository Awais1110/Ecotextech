// Customer Application Views

function getStatusBadge(status) {
  if (status === 'Rewards Credited' || status === 'Delivered') return `<span class="badge badge-green">${status}</span>`;
  if (status === 'Rejected' || status === 'Cancelled') return `<span class="badge badge-red">${status}</span>`;
  if (status === 'Submitted' || status === 'Pending') return `<span class="badge badge-amber">${status}</span>`;
  return `<span class="badge badge-blue">${status}</span>`;
}

function renderCustomerView(view) {
  const user = AppState.getCurrentUser();
  switch (view) {
    case 'dashboard': return renderCustomerDashboard(user);
    case 'request': return renderRequestCollection(user);
    case 'collections': return renderMyCollections(user);
    case 'wallet': return renderEcoWallet(user);
    case 'marketplace': return renderMarketplace(user);
    case 'cart': return renderCartAndCheckout(user);
    case 'orders': return renderMyOrders(user);
    case 'profile': return renderCustomerProfile(user);
    default: return renderCustomerDashboard(user);
  }
}

function renderCustomerDashboard(user) {
  const myCols = AppState.data.collections.filter(c => c.customerId === user.id);
  const myTxns = AppState.data.transactions.filter(t => t.customerId === user.id);
  const myOrders = AppState.data.orders.filter(o => o.customerId === user.id);

  const totalWasteKg = myCols.reduce((sum, c) => sum + (c.acceptedWeight || c.estimatedWeight || 0), 0);
  const co2SavedKg = (totalWasteKg * 3.6).toFixed(1);
  const waterSavedLiters = Math.round(totalWasteKg * 2700).toLocaleString();
  const tilesEquivalent = Math.max(1, Math.round(totalWasteKg * 1.8));

  return `
    <div class="demo-banner mb-6">
      <div>
        <strong>Circular Economy Demo Mode:</strong> Submit textile waste, verify weight as Admin, earn EcoCoins (<strong>1 KG = ${AppState.data.settings.rewardRatePerKg} EcoCoins</strong>), and redeem in the Marketplace (<strong>1 EcoCoin = PKR ${AppState.data.settings.coinToPkrRate}</strong>).
      </div>
      <div class="flex gap-2">
        <button class="btn btn-primary btn-sm" onclick="navigate('request')">
          <i data-lucide="plus-circle" style="width:16px;height:16px;"></i> Submit Waste
        </button>
        <button class="btn btn-outline btn-sm" onclick="AppState.quickDemoLogin('admin')">
          <i data-lucide="shield-check" style="width:16px;height:16px;"></i> Switch to Admin
        </button>
      </div>
    </div>

    <div class="grid-kpi mb-6">
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Total Waste Collected</div>
          <div class="kpi-value">${totalWasteKg} KG</div>
          <div class="text-xs text-primary mt-2">Diverted from landfill</div>
        </div>
        <div class="kpi-icon"><i data-lucide="recycle"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Available EcoCoins</div>
          <div class="kpi-value text-primary">${user.wallet.available}</div>
          <div class="text-xs text-muted mt-2">Worth PKR ${user.wallet.available * AppState.data.settings.coinToPkrRate} (Demo)</div>
        </div>
        <div class="kpi-icon"><i data-lucide="coins"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Total EcoCoins Earned</div>
          <div class="kpi-value">${user.wallet.earned}</div>
          <div class="text-xs text-muted mt-2">${user.wallet.redeemed} redeemed</div>
        </div>
        <div class="kpi-icon"><i data-lucide="award"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Total Collections</div>
          <div class="kpi-value">${myCols.length}</div>
          <div class="text-xs text-muted mt-2">${myOrders.length} marketplace orders</div>
        </div>
        <div class="kpi-icon"><i data-lucide="truck"></i></div>
      </div>
    </div>

    <div class="card mb-6" style="background: linear-gradient(to right, #FFFFFF, #F1FAF4);">
      <div class="card-header">
        <div>
          <h3 class="card-title">Your Verified Environmental Impact</h3>
          <p class="text-xs text-muted">Calculated from your textile waste diverted into wall insulation & recycled tiles</p>
        </div>
        <span class="badge badge-green">Circular Impact Verified</span>
      </div>
      <div class="grid-kpi">
        <div>
          <div class="text-xs text-muted font-semibold">CO₂ EMISSIONS PREVENTED</div>
          <div class="text-xl font-bold text-primary mt-2">${co2SavedKg} kg CO₂e</div>
        </div>
        <div>
          <div class="text-xs text-muted font-semibold">VIRGIN WATER CONSERVED</div>
          <div class="text-xl font-bold text-primary mt-2">${waterSavedLiters} Liters</div>
        </div>
        <div>
          <div class="text-xs text-muted font-semibold">INSULATION TILES PRODUCED</div>
          <div class="text-xl font-bold text-primary mt-2">~${tilesEquivalent} Eco-Tiles</div>
        </div>
        <div class="flex items-center gap-2">
          <button class="btn btn-secondary w-full" onclick="navigate('marketplace')">
            <i data-lucide="shopping-bag" style="width:16px;height:16px;"></i> Redeem in Store
          </button>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Recent Collection Activity</h3>
          <button class="btn btn-outline btn-sm" onclick="navigate('collections')">View All</button>
        </div>
        ${myCols.length === 0 ? `<p class="text-sm text-muted">No collections submitted yet.</p>` : `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category</th>
                  <th>Weight</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${myCols.slice(0, 4).map(c => `
                  <tr>
                    <td class="font-semibold">${c.id}</td>
                    <td>${c.category}</td>
                    <td>${c.acceptedWeight ? `${c.acceptedWeight} KG (Verified)` : `${c.estimatedWeight} KG (Est.)`}</td>
                    <td>${getStatusBadge(c.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Recent Wallet Transactions</h3>
          <button class="btn btn-outline btn-sm" onclick="navigate('wallet')">Open Wallet</button>
        </div>
        ${myTxns.length === 0 ? `<p class="text-sm text-muted">No wallet transactions recorded yet.</p>` : `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Ref ID</th>
                  <th>EcoCoins</th>
                </tr>
              </thead>
              <tbody>
                ${myTxns.slice(0, 4).map(t => `
                  <tr>
                    <td class="text-xs text-muted">${t.date}</td>
                    <td>${t.type}</td>
                    <td class="font-medium">${t.referenceId}</td>
                    <td class="font-bold ${t.coinsDelta >= 0 ? 'text-primary' : 'text-danger'}">
                      ${t.coinsDelta >= 0 ? '+' + t.coinsDelta : t.coinsDelta}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderRequestCollection(user) {
  const settings = AppState.data.settings;
  return `
    <div class="card" style="max-width: 780px;">
      <div class="card-header">
        <div>
          <h2 class="card-title text-lg">Schedule Textile Waste Collection</h2>
          <p class="text-sm text-muted">Submit clean fabric scraps, garments, or offcuts. Earn <strong>${settings.rewardRatePerKg} EcoCoins per verified KG</strong>.</p>
        </div>
        <span class="badge badge-green">Min ${settings.minCollectionWeight} KG</span>
      </div>

      <form id="collection-form" onsubmit="handleCollectionSubmit(event)">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Textile Waste Category *</label>
            <select name="category" class="form-control" required>
              ${settings.acceptedCategories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Estimated Weight (KG) *</label>
            <input type="number" name="estimatedWeight" class="form-control" min="${settings.minCollectionWeight}" step="0.5" value="10" required />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Waste Description & Condition *</label>
          <textarea name="description" class="form-control" rows="3" placeholder="e.g., 10 KG clean cotton tailoring scraps and garments packed in two dry bags" required></textarea>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Collection Method *</label>
            <select name="method" class="form-control" required>
              ${settings.pickupEnabled ? `<option value="Pickup">Doorstep Pickup</option>` : ''}
              ${settings.dropoffEnabled ? `<option value="Drop-off">Facility Drop-off</option>` : ''}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Upload Waste Photo (Optional)</label>
            <input type="file" id="waste-photo-input" accept="image/*" class="form-control" onchange="previewWasteImage(event)" />
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Pickup / Drop-off Address *</label>
            <input type="text" name="address" class="form-control" value="${user.address}" required />
          </div>
          <div class="form-group">
            <label class="form-label">City *</label>
            <input type="text" name="city" class="form-control" value="${user.city}" required />
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Preferred Collection Date *</label>
            <input type="date" name="preferredDate" class="form-control" value="${new Date(Date.now() + 86400000).toISOString().slice(0, 10)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Preferred Time Slot *</label>
            <select name="preferredTime" class="form-control" required>
              <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM</option>
              <option value="12:00 PM - 03:00 PM">12:00 PM - 03:00 PM</option>
              <option value="03:00 PM - 06:00 PM">03:00 PM - 06:00 PM</option>
            </select>
          </div>
        </div>

        <div class="demo-banner mt-2 mb-4">
          <span class="text-xs"><strong>Note:</strong> Final EcoCoins are credited only after EcoTexTech quality inspection and digital scale weight verification.</span>
        </div>

        <div class="flex gap-3">
          <button type="submit" class="btn btn-primary">
            <i data-lucide="send" style="width:16px;height:16px;"></i> Submit Collection Request
          </button>
          <button type="button" class="btn btn-outline" onclick="navigate('collections')">Cancel</button>
        </div>
      </form>
    </div>
  `;
}

let pendingUploadedImageDataUrl = null;
function previewWasteImage(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pendingUploadedImageDataUrl = reader.result;
    showToast('Waste image attached to request.');
  };
  reader.readAsDataURL(file);
}

function handleCollectionSubmit(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const created = AppState.submitCollection({
    category: fd.get('category'),
    estimatedWeight: fd.get('estimatedWeight'),
    description: fd.get('description'),
    method: fd.get('method'),
    address: fd.get('address'),
    city: fd.get('city'),
    preferredDate: fd.get('preferredDate'),
    preferredTime: fd.get('preferredTime'),
    image: pendingUploadedImageDataUrl
  });
  pendingUploadedImageDataUrl = null;
  showToast(`Collection Request ${created.id} submitted!`);
  navigate('collections');
}

function renderMyCollections(user) {
  const cols = AppState.data.collections.filter(c => c.customerId === user.id);
  return `
    <div class="flex justify-between items-center mb-4 flex-wrap gap-3">
      <div>
        <h2 class="text-xl font-bold">My Collection Requests & Tracking</h2>
        <p class="text-sm text-muted">Track real-time verification milestones from pickup to EcoCoins credit</p>
      </div>
      <button class="btn btn-primary" onclick="navigate('request')">
        <i data-lucide="plus" style="width:16px;height:16px;"></i> New Collection Request
      </button>
    </div>

    ${cols.length === 0 ? `
      <div class="card text-center">
        <p class="text-muted mb-4">You haven't submitted any textile waste collections yet.</p>
        <button class="btn btn-primary" onclick="navigate('request')">Submit First Collection</button>
      </div>
    ` : cols.map(c => {
      const isRejected = c.status === 'Rejected';
      const currentIdx = COLLECTION_STATUSES.indexOf(c.status);
      return `
        <div class="card mb-4">
          <div class="flex justify-between items-center flex-wrap gap-3">
            <div class="flex items-center gap-3">
              <img src="${c.image}" alt="${c.category}" style="width:64px;height:64px;border-radius:10px;object-fit:cover;border:1px solid var(--border);" />
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-bold text-lg">${c.id}</span>
                  ${getStatusBadge(c.status)}
                  <span class="badge badge-gray">${c.method}</span>
                </div>
                <div class="text-sm text-muted mt-1">
                  <strong>${c.category}</strong> • Est: ${c.estimatedWeight} KG
                  ${c.acceptedWeight ? ` • <strong class="text-primary">Accepted: ${c.acceptedWeight} KG (${c.calculatedCoins} EcoCoins)</strong>` : ''}
                </div>
                <div class="text-xs text-muted mt-1">${c.address}, ${c.city} • Scheduled: ${c.preferredDate} (${c.preferredTime})</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-xs text-muted">Assigned Team</div>
              <div class="text-sm font-semibold">${c.assignedStaff}</div>
              ${c.inspectionNotes ? `<div class="text-xs text-primary mt-1">Note: ${c.inspectionNotes}</div>` : ''}
            </div>
          </div>

          <div class="timeline">
            ${isRejected ? `
              <div class="timeline-step done"><div class="step-dot">1</div><span class="text-xs font-semibold">Submitted</span></div>
              <div class="timeline-step rejected"><div class="step-dot">✕</div><span class="text-xs font-semibold text-danger">Rejected</span></div>
            ` : COLLECTION_STATUSES.map((st, idx) => {
              const cls = idx < currentIdx ? 'done' : (idx === currentIdx ? 'current' : '');
              return `
                <div class="timeline-step ${cls}">
                  <div class="step-dot">${idx < currentIdx ? '✓' : idx + 1}</div>
                  <span class="text-xs font-medium">${st}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('')}
  `;
}

function renderEcoWallet(user) {
  const txns = AppState.data.transactions.filter(t => t.customerId === user.id);
  const rate = AppState.data.settings.coinToPkrRate;
  return `
    <div class="grid-kpi mb-6">
      <div class="kpi-card" style="border-color: var(--primary);">
        <div>
          <div class="kpi-label">Available EcoCoins Balance</div>
          <div class="kpi-value text-primary">${user.wallet.available} Coins</div>
          <div class="text-xs text-muted mt-2">Redeemable Value: PKR ${user.wallet.available * rate} (Demo)</div>
        </div>
        <div class="kpi-icon"><i data-lucide="wallet"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Total Coins Earned</div>
          <div class="kpi-value">${user.wallet.earned} Coins</div>
          <div class="text-xs text-primary mt-2">From verified textile batches</div>
        </div>
        <div class="kpi-icon"><i data-lucide="trending-up"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Total Redeemed Coins</div>
          <div class="kpi-value">${user.wallet.redeemed} Coins</div>
          <div class="text-xs text-muted mt-2">Spent in EcoTexTech Store</div>
        </div>
        <div class="kpi-icon"><i data-lucide="shopping-bag"></i></div>
      </div>
    </div>

    <div class="demo-banner mb-6">
      <span><strong>Security & Reward Rule:</strong> Only Admin-verified textile weights generate EcoCoins (<strong>1 KG = ${AppState.data.settings.rewardRatePerKg} EcoCoins</strong>). Balances are strictly ledger-controlled.</span>
      <button class="btn btn-primary btn-sm" onclick="navigate('marketplace')">Spend EcoCoins</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">EcoCoins Ledger & Transaction History</h3>
        <span class="badge badge-gray">Demo Transactions</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Transaction ID</th>
              <th>Transaction Type</th>
              <th>Collection / Order ID</th>
              <th>Coins (+/-)</th>
              <th>Updated Balance</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            ${txns.length === 0 ? `<tr><td colspan="7" class="text-center text-muted">No transactions yet.</td></tr>` :
              txns.map(t => `
                <tr>
                  <td>${t.date}</td>
                  <td class="font-medium">${t.id}</td>
                  <td>${t.type}</td>
                  <td class="font-semibold">${t.referenceId}</td>
                  <td class="font-bold ${t.coinsDelta >= 0 ? 'text-primary' : 'text-danger'}">
                    ${t.coinsDelta >= 0 ? '+' + t.coinsDelta : t.coinsDelta}
                  </td>
                  <td class="font-bold">${t.balanceAfter}</td>
                  <td class="text-xs text-muted">${t.note}</td>
                </tr>
              `).join('')
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

let marketplaceCategoryFilter = 'All';
let marketplaceSearchQuery = '';

function renderMarketplace(user) {
  const categories = ['All', 'Textile Wall Insulation', 'Recycled Textile Tiles', 'Eco-Friendly Panels', 'Sustainable Home Products'];
  const filtered = AppState.data.products.filter(p => {
    const matchCat = marketplaceCategoryFilter === 'All' || p.category === marketplaceCategoryFilter;
    const matchQ = p.name.toLowerCase().includes(marketplaceSearchQuery.toLowerCase()) ||
                   p.description.toLowerCase().includes(marketplaceSearchQuery.toLowerCase());
    return matchCat && matchQ;
  });

  return `
    <div class="flex justify-between items-center flex-wrap gap-3 mb-4">
      <div>
        <h2 class="text-xl font-bold">EcoTexTech Circular Marketplace</h2>
        <p class="text-sm text-muted">Redeem your EcoCoins (<strong>Available: ${user.wallet.available} Coins</strong>) on recycled textile construction & home products</p>
      </div>
      <button class="btn btn-primary" onclick="navigate('cart')">
        <i data-lucide="shopping-cart" style="width:16px;height:16px;"></i> Cart (${AppState.cart.reduce((s, i) => s + i.qty, 0)})
      </button>
    </div>

    <div class="card mb-6">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <div class="flex gap-2 flex-wrap">
          ${categories.map(cat => `
            <button class="btn btn-sm ${marketplaceCategoryFilter === cat ? 'btn-primary' : 'btn-outline'}"
              onclick="marketplaceCategoryFilter='${cat}'; renderApp();">${cat}</button>
          `).join('')}
        </div>
        <input type="text" class="form-control" style="max-width:260px;" placeholder="Search sustainable products..."
          value="${marketplaceSearchQuery}" oninput="marketplaceSearchQuery=this.value; renderApp();" />
      </div>
    </div>

    <div class="grid-3">
      ${filtered.map(p => `
        <div class="product-card">
          <img src="${p.image}" alt="${p.name}" class="product-img" />
          <div class="product-body">
            <div class="flex justify-between items-center mb-2">
              <span class="badge badge-green">${p.category}</span>
              <span class="text-xs font-semibold ${p.stock > 0 ? 'text-primary' : 'text-danger'}">
                ${p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
              </span>
            </div>
            <h3 class="font-bold text-lg mb-2">${p.name}</h3>
            <p class="text-xs text-muted mb-4" style="flex:1;">${p.description}</p>
            <div class="flex justify-between items-center mb-4 pt-2" style="border-top:1px solid var(--border);">
              <div>
                <div class="text-xs text-muted">Price</div>
                <div class="font-bold text-lg">PKR ${p.pricePkr.toLocaleString()}</div>
              </div>
              <div class="text-right">
                <div class="text-xs text-muted">Or Redeem</div>
                <div class="font-bold text-primary">${p.coinsPrice} EcoCoins</div>
              </div>
            </div>
            <div class="grid-2" style="gap:0.5rem;">
              <button class="btn btn-outline btn-sm" ${p.stock <= 0 ? 'disabled' : ''} onclick="handleAddCart('${p.id}', false)">
                Add to Cart
              </button>
              <button class="btn btn-primary btn-sm" ${p.stock <= 0 ? 'disabled' : ''} onclick="handleAddCart('${p.id}', true)">
                Buy Now
              </button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function handleAddCart(productId, goCheckout) {
  AppState.addToCart(productId, 1);
  if (goCheckout) {
    navigate('cart');
  } else {
    showToast('Added product to shopping cart.');
    renderApp();
  }
}

let checkoutCoinsInput = null;
let checkoutPaymentChoice = 'EcoCoins + Cash on Delivery';

function renderCartAndCheckout(user) {
  const items = AppState.cart.map(c => {
    const prod = AppState.data.products.find(p => p.id === c.productId);
    return prod ? { ...prod, qty: c.qty } : null;
  }).filter(Boolean);

  const subtotal = items.reduce((sum, i) => sum + i.pricePkr * i.qty, 0);
  const coinRate = AppState.data.settings.coinToPkrRate;
  const maxRedeemable = Math.min(user.wallet.available, Math.floor(subtotal / coinRate));

  if (checkoutCoinsInput === null || checkoutCoinsInput > maxRedeemable) {
    checkoutCoinsInput = maxRedeemable;
  }

  const coinsToUse = checkoutPaymentChoice === 'Cash on Delivery Only' ? 0 : Math.max(0, Math.min(checkoutCoinsInput, maxRedeemable));
  const discountPkr = coinsToUse * coinRate;
  const cashDue = Math.max(0, subtotal - discountPkr);

  if (items.length === 0) {
    return `
      <div class="card text-center" style="max-width:520px;margin:2rem auto;">
        <h3 class="text-lg font-bold mb-2">Your Shopping Cart is Empty</h3>
        <p class="text-sm text-muted mb-4">Browse recycled textile insulation and tiles to redeem your ${user.wallet.available} EcoCoins.</p>
        <button class="btn btn-primary" onclick="navigate('marketplace')">Explore Marketplace</button>
      </div>
    `;
  }

  return `
    <div class="grid-2" style="grid-template-columns: 1.3fr 0.9fr; align-items:start;">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Shopping Cart (${items.length} items)</h2>
          <button class="btn btn-outline btn-sm" onclick="navigate('marketplace')">+ Add More Items</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${items.map(item => `
                <tr>
                  <td>
                    <div class="font-semibold">${item.name}</div>
                    <div class="text-xs text-muted">${item.category}</div>
                  </td>
                  <td>PKR ${item.pricePkr}</td>
                  <td>
                    <div class="flex items-center gap-2">
                      <button class="btn btn-outline btn-sm" onclick="AppState.updateCartQty('${item.id}', -1); renderApp();">-</button>
                      <span class="font-bold">${item.qty}</span>
                      <button class="btn btn-outline btn-sm" onclick="AppState.updateCartQty('${item.id}', 1); renderApp();">+</button>
                    </div>
                  </td>
                  <td class="font-bold">PKR ${item.pricePkr * item.qty}</td>
                  <td>
                    <button class="btn btn-danger btn-sm" onclick="AppState.removeFromCart('${item.id}'); renderApp();">Remove</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title mb-3">Checkout & EcoCoins Redemption</h3>
        <div class="demo-banner mb-4">
          <span class="text-xs"><strong>Demo Conversion Assumption:</strong> 1 EcoCoin = PKR ${coinRate} (Admin Configurable)</span>
        </div>

        <form onsubmit="handleCheckoutSubmit(event)">
          <div class="form-group">
            <label class="form-label">Payment Method</label>
            <select class="form-control" value="${checkoutPaymentChoice}" onchange="checkoutPaymentChoice=this.value; renderApp();">
              <option value="EcoCoins + Cash on Delivery" ${checkoutPaymentChoice === 'EcoCoins + Cash on Delivery' ? 'selected' : ''}>EcoCoins + Cash on Delivery (Split)</option>
              <option value="EcoCoins Only" ${checkoutPaymentChoice === 'EcoCoins Only' ? 'selected' : ''}>100% EcoCoins Redemption</option>
              <option value="Cash on Delivery Only" ${checkoutPaymentChoice === 'Cash on Delivery Only' ? 'selected' : ''}>Cash on Delivery Only</option>
            </select>
          </div>

          ${checkoutPaymentChoice !== 'Cash on Delivery Only' ? `
            <div class="form-group">
              <div class="flex justify-between">
                <label class="form-label">EcoCoins to Redeem</label>
                <span class="text-xs text-primary font-semibold">Available: ${user.wallet.available} Coins</span>
              </div>
              <div class="flex gap-2">
                <input type="number" class="form-control" min="0" max="${maxRedeemable}" value="${coinsToUse}"
                  oninput="checkoutCoinsInput=Number(this.value); renderApp();" />
                <button type="button" class="btn btn-secondary btn-sm" onclick="checkoutCoinsInput=${maxRedeemable}; renderApp();">Max</button>
              </div>
            </div>
          ` : ''}

          <div class="form-group">
            <label class="form-label">Delivery Address</label>
            <input type="text" name="shippingAddress" class="form-control" value="${user.address}, ${user.city}" required />
          </div>

          <div style="border-top:1px solid var(--border); padding-top:1rem; margin-top:1rem;">
            <div class="flex justify-between text-sm mb-2">
              <span class="text-muted">Order Subtotal</span>
              <span class="font-semibold">PKR ${subtotal.toLocaleString()}</span>
            </div>
            <div class="flex justify-between text-sm mb-2">
              <span class="text-primary">EcoCoins Discount (${coinsToUse} Coins)</span>
              <span class="font-bold text-primary">- PKR ${discountPkr.toLocaleString()}</span>
            </div>
            <div class="flex justify-between text-lg font-bold mt-2 pt-2" style="border-top:1px dashed var(--border);">
              <span>Cash on Delivery Payable</span>
              <span>PKR ${cashDue.toLocaleString()}</span>
            </div>
          </div>

          <button type="submit" class="btn btn-primary w-full mt-4">
            Confirm Order (Demo)
          </button>
        </form>
      </div>
    </div>
  `;
}

function handleCheckoutSubmit(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = AppState.placeOrder({
    coinsToRedeem: checkoutPaymentChoice === 'Cash on Delivery Only' ? 0 : checkoutCoinsInput,
    shippingAddress: fd.get('shippingAddress'),
    paymentChoice: checkoutPaymentChoice
  });
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  checkoutCoinsInput = null;
  showToast(`Order ${res.order.id} placed successfully!`);
  navigate('orders');
}

function renderMyOrders(user) {
  const orders = AppState.data.orders.filter(o => o.customerId === user.id);
  return `
    <div class="flex justify-between items-center mb-4">
      <div>
        <h2 class="text-xl font-bold">My Marketplace Orders</h2>
        <p class="text-sm text-muted">Track sustainable product deliveries and EcoCoins redemptions</p>
      </div>
      <button class="btn btn-primary" onclick="navigate('marketplace')">Continue Shopping</button>
    </div>

    ${orders.length === 0 ? `<div class="card text-muted">No orders placed yet.</div>` :
      orders.map(o => `
        <div class="card mb-4">
          <div class="flex justify-between items-center flex-wrap gap-3 pb-3" style="border-bottom:1px solid var(--border);">
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-lg">${o.id}</span>
                ${getStatusBadge(o.status)}
                <span class="badge badge-gray">Demo Order</span>
              </div>
              <div class="text-xs text-muted mt-1">Ordered on ${o.createdAt} • ${o.shippingAddress}</div>
            </div>
            <div class="text-right">
              <div class="text-sm font-bold">Subtotal: PKR ${o.subtotalPkr}</div>
              <div class="text-xs text-primary font-semibold">Redeemed: ${o.coinsRedeemed} EcoCoins (PKR ${o.coinDiscountPkr})</div>
              <div class="text-sm font-bold">COD Payable: PKR ${o.cashPayablePkr}</div>
            </div>
          </div>
          <div class="mt-3">
            ${o.items.map(i => `
              <div class="flex justify-between text-sm py-1">
                <span>${i.qty} × <strong>${i.name}</strong></span>
                <span>PKR ${i.qty * i.pricePkr}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')
    }
  `;
}

function renderCustomerProfile(user) {
  return `
    <div class="card" style="max-width:680px;">
      <h2 class="card-title text-lg mb-4">Customer Profile & Account Settings</h2>
      <form onsubmit="handleProfileSave(event)">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" name="name" class="form-control" value="${user.name}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" name="email" class="form-control" value="${user.email}" required />
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input type="text" name="phone" class="form-control" value="${user.phone}" required />
          </div>
          <div class="form-group">
            <label class="form-label">City</label>
            <input type="text" name="city" class="form-control" value="${user.city}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Default Pickup / Delivery Address</label>
          <input type="text" name="address" class="form-control" value="${user.address}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" name="password" class="form-control" value="${user.password}" required />
        </div>
        <button type="submit" class="btn btn-primary">Save Profile Changes</button>
      </form>
    </div>
  `;
}

function handleProfileSave(e) {
  e.preventDefault();
  const user = AppState.getCurrentUser();
  const fd = new FormData(e.target);
  user.name = fd.get('name');
  user.email = fd.get('email');
  user.phone = fd.get('phone');
  user.city = fd.get('city');
  user.address = fd.get('address');
  user.password = fd.get('password');
  AppState.save();
  showToast('Profile settings updated.');
  renderApp();
}
