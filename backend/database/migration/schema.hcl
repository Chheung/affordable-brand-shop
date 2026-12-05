schema "public" {}

table "goose_db_version" {
  schema = schema.public
  primary_key {
    columns = [column.id]
  }
  column "id" {
    type = int
    identity {
      start = 1
    }
  }
  column "version_id" {
    type = bigint
  }
  column "is_applied" {
    type = boolean
  }
  column "tstamp" {
    type    = timestamp
    default = sql("now()")
  }
}

table "seeds" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "name" {
    null = false
    type = varchar(255)
  }
  primary_key {
    columns = [column.id]
  }
}

/* ------------------------------------------------------ */
/*                         Admins                         */
/* ------------------------------------------------------ */

table "admins" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "username" {
    null = false
    type = varchar(100)
  }
  column "password" {
    null = false
    type = varchar(255)
  }
  column "name" {
    null = true
    type = varchar(255)
  }
  column "is_super" {
    null    = false
    type    = boolean
    default = false
  }
  column "is_active" {
    null    = false
    type    = boolean
    default = true
  }
  column "last_login_at" {
    null = true
    type = timestamptz
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "updated_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  primary_key {
    columns = [column.id]
  }
  index "uq_idx_admins_username" {
    unique  = true
    columns = [column.username]
  }
}

/* ------------------------------------------------------ */
/*                        Customers                       */
/* ------------------------------------------------------ */

table "customers" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "name" {
    null = false
    type = varchar(255)
  }
  column "email" {
    null = false
    type = varchar(255)
  }
  column "phone" {
    null = true
    type = varchar(50)
  }
  column "password" {
    null = false
    type = varchar(255)
  }
  column "address" {
    null = true
    type = text
  }
  column "city" {
    null = true
    type = varchar(100)
  }
  column "is_active" {
    null    = false
    type    = boolean
    default = true
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "updated_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  primary_key {
    columns = [column.id]
  }
  index "uq_idx_customers_email" {
    unique  = true
    columns = [column.email]
  }
}

/* ------------------------------------------------------ */
/*                   Catalog: categories                  */
/* ------------------------------------------------------ */

table "categories" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "name" {
    null = false
    type = varchar(100)
  }
  column "slug" {
    null = false
    type = varchar(120)
  }
  column "description" {
    null = true
    type = text
  }
  column "image_url" {
    null = true
    type = varchar(500)
  }
  column "sort_order" {
    null    = false
    type    = integer
    default = 0
  }
  column "is_active" {
    null    = false
    type    = boolean
    default = true
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "updated_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  primary_key {
    columns = [column.id]
  }
  index "uq_idx_categories_slug" {
    unique  = true
    columns = [column.slug]
  }
}

/* ------------------------------------------------------ */
/*                     Catalog: brands                    */
/* ------------------------------------------------------ */

table "brands" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "name" {
    null = false
    type = varchar(100)
  }
  column "slug" {
    null = false
    type = varchar(120)
  }
  column "description" {
    null = true
    type = text
  }
  column "logo_url" {
    null = true
    type = varchar(500)
  }
  column "sort_order" {
    null    = false
    type    = integer
    default = 0
  }
  column "is_active" {
    null    = false
    type    = boolean
    default = true
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "updated_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  primary_key {
    columns = [column.id]
  }
  index "uq_idx_brands_slug" {
    unique  = true
    columns = [column.slug]
  }
}

/* ------------------------------------------------------ */
/*                    Catalog: products                   */
/* ------------------------------------------------------ */

table "products" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "name" {
    null = false
    type = varchar(255)
  }
  column "slug" {
    null = false
    type = varchar(280)
  }
  column "description" {
    null = true
    type = text
  }
  column "brand_id" {
    null = true
    type = integer
  }
  column "category_id" {
    null = true
    type = integer
  }
  column "price" {
    null = false
    type = numeric(12, 2)
  }
  column "compare_at_price" {
    null = true
    type = numeric(12, 2)
  }
  column "images" {
    null    = false
    type    = jsonb
    default = sql("'[]'::jsonb")
  }
  column "is_active" {
    null    = false
    type    = boolean
    default = true
  }
  column "is_featured" {
    null    = false
    type    = boolean
    default = false
  }
  column "sold_count" {
    null    = false
    type    = integer
    default = 0
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "updated_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "deleted_at" {
    null = true
    type = timestamptz
  }
  primary_key {
    columns = [column.id]
  }
  foreign_key "fk_products_brand" {
    columns     = [column.brand_id]
    ref_columns = [table.brands.column.id]
    on_update   = NO_ACTION
    on_delete   = SET_NULL
  }
  foreign_key "fk_products_category" {
    columns     = [column.category_id]
    ref_columns = [table.categories.column.id]
    on_update   = NO_ACTION
    on_delete   = SET_NULL
  }
  index "uq_idx_products_slug" {
    unique  = true
    columns = [column.slug]
    where   = "(deleted_at IS NULL)"
  }
  index "idx_products_brand_id" {
    columns = [column.brand_id]
  }
  index "idx_products_category_id" {
    columns = [column.category_id]
  }
  index "idx_products_created_at" {
    columns = [column.created_at]
  }
  check "chk_products_price" {
    expr = "(price >= (0)::numeric)"
  }
}

table "product_variants" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "product_id" {
    null = false
    type = integer
  }
  column "name" {
    null = false
    type = varchar(50)
  }
  column "sku" {
    null = true
    type = varchar(100)
  }
  column "stock" {
    null    = false
    type    = integer
    default = 0
  }
  column "sort_order" {
    null    = false
    type    = integer
    default = 0
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "updated_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  primary_key {
    columns = [column.id]
  }
  foreign_key "fk_product_variants_product" {
    columns     = [column.product_id]
    ref_columns = [table.products.column.id]
    on_update   = NO_ACTION
    on_delete   = CASCADE
  }
  index "idx_product_variants_product_id" {
    columns = [column.product_id]
  }
  index "uq_idx_product_variants_sku" {
    unique  = true
    columns = [column.sku]
    where   = "(sku IS NOT NULL)"
  }
  check "chk_product_variants_stock" {
    expr = "(stock >= 0)"
  }
}

/* ------------------------------------------------------ */
/*                         Coupons                        */
/* ------------------------------------------------------ */

table "coupons" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "code" {
    null = false
    type = varchar(50)
  }
  column "type" {
    null = false
    type = varchar(20)
  }
  column "value" {
    null = false
    type = numeric(12, 2)
  }
  column "min_subtotal" {
    null    = false
    type    = numeric(12, 2)
    default = 0
  }
  column "max_discount" {
    null = true
    type = numeric(12, 2)
  }
  column "usage_limit" {
    null = true
    type = integer
  }
  column "used_count" {
    null    = false
    type    = integer
    default = 0
  }
  column "starts_at" {
    null = true
    type = timestamptz
  }
  column "ends_at" {
    null = true
    type = timestamptz
  }
  column "is_active" {
    null    = false
    type    = boolean
    default = true
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "updated_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  primary_key {
    columns = [column.id]
  }
  index "uq_idx_coupons_code" {
    unique  = true
    columns = [column.code]
  }
  check "chk_coupons_type" {
    expr = "((type)::text = ANY ((ARRAY['percent'::character varying, 'fixed'::character varying])::text[]))"
  }
}

/* ------------------------------------------------------ */
/*                         Orders                         */
/* ------------------------------------------------------ */

table "orders" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "code" {
    null = false
    type = varchar(20)
  }
  column "customer_id" {
    null = true
    type = integer
  }
  column "customer_name" {
    null = false
    type = varchar(255)
  }
  column "phone" {
    null = false
    type = varchar(50)
  }
  column "email" {
    null = true
    type = varchar(255)
  }
  column "address" {
    null = false
    type = text
  }
  column "city" {
    null = false
    type = varchar(100)
  }
  column "note" {
    null = true
    type = text
  }
  column "subtotal" {
    null = false
    type = numeric(12, 2)
  }
  column "discount" {
    null    = false
    type    = numeric(12, 2)
    default = 0
  }
  column "shipping_fee" {
    null    = false
    type    = numeric(12, 2)
    default = 0
  }
  column "total" {
    null = false
    type = numeric(12, 2)
  }
  column "coupon_id" {
    null = true
    type = integer
  }
  column "coupon_code" {
    null = true
    type = varchar(50)
  }
  column "status" {
    null    = false
    type    = varchar(20)
    default = "pending"
  }
  column "payment_method" {
    null = false
    type = varchar(20)
  }
  column "payment_status" {
    null    = false
    type    = varchar(20)
    default = "unpaid"
  }
  column "status_history" {
    null    = false
    type    = jsonb
    default = sql("'[]'::jsonb")
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  column "updated_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  primary_key {
    columns = [column.id]
  }
  foreign_key "fk_orders_customer" {
    columns     = [column.customer_id]
    ref_columns = [table.customers.column.id]
    on_update   = NO_ACTION
    on_delete   = SET_NULL
  }
  foreign_key "fk_orders_coupon" {
    columns     = [column.coupon_id]
    ref_columns = [table.coupons.column.id]
    on_update   = NO_ACTION
    on_delete   = SET_NULL
  }
  index "uq_idx_orders_code" {
    unique  = true
    columns = [column.code]
  }
  index "idx_orders_customer_id" {
    columns = [column.customer_id]
  }
  index "idx_orders_status" {
    columns = [column.status]
  }
  index "idx_orders_phone" {
    columns = [column.phone]
  }
  index "idx_orders_created_at" {
    columns = [column.created_at]
  }
  check "chk_orders_status" {
    expr = "((status)::text = ANY ((ARRAY['pending'::character varying, 'confirmed'::character varying, 'shipped'::character varying, 'delivered'::character varying, 'cancelled'::character varying])::text[]))"
  }
  check "chk_orders_payment_method" {
    expr = "((payment_method)::text = ANY ((ARRAY['cod'::character varying, 'bank_transfer'::character varying])::text[]))"
  }
  check "chk_orders_payment_status" {
    expr = "((payment_status)::text = ANY ((ARRAY['unpaid'::character varying, 'paid'::character varying, 'refunded'::character varying])::text[]))"
  }
}

table "order_items" {
  schema = schema.public
  column "id" {
    null = false
    type = serial
  }
  column "order_id" {
    null = false
    type = integer
  }
  column "product_id" {
    null = true
    type = integer
  }
  column "variant_id" {
    null = true
    type = integer
  }
  column "product_name" {
    null = false
    type = varchar(255)
  }
  column "brand_name" {
    null = true
    type = varchar(100)
  }
  column "variant_name" {
    null = false
    type = varchar(50)
  }
  column "image_url" {
    null = true
    type = varchar(500)
  }
  column "unit_price" {
    null = false
    type = numeric(12, 2)
  }
  column "quantity" {
    null = false
    type = integer
  }
  column "line_total" {
    null = false
    type = numeric(12, 2)
  }
  column "created_at" {
    null    = false
    type    = timestamptz
    default = sql("now()")
  }
  primary_key {
    columns = [column.id]
  }
  foreign_key "fk_order_items_order" {
    columns     = [column.order_id]
    ref_columns = [table.orders.column.id]
    on_update   = NO_ACTION
    on_delete   = CASCADE
  }
  foreign_key "fk_order_items_product" {
    columns     = [column.product_id]
    ref_columns = [table.products.column.id]
    on_update   = NO_ACTION
    on_delete   = SET_NULL
  }
  foreign_key "fk_order_items_product_variant" {
    columns     = [column.variant_id]
    ref_columns = [table.product_variants.column.id]
    on_update   = NO_ACTION
    on_delete   = SET_NULL
  }
  index "idx_order_items_order_id" {
    columns = [column.order_id]
  }
  index "idx_order_items_product_id" {
    columns = [column.product_id]
  }
  check "chk_order_items_quantity" {
    expr = "(quantity > 0)"
  }
}
