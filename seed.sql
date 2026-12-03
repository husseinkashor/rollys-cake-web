-- Rolly's Cake Website Database Seed Script
USE rollys_cake_db;

-- 1. Seed Categories
INSERT INTO categories (category_id, name_ar, name_en, slug, description, image_url, sort_order) VALUES
(1, 'تورت عادية', 'Regular Cakes', 'cakes', 'أحجام مختلفة وتصميمات رائعة تناسب جميع أفراد الأسرة ولأعياد الميلاد', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=82', 1),
(2, 'تورت دورين', 'Two-tier Cakes', 'two-tier-cakes', 'كعكات فاخرة من طابقين مناسبة للخطوبة، الزفاف، أو المناسبات الكبرى الفخمة', 'https://images.unsplash.com/photo-1605807646983-377bc5a76493?auto=format&fit=crop&w=800&q=82', 2),
(3, 'كيك + كب كيك', 'Cake & Cupcake Offers', 'cake-cupcake-offers', 'بوكسات الحفلات المتكاملة التي تجمع التورت مع قطع الكب كيك اللذيذة بتنسيق رائع', 'https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=800&q=82', 3),
(4, 'كب كيك', 'Cupcakes', 'cupcakes', 'قطع كب كيك فردية مزينة بالكريمة الغنية وثيم مخصص حسب اختياركم', 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=800&q=82', 4),
(5, 'كيك بوبس', 'Cake Pops', 'cake-pops', 'حلوى الكيك بوبس الرائعة مغلفة ومزينة برشات ملونة وثيم خاص بالطلب', 'https://images.unsplash.com/photo-1559620192-032c4bc4674e?auto=format&fit=crop&w=800&q=82', 5),
(6, 'إضافات', 'Add-ons', 'add-ons', 'إضافات مميزة ومكملة للحفلات والهدايا مثل الشموع والأسماء المخصصة والكوكيز', 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=800&q=82', 6);

-- 2. Seed Default Admin User
-- Password: admin123 (Secured using standard bcrypt hash)
INSERT INTO admins (admin_id, full_name, email, password_hash, role) VALUES
(1, 'إدارة روليز كيك', 'admin@rollyscake.com', '$2a$10$XL/pxR4u0CU3Z5yQQMmQkew/N.tiG5WdYGiI.VyKeNAAWQjmTAlL.', 'super_admin');

-- 3. Seed Products
INSERT INTO products (product_id, category_id, name_ar, name_en, slug, description, base_type, image_url) VALUES
(1, 1, 'تورتة عيد ميلاد / مناسبات', 'Birthday & Occasion Cake', 'birthday-cake', 'تورتة ناعمة بحشو غني وتصميم ثيم مخصص حسب الصورة أو الوصف المطلوبة للمناسبة.', 'cake', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'),
(2, 2, 'تورتة دورين فاخرة', 'Luxury Two-Tier Cake', 'two-tier-cake', 'كعكة من طابقين بتصميمات أنيقة مع هيكل داخلي متين مزينة حسب الطلب للخطوبة أو الحفلات.', 'two_tier_cake', 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=600&q=80'),
(3, 3, 'عرض بوكس الكيك والكب كيك', 'Cake & Cupcake Party Combo', 'cake-cupcake-offer', 'بوكس حفلات رائع يجمع بين تورتة رئيسية ومجموعة قطع كب كيك متناسقة تماماً مع ثيم الكيكة.', 'cake_cupcake_offer', 'https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=600&q=80'),
(4, 4, 'قطع كب كيك بالثيم', 'Custom Theme Cupcakes', 'custom-cupcakes', 'بوكس كب كيك مزين بكريم شانتي ناعم أو أشكال عجينة السكر متطابقة مع ثيم الحفلة.', 'cupcake', 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=600&q=80'),
(5, 5, 'كيك بوبس ملون بالطلب', 'Custom Cake Pops', 'custom-cake-pops', 'حبات كيك بوبس مغموسة في الشوكولاتة الفاخرة ومزينة برشات وسكاكر تتبع ثيم ومناسبة العميل.', 'cake_pop', 'https://images.unsplash.com/photo-1559620192-032c4bc4674e?auto=format&fit=crop&w=600&q=80');

-- 4. Seed Price Options
-- Regular Cakes Pricing (Product 1)
INSERT INTO price_options (product_id, persons_count, price, includes) VALUES
(1, 4, 400.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 6, 540.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 8, 680.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 10, 850.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 12, 960.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 15, 1125.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 18, 1260.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 20, 1400.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 22, 1490.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(1, 25, 1625.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
-- Special note for 30 persons (intentional value kept from mock data)
(1, 30, 1500.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم');

-- Two-Tier Cakes Pricing (Product 2)
INSERT INTO price_options (product_id, persons_count, price, includes) VALUES
(2, 15, 1300.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(2, 20, 1600.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(2, 25, 1900.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(2, 30, 2200.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(2, 35, 2600.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم'),
(2, 40, 3000.00, 'التغليف + الطباعة + الحشو + الديكور حسب التصميم');

-- Cake + Cupcake Offers Pricing (Product 3)
INSERT INTO price_options (product_id, persons_count, cupcake_count, price, includes) VALUES
(3, 4, 6, 650.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم'),
(3, 6, 6, 780.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم'),
(3, 8, 6, 950.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم'),
(3, 10, 12, 1450.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم'),
(3, 12, 12, 1650.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم'),
(3, 15, 12, 1850.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم'),
(3, 20, 12, 2200.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم'),
(3, 25, 12, 2600.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم'),
(3, 30, 12, 3000.00, 'التغليف – الطباعة – الحشو – الديكور حسب الثيم');

-- Cupcakes Pricing (Product 4)
INSERT INTO price_options (product_id, pieces_count, price, includes) VALUES
(4, 6, 270.00, 'الحشو – الكريم شانتي – التغليف – الديكور حسب الثيم'),
(4, 12, 480.00, 'الحشو – الكريم شانتي – التغليف – الديكور حسب الثيم'),
(4, 20, 760.00, 'الحشو – الكريم شانتي – التغليف – الديكور حسب الثيم'),
(4, 24, 900.00, 'الحشو – الكريم شانتي – التغليف – الديكور حسب الثيم'),
(4, 30, 1050.00, 'الحشو – الكريم شانتي – التغليف – الديكور حسب الثيم'),
(4, 36, 1260.00, 'الحشو – الكريم شانتي – التغليف – الديكور حسب الثيم'),
(4, 40, 1400.00, 'الحشو – الكريم شانتي – التغليف – الديكور حسب الثيم'),
(4, 50, 1750.00, 'الحشو – الكريم شانتي – التغليف – الديكور حسب الثيم');

-- Cake Pops Pricing (Product 5)
INSERT INTO price_options (product_id, pieces_count, price, includes) VALUES
(5, 6, 150.00, 'التغليف – التزيين – الرشات – الثيم حسب الطلب'),
(5, 12, 276.00, 'التغليف – التزيين – الرشات – الثيم حسب الطلب'),
(5, 20, 440.00, 'التغليف – التزيين – الرشات – الثيم حسب الطلب'),
(5, 24, 504.00, 'التغليف – التزيين – الرشات – الثيم حسب الطلب'),
(5, 30, 600.00, 'التغليف – التزيين – الرشات – الثيم حسب الطلب'),
(5, 36, 720.00, 'التغليف – التزيين – الرشات – الثيم حسب الطلب'),
(5, 40, 800.00, 'التغليف – التزيين – الرشات – الثيم حسب الطلب'),
(5, 50, 1000.00, 'التغليف – التزيين – الرشات – الثيم حسب الطلب');

-- 5. Seed Packages (For custom preset bundle deals if any)
INSERT INTO packages (name_ar, name_en, slug, description, persons_count, cupcake_count, cakepop_count, price, includes) VALUES
('باقة روليز للحفلات الصغرى', 'Rollys Small Party Bundle', 'small-party-bundle', 'تورتة 6 أفراد + 6 قطع كب كيك + 6 قطع كيك بوبس متكاملة بالثيم', 6, 6, 6, 900.00, 'التغليف الشامل والطباعة الرقمية والثريد المتكامل بالثيم'),
('باقة روليز للحفلات الكبرى', 'Rollys Mega Party Bundle', 'mega-party-bundle', 'تورتة دورين 20 فرد + 12 قطعة كب كيك + 12 قطعة كيك بوبس مميزة', 20, 12, 12, 2300.00, 'التغليف الشامل والتزيين الفاخر بالورد المجسم وأوراق الذهب');

-- 6. Seed Add-ons (Linked to Category 6)
INSERT INTO addons (addon_id, name_ar, name_en, slug, price, description) VALUES
(1, 'كوكيز مجسمة بالثيم', 'Theme Cookies', 'cookies', 45.00, 'حبة كوكيز لذيذة بتزيين عجينة سكر مطابقة لثيم الحفلة'),
(2, 'كيك بوبس إضافية بالقطعة', 'Extra Cake Pops', 'extra-cake-pops', 25.00, 'حبة كيك بوبس مغطاة بالشوكولاتة بألوان ثيم المناسبة'),
(3, 'بوكيهات كب كيك منسقة', 'Cupcake Bouquet', 'cupcake-bouquet', 350.00, 'تنسيق أنيق من قطع الكب كيك على شكل باقة ورد مميزة للهدايا'),
(4, 'بوكسات هدايا خاصة وتغليف ستان', 'Gift Box & Satin wrapping', 'gifts', 60.00, 'تغليف مميز مع شريطة حرير كرت إهداء للمواليد والمناسبات الخاصة'),
(5, 'شموع عيد ميلاد مجسمة أو أرقام', 'Number & Custom Candles', 'candles', 20.00, 'شمعة بتصميم رقم المناسبة أو أشكال كرتونية مميزة للأطفال'),
(6, 'أسماء مجسمة خشبية أو أكريليك للتورتة', 'Acrylic/Wooden Custom Names', 'custom-names', 80.00, 'اسم صاحب المناسبة مقصوص ليزر لتزيين التورتة والاحتفاظ به كذكرى');

-- 7. Seed Gallery Images
INSERT INTO gallery_images (category_id, title_ar, title_en, image_url, occasion_type, description, is_featured) VALUES
(1, 'تورتة ورد بينك ناعم', 'Girls Pink Flower Cake', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=82', 'بنات', 'طبقات كريمة ناعمة مع لمسة وردية وديكور عيد ميلاد رائع.', TRUE),
(1, 'تورتة أزرق وذهبي للأولاد', 'Boys Blue and Gold Cake', 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=900&q=82', 'أولاد', 'تصميم مرح بألوان واضحة وتفاصيل مخصصة مناسبة لأعياد الميلاد للأولاد.', TRUE),
(1, 'تورتة ثيم بطل خارق سبايدرمان', 'Spiderman Kids Cake', 'https://images.unsplash.com/photo-1602351447937-745cb720612f?auto=format&fit=crop&w=900&q=82', 'سبايدرمان', 'ألوان بطل خارق وتصميم نسيج العنكبوت مع الديكور المخصص حسب الصورة.', FALSE),
(1, 'تورتة أميرات بالتاج الذهبي', 'Princess Castle Cake', 'https://images.unsplash.com/photo-1562777717-dc6984f65a63?auto=format&fit=crop&w=900&q=82', 'أميرات', 'ألوان باستيل جذابة ولمسات ذهبية أنيقة لثيم الأميرات والقلاع الرومانسية.', FALSE),
(2, 'تورتة خطوبة دورين كلاسيكية', 'Engagement Two-Tier Cake', 'https://images.unsplash.com/photo-1605807646983-377bc5a76493?auto=format&fit=crop&w=900&q=82', 'خطوبة', 'تصميم فخم وأنيق بلون هادئ وتزيين ورد مجسم طبيعي هادئ.', TRUE),
(1, 'تورتة بيبي باستيل للمواليد', 'Baby Shower Cake', 'https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=900&q=82', 'بيبي', 'ألوان هادئة وديكورات طفولية ناعمة مناسبة لسبوع المواليد والترحيب بهم.', FALSE),
(1, 'تورتة حفل تخرج مميزة', 'Graduation Cap Cake', 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=82', 'تخرج', 'تصميم احتفالي مجسم مع قبعة التخرج وإمكانية إضافة الاسم والتاريخ.', FALSE),
(2, 'تورتة دورين فاخرة للمناسبات', 'Luxury Event Two-Tier Cake', 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=900&q=82', 'كيك دورين', 'اختيار مناسب جداً للأعداد الكبيرة والتنسيقات الفخمة الفاخرة بالذهب والورد.', TRUE),
(4, 'كب كيك ألوان باستيل للحفلات', 'Birthday Pastel Cupcakes', 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=900&q=82', 'كب كيك', 'قطع كب كيك سهلة التقديم للأطفال مع ديكور مطابق لثيم الحفلة.', TRUE),
(5, 'كيك بوبس ذهبي ملون للأطفال', 'Sprinkles Cake Pops', 'https://images.unsplash.com/photo-1559620192-032c4bc4674e?auto=format&fit=crop&w=900&q=82', 'كيك بوبس', 'إضافة رائعة ولطيفة للغاية لبوفيه عيد الميلاد أو بوكسات توزيعات الأطفال.', FALSE);

-- 8. Seed Sample Customers & Orders for Testing
INSERT INTO customers (customer_id, full_name, phone, email, address) VALUES
(1, 'فاطمة أحمد', '01098765432', 'fatima@gmail.com', 'الدقي، شارع التحرير، عمارة 15، شقة 4، الجيزة'),
(2, 'أحمد علي', '01122334455', 'ahmed@gmail.com', 'المهندسين، شارع شهاب، عمارة 8'),
(3, 'منى محمد', '01234567890', 'mona@gmail.com', 'المهندسين، شارع جامعة الدول العربية');

INSERT INTO orders (order_id, customer_id, order_code, occasion_type, event_date, delivery_type, delivery_address, status, estimated_price, final_price, notes) VALUES
(1, 1, 'RC-1001', 'عيد ميلاد بنات', '2026-05-24', 'delivery', 'الدقي، شارع التحرير، عمارة 15، شقة 4، الجيزة', 'Pending', 850.00, 850.00, 'يرجى كتابة الاسم "سارة" وتصميم رقم 5 مجسم فوق التورتة.'),
(2, 2, 'RC-1002', 'حفل خطوبة', '2026-05-26', 'pickup', '', 'In Progress', 1900.00, 1900.00, 'الاستلام في تمام الساعة 5:00 مساءً. يرجى الاهتمام بمتانة الحامل الداخلي للتورتة.'),
(3, 3, 'RC-1003', 'سبوع بيبي شاور', '2026-05-22', 'delivery', 'المهندسين، شارع جامعة الدول العربية', 'Delivered', 900.00, 900.00, 'تغليف البوكس بشريط ستان باللون الأزرق الفاتح هدية للمولود.');

INSERT INTO order_items (order_id, product_id, price_option_id, quantity, unit_price, total_price) VALUES
(1, 1, 4, 1, 850.00, 850.00), -- 10 persons cake
(2, 2, 14, 1, 1900.00, 1900.00), -- 25 persons two-tier
(3, 4, 21, 1, 900.00, 900.00); -- 24 pieces cupcakes

INSERT INTO order_customizations (order_id, cake_flavor, filling, theme, design_description, printing_required, reference_image_url) VALUES
(1, 'شوكولاتة', 'كراميل', 'ثيم أميرات ديزني ألوان باستيل وردي وذهبي', 'شكل القلعة مع أميرة ديزني في النصف', TRUE, ''),
(2, 'فانيليا', 'لوتس', 'دورين بتزيين ورد طبيعي هادئ مع لمسات أوراق الذهب', 'تزيين أنيق بورود طبيعية بيضاء هادئة', FALSE, ''),
(3, 'ماربل', 'كريمة شانتي', 'كب كيك ثيم بيبي باستيل أزرق وأبيض ورسومات أطفال', 'أشكال طفولية لطيفة من عجينة السكر وعالم الأطفال', TRUE, '');

-- 9. Seed Sample Contact Messages
INSERT INTO contact_messages (full_name, phone, email, message) VALUES
('ياسمين محمود', '01001234567', 'yasmin@yahoo.com', 'مرحباً، كنت أود الاستفسار عن إمكانية عمل تورتة كبيرة لـ 80 فرد لحفل زفاف؟ وما هو السعر المتوقع والمدة المطلوبة للحجز المسبق؟ شكراً جزيلاً.'),
('مصطفى طارق', '01119876543', 'mostafa@outlook.com', 'شغلكم ممتاز جداً والتورتة كانت رائعة في عيد ميلاد ابنتي. التوصيل كان في الموعد والتعامل راقي جداً. بالتوفيق دائماً!');
