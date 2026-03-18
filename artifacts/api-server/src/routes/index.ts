import { Router, type IRouter } from "express";
import healthRouter from "./health";
import alumniRouter from "./alumni";
import adminRouter from "./admin";
import partnersRouter from "./partners";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/alumni", alumniRouter);
router.use("/admin", adminRouter);
router.use("/partners", partnersRouter);

export default router;
