import { Facebook, Instagram, Menu, MessageCircle, X, CakeSlice } from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { useState } from "react";
import { siteConfig } from "../data/siteConfig.js";
import { buildWhatsAppUrl } from "../utils/whatsapp.js";

const navLinks = [
  { to: "/home", label: "الرئيسية" },
  { to: "/menu", label: "المنيو" },
  { to: "/gallery", label: "المعرض" },
  { to: "/custom-order", label: "طلب مخصوص" },
  { to: "/track-order", label: "تتبع طلبك" },
  { to: "/account", label: "حسابي" },
  { to: "/about", label: "عن Rolly’s" },
  { to: "/contact", label: "تواصل" },
];

function linkClass({ isActive }) {
  return `rounded-full px-3 py-2 text-sm font-bold transition ${
    isActive ? "bg-blush-100 text-blush-500" : "text-cocoa/75 hover:bg-white hover:text-cocoa"
  }`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/80 bg-cream/88 backdrop-blur-xl">
      <nav className="container-page flex min-h-20 items-center justify-between gap-4">
        <Link to="/home" className="flex items-center gap-3" aria-label="Rolly's Cake home">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush-200 text-cocoa shadow-soft">
            <CakeSlice size={25} />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-xl font-bold text-cocoa" dir="ltr">
              Rolly’s Cake
            </span>
            <span className="block text-xs font-bold text-cocoa/60">Homemade Cakes</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <a
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white text-cocoa shadow-sm transition hover:-translate-y-0.5 hover:text-blush-500"
            href={siteConfig.instagramUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
          >
            <Instagram size={19} />
          </a>
          <a
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white text-cocoa shadow-sm transition hover:-translate-y-0.5 hover:text-blush-500"
            href={siteConfig.facebookUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook"
          >
            <Facebook size={19} />
          </a>
          <a
            className="focus-ring inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-blush-500"
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={18} />
            اطلبي الآن
          </a>
        </div>

        <button
          className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white text-cocoa shadow-sm lg:hidden"
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open ? (
        <div className="border-t border-white/80 bg-cream/98 px-4 pb-5 pt-2 shadow-soft lg:hidden">
          <div className="mx-auto flex max-w-md flex-col gap-2">
            {navLinks.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass} onClick={() => setOpen(false)}>
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 grid grid-cols-3 gap-2">
              <a
                className="focus-ring flex items-center justify-center rounded-full bg-white px-3 py-3 text-cocoa shadow-sm"
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                className="focus-ring flex items-center justify-center rounded-full bg-white px-3 py-3 text-cocoa shadow-sm"
                href={siteConfig.facebookUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <Facebook size={18} />
              </a>
              <a
                className="focus-ring flex items-center justify-center rounded-full bg-cocoa px-3 py-3 text-white shadow-sm"
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
              >
                <MessageCircle size={18} />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
