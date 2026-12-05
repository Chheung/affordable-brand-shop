import { ObjectLiteral, SelectQueryBuilder } from "typeorm";
import { badRequest } from "../response";

/* ------------------------------------------------------ */
/*                    Normal pagination                   */
/* ------------------------------------------------------ */

export interface PaginationOptions {
  page: number;
  limit: number;
  order_by?: string;
  order_by_field?: string;
  order_by_alias?: string;
  allowed_order?: string[];
}

export interface PaginationResult<T> {
  meta: {
    items_per_page: number;
    current_page: number;
    total_pages: number;
    total_count: number;
  };
  results: T[];
}

export async function paginate<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  options: PaginationOptions,
): Promise<PaginationResult<T>> {
  const {
    page,
    limit,
    order_by,
    order_by_field,
    order_by_alias,
    allowed_order = ["id", "created_at"],
  } = options;

  const offset = (page - 1) * limit;

  let orderByField = `${qb.alias}.id`;
  if (order_by) {
    const order = order_by || "DESC";
    if (order !== "ASC" && order !== "DESC") {
      throw badRequest("invalid sort value. must be asc or desc");
    }

    const field = order_by_field || "id";

    if (allowed_order && !allowed_order.includes(field)) {
      throw badRequest("invalid sort field");
    }

    orderByField = `${order_by_alias || qb.alias}.${field}`;
    qb.orderBy(orderByField, order);
    if (field !== "id") qb.addOrderBy(`${qb.alias}.id`, order);
  } else {
    qb.orderBy(orderByField, "DESC");
  }

  const [results, totalCount] = await Promise.all([
    qb.clone().limit(limit).offset(offset).getMany(),
    qb
      .clone()
      .select(`COUNT(DISTINCT(${qb.alias}.id))`, "count")
      .orderBy()
      .groupBy()
      .getRawOne()
      .then((res) => +res.count),
  ]);

  return {
    results: results,
    meta: {
      items_per_page: limit,
      current_page: page,
      total_count: +totalCount || 0,
      total_pages: Math.ceil(totalCount / limit) || 1,
    },
  };
}

/* ------------------------------------------------------ */
/*                Raw Pagination Function                 */
/* ------------------------------------------------------ */

export interface RawPaginationOptions<T = any> {
  page: number;
  limit: number;
  distinct_by?: string;
  count_all?: boolean;
  mapper?: (raw: any) => T;
}

export async function paginateRaw<T = any>(
  qb: SelectQueryBuilder<any>,
  options: RawPaginationOptions<T>,
): Promise<PaginationResult<T>> {
  const { page, limit, mapper, count_all, distinct_by } = options;
  const offset = (page - 1) * limit;

  const [rawResults, totalCount] = await Promise.all([
    qb.clone().limit(limit).offset(offset).getRawMany(),
    qb
      .clone()
      .select(
        count_all
          ? "COUNT(*)"
          : distinct_by
            ? `COUNT(DISTINCT(${distinct_by}))`
            : `COUNT(DISTINCT(${qb.alias}.id))`,
        "count",
      )
      .orderBy()
      .groupBy()
      .getRawOne()
      .then((res) => +res?.count),
  ]);

  const results = mapper ? rawResults.map(mapper) : rawResults;
  return {
    results,
    meta: {
      items_per_page: limit,
      current_page: page,
      total_count: totalCount || 0,
      total_pages: Math.ceil(totalCount / limit) || 1,
    },
  };
}

/* ------------------------------------------------------ */
/*                    Cursor Pagination                   */
/* ------------------------------------------------------ */
export interface OrderByField {
  field: string;
  direction: "ASC" | "DESC";
  nulls?: "NULLS FIRST" | "NULLS LAST";
}

export interface CursorPaginationOptions {
  last?: number;
  from?: number;
  limit: number;
  order_by: OrderByField[];
}

export interface CursorPaginationResult<T> {
  meta: {
    has_next: boolean;
  };
  results: T[];
}

export async function cursorPaginate<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  options: CursorPaginationOptions,
): Promise<CursorPaginationResult<T>> {
  const { last, from, limit, order_by } = options;
  const alias = qb.alias;

  if (last) {
    const op = order_by[0].direction === "ASC" ? ">" : "<";
    qb.andWhere(`${alias}.id ${op} :lastId`, { lastId: last });
  }

  if (from) {
    const op = order_by[0].direction === "ASC" ? "<" : ">";
    qb.andWhere(`${alias}.id ${op} :fromId`, { fromId: from });
  }

  order_by.forEach((orderField, index) => {
    const fieldPath = `${alias}.${orderField.field}`;
    if (index === 0) {
      qb.orderBy(fieldPath, orderField.direction, orderField.nulls);
    } else {
      qb.addOrderBy(fieldPath, orderField.direction);
    }
  });

  qb.limit(limit + 1);
  const results = await qb.getMany();
  const hasNext = results.length > limit;

  if (hasNext) {
    results.pop();
  }

  return {
    meta: {
      has_next: hasNext,
    },
    results,
  };
}
