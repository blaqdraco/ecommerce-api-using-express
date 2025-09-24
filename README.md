# Express E-commerce API

A minimal, production-ready Express API for e-commerce with users, products, carts, and orders. Uses SQLite (better-sqlite3) for a quick local DB.

## Features
- User registration and login (JWT auth)
- Products CRUD (admin-only for create/update/delete)
- Cart management (add/update/remove items)
- Checkout to create orders and decrement stock
- Request validation with Joi
- Logging with morgan, CORS enabled

## Getting Started

1. Copy env and install deps

```powershell
Copy-Item .env.example .env
npm install
```

2. Start the server

```powershell
npm run dev
```

The API will be available at http://localhost:4000.

## Endpoints

- Auth
  - POST /api/auth/register { name, email, password }
  - POST /api/auth/login { email, password }

- Products
  - GET /api/products?q=term
  - GET /api/products/:id
  - POST /api/products (admin only)
  - PUT /api/products/:id (admin only)
  - DELETE /api/products/:id (admin only)

- Cart (requires Bearer token)
  - GET /api/cart
  - POST /api/cart/items { product_id, quantity }
  - PUT /api/cart/items/:id { quantity }
  - DELETE /api/cart/items/:id

- Orders (requires Bearer token)
  - POST /api/orders
  - GET /api/orders
  - GET /api/orders/:id

## Notes
- Make a user admin by updating the DB directly:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

- DB file lives at `./data/ecommerce.db` by default. Change with `DB_PATH`.
- This project is intentionally simple for learning and quick prototyping.

## Frontend (Next.js 14)

A simple Next.js app is included under `frontend/` to consume the API.

Run it locally:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

Notes:
- The frontend proxies `/api/*` to the backend at `http://localhost:4000/api/*` during development (config in `frontend/next.config.js`).
- Configure `API_BASE_URL` in `frontend/.env.local` if your backend runs on a different host/port.
