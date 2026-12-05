import { db } from "~/database/postgres";
import { badRequest, notFound } from "response";
import { Admin } from "../entity/admin.entity";
import { CreateAdminPayload, UpdateAdminPayload } from "../dto/admin.dto";
import { encrypt } from "~/common/helper/hash";

export class AdminUserService {
  private repo = db.getRepository(Admin);

  list() {
    return this.repo.createQueryBuilder("a").orderBy("a.id", "ASC").getMany();
  }

  async create(payload: CreateAdminPayload) {
    const exists = await this.repo.exists({ where: { username: payload.username } });
    if (exists) throw badRequest("admin.username_taken");

    const admin = await this.repo.save(
      this.repo.create({
        username: payload.username,
        name: payload.name || null,
        password: encrypt(payload.password),
        is_super: !!payload.is_super,
      }),
    );
    return (await this.repo.findOne({ where: { id: admin.id } }))!;
  }

  async update(id: number, payload: UpdateAdminPayload, actor: Admin) {
    const admin = await this.repo.findOne({ where: { id } });
    if (!admin) throw notFound();

    if (id === actor.id && (payload.is_active === false || payload.is_super === false)) {
      throw badRequest("admin.cannot_demote_self");
    }

    if (payload.name !== undefined) admin.name = payload.name || null;
    if (payload.is_super !== undefined) admin.is_super = payload.is_super;
    if (payload.is_active !== undefined) admin.is_active = payload.is_active;
    if (payload.password) admin.password = encrypt(payload.password);

    await this.repo.save(admin);
    return (await this.repo.findOne({ where: { id } }))!;
  }

  async remove(id: number, actor: Admin) {
    if (id === actor.id) throw badRequest("admin.cannot_delete_self");
    const admin = await this.repo.findOne({ where: { id } });
    if (!admin) throw notFound();
    await this.repo.remove(admin);
  }
}
