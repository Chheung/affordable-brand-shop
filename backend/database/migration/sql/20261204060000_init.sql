-- +goose Up
-- +goose StatementBegin
-- Create "admins" table
CREATE TABLE "public"."admins" (
  "id" serial NOT NULL,
  "username" character varying(100) NOT NULL,
  "password" character varying(255) NOT NULL,
  "name" character varying(255) NULL,
  "is_super" boolean NOT NULL DEFAULT false,
  "is_active" boolean NOT NULL DEFAULT true,
  "last_login_at" timestamptz NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
-- Create index "uq_idx_admins_username" to table: "admins"
CREATE UNIQUE INDEX "uq_idx_admins_username" ON "public"."admins" ("username");
-- Create "coupons" table
CREATE TABLE "public"."coupons" (
  "id" serial NOT NULL,
  "code" character varying(50) NOT NULL,
  "type" character varying(20) NOT NULL,
  "value" numeric(12,2) NOT NULL,
  "min_subtotal" numeric(12,2) NOT NULL DEFAULT 0,
  "max_discount" numeric(12,2) NULL,
  "usage_limit" integer NULL,
  "used_count" integer NOT NULL DEFAULT 0,
  "starts_at" timestamptz NULL,
  "ends_at" timestamptz NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id"),
  CONSTRAINT "chk_coupons_type" CHECK ((type)::text = ANY (ARRAY[('percent'::character varying)::text, ('fixed'::character varying)::text]))
);
-- Create index "uq_idx_coupons_code" to table: "coupons"
CREATE UNIQUE INDEX "uq_idx_coupons_code" ON "public"."coupons" ("code");
-- Create "seeds" table
CREATE TABLE "public"."seeds" (
  "id" serial NOT NULL,
  "name" character varying(255) NOT NULL,
  PRIMARY KEY ("id")
);
-- Create "customers" table
CREATE TABLE "public"."customers" (
  "id" serial NOT NULL,
  "name" character varying(255) NOT NULL,
  "email" character varying(255) NOT NULL,
  "phone" character varying(50) NULL,
  "password" character varying(255) NOT NULL,
  "address" text NULL,
  "city" character varying(100) NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
-- Create index "uq_idx_customers_email" to table: "customers"
CREATE UNIQUE INDEX "uq_idx_customers_email" ON "public"."customers" ("email");
-- Create "orders" table
CREATE TABLE "public"."orders" (
  "id" serial NOT NULL,
  "code" character varying(20) NOT NULL,
  "customer_id" integer NULL,
  "customer_name" character varying(255) NOT NULL,
  "phone" character varying(50) NOT NULL,
  "email" character varying(255) NULL,
  "address" text NOT NULL,
  "city" character varying(100) NOT NULL,
  "note" text NULL,
  "subtotal" numeric(12,2) NOT NULL,
  "discount" numeric(12,2) NOT NULL DEFAULT 0,
  "shipping_fee" numeric(12,2) NOT NULL DEFAULT 0,
  "total" numeric(12,2) NOT NULL,
  "coupon_id" integer NULL,
  "coupon_code" character varying(50) NULL,
  "status" character varying(20) NOT NULL DEFAULT 'pending',
  "payment_method" character varying(20) NOT NULL,
  "payment_status" character varying(20) NOT NULL DEFAULT 'unpaid',
  "status_history" jsonb NOT NULL DEFAULT '[]',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_orders_coupon" FOREIGN KEY ("coupon_id") REFERENCES "public"."coupons" ("id") ON UPDATE NO ACTION ON DELETE SET NULL,
  CONSTRAINT "fk_orders_customer" FOREIGN KEY ("customer_id") REFERENCES "public"."customers" ("id") ON UPDATE NO ACTION ON DELETE SET NULL,
  CONSTRAINT "chk_orders_payment_method" CHECK ((payment_method)::text = ANY (ARRAY[('cod'::character varying)::text, ('bank_transfer'::character varying)::text])),
  CONSTRAINT "chk_orders_payment_status" CHECK ((payment_status)::text = ANY (ARRAY[('unpaid'::character varying)::text, ('paid'::character varying)::text, ('refunded'::character varying)::text])),
  CONSTRAINT "chk_orders_status" CHECK ((status)::text = ANY (ARRAY[('pending'::character varying)::text, ('confirmed'::character varying)::text, ('shipped'::character varying)::text, ('delivered'::character varying)::text, ('cancelled'::character varying)::text]))
);
-- Create index "idx_orders_created_at" to table: "orders"
CREATE INDEX "idx_orders_created_at" ON "public"."orders" ("created_at");
-- Create index "idx_orders_customer_id" to table: "orders"
CREATE INDEX "idx_orders_customer_id" ON "public"."orders" ("customer_id");
-- Create index "idx_orders_phone" to table: "orders"
CREATE INDEX "idx_orders_phone" ON "public"."orders" ("phone");
-- Create index "idx_orders_status" to table: "orders"
CREATE INDEX "idx_orders_status" ON "public"."orders" ("status");
-- Create index "uq_idx_orders_code" to table: "orders"
CREATE UNIQUE INDEX "uq_idx_orders_code" ON "public"."orders" ("code");
-- Create "brands" table
CREATE TABLE "public"."brands" (
  "id" serial NOT NULL,
  "name" character varying(100) NOT NULL,
  "slug" character varying(120) NOT NULL,
  "description" text NULL,
  "logo_url" character varying(500) NULL,
  "sort_order" integer NOT NULL DEFAULT 0,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
-- Create index "uq_idx_brands_slug" to table: "brands"
CREATE UNIQUE INDEX "uq_idx_brands_slug" ON "public"."brands" ("slug");
-- Create "categories" table
CREATE TABLE "public"."categories" (
  "id" serial NOT NULL,
  "name" character varying(100) NOT NULL,
  "slug" character varying(120) NOT NULL,
  "description" text NULL,
  "image_url" character varying(500) NULL,
  "sort_order" integer NOT NULL DEFAULT 0,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
-- Create index "uq_idx_categories_slug" to table: "categories"
CREATE UNIQUE INDEX "uq_idx_categories_slug" ON "public"."categories" ("slug");
-- Create "products" table
CREATE TABLE "public"."products" (
  "id" serial NOT NULL,
  "name" character varying(255) NOT NULL,
  "slug" character varying(280) NOT NULL,
  "description" text NULL,
  "brand_id" integer NULL,
  "category_id" integer NULL,
  "price" numeric(12,2) NOT NULL,
  "compare_at_price" numeric(12,2) NULL,
  "images" jsonb NOT NULL DEFAULT '[]',
  "is_active" boolean NOT NULL DEFAULT true,
  "is_featured" boolean NOT NULL DEFAULT false,
  "sold_count" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "deleted_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_products_brand" FOREIGN KEY ("brand_id") REFERENCES "public"."brands" ("id") ON UPDATE NO ACTION ON DELETE SET NULL,
  CONSTRAINT "fk_products_category" FOREIGN KEY ("category_id") REFERENCES "public"."categories" ("id") ON UPDATE NO ACTION ON DELETE SET NULL,
  CONSTRAINT "chk_products_price" CHECK (price >= (0)::numeric)
);
-- Create index "idx_products_brand_id" to table: "products"
CREATE INDEX "idx_products_brand_id" ON "public"."products" ("brand_id");
-- Create index "idx_products_category_id" to table: "products"
CREATE INDEX "idx_products_category_id" ON "public"."products" ("category_id");
-- Create index "idx_products_created_at" to table: "products"
CREATE INDEX "idx_products_created_at" ON "public"."products" ("created_at");
-- Create index "uq_idx_products_slug" to table: "products"
CREATE UNIQUE INDEX "uq_idx_products_slug" ON "public"."products" ("slug") WHERE (deleted_at IS NULL);
-- Create "product_variants" table
CREATE TABLE "public"."product_variants" (
  "id" serial NOT NULL,
  "product_id" integer NOT NULL,
  "name" character varying(50) NOT NULL,
  "sku" character varying(100) NULL,
  "stock" integer NOT NULL DEFAULT 0,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_product_variants_product" FOREIGN KEY ("product_id") REFERENCES "public"."products" ("id") ON UPDATE NO ACTION ON DELETE CASCADE,
  CONSTRAINT "chk_product_variants_stock" CHECK (stock >= 0)
);
-- Create index "idx_product_variants_product_id" to table: "product_variants"
CREATE INDEX "idx_product_variants_product_id" ON "public"."product_variants" ("product_id");
-- Create index "uq_idx_product_variants_sku" to table: "product_variants"
CREATE UNIQUE INDEX "uq_idx_product_variants_sku" ON "public"."product_variants" ("sku") WHERE (sku IS NOT NULL);
-- Create "order_items" table
CREATE TABLE "public"."order_items" (
  "id" serial NOT NULL,
  "order_id" integer NOT NULL,
  "product_id" integer NULL,
  "variant_id" integer NULL,
  "product_name" character varying(255) NOT NULL,
  "brand_name" character varying(100) NULL,
  "variant_name" character varying(50) NOT NULL,
  "image_url" character varying(500) NULL,
  "unit_price" numeric(12,2) NOT NULL,
  "quantity" integer NOT NULL,
  "line_total" numeric(12,2) NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_order_items_order" FOREIGN KEY ("order_id") REFERENCES "public"."orders" ("id") ON UPDATE NO ACTION ON DELETE CASCADE,
  CONSTRAINT "fk_order_items_product" FOREIGN KEY ("product_id") REFERENCES "public"."products" ("id") ON UPDATE NO ACTION ON DELETE SET NULL,
  CONSTRAINT "fk_order_items_product_variant" FOREIGN KEY ("variant_id") REFERENCES "public"."product_variants" ("id") ON UPDATE NO ACTION ON DELETE SET NULL,
  CONSTRAINT "chk_order_items_quantity" CHECK (quantity > 0)
);
-- Create index "idx_order_items_order_id" to table: "order_items"
CREATE INDEX "idx_order_items_order_id" ON "public"."order_items" ("order_id");
-- Create index "idx_order_items_product_id" to table: "order_items"
CREATE INDEX "idx_order_items_product_id" ON "public"."order_items" ("product_id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS "public"."order_items";
DROP TABLE IF EXISTS "public"."orders";
DROP TABLE IF EXISTS "public"."product_variants";
DROP TABLE IF EXISTS "public"."products";
DROP TABLE IF EXISTS "public"."brands";
DROP TABLE IF EXISTS "public"."categories";
DROP TABLE IF EXISTS "public"."coupons";
DROP TABLE IF EXISTS "public"."customers";
DROP TABLE IF EXISTS "public"."admins";
DROP TABLE IF EXISTS "public"."seeds";
-- +goose StatementEnd
