import Big from "big.js";
import moment from "moment";
import { EntityManager } from "typeorm";
import { db } from "~/database/postgres";
import { badRequest, notFound } from "response";
import { Coupon } from "../entity/coupon.entity";
import { CreateCouponPayload, UpdateCouponPayload } from "../dto/coupon.dto";

export class CouponService {
  private repo = db.getRepository(Coupon);

  list() {
    return this.repo
      .createQueryBuilder("c")
      .orderBy("c.created_at", "DESC")
      .getMany();
  }

  async getDetail(id: number) {
    const coupon = await this.repo.findOne({ where: { id } });
    if (!coupon) throw notFound();
    return coupon;
  }

  async create(payload: CreateCouponPayload) {
    await this.assertCodeAvailable(payload.code);
    this.assertRules(payload);
    return this.repo.save(this.repo.create(payload as Partial<Coupon>));
  }

  async update(id: number, payload: UpdateCouponPayload) {
    const coupon = await this.getDetail(id);
    if (payload.code && payload.code !== coupon.code) {
      await this.assertCodeAvailable(payload.code);
    }
    Object.assign(coupon, payload);
    this.assertRules(coupon as any);
    return this.repo.save(coupon);
  }

  async remove(id: number) {
    const coupon = await this.getDetail(id);
    await this.repo.remove(coupon);
  }

  async preview(code: string, subtotal: number) {
    const coupon = await this.repo.findOne({ where: { code } });
    const discount = this.evaluate(coupon, subtotal);
    return {
      code: coupon!.code,
      type: coupon!.type,
      value: coupon!.value,
      discount,
    };
  }

  async lockForOrder(m: EntityManager, code: string) {
    return m.getRepository(Coupon).findOne({
      where: { code },
      lock: { mode: "pessimistic_write" },
    });
  }

  evaluate(coupon: Coupon | null, subtotal: number) {
    if (!coupon || !coupon.is_active) throw badRequest("coupon.invalid");

    const now = moment();
    if (coupon.starts_at && now.isBefore(coupon.starts_at)) {
      throw badRequest("coupon.not_started");
    }
    if (coupon.ends_at && now.isAfter(coupon.ends_at)) {
      throw badRequest("coupon.expired");
    }
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      throw badRequest("coupon.used_up");
    }
    if (subtotal < coupon.min_subtotal) {
      throw badRequest({
        locKey: "coupon.min_subtotal",
        locData: { amount: Big(coupon.min_subtotal).toFixed(2) },
      });
    }

    let discount =
      coupon.type === "percent"
        ? Big(subtotal).times(coupon.value).div(100)
        : Big(coupon.value);

    if (coupon.max_discount && discount.gt(coupon.max_discount)) {
      discount = Big(coupon.max_discount);
    }
    if (discount.gt(subtotal)) discount = Big(subtotal);

    return +discount.round(2, Big.roundDown).toFixed(2);
  }

  private async assertCodeAvailable(code: string) {
    const exists = await this.repo.exists({ where: { code } });
    if (exists) throw badRequest("coupon.code_taken");
  }

  private assertRules(c: { type: string; value: number; starts_at?: any; ends_at?: any }) {
    if (c.type === "percent" && c.value > 100) {
      throw badRequest("coupon.percent_too_high");
    }
    if (c.starts_at && c.ends_at && moment(c.ends_at).isBefore(c.starts_at)) {
      throw badRequest("coupon.invalid_period");
    }
  }
}
