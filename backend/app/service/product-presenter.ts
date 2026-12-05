import moment from "moment";
import Big from "big.js";
import { db } from "~/database/postgres";
import { STORE } from "~/common/constant";
import { Product } from "../entity/product.entity";
import { ProductVariant } from "../entity/product-variant.entity";

export async function stockMap(productIds: number[]) {
  const map = new Map<number, number>();
  if (!productIds.length) return map;

  const rows = await db
    .getRepository(ProductVariant)
    .createQueryBuilder("v")
    .select("v.product_id", "product_id")
    .addSelect("COALESCE(SUM(v.stock), 0)", "stock")
    .where("v.product_id IN (:...ids)", { ids: productIds })
    .groupBy("v.product_id")
    .getRawMany();

  rows.forEach((r) => map.set(+r.product_id, +r.stock));
  return map;
}

export function discountPercent(price: number, compare?: number | null) {
  if (!compare || compare <= price) return 0;
  return Math.round(Big(compare).minus(price).div(compare).times(100).toNumber());
}

export function toCard(p: Product, stock: Map<number, number>) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    compare_at_price: p.compare_at_price,
    discount_percent: discountPercent(p.price, p.compare_at_price),
    images: (p.images || []).slice(0, 2),
    brand: p.brand ? { id: p.brand.id, name: p.brand.name, slug: p.brand.slug } : null,
    category: p.category
      ? { id: p.category.id, name: p.category.name, slug: p.category.slug }
      : null,
    in_stock: (stock.get(p.id) || 0) > 0,
    is_featured: p.is_featured,
    is_new: moment().diff(moment(p.created_at), "days") <= STORE.NEW_ARRIVAL_DAYS,
  };
}

export async function toCards(products: Product[]) {
  const stock = await stockMap(products.map((p) => p.id));
  return products.map((p) => toCard(p, stock));
}
