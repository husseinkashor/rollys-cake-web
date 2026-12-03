import PackageCard from "./PackageCard.jsx";
import PriceCard from "./PriceCard.jsx";

export default function MenuSection({ section, query = "" }) {
  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = section.items.filter((item) => {
    if (!normalizedQuery) return true;
    const haystack = [
      section.title,
      section.shortTitle,
      item.name_ar,
      item.price,
      item.persons_count,
      item.pieces_count,
      item.cupcake_count,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  if (!filteredItems.length) return null;

  return (
    <section id={section.slug} className="scroll-mt-28 py-10">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-bold text-blush-500">{section.shortTitle}</p>
          <h2 className="mt-1 text-3xl font-extrabold text-cocoa">{section.title}</h2>
        </div>
        <p className="max-w-xl rounded-lg bg-white/72 px-4 py-3 text-sm font-bold leading-7 text-cocoa/70 shadow-sm">
          السعر شامل: {section.includes}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) =>
          section.slug === "cake-cupcake-offers" ? (
            <PackageCard key={item.id} item={item} />
          ) : (
            <PriceCard key={item.id} item={{ ...item, sectionShortTitle: section.shortTitle }} unit={section.unit} />
          ),
        )}
      </div>

      {section.addOns?.length ? (
        <div className="mt-5 rounded-lg border border-blush-100 bg-white/78 p-5 shadow-sm">
          <p className="mb-3 text-sm font-extrabold text-cocoa">متاح إضافة:</p>
          <div className="flex flex-wrap gap-2">
            {section.addOns.map((addOn) => (
              <span key={addOn} className="rounded-full bg-blush-100 px-4 py-2 text-sm font-bold text-cocoa">
                {addOn}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
