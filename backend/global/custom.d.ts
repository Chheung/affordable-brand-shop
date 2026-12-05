import { Admin } from "~/app/entity/admin.entity";
import { Customer } from "~/app/entity/customer.entity";

declare global {
  namespace Express {
    interface Request {
      admin: Admin;
      customer?: Customer;
    }
  }
}
