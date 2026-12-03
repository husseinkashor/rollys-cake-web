import jwt from "jsonwebtoken";

export function authenticateAdmin(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ success: false, message: "غير مصرح بالدخول! يرجى تسجيل الدخول أولاً." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "super_secret_jwt_key_for_rollys_cake_123!");
    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, message: "جلسة العمل منتهية أو الرمز غير صالح. يرجى تسجيل الدخول مجدداً." });
  }
}
