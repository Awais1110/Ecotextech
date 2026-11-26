// Main Application Controller, Auth & Shell Navigation

let authMode = 'login'; // 'login' | 'register'

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type === 'error' ? 'error' : ''}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => { el.remove(); }, 3400);
}

function openModal(html) {
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-card">${html}</div>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

function navigate(view) {
  AppState.session.view = view;
  AppState.session.mobileMenuOpen = false;
  AppState.saveSession();
  renderApp();
}

function renderAuthScreen() {
  return `
    <div class="auth-wrapper">
      <div class="auth-hero">
        <div>
          <div class="flex items-center gap-3 mb-6">
            <div style="width:44px;height:44px;border-radius:12px;background:#FFFFFF;color:#16834A;display:flex;align-items:center;justify-content:center;">
              <i data-lucide="recycle"></i>
            </div>
            <span style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em;">EcoTexTech</span>
          </div>
          <h1 style="font-size:2.35rem;font-weight:800;line-height:1.18;margin-bottom:1rem;">
            Turning Textile Waste into Thermal Insulation & Circular Rewards.
          </h1>
          <p style="opacity:0.9;font-size:1.05rem;max-width:480px;">
            Submit post-consumer or studio fabric waste, earn verified EcoCoins per kilogram, and redeem them for recycled wall insulation and architectural acoustic tiles.
          </p>
        </div>

        <div class="flex flex-col gap-3">
          <div class="auth-hero-card">
            <div class="font-bold mb-1">Circular Economy Workflow</div>
            <div class="text-sm" style="opacity:0.9;">
              1. Submit Textile Waste &rarr; 2. Admin Digital Weight Verification &rarr; 3. Earn 10 EcoCoins / KG &rarr; 4. Redeem in Marketplace (1 Coin = PKR 1 Demo)
            </div>
          </div>
          <div class="text-xs" style="opacity:0.75;">
            Interactive Prototype • LocalStorage Persistence • No Real Payments
          </div>
        </div>
      </div>

      <div class="auth-panel">
        <div class="auth-box">
          <div class="mb-4">
            <h2 class="text-xl font-bold">Welcome to EcoTexTech</h2>
            <p class="text-xs text-muted">Sign in to your Customer or Admin workspace, or launch a 1-click demo role</p>
          </div>

          <div class="flex gap-2 mb-4">
            <button type="button" class="btn btn-secondary btn-sm w-full" onclick="AppState.quickDemoLogin('customer')">
              <i data-lucide="user" style="width:15px;height:15px;"></i> Demo Customer
            </button>
            <button type="button" class="btn btn-outline btn-sm w-full" onclick="AppState.quickDemoLogin('admin')">
              <i data-lucide="shield-check" style="width:15px;height:15px;"></i> Demo Admin
            </button>
          </div>

          <div class="tab-switch">
            <button class="tab-btn ${authMode === 'login' ? 'active' : ''}" onclick="authMode='login'; renderApp();">Sign In</button>
            <button class="tab-btn ${authMode === 'register' ? 'active' : ''}" onclick="authMode='register'; renderApp();">Register Customer</button>
          </div>

          ${authMode === 'login' ? `
            <form onsubmit="handleLoginForm(event)">
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" name="email" class="form-control" value="sara@ecotextech.demo" required />
              </div>
              <div class="form-group">
                <label class="form-label">Password</label>
                <input type="password" name="password" class="form-control" value="demo123" required />
              </div>
              <button type="submit" class="btn btn-primary w-full mt-2">Sign In to Platform</button>
              <div class="text-xs text-muted mt-4">
                <strong>Predefined Accounts:</strong><br/>
                Customer: <code>sara@ecotextech.demo</code> / <code>demo123</code><br/>
                Admin: <code>admin@ecotextech.demo</code> / <code>admin123</code>
              </div>
            </form>
          ` : `
            <form onsubmit="handleRegisterForm(event)">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" name="name" class="form-control" placeholder="Ayesha Malik" required />
              </div>
              <div class="grid-2" style="gap:0.65rem;">
                <div class="form-group">
                  <label class="form-label">Email</label>
                  <input type="email" name="email" class="form-control" placeholder="ayesha@example.com" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Phone</label>
                  <input type="text" name="phone" class="form-control" placeholder="+92 300 1234567" required />
                </div>
              </div>
              <div class="grid-2" style="gap:0.65rem;">
                <div class="form-group">
                  <label class="form-label">Pickup Address</label>
                  <input type="text" name="address" class="form-control" placeholder="Street 5, DHA Phase 4" required />
                </div>
                <div class="form-group">
                  <label class="form-label">City</label>
                  <input type="text" name="city" class="form-control" value="Lahore" required />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Password</label>
                <input type="password" name="password" class="form-control" value="demo123" required />
              </div>
              <button type="submit" class="btn btn-primary w-full">Create Customer Account</button>
            </form>
          `}
        </div>
      </div>
    </div>
  `;
}

function handleLoginForm(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = AppState.login(fd.get('email'), fd.get('password'));
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  showToast(`Welcome back, ${res.user.name}!`);
  renderApp();
}

function handleRegisterForm(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = AppState.registerCustomer({
    name: fd.get('name'),
    email: fd.get('email'),
    phone: fd.get('phone'),
    address: fd.get('address'),
    city: fd.get('city'),
    password: fd.get('password')
  });
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  showToast(`Account created! Welcome, ${res.user.name}.`);
  renderApp();
}

function getNavItemsForRole(role) {
  if (role === 'admin') {
    const pendingCount = AppState.data.collections.filter(c => c.status === 'Submitted').length;
    return [
      { id: 'overview', label: 'Overview', icon: 'layout-dashboard' },
      { id: 'customers', label: 'Customers', icon: 'users' },
      { id: 'collections', label: 'Collection Requests', icon: 'truck', badge: pendingCount || null },
      { id: 'verification', label: 'Waste Verification', icon: 'scale' },
      { id: 'rewards', label: 'Rewards Management', icon: 'award' },
      { id: 'transactions', label: 'Wallet Transactions', icon: 'book-open' },
      { id: 'products', label: 'Products', icon: 'package' },
      { id: 'inventory', label: 'Inventory', icon: 'boxes' },
      { id: 'orders', label: 'Orders', icon: 'shopping-bag' },
      { id: 'reports', label: 'Reports', icon: 'bar-chart-3' },
      { id: 'settings', label: 'Settings', icon: 'settings' }
    ];
  }

  const cartCount = AppState.cart.reduce((s, i) => s + i.qty, 0);
  return [
    { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
    { id: 'request', label: 'Request Collection', icon: 'plus-circle' },
    { id: 'collections', label: 'My Collections', icon: 'truck' },
    { id: 'wallet', label: 'EcoCoins Wallet', icon: 'wallet' },
    { id: 'marketplace', label: 'Marketplace', icon: 'store' },
    { id: 'cart', label: 'Shopping Cart', icon: 'shopping-cart', badge: cartCount || null },
    { id: 'orders', label: 'My Orders', icon: 'package-check' },
    { id: 'profile', label: 'Profile', icon: 'user-cog' }
  ];
}

function renderApp() {
  const root = document.getElementById('app');
  const user = AppState.getCurrentUser();

  if (!user) {
    destroyAdminCharts();
    root.innerHTML = renderAuthScreen();
    if (window.lucide) lucide.createIcons();
    return;
  }

  const navItems = getNavItemsForRole(user.role);
  const currentView = AppState.session.view;
  const activeNav = navItems.find(n => n.id === currentView) || navItems[0];

  root.innerHTML = `
    <div class="app-shell">
      <div class="mobile-overlay ${AppState.session.mobileMenuOpen ? 'active' : ''}"
        onclick="AppState.session.mobileMenuOpen=false; renderApp();"></div>

      <aside class="sidebar ${AppState.session.sidebarCollapsed ? 'collapsed' : ''} ${AppState.session.mobileMenuOpen ? 'mobile-open' : ''}">
        <div class="sidebar-header">
          <div class="brand-mark">
            <div class="brand-icon"><i data-lucide="recycle"></i></div>
            <span class="brand-text">EcoTexTech</span>
          </div>
          <button class="btn btn-outline btn-sm" style="padding:0.35rem;" title="Collapse Sidebar"
            onclick="AppState.session.sidebarCollapsed=!AppState.session.sidebarCollapsed; renderApp();">
            <i data-lucide="panel-left" style="width:16px;height:16px;"></i>
          </button>
        </div>

        <div class="sidebar-nav">
          <div class="sidebar-section-title">${user.role === 'admin' ? 'Admin Operations' : 'Circular Portal'}</div>
          ${navItems.map(item => `
            <button class="nav-item ${activeNav.id === item.id ? 'active' : ''}" onclick="navigate('${item.id}')">
              <i data-lucide="${item.icon}" style="width:18px;height:18px;flex-shrink:0;"></i>
              <span class="nav-label">${item.label}</span>
              ${item.badge ? `<span class="nav-badge nav-label">${item.badge}</span>` : ''}
            </button>
          `).join('')}

          <div style="margin-top:auto;padding-top:1rem;border-top:1px solid var(--border);">
            <button class="nav-item text-danger" onclick="AppState.logout()">
              <i data-lucide="log-out" style="width:18px;height:18px;flex-shrink:0;"></i>
              <span class="nav-label">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="flex items-center gap-3">
            <button class="btn btn-outline btn-sm" onclick="AppState.session.mobileMenuOpen=!AppState.session.mobileMenuOpen; renderApp();">
              <i data-lucide="menu" style="width:17px;height:17px;"></i>
            </button>
            <div>
              <div class="font-bold">${activeNav.label}</div>
              <div class="text-xs text-muted">${user.role === 'admin' ? 'EcoTexTech Admin Control Panel' : 'EcoTexTech Customer Rewards'}</div>
            </div>
          </div>

          <div class="flex items-center gap-3">
            ${user.role === 'customer' ? `
              <button class="btn btn-secondary btn-sm" onclick="navigate('wallet')">
                <i data-lucide="coins" style="width:15px;height:15px;"></i>
                <span>${user.wallet.available} EcoCoins</span>
              </button>
            ` : `
              <span class="badge badge-green">Admin Mode</span>
            `}

            <button class="btn btn-outline btn-sm" onclick="AppState.quickDemoLogin('${user.role === 'admin' ? 'customer' : 'admin'}')">
              Switch to ${user.role === 'admin' ? 'Customer' : 'Admin'}
            </button>

            <div class="text-right" style="display:none; @media(min-width:640px){display:block;}">
              <div class="text-xs font-bold">${user.name}</div>
              <div class="text-xs text-muted">${user.role}</div>
            </div>
          </div>
        </header>

        <main class="content-body">
          ${user.role === 'admin' ? renderAdminView(activeNav.id) : renderCustomerView(activeNav.id)}
        </main>
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons();
  if (user.role === 'admin' && activeNav.id === 'overview') {
    initAdminOverviewCharts();
  } else {
    destroyAdminCharts();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  AppState.init();
  renderApp();
});
