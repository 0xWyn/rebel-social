import express from "express";
import {
    getNotifications,
    getUnreadNotifications,
    readNotifications,
} from "../controllers/notificationController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, getNotifications);
router.get("/new", protect, getUnreadNotifications);
router.patch("/read", protect, readNotifications);

export default router;
