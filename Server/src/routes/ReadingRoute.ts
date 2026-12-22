import { Router } from "express";
import {
  listReadings,
  saveReading,
  deleteReading,
  reports,
} from "../controller/ReadingController.js";
import { requireLogin } from "../middleware/Auth.js";
const router = Router();
router.use(requireLogin);
router.get("/readings", listReadings);
router.post("/readings", saveReading);
router.put("/readings/:id", saveReading);
router.delete("/readings/:id", deleteReading);
router.get("/reports", reports);
export default router;
