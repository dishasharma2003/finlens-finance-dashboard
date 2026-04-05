# Finlens — Finance Dashboard

A clean, interactive finance dashboard built with vanilla HTML, CSS, and JavaScript. No build tools or frameworks required — just open `index.html` in a browser.

---

## Live Demo

> Deploy to GitHub Pages: Settings → Pages → Source: `main` branch → `/root`
> Your URL will be: `https://<your-username>.github.io/finlens/`

---

## Features Implemented

| Feature | Status |
|---|---|
| Dashboard overview with summary cards (Balance, Income, Expenses, Savings Rate) | Done |
| Time-based visualization — 6-month balance trend line chart | Done |
| Categorical visualization — spending breakdown donut chart | Done |
| Transaction list with date, amount, category, type | Done |
| Transaction filtering by type and category | Done |
| Transaction sorting (date, amount) and live search | Done |
| Role-based UI (Viewer = read-only, Admin = add transactions) | Done |
| Insights section — top category, expense ratio, month-over-month | Done |
| State management via module pattern + localStorage persistence | Done |
| Fully responsive design (mobile, tablet, desktop) | Done |
| Animated page transitions and hover states | Done |

---

## Project Structure

```
finlens/
├── index.html          # Main HTML — all three pages (Dashboard, Transactions, Insights)
├── css/
│   └── style.css       # All styles — layout, components, responsive breakpoints
├── js/
│   ├── data.js         # Mock transactions, chart data, category colour map
│   └── app.js          # All application logic — state, rendering, charts, events
└── README.md
```

---

## Setup & Running

**No installation needed.**

1. Clone or download this repository
2. Open `index.html` in any modern browser
3. That's it!

To run a local dev server (optional):
```bash
npx serve .
# or
python3 -m http.server 3000
```

---

## Technical Decisions & Architecture

### Framework Choice — Vanilla JS
Chosen deliberately to demonstrate DOM manipulation, event handling, and state management without framework abstractions. This keeps the project dependency-free and instantly runnable.

### State Management
All application state lives in a single IIFE module in `app.js`:
- `transactions[]` — source of truth for all transaction data
- `filterType`, `sortBy`, `searchQuery` — UI filter state
- `role` — current user role
- localStorage is used for persistence across page refreshes

Rendering functions are pure — they always read from state and write to the DOM, making the data flow predictable.

### Component Architecture
Rather than a component framework, the UI is broken into render functions:
- `renderSummary()` — updates the 4 summary cards
- `renderRecent()` — renders the last 6 transactions on the dashboard
- `renderAll()` — renders filtered/sorted transaction list
- `renderInsights()` — computes and renders insight cards + category bars
- `buildTrendChart()`, `buildDonutChart()`, `buildCompChart()` — Chart.js instances

All chart instances are tracked in `chartInstances{}` and destroyed before rebuilding to prevent memory leaks.

### Role-Based UI
Roles are simulated on the frontend via a dropdown. The `applyRole()` function:
- Shows/hides the "Add Transaction" button (Admin only)
- Updates the badge label and colour
- Updates the helper hint text

No routing or backend — this is a pure UI simulation as specified.

### Data Persistence
Transactions are saved to `localStorage` on every mutation. On load, the app checks for saved data and falls back to seed data if none exists. This means added transactions survive page refreshes.

### Chart Library
Chart.js 4.4 is loaded via CDN. All three charts (line, doughnut, grouped bar) use:
- Dark-themed axes with subtle grid lines
- Custom tooltips with INR formatting
- No default legends (replaced with custom HTML legends for better control)

### Design System
CSS custom properties (`--accent`, `--card`, `--muted`, etc.) define the entire colour palette. A dark luxury aesthetic was chosen to reflect professional fintech tools. Typography uses Playfair Display (headings) paired with DM Sans (body) and DM Mono (numbers/dates).

---

## Trade-offs

| Decision | Trade-off |
|---|---|
| Vanilla JS over React | Simpler setup, no build step — but more verbose DOM code |
| localStorage for persistence | Works offline without a backend — but limited to single browser/device |
| Static mock data for charts | Realistic-looking trends — but not computed from live transaction data |
| Single HTML file for pages | Simple SPA via show/hide — no routing, no back-button support |

---

## Optional Enhancements Included
- **Data persistence** via localStorage — added transactions survive refresh
- **Animations** — page fade-in, card hover lifts, modal scale-in, bar chart transitions
- **Mobile responsive** — collapsible sidebar, responsive grid, touch-friendly controls

---

## Tech Stack

| Tool | Purpose |
|---|---|
| HTML5 | Structure |
| CSS3 (custom properties, grid, flexbox) | Styling & layout |
| Vanilla JavaScript (ES6+) | Application logic & state |
| Chart.js 4.4 | Data visualizations |
| Google Fonts | Typography (Playfair Display, DM Sans, DM Mono) |
| localStorage API | Client-side persistence |
