import db from "../db.js";
import bcrypt from "bcryptjs";

// ==========================================
// ORDERS MANAGEMENT
// ==========================================

export async function getAdminOrders(req, res) {
  try {
    const [rows] = await db.execute("SELECT * FROM view_admin_order_summary");
    return res.json({ success: true, orders: rows });
  } catch (error) {
    console.error("Get Admin Orders Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل الطلبات." });
  }
}

export async function getAdminOrderById(req, res) {
  const { id } = req.params;
  try {
    const [rows] = await db.execute("SELECT * FROM view_order_details WHERE order_id = ? OR order_code = ? LIMIT 1", [id, id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "الطلب غير موجود." });
    }
    
    const order = rows[0];
    
    // Fetch items
    const [items] = await db.execute(
      "SELECT oi.*, p.name_ar AS product_name FROM order_items oi LEFT JOIN products p ON oi.product_id = p.product_id WHERE oi.order_id = ?",
      [order.order_id]
    );

    // Fetch add-ons
    const [addons] = await db.execute(
      "SELECT oa.*, a.name_ar AS addon_name FROM order_addons oa LEFT JOIN addons a ON oa.addon_id = a.addon_id WHERE oa.order_id = ?",
      [order.order_id]
    );

    // Fetch history logs
    const [history] = await db.execute(
      "SELECT h.*, a.full_name AS admin_name FROM order_status_history h LEFT JOIN admins a ON h.changed_by_admin_id = a.admin_id WHERE h.order_id = ? ORDER BY h.changed_at DESC",
      [order.order_id]
    );

    return res.json({ success: true, order: { ...order, items, addons, history } });
  } catch (error) {
    console.error("Get Order Details Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل تفاصيل الطلب." });
  }
}

export async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { status, note } = req.body;
  const adminId = req.admin.admin_id;

  if (!status) {
    return res.status(400).json({ success: false, message: "يرجى تحديد حالة الطلب الجديدة." });
  }

  try {
    // We can call the stored procedure!
    await db.execute("CALL update_order_status(?, ?, ?, ?)", [id, status, adminId, note || "Status updated manually."]);
    return res.json({ success: true, message: "تم تحديث حالة الطلب بنجاح!" });
  } catch (error) {
    console.error("Update Status Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحديث حالة الطلب." });
  }
}

export async function updateOrderDetails(req, res) {
  const { id } = req.params;
  const { final_price, notes, delivery_address, event_date } = req.body;

  try {
    const [result] = await db.execute(
      `UPDATE orders
       SET final_price = ?, notes = ?, delivery_address = ?, event_date = IFNULL(?, event_date)
       WHERE order_id = ?`,
      [
        final_price !== undefined && final_price !== "" ? parseFloat(final_price) : null,
        notes || "",
        delivery_address || "",
        event_date || null,
        id
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "الطلب غير موجود." });
    }
    return res.json({ success: true, message: "تم تحديث بيانات الطلب بنجاح!" });
  } catch (error) {
    console.error("Update Order Details Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحديث بيانات الطلب." });
  }
}

export async function bulkUpdateOrderStatus(req, res) {
  const { orderIds, status, note } = req.body;
  const adminId = req.admin.admin_id;

  if (!Array.isArray(orderIds) || orderIds.length === 0 || !status) {
    return res.status(400).json({ success: false, message: "يرجى تحديد الطلبات والحالة الجديدة." });
  }

  try {
    for (const orderId of orderIds) {
      await db.execute("CALL update_order_status(?, ?, ?, ?)", [orderId, status, adminId, note || "Bulk status update"]);
    }
    return res.json({ success: true, message: `تم تحديث حالة ${orderIds.length} طلبات بنجاح!` });
  } catch (error) {
    console.error("Bulk Update Status Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء التحديث الجماعي للطلبات." });
  }
}

export async function deleteOrder(req, res) {
  const { id } = req.params;
  try {
    const [result] = await db.execute("DELETE FROM orders WHERE order_id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "الطلب غير موجود." });
    }
    return res.json({ success: true, message: "تم حذف الطلب بنجاح!" });
  } catch (error) {
    console.error("Delete Order Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء حذف الطلب." });
  }
}

// ==========================================
// DASHBOARD STATS
// ==========================================

export async function getDashboardStats(req, res) {
  try {
    const [orders] = await db.execute("SELECT status, final_price, estimated_price, created_at FROM orders");
    
    const total = orders.length;
    const pending = orders.filter(o => o.status === "Pending").length;
    const confirmed = orders.filter(o => o.status === "Confirmed").length;
    const preparing = orders.filter(o => o.status === "In Progress").length;
    const ready = orders.filter(o => o.status === "Ready").length;
    const delivered = orders.filter(o => o.status === "Delivered").length;
    const cancelled = orders.filter(o => o.status === "Cancelled").length;
    const completed = ready + delivered;
    
    const revenue = orders
      .filter(o => o.status === "Delivered")
      .reduce((sum, o) => sum + (parseFloat(o.final_price || o.estimated_price) || 0), 0);

    const expectedRevenue = orders
      .filter(o => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (parseFloat(o.final_price || o.estimated_price) || 0), 0);

    const statusBreakdown = [
      { key: "Pending", label: "قيد الانتظار", count: pending, color: "#f59e0b" },
      { key: "Confirmed", label: "مؤكد", count: confirmed, color: "#3b82f6" },
      { key: "In Progress", label: "قيد التجهيز", count: preparing, color: "#8b5cf6" },
      { key: "Ready", label: "جاهز للاستلام", count: ready, color: "#06b6d4" },
      { key: "Delivered", label: "تم التسليم", count: delivered, color: "#10b981" },
      { key: "Cancelled", label: "ملغي", count: cancelled, color: "#ef4444" }
    ];

    const [recentMessages] = await db.execute("SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 5");

    return res.json({
      success: true,
      stats: { total, pending, preparing, completed, revenue, expectedRevenue, statusBreakdown },
      recentMessages
    });
  } catch (error) {
    console.error("Get Dashboard Stats Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل إحصائيات لوحة الإشراف." });
  }
}

// ==========================================
// CATEGORIES CRUD
// ==========================================

export async function getAdminCategories(req, res) {
  try {
    const [rows] = await db.execute("SELECT * FROM categories ORDER BY sort_order");
    return res.json({ success: true, categories: rows });
  } catch (error) {
    console.error("CRUD Categories Get Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحميل التصنيفات." });
  }
}

export async function createCategory(req, res) {
  const { name_ar, name_en, slug, description, image_url, sort_order, is_active } = req.body;
  try {
    await db.execute(
      "INSERT INTO categories (name_ar, name_en, slug, description, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [name_ar, name_en, slug, description || "", image_url || "", sort_order || 0, is_active !== false]
    );
    return res.json({ success: true, message: "تم إضافة التصنيف بنجاح!" });
  } catch (error) {
    console.error("CRUD Categories Create Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في إضافة التصنيف." });
  }
}

export async function updateCategory(req, res) {
  const { id } = req.params;
  const { name_ar, name_en, slug, description, image_url, sort_order, is_active } = req.body;
  try {
    await db.execute(
      "UPDATE categories SET name_ar = ?, name_en = ?, slug = ?, description = ?, image_url = ?, sort_order = ?, is_active = ? WHERE category_id = ?",
      [name_ar, name_en, slug, description || "", image_url || "", sort_order || 0, is_active, id]
    );
    return res.json({ success: true, message: "تم تحديث التصنيف بنجاح!" });
  } catch (error) {
    console.error("CRUD Categories Update Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحديث التصنيف." });
  }
}

export async function deleteCategory(req, res) {
  const { id } = req.params;
  try {
    await db.execute("DELETE FROM categories WHERE category_id = ?", [id]);
    return res.json({ success: true, message: "تم حذف التصنيف بنجاح!" });
  } catch (error) {
    console.error("CRUD Categories Delete Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في حذف التصنيف." });
  }
}

// ==========================================
// PRODUCTS CRUD
// ==========================================

export async function getAdminProducts(req, res) {
  try {
    const [rows] = await db.execute(
      "SELECT p.*, c.name_ar AS category_name FROM products p JOIN categories c ON p.category_id = c.category_id ORDER BY p.product_id DESC"
    );
    return res.json({ success: true, products: rows });
  } catch (error) {
    console.error("CRUD Products Get Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحميل المنتجات." });
  }
}

export async function createProduct(req, res) {
  const { category_id, name_ar, name_en, slug, description, base_type, image_url, is_active } = req.body;
  try {
    await db.execute(
      "INSERT INTO products (category_id, name_ar, name_en, slug, description, base_type, image_url, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [category_id, name_ar, name_en || "", slug, description || "", base_type || "cake", image_url || "", is_active !== false]
    );
    return res.json({ success: true, message: "تم إضافة المنتج بنجاح!" });
  } catch (error) {
    console.error("CRUD Products Create Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في إضافة المنتج." });
  }
}

export async function updateProduct(req, res) {
  const { id } = req.params;
  const { category_id, name_ar, name_en, slug, description, base_type, image_url, is_active } = req.body;
  try {
    await db.execute(
      "UPDATE products SET category_id = ?, name_ar = ?, name_en = ?, slug = ?, description = ?, base_type = ?, image_url = ?, is_active = ? WHERE product_id = ?",
      [category_id, name_ar, name_en || "", slug, description || "", base_type, image_url || "", is_active, id]
    );
    return res.json({ success: true, message: "تم تحديث المنتج بنجاح!" });
  } catch (error) {
    console.error("CRUD Products Update Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحديث المنتج." });
  }
}

export async function deleteProduct(req, res) {
  const { id } = req.params;
  try {
    await db.execute("DELETE FROM products WHERE product_id = ?", [id]);
    return res.json({ success: true, message: "تم حذف المنتج بنجاح!" });
  } catch (error) {
    console.error("CRUD Products Delete Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في حذف المنتج." });
  }
}

// ==========================================
// PRICE OPTIONS CRUD
// ==========================================

export async function getAdminPriceOptions(req, res) {
  try {
    const [rows] = await db.execute(
      "SELECT po.*, p.name_ar AS product_name FROM price_options po JOIN products p ON po.product_id = p.product_id ORDER BY po.price"
    );
    return res.json({ success: true, priceOptions: rows });
  } catch (error) {
    console.error("CRUD Price Options Get Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحميل تفاصيل الأسعار." });
  }
}

export async function createPriceOption(req, res) {
  const { product_id, persons_count, pieces_count, cupcake_count, cakepop_count, price, includes, notes, is_active } = req.body;
  try {
    await db.execute(
      "INSERT INTO price_options (product_id, persons_count, pieces_count, cupcake_count, cakepop_count, price, includes, notes, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        product_id, 
        persons_count || null, 
        pieces_count || null, 
        cupcake_count || null, 
        cakepop_count || null, 
        price, 
        includes || "", 
        notes || "", 
        is_active !== false
      ]
    );
    return res.json({ success: true, message: "تم إضافة خيار السعر بنجاح!" });
  } catch (error) {
    console.error("CRUD Price Options Create Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في إضافة خيار السعر." });
  }
}

export async function updatePriceOption(req, res) {
  const { id } = req.params;
  const { product_id, persons_count, pieces_count, cupcake_count, cakepop_count, price, includes, notes, is_active } = req.body;
  try {
    await db.execute(
      "UPDATE price_options SET product_id = ?, persons_count = ?, pieces_count = ?, cupcake_count = ?, cakepop_count = ?, price = ?, includes = ?, notes = ?, is_active = ? WHERE price_option_id = ?",
      [
        product_id, 
        persons_count || null, 
        pieces_count || null, 
        cupcake_count || null, 
        cakepop_count || null, 
        price, 
        includes || "", 
        notes || "", 
        is_active,
        id
      ]
    );
    return res.json({ success: true, message: "تم تحديث خيار السعر بنجاح!" });
  } catch (error) {
    console.error("CRUD Price Options Update Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحديث خيار السعر." });
  }
}

export async function deletePriceOption(req, res) {
  const { id } = req.params;
  try {
    await db.execute("DELETE FROM price_options WHERE price_option_id = ?", [id]);
    return res.json({ success: true, message: "تم حذف خيار السعر بنجاح!" });
  } catch (error) {
    console.error("CRUD Price Options Delete Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في حذف خيار السعر." });
  }
}

// ==========================================
// GALLERY IMAGES CRUD
// ==========================================

export async function getAdminGalleryImages(req, res) {
  try {
    const [rows] = await db.execute(
      "SELECT g.*, c.name_ar AS category_name FROM gallery_images g LEFT JOIN categories c ON g.category_id = c.category_id ORDER BY g.image_id DESC"
    );
    return res.json({ success: true, galleryImages: rows });
  } catch (error) {
    console.error("CRUD Gallery Images Get Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحميل معرض الصور." });
  }
}

export async function createGalleryImage(req, res) {
  const { category_id, title_ar, title_en, image_url, occasion_type, description, is_featured, is_active } = req.body;
  try {
    await db.execute(
      "INSERT INTO gallery_images (category_id, title_ar, title_en, image_url, occasion_type, description, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        category_id || null,
        title_ar,
        title_en || "",
        image_url,
        occasion_type || "",
        description || "",
        is_featured === true,
        is_active !== false
      ]
    );
    return res.json({ success: true, message: "تم إضافة الصورة بنجاح!" });
  } catch (error) {
    console.error("CRUD Gallery Create Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في إضافة الصورة لمعرض الصور." });
  }
}

export async function updateGalleryImage(req, res) {
  const { id } = req.params;
  const { category_id, title_ar, title_en, image_url, occasion_type, description, is_featured, is_active } = req.body;
  try {
    await db.execute(
      "UPDATE gallery_images SET category_id = ?, title_ar = ?, title_en = ?, image_url = ?, occasion_type = ?, description = ?, is_featured = ?, is_active = ? WHERE image_id = ?",
      [
        category_id || null,
        title_ar,
        title_en || "",
        image_url,
        occasion_type || "",
        description || "",
        is_featured === true,
        is_active,
        id
      ]
    );
    return res.json({ success: true, message: "تم تحديث الصورة بنجاح!" });
  } catch (error) {
    console.error("CRUD Gallery Update Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحديث تفاصيل الصورة المعرضية." });
  }
}

export async function deleteGalleryImage(req, res) {
  const { id } = req.params;
  try {
    await db.execute("DELETE FROM gallery_images WHERE image_id = ?", [id]);
    return res.json({ success: true, message: "تم حذف الصورة بنجاح!" });
  } catch (error) {
    console.error("CRUD Gallery Delete Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في حذف الصورة من المعرض." });
  }
}

// ==========================================
// ADDONS CRUD
// ==========================================

export async function getAdminAddons(req, res) {
  try {
    const [rows] = await db.execute("SELECT * FROM addons ORDER BY addon_id DESC");
    return res.json({ success: true, addons: rows });
  } catch (error) {
    console.error("CRUD Addons Get Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحميل الإضافات." });
  }
}

export async function createAddon(req, res) {
  const { name_ar, name_en, slug, price, description, image_url, is_active } = req.body;
  try {
    await db.execute(
      "INSERT INTO addons (name_ar, name_en, slug, price, description, image_url, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [name_ar, name_en || "", slug, price || 0, description || "", image_url || "", is_active !== false]
    );
    return res.json({ success: true, message: "تم إضافة الإضافة بنجاح!" });
  } catch (error) {
    console.error("CRUD Addons Create Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في إضافة الإضافة." });
  }
}

export async function updateAddon(req, res) {
  const { id } = req.params;
  const { name_ar, name_en, slug, price, description, image_url, is_active } = req.body;
  try {
    await db.execute(
      "UPDATE addons SET name_ar = ?, name_en = ?, slug = ?, price = ?, description = ?, image_url = ?, is_active = ? WHERE addon_id = ?",
      [name_ar, name_en || "", slug, price || 0, description || "", image_url || "", is_active, id]
    );
    return res.json({ success: true, message: "تم تحديث الإضافة بنجاح!" });
  } catch (error) {
    console.error("CRUD Addons Update Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحديث الإضافة." });
  }
}

export async function deleteAddon(req, res) {
  const { id } = req.params;
  try {
    await db.execute("DELETE FROM addons WHERE addon_id = ?", [id]);
    return res.json({ success: true, message: "تم حذف الإضافة بنجاح!" });
  } catch (error) {
    console.error("CRUD Addons Delete Error:", error);
    return res.status(500).json({ success: false, message: "خطأ في حذف الإضافة." });
  }
}

// ==========================================
// CONTACT MESSAGES
// ==========================================

export async function getContactMessages(req, res) {
  try {
    const [rows] = await db.execute("SELECT * FROM contact_messages ORDER BY created_at DESC");
    return res.json({ success: true, messages: rows });
  } catch (error) {
    console.error("Get Contact Messages Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل الرسائل الاستفسارية." });
  }
}

export async function markMessageRead(req, res) {
  const { id } = req.params;
  try {
    await db.execute("UPDATE contact_messages SET is_read = TRUE WHERE message_id = ?", [id]);
    return res.json({ success: true, message: "تم تحديد الرسالة كمقروءة." });
  } catch (error) {
    console.error("Read Message Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ في تحديث حالة الرسالة." });
  }
}

export async function deleteMessage(req, res) {
  const { id } = req.params;
  try {
    await db.execute("DELETE FROM contact_messages WHERE message_id = ?", [id]);
    return res.json({ success: true, message: "تم حذف الرسالة بنجاح!" });
  } catch (error) {
    console.error("Delete Message Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ في حذف الرسالة." });
  }
}

// ==========================================
// CUSTOMERS LIST
// ==========================================

export async function getCustomers(req, res) {
  try {
    const [rows] = await db.execute("SELECT * FROM view_customer_orders ORDER BY total_orders DESC");
    return res.json({ success: true, customers: rows });
  } catch (error) {
    console.error("Get Customers Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل قائمة العملاء." });
  }
}

// ==========================================
// ADMIN USERS & PASSWORD MANAGEMENT
// ==========================================

export async function getAdminUsers(req, res) {
  try {
    const [rows] = await db.execute(
      "SELECT admin_id, full_name, email, role, created_at FROM admins ORDER BY admin_id ASC"
    );
    return res.json({ success: true, admins: rows });
  } catch (error) {
    console.error("Get Admins Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل قائمة المشرفين." });
  }
}

export async function createAdminUser(req, res) {
  if (req.admin.role !== "super_admin") {
    return res.status(403).json({ success: false, message: "هذه الصلاحية متاحة للمشرف العام فقط." });
  }
  const { full_name, email, password, role } = req.body;
  if (!full_name || !email || !password) {
    return res.status(400).json({ success: false, message: "يرجى إدخال الاسم والبريد الإلكتروني وكلمة المرور." });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل." });
  }

  try {
    const [existing] = await db.execute("SELECT admin_id FROM admins WHERE email = ? LIMIT 1", [email.trim()]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: "هذا البريد الإلكتروني مسجل لمشرف آخر بالفعل." });
    }
    const hash = await bcrypt.hash(password, 10);
    const assignedRole = role === "super_admin" ? "super_admin" : "admin";
    await db.execute(
      "INSERT INTO admins (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [full_name.trim(), email.trim(), hash, assignedRole]
    );
    return res.status(201).json({ success: true, message: "تم إضافة المشرف بنجاح!" });
  } catch (error) {
    console.error("Create Admin Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء إضافة المشرف." });
  }
}

export async function deleteAdminUser(req, res) {
  if (req.admin.role !== "super_admin") {
    return res.status(403).json({ success: false, message: "هذه الصلاحية متاحة للمشرف العام فقط." });
  }
  const targetId = parseInt(req.params.id, 10);
  if (targetId === req.admin.admin_id) {
    return res.status(400).json({ success: false, message: "لا يمكنك حذف حسابك الشخصي أثناء تسجيل الدخول." });
  }
  try {
    await db.execute("DELETE FROM admins WHERE admin_id = ?", [targetId]);
    return res.json({ success: true, message: "تم حذف المشرف بنجاح!" });
  } catch (error) {
    console.error("Delete Admin Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء حذف المشرف." });
  }
}

export async function changeAdminPassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: "يرجى إدخال كلمة المرور الحالية وكلمة مرور جديدة (6 أحرف على الأقل)." });
  }
  try {
    const [rows] = await db.execute("SELECT password_hash FROM admins WHERE admin_id = ? LIMIT 1", [req.admin.admin_id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "الحساب غير موجود." });
    }
    const valid = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: "كلمة المرور الحالية غير صحيحة." });
    }
    const newHash = await bcrypt.hash(newPassword, 10);
    await db.execute("UPDATE admins SET password_hash = ? WHERE admin_id = ?", [newHash, req.admin.admin_id]);
    return res.json({ success: true, message: "تم تغيير كلمة المرور بنجاح!" });
  } catch (error) {
    console.error("Change Admin Password Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تغيير كلمة المرور." });
  }
}
