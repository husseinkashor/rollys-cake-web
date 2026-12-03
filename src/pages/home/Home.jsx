import { useEffect, useState } from "react";
import { Facebook, Instagram, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import CategoryCards from "../../components/CategoryCards.jsx";
import GalleryGrid from "../../components/GalleryGrid.jsx";
import HeroSection from "../../components/HeroSection.jsx";
import SEO from "../../components/SEO.jsx";
import SectionHeader from "../../components/SectionHeader.jsx";
import { siteConfig, trustItems } from "../../data/siteConfig.js";
import { buildWhatsAppUrl } from "../../utils/whatsapp.js";
import { api } from "../../utils/api.js";

export default function Home() {
  const [featuredImages, setFeaturedImages] = useState([]);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await api.fetchGallery();
        if (res.success && res.gallery) {
          const featured = res.gallery.filter((item) => item.is_featured).slice(0, 6);
          setFeaturedImages(featured);
        }
      } catch (error) {
        console.error("Failed to load featured gallery images:", error);
      }
    }
    loadFeatured();
  }, []);

  return (
    <>
      <SEO
        title="Rolly’s Cake — تورت معمولة بحب لكل مناسبة"
        description="اطلبي تورت عيد ميلاد وكب كيك وكيك بوبس بتصميم مخصص من Rolly’s Cake في الجيزة."
      />
      <HeroSection />

      <section className="soft-grid py-14">
        <div className="container-page">
          <SectionHeader
            eyebrow="اختاري نوع الطلب"
            title="كل اللي محتاجاه لحفلة عيد ميلاد لذيذة"
            text="تورت عادية، دورين، باقات كيك مع كب كيك، كب كيك، وكيك بوبس بثيم موحد."
          />
          <CategoryCards />
        </div>
      </section>

      <section className="bg-white/55 py-14">
        <div className="container-page">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {trustItems.map((item) => {
              const Icon = item.icon;

              return (
                <article key={item.title} className="rounded-lg border border-white bg-white/86 p-5 text-center shadow-soft">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush-100 text-blush-500">
                    <Icon size={23} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-cocoa">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm font-bold leading-7 text-cocoa/63">{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="container-page">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              align="start"
              eyebrow="Gallery"
              title="تصميمات ممكن تبدأي منها"
              text="اختاري نفس التصميم أو ابعتي صورة مرجعية وننفذ الثيم المناسب."
            />
            <Link className="focus-ring inline-flex w-fit items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm font-extrabold text-white transition hover:bg-blush-500" to="/gallery">
              شوفي كل التصميمات
            </Link>
          </div>
          <GalleryGrid items={featuredImages} />
        </div>
      </section>

      <section className="bg-blush-100 py-12">
        <div className="container-page flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-right">
          <div>
            <p className="font-display text-3xl font-bold text-cocoa" dir="ltr">
              Rolly’s Cake
            </p>
            <p className="mt-2 text-lg font-bold text-cocoa/75">جاهزة لتحويل ثيم المناسبة لتورتة حلوة؟</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a className="focus-ring inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm font-extrabold text-white transition hover:bg-blush-500" href={buildWhatsAppUrl()} target="_blank" rel="noreferrer">
              <MessageCircle size={18} />
              واتساب
            </a>
            <a className="focus-ring inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-cocoa shadow-sm transition hover:text-blush-500" href={siteConfig.instagramUrl} target="_blank" rel="noreferrer">
              <Instagram size={18} />
              Instagram
            </a>
            <a className="focus-ring inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-cocoa shadow-sm transition hover:text-blush-500" href={siteConfig.facebookUrl} target="_blank" rel="noreferrer">
              <Facebook size={18} />
              Facebook
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
