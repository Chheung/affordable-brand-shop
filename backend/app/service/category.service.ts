import { db } from "~/database/postgres";
import { badRequest, notFound } from "response";
import { Category } from "../entity/category.entity";
import { Product } from "../entity/product.entity";
import {
  CatalogListFilter,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "../dto/catalog.dto";
import { slugify, uniqueSlug } from "~/common/helper/slug";
import { bustCatalogCache } from "~/common/helper/cache";

export class CategoryService {
  private repo = db.getRepository(Category);

  async list(filter: CatalogListFilter) {
    const qb = this.repo
      .createQueryBuilder("c")
      .loadRelationCountAndMap("c.product_count", "c.products", "p", (q) =>
        q.andWhere("p.deleted_at IS NULL"),
      )
      .orderBy("c.sort_order", "ASC")
      .addOrderBy("c.name", "ASC");

    if (filter.q) qb.andWhere("c.name ILIKE :q", { q: `%${filter.q}%` });
    if (filter.active_only) qb.andWhere("c.is_active = true");

    return qb.getMany();
  }

  async getDetail(id: number) {
    const category = await this.repo.findOne({ where: { id } });
    if (!category) throw notFound();
    return category;
  }

  async create(payload: CreateCategoryPayload) {
    const slug = await this.resolveSlug(payload.slug || payload.name);
    const category = await this.repo.save(this.repo.create({ ...payload, slug }));
    await bustCatalogCache();
    return category;
  }

  async update(id: number, payload: UpdateCategoryPayload) {
    const category = await this.getDetail(id);
    if (payload.slug !== undefined && slugify(payload.slug) !== category.slug) {
      category.slug = await this.resolveSlug(payload.slug, id);
    }

    const { slug, ...rest } = payload;
    Object.assign(category, rest);
    const saved = await this.repo.save(category);
    await bustCatalogCache();
    return saved;
  }

  async remove(id: number) {
    const category = await this.getDetail(id);
    await db
      .getRepository(Product)
      .createQueryBuilder()
      .update()
      .set({ category_id: null })
      .where("category_id = :id", { id })
      .execute();
    await this.repo.remove(category);
    await bustCatalogCache();
  }

  private async resolveSlug(input: string, excludeId?: number) {
    if (!slugify(input)) throw badRequest("catalog.invalid_slug");
    return uniqueSlug(this.repo, input, excludeId);
  }
}
