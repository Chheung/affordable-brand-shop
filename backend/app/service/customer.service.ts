import { db } from "~/database/postgres";
import { notFound } from "response";
import { Customer } from "../entity/customer.entity";
import { Order } from "../entity/order.entity";
import { AdminCustomerFilter } from "../dto/customer.dto";
import { paginateRaw } from "~/common/utils/pagination";

export class CustomerService {
  private repo = db.getRepository(Customer);

  async list(filter: AdminCustomerFilter) {
    const qb = this.repo
      .createQueryBuilder("c")
      .select([
        "c.id AS id",
        "c.name AS name",
        "c.email AS email",
        "c.phone AS phone",
        "c.city AS city",
        "c.is_active AS is_active",
        "c.created_at AS created_at",
      ])
      .addSelect(
        "(SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id AND o.status != 'cancelled')",
        "order_count",
      )
      .addSelect(
        "(SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.customer_id = c.id AND o.status != 'cancelled')",
        "total_spent",
      )
      .addSelect("(SELECT MAX(o.created_at) FROM orders o WHERE o.customer_id = c.id)", "last_order_at")
      .orderBy("c.created_at", "DESC");

    if (filter.q) {
      qb.where("(c.name ILIKE :q OR c.email ILIKE :q OR c.phone ILIKE :q)", {
        q: `%${filter.q.trim()}%`,
      });
    }

    return paginateRaw(qb, {
      page: filter.page,
      limit: filter.limit,
      mapper: (r) => ({
        ...r,
        order_count: +r.order_count,
        total_spent: +r.total_spent,
      }),
    });
  }

  async getDetail(id: number) {
    const customer = await this.repo.findOne({ where: { id } });
    if (!customer) throw notFound();

    const orders = await db
      .getRepository(Order)
      .createQueryBuilder("o")
      .loadRelationCountAndMap("o.item_count", "o.items")
      .where("o.customer_id = :id", { id })
      .orderBy("o.created_at", "DESC")
      .getMany();

    const valid = orders.filter((o) => o.status !== "cancelled");
    return {
      ...customer,
      orders,
      order_count: valid.length,
      total_spent: +valid.reduce((s, o) => s + o.total, 0).toFixed(2),
    };
  }

  async setActive(id: number, isActive: boolean) {
    const customer = await this.repo.findOne({ where: { id } });
    if (!customer) throw notFound();
    customer.is_active = isActive;
    return this.repo.save(customer);
  }
}
