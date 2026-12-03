import { useEffect, useState } from "react";
import { MessageCircle, X, ZoomIn } from "lucide-react";
import { Link } from "react-router-dom";

export default function GalleryGrid({ items }) {
  const [lightboxItem, setLightboxItem] = useState(null);

  useEffect(() => {
    if (!lightboxItem) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setLightboxItem(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxItem]);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article key={item.id} className="group overflow-hidden rounded-lg border border-white bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
            <button
              type="button"
              onClick={() => setLightboxItem(item)}
              className="relative block aspect-[4/3] w-full overflow-hidden bg-blush-100 text-right focus:outline-none"
              aria-label={`تكبير صورة ${item.title}`}
            >
              <img
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                src={item.image_url}
                alt={`${item.title} - ${item.occasion}`}
                loading="lazy"
              />
              <span className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-cocoa opacity-0 shadow-sm transition group-hover:opacity-100">
                <ZoomIn size={17} />
              </span>
            </button>
            <div className="p-5">
              <p className="text-sm font-bold text-blush-500">{item.occasion}</p>
              <h3 className="mt-1 text-xl font-extrabold text-cocoa">{item.title}</h3>
              <p className="mt-2 min-h-14 text-sm leading-7 text-cocoa/65">{item.description}</p>
              <Link
                className="focus-ring mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa px-4 py-3 text-sm font-extrabold text-white transition hover:bg-blush-500"
                to={`/custom-order?type=${item.productType}&theme=${encodeURIComponent(item.theme)}`}
              >
                <MessageCircle size={17} />
                اطلبي نفس التصميم
              </Link>
            </div>
          </article>
        ))}
      </div>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/80 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute top-3 left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-cocoa shadow-md transition hover:bg-blush-500 hover:text-white"
              aria-label="إغلاق"
            >
              <X size={20} />
            </button>
            <div className="max-h-[65vh] overflow-hidden bg-cream">
              <img
                src={lightboxItem.image_url}
                alt={lightboxItem.title}
                className="h-full max-h-[65vh] w-full object-contain"
              />
            </div>
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-extrabold text-blush-500">{lightboxItem.occasion}</p>
                <h3 className="mt-1 text-xl font-extrabold text-cocoa">{lightboxItem.title}</h3>
                {lightboxItem.description && (
                  <p className="mt-1 text-sm text-cocoa/70">{lightboxItem.description}</p>
                )}
              </div>
              <Link
                to={`/custom-order?type=${lightboxItem.productType}&theme=${encodeURIComponent(lightboxItem.theme)}`}
                className="focus-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-blush-500 px-6 py-3 text-sm font-extrabold text-white shadow-soft transition hover:bg-cocoa"
              >
                <MessageCircle size={17} />
                اطلبي نفس التصميم
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
