import { DataSource } from "typeorm";
import { Admin } from "~/app/entity/admin.entity";
import { encrypt } from "~/common/helper/hash";

export default {
  name: "CreateAdmin",
  async run(db: DataSource) {
    await db.getRepository(Admin).save({
      username: process.env.SEED_ADMIN_USERNAME || "admin",
      name: "Admin",
      password: encrypt(process.env.SEED_ADMIN_PASSWORD || "admin123"),
      is_super: true,
    });
  },
};
