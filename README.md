# Affordable Brands

**Real brands. Fair prices.** A mobile-first online store with a customer storefront, an admin panel and a backend API.

| App | Stack | Port |
| --- | --- | --- |
| `backend/` | Express, TypeORM, PostgreSQL, Redis, Goose + Atlas migrations | 4000 |
| `storefront/` | Nuxt 3 (SSR), Tailwind v4 | 3000 |
| `admin/` | Nuxt 3 (SPA), Tailwind v4 | 3001 |

## Requirements

- Node **20.19 or newer**. Nuxt 3.21 doesn't start on 20.18. Both frontends include an `.nvmrc`, so run `nvm use` there.
- PostgreSQL 14+, Redis 6+
- `goose`, `atlas` and `jq` for migrations (the same flow as the Makefile)

## Getting started

```bash
# 1. Databases (the second one is Atlas's scratch DB)
createdb affordable_brands && createdb affordable_brands_tmp

# 2. Backend
cd backend
cp .env.example .env              # set DB_USERNAME, JWT_SECRET, CUSTOMER_JWT_SECRET, bank details
cp database/migration/connection.json.example database/migration/connection.json
yarn
make up                           # goose migrations
yarn seed                         # admin + catalog + coupons
yarn seed:demo                    # optional: demo customers and 30 days of orders
yarn dev                          # http://localhost:4000

# 3. Storefront
cd ../storefront && nvm use && yarn && yarn dev   # http://localhost:3000

# 4. Admin
cd ../admin && nvm use && yarn && yarn dev        # http://localhost:3001
```

Admin login: `admin` / `admin123`. Change it via `SEED_ADMIN_PASSWORD` before seeding, or in **Staff** afterwards.
Demo customer (after `seed:demo`): `sokha@example.com` / `password`. Demo coupons: `WELCOME10` (10% off over $20, max $15) and `SAVE5` ($5 off over $40).

Reset everything: `cd backend && make reset && make up && yarn seed:demo`

## Schema changes

`database/migration/schema.hcl` is the source of truth.

1. Edit `schema.hcl`.
2. Run `make diff` to print the SQL against your local DB.
3. Run `make create name=<change>` and paste the SQL into the new Goose file.
4. Run `make up`, then `make diff` again to confirm "Schemas are synced".

## How it works

- **Checkout** (`POST /public/orders`): locks the variant rows (`pessimistic_write`, ordered by id), re-prices every item from the database, applies a locked coupon, then decrements stock in a single transaction. Shipping is free at $50 and over after discount, otherwise $2.50. These values live in `common/constant` and are served to the storefront via `/public/config`.
- **Order status flow:** pending → confirmed → shipped → delivered, and any step before delivered can go to cancelled. Cancelling restocks items, gives back coupon usage and marks paid orders as refunded. Delivered COD orders are marked paid automatically.
- **Guest orders** are tracked by order code plus phone number. Customers with accounts also see their full order history.
- **Images:** the admin uploads to `POST /admin/uploads/image`. Images are resized to 1600px WebP with sharp and served from `/uploads`. Product images can also be absolute URLs.
- **Redis:** caches the storefront home, category and brand lists (cleared on every catalog write) and rate-limits login, register, checkout, coupon and tracking requests.
- **API responses** are `{ code, message, data }`. Validation errors return 400 with `data: { field: [message] }`, translated from `locales/en-US.json`.

## Demo catalog

The seeded brands (Basic Theory, Northline, Stride Lab and others) are fictional, and the product photos are hotlinked from Unsplash. Replace both with your real catalog before launch. You can do this from the admin, or edit `database/seed/002.catalog.seed.ts` and skip `seed:demo`.
