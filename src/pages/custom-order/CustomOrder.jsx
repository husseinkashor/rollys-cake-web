import { CheckCircle2 } from "lucide-react";
import OrderForm from "../../components/OrderForm.jsx";
import SEO from "../../components/SEO.jsx";
import SectionHeader from "../../components/SectionHeader.jsx";
import { orderStatuses } from "../../data/siteConfig.js";

export default function CustomOrder() {
  return (
    <>
      <SEO
        title="طلب تورتة مخصوصة من Rolly’s Cake"
        description="املئي نموذج طلب تورتة أو كب كيك أو كيك بوبس بتصميم مخصص، وسيتم تجهيز رسالة واتساب بكل التفاصيل."
      />
      <section className="soft-grid py-14">
        <div className="container-page">
          <SectionHeader
            eyebrow="Custom Order"
            title="ارسلي تفاصيل الطلب"
            text="البيانات هتتحول لرسالة واتساب منظمة تشمل النوع، التاريخ، الحشو، الثيم، والسعر المتوقع."
          />

          <div className="mb-8 grid gap-3 md:grid-cols-5">
            {orderStatuses.map((status, index) => (
              <div key={status} className="rounded-lg border border-white bg-white/82 p-4 text-center shadow-sm">
                <CheckCircle2 className="mx-auto text-blush-500" size={22} />
                <p className="mt-2 text-sm font-extrabold text-cocoa">{status}</p>
                <p className="mt-1 text-xs font-bold text-cocoa/45">مرحلة {index + 1}</p>
              </div>
            ))}
          </div>

          <OrderForm />
        </div>
      </section>
    </>
  );
}
