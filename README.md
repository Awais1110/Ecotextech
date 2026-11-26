# EcoTexTech – Textile Waste Collection & Rewards Platform

A modular, responsive circular economy web application built with HTML5, CSS3, and Vanilla JavaScript (`LocalStorage` persistence).

## Folder Structure

```text
ecotextech-platform/
├── index.html          # Main application entry point & CDN imports (Inter, Lucide, Chart.js)
├── css/
│   └── styles.css      # Brand design tokens (#16834A sustainability theme), responsive grid, cards, tables
├── js/
│   ├── data.js         # Seed data, demo users, circular product catalog, and SVG thumbnails
│   ├── state.js        # LocalStorage state manager, wallet ledger, cart & order business logic
│   ├── customer.js     # Customer dashboard, waste submission, 7-step tracking, wallet & marketplace
│   ├── admin.js        # Admin overview charts, waste verification, reward approvals, inventory & settings
│   └── app.js          # Authentication, 1-click role switcher, sidebar navigation & modal controller
└── README.md           # Project overview and local run instructions
```

## How to Run Locally

1. Extract `ecotextech-platform.zip`.
2. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, Safari) or serve with VS Code Live Server.
3. Use the **1-Click Demo Role Switcher** or predefined accounts:
   - **Customer:** `sara@ecotextech.demo` / `demo123`
   - **Admin:** `admin@ecotextech.demo` / `admin123`
