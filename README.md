# HomeSync — Smart Household Management System

HomeSync is a full-stack **MERN** application designed to help households manage groceries, food inventory, monthly expenses, food waste, shopping lists, LPG cylinder tracking, and daily reminders — enhanced with **Google Gemini AI** recipe recommendations that prioritize ingredients approaching expiry.

---

## Problem Statement

Households routinely lose money and food due to untracked pantry inventory, forgotten expiry dates, ad-hoc grocery runs, missing spending visibility, and surprise LPG cylinder run-outs. **HomeSync** unifies all five workflows into a single calm, responsive dashboard where actions in one module automatically inform the others (for example, marking a shopping item purchased can restock inventory and log an expense simultaneously).

---

## Core Features

### 0. User Authentication (Register / Login / Logout)
- Private household workspaces secured with **bcryptjs** password hashing and **JWT (`jsonwebtoken`)** Bearer authentication.
- `POST /api/auth/register`, `POST /api/auth/login`, and protected `GET /api/auth/me`.
- Every inventory item, expense, budget, shopping item, reminder, LPG cylinder, saved recipe, and settings document is scoped strictly by `userId`.
- Automatic session restoration on page refresh and automatic redirect to Login on `401` (expired/invalid token).
- Includes a seeded demo account (`demo@homesync.app` / `DemoUser123`) with a one-click **Use Demo** button on the sign-in screen.

### 1. Smart Inventory Management
- Add, edit, search, filter, sort, and remove household food and utility items.
- Track quantities, units (`g`, `kg`, `ml`, `L`, `pcs`, `pack`, `dozen`, `bottle`), storage locations, unit cost, minimum stock levels, and expiry dates.
- **Consumption logging**: decrement stock while appending to `consumptionHistory` to calculate average daily usage and estimated **days until run-out**.
- Automatic status badges: `Expired`, `Expiring Soon`, `Low Stock`, `Running Out`, and `Healthy`.

### 2. Household Expense Tracker & Budgets
- Record, edit, filter, and delete household expenses across 8 categories (`Groceries`, `Dairy & Fresh`, `Utilities & LPG`, `Cleaning & Home`, `Personal Care`, `Dining Out`, `Maintenance`, `Other`).
- Configure overall monthly budgets and optional per-category spending limits (`Budget` collection).
- Visual analytics powered by Recharts:
  - Budget utilization progress bar
  - Category spending donut chart with per-category limit bars
  - 6-month household spending trend bar chart

### 3. Smart Grocery Shopping Assistant
- Automatically recommends items that are below `minStock`, expired, or predicted to run out within 5 days.
- One-click **Auto-Generate List** (de-duplicated against pending items).
- Tracks pending vs. purchased items and computes live estimated totals.
- **Integrated Purchase Flow**: checking off an item lets you restock your inventory and automatically log the actual purchase amount as an expense.

### 4. AI-Powered Food & Recipe Recommendations (Google Gemini)
- Automatically reads live available ingredients and **expiring-soon items** (within the configurable warning window, default 4 days) from MongoDB.
- Sends inventory + preferences (dietary restrictions, spice level, max cooking time, servings, cuisine style) to **Google Gemini (`gemini-3.5-flash-lite`)** using the official `@google/genai` SDK with strict JSON `responseSchema` enforcement.
- Example output when **Tomatoes (500 g, expiring in 2 days)**, **Potatoes (1 kg)**, **Onions (500 g)**, and **Rice (2 kg)** are in stock:
  - *Aloo Tomato Curry*
  - *Tomato Rice*
  - *Potato Masala*
- Highlights expiring ingredients used, suggests **substitutes/alternatives** for missing items, lists step-by-step instructions, and displays a zero-waste tip.
- Bookmark favorite recipes to MongoDB (`SavedRecipe` collection).
- **Live AI Only**: Requires `GEMINI_API_KEY` in `backend/.env`; if missing or the API request fails, the backend returns a clear `503`/`502` error instead of generic fallback recipes. Supports an **Only use available items** strict pantry-only toggle and blocks generation when inventory is empty.

### 5. Smart Household Reminders & LPG Cylinder Tracker
- Unified reminder center for `expiry`, `restock`, `lpg`, `maintenance`, and `custom` reminders.
- **Sync Smart Alerts** button generates/updates/resolves automated reminders directly from live inventory and LPG data.
- Supports recurring schedules (`daily`, `weekly`, `monthly`, `quarterly`, `yearly`) — completing a recurring reminder automatically advances `dueDate` to the next cycle.
- **LPG Cylinder Tracker**:
  - Log cylinder installation dates, weight, refill cost, and provider.
  - Calculates average cylinder lifespan from past completed cylinders (defaults to 42 days until history exists).
  - Predicts estimated depletion date, recommended booking date, and creates/updates the LPG booking reminder automatically.

---

## Technologies Used

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS v4, Recharts, Lucide Icons |
| Backend | Node.js (ESM), Express.js 4, Helmet, CORS, Morgan |
| Database | MongoDB with Mongoose 8 ODM |
| Validation | Zod request validation + Mongoose schema constraints |
| AI Integration | Google Gemini API via `@google/genai` (`gemini-3.5-flash-lite`) |
| Testing | Node.js built-in test runner (`node --test`) |

---

## Application Architecture

```mermaid
flowchart LR
  UI["React Frontend (Vite + Tailwind + Recharts)"] -->|REST JSON /api/*| API["Express.js API + Zod Validation"]
  API --> CTRL["Controllers & Middleware"]
  CTRL --> SVC["Services (Analytics, Reminder Sync, Gemini)"]
  CTRL --> DB[("MongoDB (Mongoose Models)")]
  SVC --> DB
  SVC -->|Structured JSON Schema| GEMINI["Google Gemini API (gemini-3.5-flash-lite)"]
```

### Project Structure

```text
HomeSync/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment loader & MongoDB connection
│   │   ├── models/          # 8 Mongoose schemas (InventoryItem, Expense, Budget, ShoppingItem, Reminder, LpgCylinder, SavedRecipe, HouseholdSettings)
│   │   ├── validators/      # Zod request validation schemas
│   │   ├── middleware/      # Validation, 404, centralized error handler
│   │   ├── utils/           # ApiError, asyncHandler, pure calculation helpers
│   │   ├── services/        # geminiService, analyticsService, reminderSyncService
│   │   ├── controllers/     # REST route handlers
│   │   ├── routes/          # Express routers per domain
│   │   ├── scripts/seed.js  # Realistic household demo dataset
│   │   ├── app.js           # Express app factory (testable without listening)
│   │   └── server.js        # Entrypoint with graceful shutdown
│   ├── tests/               # Unit tests & HTTP validation tests
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/             # Fetch wrapper & endpoint modules
│   │   ├── components/      # AppShell sidebar/drawer & reusable UI primitives
│   │   ├── hooks/           # Toast notification provider
│   │   ├── pages/           # Dashboard, Inventory, Expenses, Shopping, Recipes, Reminders, Settings
│   │   └── utils/           # Currency/date formatters & constants
│   ├── vite.config.js       # Proxies /api -> http://localhost:5000
│   └── .env.example
└── package.json
```

---

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Public API, database, and Gemini configuration status |
| `POST` | `/api/auth/register` | Create a new user account & return JWT |
| `POST` | `/api/auth/login` | Authenticate user credentials & return JWT |
| `GET` | `/api/auth/me` | Return current signed-in user (protected) |
| `GET` | `/api/dashboard/summary` | Aggregated KPIs, alerts, LPG forecast, and expense trend |
| `GET` / `POST` | `/api/inventory` | List (search/filter/sort) or add inventory items |
| `GET` / `PUT` / `DELETE` | `/api/inventory/:id` | Read, update, or delete an inventory item |
| `POST` | `/api/inventory/:id/consume` | Log consumption and update run-out forecast |
| `GET` / `POST` | `/api/expenses` | List (by month/category) or record expenses |
| `GET` | `/api/expenses/analytics` | Monthly summary, category breakdown, 6-month trend |
| `PUT` | `/api/expenses/budget` | Create/update monthly & category budgets |
| `PUT` / `DELETE` | `/api/expenses/:id` | Update or delete an expense |
| `GET` / `POST` | `/api/shopping` | List shopping items or add manually |
| `GET` | `/api/shopping/suggestions` | Live low-stock & run-out suggestions |
| `POST` | `/api/shopping/auto-generate` | Add smart suggestions to shopping list |
| `PUT` / `DELETE` | `/api/shopping/:id` | Toggle purchased (optional restock + expense log) / delete |
| `DELETE` | `/api/shopping/purchased/clear` | Remove all purchased items |
| `GET` | `/api/recipes/context` | Available & expiring-soon ingredients + Gemini status |
| `POST` | `/api/recipes/recommend` | Generate personalized recipes via Google Gemini |
| `GET` / `POST` / `DELETE` | `/api/recipes/saved` (`/:id`) | Manage saved favorite recipes |
| `GET` / `POST` | `/api/reminders` | List reminders + LPG forecast / create custom reminder |
| `POST` | `/api/reminders/sync` | Sync auto-generated expiry, restock & LPG reminders |
| `PUT` / `DELETE` | `/api/reminders/:id` | Update/complete (advances recurring dates) / delete |
| `POST` / `DELETE` | `/api/reminders/lpg` (`/:id`) | Log new LPG refill cylinder / delete history record |
| `GET` / `PUT` | `/api/settings` | Read or update household preferences & currency |

---

## Setup & Installation

### Prerequisites
- **Node.js** v18+ (tested on Node v26)
- **MongoDB** (local MongoDB Community Server **or** free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- *(Optional)* **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone & install dependencies

```bash
git clone https://github.com/<your-username>/HomeSync.git
cd HomeSync
npm run install:all
```

> On Windows PowerShell where script execution policy restricts `npm.ps1`, use `npm.cmd` (for example: `npm.cmd --prefix backend install`).

### 2. Configure environment variables

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/homesync
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

*(Optional)* Copy `frontend/.env.example` to `frontend/.env` if your backend runs on a non-default URL (Vite automatically proxies `/api` to `http://localhost:5000` in development).

### 3. Seed realistic sample data

```bash
npm run seed
```

This seeds the demo account (**`demo@homesync.app`** / **`DemoUser123`**) along with the exact Gemini demo pantry (**Tomatoes 500 g expiring in 2 days**, **Potatoes 1 kg**, **Onions 500 g**, **Basmati Rice 2 kg**, dairy, spices, household supplies), 4 months of expense history, a monthly budget, sample shopping items, 3 LPG cylinders (2 completed + 1 active), and recurring reminders.

### 4. Run the application

Open two terminals from the repository root:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — React Frontend (http://localhost:5173)
npm run dev:frontend
```

### 5. Run tests & production build

```bash
# Backend unit + HTTP validation tests
npm test

# Frontend production build
npm run build:frontend
```

---

## Testing Summary & Bug Fixed

The automated test suite (`npm test` -> `node --test`) covers **14 test cases** across domain logic and API validation:
- `calculations.test.js`: expiry day math, consumption rate estimation, run-out prediction, inventory status classification, LPG lifespan forecasting, recurring reminder advancement, Gemini prompt construction, and local fallback recipe prioritization.
- `api.test.js`: health endpoint schema, 404 JSON error formatting, Zod validation failures, malformed MongoDB ObjectId rejection, invalid budget month format, non-positive expense rejection, and malformed JSON body handling.

**Notable bug caught by testing**:
- `daysUntil()` originally truncated dates using local timezone (`getFullYear()` / `getMonth()` / `getDate()`), causing UTC late-night timestamps (e.g., `2026-12-19T23:00:00Z`) to evaluate as `+1 day` in IST (`UTC+05:30`). Switched both backend `daysUntil()` and frontend `relativeDueLabel()` to UTC calendar-day math (`Date.UTC(...)`).

---

## Known Limitations

- **Single-user-per-household model**: Each registered account has its own private household data (`userId` isolation). Shared multi-member invites/roles (admin vs. family member) are not implemented yet.
- **Automated live-DB integration tests**: `api.test.js` validates HTTP routing, Zod schemas, and error handling without requiring a running MongoDB server; full CRUD persistence tests should be run against a live MongoDB / Atlas instance or `mongodb-memory-server`.
- **LPG estimate accuracy**: Lifespan prediction uses simple average duration across completed cylinders (with a 42-day domestic default before history exists) and does not account for seasonal heating/festival cooking spikes.
- **Expense currency conversion**: Changing currency in Settings updates display symbols (`₹`, `$`, `€`, `£`) without converting previously stored numeric amounts.
- **Gemini availability**: A valid `GEMINI_API_KEY` and supported `GEMINI_MODEL` are required for AI Recipe Studio; missing or failing API calls return clear error messages.

---

## Screenshots & Demo

> Add your captured screenshots or GIFs before submitting (recommended views: Overview Dashboard, Smart Inventory, Expenses & Budget Charts, Smart Shopping List, AI Recipe Studio, Reminders & LPG Tracker).

- `docs/screenshots/dashboard.png` — *(placeholder)*
- `docs/screenshots/inventory.png` — *(placeholder)*
- `docs/screenshots/expenses.png` — *(placeholder)*
- `docs/screenshots/recipes.png` — *(placeholder)*
- `docs/screenshots/reminders-lpg.png` — *(placeholder)*
- Live demo video / link: *(add link here if deployed)*

---

## AI Development Experience (Code0 VS Code Extension)

> **Action required before submission:** Install the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) (`frigga.code0`), run **3–5 genuine review/development tasks** inside VS Code on this repository, and replace the placeholders below with your actual experience, prompts, independent checks, and outcomes.

### Activity 1 — Backend Architecture & Zod Validation Review
- **Where used**: `backend/src/validators/schemas.js`, `backend/src/middleware/validate.js`
- **How Code0 helped**: *(Document the exact prompt you gave Code0 and what suggestions/edits it generated.)*
- **What I independently verified**: *(e.g., ran `npm test` and tested malformed payloads with Postman/curl.)*
- **Final outcome**: *(Summarize what changed or what you kept.)*

### Activity 2 — Google Gemini Prompt & JSON Schema Refinement
- **Where used**: `backend/src/services/geminiService.js`
- **How Code0 helped**: *(Document how Code0 helped review/refine `buildRecipePrompt` or `RECIPE_RESPONSE_SCHEMA`.)*
- **What I independently verified**: *(e.g., tested both live `GEMINI_API_KEY` mode and fallback mode with the Tomatoes/Potatoes/Onions/Rice scenario.)*
- **Final outcome**: *(Summarize the result.)*

### Activity 3 — Frontend Component & UX Polish
- **Where used**: `frontend/src/pages/InventoryPage.jsx` or `ExpensesPage.jsx`
- **How Code0 helped**: *(Document how Code0 assisted with component structure, loading/error states, or accessibility.)*
- **What I independently verified**: *(e.g., tested responsive layout, form errors, and ran `npm run build:frontend`.)*
- **Final outcome**: *(Summarize the result.)*

### Activity 4 — Debugging Timezone Calculation & Automated Tests
- **Where used**: `backend/src/utils/calculations.js`, `backend/tests/calculations.test.js`
- **How Code0 helped**: *(Document how Code0 helped inspect edge cases or expand unit tests.)*
- **What I independently verified**: *(e.g., re-ran `node --test` and checked IST/UTC boundary cases.)*
- **Final outcome**: *(Summarize the result.)*

### Activity 5 — *(Optional)* Refactoring / Additional Test Coverage
- **Where used**: *(file path)*
- **How Code0 helped**: *(details)*
- **What I independently verified**: *(details)*
- **Final outcome**: *(details)*

---

## License

MIT — Built as a MERN Full-Stack Technical Task.
