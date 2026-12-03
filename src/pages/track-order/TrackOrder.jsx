import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Search, PackageCheck, Clock, CheckCircle2, ChefHat, Sparkles, Truck, XCircle, Calendar, CakeSlice } from "lucide-react";
import SEO from "../../components/SEO.jsx";
import SectionHeader from "../../components/SectionHeader.jsx";
import { api } from "../../utils/api.js";
import { formatCurrency } from "../../utils/whatsapp.js";

const ORDER_STEPS = [
  { key: "Pending", label: "قيد الانتظار", desc: "تم استلام طلبكِ وجاري مراجعته", icon: Clock },
  { key: "Confirmed", label: "تم التأكيد", desc: "تم تأكيد التفاصيل والموعد", icon: CheckCircle2 },
  { key: "In Progress", label: "قيد التجهيز", desc: "فريقنا يخبز ويزين تورتتكِ الآن", icon: ChefHat },
  { key: "Ready", label: "جاهز", desc: "طلبكِ جاهز للاستلام أو التوصيل", icon: Sparkles },
  { key: "Delivered", label: "تم التسليم", desc: "نتمنى لكِ مناسبة سعيدة!", icon: Truck },
];

const STATUS_LABELS = {
  Pending: "قيد الانتظار",
  Confirmed: "تم التأكيد",
  "In Progress": "قيد التجهيز",
  Ready: "جاهز للاستلام",
  Delivered: "تم التسليم",
  Cancelled: "ملغي",
};

export default function TrackOrder() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [code, setCode] = useState(() => searchParams.get("code") || "");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function lookupOrder(orderCode) {
    const trimmed = (orderCode || "").trim();
    if (!trimmed) {
      setError("يرجى إدخال كود الطلب (مثال: RC-1001).");
      return;
    }
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await api.trackOrder(trimmed);
      if (res.success && res.order) {
        setOrder(res.order);
      } else {
        setError(res.message || "لم يتم العثور على الطلب.");
      }
    } catch (err) {
      setError(err.message || "لم يتم العثور على طلب بهذا الكود.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const initialCode = searchParams.get("code");
    if (initialCode) {
      lookupOrder(initialCode);
    }
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (code.trim()) {
      setSearchParams({ code: code.trim() });
    }
    lookupOrder(code);
  }

  const currentStepIndex = order
    ? ORDER_STEPS.findIndex((step) => step.key === order.status)
    : -1;

  return (
    <>
      <SEO
        title="تتبع طلبك — Rolly’s Cake"
        description="تابعي حالة طلب التورتة أو الكب كيك لحظة بلحظة باستخدام كود الطلب."
      />

      <section className="soft-grid py-14">
        <div className="container-page">
          <SectionHeader
            eyebrow="Track Order"
            title="تتبع حالة طلبك"
            text="اكتبي كود الطلب اللي ظهر بعد الحجز (مثال: RC-1001) لمتابعة حالة التحضير."
          />

          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-2xl flex-col gap-3 rounded-2xl border border-white bg-white/90 p-4 shadow-soft sm:flex-row"
          >
            <label className="flex flex-1 items-center gap-3 rounded-xl bg-cream px-4 py-3">
              <Search size={20} className="text-blush-500 shrink-0" />
              <input
                type="text"
                dir="ltr"
                className="w-full bg-transparent text-left font-mono text-base font-bold text-cocoa outline-none placeholder:text-right placeholder:font-sans placeholder:text-cocoa/40"
                placeholder="أدخلي كود الطلب مثل RC-1001"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-cocoa px-7 py-3.5 text-sm font-extrabold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-60"
            >
              {loading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <PackageCheck size={19} />
              )}
              <span>{loading ? "جاري البحث..." : "تتبع الطلب"}</span>
            </button>
          </form>
        </div>
      </section>

      <section className="py-12">
        <div className="container-page max-w-4xl">
          {error && (
            <div className="animate-fade-in rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-bold text-red-700 shadow-sm">
              {error}
            </div>
          )}

          {order && (
            <div className="animate-fade-in space-y-6">
              {/* Header Card */}
              <div className="rounded-2xl border border-white bg-white p-6 shadow-soft md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream pb-5">
                  <div>
                    <p className="text-xs font-extrabold text-cocoa/50">كود الطلب</p>
                    <h2 className="mt-1 font-mono text-2xl font-black text-cocoa" dir="ltr">
                      {order.order_code}
                    </h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-4 py-1.5 text-sm font-extrabold ${
                        order.status === "Cancelled"
                          ? "bg-red-100 text-red-700"
                          : order.status === "Delivered"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-blush-100 text-blush-600"
                      }`}
                    >
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </div>
                </div>

                {/* Progress Timeline */}
                {order.status === "Cancelled" ? (
                  <div className="mt-6 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700">
                    <XCircle size={24} className="shrink-0" />
                    <p className="text-sm font-bold">تم إلغاء هذا الطلب. لأي استفسار يرجى التواصل معنا عبر واتساب.</p>
                  </div>
                ) : (
                  <div className="mt-8 grid gap-4 sm:grid-cols-5">
                    {ORDER_STEPS.map((step, idx) => {
                      const Icon = step.icon;
                      const done = idx <= currentStepIndex;
                      const isCurrent = idx === currentStepIndex;
                      return (
                        <div
                          key={step.key}
                          className={`relative flex flex-col items-center rounded-xl border p-4 text-center transition ${
                            isCurrent
                              ? "border-blush-400 bg-blush-50/80 shadow-sm"
                              : done
                              ? "border-emerald-200 bg-emerald-50/50"
                              : "border-cream bg-cream/40 opacity-60"
                          }`}
                        >
                          <span
                            className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full ${
                              isCurrent
                                ? "bg-blush-500 text-white"
                                : done
                                ? "bg-emerald-500 text-white"
                                : "bg-white text-cocoa/40"
                            }`}
                          >
                            <Icon size={20} />
                          </span>
                          <p className="text-sm font-extrabold text-cocoa">{step.label}</p>
                          <p className="mt-1 text-xs font-medium leading-5 text-cocoa/65">{step.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Order Details */}
                <div className="mt-8 grid gap-4 rounded-xl bg-cream/60 p-5 sm:grid-cols-2 md:grid-cols-3">
                  <div>
                    <p className="text-xs font-bold text-cocoa/50">العميل</p>
                    <p className="mt-1 font-extrabold text-cocoa">{order.customer_name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cocoa/50">المناسبة</p>
                    <p className="mt-1 font-extrabold text-cocoa">{order.occasion_type}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cocoa/50 flex items-center gap-1">
                      <Calendar size={13} /> موعد التسليم
                    </p>
                    <p className="mt-1 font-extrabold text-cocoa">
                      {order.event_date ? new Date(order.event_date).toLocaleDateString("ar-EG") : "غير محدد"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cocoa/50 flex items-center gap-1">
                      <CakeSlice size={13} /> النكهة والحشو
                    </p>
                    <p className="mt-1 font-extrabold text-cocoa">
                      {order.cake_flavor || "—"} / {order.filling || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cocoa/50">طريقة الاستلام</p>
                    <p className="mt-1 font-extrabold text-cocoa">
                      {order.delivery_type === "delivery" ? "توصيل للعنوان" : "استلام من الفرع"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cocoa/50">الإجمالي</p>
                    <p className="mt-1 text-lg font-black text-blush-600">
                      {formatCurrency(order.final_price || order.estimated_price || 0)}
                    </p>
                  </div>
                </div>

                {order.theme && (
                  <div className="mt-4 rounded-xl border border-blush-100 bg-white p-4">
                    <p className="text-xs font-bold text-cocoa/50">وصف التصميم / الثيم</p>
                    <p className="mt-1 text-sm font-bold text-cocoa">{order.theme}</p>
                  </div>
                )}

                {order.addons && order.addons.length > 0 && (
                  <div className="mt-4 rounded-xl border border-blush-100 bg-white p-4">
                    <p className="mb-2 text-xs font-bold text-cocoa/50">الإضافات المختارة</p>
                    <div className="flex flex-wrap gap-2">
                      {order.addons.map((addon, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-cream px-3 py-1 text-xs font-extrabold text-cocoa"
                        >
                          {addon.name_ar} × {addon.quantity} ({formatCurrency(addon.total_price)})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Status History */}
              {order.history && order.history.length > 0 && (
                <div className="rounded-2xl border border-white bg-white p-6 shadow-soft">
                  <h3 className="mb-4 text-lg font-extrabold text-cocoa">سجل تحديثات الطلب</h3>
                  <div className="space-y-3">
                    {order.history.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/60 px-4 py-3 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-blush-500" />
                          <span className="font-extrabold text-cocoa">
                            {STATUS_LABELS[item.new_status] || item.new_status}
                          </span>
                          {item.note && <span className="text-cocoa/60">— {item.note}</span>}
                        </div>
                        <span className="text-xs font-bold text-cocoa/50">
                          {new Date(item.changed_at).toLocaleString("ar-EG")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-center">
                <Link
                  to="/custom-order"
                  className="inline-flex items-center gap-2 rounded-full bg-blush-500 px-6 py-3 text-sm font-extrabold text-white shadow-soft transition hover:bg-cocoa"
                >
                  عمل طلب جديد
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
