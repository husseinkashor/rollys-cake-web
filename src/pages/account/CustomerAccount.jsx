import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { User, LogOut, ShoppingBag, PackageCheck, Save, Lock, Phone, Mail, MapPin, PlusCircle } from "lucide-react";
import SEO from "../../components/SEO.jsx";
import SectionHeader from "../../components/SectionHeader.jsx";
import { api } from "../../utils/api.js";
import { formatCurrency } from "../../utils/whatsapp.js";

const STATUS_LABELS = {
  Pending: "قيد الانتظار",
  Confirmed: "تم التأكيد",
  "In Progress": "قيد التجهيز",
  Ready: "جاهز للاستلام",
  Delivered: "تم التسليم",
  Cancelled: "ملغي",
};

const inputClass =
  "focus-ring w-full rounded-xl border border-blush-100 bg-cream/40 px-4 py-3 text-sm font-bold text-cocoa transition focus:bg-white";

export default function CustomerAccount() {
  const [customer, setCustomer] = useState(() => api.getCustomerUser());
  const [mode, setMode] = useState("login"); // login | register
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ identifier: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    address: "",
    password: "",
  });

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [profileForm, setProfileForm] = useState({ full_name: "", email: "", address: "" });
  const [profileMsg, setProfileMsg] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  async function loadAccountData() {
    setLoadingOrders(true);
    try {
      const [profileRes, ordersRes] = await Promise.all([
        api.fetchCustomerProfile(),
        api.fetchCustomerOrders(),
      ]);
      if (profileRes.success && profileRes.customer) {
        setCustomer(profileRes.customer);
        setProfileForm({
          full_name: profileRes.customer.full_name || "",
          email: profileRes.customer.email || "",
          address: profileRes.customer.address || "",
        });
      }
      if (ordersRes.success && ordersRes.orders) {
        setOrders(ordersRes.orders);
      }
    } catch (err) {
      if (err.message.includes("الجلسة") || err.message.includes("تسجيل الدخول")) {
        api.customerLogout();
        setCustomer(null);
      }
    } finally {
      setLoadingOrders(false);
    }
  }

  useEffect(() => {
    if (customer) {
      setProfileForm({
        full_name: customer.full_name || "",
        email: customer.email || "",
        address: customer.address || "",
      });
      loadAccountData();
    }
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await api.customerLogin(loginForm.identifier, loginForm.password);
      if (res.success && res.customer) {
        setCustomer(res.customer);
        setProfileForm({
          full_name: res.customer.full_name || "",
          email: res.customer.email || "",
          address: res.customer.address || "",
        });
        loadAccountData();
      }
    } catch (err) {
      setAuthError(err.message || "فشل تسجيل الدخول.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await api.customerRegister(registerForm);
      if (res.success && res.customer) {
        setCustomer(res.customer);
        setProfileForm({
          full_name: res.customer.full_name || "",
          email: res.customer.email || "",
          address: res.customer.address || "",
        });
        loadAccountData();
      }
    } catch (err) {
      setAuthError(err.message || "تعذر إنشاء الحساب.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const res = await api.updateCustomerProfile(profileForm);
      if (res.success && res.customer) {
        setCustomer(res.customer);
        setProfileMsg("تم حفظ التعديلات بنجاح!");
      }
    } catch (err) {
      setProfileMsg(err.message || "حدث خطأ أثناء الحفظ.");
    } finally {
      setSavingProfile(false);
    }
  }

  function handleLogout() {
    api.customerLogout();
    setCustomer(null);
    setOrders([]);
  }

  return (
    <>
      <SEO
        title="حسابي وطلباتي — Rolly’s Cake"
        description="سجلي الدخول أو أنشئي حساباً لمتابعة طلباتك السابقة والحالية في Rolly’s Cake."
      />

      <section className="soft-grid py-12">
        <div className="container-page">
          <SectionHeader
            eyebrow="My Account"
            title={customer ? `أهلاً بكِ، ${customer.full_name}` : "حساب العميل"}
            text={
              customer
                ? "تابعي جميع طلباتكِ، وحدثي بيانات التوصيل بسهولة للطلبات القادمة."
                : "سجلي الدخول برقم الموبايل لمتابعة طلباتكِ، أو أنشئي حساباً جديداً في ثوانٍ."
            }
          />
        </div>
      </section>

      <section className="py-12">
        <div className="container-page">
          {!customer ? (
            <div className="mx-auto max-w-md rounded-2xl border border-white bg-white p-6 shadow-soft md:p-8 animate-fade-in">
              <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-cream p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setAuthError("");
                  }}
                  className={`rounded-lg py-2.5 text-sm font-extrabold transition ${
                    mode === "login" ? "bg-cocoa text-white shadow-sm" : "text-cocoa/70 hover:text-cocoa"
                  }`}
                >
                  تسجيل الدخول
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setAuthError("");
                  }}
                  className={`rounded-lg py-2.5 text-sm font-extrabold transition ${
                    mode === "register" ? "bg-cocoa text-white shadow-sm" : "text-cocoa/70 hover:text-cocoa"
                  }`}
                >
                  حساب جديد
                </button>
              </div>

              {authError && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700">
                  {authError}
                </div>
              )}

              {mode === "login" ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-cocoa">
                      رقم الموبايل أو البريد الإلكتروني
                    </label>
                    <input
                      type="text"
                      required
                      className={inputClass}
                      placeholder="01xxxxxxxxx أو email@example.com"
                      value={loginForm.identifier}
                      onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-cocoa">كلمة المرور</label>
                    <input
                      type="password"
                      required
                      className={inputClass}
                      placeholder="••••••••"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-full bg-blush-500 py-3.5 text-sm font-extrabold text-white shadow-soft transition hover:bg-cocoa disabled:opacity-60"
                  >
                    {authLoading ? "جاري الدخول..." : "دخول لحسابي"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-cocoa">الاسم الكامل *</label>
                    <input
                      type="text"
                      required
                      className={inputClass}
                      placeholder="اسمك الكريم"
                      value={registerForm.full_name}
                      onChange={(e) => setRegisterForm({ ...registerForm, full_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-cocoa">رقم الموبايل *</label>
                    <input
                      type="tel"
                      required
                      className={inputClass}
                      placeholder="01xxxxxxxxx"
                      value={registerForm.phone}
                      onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-cocoa">
                      البريد الإلكتروني (اختياري)
                    </label>
                    <input
                      type="email"
                      className={inputClass}
                      placeholder="name@example.com"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-cocoa">
                      العنوان الافتراضي للتوصيل (اختياري)
                    </label>
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="المنطقة، الشارع، العمارة..."
                      value={registerForm.address}
                      onChange={(e) => setRegisterForm({ ...registerForm, address: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-cocoa">
                      كلمة المرور * (6 أحرف على الأقل)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      className={inputClass}
                      placeholder="••••••••"
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-full bg-blush-500 py-3.5 text-sm font-extrabold text-white shadow-soft transition hover:bg-cocoa disabled:opacity-60"
                  >
                    {authLoading ? "جاري التسجيل..." : "إنشاء الحساب"}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.4fr] lg:items-start animate-fade-in">
              {/* Profile Card */}
              <div className="rounded-2xl border border-white bg-white p-6 shadow-soft">
                <div className="mb-5 flex items-center justify-between border-b border-cream pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush-100 text-blush-500">
                      <User size={22} />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-cocoa">بياناتي</h2>
                      <p className="text-xs font-bold text-cocoa/50 flex items-center gap-1">
                        <Phone size={12} /> {customer.phone}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-600 transition hover:bg-rose-100"
                  >
                    <LogOut size={14} /> خروج
                  </button>
                </div>

                {profileMsg && (
                  <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700 border border-emerald-100">
                    {profileMsg}
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-extrabold text-cocoa/75">الاسم</label>
                    <input
                      type="text"
                      required
                      className={inputClass}
                      value={profileForm.full_name}
                      onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-extrabold text-cocoa/75 flex items-center gap-1">
                      <Mail size={12} /> البريد الإلكتروني
                    </label>
                    <input
                      type="email"
                      className={inputClass}
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-extrabold text-cocoa/75 flex items-center gap-1">
                      <MapPin size={12} /> عنوان التوصيل
                    </label>
                    <textarea
                      rows={2}
                      className={inputClass}
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-3 text-sm font-extrabold text-white transition hover:bg-blush-500 disabled:opacity-60"
                  >
                    <Save size={16} />
                    {savingProfile ? "جاري الحفظ..." : "حفظ البيانات"}
                  </button>
                </form>
              </div>

              {/* Orders History Card */}
              <div className="rounded-2xl border border-white bg-white p-6 shadow-soft">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-cream pb-4">
                  <h2 className="flex items-center gap-2 text-xl font-extrabold text-cocoa">
                    <ShoppingBag size={20} className="text-blush-500" />
                    طلباتي ({orders.length})
                  </h2>
                  <Link
                    to="/custom-order"
                    className="inline-flex items-center gap-1.5 rounded-full bg-blush-500 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-cocoa"
                  >
                    <PlusCircle size={15} /> طلب جديد
                  </Link>
                </div>

                {loadingOrders ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-24 rounded-xl skeleton" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="rounded-xl bg-cream/60 p-8 text-center">
                    <p className="text-sm font-bold text-cocoa/60">لا توجد طلبات مسجلة على حسابكِ حتى الآن.</p>
                    <Link
                      to="/custom-order"
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-xs font-extrabold text-white hover:bg-blush-500"
                    >
                      اطلبي أول تورتة الآن
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.order_id}
                        className="rounded-xl border border-blush-100 bg-cream/40 p-4 transition hover:bg-white"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blush-100/60 pb-3">
                          <span className="font-mono text-sm font-black text-cocoa" dir="ltr">
                            {order.order_code}
                          </span>
                          <span className="rounded-full bg-blush-100 px-3 py-1 text-xs font-extrabold text-blush-600">
                            {STATUS_LABELS[order.status] || order.status}
                          </span>
                        </div>
                        <div className="mt-3 grid gap-2 text-xs font-bold text-cocoa/75 sm:grid-cols-3">
                          <div>المناسبة: <strong className="text-cocoa">{order.occasion_type}</strong></div>
                          <div>
                            التاريخ:{" "}
                            <strong className="text-cocoa">
                              {order.event_date ? new Date(order.event_date).toLocaleDateString("ar-EG") : "—"}
                            </strong>
                          </div>
                          <div>
                            الإجمالي:{" "}
                            <strong className="text-blush-600">
                              {formatCurrency(order.final_price || order.estimated_price || 0)}
                            </strong>
                          </div>
                        </div>
                        {order.theme && (
                          <p className="mt-2 text-xs text-cocoa/60 line-clamp-2">الثيم: {order.theme}</p>
                        )}
                        <div className="mt-3 flex justify-end">
                          <Link
                            to={`/track-order?code=${encodeURIComponent(order.order_code)}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-cocoa px-4 py-1.5 text-xs font-extrabold text-white transition hover:bg-blush-500"
                          >
                            <PackageCheck size={14} /> تتبع التفاصيل
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
