import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import MenuSection from "../../components/MenuSection.jsx";
import SEO from "../../components/SEO.jsx";
import SectionHeader from "../../components/SectionHeader.jsx";
import { api } from "../../utils/api.js";

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [menuSections, setMenuSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const activeSection = searchParams.get("section") || "all";

  useEffect(() => {
    async function loadMenu() {
      try {
        const res = await api.fetchMenu();
        if (res.success && res.menuSections) {
          setMenuSections(res.menuSections);
        }
      } catch (error) {
        console.error("Failed to load menu:", error);
      } finally {
        setLoading(false);
      }
    }
    loadMenu();
  }, []);

  const visibleSections = useMemo(() => {
    if (activeSection === "all") return menuSections;
    return menuSections.filter((section) => section.slug === activeSection);
  }, [activeSection, menuSections]);

  useEffect(() => {
    if (activeSection === "all" || loading) return;
    const timeout = window.setTimeout(() => {
      document.getElementById(activeSection)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
    return () => window.clearTimeout(timeout);
  }, [activeSection, loading]);

  function chooseSection(slug) {
    if (slug === "all") {
      setSearchParams({});
      return;
    }
    setSearchParams({ section: slug });
  }

  return (
    <>
      <SEO
        title="منيو أسعار Rolly’s Cake — تورت، كب كيك، كيك بوبس"
        description="قائمة أسعار Rolly’s Cake للتورت العادية، التورت الدورين، عروض الكيك والكب كيك، الكب كيك، والكيك بوبس."
      />
      <section className="soft-grid py-14">
        <div className="container-page">
          <SectionHeader
            eyebrow="Menu"
            title="منيو الأسعار"
            text="اختاري القسم أو ابحثي بعدد الأفراد، عدد القطع، أو السعر. كل الأسعار قابلة للتعديل بسهولة من ملفات البيانات."
          />

          <div className="mx-auto mb-8 max-w-3xl rounded-lg border border-white bg-white/86 p-4 shadow-soft">
            <label className="flex items-center gap-3 rounded-lg bg-cream px-4 py-3">
              <Search size={20} className="text-blush-500" />
              <input
                className="w-full bg-transparent text-cocoa outline-none placeholder:text-cocoa/40"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحثي: 12 فرد، كب كيك، 480..."
              />
            </label>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                className={`focus-ring rounded-full px-4 py-2 text-sm font-extrabold transition ${
                  activeSection === "all" ? "bg-cocoa text-white" : "bg-cream text-cocoa/70 hover:bg-blush-100"
                }`}
                type="button"
                onClick={() => chooseSection("all")}
              >
                كل المنيو
              </button>
              {menuSections.map((section) => (
                <button
                  key={section.slug}
                  className={`focus-ring rounded-full px-4 py-2 text-sm font-extrabold transition ${
                    activeSection === section.slug ? "bg-cocoa text-white" : "bg-cream text-cocoa/70 hover:bg-blush-100"
                  }`}
                  type="button"
                  onClick={() => chooseSection(section.slug)}
                >
                  {section.shortTitle}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-blush-100 bg-white/82 p-5 text-center text-sm font-bold leading-8 text-cocoa/75 shadow-soft">
            ✨ الأسعار الموضحة تشمل التعبئة والتغليف، الطباعة الرقمية، الحشوات اللذيذة، وتزيين الثيم بالكامل. لأي طلبات خاصة، أعداد مخصصة، أو باقات حفلات، يسعدنا دائماً تواصلك معنا مباشرة على واتساب لنساعدك في تنفيذها بأبهى شكل!
          </div>
        </div>
      </section>

      <div className="container-page pb-14">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 py-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-white bg-white/80 p-5 shadow-soft">
                <div className="h-6 w-1/2 rounded skeleton" />
                <div className="mt-3 h-8 w-1/3 rounded skeleton" />
                <div className="mt-3 h-4 w-full rounded skeleton" />
              </div>
            ))}
          </div>
        ) : visibleSections.length === 0 ? (
          <div className="text-center py-16 rounded-lg bg-white/50 border border-white p-8 shadow-soft">
            <p className="text-cocoa/50 font-bold">لا توجد أقسام في المنيو حالياً.</p>
          </div>
        ) : (
          visibleSections.map((section) => (
            <MenuSection key={section.slug} section={section} query={query} />
          ))
        )}
      </div>
    </>
  );
}
