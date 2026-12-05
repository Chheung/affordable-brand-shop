import { In, Not } from "typeorm";
import { db } from "~/database/postgres";
import { badRequest, notFound } from "response";
import { Product } from "../entity/product.entity";
import { ProductVariant } from "../entity/product-variant.entity";
import {
  AdminProductFilter,
  CreateProductPayload,
  ProductVariantPayload,
  UpdateProductPayload,
} from "../dto/product.dto";
import { paginate } from "~/common/utils/pagination";
import { slugify, uniqueSlug } from "~/common/helper/slug";
import { bustCatalogCache } from "~/common/helper/cache";
import { STORE } from "~/common/constant";

const STOCK_SUBQUERY =
  "(SELECT COALESCE(SUM(v.stock), 0) FROM product_variants v WHERE v.product_id = p.id)";

export class ProductService {
  private repo = db.getRepository(Product);
  private variantRepo = db.getRepository(ProductVariant);

  async list(filter: AdminProductFilter) {
    const qb = this.repo
      .createQueryBuilder("p")
      .leftJoin("p.brand", "b")
      .addSelect(["b.id", "b.name", "b.slug"])
      .leftJoin("p.category", "c")
      .addSelect(["c.id", "c.name", "c.slug"]);

    if (filter.q) {
      qb.andWhere("(p.name ILIKE :q OR b.name ILIKE :q)", { q: `%${filter.q}%` });
    }
    if (filter.category_id) {
      qb.andWhere("p.category_id = :cid", { cid: filter.category_id });
    }
    if (filter.brand_id) {
      qb.andWhere("p.brand_id = :bid", { bid: filter.brand_id });
    }

    switch (filter.status) {
      case "active":
        qb.andWhere("p.is_active = true");
        break;
      case "inactive":
        qb.andWhere("p.is_active = false");
        break;
      case "featured":
        qb.andWhere("p.is_featured = true");
        break;
      case "out_of_stock":
        qb.andWhere(`${STOCK_SUBQUERY} = 0`);
        break;
      case "low_stock":
        qb.andWhere(
          `EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.stock <= :low)`,
          { low: STORE.LOW_STOCK_THRESHOLD },
        );
        break;
    }

    const page = await paginate(qb, {
      page: filter.page,
      limit: filter.limit,
      order_by: filter.order_by,
      order_by_field: filter.order_by_field,
      allowed_order: ["id", "created_at", "price", "sold_count", "name"],
    });

    const ids = page.results.map((p) => p.id);
    const variants = ids.length
      ? await this.variantRepo.find({
          where: { product_id: In(ids) },
          order: { sort_order: "ASC", id: "ASC" },
        })
      : [];

    return {
      ...page,
      results: page.results.map((p) => {
        const vs = variants.filter((v) => v.product_id === p.id);
        return {
          ...p,
          variants: vs,
          total_stock: vs.reduce((s, v) => s + v.stock, 0),
          low_stock: vs.some((v) => v.stock <= STORE.LOW_STOCK_THRESHOLD),
        };
      }),
    };
  }

  async getDetail(id: number) {
    const product = await this.repo
      .createQueryBuilder("p")
      .leftJoinAndSelect("p.brand", "b")
      .leftJoinAndSelect("p.category", "c")
      .leftJoinAndSelect("p.variants", "v")
      .where("p.id = :id", { id })
      .orderBy("v.sort_order", "ASC")
      .addOrderBy("v.id", "ASC")
      .getOne();

    if (!product) throw notFound();
    return product;
  }

  async create(payload: CreateProductPayload) {
    this.assertPrices(payload.price, payload.compare_at_price);
    this.assertVariants(payload.variants);
    await this.assertSkusAvailable(payload.variants);

    const id = await db.transaction(async (m) => {
      const slug = await uniqueSlug(
        m.getRepository(Product),
        payload.slug || payload.name,
      );

      const { variants, ...rest } = payload;
      const product = await m.getRepository(Product).save(
        m.getRepository(Product).create({
          ...rest,
          slug,
          compare_at_price: rest.compare_at_price || null,
        }),
      );

      await m.getRepository(ProductVariant).save(
        variants.map((v, i) => ({
          product_id: product.id,
          name: v.name,
          sku: v.sku || null,
          stock: v.stock,
          sort_order: i,
        })),
      );

      return product.id;
    });

    await bustCatalogCache();
    return this.getDetail(id);
  }

  async update(id: number, payload: UpdateProductPayload) {
    const current = await this.getDetail(id);
    this.assertPrices(
      payload.price ?? current.price,
      payload.compare_at_price === undefined
        ? current.compare_at_price
        : payload.compare_at_price,
    );
    if (payload.variants) {
      this.assertVariants(payload.variants);
      await this.assertSkusAvailable(payload.variants, id);
    }

    await db.transaction(async (m) => {
      const repo = m.getRepository(Product);
      const product = await repo.findOne({
        where: { id },
        lock: { mode: "pessimistic_write" },
      });
      if (!product) throw notFound();

      const { variants, slug, ...rest } = payload;
      if (slug !== undefined && slugify(slug) !== product.slug) {
        if (!slugify(slug)) throw badRequest("catalog.invalid_slug");
        product.slug = await uniqueSlug(repo, slug, id);
      }

      Object.assign(product, rest);
      if (rest.compare_at_price !== undefined) {
        product.compare_at_price = rest.compare_at_price || null;
      }
      await repo.save(product);

      if (variants) {
        const vRepo = m.getRepository(ProductVariant);
        const existing = await vRepo.find({ where: { product_id: id } });
        const keepIds = variants.filter((v) => v.id).map((v) => v.id!);

        const foreign = keepIds.filter((vid) => !existing.some((e) => e.id === vid));
        if (foreign.length) throw badRequest("product.invalid_variant");

        const removed = existing.filter((e) => !keepIds.includes(e.id));
        if (removed.length) await vRepo.remove(removed);

        await vRepo.save(
          variants.map((v, i) => ({
            ...(v.id ? { id: v.id } : {}),
            product_id: id,
            name: v.name,
            sku: v.sku || null,
            stock: v.stock,
            sort_order: i,
          })),
        );
      }
    });

    await bustCatalogCache();
    return this.getDetail(id);
  }

  async remove(id: number) {
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw notFound();

    await this.repo.update(id, { is_active: false, is_featured: false });
    await this.repo.softDelete(id);
    await this.variantRepo.update({ product_id: id }, { sku: null });
    await bustCatalogCache();
  }

  private assertPrices(price: number, compare?: number | null) {
    if (compare && compare <= price) {
      throw badRequest("product.compare_price_invalid");
    }
  }

  private assertVariants(variants: ProductVariantPayload[]) {
    const names = variants.map((v) => v.name.toLowerCase());
    if (new Set(names).size !== names.length) {
      throw badRequest("product.duplicate_variant");
    }

    const skus = variants.filter((v) => v.sku).map((v) => v.sku!.toLowerCase());
    if (new Set(skus).size !== skus.length) {
      throw badRequest("product.duplicate_sku");
    }
  }

  private async assertSkusAvailable(
    variants: ProductVariantPayload[],
    productId?: number,
  ) {
    const skus = variants.filter((v) => v.sku).map((v) => v.sku!);
    if (!skus.length) return;

    const taken = await this.variantRepo.findOne({
      where: {
        sku: In(skus),
        ...(productId ? { product_id: Not(productId) } : {}),
      },
    });
    if (taken) {
      throw badRequest({ locKey: "product.sku_taken", locData: { sku: taken.sku } });
    }
  }
}

