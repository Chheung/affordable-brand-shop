import { db } from "~/database/postgres";
import { badRequest, unauthorized } from "response";
import { Admin } from "../entity/admin.entity";
import { Customer } from "../entity/customer.entity";
import {
  AdminLoginPayload,
  ChangePasswordPayload,
  CustomerLoginPayload,
  CustomerRegisterPayload,
  UpdateProfilePayload,
} from "../dto/auth.dto";
import { compare, encrypt } from "~/common/helper/hash";
import { signAdminToken, signCustomerToken } from "~/common/helper/token";

export class AuthService {
  private adminRepo = db.getRepository(Admin);
  private customerRepo = db.getRepository(Customer);

  /* ------------------------------------------------------ */
  /*                          Admin                         */
  /* ------------------------------------------------------ */

  async adminLogin(payload: AdminLoginPayload) {
    const admin = await this.adminRepo
      .createQueryBuilder("a")
      .addSelect("a.password")
      .where("LOWER(a.username) = LOWER(:username)", { username: payload.username })
      .getOne();

    if (!admin?.password || !admin.is_active) throw unauthorized("auth.invalid_credentials");
    if (!compare(payload.password, admin.password)) {
      throw unauthorized("auth.invalid_credentials");
    }

    await this.adminRepo.update(admin.id, { last_login_at: new Date() });
    return signAdminToken(admin.id);
  }

  /* ------------------------------------------------------ */
  /*                        Customer                        */
  /* ------------------------------------------------------ */

  async register(payload: CustomerRegisterPayload) {
    const exists = await this.customerRepo.exists({ where: { email: payload.email } });
    if (exists) throw badRequest("auth.email_taken");

    const customer = await this.customerRepo.save(
      this.customerRepo.create({
        name: payload.name,
        email: payload.email,
        phone: payload.phone || null,
        password: encrypt(payload.password),
      }),
    );

    return {
      access_token: signCustomerToken(customer.id),
      customer: await this.me(customer.id),
    };
  }

  async customerLogin(payload: CustomerLoginPayload) {
    const customer = await this.customerRepo
      .createQueryBuilder("c")
      .addSelect("c.password")
      .where("c.email = :email", { email: payload.email })
      .getOne();

    if (!customer?.password || !customer.is_active) {
      throw unauthorized("auth.invalid_credentials");
    }
    if (!compare(payload.password, customer.password)) {
      throw unauthorized("auth.invalid_credentials");
    }

    return {
      access_token: signCustomerToken(customer.id),
      customer: await this.me(customer.id),
    };
  }

  async me(id: number) {
    const customer = await this.customerRepo.findOne({ where: { id } });
    if (!customer) throw unauthorized();
    return customer;
  }

  async updateProfile(id: number, payload: UpdateProfilePayload) {
    const customer = await this.me(id);
    if (payload.name !== undefined) customer.name = payload.name;
    if (payload.phone !== undefined) customer.phone = payload.phone || null;
    if (payload.address !== undefined) customer.address = payload.address || null;
    if (payload.city !== undefined) customer.city = payload.city || null;
    return this.customerRepo.save(customer);
  }

  async changePassword(id: number, payload: ChangePasswordPayload) {
    const customer = await this.customerRepo
      .createQueryBuilder("c")
      .addSelect("c.password")
      .where("c.id = :id", { id })
      .getOne();

    if (!customer?.password || !compare(payload.current_password, customer.password)) {
      throw badRequest("auth.wrong_password");
    }

    await this.customerRepo.update(id, { password: encrypt(payload.new_password) });
  }
}
