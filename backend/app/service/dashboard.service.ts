import moment from "moment";
import { db } from "~/database/postgres";
import { Order } from "../entity/order.entity";
import { Customer } from "../entity/customer.entity";
import { ProductVariant } from "../entity/product-variant.entity";
import { STORE } from "~/common/constant";

export class DashboardService {
  async overview() {
    const now = moment();
    const today = now.clone().startOf("day").toDate();
    const d30 = now.clone().subtract(29, "days").startOf("day").toDate();
    const d60 = now.clone().subtract(59, "days").startOf("day").toDate();

    const orderRepo = db.getRepository(Order);

    const revenue = (from: Date, to?: Date) => {
      const qb = orderRepo
        .createQueryBuilder("o")
        .select("COALESCE(SUM(o.total), 0)", "revenue")
        .addSelect("COUNT(*)", "orders")
        .where("o.status != 'cancelled'")
        .andWhere("o.created_at >= :from", { from });
      if (to) qb.andWhere("o.created_at < :to", { to });
      return qb.getRawOne().then((r) => ({ revenue: +r.revenue, orders: +r.orders }));
    };

    const [
      todayStats,
      last30,
      prev30,
      pendingCount,
      customerTotal,
      customerNew,
      salesByDay,
      topProducts,
      lowStock,
      recentOrders,
      statusCounts,
    ] = await Promise.all([
      revenue(today),
      revenue(d30),
      revenue(d60, d30),
      orderRepo.count({ where: { status: "pending" } }),
      db.getRepository(Customer).count(),
      db
        .getRepository(Customer)
        .createQueryBuilder("c")
        .where("c.created_at >= :d30", { d30 })
        .getCount(),
      db.query(
        `SELECT to_char(d.day, 'YYYY-MM-DD') AS date,
                COALESCE(SUM(o.total), 0)::float AS revenue,
                COUNT(o.id)::int AS orders
           FROM generate_series($1::date, $2::date, interval '1 day') AS d(day)
           LEFT JOIN orders o
             ON o.created_at >= d.day
            AND o.created_at < d.day + interval '1 day'
            AND o.status != 'cancelled'
          GROUP BY d.day
          ORDER BY d.day`,
        [
          now.clone().subtract(13, "days").format("YYYY-MM-DD"),
          now.format("YYYY-MM-DD"),
        ],
      ),
      db.query(
        `SELECT i.product_id, MAX(i.product_name) AS name, MAX(i.brand_name) AS brand,
                MAX(i.image_url) AS image_url,
                SUM(i.quantity)::int AS quantity, SUM(i.line_total)::float AS revenue
           FROM order_items i
           JOIN orders o ON o.id = i.order_id
          WHERE o.status != 'cancelled' AND o.created_at >= $1
          GROUP BY i.product_id
          ORDER BY quantity DESC
          LIMIT 5`,
        [d30],
      ),
      db
        .getRepository(ProductVariant)
        .createQueryBuilder("v")
        .innerJoin("v.product", "p")
        .addSelect(["p.id", "p.name", "p.images"])
        .where("v.stock <= :low", { low: STORE.LOW_STOCK_THRESHOLD })
        .andWhere("p.is_active = true")
        .orderBy("v.stock", "ASC")
        .addOrderBy("v.id", "ASC")
        .limit(8)
        .getMany(),
      orderRepo
        .createQueryBuilder("o")
        .loadRelationCountAndMap("o.item_count", "o.items")
        .orderBy("o.created_at", "DESC")
        .limit(6)
        .getMany(),
      orderRepo
        .createQueryBuilder("o")
        .select("o.status", "status")
        .addSelect("COUNT(*)::int", "count")
        .groupBy("o.status")
        .getRawMany(),
    ]);

    const change = (cur: number, prev: number) =>
      prev === 0 ? null : Math.round(((cur - prev) / prev) * 1000) / 10;

    return {
      kpis: {
        revenue_today: todayStats.revenue,
        orders_today: todayStats.orders,
        revenue_30d: last30.revenue,
        revenue_30d_change: change(last30.revenue, prev30.revenue),
        orders_30d: last30.orders,
        orders_30d_change: change(last30.orders, prev30.orders),
        avg_order_value_30d: last30.orders
          ? Math.round((last30.revenue / last30.orders) * 100) / 100
          : 0,
        pending_orders: pendingCount,
        customers_total: customerTotal,
        customers_new_30d: customerNew,
      },
      sales_by_day: salesByDay,
      top_products: topProducts,
      low_stock: lowStock.map((v) => ({
        variant_id: v.id,
        variant_name: v.name,
        stock: v.stock,
        product_id: v.product!.id,
        product_name: v.product!.name,
        image_url: v.product!.images?.[0] || null,
      })),
      recent_orders: recentOrders,
      status_counts: Object.fromEntries(statusCounts.map((s) => [s.status, s.count])),
    };
  }
}
