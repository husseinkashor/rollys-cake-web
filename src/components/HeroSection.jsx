import { CakeSlice, Facebook, Instagram, MessageCircle, MenuSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { siteConfig } from "../data/siteConfig.js";
import { buildWhatsAppUrl } from "../utils/whatsapp.js";

export default function HeroSection() {
  return (
    <section
      className="hero-mask relative flex min-h-[74svh] items-center overflow-hidden bg-cocoa bg-cover bg-center py-16 text-white md:min-h-[78vh]"
      style={{ backgroundImage: `url(${siteConfig.heroImage})` }}
    >
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_0.74fr] lg:items-end">
        <div className="max-w-3xl animate-fade-up">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/12 px-4 py-2 text-sm font-bold backdrop-blur">
            <CakeSlice size={18} />
            Homemade Birthday Cakes
          </div>
          <h1 className="text-balance text-4xl font-extrabold leading-tight md:text-6xl">
            <span className="font-display" dir="ltr">
              Rolly’s Cake
            </span>{" "}
            — تورت معمولة بحب لكل مناسبة
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-9 text-white/90 md:text-2xl">
            اختاري التصميم، عدد الأفراد، والثيم… واحنا ننفذها بأحلى شكل
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-blush-200 px-6 py-4 text-base font-extrabold text-cocoa shadow-lift transition hover:-translate-y-1 hover:bg-white"
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={20} />
              اطلبي دلوقتي على واتساب
            </a>
            <Link
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/12 px-6 py-4 text-base font-extrabold text-white backdrop-blur transition hover:-translate-y-1 hover:bg-white hover:text-cocoa"
              to="/menu"
            >
              <MenuSquare size={20} />
              شوفي المنيو
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-white/14 px-4 py-2 text-sm font-bold text-white backdrop-blur transition hover:bg-white hover:text-cocoa"
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={17} />
              Instagram
            </a>
            <a
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-white/14 px-4 py-2 text-sm font-bold text-white backdrop-blur transition hover:bg-white hover:text-cocoa"
              href={siteConfig.facebookUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Facebook size={17} />
              Facebook
            </a>
          </div>
        </div>

        <div className="hidden animate-soft-float rounded-lg border border-white/25 bg-white/14 p-5 text-white shadow-lift backdrop-blur lg:block">
          <p className="text-sm font-bold text-blush-100">Freshly made</p>
          <p className="mt-2 text-3xl font-extrabold">ثيم عيد ميلاد كامل</p>
          <p className="mt-3 leading-8 text-white/82">تصميم، طباعة، حشو، ديكور، وتغليف في طلب واحد مرتب.</p>
        </div>
      </div>
    </section>
  );
}
