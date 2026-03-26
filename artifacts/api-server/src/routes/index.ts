import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import casesRouter from "./cases.js";
import dropsRouter from "./drops.js";
import adminRouter from "./admin.js";
import imagesRouter from "./images.js";
import withdrawRouter from "./withdraw.js";
import inventoryRouter from "./inventory.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/cases", casesRouter);
router.use("/drops", dropsRouter);
router.use("/admin", adminRouter);
router.use("/images", imagesRouter);
router.use("/withdraw", withdrawRouter);
router.use("/inventory", inventoryRouter);

export default router;
