import { Facebook, Instagram, MessageCircle, CakeSlice } from "lucide-react";
import { Link } from "react-router-dom";
import { siteConfig } from "../data/siteConfig.js";
import { menuSections } from "../data/menuSections.js";
import { buildWhatsAppUrl } from "../utils/whatsapp.js";

const footerLinks = [
  { to: "/home", label: "الرئيسية" },
  { to: "/menu", label: "المنيو" },
  { to: "/gallery", label: "المعرض" },
  { to: "/custom-order", label: "طلب مخصوص" },
  { to: "/track-order", label: "تتبع طلبك" },
  { to: "/account", label: "حسابي وطلباتي" },
  { to: "/contact", label: "تواصل" },
  { to: "/admin", label: "لوحة الإشراف" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white bg-cocoa text-white">
      <div className="container-page grid gap-8 py-12 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush-200 text-cocoa">
              <CakeSlice size={24} />
            </span>
            <div>
              <p className="font-display text-2xl font-bold" dir="ltr">
                Rolly’s Cake
              </p>
              <p className="text-sm font-bold text-white/62">Premium homemade birthday cakes</p>
            </div>
          </div>
          <p className="mt-5 max-w-md leading-8 text-white/72">
            تورت وأفكار حلوة للمناسبات معمولة بحب واهتمام بالتفاصيل، من أول التصميم لحد التغليف.
          </p>
          <div className="mt-5 flex gap-2">
            <a className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-cocoa" href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram size={18} />
            </a>
            <a className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-cocoa" href={siteConfig.facebookUrl} target="_blank" rel="noreferrer" aria-label="Facebook">
              <Facebook size={18} />
            </a>
            <a className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-cocoa" href={buildWhatsAppUrl()} target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <MessageCircle size={18} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-extrabold">روابط سريعة</h3>
          <div className="grid gap-2 text-white/72">
            {footerLinks.map((item) => (
              <Link key={item.to} className="transition hover:text-white" to={item.to}>
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-extrabold">الأقسام</h3>
          <div className="grid gap-2 text-white/72">
            {menuSections.map((item) => (
              <Link key={item.slug} className="transition hover:text-white" to={`/menu?section=${item.slug}`}>
                {item.shortTitle}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-sm font-bold text-white/55">
        © {new Date().getFullYear()} Rolly’s Cake. Made for sweet occasions.
      </div>
    </footer>
  );
}
