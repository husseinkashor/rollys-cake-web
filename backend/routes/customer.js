import express from "express";
import {
  registerCustomer,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
  getCustomerOrders
} from "../controllers/customerAuthController.js";
import { authenticateCustomer } from "../middleware/auth.js";
import { rateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.post("/register", rateLimiter(10, 60000), registerCustomer);
router.post("/login", rateLimiter(15, 60000), loginCustomer);

router.get("/me", authenticateCustomer, getCustomerProfile);
router.put("/me", authenticateCustomer, updateCustomerProfile);
router.get("/orders", authenticateCustomer, getCustomerOrders);

export default router;
