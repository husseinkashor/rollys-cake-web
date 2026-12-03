import { Cake, Gift, Heart, PackageCheck, Palette, Printer, Sparkles } from "lucide-react";

export const siteConfig = {
  brandName: "Rolly’s Cake",
  tagline: "تورت معمولة بحب لكل مناسبة",
  instagramUrl: "https://www.instagram.com/rollyscake/",
  facebookUrl: "https://www.facebook.com/rollyscake/",
  whatsappNumber: "",
  whatsappFallbackText: "مرحباً Rolly’s Cake، عايزة أطلب تورتة لمناسبة.",
  location: "Giza, Egypt",
  workingHours: [
    { day: "السبت - الخميس", time: "10:00 صباحاً - 9:00 مساءً" },
    { day: "الجمعة", time: "حسب مواعيد الطلبات المؤكدة" },
  ],
  heroImage: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1800&q=84",
};

export const featuredCategories = [
  { title: "تورت عادية", slug: "cakes", icon: Cake, note: "أحجام مختلفة حسب عدد الأفراد" },
  { title: "تورت دورين", slug: "two-tier-cakes", icon: Sparkles, note: "للمناسبات الكبيرة والتصميمات الفخمة" },
  { title: "كيك + كب كيك", slug: "cake-cupcake-offers", icon: Gift, note: "بوكسات حفلات متناسقة" },
  { title: "كب كيك", slug: "cupcakes", icon: Heart, note: "قطع فردية بثيم كامل" },
  { title: "كيك بوبس", slug: "cake-pops", icon: Palette, note: "إضافات لطيفة للهدايا والبوفيه" },
];

export const trustItems = [
  { title: "تورت مصنوعة يدوياً", text: "كل طلب بيتعمل بحب واهتمام", icon: Heart },
  { title: "تصميمات مخصصة", text: "تنفيذ حسب الثيم والصورة", icon: Palette },
  { title: "الطباعة مشمولة", text: "الطباعة ضمن السعر الموضح", icon: Printer },
  { title: "التغليف جاهز ومميز", text: "تغليف مناسب ولطيف للمناسبة", icon: PackageCheck },
];

export const faqs = [
  {
    question: "هل الأسعار شاملة التغليف؟",
    answer: "أيوه، الأسعار الموضحة شاملة التغليف حسب نوع الطلب.",
  },
  {
    question: "هل الطباعة متاحة؟",
    answer: "أيوه، الطباعة متاحة ومذكورة ضمن أغلب أسعار التورت والباقات.",
  },
  {
    question: "هل ممكن أطلب تصميم مخصوص؟",
    answer: "أكيد، ابعتي وصف التصميم أو صورة مرجعية وسيتم تأكيد التفاصيل قبل التنفيذ.",
  },
  {
    question: "قبل المناسبة بقد إيه أطلب؟",
    answer: "الأفضل قبل المناسبة بـ 3 إلى 5 أيام، والتصميمات الكبيرة تحتاج وقت أطول.",
  },
  {
    question: "هل في توصيل؟",
    answer: "التوصيل حسب المنطقة والتاريخ، ويتم تأكيده مع تفاصيل الطلب.",
  },
];

export const orderStatuses = ["قيد المراجعة", "تم التأكيد", "قيد التنفيذ", "جاهز للاستلام", "تم التوصيل"];

export const flavors = ["فانيليا", "شوكولاتة", "ريد فيلفت", "ماربل", "حسب المتاح"];
export const fillings = ["شوكولاتة", "كراميل", "فراولة", "لوتس", "كريمة شانتي", "حسب الطلب"];
