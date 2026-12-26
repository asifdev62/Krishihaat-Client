# KrishiHaat — Frontend Client

KrishiHaat is a farm-to-home harvest pre-order marketplace for Bangladesh. This repository contains the **Next.js client application** used by buyers, verified farm operators, and administrators.

- **Frontend repository:** [https://github.com/asifdev62/Krishihaat-Client](https://github.com/asifdev62/Krishihaat-Client)
- **Backend repository:** [https://github.com/asifdev62/Krishihaat-Server](https://github.com/asifdev62/Krishihaat-Server)
- **Live frontend URL:** `https://your-frontend-url.example` *(replace with your deployed frontend URL before submission — see [Production Deployment](#production-deployment))*

> **Documentation scope:** This README documents the client application only. Backend API routes, JWT verification, database models, and server-side payment/AI details are documented in the backend repository README.

---

## Table of Contents

1. [Overview](#overview)
2. [Live Application and Screenshots](#live-application-and-screenshots)
3. [Core Features](#core-features)
4. [Roles and Permissions](#roles-and-permissions)
5. [AI Harvest Assistant Usage](#ai-harvest-assistant-usage)
6. [Payment Flow (SSLCommerz Sandbox)](#payment-flow-sslcommerz-sandbox)
7. [Technology Stack](#technology-stack)
8. [Project Structure](#project-structure)
9. [Getting Started](#getting-started)
10. [Environment Variables](#environment-variables-frontend)
11. [Available Scripts](#available-scripts)
12. [Testing and Verification](#testing-and-verification)
13. [Production Deployment](#production-deployment)
14. [Current Limitations and Planned Improvements](#current-limitations-and-planned-improvements)

---

## Overview

KrishiHaat connects buyers directly with verified farm operators who publish harvest batches for pre-order. A batch represents a specific harvest offering: crop, farm, district, harvest date, total quantity, available quantity, price per kilogram, minimum order quantity, and delivery charge.

The frontend provides:

- A public marketplace with harvest batch browsing, search, filters, sorting, and pagination.
- A harvest detail page where signed-in buyers can place a pre-order and continue to the SSLCommerz payment gateway.
- Buyer and operator registration through Better Auth, with optional Google OAuth and role-specific onboarding fields.
- Role-protected dashboards for buyers, operators, and administrators.
- Admin verification of operator accounts before operators can publish or manage batches.
- Buyer order tracking and payment history.
- A Gemini-powered Harvest Assistant page for buyer accounts.
- Payment result pages for successful, failed, and cancelled gateway returns.

The application is built with the Next.js App Router, React, TypeScript, Tailwind CSS, Better Auth with a MongoDB adapter, and a custom component layer.

---

## Live Application and Screenshots

### Live URL

- **Frontend:** `https://your-frontend-url.example` *(replace with your deployed frontend URL after deployment)*
- **Backend API:** set through `NEXT_PUBLIC_API_URL` in the frontend environment (for local development: `http://localhost:5000`).

### Screenshot Placeholders

No screenshot files are currently committed. Add the final application screenshots under `docs/screenshots/` and replace the placeholder paths below before final submission.

| Screen | Placeholder path |
| --- | --- |
| Home page | `docs/screenshots/01-home.png` |
| Harvest batch listing and filters | `docs/screenshots/02-batches.png` |
| Harvest batch details and pre-order form | `docs/screenshots/03-batch-details.png` |
| AI Harvest Assistant | `docs/screenshots/04-ai-assistant.png` |
| Buyer dashboard and orders | `docs/screenshots/05-buyer-dashboard.png` |
| Operator dashboard and batch management | `docs/screenshots/06-operator-dashboard.png` |
| Admin dashboard, crops, and users | `docs/screenshots/07-admin-dashboard.png` |
| Payment result page | `docs/screenshots/08-payment-result.png` |

### Demo Credentials

The backend repository includes an idempotent seed script (`npm run seed` in `krishihaat-server`) that creates the demo accounts, crops, batches, orders, and payments in the shared MongoDB database. Run it once against the same `MONGODB_URL` used by both apps, then log in with these accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@krishihaat.com` | `Admin@1234` |
| Operator (verified) | `operator@krishihaat.com` | `Operator@1234` |
| Operator (verified) | `operator2@krishihaat.com` | `Operator@1234` |
| Operator (verified) | `operator3@krishihaat.com` | `Operator@1234` |
| Operator (verified) | `operator4@krishihaat.com` | `Operator@1234` |
| Operator (pending verification) | `operator5@krishihaat.com` | `Operator@1234` |
| Buyer | `buyer@krishihaat.com` | `Buyer@1234` |
| Buyer | `buyer2@krishihaat.com` | `Buyer@1234` |

The seed script creates **40 crops** (fruits, vegetables, fish, dairy, spices, and grains including Padma Hilsa, green chilli, brinjal, wheat, and corn/maize) and **47 demo batches** covering `open`, sold-out, `dispatched`, `delivered`, and `cancelled` states, plus paid orders and `VALID` payment records. All seeded passwords are stored as Better Auth-compatible scrypt hashes. You can override the seeded emails and passwords with the `SEED_*` variables documented in the backend README.

Public sign-up only supports buyer and operator accounts. An administrator account must be seeded or promoted directly in the shared MongoDB `user` collection by setting `role` to `"admin"`.

---

## Core Features

### Public Marketplace

- **Home page (`/`)**: hero section, latest open harvest batches, "How it works", "Why buy direct", and featured active crops.
- **About page (`/about`)**: information about the KrishiHaat farm-to-home model.
- **Harvest batch listing (`/batches`)**:
  - Server-backed listing of open harvest batches, including sold-out open batches with availability indicators.
  - Search by batch title or crop name.
  - Filters for crop category and district.
  - Sorting by newest first, price ascending, price descending, and soonest harvest date.
  - Pagination at 9 batches per page.
- **Harvest calendar (`/harvest-calendar`)**: month-by-month view of open harvests grouped by harvest date, with prev/next and month-picker navigation, district summaries, crop/quantity stats, and links to each batch.
- **Batch details (`/batches/[id]`)**:
  - Crop, farm/operator, district, harvest date, available quantity, price per kilogram, minimum order quantity, delivery charge, and batch status.
  - Average rating and buyer reviews for the batch, with a star-rating summary.
  - Responsive availability and sold-progress display.
  - Role-aware order area: guests are prompted to sign in, buyers can submit a pre-order, and non-buyer roles are directed away from ordering.

### Crop Browsing

- Public crop data is loaded from the backend crop API.
- Featured active crops are shown on the home page.
- The batch browser filter controls use the frontend crop category list and Bangladesh district data.
- Only administrators can create, edit, activate/deactivate, or delete crops, through the admin dashboard.

### Buyer Registration and Authentication

- Authentication is handled by **Better Auth** through the Next.js route handler at `/api/auth/[...all]`.
- Email and password registration and login are enabled. Passwords must be at least 6 characters and include both uppercase and lowercase letters; the registration form shows live requirement checks under the password field and displays validation errors inline.
- Buyers choose the **User (Buyer)** account type during email/password registration and provide a phone number and Bangladesh district (dropdown of all 64 districts), plus optional address information.
- An optional Google OAuth provider is enabled only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured. Google login/sign-up uses the default buyer role; operator onboarding uses the email/password registration form with the Operator account type and a required farm/group name.
- Login and registration support safe redirect handling so users can return to a protected page such as a batch detail page, and otherwise land on their role dashboard.
- Canonical authentication routes are `/login` and `/register`. The legacy `/sign-in` and `/sign-up` routes redirect to them while preserving the `redirect` query parameter.
- A shared profile page at `/dashboard/profile` allows signed-in users to update their name, photo, phone, district, address, and farm name. Email, role, and verification status are not editable from the profile form.
- Profile photos can be uploaded directly from the profile page: the **Upload photo** button sends the selected JPEG, PNG, or WebP file (up to 5 MB) to the authenticated `POST /api/profile/image` route, which stores it in Cloudinary, updates the Better Auth user record, and refreshes the navbar and dashboard top bar without logging out. A photo URL field remains available as an alternative.
- In-app order and payment notifications appear in the navbar/dashboard notification bell with unread counts, mark-read, and mark-all-read. Optional email delivery is handled by the backend when Resend is configured.
- Password reset and change-password screens are not currently implemented.

### Operator Registration and Admin Verification

- Operators choose the **Operator** account type during sign-up and provide a farm name along with their contact and district information.
- New operator accounts are created with `isVerified: false`.
- An unverified operator can access the operator dashboard shell and sees a verification-pending notice, but batch creation and batch management routes are blocked by the verified-operator guard.
- An administrator reviews operator accounts under **Admin → Users** and can verify or unverify an operator. The backend rejects attempts to verify non-operator accounts or an administrator's own account.
- Once verified, an operator can create and manage harvest batches.

### Operator Batch Management

Verified operators can access:

- **Operator overview (`/dashboard/operator`)**: total batches, open batches, total kilograms sold, and total revenue.
- **Add batch (`/dashboard/operator/add-batch`)**: creates a batch from an active crop, with title, description, image URL, district, harvest date, total kilograms, price per kilogram, minimum order kilograms, and delivery charge.
- **My batches (`/dashboard/operator/my-batches`)**: status-filtered list of the operator's own batches with edit, status-change, and delete actions where allowed.
- **Batch orders (`/dashboard/operator/my-batches/[id]`)**: order list and summary for an owned batch, including buyer delivery details, quantity, amount, payment status, and order status.

Business rules enforced by the backend and reflected in the UI:

- Only open batches can be edited; total quantity cannot be reduced below the quantity already sold.
- Allowed batch status transitions are `open → dispatched`, `open → cancelled`, and `dispatched → delivered`. Delivered and cancelled batches are terminal.
- Marking a batch as dispatched changes its confirmed orders to dispatched; marking it delivered changes dispatched orders to delivered.
- Cancelling a batch changes its confirmed orders to cancelled with `refund_pending` payment status. Automatic refund execution is **not** implemented.
- Only open batches with no confirmed orders can be deleted.

### Buyer Orders and Payment History

- **Buyer overview (`/dashboard/user`)**: total orders, active orders (`confirmed` or `dispatched`), total kilograms purchased across paid orders, and total amount spent across paid orders.
- **My orders (`/dashboard/user/orders`)**: order list with client-side status filters for all, pending, confirmed, dispatched, delivered, cancelled, and failed orders.
  - Expandable **Track Order** timeline showing each status change and timestamp.
  - Unpaid pending/failed orders can reopen SSLCommerz checkout with **Pay Now**; unpaid pending orders can be cancelled after confirmation.
  - Delivered paid orders can be reviewed with a 1–5 star rating and comment.
- **Payment history (`/dashboard/user/payments`)**: payment records showing crop/batch, amount, transaction ID, payment method when supplied by the gateway, status (`VALID`, `FAILED`, `CANCELLED`), and date.
- **Order creation**: the buyer selects a quantity on a batch detail page and provides phone, delivery district, and delivery address. The backend calculates the subtotal, delivery charge, total, transaction ID, and payment initialization; the browser only redirects to the returned gateway URL.
- **Payment result pages**:
  - `/payment/success`
  - `/payment/fail`
  - `/payment/cancel`

  Each result page reads the `orderId` query parameter, fetches the authenticated buyer's order from the backend, and displays the resulting order and payment state.

### Administrator Dashboard

The admin area is available at `/dashboard/admin` and requires the `admin` role:

- **Overview**: total users, total operators, pending operator verifications, total batches, total valid revenue in BDT, and a revenue-by-crop-category bar chart built with custom UI components.
- **Manage Crops**: create, edit, delete, activate, and deactivate crops. Crops referenced by existing batches cannot be deleted.
- **Manage Users**: user list with role filter and an action to verify or unverify operator accounts.
- **All Batches**: read-only view of every batch with status filtering.
- **Transactions**: payment listing with status filtering (`all`, `VALID`, `FAILED`, `CANCELLED`), plus total revenue from all valid payments. The displayed valid revenue is independent of the selected status filter.

### Gemini AI Harvest Assistant

- Public page at `/ai-assistant`, integrated into the site navigation.
- Guests see a sign-in prompt; signed-in non-buyer roles see a buyer-only notice; signed-in buyers get the chat interface.
- Suggested prompts, message history in client state, retry handling, loading/typing state, and user-friendly error messages are implemented.
- The assistant only answers within the KrishiHaat harvest and farm-produce context. It refuses unrelated topics and does not place orders or process payments.

See [AI Harvest Assistant Usage](#ai-harvest-assistant-usage) for details about data flow and limits.

---

## Roles and Permissions

| Role | Public pages | Dashboard access | Key permissions | Restrictions |
| --- | --- | --- | --- | --- |
| **Guest** | Home, About, Batches, Batch details, AI Assistant page | None | Browse marketplace and login/register | Cannot order, use the AI chat, or open dashboards |
| **Buyer** (`user`) | All public pages | `/dashboard/user`, `/dashboard/profile` | Place pre-orders, view own orders and payment history, use AI Harvest Assistant, edit profile | Cannot manage crops/batches or access operator/admin areas |
| **Operator** (`operator`, unverified) | All public pages | `/dashboard/operator` shell, `/dashboard/profile` | View verification notice and edit profile | Batch creation/management and operator stats APIs are blocked until verification |
| **Verified operator** (`operator`, `isVerified: true`) | All public pages | Operator dashboard and batch pages | Create/edit/delete eligible batches, change batch status, view own batch orders and stats, edit profile | Cannot order, use buyer AI, manage crops, or access admin areas |
| **Admin** (`admin`) | All public pages | `/dashboard/admin`, `/dashboard/profile` | Manage crops, verify/unverify operators, view all batches, transactions, and platform stats, edit profile | Public sign-up cannot create admins; admin role must be assigned in MongoDB |

Frontend route guards (`AuthGuard`, `RoleGuard`, `VerifiedOperatorGuard`) provide navigation-level protection and redirects. **Authorization is ultimately enforced by the backend API**, which re-verifies the JWT and reads the current user role and verification state from MongoDB on each protected request through the `verifyToken`, `verifyUser`, `verifyOperator`, and `verifyAdmin` middleware chain.

---

## AI Harvest Assistant Usage

### User Flow

1. A signed-in buyer visits `/ai-assistant`.
2. The page sends the buyer's message and recent chat history to `POST /api/ai/assistant` on the backend, authenticated with the buyer's Better Auth JWT access token.
3. The backend loads live batch context and calls Gemini server-side, then returns `{ reply, batchCount }`.
4. The chat UI renders the reply and keeps the conversation in browser memory only.

### Data Sent to the Backend

- The current user message, trimmed and limited to **1,000 characters**.
- Conversation history supplied by the client: up to **10 messages**, each up to **2,000 characters**, with a total history limit of **6,000 characters**.
- The backend additionally selects up to **30 open, in-stock, future-harvest batches** and injects compact batch facts (title, crop, category, district, farm name, price, available quantity, minimum order, delivery charge, and harvest date) into the Gemini system instruction.

The buyer's JWT is used only to authenticate the API request. It is not included in the Gemini prompt. Gemini credentials and model settings exist only on the backend; this frontend never receives or stores `GEMINI_API_KEY`.

### Guardrails and Failure Handling

- The assistant is restricted to buyer accounts by the backend.
- Requests are rate-limited server-side to **10 requests per minute per buyer** using an in-memory store per backend process.
- Gemini content generation uses a server-side timeout and a low temperature, and the system prompt instructs the model to use only the supplied live batch data and to refuse unrelated topics.
- Missing or invalid Gemini configuration returns a safe service-unavailable response, which the UI displays as a friendly message.
- No conversation data is persisted in MongoDB, and there is no AI chat model or collection.

> **Verification note:** Automated tests mock the Gemini provider and do not make live Gemini API calls. A live Gemini request requires a valid `GEMINI_API_KEY` configured on the backend and was not part of the automated verification.

---

## Payment Flow (SSLCommerz Sandbox)

KrishiHaat uses an SSLCommerz checkout flow configured through the backend. The frontend never handles SSLCommerz store credentials and does not calculate the trusted order total.

1. **Buyer submits a pre-order** on `/batches/[id]`:
   - Request: `POST /api/orders` with `batchId`, `quantityKg`, `buyerPhone`, `deliveryDistrict`, and `deliveryAddress`.
   - The buyer's identity and email come from the authenticated user record on the backend.
   - The backend validates the batch status (must be open), harvest date (must not have passed), minimum order quantity, and available stock, then computes `total = pricePerKg × quantityKg + deliveryCharge`.
2. **Pending order creation**: the backend creates a `pending` / `unpaid` order with a generated `KH-...` transaction ID and initializes an SSLCommerz session. Pending orders do not reserve stock.
3. **Gateway redirect**: the API returns the SSLCommerz `GatewayPageURL`, and the browser navigates to it.
4. **Gateway callback**: SSLCommerz posts to the backend callback endpoints:
   - `/api/payments/success`
   - `/api/payments/fail`
   - `/api/payments/cancel`

   These endpoints are intentionally public because the gateway is the caller. The backend validates success callbacks with the SSLCommerz validation API and validates fail/cancel callbacks through the SSLCommerz transaction query API before changing any data.
5. **Server-side state update**: the backend processes the callback inside a MongoDB transaction:
   - Successful payment with enough stock: deducts stock atomically, marks the order `confirmed` / `paid`, and stores a `VALID` payment record.
   - Successful payment after stock has become unavailable: marks the order `cancelled` / `refund_pending` and records the valid payment. This requires manual refund follow-up; automated refunds are not implemented.
   - Failed or cancelled payment: marks the order `failed` / `unpaid` and stores a `FAILED` or `CANCELLED` payment record without deducting stock.
   - Duplicate callbacks are handled idempotently and cannot double-deduct stock or downgrade a paid order.
6. **Frontend redirect**: the backend redirects the browser to the corresponding frontend result page with an `orderId` query parameter. The result page fetches the buyer's order and shows the final state.

### Sandbox Configuration Notes

- Backend `SSLCOMMERZ_IS_SANDBOX` defaults to sandbox mode (`true`) when unset. Keep it set to `true` for this project; do not switch SSLCommerz to Live mode. In production, configure the three callback URLs as public HTTPS URLs on the deployed backend origin: `/api/payments/success`, `/api/payments/fail`, and `/api/payments/cancel`.
- Required backend credentials and callback URLs are documented in the backend repository README. Never place SSLCommerz credentials in this frontend or in `NEXT_PUBLIC_*` variables.
- An end-to-end sandbox checkout requires valid sandbox store credentials, a backend reachable at the configured callback URLs, and a frontend origin allowed by backend CORS (`CLIENT_URL`).
- Automated payment tests in the repositories mock SSLCommerz. A live sandbox checkout is not performed or asserted by the automated test suite.

---

## Technology Stack

Versions below reflect `package.json` in this repository.

| Technology | Version | Purpose |
| --- | --- | --- |
| Next.js | `16.5.3` | App Router framework, server/client components, route handlers, metadata |
| React / React DOM | `19.3.1` | UI rendering |
| TypeScript | `^5` | Type checking and typed application code |
| Tailwind CSS | `4.3.5` | Utility-first styling |
| `@tailwindcss/postcss` / PostCSS | `4.3.5` / `8.5.35` | Tailwind processing pipeline |
| Better Auth | `^1.7.31` | Authentication, JWT issuance, email/password and optional Google OAuth |
| `@better-auth/mongo-adapter` | `^1.7.31` | Better Auth MongoDB persistence |
| MongoDB Node driver | `^7.10.1` | MongoDB client used by Better Auth |
| Cloudinary SDK | `^2.12.0` | Server-side profile image uploads for `/api/profile/image` |
| `@base-ui/react` | `1.9.0` | Accessible UI primitives |
| `class-variance-authority` / `cn` | `0.7.1` / `0.5.2` | Component variant and class utilities |
| Motion | `^15.0.3` | Animation library included in the client dependencies |
| Sonner | `^2.0.8` | Toast notifications |
| ESLint / `eslint-config-next` | `^10` / `16.5.3` | Linting |
| Node.js built-in test runner | — | Unit/helper tests with a custom module loader hook in `tests/register.mjs` |

Fonts: `Fraunces` and `Manrope` are loaded through `next/font/google`.

---

## Project Structure

```text
krishihaat/
├── public/
│   └── images/                     # Static marketplace and marketing images
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx            # Home page
│   │   │   ├── about/
│   │   │   ├── batches/
│   │   │   │   ├── page.tsx        # Batch browser
│   │   │   │   └── [id]/page.tsx   # Batch details and pre-order area
│   │   │   ├── ai-assistant/       # Harvest Assistant page
│   │   │   ├── login/              # Canonical login page
│   │   │   ├── register/           # Canonical registration page
│   │   │   ├── sign-in/            # Redirect alias to /login
│   │   │   ├── sign-up/            # Redirect alias to /register
│   │   │   ├── profile/            # Redirect to /dashboard/profile
│   │   │   └── payment/
│   │   │       ├── success/
│   │   │       ├── fail/
│   │   │       └── cancel/
│   │   ├── (dashboard)/
│   │   │   └── dashboard/
│   │   │       ├── layout.tsx      # Authentication guard and dashboard shell
│   │   │       ├── page.tsx        # Role-based dashboard redirect
│   │   │       ├── profile/        # Shared profile page
│   │   │       ├── user/           # Buyer overview, orders, payments
│   │   │       ├── operator/       # Operator overview, add-batch, my-batches
│   │   │       └── admin/          # Admin overview, crops, users, batches, transactions
│   │   ├── api/
│   │   │   ├── auth/[...all]/route.ts
│   │   │   └── profile/image/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── admin/                  # Admin-specific UI components
│   │   ├── ai/                     # AI Harvest Assistant chat UI
│   │   ├── auth/                   # Auth guards, role guards, verification guards
│   │   ├── batches/                # Batch browser, filters, order form/action
│   │   ├── dashboard/              # Shared dashboard cards, states, hooks
│   │   ├── home/                   # Home page sections
│   │   ├── layout/                 # Navbar, footer, dashboard shell
│   │   ├── operator/               # Operator batch actions and badges
│   │   ├── payment/                # Payment result UI
│   │   ├── providers/              # Auth and toast providers
│   │   └── ui/                     # Reusable UI primitives
│   └── lib/
│       ├── api-client.ts           # Fetch wrapper and API error handling
│       ├── auth.ts                 # Better Auth server configuration
│       ├── auth-client.ts          # Better Auth browser client
│       ├── auth-roles.ts           # Role helpers and redirect paths
│       ├── env.ts                  # Public environment validation
│       ├── batches*.ts             # Batch API, types, filters, formatting
│       ├── orders*.ts              # Order API, types, normalization
│       ├── payments*.ts            # Payment history API and helpers
│       ├── admin*.ts               # Admin API and dashboard helpers
│       ├── operator*.ts            # Operator API and dashboard helpers
│       ├── ai-assistant*.ts        # AI API client, reducer, validation
│       ├── cloudinary.ts           # Cloudinary server configuration
│       ├── districts.ts            # Bangladesh district data/helpers
│       ├── order-form.ts           # Order form validation helpers
│       └── profile.ts              # Profile validation/formatting helpers
├── tests/                          # Node test runner tests and register.mjs
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** `20.9.0` or newer (declared by Next.js `16.5.3`). A recent Node.js release such as Node 24 is recommended because the test command uses `module.registerHooks`.
- **npm** (this repository includes `package-lock.json`).
- **MongoDB** connection string with access to the shared KrishiHaat database. The backend uses MongoDB transactions, so a replica set or MongoDB Atlas cluster is recommended for full payment and batch lifecycle flows.
- The **backend API** running from [Krishihaat-Server](https://github.com/asifdev62/Krishihaat-Server) with its own `.env` configured.
- For payments: SSLCommerz sandbox/store configuration on the backend and callback URLs reachable from the checkout flow.
- For Google sign-in (optional): Google OAuth client credentials registered for your site origin.

### Installation

```bash
git clone https://github.com/asifdev62/Krishihaat-Client.git
cd Krishihaat-Client
npm install
```

### Configure Environment Variables

Create the local environment file from the template:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local
```

Fill in the values as described in [Environment Variables](#environment-variables-frontend). Do not commit `.env.local` or real credentials.

### Connect the Backend

1. Start the backend repository and confirm `GET http://localhost:5000/api/health` responds.
2. Set `NEXT_PUBLIC_API_URL` to the backend origin (for example, `http://localhost:5000`).
3. Ensure the backend's `CLIENT_URL` includes this frontend origin (for example, `http://localhost:3000`) so CORS and payment redirects work.
4. Ensure `BETTER_AUTH_URL` is the **frontend** origin in both repositories. The backend fetches Better Auth JWTs' JWKS from `${BETTER_AUTH_URL}/api/auth/jwks`.
5. Use the same MongoDB database in the frontend and backend `MONGODB_URL` values so Better Auth users and backend records refer to the same `user` collection.

### Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Initial Data and Admin Access

The backend repository contains the seed script for demo data. After configuring the shared `MONGODB_URL` in both apps:

1. Run `npm run seed` in the backend repository (`krishihaat-server`). It is idempotent and creates the demo admin, verified and pending operators, buyers, 40 crops, 47 demo batches across all lifecycle states, paid orders, and `VALID` payments. See [Demo Credentials](#demo-credentials).
2. Start both applications and log in at `/login` with the seeded admin account (`admin@krishihaat.com` / `Admin@1234`).
3. Manage crops under **Admin → Crops**, verify/unverify operators under **Admin → Users**, and review batches and transactions from the admin dashboard.
4. Verified operators can create and manage harvest batches; buyers can pre-order and test the SSLCommerz sandbox checkout after configuring the backend payment variables.

To start from an empty database instead, register through `/register` as a buyer or operator, then promote an administrator by setting `role: "admin"` in the shared MongoDB `user` collection. Do not add admin creation to public sign-up.

---

## Environment Variables (Frontend)

Frontend variables belong in `.env.local` (or the equivalent environment configuration for your deployment). Never expose server secrets through `NEXT_PUBLIC_*` variables.

| Variable | Required | Scope | Used by | Purpose and notes |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Browser + server | `src/lib/env.ts` | Base URL of the KrishiHaat backend API. Must be an `http` or `https` URL; trailing slashes are normalized. Local example: `http://localhost:5000`. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Browser + server | `src/lib/env.ts`, `src/lib/auth.ts` | Public origin of this frontend application. Used for metadata, Better Auth trusted origins, and client auth base URL. Local example: `http://localhost:3000`. |
| `MONGODB_URL` | Yes | Server only | `src/lib/auth.ts` | MongoDB connection string for Better Auth and shared user records. Use the same database as the backend. Never expose to the browser. |
| `BETTER_AUTH_SECRET` | Yes | Server only | `src/lib/auth.ts` | Strong random secret used by Better Auth to sign and encrypt auth data. Never use `NEXT_PUBLIC_` prefix. |
| `BETTER_AUTH_URL` | Yes | Server only | `src/lib/auth.ts` | Public origin of this frontend Better Auth service. Must match the backend's `BETTER_AUTH_URL` so JWT issuer/audience and JWKS lookup work. Local example: `http://localhost:3000`. |
| `GOOGLE_CLIENT_ID` | Optional | Server only | `src/lib/auth.ts` | Google OAuth client ID. Google sign-in is enabled only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. |
| `GOOGLE_CLIENT_SECRET` | Optional | Server only | `src/lib/auth.ts` | Google OAuth client secret; must be set together with `GOOGLE_CLIENT_ID`. |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Optional | Server only | `src/lib/auth.ts` | Comma-separated additional trusted origins beyond `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL`. |
| `CLOUDINARY_CLOUD_NAME` | Conditional | Server only | `src/lib/cloudinary.ts` | Required for the **Upload photo** button on `/dashboard/profile` (`POST /api/profile/image`). |
| `CLOUDINARY_API_KEY` | Conditional | Server only | `src/lib/cloudinary.ts` | Required with the other Cloudinary variables for profile photo uploads. |
| `CLOUDINARY_API_SECRET` | Conditional | Server only | `src/lib/cloudinary.ts` | Required with the other Cloudinary variables for profile photo uploads. Never expose to the browser. |

Example placeholder configuration (`.env.example` contains empty placeholders for all secret values):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000

MONGODB_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
BETTER_AUTH_TRUSTED_ORIGINS=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### Backend Environment Variables (Separate Repository)

The backend uses a separate `.env` and must not be configured with frontend variables. In particular, keep `GEMINI_API_KEY`, `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, and `MONGODB_URL` server-side. The complete backend variable list (`NODE_ENV`, `PORT`, `CLIENT_URL`, `MONGODB_URL`, `BETTER_AUTH_URL`, `SSLCOMMERZ_*`, `GEMINI_*`) is documented in the backend README.

---

## Available Scripts

From `package.json`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Start the production server after a build. |
| `npm run lint` | Run ESLint across the project. |
| `npm run typecheck` | Run `tsc --noEmit` for TypeScript type checking. |
| `npm test` | Run the Node test runner for the frontend test files using `tests/register.mjs`. |

### Test Coverage

The frontend tests cover helper and state logic for:

- Operator dashboard and operator API helpers
- Admin dashboard and admin API helpers
- Buyer dashboard statistics
- Profile helper validation/formatting
- AI assistant state, validation, and error handling

There are no browser-based end-to-end or visual tests in this repository.

---

## Testing and Verification

```bash
npm run lint
npm run typecheck
npm test
```

Run `npm run build` as a production build check. Dedicated integration testing of the full buyer/operator/admin journey requires a running backend, MongoDB database, and configured environment variables.

---

## Production Deployment

Deploy the frontend to a Next.js-compatible Node host or run the production server with `npm start`. The repository does not include a provider-specific hosting configuration file; configure production environment variables in the hosting dashboard.

1. Set all required frontend environment variables in the hosting platform **before building**:
   - `NEXT_PUBLIC_API_URL`: deployed backend HTTPS origin.
   - `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL`: deployed frontend HTTPS origin. Use the same public origin for both; `BETTER_AUTH_URL` must match the backend repository's value.
   - `MONGODB_URL`: the same shared MongoDB database used by the backend.
   - `BETTER_AUTH_SECRET`: a strong production secret. Never expose it through `NEXT_PUBLIC_*`.
   - `BETTER_AUTH_TRUSTED_ORIGINS` (optional): comma-separated additional production frontend origins, such as a `www` or custom domain. The primary `BETTER_AUTH_URL`/`NEXT_PUBLIC_SITE_URL` origin is trusted automatically.
   - Optional Google OAuth and Cloudinary variables only when those features are configured.
2. Build and start the production server:
   ```bash
   npm ci
   npm run build
   npm start
   ```
   `NEXT_PUBLIC_*` values are inlined during `npm run build`; changing them later requires a rebuild. Do not deploy local `.next` output built with `.env.local` development values.
3. Verify the deployment wiring:
   - The backend's `CLIENT_URL` includes the deployed frontend origin and the backend's `BETTER_AUTH_URL` matches this frontend origin so JWKS retrieval from `${BETTER_AUTH_URL}/api/auth/jwks` succeeds.
   - The backend's `SSLCOMMERZ_SUCCESS_URL`, `SSLCOMMERZ_FAIL_URL`, and `SSLCOMMERZ_CANCEL_URL` point to the deployed backend HTTPS origin (not localhost). Keep backend `SSLCOMMERZ_IS_SANDBOX=true` for Sandbox mode.
   - Reloading a protected route such as `/dashboard/user/orders` while signed in stays on the route: `AuthGuard` waits for BetterAuth's pending session check before redirecting. Signed-out reloads redirect to `/login`.
4. Before final submission, replace the placeholder live URL and screenshot paths in [Live Application and Screenshots](#live-application-and-screenshots) with the real deployed values. The demo accounts are created by the backend seed script; if you override them with `SEED_*` variables, update the credentials table accordingly. Do not commit real credentials or secrets.

---

## Current Limitations and Planned Improvements

The following items are not implemented or are intentionally limited in the current codebase and are candidates for future work:

- **Seed data lives in the backend repository**: run `npm run seed` in `krishihaat-server` against the shared database; this frontend repository does not contain the seed script itself.
- **No automatic refunds**: payment/stock race conditions and cancelled batches mark affected confirmed orders as `refund_pending`; an automatic SSLCommerz refund workflow is not implemented.
- **No browser/E2E test suite**: existing tests are Node-based unit/helper tests with mocked external services.
- **No password reset/change-password flow or email notifications**.
- **No logistics tracking**: batch-level status transitions update order status, but there is no per-order courier tracking, delivery confirmation, or notification system.
- **Profile photo uploads require Cloudinary**: the upload button on `/dashboard/profile` calls `POST /api/profile/image`, which needs `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`; the photo URL field works without Cloudinary.
- **AI assistant limitations**: buyer-only, no streaming responses, no conversation persistence, and rate limiting is in-memory per backend process (not shared across multiple instances).
- **Single-image URLs for crops and batches**: admin and operator forms accept image URLs rather than direct file uploads.
- **Live payment and AI verification**: automated tests mock SSLCommerz and Gemini; complete sandbox checkout and live Gemini responses require external credentials and deployment configuration.
- **Screenshot and live URL placeholders**: replace the placeholder live URL and screenshot paths in this README with the final deployment values before submission.
