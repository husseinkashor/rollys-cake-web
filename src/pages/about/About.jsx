import { CakeSlice, Gift, Heart, PackageCheck, Palette, Printer } from "lucide-react";
import SEO from "../../components/SEO.jsx";
import SectionHeader from "../../components/SectionHeader.jsx";

const values = [
  { title: "صنع يدوي بحب", text: "كل تورتة بنصنعها كطلب منفصل وباهتمام كامل بأدق تفاصيلها الخاصة.", icon: Heart },
  { title: "تصميم مخصص", text: "بننفذ التصميم بالكامل حسب الثيم، الاسم، العمر، الألوان المفضلة والصور المرجعية.", icon: Palette },
  { title: "تورت أعياد الميلاد", text: "خيارات متنوعة ومثالية لتناسب أعياد الميلاد الكبيرة والصغيرة والاحتفالات الخاصة.", icon: CakeSlice },
  { title: "ديكور متكامل ومتناسق", text: "بنضمن تناسق الألوان والديكور بين التورتة والكب كيك وباقي إضافات البوفيه.", icon: Gift },
  { title: "الطباعة مشمولة", text: "الطباعة الرقمية المخصصة على عجينة السكر أو الكارت متاحة ومدرجة ضمن الأسعار الموضحة.", icon: Printer },
  { title: "التغليف جاهز ومميز", text: "بنوفر التغليف المناسب والفخم لكل طلب عشان يوصلك جاهز للتقديم كهدية قيمة.", icon: PackageCheck },
];

export default function About() {
  return (
    <>
      <SEO
        title="عن Rolly’s Cake — تورت وأفكار حلوة للمناسبات"
        description="قصة Rolly’s Cake في التورت المنزلية المصممة حسب الثيم، مع طباعة وتغليف واهتمام بتفاصيل مناسبات عيد الميلاد."
      />
      <section className="soft-grid py-14">
        <div className="container-page">
          <SectionHeader
            eyebrow="About Us"
            title="قصة Rolly’s Cake"
            text="حكاية شغف واهتمام بالتفاصيل بنشاركها معاكم في كل مناسبة."
          />

          <div className="mx-auto max-w-4xl rounded-lg border border-white bg-white/88 p-7 text-center shadow-soft md:p-10">
            <p className="text-xl font-bold leading-10 text-cocoa/82">
              في <span className="font-display text-blush-500 font-extrabold">Rolly’s Cake</span>، بنؤمن إن التورتة مش مجرد حلوى عادية، دي قلب كل مناسبة سعيدة وتعبير صادق عن الحب والاهتمام.
            </p>
            <p className="mt-5 text-base font-bold leading-9 text-cocoa/68">
              بدأت رحلتنا من شغف حقيقي بصناعة التورت والحلويات المنزلية الفاخرة اللي بتجمع بين المذاق الغني والتصميم الفني الفريد. كل تورتة بنخبزها وبنزينها بتتعمل يدوياً بالكامل وبكل حب في مطبخنا المنزلي، وبنهتم بأدق التفاصيل – من أول اختيار المكونات الطبيعية الطازجة وعالية الجودة، مروراً بالحشوات اللذيذة والمتنوعة، لحد اللمسات الفنية للتزيين والتغليف الفخم الجاهز لتقديم أحلى هدية تسعد القلوب.
            </p>
            <p className="mt-4 text-base font-bold leading-9 text-cocoa/68">
              احنا هنا عشان نحول ثيم الحفلة اللي بتحلمي بيه لقطعة فنية طعمها يجنن وشكلها يبهر ضيوفك ويصنع ليكم ذكريات حلوة تدوم للابد.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="container-page">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <article key={value.title} className="rounded-lg border border-white bg-white/86 p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush-100 text-blush-500">
                    <Icon size={23} />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-cocoa">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm font-bold leading-8 text-cocoa/68">{value.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
