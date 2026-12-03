import { useEffect, useState } from "react";
import { ArrowUpLeft, Cake, Sparkles, Gift, Heart, Palette, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../utils/api.js";

const CATEGORY_ICONS = {
  "cakes": Cake,
  "two-tier-cakes": Sparkles,
  "cake-cupcake-offers": Gift,
  "cupcakes": Heart,
  "cake-pops": Palette
};

export default function CategoryCards() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.fetchCategories();
        if (res.success && res.categories) {
          setCategories(res.categories);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
      }
    }
    loadCategories();
  }, []);

  if (categories.length === 0) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-white bg-white/80 p-5 shadow-soft">
            <div className="mb-5 h-12 w-12 rounded-full skeleton" />
            <div className="h-6 w-2/3 rounded skeleton" />
            <div className="mt-3 h-4 w-full rounded skeleton" />
            <div className="mt-2 h-4 w-4/5 rounded skeleton" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {categories.map((category) => {
        const Icon = CATEGORY_ICONS[category.slug] || HelpCircle;

        return (
          <Link
            className="group rounded-lg border border-white bg-white/82 p-5 shadow-soft transition hover:-translate-y-1 hover:border-blush-200 hover:bg-white"
            key={category.slug}
            to={`/menu?section=${category.slug}`}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush-100 text-blush-500">
                <Icon size={23} />
              </span>
              <ArrowUpLeft className="text-cocoa/35 transition group-hover:-translate-x-1 group-hover:translate-y-1 group-hover:text-blush-500" size={19} />
            </div>
            <h3 className="text-xl font-extrabold text-cocoa">{category.name_ar}</h3>
            <p className="mt-2 min-h-14 text-sm leading-7 text-cocoa/68">{category.description}</p>
          </Link>
        );
      })}
    </div>
  );
}
