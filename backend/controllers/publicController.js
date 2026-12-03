import db from "../db.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "../uploads");

// Helper to determine units and details for categories
function getCategoryMeta(slug) {
  switch (slug) {
    case "cakes":
      return { title: "منيو أسعار التورت", shortTitle: "تورت عادية", productType: "cake", unit: "فرد" };
    case "two-tier-cakes":
      return { title: "أسعار الكيك الدورين", shortTitle: "تورت دورين", productType: "two-tier-cake", unit: "فرد" };
    case "cake-cupcake-offers":
      return { title: "عروض الكيك والكب كيك", shortTitle: "كيك + كب كيك", productType: "cake-cupcake", unit: "فرد" };
    case "cupcakes":
      return { title: "أسعار الكب كيك", shortTitle: "كب كيك", productType: "cupcakes", unit: "قطعة" };
    case "cake-pops":
      return { title: "أسعار الكيك بوبس", shortTitle: "كيك بوبس", productType: "cake-pops", unit: "قطعة" };
    default:
      return { title: "إضافات أخرى", shortTitle: "إضافات", productType: "addon", unit: "قطعة" };
  }
}

// 1. Get Active Categories
export async function getCategories(req, res) {
  try {
    const [rows] = await db.execute(
      "SELECT category_id, name_ar, name_en, slug, description, image_url FROM categories WHERE is_active = TRUE ORDER BY sort_order"
    );
    return res.json({ success: true, categories: rows });
  } catch (error) {
    console.error("Get Categories Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل التصنيفات." });
  }
}

// 2. Get Dynamic Menu Sections Grouped exactly as React expects
export async function getMenu(req, res) {
  try {
    // A. Fetch active menu items from view
    const [menuRows] = await db.execute("SELECT * FROM view_active_menu");
    
    // B. Fetch active addons for specific sections
    const [addonsRows] = await db.execute("SELECT name_ar FROM addons WHERE is_active = TRUE");
    const addonsList = addonsRows.map(row => row.name_ar);

    // C. Group items by category
    const categoriesMap = new Map();

    menuRows.forEach(row => {
      const slug = row.category_slug;
      if (!categoriesMap.has(slug)) {
        const meta = getCategoryMeta(slug);
        categoriesMap.set(slug, {
          slug,
          title: meta.title,
          shortTitle: meta.shortTitle,
          productType: meta.productType,
          unit: meta.unit,
          includes: row.includes || "",
          items: [],
          addOns: slug === "cake-cupcake-offers" ? addonsList : []
        });
      }

      const category = categoriesMap.get(slug);
      
      // Construct item
      category.items.push({
        id: `db-${row.price_option_id}`,
        product_id: row.product_id,
        price_option_id: row.price_option_id,
        category: slug,
        productType: category.productType,
        name_ar: row.product_name_ar + " — " + (row.persons_count ? `${row.persons_count} فرد` : `${row.pieces_count} قطعة`),
        persons_count: row.persons_count,
        pieces_count: row.pieces_count,
        cupcake_count: row.cupcake_count,
        cakepop_count: row.cakepop_count,
        price: parseFloat(row.price),
        includes: row.includes,
        notes: row.price_option_notes
      });
    });

    const menuSections = Array.from(categoriesMap.values());
    return res.json({ success: true, menuSections });
  } catch (error) {
    console.error("Get Menu Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل منيو الأسعار." });
  }
}

// 3. Get Active Products
export async function getProducts(req, res) {
  try {
    const [rows] = await db.execute("SELECT * FROM products WHERE is_active = TRUE");
    return res.json({ success: true, products: rows });
  } catch (error) {
    console.error("Get Products Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل المنتجات." });
  }
}

// 3b. Get Active Add-ons
export async function getAddons(req, res) {
  try {
    const [rows] = await db.execute(
      "SELECT addon_id, name_ar, name_en, slug, price, description, image_url FROM addons WHERE is_active = TRUE ORDER BY addon_id"
    );
    return res.json({ success: true, addons: rows });
  } catch (error) {
    console.error("Get Addons Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل الإضافات." });
  }
}

// 4. Get Active Gallery
export async function getGallery(req, res) {
  try {
    const [rows] = await db.execute(
      "SELECT image_id AS id, category_id, title_ar AS title, image_url, occasion_type AS occasion, description, is_featured FROM gallery_images WHERE is_active = TRUE ORDER BY created_at DESC"
    );
    return res.json({ success: true, gallery: rows });
  } catch (error) {
    console.error("Get Gallery Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل معرض الصور." });
  }
}

// 4b. Upload Reference Image (Base64 Data URL)
export async function uploadReferenceImage(req, res) {
  const { filename, dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== "string") {
    return res.status(400).json({ success: false, message: "لم يتم إرفاق صورة صالحة." });
  }

  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    return res.status(400).json({ success: false, message: "صيغة الصورة غير مدعومة. يرجى رفع PNG أو JPG أو WEBP." });
  }

  const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > 5 * 1024 * 1024) {
    return res.status(400).json({ success: false, message: "حجم الصورة يتجاوز الحد المسموح (5 ميجابايت)." });
  }

  try {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const safeBase = (filename || "ref")
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 24) || "ref";
    const uniqueName = `${safeBase}-${Date.now()}-${Math.floor(100 + Math.random() * 900)}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, uniqueName), buffer);

    return res.json({ success: true, url: `/uploads/${uniqueName}` });
  } catch (error) {
    console.error("Upload Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء حفظ الصورة المرجعية." });
  }
}

// 4c. Track Order by Order Code
export async function trackOrder(req, res) {
  const orderCode = (req.params.orderCode || "").trim();
  if (!orderCode) {
    return res.status(400).json({ success: false, message: "يرجى إدخال كود الطلب." });
  }

  try {
    const [rows] = await db.execute(
      `SELECT order_id, order_code, customer_name, occasion_type, event_date, delivery_type,
              status, estimated_price, final_price, cake_flavor, filling, theme, created_at, updated_at
       FROM view_order_details
       WHERE UPPER(order_code) = UPPER(?) LIMIT 1`,
      [orderCode]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "لم يتم العثور على طلب بهذا الكود. تأكدي من كتابة الكود بشكل صحيح." });
    }

    const order = rows[0];
    const [addons] = await db.execute(
      "SELECT oa.quantity, oa.unit_price, oa.total_price, a.name_ar FROM order_addons oa JOIN addons a ON oa.addon_id = a.addon_id WHERE oa.order_id = ?",
      [order.order_id]
    );
    const [history] = await db.execute(
      "SELECT old_status, new_status, note, changed_at FROM order_status_history WHERE order_id = ? ORDER BY changed_at ASC",
      [order.order_id]
    );

    return res.json({ success: true, order: { ...order, addons, history } });
  } catch (error) {
    console.error("Track Order Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء البحث عن الطلب." });
  }
}

// 5. Submit Order (Using direct SQL query inside a transaction for bulletproof reliability)
export async function submitOrder(req, res) {
  const {
    name,
    phone,
    email,
    address,
    occasion,
    productType,
    quantity, // Can be text or numeric
    deliveryType,
    preferredDate,
    flavor,
    filling,
    theme,
    notes,
    price,
    referenceImage,
    addons // Optional array: [{ addon_id, quantity }]
  } = req.body;

  if (!name || !phone || !occasion || !preferredDate) {
    return res.status(400).json({ success: false, message: "يرجى ملء جميع البيانات الأساسية للطلب." });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // A. Create or lookup customer
    let [customers] = await conn.execute("SELECT customer_id FROM customers WHERE phone = ? LIMIT 1", [phone]);
    let customerId;

    if (customers.length === 0) {
      const [insertResult] = await conn.execute(
        "INSERT INTO customers (full_name, phone, email, address) VALUES (?, ?, ?, ?)",
        [name, phone, email || null, address || null]
      );
      customerId = insertResult.insertId;
    } else {
      customerId = customers[0].customer_id;
      // Proactively update name or address if provided
      await conn.execute(
        "UPDATE customers SET full_name = ?, address = IFNULL(?, address) WHERE customer_id = ?",
        [name, address || null, customerId]
      );
    }

    // B. Generate unique order code
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(100 + Math.random() * 900);
    const orderCode = `RC-${timestamp}-${random}`;

    // C. Map frontend productType to database product_id & price_option_id
    let dbProductId = null;
    let dbPriceOptionId = null;

    // Find the product id matching this slug
    let mappedSlug = "birthday-cake";
    if (productType === "two-tier-cake") mappedSlug = "two-tier-cake";
    else if (productType === "cake-cupcake") mappedSlug = "cake-cupcake-offer";
    else if (productType === "cupcakes") mappedSlug = "custom-cupcakes";
    else if (productType === "cake-pops") mappedSlug = "custom-cake-pops";

    const [products] = await conn.execute("SELECT product_id FROM products WHERE slug = ? LIMIT 1", [mappedSlug]);
    if (products.length > 0) {
      dbProductId = products[0].product_id;
    }

    // Try to find the exact price option
    if (dbProductId && !isNaN(quantity)) {
      const numericQty = parseInt(quantity, 10);
      const [priceOptions] = await conn.execute(
        "SELECT price_option_id FROM price_options WHERE product_id = ? AND (persons_count = ? OR pieces_count = ?) LIMIT 1",
        [dbProductId, numericQty, numericQty]
      );
      if (priceOptions.length > 0) {
        dbPriceOptionId = priceOptions[0].price_option_id;
      }
    }

    // D. Compute add-ons total & insert order
    let addonsTotal = 0;
    const verifiedAddons = [];
    if (Array.isArray(addons) && addons.length > 0) {
      for (const item of addons) {
        const addonId = parseInt(item.addon_id, 10);
        const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
        if (!addonId) continue;
        const [addonRows] = await conn.execute(
          "SELECT addon_id, price FROM addons WHERE addon_id = ? AND is_active = TRUE LIMIT 1",
          [addonId]
        );
        if (addonRows.length > 0) {
          const unitPrice = parseFloat(addonRows[0].price) || 0;
          const totalPrice = unitPrice * qty;
          addonsTotal += totalPrice;
          verifiedAddons.push({ addonId, qty, unitPrice, totalPrice });
        }
      }
    }

    const deliveryMethod = deliveryType === "توصيل" ? "delivery" : "pickup";
    const basePrice = price ? parseFloat(price) : 0;
    const estimatedPrice = basePrice + addonsTotal;

    const [orderInsert] = await conn.execute(
      "INSERT INTO orders (customer_id, order_code, occasion_type, event_date, delivery_type, delivery_address, status, estimated_price, final_price, notes) VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?)",
      [customerId, orderCode, occasion, preferredDate, deliveryMethod, address || "", estimatedPrice, estimatedPrice, notes || ""]
    );
    const orderId = orderInsert.insertId;

    // E. Insert into order_items
    if (dbProductId) {
      await conn.execute(
        "INSERT INTO order_items (order_id, product_id, price_option_id, quantity, unit_price, total_price) VALUES (?, ?, ?, 1, ?, ?)",
        [orderId, dbProductId, dbPriceOptionId || null, basePrice, basePrice]
      );
    }

    // E2. Insert into order_addons
    for (const addon of verifiedAddons) {
      await conn.execute(
        "INSERT INTO order_addons (order_id, addon_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)",
        [orderId, addon.addonId, addon.qty, addon.unitPrice, addon.totalPrice]
      );
    }

    // F. Insert into order_customizations
    await conn.execute(
      "INSERT INTO order_customizations (order_id, cake_flavor, filling, theme, design_description, printing_required, reference_image_url) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [orderId, flavor || "حسب المتاح", filling || "حسب الطلب", theme, notes || "", true, referenceImage || ""]
    );

    await conn.commit();

    return res.json({
      success: true,
      message: "تم تسجيل طلبك بنجاح!",
      order: {
        id: orderCode,
        name,
        phone,
        productLabel: productType === "cake" ? "تورتة" : (productType === "two-tier-cake" ? "تورتة دورين" : "كب كيك/عرض"),
        quantityLabel: `${quantity}`,
        deliveryType,
        address: address || "",
        preferredDate,
        price: estimatedPrice,
        status: "قيد الانتظار"
      }
    });
  } catch (error) {
    await conn.rollback();
    console.error("Submit Order Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تسجيل الطلب في قاعدة البيانات." });
  } finally {
    conn.release();
  }
}

// 6. Submit Contact Message
export async function submitContact(req, res) {
  const { name, phone, email, message } = req.body;

  if (!name || !message) {
    return res.status(400).json({ success: false, message: "يرجى إدخال الاسم والرسالة لإرسال الاستفسار." });
  }

  try {
    await db.execute(
      "INSERT INTO contact_messages (full_name, phone, email, message) VALUES (?, ?, ?, ?)",
      [name, phone || null, email || null, message]
    );
    return res.json({ success: true, message: "تم إرسال رسالتك بنجاح! سنقوم بالرد عليكِ في أقرب وقت." });
  } catch (error) {
    console.error("Submit Contact Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء إرسال الرسالة." });
  }
}
