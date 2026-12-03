import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import GalleryFilter from "../../components/GalleryFilter.jsx";
import GalleryGrid from "../../components/GalleryGrid.jsx";
import SEO from "../../components/SEO.jsx";
import SectionHeader from "../../components/SectionHeader.jsx";
import { api } from "../../utils/api.js";

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadGallery() {
      try {
        const res = await api.fetchGallery();
        if (res.success && res.gallery) {
          setGalleryItems(res.gallery);
        }
      } catch (error) {
        console.error("Failed to load gallery:", error);
      } finally {
        setLoading(false);
      }
    }
    loadGallery();
  }, []);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return galleryItems.filter((item) => {
      const categoryMatch = activeCategory === "all" || item.category === activeCategory || item.occasion === activeCategory;
      const queryMatch = !normalizedQuery || 
        `${item.title || ""} ${item.occasion || ""} ${item.theme || ""} ${item.description || ""}`
          .toLowerCase()
          .includes(normalizedQuery);
      return categoryMatch && queryMatch;
    });
  }, [activeCategory, query, galleryItems]);

  return (
    <>
      <SEO
        title="معرض تصميمات Rolly’s Cake — تورت عيد ميلاد وثيمات"
        description="شاهدي أفكار تصميم تورت بنات وأولاد وأميرات وخطوبة وبيبي وتخرج وكب كيك وكيك بوبس من Rolly’s Cake."
      />
      <section className="soft-grid py-14">
        <div className="container-page">
          <SectionHeader
            eyebrow="Gallery"
            title="معرض التصميمات"
            text="فلتر سريع حسب الثيم، وكل كارت يفتح الطلب بنفس فكرة التصميم."
          />

          <div className="mx-auto mb-7 max-w-2xl rounded-lg border border-white bg-white/86 p-4 shadow-soft">
            <label className="flex items-center gap-3 rounded-lg bg-cream px-4 py-3">
              <Search size={20} className="text-blush-500" />
              <input
                className="w-full bg-transparent text-cocoa outline-none placeholder:text-cocoa/40"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحثي عن ثيم، مناسبة، لون..."
              />
            </label>
          </div>

          <GalleryFilter active={activeCategory} onChange={setActiveCategory} />
        </div>
      </section>

      <section className="py-14">
        <div className="container-page">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-lg border border-white bg-white shadow-soft">
                  <div className="aspect-[4/3] w-full skeleton" />
                  <div className="p-5">
                    <div className="h-4 w-1/4 rounded skeleton" />
                    <div className="mt-2 h-6 w-2/3 rounded skeleton" />
                    <div className="mt-3 h-4 w-full rounded skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredItems.length ? (
            <GalleryGrid items={filteredItems} />
          ) : (
            <div className="rounded-lg border border-white bg-white/86 p-8 text-center text-lg font-bold text-cocoa/70 shadow-soft">
              لا توجد تصميمات مطابقة للبحث الحالي.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
