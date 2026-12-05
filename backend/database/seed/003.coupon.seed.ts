import { DataSource } from "typeorm";
import { Coupon } from "~/app/entity/coupon.entity";

export default {
  name: "CreateCoupons",
  async run(db: DataSource) {
    await db.getRepository(Coupon).save([
      { code: "WELCOME10", type: "percent", value: 10, min_subtotal: 20, max_discount: 15 },
      { code: "SAVE5", type: "fixed", value: 5, min_subtotal: 40 },
    ]);
  },
};
