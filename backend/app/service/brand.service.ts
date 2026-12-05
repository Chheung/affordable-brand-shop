import { db } from "~/database/postgres";
import { badRequest, notFound } from "response";
import { Brand } from "../entity/brand.entity";
import { Product } from "../entity/product.entity";
import {
  CatalogListFilter,
  CreateBrandPayload,
  UpdateBrandPayload,
} from "../dto/catalog.dto";
import { slugify, uniqueSlug } from "~/common/helper/slug";
import { bustCatalogCache } from "~/common/helper/cache";

export class BrandService {
  private repo = db.getRepository(Brand);

  async list(filter: CatalogListFilter) {
    const qb = this.repo
      .createQueryBuilder("b")
      .loadRelationCountAndMap("b.product_count", "b.products", "p", (q) =>
        q.andWhere("p.deleted_at IS NULL"),
      )
      .orderBy("b.sort_order", "ASC")
      .addOrderBy("b.name", "ASC");

    if (filter.q) qb.andWhere("b.name ILIKE :q", { q: `%${filter.q}%` });
    if (filter.active_only) qb.andWhere("b.is_active = true");

    return qb.getMany();
  }

  async getDetail(id: number) {
    const brand = await this.repo.findOne({ where: { id } });
    if (!brand) throw notFound();
    return brand;
  }

  async create(payload: CreateBrandPayload) {
    const slug = await this.resolveSlug(payload.slug || payload.name);
    const brand = await this.repo.save(this.repo.create({ ...payload, slug }));
    await bustCatalogCache();
    return brand;
  }

  async update(id: number, payload: UpdateBrandPayload) {
    const brand = await this.getDetail(id);
    if (payload.slug !== undefined && slugify(payload.slug) !== brand.slug) {
      brand.slug = await this.resolveSlug(payload.slug, id);
    }

    const { slug, ...rest } = payload;
    Object.assign(brand, rest);
    const saved = await this.repo.save(brand);
    await bustCatalogCache();
    return saved;
  }

  async remove(id: number) {
    const brand = await this.getDetail(id);
    await db
      .getRepository(Product)
      .createQueryBuilder()
      .update()
      .set({ brand_id: null })
      .where("brand_id = :id", { id })
      .execute();
    await this.repo.remove(brand);
    await bustCatalogCache();
  }

  private async resolveSlug(input: string, excludeId?: number) {
    if (!slugify(input)) throw badRequest("catalog.invalid_slug");
    return uniqueSlug(this.repo, input, excludeId);
  }
}
