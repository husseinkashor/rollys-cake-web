import db from "../db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function loginAdmin(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "يرجى إدخال البريد الإلكتروني وكلمة المرور." });
  }

  try {
    const [rows] = await db.execute("SELECT * FROM admins WHERE email = ? LIMIT 1", [email]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "البريد الإلكتروني أو كلمة المرور غير صحيحة!" });
    }

    const admin = rows[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: "البريد الإلكتروني أو كلمة المرور غير صحيحة!" });
    }

    // Sign JWT token
    const token = jwt.sign(
      { admin_id: admin.admin_id, full_name: admin.full_name, role: admin.role },
      process.env.JWT_SECRET || "super_secret_jwt_key_for_rollys_cake_123!",
      { expiresIn: "12h" }
    );

    return res.json({
      success: true,
      message: "تم تسجيل الدخول بنجاح!",
      token,
      admin: {
        admin_id: admin.admin_id,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ success: false, message: "حدث خطأ أثناء الاتصال بالخادم." });
  }
}
