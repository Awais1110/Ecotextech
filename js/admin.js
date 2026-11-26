// Admin Operations Dashboard Views

let activeCharts = [];

function destroyAdminCharts() {
  activeCharts.forEach(c => { try { c.destroy(); } catch (e) {} });
  activeCharts = [];
}

function renderAdminView(view) {
  switch (view) {
    case 'overview': return renderAdminOverview();
    case 'customers': return renderAdminCustomers();
    case 'collections': return renderAdminCollections();
    case 'verification': return renderAdminVerification();
    case 'rewards': return renderAdminRewards();
    case 'transactions': return renderAdminTransactions();
    case 'products': return renderAdminProducts();
    case 'inventory': return renderAdminInventory();
    case 'orders': return renderAdminOrders();
    case 'reports': return renderAdminReports();
    case 'settings': return renderAdminSettings();
    default: return renderAdminOverview();
  }
}

function renderAdminOverview() {
  const customers = AppState.data.users.filter(u => u.role === 'customer');
  const cols = AppState.data.collections;
  const totalWaste = cols.reduce((s, c) => s + (c.acceptedWeight || 0), 0);
  const pendingCols = cols.filter(c => c.status === 'Submitted').length;
  const approvedCols = cols.filter(c => c.status !== 'Submitted' && c.status !== 'Rejected').length;
  const totalIssued = customers.reduce((s, u) => s + u.wallet.earned, 0);
  const totalRedeemed = customers.reduce((s, u) => s + u.wallet.redeemed, 0);

  return `
    <div class="demo-banner mb-6">
      <span><strong>EcoTexTech Operations Control:</strong> Verify incoming textile waste batches, issue EcoCoins rewards, manage circular products, and fulfill marketplace orders.</span>
      <button class="btn btn-outline btn-sm" onclick="AppState.quickDemoLogin('customer')">
        <i data-lucide="user" style="width:15px;height:15px;"></i> Switch to Customer View
      </button>
    </div>

    <div class="grid-kpi mb-6">
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Registered Customers</div>
          <div class="kpi-value">${customers.length}</div>
        </div>
        <div class="kpi-icon"><i data-lucide="users"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Verified Waste Collected</div>
          <div class="kpi-value text-primary">${totalWaste} KG</div>
        </div>
        <div class="kpi-icon"><i data-lucide="recycle"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Pending Requests</div>
          <div class="kpi-value" style="color:var(--warning);">${pendingCols}</div>
        </div>
        <div class="kpi-icon"><i data-lucide="clock"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Approved Collections</div>
          <div class="kpi-value">${approvedCols}</div>
        </div>
        <div class="kpi-icon"><i data-lucide="check-circle-2"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Total EcoCoins Issued</div>
          <div class="kpi-value text-primary">${totalIssued}</div>
        </div>
        <div class="kpi-icon"><i data-lucide="coins"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">EcoCoins Redeemed</div>
          <div class="kpi-value">${totalRedeemed}</div>
        </div>
        <div class="kpi-icon"><i data-lucide="arrow-up-right"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Catalog Products</div>
          <div class="kpi-value">${AppState.data.products.length}</div>
        </div>
        <div class="kpi-icon"><i data-lucide="package"></i></div>
      </div>
      <div class="kpi-card">
        <div>
          <div class="kpi-label">Marketplace Orders</div>
          <div class="kpi-value">${AppState.data.orders.length}</div>
        </div>
        <div class="kpi-icon"><i data-lucide="shopping-bag"></i></div>
      </div>
    </div>

    <div class="grid-2 mb-6">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Monthly Textile Waste Collected (KG)</h3></div>
        <div class="chart-box"><canvas id="chart-waste"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header"><h3 class="card-title">EcoCoins Issued vs Redeemed</h3></div>
        <div class="chart-box"><canvas id="chart-coins"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header"><h3 class="card-title">Customer Growth</h3></div>
        <div class="chart-box"><canvas id="chart-customers"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header"><h3 class="card-title">Product Sales by Category (PKR)</h3></div>
        <div class="chart-box"><canvas id="chart-sales"></canvas></div>
      </div>
    </div>
  `;
}

function initAdminOverviewCharts() {
  destroyAdminCharts();
  const c1 = document.getElementById('chart-waste');
  if (!c1) return;

  const totalWaste = AppState.data.collections.reduce((s, c) => s + (c.acceptedWeight || 0), 0);
  const totalIssued = AppState.data.users.filter(u => u.role === 'customer').reduce((s, u) => s + u.wallet.earned, 0);
  const totalRedeemed = AppState.data.users.filter(u => u.role === 'customer').reduce((s, u) => s + u.wallet.redeemed, 0);
  const customerCount = AppState.data.users.filter(u => u.role === 'customer').length;

  activeCharts.push(new Chart(c1, {
    type: 'bar',
    data: {
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
      datasets: [{
        label: 'Verified KG',
        data: [120, 185, 240, 310, Math.max(32, totalWaste * 10)],
        backgroundColor: '#16834A',
        borderRadius: 6
      }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
  }));

  activeCharts.push(new Chart(document.getElementById('chart-coins'), {
    type: 'line',
    data: {
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
      datasets: [
        { label: 'Issued', data: [1200, 1850, 2400, 3100, Math.max(320, totalIssued * 10)], borderColor: '#16834A', tension: 0.3 },
        { label: 'Redeemed', data: [600, 950, 1400, 1900, Math.max(100, totalRedeemed * 10)], borderColor: '#52665A', tension: 0.3 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));

  activeCharts.push(new Chart(document.getElementById('chart-customers'), {
    type: 'line',
    data: {
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
      datasets: [{
        label: 'Active Suppliers',
        data: [14, 22, 35, 48, 50 + customerCount],
        borderColor: '#16834A',
        backgroundColor: 'rgba(22, 131, 74, 0.12)',
        fill: true,
        tension: 0.35
      }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
  }));

  activeCharts.push(new Chart(document.getElementById('chart-sales'), {
    type: 'doughnut',
    data: {
      labels: ['Recycled Textile Tiles', 'Wall Insulation', 'Eco-Friendly Panels', 'Home Products'],
      datasets: [{
        data: [42, 31, 17, 10],
        backgroundColor: ['#16834A', '#38A169', '#81C784', '#B7E4C7']
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));
}

let adminCustomerSearch = '';
function renderAdminCustomers() {
  const customers = AppState.data.users.filter(u =>
    u.role === 'customer' &&
    (u.name.toLowerCase().includes(adminCustomerSearch.toLowerCase()) ||
     u.email.toLowerCase().includes(adminCustomerSearch.toLowerCase()) ||
     u.city.toLowerCase().includes(adminCustomerSearch.toLowerCase()))
  );

  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Customer & Textile Supplier Directory</h2>
          <p class="text-xs text-muted">Inspect customer profiles, waste submissions, and wallet balances</p>
        </div>
        <input type="text" class="form-control" style="max-width:280px;" placeholder="Search by name, email, city..."
          value="${adminCustomerSearch}" oninput="adminCustomerSearch=this.value; renderApp();" />
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact & City</th>
              <th>Collections</th>
              <th>Available EcoCoins</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${customers.map(c => {
              const colCount = AppState.data.collections.filter(x => x.customerId === c.id).length;
              return `
                <tr>
                  <td>
                    <div class="font-bold">${c.name}</div>
                    <div class="text-xs text-muted">${c.id} • Joined ${c.joinedDate}</div>
                  </td>
                  <td>
                    <div class="text-sm">${c.email}</div>
                    <div class="text-xs text-muted">${c.phone} • ${c.city}</div>
                  </td>
                  <td class="font-semibold">${colCount} batches</td>
                  <td class="font-bold text-primary">${c.wallet.available} Coins</td>
                  <td><span class="badge ${c.status === 'Active' ? 'badge-green' : 'badge-red'}">${c.status}</span></td>
                  <td>
                    <div class="flex gap-2">
                      <button class="btn btn-outline btn-sm" onclick="openCustomerDetailModal('${c.id}')">Inspect</button>
                      <button class="btn btn-sm ${c.status === 'Active' ? 'btn-danger' : 'btn-secondary'}"
                        onclick="toggleCustomerStatus('${c.id}')">
                        ${c.status === 'Active' ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function toggleCustomerStatus(userId) {
  const u = AppState.data.users.find(x => x.id === userId);
  if (!u) return;
  u.status = u.status === 'Active' ? 'Suspended' : 'Active';
  AppState.save();
  showToast(`Customer ${u.name} status set to ${u.status}.`);
  renderApp();
}

function openCustomerDetailModal(userId) {
  const u = AppState.data.users.find(x => x.id === userId);
  const cols = AppState.data.collections.filter(c => c.customerId === userId);
  const txns = AppState.data.transactions.filter(t => t.customerId === userId);
  openModal(`
    <div class="flex justify-between items-center mb-4">
      <h3 class="text-lg font-bold">${u.name} (${u.id})</h3>
      <button class="btn btn-outline btn-sm" onclick="closeModal()">Close</button>
    </div>
    <p class="text-sm text-muted mb-4">${u.email} • ${u.phone} • ${u.address}, ${u.city}</p>
    <div class="grid-kpi mb-4">
      <div class="kpi-card"><div><div class="kpi-label">Available</div><div class="kpi-value text-primary">${u.wallet.available}</div></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Earned</div><div class="kpi-value">${u.wallet.earned}</div></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Redeemed</div><div class="kpi-value">${u.wallet.redeemed}</div></div></div>
    </div>
    <h4 class="font-bold text-sm mb-2">Collection History (${cols.length})</h4>
    <div class="text-xs text-muted mb-4">
      ${cols.map(c => `<div class="py-1">${c.id} — ${c.category} (${c.acceptedWeight || c.estimatedWeight} KG) — <strong>${c.status}</strong></div>`).join('') || 'None'}
    </div>
    <h4 class="font-bold text-sm mb-2">Recent Wallet Ledger (${txns.length})</h4>
    <div class="text-xs text-muted">
      ${txns.slice(0, 5).map(t => `<div class="py-1">${t.date}: ${t.type} (${t.coinsDelta >= 0 ? '+' + t.coinsDelta : t.coinsDelta} Coins)</div>`).join('') || 'None'}
    </div>
  `);
}

let adminColSearch = '';
let adminColStatusFilter = 'All';

function renderAdminCollections() {
  const cols = AppState.data.collections.filter(c => {
    const matchStatus = adminColStatusFilter === 'All' || c.status === adminColStatusFilter;
    const matchQ = c.id.toLowerCase().includes(adminColSearch.toLowerCase()) ||
                   c.customerName.toLowerCase().includes(adminColSearch.toLowerCase()) ||
                   c.category.toLowerCase().includes(adminColSearch.toLowerCase());
    return matchStatus && matchQ;
  });

  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Collection Requests & Logistics</h2>
          <p class="text-xs text-muted">Approve requests, schedule pickup crews, verify weights, and credit rewards</p>
        </div>
        <div class="flex gap-2 flex-wrap">
          <select class="form-control" style="width:180px;" onchange="adminColStatusFilter=this.value; renderApp();">
            <option value="All">All Statuses</option>
            ${[...COLLECTION_STATUSES, 'Rejected'].map(st => `<option value="${st}" ${adminColStatusFilter === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
          <input type="text" class="form-control" style="width:220px;" placeholder="Search ID, customer..."
            value="${adminColSearch}" oninput="adminColSearch=this.value; renderApp();" />
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Batch ID</th>
              <th>Customer</th>
              <th>Category & Method</th>
              <th>Est / Accepted KG</th>
              <th>Status</th>
              <th>Reward</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${cols.map(c => `
              <tr>
                <td class="font-bold">${c.id}</td>
                <td>
                  <div class="font-semibold">${c.customerName}</div>
                  <div class="text-xs text-muted">${c.city} • ${c.preferredDate}</div>
                </td>
                <td>
                  <div>${c.category}</div>
                  <div class="text-xs text-muted">${c.method} (${c.assignedStaff})</div>
                </td>
                <td>
                  <div>Est: <strong>${c.estimatedWeight} KG</strong></div>
                  <div class="text-xs text-primary">Accepted: <strong>${c.acceptedWeight || 0} KG</strong></div>
                </td>
                <td>${getStatusBadge(c.status)}</td>
                <td class="font-bold text-primary">${c.calculatedCoins || 0} Coins</td>
                <td>
                  <button class="btn btn-primary btn-sm" onclick="openInspectCollectionModal('${c.id}')">
                    Inspect & Verify
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openInspectCollectionModal(colId) {
  const c = AppState.data.collections.find(x => x.id === colId);
  if (!c) return;
  const rate = AppState.data.settings.rewardRatePerKg;

  openModal(`
    <div class="flex justify-between items-center mb-3">
      <h3 class="text-lg font-bold">Inspect & Verify ${c.id}</h3>
      <button class="btn btn-outline btn-sm" onclick="closeModal()">Close</button>
    </div>

    <div class="flex gap-3 items-center mb-4 p-3" style="background:var(--bg);border-radius:10px;">
      <img src="${c.image}" style="width:76px;height:76px;border-radius:8px;object-fit:cover;" />
      <div>
        <div class="font-bold">${c.customerName} • ${c.category}</div>
        <div class="text-xs text-muted">${c.description}</div>
        <div class="text-xs mt-1"><strong>Location:</strong> ${c.address}, ${c.city} (${c.method})</div>
      </div>
    </div>

    <form onsubmit="handleAdminCollectionSave(event, '${c.id}')">
      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Workflow Status</label>
          <select name="status" class="form-control">
            ${[...COLLECTION_STATUSES, 'Rejected'].map(st => `<option value="${st}" ${c.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Assigned Collection Staff</label>
          <input type="text" name="assignedStaff" class="form-control" value="${c.assignedStaff}" />
        </div>
      </div>

      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Actual Collected Weight (KG)</label>
          <input type="number" step="0.5" name="actualWeight" class="form-control" value="${c.actualWeight || c.estimatedWeight}" />
        </div>
        <div class="form-group">
          <label class="form-label">Accepted Clean Weight (KG)</label>
          <input type="number" step="0.5" id="modal-accepted-kg" name="acceptedWeight" class="form-control"
            value="${c.acceptedWeight || ''}" placeholder="e.g. 9"
            oninput="document.getElementById('modal-calc-coins').textContent = Math.round((Number(this.value)||0) * ${rate})" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Quality Inspection Notes</label>
        <input type="text" name="inspectionNotes" class="form-control" value="${c.inspectionNotes}" placeholder="Moisture check, non-textile deductions..." />
      </div>

      <div class="demo-banner mb-4">
        <span>Auto-Calculated Reward: <strong id="modal-calc-coins">${c.calculatedCoins || 0}</strong> EcoCoins (@ ${rate} Coins/KG)</span>
        <span class="badge ${c.rewardApproved ? 'badge-green' : 'badge-amber'}">
          ${c.rewardApproved ? 'Credited to Wallet' : 'Pending Approval'}
        </span>
      </div>

      <div class="flex justify-between gap-2 flex-wrap">
        <button type="submit" class="btn btn-outline">Save Verification Details</button>
        ${!c.rewardApproved ? `
          <button type="button" class="btn btn-primary" onclick="saveAndCreditReward('${c.id}')">
            Approve & Credit EcoCoins
          </button>
        ` : ''}
      </div>
    </form>
  `);
}

function handleAdminCollectionSave(e, colId) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const accWeight = Number(fd.get('acceptedWeight')) || 0;
  let status = fd.get('status');
  if (accWeight > 0 && (status === 'Submitted' || status === 'Approved')) {
    status = 'Weight Verified';
  }
  AppState.updateCollection(colId, {
    status,
    assignedStaff: fd.get('assignedStaff'),
    actualWeight: Number(fd.get('actualWeight')) || 0,
    acceptedWeight: accWeight,
    inspectionNotes: fd.get('inspectionNotes')
  });
  closeModal();
  showToast(`Collection ${colId} updated.`);
  renderApp();
}

function saveAndCreditReward(colId) {
  const form = document.querySelector('#modal-root form');
  const fd = new FormData(form);
  const accWeight = Number(fd.get('acceptedWeight')) || 0;
  AppState.updateCollection(colId, {
    status: 'Weight Verified',
    assignedStaff: fd.get('assignedStaff'),
    actualWeight: Number(fd.get('actualWeight')) || accWeight,
    acceptedWeight: accWeight,
    inspectionNotes: fd.get('inspectionNotes')
  });
  const res = AppState.approveCollectionReward(colId);
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  closeModal();
  showToast(`Credited ${res.coins} EcoCoins to ${res.customer.name}!`);
  renderApp();
}

function renderAdminVerification() {
  const queue = AppState.data.collections.filter(c => !c.rewardApproved && c.status !== 'Rejected');
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Waste Sorting & Weight Verification Queue</h2>
          <p class="text-xs text-muted">Record digital scale weights and deduct non-textile contaminants before issuing rewards</p>
        </div>
      </div>
      ${queue.length === 0 ? `<p class="text-sm text-muted">All active batches have been verified and credited.</p>` : `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Customer</th>
                <th>Category</th>
                <th>Est. Weight</th>
                <th>Status</th>
                <th>Verify</th>
              </tr>
            </thead>
            <tbody>
              ${queue.map(c => `
                <tr>
                  <td class="font-bold">${c.id}</td>
                  <td>${c.customerName}</td>
                  <td>${c.category}</td>
                  <td>${c.estimatedWeight} KG</td>
                  <td>${getStatusBadge(c.status)}</td>
                  <td>
                    <button class="btn btn-primary btn-sm" onclick="openInspectCollectionModal('${c.id}')">Enter Scale Weight</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

function renderAdminRewards() {
  const verifiedPending = AppState.data.collections.filter(c => c.acceptedWeight > 0 && !c.rewardApproved);
  const credited = AppState.data.collections.filter(c => c.rewardApproved);

  return `
    <div class="card mb-6">
      <div class="card-header">
        <div>
          <h2 class="card-title">Pending Reward Approvals</h2>
          <p class="text-xs text-muted">Formula: Accepted Weight (KG) × ${AppState.data.settings.rewardRatePerKg} EcoCoins/KG</p>
        </div>
      </div>
      ${verifiedPending.length === 0 ? `<p class="text-sm text-muted">No verified batches awaiting reward approval.</p>` : `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Customer</th>
                <th>Accepted Weight</th>
                <th>Calculated EcoCoins</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${verifiedPending.map(c => `
                <tr>
                  <td class="font-bold">${c.id}</td>
                  <td>${c.customerName}</td>
                  <td>${c.acceptedWeight} KG (${c.category})</td>
                  <td class="font-bold text-primary">${c.calculatedCoins} EcoCoins</td>
                  <td>
                    <button class="btn btn-primary btn-sm" onclick="approveRewardDirect('${c.id}')">Approve & Credit Wallet</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>

    <div class="card">
      <div class="card-header"><h3 class="card-title">Approved & Credited Rewards</h3></div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Batch ID</th>
              <th>Customer</th>
              <th>Accepted Weight</th>
              <th>EcoCoins Credited</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${credited.map(c => `
              <tr>
                <td class="font-bold">${c.id}</td>
                <td>${c.customerName}</td>
                <td>${c.acceptedWeight} KG</td>
                <td class="font-bold text-primary">+${c.calculatedCoins} Coins</td>
                <td>${getStatusBadge(c.status)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function approveRewardDirect(colId) {
  const res = AppState.approveCollectionReward(colId);
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  showToast(`Approved & credited ${res.coins} EcoCoins to ${res.customer.name}!`);
  renderApp();
}

function renderAdminTransactions() {
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Immutable EcoCoins Ledger</h2>
          <p class="text-xs text-muted">All wallet balance mutations require a recorded collection reward or order redemption</p>
        </div>
        <span class="badge badge-green">${AppState.data.transactions.length} Ledger Entries</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Txn ID</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Ref ID</th>
              <th>Coins (+/-)</th>
              <th>Balance After</th>
              <th>Audit Note</th>
            </tr>
          </thead>
          <tbody>
            ${AppState.data.transactions.map(t => `
              <tr>
                <td>${t.date}</td>
                <td class="font-medium">${t.id}</td>
                <td class="font-semibold">${t.customerName}</td>
                <td>${t.type}</td>
                <td>${t.referenceId}</td>
                <td class="font-bold ${t.coinsDelta >= 0 ? 'text-primary' : 'text-danger'}">
                  ${t.coinsDelta >= 0 ? '+' + t.coinsDelta : t.coinsDelta}
                </td>
                <td class="font-bold">${t.balanceAfter}</td>
                <td class="text-xs text-muted">${t.note}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminProducts() {
  return `
    <div class="flex justify-between items-center mb-4">
      <div>
        <h2 class="text-xl font-bold">Circular Product Catalog</h2>
        <p class="text-sm text-muted">Manage recycled textile insulation, acoustic tiles, panels, and home products</p>
      </div>
      <button class="btn btn-primary" onclick="openProductFormModal()">+ Add New Product</button>
    </div>

    <div class="grid-3">
      ${AppState.data.products.map(p => `
        <div class="product-card">
          <img src="${p.image}" class="product-img" />
          <div class="product-body">
            <div class="flex justify-between items-center mb-2">
              <span class="badge badge-green">${p.category}</span>
              <span class="text-xs font-bold">Stock: ${p.stock}</span>
            </div>
            <h3 class="font-bold mb-1">${p.name}</h3>
            <p class="text-xs text-muted mb-3" style="flex:1;">${p.description}</p>
            <div class="text-sm font-bold mb-3">PKR ${p.pricePkr} • ${p.coinsPrice} EcoCoins</div>
            <div class="flex gap-2">
              <button class="btn btn-outline btn-sm w-full" onclick="openProductFormModal('${p.id}')">Edit</button>
              <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')">Delete</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function openProductFormModal(productId = null) {
  const p = productId ? AppState.data.products.find(x => x.id === productId) : null;
  const cats = ['Textile Wall Insulation', 'Recycled Textile Tiles', 'Eco-Friendly Panels', 'Sustainable Home Products'];

  openModal(`
    <div class="flex justify-between items-center mb-4">
      <h3 class="text-lg font-bold">${p ? 'Edit Product' : 'Add Circular Product'}</h3>
      <button class="btn btn-outline btn-sm" onclick="closeModal()">Close</button>
    </div>
    <form onsubmit="handleProductSave(event, '${productId || ''}')">
      <div class="form-group">
        <label class="form-label">Product Name</label>
        <input type="text" name="name" class="form-control" value="${p ? p.name : ''}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Category</label>
        <select name="category" class="form-control">
          ${cats.map(c => `<option value="${c}" ${p && p.category === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea name="description" class="form-control" rows="2" required>${p ? p.description : ''}</textarea>
      </div>
      <div class="grid-3" style="grid-template-columns:1fr 1fr 1fr;gap:0.75rem;">
        <div class="form-group">
          <label class="form-label">Price (PKR)</label>
          <input type="number" name="pricePkr" class="form-control" value="${p ? p.pricePkr : 500}" required />
        </div>
        <div class="form-group">
          <label class="form-label">EcoCoins Price</label>
          <input type="number" name="coinsPrice" class="form-control" value="${p ? p.coinsPrice : 500}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Stock Qty</label>
          <input type="number" name="stock" class="form-control" value="${p ? p.stock : 20}" required />
        </div>
      </div>
      <button type="submit" class="btn btn-primary w-full">Save Product</button>
    </form>
  `);
}

function handleProductSave(e, productId) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = {
    name: fd.get('name'),
    category: fd.get('category'),
    description: fd.get('description'),
    pricePkr: Number(fd.get('pricePkr')),
    coinsPrice: Number(fd.get('coinsPrice')),
    stock: Number(fd.get('stock'))
  };
  if (productId) {
    const existing = AppState.data.products.find(x => x.id === productId);
    Object.assign(existing, payload);
  } else {
    AppState.data.products.push({
      id: 'PRD-' + (AppState.data.products.length + 10),
      ...payload,
      image: svgThumb(payload.name.slice(0, 26))
    });
  }
  AppState.save();
  closeModal();
  showToast('Product catalog updated.');
  renderApp();
}

function deleteProduct(productId) {
  AppState.data.products = AppState.data.products.filter(p => p.id !== productId);
  AppState.save();
  showToast('Product removed from catalog.');
  renderApp();
}

function renderAdminInventory() {
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Finished Recycled Goods Inventory</h2>
          <p class="text-xs text-muted">Monitor stock levels of manufactured insulation rolls and tiles</p>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Category</th>
              <th>Unit Price</th>
              <th>Available Stock</th>
              <th>Quick Restock</th>
            </tr>
          </thead>
          <tbody>
            ${AppState.data.products.map(p => `
              <tr>
                <td class="font-bold">${p.id}</td>
                <td class="font-semibold">${p.name}</td>
                <td>${p.category}</td>
                <td>PKR ${p.pricePkr}</td>
                <td>
                  <span class="badge ${p.stock > 10 ? 'badge-green' : 'badge-amber'}">${p.stock} units</span>
                </td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="restockProduct('${p.id}', 10)">+10 Units</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function restockProduct(productId, qty) {
  const p = AppState.data.products.find(x => x.id === productId);
  if (p) {
    p.stock += qty;
    AppState.save();
    showToast(`Added +${qty} units to ${p.name}.`);
    renderApp();
  }
}

function renderAdminOrders() {
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Marketplace Orders & Fulfillment</h2>
          <p class="text-xs text-muted">Review EcoCoins redemptions, Cash on Delivery balances, and update delivery status</p>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer & Address</th>
              <th>Items</th>
              <th>Payment Breakdown</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            ${AppState.data.orders.map(o => `
              <tr>
                <td>
                  <div class="font-bold">${o.id}</div>
                  <div class="text-xs text-muted">${o.createdAt}</div>
                </td>
                <td>
                  <div class="font-semibold">${o.customerName}</div>
                  <div class="text-xs text-muted">${o.shippingAddress}</div>
                </td>
                <td class="text-xs">
                  ${o.items.map(i => `<div>${i.qty}× ${i.name}</div>`).join('')}
                </td>
                <td class="text-xs">
                  <div>Subtotal: <strong>PKR ${o.subtotalPkr}</strong></div>
                  <div class="text-primary">Coins Redeemed: <strong>${o.coinsRedeemed} (PKR ${o.coinDiscountPkr})</strong></div>
                  <div>COD Due: <strong>PKR ${o.cashPayablePkr}</strong></div>
                </td>
                <td>${getStatusBadge(o.status)}</td>
                <td>
                  <select class="form-control" style="width:140px;" onchange="updateOrderStatus('${o.id}', this.value)">
                    ${ORDER_STATUSES.map(st => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function updateOrderStatus(orderId, status) {
  const o = AppState.data.orders.find(x => x.id === orderId);
  if (o) {
    o.status = status;
    AppState.save();
    showToast(`Order ${orderId} updated to ${status}.`);
    renderApp();
  }
}

function renderAdminReports() {
  const totalKg = AppState.data.collections.reduce((s, c) => s + (c.acceptedWeight || 0), 0);
  const revenuePkr = AppState.data.orders.reduce((s, o) => s + o.subtotalPkr, 0);
  return `
    <div class="card mb-6">
      <div class="card-header">
        <div>
          <h2 class="card-title">Sustainability & Circular Economy Reports</h2>
          <p class="text-xs text-muted">Export verified textile recovery and EcoCoins circulation summaries</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="downloadCsvReport()">
          <i data-lucide="download" style="width:15px;height:15px;"></i> Export CSV Summary
        </button>
      </div>
      <div class="grid-kpi">
        <div class="kpi-card"><div><div class="kpi-label">Total Verified Textile</div><div class="kpi-value text-primary">${totalKg} KG</div></div></div>
        <div class="kpi-card"><div><div class="kpi-label">CO₂ Footprint Offset</div><div class="kpi-value">${(totalKg * 3.6).toFixed(1)} kg</div></div></div>
        <div class="kpi-card"><div><div class="kpi-label">Gross Store Value</div><div class="kpi-value">PKR ${revenuePkr.toLocaleString()}</div></div></div>
      </div>
    </div>
  `;
}

function downloadCsvReport() {
  const rows = [
    ['CollectionID', 'Customer', 'Category', 'AcceptedKG', 'EcoCoins', 'Status', 'Date'],
    ...AppState.data.collections.map(c => [c.id, c.customerName, c.category, c.acceptedWeight, c.calculatedCoins, c.status, c.createdAt])
  ];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ecotextech-circular-report.csv';
  a.click();
  showToast('CSV report downloaded.');
}

function renderAdminSettings() {
  const s = AppState.data.settings;
  return `
    <div class="card" style="max-width:720px;">
      <div class="card-header">
        <div>
          <h2 class="card-title">Platform Rules & Demo Conversion Settings</h2>
          <p class="text-xs text-muted">Configure EcoCoins issuance rates and marketplace PKR conversion</p>
        </div>
        <button class="btn btn-danger btn-sm" onclick="AppState.resetDemo()">Reset All Demo Data</button>
      </div>

      <form onsubmit="handleSettingsSave(event)">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">EcoCoins Reward Rate (Coins per Verified KG)</label>
            <input type="number" name="rewardRatePerKg" class="form-control" value="${s.rewardRatePerKg}" min="1" required />
          </div>
          <div class="form-group">
            <label class="form-label">Demo Conversion Rate (PKR per 1 EcoCoin)</label>
            <input type="number" name="coinToPkrRate" class="form-control" value="${s.coinToPkrRate}" min="1" required />
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Minimum Collection Weight (KG)</label>
            <input type="number" name="minCollectionWeight" class="form-control" value="${s.minCollectionWeight}" min="1" required />
          </div>
          <div class="form-group">
            <label class="form-label">Marketplace Name</label>
            <input type="text" name="storeName" class="form-control" value="${s.storeName}" required />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Accepted Textile Categories (comma-separated)</label>
          <input type="text" name="acceptedCategories" class="form-control" value="${s.acceptedCategories.join(', ')}" required />
        </div>

        <div class="flex gap-4 mb-4">
          <label class="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="pickupEnabled" ${s.pickupEnabled ? 'checked' : ''} /> Doorstep Pickup Enabled
          </label>
          <label class="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="dropoffEnabled" ${s.dropoffEnabled ? 'checked' : ''} /> Hub Drop-off Enabled
          </label>
        </div>

        <button type="submit" class="btn btn-primary">Save Configuration</button>
      </form>
    </div>
  `;
}

function handleSettingsSave(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const s = AppState.data.settings;
  s.rewardRatePerKg = Number(fd.get('rewardRatePerKg'));
  s.coinToPkrRate = Number(fd.get('coinToPkrRate'));
  s.minCollectionWeight = Number(fd.get('minCollectionWeight'));
  s.storeName = fd.get('storeName');
  s.acceptedCategories = fd.get('acceptedCategories').split(',').map(x => x.trim()).filter(Boolean);
  s.pickupEnabled = fd.get('pickupEnabled') === 'on';
  s.dropoffEnabled = fd.get('dropoffEnabled') === 'on';
  AppState.save();
  showToast('System settings saved.');
  renderApp();
}
