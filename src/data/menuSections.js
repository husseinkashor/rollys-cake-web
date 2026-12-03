import { cakesMenu, cakeIncludes } from "./cakesMenu.js";
import { twoTierCakes, twoTierIncludes } from "./twoTierCakes.js";
import { cakeCupcakeOffers, cakeCupcakeAddOns, cakeCupcakeIncludes } from "./cakeCupcakeOffers.js";
import { cupcakes, cupcakeIncludes } from "./cupcakes.js";
import { cakePops, cakePopIncludes } from "./cakePops.js";

export const menuSections = [
  {
    slug: "cakes",
    title: "منيو أسعار التورت",
    shortTitle: "تورت عادية",
    productType: "cake",
    unit: "فرد",
    includes: cakeIncludes,
    items: cakesMenu,
  },
  {
    slug: "two-tier-cakes",
    title: "أسعار الكيك الدورين",
    shortTitle: "تورت دورين",
    productType: "two-tier-cake",
    unit: "فرد",
    includes: twoTierIncludes,
    items: twoTierCakes,
  },
  {
    slug: "cake-cupcake-offers",
    title: "عروض الكيك والكب كيك",
    shortTitle: "كيك + كب كيك",
    productType: "cake-cupcake",
    unit: "فرد",
    includes: cakeCupcakeIncludes,
    addOns: cakeCupcakeAddOns,
    items: cakeCupcakeOffers,
  },
  {
    slug: "cupcakes",
    title: "أسعار الكب كيك",
    shortTitle: "كب كيك",
    productType: "cupcakes",
    unit: "قطعة",
    includes: cupcakeIncludes,
    items: cupcakes,
  },
  {
    slug: "cake-pops",
    title: "أسعار الكيك بوبس",
    shortTitle: "كيك بوبس",
    productType: "cake-pops",
    unit: "قطعة",
    includes: cakePopIncludes,
    items: cakePops,
  },
];

export const productTypes = [
  { value: "cake", label: "تورتة", quantityLabel: "عدد الأفراد" },
  { value: "two-tier-cake", label: "تورتة دورين", quantityLabel: "عدد الأفراد" },
  { value: "cake-cupcake", label: "كيك + كب كيك", quantityLabel: "عدد الأفراد" },
  { value: "cupcakes", label: "كب كيك", quantityLabel: "عدد القطع" },
  { value: "cake-pops", label: "كيك بوبس", quantityLabel: "عدد القطع" },
  { value: "custom-package", label: "باقة مخصصة", quantityLabel: "عدد الأفراد / القطع" },
];

export const allMenuItems = menuSections.flatMap((section) =>
  section.items.map((item) => ({
    ...item,
    sectionSlug: section.slug,
    sectionTitle: section.title,
    sectionShortTitle: section.shortTitle,
    unit: section.unit,
  })),
);

export function getQuantityOptions(productType) {
  const section = menuSections.find((item) => item.productType === productType);
  if (!section) return [];

  return section.items.map((item) => ({
    label: `${item.persons_count || item.pieces_count} ${section.unit}`,
    value: String(item.persons_count || item.pieces_count),
    price: item.price,
  }));
}

export function findPriceOption(productType, quantity) {
  const numericQuantity = Number(quantity);
  const section = menuSections.find((item) => item.productType === productType);
  if (!section || Number.isNaN(numericQuantity)) return null;

  const match = section.items.find((item) => (item.persons_count || item.pieces_count) === numericQuantity);
  return match ? { ...match, sectionTitle: section.title, unit: section.unit } : null;
}
