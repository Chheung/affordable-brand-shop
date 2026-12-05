import { Brackets } from "typeorm";
import { db } from "~/database/postgres";
import { notFound } from "response";
import { Product } from "../entity/product.entity";
import { Category } from "../entity/category.entity";
import { Brand } from "../entity/brand.entity";
import { ProductVariant } from "../entity/product-variant.entity";
import { ShopProductFilter } from "../dto/product.dto";
import { paginate } from "~/common/utils/pagination";
import { remember } from "~/common/helper/cache";
import { CACHE_KEY, STORE } from "~/common/constant";
import { discountPercent, toCards } from "./product-presenter";

const SORTS: Record<string, { field: string; dir: "ASC" | "DESC" }> = {
  newest: { field: "created_at", dir: "DESC" },
  price_asc: { field: "price", dir: "ASC" },
  price_desc: { field: "price", dir: "DESC" },
  popular: { field: "sold_count", dir: "DESC" },
};

export class ShopService {
  private productRepo = db.getRepository(Product);
  private categoryRepo = db.getRepository(Category);
  private brandRepo = db.getRepository(Brand);

  config() {
    return {
      currency: STORE.CURRENCY,
      shipping_fee: STORE.SHIPPING_FEE,
      free_shipping_threshold: STORE.FREE_SHIPPING_THRESHOLD,
      max_qty_per_item: STORE.MAX_QTY_PER_ITEM,
      bank_transfer: {
        bank_name: process.env.BANK_NAME || "",
        account_name: process.env.BANK_ACCOUNT_NAME || "",
        account_number: process.env.BANK_ACCOUNT_NUMBER || "",
      },
    };
  }

  categories() {
    return remember(CACHE_KEY.CATEGORIES, 300, () =>
      this.categoryRepo
        .createQueryBuilder("c")
        .select(["c.id", "c.name", "c.slug", "c.image_url", "c.description"])
        .where("c.is_active = true")
        .orderBy("c.sort_order", "ASC")
        .addOrderBy("c.name", "ASC")
        .getMany(),
    );
  }

  brands() {
    return remember(CACHE_KEY.BRANDS, 300, () =>
      this.brandRepo
        .createQueryBuilder("b")
        .select(["b.id", "b.name", "b.slug", "b.logo_url", "b.description"])
        .where("b.is_active = true")
        .orderBy("b.sort_order", "ASC")
        .addOrderBy("b.name", "ASC")
        .getMany(),
    );
  }

  home() {
    return remember(CACHE_KEY.HOME, 60, async () => {
      const [categories, brands, featured, newArrivals, deals, under20, bestSellers] =
        await Promise.all([
          this.categories(),
          this.brands(),
          this.baseQuery()
            .andWhere("p.is_featured = true")
            .orderBy("p.updated_at", "DESC")
            .limit(8)
            .getMany(),
          this.baseQuery().orderBy("p.created_at", "DESC").limit(8).getMany(),
          this.baseQuery()
            .andWhere("p.compare_at_price > p.price")
            .orderBy("(p.compare_at_price - p.price) / p.compare_at_price", "DESC")
            .addOrderBy("p.id", "DESC")
            .limit(8)
            .getMany(),
          this.baseQuery()
            .andWhere("p.price <= 20")
            .orderBy("p.sold_count", "DESC")
            .addOrderBy("p.id", "DESC")
            .limit(10)
            .getMany(),
          this.baseQuery()
            .orderBy("p.sold_count", "DESC")
            .addOrderBy("p.id", "DESC")
            .limit(8)
            .getMany(),
        ]);

      return {
        categories,
        brands,
        featured: await toCards(featured),
        new_arrivals: await toCards(newArrivals),
        deals: await toCards(deals),
        under_20: await toCards(under20),
        best_sellers: await toCards(bestSellers),
      };
    });
  }

  async products(filter: ShopProductFilter) {
    const qb = this.baseQuery();

    if (filter.q) {
      const words = filter.q.trim().split(/\s+/).slice(0, 5);
      words.forEach((w, i) => {
        qb.andWhere(
          new Brackets((b) =>
            b
              .where(`p.name ILIKE :w${i}`)
              .orWhere(`b.name ILIKE :w${i}`)
              .orWhere(`c.name ILIKE :w${i}`),
          ),
          { [`w${i}`]: `%${w}%` },
        );
      });
    }
    if (filter.category) {
      qb.andWhere("c.slug IN (:...cats)", { cats: filter.category.split(",") });
    }
    if (filter.brand) {
      qb.andWhere("b.slug IN (:...brands)", { brands: filter.brand.split(",") });
    }
    if (filter.min_price !== undefined && !isNaN(filter.min_price)) {
      qb.andWhere("p.price >= :min", { min: filter.min_price });
    }
    if (filter.max_price !== undefined && !isNaN(filter.max_price)) {
      qb.andWhere("p.price <= :max", { max: filter.max_price });
    }
    if (filter.on_sale) qb.andWhere("p.compare_at_price > p.price");
    if (filter.in_stock) {
      qb.andWhere(
        "EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.stock > 0)",
      );
    }

    const sort = SORTS[filter.sort || "newest"] || SORTS.newest;
    const page = await paginate(qb, {
      page: filter.page,
      limit: Math.min(filter.limit, 48),
      order_by: sort.dir,
      order_by_field: sort.field,
      allowed_order: Object.values(SORTS).map((s) => s.field),
    });

    return { ...page, results: await toCards(page.results) };
  }

  async productDetail(slug: string) {
    const product = await this.baseQuery()
      .addSelect(["b.description", "b.logo_url"])
      .andWhere("p.slug = :slug", { slug })
      .getOne();
    if (!product) throw notFound("product.not_found");

    const variants = await db.getRepository(ProductVariant).find({
      select: ["id", "name", "stock", "sort_order"],
      where: { product_id: product.id },
      order: { sort_order: "ASC", id: "ASC" },
    });

    const relatedQb = this.baseQuery()
      .andWhere("p.id != :id", { id: product.id })
      .orderBy("p.sold_count", "DESC")
      .addOrderBy("p.id", "DESC")
      .limit(8);
    if (product.category_id) {
      relatedQb.andWhere("p.category_id = :cid", { cid: product.category_id });
    } else if (product.brand_id) {
      relatedQb.andWhere("p.brand_id = :bid", { bid: product.brand_id });
    }

    const totalStock = variants.reduce((s, v) => s + v.stock, 0);
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      compare_at_price: product.compare_at_price,
      discount_percent: discountPercent(product.price, product.compare_at_price),
      images: product.images,
      brand: product.brand,
      category: product.category,
      sold_count: product.sold_count,
      in_stock: totalStock > 0,
      variants: variants.map((v) => ({
        id: v.id,
        name: v.name,
        stock: Math.min(v.stock, STORE.MAX_QTY_PER_ITEM),
        in_stock: v.stock > 0,
        low_stock: v.stock > 0 && v.stock <= STORE.LOW_STOCK_THRESHOLD,
      })),
      related: await toCards(await relatedQb.getMany()),
    };
  }

  async cartItems(variantIds: number[]) {
    if (!variantIds.length) return [];

    const variants = await db
      .getRepository(ProductVariant)
      .createQueryBuilder("v")
      .innerJoin("v.product", "p")
      .addSelect(["p.id", "p.name", "p.slug", "p.price", "p.compare_at_price", "p.images", "p.is_active"])
      .leftJoin("p.brand", "b")
      .addSelect(["b.id", "b.name"])
      .where("v.id IN (:...ids)", { ids: variantIds })
      .andWhere("p.deleted_at IS NULL")
      .getMany();

    return variants.map((v) => ({
      variant_id: v.id,
      variant_name: v.name,
      stock: v.stock,
      available: !!v.product?.is_active && v.stock > 0,
      product: {
        id: v.product!.id,
        name: v.product!.name,
        slug: v.product!.slug,
        price: v.product!.price,
        compare_at_price: v.product!.compare_at_price,
        image: v.product!.images?.[0] || null,
        brand: v.product!.brand?.name || null,
      },
    }));
  }

  private baseQuery() {
    return this.productRepo
      .createQueryBuilder("p")
      .leftJoin("p.brand", "b")
      .addSelect(["b.id", "b.name", "b.slug"])
      .leftJoin("p.category", "c")
      .addSelect(["c.id", "c.name", "c.slug"])
      .where("p.is_active = true")
      .andWhere("(b.id IS NULL OR b.is_active = true)")
      .andWhere("(c.id IS NULL OR c.is_active = true)");
  }
}
