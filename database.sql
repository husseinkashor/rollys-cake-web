-- Rolly's Cake Website Database Schema
-- MySQL 8.0+ Compatible

DROP DATABASE IF EXISTS rollys_cake_db;
CREATE DATABASE rollys_cake_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rollys_cake_db;

-- 1. Customers Table
CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150) NULL,
    address TEXT NULL,
    password_hash VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Admins Table
CREATE TABLE admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Categories Table
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name_ar VARCHAR(150) NOT NULL,
    name_en VARCHAR(150) NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    description TEXT NULL,
    image_url VARCHAR(500) NULL,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Products Table
CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name_ar VARCHAR(150) NOT NULL,
    name_en VARCHAR(150) NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    description TEXT NULL,
    base_type ENUM('cake', 'two_tier_cake', 'cake_cupcake_offer', 'cupcake', 'cake_pop', 'addon') NOT NULL,
    image_url VARCHAR(500) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Price Options Table
CREATE TABLE price_options (
    price_option_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    persons_count INT NULL,
    pieces_count INT NULL,
    cupcake_count INT NULL,
    cakepop_count INT NULL,
    price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'EGP',
    includes TEXT NULL,
    notes TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Packages Table
CREATE TABLE packages (
    package_id INT AUTO_INCREMENT PRIMARY KEY,
    name_ar VARCHAR(150) NOT NULL,
    name_en VARCHAR(150) NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    description TEXT NULL,
    persons_count INT NULL,
    cupcake_count INT DEFAULT 0,
    cakepop_count INT DEFAULT 0,
    price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'EGP',
    includes TEXT NULL,
    image_url VARCHAR(500) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Orders Table
CREATE TABLE orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    order_code VARCHAR(50) UNIQUE NOT NULL,
    occasion_type VARCHAR(100) NULL,
    event_date DATE NULL,
    delivery_type ENUM('pickup', 'delivery') DEFAULT 'pickup',
    delivery_address TEXT NULL,
    status ENUM('Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered', 'Cancelled') DEFAULT 'Pending',
    estimated_price DECIMAL(10,2) NULL,
    final_price DECIMAL(10,2) NULL,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Order Items Table
CREATE TABLE order_items (
    order_item_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NULL,
    package_id INT NULL,
    price_option_id INT NULL,
    quantity INT DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    item_notes TEXT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE SET NULL,
    FOREIGN KEY (package_id) REFERENCES packages(package_id) ON DELETE SET NULL,
    FOREIGN KEY (price_option_id) REFERENCES price_options(price_option_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Order Customizations Table
CREATE TABLE order_customizations (
    customization_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    cake_flavor VARCHAR(100) NULL,
    filling VARCHAR(100) NULL,
    theme VARCHAR(150) NULL,
    design_description TEXT NULL,
    printing_required BOOLEAN DEFAULT TRUE,
    decoration_notes TEXT NULL,
    reference_image_url VARCHAR(500) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Add-ons Table
CREATE TABLE addons (
    addon_id INT AUTO_INCREMENT PRIMARY KEY,
    name_ar VARCHAR(150) NOT NULL,
    name_en VARCHAR(150) NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    price DECIMAL(10,2) NULL,
    description TEXT NULL,
    image_url VARCHAR(500) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Order Add-ons Table
CREATE TABLE order_addons (
    order_addon_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    addon_id INT NOT NULL,
    quantity INT DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (addon_id) REFERENCES addons(addon_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Gallery Images Table
CREATE TABLE gallery_images (
    image_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NULL,
    title_ar VARCHAR(150) NOT NULL,
    title_en VARCHAR(150) NULL,
    image_url VARCHAR(500) NOT NULL,
    occasion_type VARCHAR(100) NULL,
    description TEXT NULL,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Order Status History Table
CREATE TABLE order_status_history (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    old_status VARCHAR(50) NULL,
    new_status VARCHAR(50) NOT NULL,
    changed_by_admin_id INT NULL,
    note TEXT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by_admin_id) REFERENCES admins(admin_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Contact Messages Table
CREATE TABLE contact_messages (
    message_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NULL,
    email VARCHAR(150) NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ==========================================
-- INDEXES FOR HIGH PERFORMANCE
-- ==========================================
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_event_date ON orders(event_date);
CREATE INDEX idx_orders_code ON orders(order_code);


-- ==========================================
-- DATABASE VIEWS
-- ==========================================

-- View 1: Active Menu
CREATE OR REPLACE VIEW view_active_menu AS
SELECT 
    c.category_id,
    c.name_ar AS category_name_ar,
    c.slug AS category_slug,
    c.description AS category_description,
    c.image_url AS category_image_url,
    p.product_id,
    p.name_ar AS product_name_ar,
    p.slug AS product_slug,
    p.description AS product_description,
    p.base_type,
    p.image_url AS product_image_url,
    po.price_option_id,
    po.persons_count,
    po.pieces_count,
    po.cupcake_count,
    po.cakepop_count,
    po.price,
    po.currency,
    po.includes,
    po.notes AS price_option_notes
FROM categories c
JOIN products p ON c.category_id = p.category_id
JOIN price_options po ON p.product_id = po.product_id
WHERE c.is_active = TRUE 
  AND p.is_active = TRUE 
  AND po.is_active = TRUE
ORDER BY c.sort_order, p.product_id, po.price;

-- View 2: Detailed Orders Summary
CREATE OR REPLACE VIEW view_order_details AS
SELECT 
    o.order_id,
    o.order_code,
    o.occasion_type,
    o.event_date,
    o.delivery_type,
    o.delivery_address,
    o.status,
    o.estimated_price,
    o.final_price,
    o.notes AS order_notes,
    o.created_at AS order_created_at,
    c.customer_id,
    c.full_name AS customer_name,
    c.phone AS customer_phone,
    c.email AS customer_email,
    c.address AS customer_address,
    oc.cake_flavor,
    oc.filling,
    oc.theme,
    oc.design_description,
    oc.printing_required,
    oc.decoration_notes,
    oc.reference_image_url
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
LEFT JOIN order_customizations oc ON o.order_id = oc.order_id;

-- View 3: Customer Orders History
CREATE OR REPLACE VIEW view_customer_orders AS
SELECT 
    c.customer_id,
    c.full_name,
    c.phone,
    c.email,
    COUNT(o.order_id) AS total_orders,
    SUM(CASE WHEN o.status = 'Delivered' THEN 1 ELSE 0 END) AS completed_orders,
    SUM(IFNULL(o.final_price, IFNULL(o.estimated_price, 0))) AS total_spent
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
GROUP BY c.customer_id;

-- View 4: Admin Dashboard Order Summary
CREATE OR REPLACE VIEW view_admin_order_summary AS
SELECT 
    order_id,
    order_code,
    customer_name,
    customer_phone,
    occasion_type,
    event_date,
    delivery_type,
    status,
    estimated_price,
    final_price,
    order_created_at
FROM view_order_details
ORDER BY order_created_at DESC;


-- ==========================================
-- DATABASE TRIGGERS
-- ==========================================

DELIMITER $$

-- Trigger 1: Auto calculate order item total price
CREATE TRIGGER before_order_items_insert
BEFORE INSERT ON order_items
FOR EACH ROW
BEGIN
    SET NEW.total_price = NEW.quantity * NEW.unit_price;
END$$

-- Trigger 2: Auto calculate order addon total price
CREATE TRIGGER before_order_addons_insert
BEFORE INSERT ON order_addons
FOR EACH ROW
BEGIN
    SET NEW.total_price = NEW.quantity * NEW.unit_price;
END$$

-- Trigger 3: Log order status changes automatically
CREATE TRIGGER after_order_status_update
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO order_status_history (order_id, old_status, new_status, note)
        VALUES (NEW.order_id, OLD.status, NEW.status, 'Status changed automatically via system/admin update.');
    END IF;
END$$

DELIMITER ;


-- ==========================================
-- STORED PROCEDURES
-- ==========================================

DELIMITER $$

-- Procedure 1: Create a complete order transactionally
CREATE PROCEDURE create_order(
    IN p_full_name VARCHAR(150),
    IN p_phone VARCHAR(30),
    IN p_email VARCHAR(150),
    IN p_address TEXT,
    IN p_occasion_type VARCHAR(100),
    IN p_event_date DATE,
    IN p_delivery_type VARCHAR(50),
    IN p_delivery_address TEXT,
    IN p_notes TEXT,
    IN p_estimated_price DECIMAL(10,2),
    
    -- Product item inputs (for a single main product/package, extending for items)
    IN p_product_id INT,
    IN p_package_id INT,
    IN p_price_option_id INT,
    IN p_quantity INT,
    IN p_unit_price DECIMAL(10,2),
    
    -- Customizations inputs
    IN p_cake_flavor VARCHAR(100),
    IN p_filling VARCHAR(100),
    IN p_theme VARCHAR(150),
    IN p_design_description TEXT,
    IN p_printing_required BOOLEAN,
    IN p_reference_image_url VARCHAR(500),
    
    OUT p_order_code_out VARCHAR(50)
)
BEGIN
    DECLARE v_customer_id INT;
    DECLARE v_order_id INT;
    DECLARE v_order_code VARCHAR(50);
    
    -- Transaction handling
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- 1. Resolve customer by phone
    SELECT customer_id INTO v_customer_id FROM customers WHERE phone = p_phone LIMIT 1;
    
    IF v_customer_id IS NULL THEN
        INSERT INTO customers (full_name, phone, email, address)
        VALUES (p_full_name, p_phone, p_email, p_address);
        SET v_customer_id = LAST_INSERT_ID();
    ELSE
        -- Update details if provided
        UPDATE customers 
        SET full_name = p_full_name, 
            email = IFNULL(p_email, email), 
            address = IFNULL(p_address, address)
        WHERE customer_id = v_customer_id;
    END IF;

    -- 2. Generate unique order code
    SET v_order_code = CONCAT('RC-', UNIX_TIMESTAMP(), '-', FLOOR(RAND() * 900 + 100));
    SET p_order_code_out = v_order_code;

    -- 3. Create main order record
    INSERT INTO orders (customer_id, order_code, occasion_type, event_date, delivery_type, delivery_address, status, estimated_price, final_price, notes)
    VALUES (v_customer_id, v_order_code, p_occasion_type, p_event_date, p_delivery_type, p_delivery_address, 'Pending', p_estimated_price, p_estimated_price, p_notes);
    
    SET v_order_id = LAST_INSERT_ID();

    -- 4. Create main order item
    IF p_product_id IS NOT NULL OR p_package_id IS NOT NULL THEN
        INSERT INTO order_items (order_id, product_id, package_id, price_option_id, quantity, unit_price, total_price)
        VALUES (v_order_id, p_product_id, p_package_id, p_price_option_id, p_quantity, p_unit_price, p_quantity * p_unit_price);
    END IF;

    -- 5. Create customization if it's a cake/cupcake order
    IF p_cake_flavor IS NOT NULL OR p_filling IS NOT NULL OR p_theme IS NOT NULL THEN
        INSERT INTO order_customizations (order_id, cake_flavor, filling, theme, design_description, printing_required, reference_image_url)
        VALUES (v_order_id, p_cake_flavor, p_filling, p_theme, p_design_description, p_printing_required, p_reference_image_url);
    END IF;

    COMMIT;
END$$

-- Procedure 2: Securely update order status
CREATE PROCEDURE update_order_status(
    IN p_order_id INT,
    IN p_new_status VARCHAR(50),
    IN p_admin_id INT,
    IN p_note TEXT
)
BEGIN
    DECLARE v_old_status VARCHAR(50);
    
    SELECT status INTO v_old_status FROM orders WHERE order_id = p_order_id;
    
    IF v_old_status IS NOT NULL AND v_old_status <> p_new_status THEN
        -- Transaction
        START TRANSACTION;
        
        UPDATE orders SET status = p_new_status WHERE order_id = p_order_id;
        
        -- Insert status tracking history
        INSERT INTO order_status_history (order_id, old_status, new_status, changed_by_admin_id, note)
        VALUES (p_order_id, v_old_status, p_new_status, p_admin_id, p_note);
        
        COMMIT;
    END IF;
END$$

-- Procedure 3: Get orders by status
CREATE PROCEDURE get_orders_by_status(
    IN p_status VARCHAR(50)
)
BEGIN
    SELECT * FROM view_order_details WHERE status = p_status ORDER BY order_created_at DESC;
END$$

-- Procedure 4: Get customer order history
CREATE PROCEDURE get_customer_order_history(
    IN p_customer_phone VARCHAR(30)
)
BEGIN
    SELECT * FROM view_order_details WHERE customer_phone = p_customer_phone ORDER BY order_created_at DESC;
END$$

DELIMITER ;
