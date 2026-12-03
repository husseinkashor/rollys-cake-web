export const databaseSchema = {
  Customer: ["customer_id PK", "name", "phone", "email optional", "address optional", "created_at"],
  Category: ["category_id PK", "name_ar", "name_en", "description", "image_url"],
  Product: ["product_id PK", "category_id FK", "name_ar", "name_en", "description", "base_type", "is_active", "created_at"],
  PriceOption: ["price_option_id PK", "product_id FK", "persons_count optional", "pieces_count optional", "price", "includes", "notes"],
  Package: ["package_id PK", "name_ar", "description", "persons_count", "cupcake_count", "cakepop_count", "price", "includes", "is_active"],
  Order: ["order_id PK", "customer_id FK", "product_id FK optional", "package_id FK optional", "occasion_type", "event_date", "delivery_type", "status", "estimated_price", "final_price", "notes", "created_at"],
  OrderCustomization: ["customization_id PK", "order_id FK", "flavor", "filling", "theme", "design_description", "printing_required", "decoration_notes", "reference_image_url"],
  GalleryImage: ["image_id PK", "title", "category_id FK", "image_url", "occasion_type", "description", "is_featured", "created_at"],
  AddOn: ["addon_id PK", "name_ar", "price", "description", "is_active"],
  OrderAddOn: ["order_addon_id PK", "order_id FK", "addon_id FK", "quantity", "total_price"],
};

export const databaseRelationships = [
  "Customer 1 to many Orders",
  "Category 1 to many Products",
  "Product 1 to many PriceOptions",
  "Product 1 to many Orders",
  "Package 1 to many Orders",
  "Order 1 to 1 OrderCustomization",
  "Category 1 to many GalleryImages",
  "Order many to many AddOns through OrderAddOn",
];
