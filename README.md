# RentNDeliver — Admin Panel

Next.js, TypeScript, Redux Toolkit, and Tailwind CSS admin dashboard for **RentNDeliver**, providing management views for users, vehicle types, car listings & bookings, road/air delivery carriers, commissions, transactions, support, and platform configuration.

---

## Tech Stack

- **Framework:** Next.js 13 (`next`), React 18, TypeScript
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **Styling & UI:** Tailwind CSS (`tailwindcss`), Headless UI (`@headlessui/react`), Lucide Icons (`lucide-react`), Framer Motion (`framer-motion`)
- **Data Tables & Charts:** `react-data-table-component`, `react-table`, Recharts (`recharts`), ECharts (`echarts`)
- **Maps & Real-Time:** `@react-google-maps/api`, `@mapbox/polyline`, Socket.IO Client (`socket.io-client`)
- **Push Notifications:** Firebase Web SDK (`firebase`) + Service Worker (`public/firebase-messaging-sw.js`)
- **Rich Text & Alerts:** TinyMCE, Tiptap, Quill, Syncfusion RichTextEditor, React Toastify (`react-toastify`)

---

## Project Structure

```text
├── public/
│   ├── firebase-messaging-sw.js   # Firebase Cloud Messaging service worker
│   └── images/                    # Logos (Logo.png, RentNDeliverLogo.png), icons, placeholders
└── src/
    ├── components/                # Reusable UI, auth, layout (Sidebar, Footer), tables, modals
    ├── firebase/                  # Firebase client initialization (firebase.ts)
    ├── hooks/                     # Custom React hooks
    ├── pages/
    │   ├── auth/login.tsx         # Admin login page
    │   ├── dashboard/             # Analytics & summary dashboard
    │   ├── user/                  # User list, user details, and user activity tables
    │   ├── cars/ & carList/       # Vehicle types & car listings
    │   ├── allBookings/           # Car booking management
    │   ├── deliveryAgent/         # Road carrier agents
    │   ├── deliverySenders/       # Road carrier deliveries
    │   ├── DeliveryAgentByAir/    # Air carrier agents
    │   ├── deliverySenderByAir/   # Air carrier deliveries
    │   ├── deletedAccounts/       # Deleted users & deletion reasons
    │   ├── helpAndSupport/        # Help & support tickets
    │   ├── commissions/           # Platform commission settings
    │   ├── transactions/          # Transactions & payouts
    │   ├── configuration/         # App configuration, policies, base pricing
    │   ├── privacy-policy.tsx     # Public privacy policy page
    │   └── terms-and-conditions.tsx
    ├── store/                     # Redux store & slices
    ├── styles/                    # Global styles
    └── utils/                     # API helpers and utilities
```

---

## Prerequisites

- **Node.js** (v18+ recommended)
- **npm**
- Running **RentNDeliver API Server** (local or hosted)

---

## Setup & Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` (or `.env.local`) file in the project root:

```env
# API Base URL (include trailing slash)
NEXT_PUBLIC_BASE_URL=http://localhost:3001/

# TinyMCE Rich Text Editor API Key (optional, for rich text fields)
NEXT_PUBLIC_TINY_KEY=your_tinymce_api_key

# Server port
PORT=8877
```

### 3. Configure Firebase (Push Notifications)

Update your Firebase web app config in both:
- `src/firebase/firebase.ts`
- `public/firebase-messaging-sw.js`

*(Both files are listed in `.gitignore` so environment-specific Firebase keys are not committed.)*

### 4. Run the Development Server

```bash
npm run dev
```

The Admin Panel will be available at **`http://localhost:8877`** (login at `/auth/login`, dashboard at `/dashboard`).

---

## Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `cross-env PORT=8877 next dev` | Start Next.js in development mode on port `8877` |
| `npm run build` | `next build` | Create an optimized production build |
| `npm run start` | `cross-env PORT=8877 next start` | Start the production server on port `8877` |
| `npm run lint` | `next lint` | Run ESLint checks |
