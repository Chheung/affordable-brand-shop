import { ObjectLiteral, Repository } from "typeorm";

export function slugify(text: string) {
  return text
    .toString()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export async function uniqueSlug<T extends ObjectLiteral>(
  repo: Repository<T>,
  base: string,
  excludeId?: number,
) {
  const root = slugify(base) || "item";
  let slug = root;
  let i = 2;

  while (true) {
    const qb = repo
      .createQueryBuilder("x")
      .where("x.slug = :slug", { slug });
    if (excludeId) qb.andWhere("x.id != :excludeId", { excludeId });
    if (!(await qb.getExists())) return slug;
    slug = `${root}-${i++}`;
  }
}
