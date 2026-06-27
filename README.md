# DispatchIQ

**Factory Floor & Dispatch Management Platform**

> A cross-platform manufacturing operations system that digitises order tracking, production dispatch, worker management, and inventory — replacing legacy Excel-based workflows with a real-time, cloud-synced application.

🔗 **Live App:** [dispatchiq-app-2026.web.app](https://dispatchiq-app-2026.web.app/)

---

## The Problem

Manufacturing operations typically rely on a fragile chain of Excel spreadsheets passed between floor supervisors, production managers, and upper management. This creates:

- **Data duplication** across 3+ layers of manual entry
- **Zero real-time visibility** for management into order progress
- **Human error** in order metrics, size matrices, and deadline tracking
- **No accountability** — impossible to track individual worker output

DispatchIQ eliminates all of this.

---

## Features

### 📊 Dashboard
Real-time overview of active orders, production status, upcoming deadlines, and key operational metrics at a glance.

### 📦 Order Management (Order Matrix)
- Full order lifecycle tracking from creation to dispatch
- **Intelligent auto-fill algorithm** — entering an Order ID instantly populates all associated metrics (article, size matrix, quantities, deadlines), eliminating manual data entry errors
- Master order generation that syncs downstream to production teams

### 🏭 Production & Work Slips
- **Smart production distribution engine** — allocates work across contractors based on capacity and deadlines
- Size matrix mapping — tracks individual article variants (sizes, colors) through production
- Work slip generation for factory floor operators

### 👷 Worker Directory
- Complete contractor/worker database
- **Performance tracking** — maps individual workers to specific article variants and measures completion rates against set deadlines
- Output monitoring tied to production targets

### 📋 Inventory
- Real-time stock tracking and material monitoring
- Automated threshold alerts

### ⚙️ Settings & Admin
- License management with secure activation system
- User authentication and role-based access

### 📱 Executive Mobile Interface
- Responsive web deployment allows upper management to view real-time order progression from any device
- No app installation required — runs in any browser

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, Framer Motion, Lucide Icons |
| **State Management** | Zustand |
| **Desktop App** | Electron 33 |
| **Backend / Database** | Google Firebase (Firestore) |
| **Auth** | Firebase Authentication |
| **Hosting** | Firebase Hosting |
| **Integrations** | WhatsApp Web.js (automated reporting), Nodemailer, ExcelJS |
| **Export** | Excel/XLSX export for reports and data portability |

---

## Architecture

```
dispatchiq/
├── src/
│   ├── components/
│   │   ├── dashboard/       # Real-time metrics & KPIs
│   │   ├── orders/          # Order matrix & order modal
│   │   ├── production/      # Work slips & dispatch logic
│   │   ├── workers/         # Worker directory & performance
│   │   ├── inventory/       # Stock tracking
│   │   ├── settings/        # App configuration & licensing
│   │   ├── common/          # Shared UI components
│   │   └── ui/              # Design system primitives
│   ├── store/               # Zustand state management
│   ├── hooks/               # Custom React hooks
│   ├── utils/               # Helper functions
│   └── js/                  # Firebase config & services
├── main.js                  # Electron main process
├── preload.js               # Electron preload bridge
├── server.js                # Local server & WhatsApp integration
└── excelExport.js           # Excel report generation
```

---

## Deployment

DispatchIQ runs as both:

1. **Web App** — Deployed on Firebase Hosting for browser-based access (mobile/tablet friendly)
2. **Desktop App** — Packaged with Electron for Windows, providing native OS integration, custom title bar, and offline capabilities

---

## Key Engineering Decisions

- **Zustand over Redux** — Lightweight state management suited for the app's modular architecture without boilerplate overhead
- **Electron + Vite** — Fast HMR during development with production-ready desktop builds
- **Firebase Firestore** — Real-time sync ensures all users see live data without manual refresh
- **WhatsApp Web.js** — Automated daily production reports sent directly to management via WhatsApp, eliminating manual status updates

---

## Author

**Hasnain Khan** — [LinkedIn](https://www.linkedin.com/in/hasnain-khan-487345307/)

Built as a production tool for a live manufacturing operation in Mumbai, India.
