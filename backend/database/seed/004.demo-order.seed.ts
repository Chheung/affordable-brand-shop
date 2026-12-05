import moment from "moment";
import { DataSource } from "typeorm";
import { Customer } from "~/app/entity/customer.entity";
import { Order, OrderStatus } from "~/app/entity/order.entity";
import { ProductVariant } from "~/app/entity/product-variant.entity";
import { Admin } from "~/app/entity/admin.entity";
import { OrderService } from "~/app/service/order.service";
import { encrypt } from "~/common/helper/hash";

const CUSTOMERS = [
  { name: "Sokha Chan", email: "sokha@example.com", phone: "012 345 678", city: "Phnom Penh" },
  { name: "Dara Lim", email: "dara@example.com", phone: "015 222 333", city: "Siem Reap" },
  { name: "Maly Keo", email: "maly@example.com", phone: "096 111 2222", city: "Phnom Penh" },
  { name: "Vanna Heng", email: "vanna@example.com", phone: "077 888 999", city: "Battambang" },
  { name: "Rithy Pov", email: "rithy@example.com", phone: "010 456 789", city: "Kampot" },
  { name: "Bopha Sar", email: "bopha@example.com", phone: "088 765 4321", city: "Phnom Penh" },
];

const rand = (n: number) => Math.floor(Math.random() * n);

function statusFor(daysAgo: number, i: number): OrderStatus {
  if (i % 11 === 0) return "cancelled";
  if (daysAgo > 6) return "delivered";
  if (daysAgo > 3) return i % 2 ? "delivered" : "shipped";
  if (daysAgo > 1) return i % 2 ? "shipped" : "confirmed";
  return i % 3 ? "pending" : "confirmed";
}

const FLOW: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"];

export default {
  name: "CreateDemoOrders",
  async run(db: DataSource) {
    const customers = await db.getRepository(Customer).save(
      CUSTOMERS.map((c) => ({
        ...c,
        address: "St. 271, Sangkat Tuol Tumpung",
        password: encrypt("password"),
      })),
    );

    const admin = (await db.getRepository(Admin).findOne({ where: { is_super: true } }))!;
    const svc = new OrderService();
    const orderRepo = db.getRepository(Order);

    for (let i = 0; i < 42; i++) {
      const variants = await db
        .getRepository(ProductVariant)
        .createQueryBuilder("v")
        .where("v.stock > 3")
        .orderBy("RANDOM()")
        .limit(1 + rand(3))
        .getMany();

      const c = customers[i % customers.length];
      const guest = i % 4 === 0;
      const placed = await svc.checkout(
        {
          customer_name: guest ? "Guest Shopper" : c.name,
          phone: guest ? "011 000 111" : c.phone!,
          email: guest ? undefined : c.email,
          address: "St. 271, Sangkat Tuol Tumpung",
          city: c.city!,
          payment_method: i % 3 === 0 ? "bank_transfer" : "cod",
          coupon_code: i % 7 === 0 ? "WELCOME10" : undefined,
          items: variants.map((v) => ({ variant_id: v.id, quantity: 1 + rand(2) })),
        } as any,
        guest ? undefined : c,
      );

      const daysAgo = Math.floor((i / 42) * 30);
      const at = moment().subtract(29 - daysAgo, "days").hour(9 + rand(12)).minute(rand(60));
      const age = moment().diff(at, "days");
      const status = statusFor(age, i);
      const order = (await orderRepo.findOne({ where: { code: placed.code } }))!;

      if (status === "cancelled") {
        await svc.updateStatus(order.id, "cancelled", admin);
      }

      const steps = status === "cancelled" ? ["pending", "cancelled"] : FLOW.slice(0, FLOW.indexOf(status) + 1);
      await orderRepo.update(order.id, {
        created_at: at.toDate(),
        updated_at: at.toDate(),
        status,
        payment_status:
          status === "delivered" || (order.payment_method === "bank_transfer" && status !== "pending" && status !== "cancelled")
            ? "paid"
            : "unpaid",
        status_history: steps.map((s, k) => ({
          status: s as OrderStatus,
          at: moment.min(at.clone().add(k * 20, "hours"), moment()).toISOString(),
          ...(k ? { by: admin.name || admin.username } : {}),
        })),
      });
    }
  },
};
