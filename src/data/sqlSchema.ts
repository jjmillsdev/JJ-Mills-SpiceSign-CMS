export const SUPABASE_SQL_SCHEMA = `-- ==============================================================================
-- JJ MILLS DIGITAL SIGNAGE & CMS - SUPABASE DATABASE SCHEMA
-- Outlet: JJ Mills Curry Processing Outlet, Colombo, Sri Lanka
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 2. CREATE TABLE: products
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    current_price NUMERIC(10, 2) NOT NULL CHECK (current_price >= 0),
    image_url TEXT NOT NULL,
    discount NUMERIC(5, 2) DEFAULT NULL CHECK (discount IS NULL OR (discount >= 0 AND discount <= 100)),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    qr_code_url TEXT,
    category TEXT NOT NULL DEFAULT 'Curry Powders & Pastes',
    spice_level SMALLINT DEFAULT 3 CHECK (spice_level BETWEEN 1 AND 5),
    net_weight TEXT DEFAULT '500g',
    portions JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for products
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products (is_active);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);
CREATE INDEX IF NOT EXISTS idx_products_updated_at ON public.products (updated_at DESC);

-- ------------------------------------------------------------------------------
-- 3. CREATE TABLE: price_history
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.price_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    product_name TEXT,
    old_price NUMERIC(10, 2) NOT NULL,
    new_price NUMERIC(10, 2) NOT NULL,
    change_reason TEXT NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for price history
CREATE INDEX IF NOT EXISTS idx_price_history_product_id ON public.price_history (product_id);
CREATE INDEX IF NOT EXISTS idx_price_history_changed_at ON public.price_history (changed_at DESC);

-- ------------------------------------------------------------------------------
-- 4. CREATE TABLE: shop_settings
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shop_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_name TEXT NOT NULL DEFAULT 'JJ Mills',
    tagline TEXT NOT NULL DEFAULT 'Authentic Curry Processing & Spice Blends',
    location TEXT NOT NULL DEFAULT 'Main Street, Pettah, Colombo 11, Sri Lanka',
    opening_time TIME NOT NULL DEFAULT '09:00:00',
    closing_time TIME NOT NULL DEFAULT '21:00:00',
    schedule JSONB, -- Granular weekly schedule { weekdays_opening, wednesday_status, wednesday_opening, saturday_opening, sunday_opening... }
    wednesday_status TEXT DEFAULT 'closed',
    wednesday_opening TIME DEFAULT '09:00:00',
    wednesday_closing TIME DEFAULT '14:00:00',
    wednesday_note TEXT DEFAULT 'Closed on Wednesday for Fresh Milling & Maintenance',
    weekend_same_hours BOOLEAN DEFAULT false,
    saturday_opening TIME DEFAULT '08:30:00',
    saturday_closing TIME DEFAULT '22:00:00',
    sunday_opening TIME DEFAULT '08:30:00',
    sunday_closing TIME DEFAULT '20:00:00',
    special_notice TEXT,
    music_file_url TEXT,
    whatsapp_number TEXT NOT NULL DEFAULT '94771234567',
    currency_symbol TEXT NOT NULL DEFAULT '₨',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 5. CREATE TABLE: users (Custom owner authentication)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email TEXT,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 6. ROW-LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Allow public read access for the Digital Signage displays
CREATE POLICY "Public Read Access for Products" ON public.products
    FOR SELECT USING (true);

CREATE POLICY "Public Read Access for Shop Settings" ON public.shop_settings
    FOR SELECT USING (true);

CREATE POLICY "Public Read Access for Price History" ON public.price_history
    FOR SELECT USING (true);

-- Allow full mutations via anon/authenticated roles for CMS management
CREATE POLICY "Allow All Access for Products Management" ON public.products
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow All Access for Price History Management" ON public.price_history
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow All Access for Shop Settings Management" ON public.shop_settings
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow User Verification" ON public.users
    FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- 7. SUPABASE STORAGE BUCKET CONFIGURATION
-- ------------------------------------------------------------------------------
-- Run this in Supabase SQL editor or create a Public bucket named 'product-images'
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public Access to Product Images" ON storage.objects
    FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "Upload Access for Product Images" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Update Access for Product Images" ON storage.objects
    FOR UPDATE USING (bucket_id = 'product-images');

CREATE POLICY "Delete Access for Product Images" ON storage.objects
    FOR DELETE USING (bucket_id = 'product-images');

-- ------------------------------------------------------------------------------
-- 8. SAMPLE DATA INSERTS (10 authentic curry items + settings + user)
-- ------------------------------------------------------------------------------

-- Seed Owner User (Username: owner, Password: sample123)
-- bcrypt hash for 'sample123'
INSERT INTO public.users (id, username, password_hash, email)
VALUES (
    'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
    'owner',
    '$2a$10$wN10UfV72n3ZlhgJ3h1Rqu0f2l8eN8y9XfL6Bv1sY/4TjG9iHkW5i',
    'jjmillssales@gmail.com'
) ON CONFLICT (username) DO NOTHING;

-- Seed Shop Settings
INSERT INTO public.shop_settings (id, shop_name, tagline, location, opening_time, closing_time, special_notice, music_file_url, whatsapp_number, currency_symbol)
VALUES (
    'b2c3d4e5-f6a7-4b6c-9d0e-1f2a3b4c5d6e',
    'JJ Mills',
    'Authentic Curry Processing & Spice Blends',
    'Main Street, Pettah, Colombo 11, Sri Lanka',
    '09:00:00',
    '21:00:00',
    '✨ Freshly milled batches available every morning from 9:30 AM! Wholesale bulk orders welcome.',
    'https://cdn.freesound.org/previews/518/518428_6142149-lq.mp3',
    '94771234567',
    '₨'
) ON CONFLICT (id) DO NOTHING;

-- Seed 10 Authentic Sri Lankan Curry Products
INSERT INTO public.products (id, name, description, current_price, image_url, discount, is_active, category, spice_level, net_weight)
VALUES
(
    '00000000-0000-0000-0000-000000000001',
    'JJ Roasted Chicken Curry Paste & Mix',
    'Slow-roasted Ceylon spices with coriander, cumin, and dried chili for rich, dark aromatic chicken curry.',
    850.00,
    'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=1200&q=80',
    10.00,
    true,
    'Curry Powders & Pastes',
    4,
    '500g Pack'
),
(
    '00000000-0000-0000-0000-000000000002',
    'Jaffna Fish Curry Special Blend',
    'Authentic northern style blend with roasted fenugreek, goraka (gamboge), and black pepper. Perfect for seafood.',
    920.00,
    'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1200&q=80',
    NULL,
    true,
    'Curry Powders & Pastes',
    5,
    '450g Pack'
),
(
    '00000000-0000-0000-0000-000000000003',
    'Ceylon Beef Black Curry Paste (Kalu Pol)',
    'Traditional toasted coconut and dark roasted spices paste delivering deep caramelized spicy flavors.',
    1150.00,
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    5.00,
    true,
    'Processed Meats & Seafood',
    4,
    '600g Portion'
),
(
    '00000000-0000-0000-0000-000000000004',
    'Traditional Sri Lankan Vegetable Curry Mix',
    'Mild, fragrant unroasted raw curry powder mix infused with Ceylon cinnamon, cardamom, and turmeric.',
    650.00,
    'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80',
    15.00,
    true,
    'Vegetarian Specials',
    2,
    '400g Pack'
),
(
    '00000000-0000-0000-0000-000000000005',
    'Spicy Mutton Chukka & Curry Mix',
    'Heavy crushed black pepper, fennel, cloves, and dry roasted chilies crafted for tender mutton and lamb.',
    1450.00,
    'https://images.unsplash.com/photo-1545247181-516773cae7be?auto=format&fit=crop&w=1200&q=80',
    NULL,
    true,
    'Processed Meats & Seafood',
    5,
    '500g Pack'
),
(
    '00000000-0000-0000-0000-000000000006',
    'Colombo Lagoon Prawn Curry Kit',
    'Creamy coconut cream base infused with fresh curry leaves, mustard seeds, and crushed red chilies.',
    1350.00,
    'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1200&q=80',
    8.00,
    true,
    'Processed Meats & Seafood',
    3,
    '500g Kit'
),
(
    '00000000-0000-0000-0000-000000000007',
    'Creamy Coconut Dhal Curry Masala',
    'Golden red lentil spice blend with tempered mustard seeds, garlic flakes, and sun-dried curry leaves.',
    480.00,
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80',
    NULL,
    true,
    'Vegetarian Specials',
    2,
    '350g Pack'
),
(
    '00000000-0000-0000-0000-000000000008',
    'Sri Lankan Spiced Paneer Masala',
    'Rich tomato, roasted cumin, and cashew paste seasoned for savory cottage cheese and vegetable curries.',
    780.00,
    'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=1200&q=80',
    10.00,
    true,
    'Vegetarian Specials',
    3,
    '400g Pack'
),
(
    '00000000-0000-0000-0000-000000000009',
    'JJ Signature Dum Biryani Spice Blend',
    'Aromatic star anise, royal mace, saffron, nutmeg, and black cardamom for authentic Ceylon-style Dum Biryani.',
    980.00,
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80',
    NULL,
    true,
    'Signature Specialties',
    3,
    '250g Jar'
),
(
    '00000000-0000-0000-0000-000000000010',
    'Ceylon Spiced Yellow Rice Seasoning',
    'Fragrant ghee-tempered turmeric, crushed lemongrass, pandan leaves (rampe), and Ceylon cloves seasoning.',
    520.00,
    'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80',
    5.00,
    true,
    'Rice & Accompaniments',
    1,
    '300g Pack'
)
ON CONFLICT (id) DO NOTHING;

-- Seed Sample Price History Audit Trail
INSERT INTO public.price_history (product_id, product_name, old_price, new_price, change_reason, changed_at)
VALUES
('00000000-0000-0000-0000-000000000001', 'JJ Roasted Chicken Curry Paste & Mix', 780.00, 850.00, 'Raw spice commodity cost increase (coriander & cumin import duty)', NOW() - INTERVAL '3 days'),
('00000000-0000-0000-0000-000000000001', 'JJ Roasted Chicken Curry Paste & Mix', 720.00, 780.00, 'Fuel and processing milling cost adjustment', NOW() - INTERVAL '30 days'),
('00000000-0000-0000-0000-000000000002', 'Jaffna Fish Curry Special Blend', 850.00, 920.00, 'Seasonal high-grade fenugreek & goraka price surge', NOW() - INTERVAL '5 days'),
('00000000-0000-0000-0000-000000000003', 'Ceylon Beef Black Curry Paste (Kalu Pol)', 1050.00, 1150.00, 'Toasted coconut and pure black pepper export-grade adjustment', NOW() - INTERVAL '1 day'),
('00000000-0000-0000-0000-000000000004', 'Traditional Sri Lankan Vegetable Curry Mix', 600.00, 650.00, 'Premium Alba Ceylon cinnamon grade upgrade', NOW() - INTERVAL '8 days'),
('00000000-0000-0000-0000-000000000005', 'Spicy Mutton Chukka & Curry Mix', 1350.00, 1450.00, 'Market price increase on whole clove and mace spices', NOW() - INTERVAL '12 days'),
('00000000-0000-0000-0000-000000000006', 'Colombo Lagoon Prawn Curry Kit', 1250.00, 1350.00, 'New vacuum packaging seal and recipe enrichment', NOW() - INTERVAL '2 days'),
('00000000-0000-0000-0000-000000000007', 'Creamy Coconut Dhal Curry Masala', 450.00, 480.00, 'Transport and packaging cost adjustment', NOW() - INTERVAL '9 days'),
('00000000-0000-0000-0000-000000000009', 'JJ Signature Dum Biryani Spice Blend', 900.00, 980.00, 'Pure Iranian saffron infusion ratio enhancement', NOW() - INTERVAL '6 days');
`;
