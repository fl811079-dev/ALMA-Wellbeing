import { Router, type IRouter } from "express";
import healthRouter from "./health";
import geminiRouter from "./gemini";
import dbStatusRouter from "./db-status";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dbStatusRouter);
router.use("/gemini", geminiRouter);

export default router;
