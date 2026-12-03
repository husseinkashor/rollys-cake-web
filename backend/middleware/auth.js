import jwt from "jsonwebtoken";

const getSecret = () => process.env.JWT_SECRET || "super_secret_jwt_key_for_rollys_cake_123!";

export function authenticateAdmin(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ success: false, message: "غير مصرح بالدخول! يرجى تسجيل الدخول أولاً." });
  }

  try {
    const decoded = jwt.verify(token, getSecret());
    if (!decoded.admin_id) {
      return res.status(403).json({ success: false, message: "غير مصرح بالوصول لصلاحيات الإدارة." });
    }
    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, message: "جلسة العمل منتهية أو الرمز غير صالح. يرجى تسجيل الدخول مجدداً." });
  }
}

export function authenticateCustomer(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ success: false, message: "يرجى تسجيل الدخول أولاً." });
  }

  try {
    const decoded = jwt.verify(token, getSecret());
    if (decoded.type !== "customer" || !decoded.customer_id) {
      return res.status(403).json({ success: false, message: "رمز العميل غير صالح." });
    }
    req.customer = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, message: "انتهت الجلسة. يرجى تسجيل الدخول مجدداً." });
  }
}
