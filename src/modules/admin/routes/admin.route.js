import { Router } from "express";

import {
  adminLogin,
  getAdminProfile,
  adminLogout,
} from "../controllers/admin.controller.js";

import { adminLoginSchema } from "../validations/admin.validation.js";
import validate from "../../../middlewares/validate.js";
import protectAdmin from "../../../middlewares/auth.js";

const router = Router();

router.post("/login", validate(adminLoginSchema), adminLogin);
router.get("/profile", protectAdmin, getAdminProfile);
router.post("/logout", protectAdmin, adminLogout);

export default router;
