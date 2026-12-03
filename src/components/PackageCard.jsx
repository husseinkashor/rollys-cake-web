import { Gift, MessageCircle, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../utils/whatsapp.js";

export default function PackageCard({ item }) {
  return (
    <article className="rounded-lg border border-white bg-white/88 p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-blush-500">عرض كيك + كب كيك</p>
          <h3 className="mt-1 text-xl font-extrabold text-cocoa">{item.name_ar}</h3>
        </div>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blush-100 text-blush-500">
          <Gift size={22} />
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-cream p-3">
          <span className="flex items-center gap-1 text-xs font-bold text-cocoa/60">
            <Users size={14} />
            عدد الأفراد
          </span>
          <strong className="mt-1 block text-xl font-extrabold">{item.persons_count}</strong>
        </div>
        <div className="rounded-lg bg-cream p-3">
          <span className="text-xs font-bold text-cocoa/60">الكب كيك</span>
          <strong className="mt-1 block text-xl font-extrabold">{item.cupcake_count} قطعة</strong>
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 border-y border-blush-100 py-4">
        <span className="text-sm font-bold text-cocoa/62">السعر</span>
        <strong className="text-3xl font-extrabold text-cocoa">{formatCurrency(item.price)}</strong>
      </div>
      <p className="mt-4 min-h-14 text-sm leading-7 text-cocoa/68">شامل: {item.includes}</p>

      <Link
        className="focus-ring mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa px-4 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-blush-500"
        to={`/custom-order?type=${item.productType}&quantity=${item.persons_count}`}
      >
        <MessageCircle size={17} />
        اطلبي العرض
      </Link>
    </article>
  );
}
