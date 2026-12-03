import { CakeSlice, MessageCircle, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../utils/whatsapp.js";

export default function PriceCard({ item, unit = "فرد" }) {
  const quantity = item.persons_count || item.pieces_count;
  const isPersons = unit === "فرد";
  const Icon = isPersons ? Users : CakeSlice;

  return (
    <article className="rounded-lg border border-white bg-white/86 p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-blush-500">{item.sectionShortTitle || "Rolly’s Cake"}</p>
          <h3 className="mt-1 text-xl font-extrabold text-cocoa">{item.name_ar}</h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cream px-3 py-2 text-sm font-extrabold text-cocoa">
          <Icon size={15} />
          {quantity} {unit}
        </span>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 border-y border-blush-100 py-4">
        <span className="text-sm font-bold text-cocoa/62">السعر</span>
        <strong className="text-3xl font-extrabold text-cocoa">{formatCurrency(item.price)}</strong>
      </div>

      <p className="mt-4 min-h-14 text-sm leading-7 text-cocoa/68">شامل: {item.includes}</p>

      <Link
        className="focus-ring mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa px-4 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-blush-500"
        to={`/custom-order?type=${item.productType}&quantity=${quantity}`}
      >
        <MessageCircle size={17} />
        اطلبي دلوقتي
      </Link>
    </article>
  );
}
