import db from "../db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const getSecret = () => process.env.JWT_SECRET || "super_secret_jwt_key_for_rollys_cake_123!";

function signCustomerToken(customer) {
  return jwt.sign(
    { type: "customer", customer_id: customer.customer_id, full_name: customer.full_name },
    getSecret(),
    { expiresIn: "7d" }
  );
}

function sanitizeCustomer(row) {
  return {
    customer_id: row.customer_id,
    full_name: row.full_name,
    phone: row.phone,
    email: row.email || "",
    address: row.address || "",
    created_at: row.created_at
  };
}

export async function registerCustomer(req, res) {
  const { full_name, phone, email, address, password } = req.body;

  if (!full_name || !phone || !password) {
    return res.status(400).json({ success: false, message: "يرجى إدخال الاسم ورقم الموبايل وكلمة المرور." });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل." });
  }

  const cleanPhone = phone.trim();
  const cleanEmail = email ? email.trim().toLowerCase() : null;

  try {
    const [existing] = await db.execute(
      cleanEmail
        ? "SELECT * FROM customers WHERE phone = ? OR email = ? LIMIT 1"
        : "SELECT * FROM customers WHERE phone = ? LIMIT 1",
      cleanEmail ? [cleanPhone, cleanEmail] : [cleanPhone]
    );

    const passwordHash = await bcrypt.hash(password, 10);
    let customerId;

    if (existing.length > 0) {
      if (existing[0].password_hash) {
        return res.status(409).json({
          success: false,
          message: "يوجد حساب مسجل بهذا الرقم أو البريد الإلكتروني بالفعل. يمكنكِ تسجيل الدخول."
        });
      }
      // Upgrade guest customer record to registered account so past orders are preserved
      customerId = existing[0].customer_id;
      await db.execute(
        "UPDATE customers SET full_name = ?, email = COALESCE(?, email), address = COALESCE(?, address), password_hash = ? WHERE customer_id = ?",
        [full_name.trim(), cleanEmail, address || null, passwordHash, customerId]
      );
    } else {
      const [insertRes] = await db.execute(
        "INSERT INTO customers (full_name, phone, email, address, password_hash) VALUES (?, ?, ?, ?, ?)",
        [full_name.trim(), cleanPhone, cleanEmail, address || null, passwordHash]
      );
      customerId = insertRes.insertId;
    }

    const [rows] = await db.execute("SELECT * FROM customers WHERE customer_id = ? LIMIT 1", [customerId]);
    const customer = sanitizeCustomer(rows[0]);
    const token = signCustomerToken(customer);

    return res.status(201).json({
      success: true,
      message: "تم إنشاء حسابكِ بنجاح!",
      token,
      customer
    });
  } catch (error) {
    console.error("Customer Register Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء إنشاء الحساب." });
  }
}

export async function loginCustomer(req, res) {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ success: false, message: "يرجى إدخال رقم الموبايل أو البريد الإلكتروني وكلمة المرور." });
  }

  const cleanId = identifier.trim();

  try {
    const [rows] = await db.execute(
      "SELECT * FROM customers WHERE (phone = ? OR LOWER(email) = LOWER(?)) AND password_hash IS NOT NULL LIMIT 1",
      [cleanId, cleanId]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "بيانات الدخول غير صحيحة أو لم يتم إنشاء حساب بعد." });
    }

    const valid = await bcrypt.compare(password, rows[0].password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: "بيانات الدخول غير صحيحة!" });
    }

    const customer = sanitizeCustomer(rows[0]);
    const token = signCustomerToken(customer);

    return res.json({
      success: true,
      message: "تم تسجيل الدخول بنجاح!",
      token,
      customer
    });
  } catch (error) {
    console.error("Customer Login Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تسجيل الدخول." });
  }
}

export async function getCustomerProfile(req, res) {
  try {
    const [rows] = await db.execute("SELECT * FROM customers WHERE customer_id = ? LIMIT 1", [req.customer.customer_id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "الحساب غير موجود." });
    }
    return res.json({ success: true, customer: sanitizeCustomer(rows[0]) });
  } catch (error) {
    console.error("Get Customer Profile Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل البيانات." });
  }
}

export async function updateCustomerProfile(req, res) {
  const { full_name, email, address } = req.body;
  try {
    await db.execute(
      "UPDATE customers SET full_name = COALESCE(?, full_name), email = ?, address = ? WHERE customer_id = ?",
      [full_name ? full_name.trim() : null, email ? email.trim() : null, address || null, req.customer.customer_id]
    );
    const [rows] = await db.execute("SELECT * FROM customers WHERE customer_id = ? LIMIT 1", [req.customer.customer_id]);
    return res.json({ success: true, message: "تم تحديث بيانات الحساب بنجاح!", customer: sanitizeCustomer(rows[0]) });
  } catch (error) {
    console.error("Update Customer Profile Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحديث البيانات." });
  }
}

export async function getCustomerOrders(req, res) {
  try {
    const [orders] = await db.execute(
      `SELECT o.order_id, o.order_code, o.occasion_type, o.event_date, o.delivery_type,
              o.delivery_address, o.status, o.estimated_price, o.final_price, o.created_at,
              oc.cake_flavor, oc.filling, oc.theme
       FROM orders o
       LEFT JOIN order_customizations oc ON o.order_id = oc.order_id
       WHERE o.customer_id = ?
       ORDER BY o.created_at DESC`,
      [req.customer.customer_id]
    );
    return res.json({ success: true, orders });
  } catch (error) {
    console.error("Get Customer Orders Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء تحميل طلباتكِ." });
  }
}
