// Clean Initial Configuration & Constants for EcoTexTech Circular Economy Platform

const STORAGE_KEY = 'ecotextech_platform_v1';

const COLLECTION_STATUSES = [
  'Submitted',
  'Approved',
  'Collection Scheduled',
  'Collected',
  'Weight Verified',
  'Rewards Credited'
];

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
];

function svgThumb(label, bg = '#DDF5E5', fg = '#16834A') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280">
    <rect width="480" height="280" fill="${bg}"/>
    <circle cx="410" cy="50" r="65" fill="#B7E4C7" opacity="0.55"/>
    <circle cx="65" cy="230" r="80" fill="#B7E4C7" opacity="0.45"/>
    <rect x="36" y="42" width="54" height="54" rx="12" fill="${fg}"/>
    <path d="M53 69 L61 77 L75 61" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="36" y="142" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="#17251C">${label}</text>
    <text x="36" y="172" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="500" fill="#16834A">EcoTexTech Circular Materials</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const DEFAULT_SEED_DATA = {
  settings: {
    rewardRatePerKg: 10,          // 1 KG accepted waste = 10 EcoCoins
    coinToPkrRate: 1,             // 1 EcoCoin = PKR 1
    acceptedCategories: ['Cotton', 'Polyester', 'Denim', 'Mixed Textile', 'Other'],
    minCollectionWeight: 2,
    pickupEnabled: true,
    dropoffEnabled: true,
    storeName: 'EcoTexTech Circular Marketplace',
    demoAssumptionNote: 'Conversion Rule: 1 KG verified textile waste = 10 EcoCoins | 1 EcoCoin = PKR 1'
  },
  users: [
    {
      id: 'ADM-0001',
      role: 'admin',
      name: 'Admin User',
      email: 'admin@ecotextech.local',
      password: 'change-me-123',
      phone: '+92 300 0000000',
      address: 'EcoTexTech Facility',
      city: 'Lahore',
      status: 'Active',
      joinedDate: '2026-11-25',
      wallet: { available: 0, earned: 0, redeemed: 0 }
    }
  ],
  collections: [],
  transactions: [],
  products: [],
  orders: []
};
