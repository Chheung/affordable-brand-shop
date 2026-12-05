import Big from "big.js";
import _ from "lodash";
import moment from "moment";
import { EntityManager, In } from "typeorm";
import { db } from "~/database/postgres";
import { badRequest, notFound } from "response";
import { Order, OrderStatus, StatusHistoryEntry } from "../entity/order.entity";
import { OrderItem } from "../entity/order-item.entity";
import { Product } from "../entity/product.entity";
import { ProductVariant } from "../entity/product-variant.entity";
import { Coupon } from "../entity/coupon.entity";
import { Customer } from "../entity/customer.entity";
import { Admin } from "../entity/admin.entity";
import {
  AdminOrderFilter,
  CheckoutPayload,
  TrackOrderFilter,
} from "../dto/order.dto";
import { BasePaginationFilter } from "../dto/pagination.dto";
import { CouponService } from "./coupon.service";
import { paginate } from "~/common/utils/pagination";
import { bustCatalogCache } from "~/common/helper/cache";
import { STORE } from "~/common/constant";

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function shippingFor(amount: number) {
  return amount >= STORE.FREE_SHIPPING_THRESHOLD ? 0 : STORE.SHIPPING_FEE;
}

function digits(phone: string) {
  return phone.replace(/\D/g, "");
}

export class OrderService {
  private repo = db.getRepository(Order);
  private couponSvc = new CouponService();

  /* ------------------------------------------------------ */
  /*                        Checkout                        */
  /* ------------------------------------------------------ */

  async checkout(payload: CheckoutPayload, customer?: Customer) {
    const lines = _(payload.items)
      .groupBy("variant_id")
      .map((xs, id) => ({ variant_id: +id, quantity: _.sumBy(xs, "quantity") }))
      .value();

    if (lines.some((l) => l.quantity > STORE.MAX_QTY_PER_ITEM)) {
      throw badRequest({
        locKey: "order.max_qty",
        locData: { max: STORE.MAX_QTY_PER_ITEM },
      });
    }

    const orderId = await db.transaction(async (m) => {
      const variantIds = lines.map((l) => l.variant_id).sort((a, b) => a - b);
      const variants = await m.getRepository(ProductVariant).find({
        where: { id: In(variantIds) },
        order: { id: "ASC" },
        lock: { mode: "pessimistic_write" },
      });

      const products = variants.length
        ? await m.getRepository(Product).find({
            where: { id: In(_.uniq(variants.map((v) => v.product_id))) },
            relations: { brand: true },
          })
        : [];

      let subtotal = Big(0);
      const items: Partial<OrderItem>[] = [];
      const unavailable: any[] = [];

      for (const l of lines) {
        const v = variants.find((x) => x.id === l.variant_id);
        const p = v && products.find((x) => x.id === v.product_id);

        if (!v || !p || !p.is_active) {
          unavailable.push({ variant_id: l.variant_id, available: 0 });
          continue;
        }
        if (v.stock < l.quantity) {
          unavailable.push({ variant_id: v.id, available: v.stock, name: p.name });
          continue;
        }

        const lineTotal = Big(p.price).times(l.quantity);
        subtotal = subtotal.plus(lineTotal);
        items.push({
          product_id: p.id,
          variant_id: v.id,
          product_name: p.name,
          brand_name: p.brand?.name || null,
          variant_name: v.name,
          image_url: p.images?.[0] || null,
          unit_price: p.price,
          quantity: l.quantity,
          line_total: +lineTotal.toFixed(2),
        });
      }

      if (unavailable.length) {
        throw badRequest({ locKey: "order.out_of_stock", items: unavailable });
      }

      let discount = 0;
      let coupon: Coupon | null = null;
      if (payload.coupon_code) {
        coupon = await this.couponSvc.lockForOrder(m, payload.coupon_code);
        discount = this.couponSvc.evaluate(coupon, subtotal.toNumber());
        await m.getRepository(Coupon).increment({ id: coupon!.id }, "used_count", 1);
      }

      const afterDiscount = subtotal.minus(discount);
      const shipping = shippingFor(afterDiscount.toNumber());
      const total = afterDiscount.plus(shipping);

      for (const l of lines) {
        const v = variants.find((x) => x.id === l.variant_id)!;
        await m.getRepository(ProductVariant).decrement({ id: v.id }, "stock", l.quantity);
        await m.getRepository(Product).increment({ id: v.product_id }, "sold_count", l.quantity);
      }

      const order = await m.getRepository(Order).save(
        m.getRepository(Order).create({
          code: await this.generateCode(m),
          customer_id: customer?.id || null,
          customer_name: payload.customer_name,
          phone: payload.phone,
          email: payload.email || customer?.email || null,
          address: payload.address,
          city: payload.city,
          note: payload.note || null,
          subtotal: +subtotal.toFixed(2),
          discount,
          shipping_fee: shipping,
          total: +total.toFixed(2),
          coupon_id: coupon?.id || null,
          coupon_code: coupon?.code || null,
          status: "pending",
          payment_method: payload.payment_method as any,
          payment_status: "unpaid",
          status_history: [{ status: "pending", at: new Date().toISOString() }],
        }),
      );

      await m
        .getRepository(OrderItem)
        .save(items.map((i) => ({ ...i, order_id: order.id })));

      return order.id;
    });

    await bustCatalogCache();
    return this.publicView((await this.findWithItems({ id: orderId }))!);
  }

  /* ------------------------------------------------------ */
  /*                     Customer facing                    */
  /* ------------------------------------------------------ */

  async track(filter: TrackOrderFilter) {
    const order = await this.findWithItems({ code: filter.code });
    if (!order || digits(order.phone) !== digits(filter.phone)) {
      throw notFound("order.not_found");
    }
    return this.publicView(order);
  }

  async customerOrders(customerId: number, filter: BasePaginationFilter) {
    const qb = this.repo
      .createQueryBuilder("o")
      .leftJoinAndSelect("o.items", "i")
      .where("o.customer_id = :customerId", { customerId });

    const ids = await qb
      .clone()
      .select("o.id", "id")
      .orderBy("o.created_at", "DESC")
      .limit(filter.limit)
      .offset((filter.page - 1) * filter.limit)
      .getRawMany();

    const total = await this.repo.count({ where: { customer_id: customerId } });
    const orders = ids.length
      ? await qb
          .andWhere("o.id IN (:...ids)", { ids: ids.map((x) => x.id) })
          .orderBy("o.created_at", "DESC")
          .addOrderBy("i.id", "ASC")
          .getMany()
      : [];

    return {
      results: orders.map((o) => this.publicView(o)),
      meta: {
        items_per_page: filter.limit,
        current_page: filter.page,
        total_count: total,
        total_pages: Math.ceil(total / filter.limit) || 1,
      },
    };
  }

  async customerOrder(customerId: number, code: string) {
    const order = await this.findWithItems({ code: code.toUpperCase() });
    if (!order || order.customer_id !== customerId) throw notFound("order.not_found");
    return this.publicView(order);
  }

  /* ------------------------------------------------------ */
  /*                          Admin                         */
  /* ------------------------------------------------------ */

  async list(filter: AdminOrderFilter) {
    const qb = this.repo
      .createQueryBuilder("o")
      .loadRelationCountAndMap("o.item_count", "o.items");

    if (filter.q) {
      qb.andWhere(
        "(o.code ILIKE :q OR o.customer_name ILIKE :q OR o.phone ILIKE :q OR o.email ILIKE :q)",
        { q: `%${filter.q.trim()}%` },
      );
    }
    if (filter.status) qb.andWhere("o.status = :status", { status: filter.status });
    if (filter.payment_status) {
      qb.andWhere("o.payment_status = :ps", { ps: filter.payment_status });
    }
    if (filter.from) {
      qb.andWhere("o.created_at >= :from", { from: moment(filter.from).startOf("day").toDate() });
    }
    if (filter.to) {
      qb.andWhere("o.created_at <= :to", { to: moment(filter.to).endOf("day").toDate() });
    }

    const [page, counts] = await Promise.all([
      paginate(qb, {
        page: filter.page,
        limit: filter.limit,
        order_by: filter.order_by,
        order_by_field: filter.order_by_field,
        allowed_order: ["id", "created_at", "total"],
      }),
      this.repo
        .createQueryBuilder("o")
        .select("o.status", "status")
        .addSelect("COUNT(*)", "count")
        .groupBy("o.status")
        .getRawMany(),
    ]);

    return {
      ...page,
      status_counts: Object.fromEntries(counts.map((c) => [c.status, +c.count])),
    };
  }

  async getDetail(id: number) {
    const order = await this.findWithItems({ id });
    if (!order) throw notFound();
    return order;
  }

  async updateStatus(id: number, status: OrderStatus, admin: Admin, note?: string) {
    await db.transaction(async (m) => {
      const order = await m.getRepository(Order).findOne({
        where: { id },
        lock: { mode: "pessimistic_write" },
      });
      if (!order) throw notFound();
      if (order.status === status) return;

      if (!TRANSITIONS[order.status].includes(status)) {
        throw badRequest({
          locKey: "order.invalid_transition",
          locData: { from: order.status, to: status },
        });
      }

      if (status === "cancelled") await this.restock(m, order);
      if (status === "delivered" && order.payment_method === "cod") {
        order.payment_status = "paid";
      }

      const entry: StatusHistoryEntry = {
        status,
        at: new Date().toISOString(),
        by: admin.name || admin.username,
        ...(note ? { note } : {}),
      };
      order.status = status;
      order.status_history = [...(order.status_history || []), entry];
      await m.getRepository(Order).save(order);
    });

    if (status === "cancelled") await bustCatalogCache();
    return this.getDetail(id);
  }

  async updatePayment(id: number, paymentStatus: string) {
    const order = await this.repo.findOne({ where: { id } });
    if (!order) throw notFound();
    order.payment_status = paymentStatus as any;
    await this.repo.save(order);
    return this.getDetail(id);
  }

  /* ------------------------------------------------------ */
  /*                         Helpers                        */
  /* ------------------------------------------------------ */

  private async restock(m: EntityManager, order: Order) {
    const items = await m.getRepository(OrderItem).find({ where: { order_id: order.id } });
    const variantIds = items
      .map((i) => i.variant_id)
      .filter((x): x is number => !!x)
      .sort((a, b) => a - b);

    if (variantIds.length) {
      await m.getRepository(ProductVariant).find({
        where: { id: In(variantIds) },
        lock: { mode: "pessimistic_write" },
        order: { id: "ASC" },
      });
    }

    for (const i of items) {
      if (i.variant_id) {
        await m.getRepository(ProductVariant).increment({ id: i.variant_id }, "stock", i.quantity);
      }
      if (i.product_id) {
        await m
          .getRepository(Product)
          .createQueryBuilder()
          .update()
          .set({ sold_count: () => `GREATEST(sold_count - ${+i.quantity}, 0)` })
          .where("id = :id", { id: i.product_id })
          .execute();
      }
    }

    if (order.coupon_id) {
      await m
        .getRepository(Coupon)
        .createQueryBuilder()
        .update()
        .set({ used_count: () => "GREATEST(used_count - 1, 0)" })
        .where("id = :id", { id: order.coupon_id })
        .execute();
    }

    if (order.payment_status === "paid") order.payment_status = "refunded";
  }

  private async generateCode(m: EntityManager) {
    for (let attempt = 0; attempt < 10; attempt++) {
      const suffix = Array.from(
        { length: 4 },
        () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
      ).join("");
      const code = `AB-${moment().format("YYMMDD")}-${suffix}`;
      if (!(await m.getRepository(Order).exists({ where: { code } }))) return code;
    }
    throw badRequest("order.code_generation_failed");
  }

  private findWithItems(where: { id?: number; code?: string }) {
    const qb = this.repo
      .createQueryBuilder("o")
      .leftJoinAndSelect("o.items", "i")
      .leftJoin("o.customer", "c")
      .addSelect(["c.id", "c.name", "c.email", "c.phone"])
      .orderBy("i.id", "ASC");

    if (where.id) qb.where("o.id = :id", { id: where.id });
    if (where.code) qb.where("o.code = :code", { code: where.code });
    return qb.getOne();
  }

  private publicView(o: Order) {
    return {
      code: o.code,
      status: o.status,
      payment_method: o.payment_method,
      payment_status: o.payment_status,
      customer_name: o.customer_name,
      phone: o.phone,
      email: o.email,
      address: o.address,
      city: o.city,
      note: o.note,
      subtotal: o.subtotal,
      discount: o.discount,
      shipping_fee: o.shipping_fee,
      total: o.total,
      coupon_code: o.coupon_code,
      status_history: (o.status_history || []).map((h) => ({
        status: h.status,
        at: h.at,
      })),
      items: (o.items || []).map((i) => ({
        id: i.id,
        product_id: i.product_id,
        product_name: i.product_name,
        brand_name: i.brand_name,
        variant_name: i.variant_name,
        image_url: i.image_url,
        unit_price: i.unit_price,
        quantity: i.quantity,
        line_total: i.line_total,
      })),
      created_at: o.created_at,
    };
  }
}
