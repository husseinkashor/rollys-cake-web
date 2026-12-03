import { galleryCategories } from "../data/galleryCategories.js";

export default function GalleryFilter({ active, onChange }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {galleryCategories.map((category) => (
        <button
          key={category.slug}
          className={`focus-ring rounded-full px-4 py-2 text-sm font-extrabold transition ${
            active === category.slug
              ? "bg-cocoa text-white shadow-soft"
              : "bg-white text-cocoa/72 shadow-sm hover:bg-blush-100 hover:text-cocoa"
          }`}
          type="button"
          onClick={() => onChange(category.slug)}
        >
          {category.name_ar}
        </button>
      ))}
    </div>
  );
}
