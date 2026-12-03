import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { faqs } from "../data/siteConfig.js";

export default function FAQSection() {
  const [active, setActive] = useState(0);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-blush-100 overflow-hidden rounded-lg border border-white bg-white/86 shadow-soft">
      {faqs.map((item, index) => {
        const isActive = active === index;

        return (
          <div key={item.question}>
            <button
              className="focus-ring flex w-full items-center justify-between gap-4 px-5 py-5 text-right text-lg font-extrabold text-cocoa"
              type="button"
              onClick={() => setActive(isActive ? -1 : index)}
              aria-expanded={isActive}
            >
              {item.question}
              <ChevronDown className={`shrink-0 transition ${isActive ? "rotate-180 text-blush-500" : "text-cocoa/45"}`} size={20} />
            </button>
            {isActive ? <p className="px-5 pb-5 leading-8 text-cocoa/70">{item.answer}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
