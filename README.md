# Productr 🛍️

A full-stack product management dashboard built for merchants — featuring OTP-based authentication, complete product CRUD operations, image uploads, and publish/unpublish workflows.

> **Assignment Submission** — Full Stack Developer | Orufy Technologies Pvt. Ltd.

---

---

## ✨ Features

- 🔐 **OTP Authentication** — Email/phone → 6-digit OTP → Session (no passwords)
- 📦 **Product Management** — Full CRUD: Add, Edit, Delete products
- 🌐 **Publish / Unpublish** — Toggle product visibility per item
- 🖼️ **Image Uploads** — Multi-image carousel per product (base64 stored)
- 📋 **Tabbed Dashboard** — Published / Unpublished product views
- 📱 **Responsive UI** — Works seamlessly on desktop and mobile

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React + Vite + Tailwind CSS + shadcn/ui |
| **Backend** | Node.js + Express 5 + express-session |
| **Database** | PostgreSQL + Drizzle ORM |
| **Validation** | Zod (zod/v4) + drizzle-zod |
| **API Contract** | OpenAPI spec + Orval codegen |
| **Build** | esbuild (CJS bundle) |
| **Package Manager** | pnpm workspaces |
| **Language** | TypeScript 5.9 |
| **Runtime** | Node.js 24 |

---

## 📁 Project Structure

```
├── lib/
│   ├── api-spec/
│   │   └── openapi.yaml          # API contract (source of truth)
│   ├── api-client-react/src/generated/   # Generated React Query hooks
│   ├── api-zod/src/generated/            # Generated Zod schemas
│   └── db/src/schema/
│       ├── users.ts              # Users table
│       ├── otps.ts               # OTP codes table
│       └── products.ts           # Products table
├── artifacts/
│   ├── api-server/src/routes/
│   │   ├── auth.ts               # send-otp, verify-otp, logout, me
│   │   └── products.ts           # Full CRUD + publish/unpublish
│   └── productr/src/
│       ├── pages/                # Login, Home (tabs), Products
│       ├── components/layout/    # AppLayout with sidebar
│       └── components/products/  # ProductCard, ProductDialog, DeleteProductDialog
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.json
```

---

## ⚙️ Setup & Installation

### Prerequisites

- Node.js 24+
- pnpm installed (`npm install -g pnpm`)
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/gintama1018/ASSIGNMENT-OF-JAVA-FULL-STACK.git
cd ASSIGNMENT-OF-JAVA-FULL-STACK
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/productr
SESSION_SECRET=your_secret_key_here
```

### 4. Push database schema

```bash
pnpm --filter @workspace/db run push
```

### 5. Run the application

**Start API server** (runs on port 8080, proxied at `/api`):
```bash
pnpm --filter @workspace/api-server run dev
```

**Start frontend** (runs on port 19705, proxied at `/`):
```bash
pnpm --filter @workspace/productr run dev
```

Open `http://localhost:19705` in your browser.

---

## 🔑 Authentication Flow

```
User enters email/phone
        ↓
System generates 6-digit OTP
        ↓
OTP logged to server console (dev mode)
        ↓
User enters OTP → Session created
        ↓
Authenticated dashboard access
```

> **Note (Dev Mode):** OTP is printed to server console — check terminal logs to retrieve it.

---

## 📦 Product Fields

| Field | Type | Notes |
|---|---|---|
| Name | String | Required |
| Type | Enum | Foods / Electronics / Clothes / Beauty Products / Others |
| Stock | Number | Inventory count |
| MRP | Number | Maximum Retail Price |
| Selling Price | Number | Actual selling price |
| Brand | String | Brand name |
| Images | Array | Multi-image support (base64) |
| Exchange Eligible | Boolean | Exchange offer flag |
| Status | Enum | Published / Unpublished (default: Unpublished) |

---

## 🛠️ Available Scripts

```bash
# Run API server (dev)
pnpm --filter @workspace/api-server run dev

# Run frontend (dev)
pnpm --filter @workspace/productr run dev

# Full typecheck across all packages
pnpm run typecheck

# Build all packages
pnpm run build

# Regenerate API hooks and Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes (dev only)
pnpm --filter @workspace/db run push
```

---

## 🏗️ Architecture Decisions

**OpenAPI-First Design**
All types, React Query hooks, and Zod validators are generated from `lib/api-spec/openapi.yaml` — single source of truth for the entire API contract.

**OTP Authentication**
Passwordless auth via OTP — secure, simple, and user-friendly. Sessions stored server-side via express-session with HttpOnly cookies.

**Image Storage**
Images stored as base64 strings in a PostgreSQL `text[]` column — optimized for prototype/demo scale without requiring external storage services.

**Products Unpublished by Default**
New products are created in unpublished state — merchants explicitly publish when ready, preventing accidental exposure.

---

## ⚠️ Known Gotchas

- In dev mode, OTP is **logged to server console** — not sent via email/SMS. Check terminal.
- After any OpenAPI spec change, run codegen before using updated types:
  ```bash
  pnpm --filter @workspace/api-spec run codegen
  ```
- Large image uploads will bloat the database — consider external storage (S3/Cloudinary) for production.

---

## 👨‍💻 Developer

**Ajay yadav**
BCA Third Year | University of Engineering & Management, Jaipur



---

## 📄 License

This project was built as an assignment submission for Orufy Technologies Pvt. Ltd.
