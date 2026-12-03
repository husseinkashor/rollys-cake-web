import { Clock3, Facebook, Instagram, MapPin, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import FAQSection from "../../components/FAQSection.jsx";
import SEO from "../../components/SEO.jsx";
import SectionHeader from "../../components/SectionHeader.jsx";
import { siteConfig } from "../../data/siteConfig.js";
import { api } from "../../utils/api.js";
import { buildWhatsAppUrl } from "../../utils/whatsapp.js";

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.message) {
      setError("يرجى كتابة الاسم والرسالة أولاً.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.submitContact(formData);
      if (res.success) {
        setSuccess(res.message || "تم إرسال رسالتك بنجاح!");
        setFormData({ name: "", phone: "", email: "", message: "" });
      } else {
        setError(res.message || "حدث خطأ أثناء إرسال الرسالة.");
      }
    } catch (err) {
      setError(err.message || "فشل الاتصال بالخادم. يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO
        title="تواصل مع Rolly’s Cake — واتساب، إنستجرام، فيسبوك"
        description="تواصلي مع Rolly’s Cake لطلب تورت عيد ميلاد وتصميمات مخصصة في الجيزة، مصر."
      />
      <section className="soft-grid py-14">
        <div className="container-page">
          <SectionHeader
            eyebrow="Contact"
            title="تواصلي مع Rolly’s Cake"
            text="ارسلي تفاصيل طلبك على واتساب أو تابعي أحدث التصميمات على إنستجرام وفيسبوك."
          />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <a className="rounded-lg border border-white bg-white/88 p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-lift text-right" href={buildWhatsAppUrl()} target="_blank" rel="noreferrer">
              <MessageCircle className="text-blush-500 mr-0 ml-auto" size={28} />
              <h3 className="mt-4 text-xl font-extrabold">WhatsApp</h3>
              <p className="mt-2 text-sm font-bold leading-7 text-cocoa/62">اطلبي أو اسألي عن التصميم والسعر</p>
            </a>
            <a className="rounded-lg border border-white bg-white/88 p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-lift text-right" href={siteConfig.instagramUrl} target="_blank" rel="noreferrer">
              <Instagram className="text-blush-500 mr-0 ml-auto" size={28} />
              <h3 className="mt-4 text-xl font-extrabold">Instagram</h3>
              <p className="mt-2 text-sm font-bold leading-7 text-cocoa/62">تابعي التصميمات الجديدة</p>
            </a>
            <a className="rounded-lg border border-white bg-white/88 p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-lift text-right" href={siteConfig.facebookUrl} target="_blank" rel="noreferrer">
              <Facebook className="text-blush-500 mr-0 ml-auto" size={28} />
              <h3 className="mt-4 text-xl font-extrabold">Facebook</h3>
              <p className="mt-2 text-sm font-bold leading-7 text-cocoa/62">رسائل الصفحة والتحديثات</p>
            </a>
            <div className="rounded-lg border border-white bg-white/88 p-6 shadow-soft text-right">
              <MapPin className="text-blush-500 mr-0 ml-auto" size={28} />
              <h3 className="mt-4 text-xl font-extrabold">Location</h3>
              <p className="mt-2 text-sm font-bold leading-7 text-cocoa/62">{siteConfig.location}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="flex flex-col gap-6">
            {/* Contact Form */}
            <div className="rounded-lg border border-white bg-white/88 p-6 shadow-soft">
              <h2 className="text-2xl font-extrabold mb-4 text-right text-cocoa">أرسلي لنا استفساراً</h2>
              {success && (
                <div className="mb-4 rounded-lg bg-green-50 p-4 text-sm font-bold text-green-800 text-right border border-green-100">
                  {success}
                </div>
              )}
              {error && (
                <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm font-bold text-red-800 text-right border border-red-100">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="text-right">
                  <label className="block text-sm font-extrabold text-cocoa/80 mb-1">الاسم الكريم *</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-cream bg-cream/50 px-4 py-2.5 outline-none focus:border-blush-500 transition font-bold"
                    placeholder="اكتبي اسمك هنا"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="text-right">
                    <label className="block text-sm font-extrabold text-cocoa/80 mb-1">رقم الهاتف (اختياري)</label>
                    <input
                      type="tel"
                      className="w-full rounded-lg border border-cream bg-cream/50 px-4 py-2.5 outline-none focus:border-blush-500 transition font-bold"
                      placeholder="01xxxxxxxxx"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="text-right">
                    <label className="block text-sm font-extrabold text-cocoa/80 mb-1">البريد الإلكتروني (اختياري)</label>
                    <input
                      type="email"
                      className="w-full rounded-lg border border-cream bg-cream/50 px-4 py-2.5 outline-none focus:border-blush-500 transition font-bold"
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <label className="block text-sm font-extrabold text-cocoa/80 mb-1">رسالتك أو استفسارك *</label>
                  <textarea
                    required
                    rows={4}
                    className="w-full rounded-lg border border-cream bg-cream/50 px-4 py-2.5 outline-none focus:border-blush-500 transition font-bold"
                    placeholder="اكتبي تفاصيل استفسارك وسنقوم بالرد عليكِ في أقرب وقت..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-cocoa text-white font-extrabold py-3 px-6 hover:bg-cocoa/90 transition shadow-soft disabled:bg-cocoa/50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>إرسال الرسالة</span>
                      <Send size={18} />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Working Hours */}
            <div className="rounded-lg border border-white bg-white/88 p-6 shadow-soft">
              <div className="mb-5 flex items-center justify-end gap-3 text-right">
                <h2 className="text-2xl font-extrabold text-cocoa">مواعيد العمل</h2>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush-100 text-blush-500">
                  <Clock3 size={22} />
                </span>
              </div>
              <div className="grid gap-3">
                {siteConfig.workingHours.map((item) => (
                  <div key={item.day} className="flex items-center justify-between gap-4 rounded-lg bg-cream p-4">
                    <span className="font-extrabold text-cocoa">{item.day}</span>
                    <span className="text-sm font-bold text-cocoa/62">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <SectionHeader align="start" eyebrow="FAQ" title="أسئلة متكررة" text="إجابات سريعة قبل إرسال الطلب." />
            <FAQSection />
          </div>
        </div>
      </section>
    </>
  );
}
