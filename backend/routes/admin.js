import express from "express";
import { loginAdmin } from "../controllers/authController.js";
import { 
  getAdminOrders, getAdminOrderById, updateOrderStatus, updateOrderDetails, bulkUpdateOrderStatus, deleteOrder, getDashboardStats,
  getAdminCategories, createCategory, updateCategory, deleteCategory,
  getAdminProducts, createProduct, updateProduct, deleteProduct,
  getAdminPriceOptions, createPriceOption, updatePriceOption, deletePriceOption,
  getAdminGalleryImages, createGalleryImage, updateGalleryImage, deleteGalleryImage,
  getAdminAddons, createAddon, updateAddon, deleteAddon,
  getContactMessages, markMessageRead, deleteMessage, getCustomers,
  getAdminUsers, createAdminUser, deleteAdminUser, changeAdminPassword
} from "../controllers/adminController.js";
import { authenticateAdmin } from "../middleware/auth.js";

const router = express.Router();

// 1. Authentication
router.post("/login", loginAdmin);

// ==========================================
// SECURE ADMIN ROUTES (Requires JWT authentication)
// ==========================================
router.use(authenticateAdmin);

// A. Stats & Board
router.get("/dashboard-stats", getDashboardStats);

// B. Orders management
router.get("/orders", getAdminOrders);
router.patch("/orders/bulk-status", bulkUpdateOrderStatus);
router.get("/orders/:id", getAdminOrderById);
router.put("/orders/:id", updateOrderDetails);
router.patch("/orders/:id/status", updateOrderStatus);
router.delete("/orders/:id", deleteOrder);

// C. Categories CRUD
router.get("/categories", getAdminCategories);
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

// D. Products CRUD
router.get("/products", getAdminProducts);
router.post("/products", createProduct);
router.put("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);

// E. Price Options CRUD
router.get("/price-options", getAdminPriceOptions);
router.post("/price-options", createPriceOption);
router.put("/price-options/:id", updatePriceOption);
router.delete("/price-options/:id", deletePriceOption);

// F. Gallery CRUD
router.get("/gallery", getAdminGalleryImages);
router.post("/gallery", createGalleryImage);
router.put("/gallery/:id", updateGalleryImage);
router.delete("/gallery/:id", deleteGalleryImage);

// G. Add-ons CRUD
router.get("/addons", getAdminAddons);
router.post("/addons", createAddon);
router.put("/addons/:id", updateAddon);
router.delete("/addons/:id", deleteAddon);

// H. Contact Messages
router.get("/messages", getContactMessages);
router.patch("/messages/:id/read", markMessageRead);
router.delete("/messages/:id", deleteMessage);

// I. Customers Info
router.get("/customers", getCustomers);

// J. Admin Users & Password Management
router.get("/admins", getAdminUsers);
router.post("/admins", createAdminUser);
router.delete("/admins/:id", deleteAdminUser);
router.patch("/change-password", changeAdminPassword);

export default router;
