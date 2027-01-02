
import { Router } from "express";

import adminRoutes from "../modules/admin/routes/admin.route.js";
import bottleRoutes from "../modules/bottle/routes/bottle.route.js";

const router = Router();

router.use("/admin", adminRoutes);
router.use("/bottles", bottleRoutes);

export default router;
