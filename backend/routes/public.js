import express from "express";
import { 
  getCategories, getMenu, getProducts, getAddons, getGallery,
  submitOrder, trackOrder, uploadReferenceImage, submitContact 
} from "../controllers/publicController.js";
import { rateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.get("/categories", getCategories);
router.get("/menu", getMenu);
router.get("/products", getProducts);
router.get("/addons", getAddons);
router.get("/gallery", getGallery);
router.get("/orders/track/:orderCode", trackOrder);

// Secure public form submittals with spam rate limiting
router.post("/upload", rateLimiter(15, 60000), uploadReferenceImage);
router.post("/orders", rateLimiter(10, 60000), submitOrder);
router.post("/contact", rateLimiter(10, 60000), submitContact);

export default router;
