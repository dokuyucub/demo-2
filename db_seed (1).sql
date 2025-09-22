-- Insert demo business
INSERT INTO business (id, name) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'Demo Restaurant');

-- Insert demo tables with specific tokens
INSERT INTO tables (id, business_id, table_number, table_token) VALUES 
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440000', 'Table 1', '11111111-2222-3333-4444-555555555551'),
('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440000', 'Table 2', '11111111-2222-3333-4444-555555555552'),
('660e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440000', 'Table 3', '11111111-2222-3333-4444-555555555553');

-- Insert demo products
INSERT INTO products (id, business_id, name, price) VALUES 
('770e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440000', 'Margherita Pizza', 12.99),
('770e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440000', 'Caesar Salad', 8.50),
('770e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440000', 'Coca Cola', 2.50),
('770e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440000', 'Tiramisu', 6.50);

-- Insert demo order for Table 1
INSERT INTO orders (id, table_id, order_number, total_amount, status) VALUES 
('880e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'ORD-001', 24.98, 'pending');

-- Insert demo order items
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES 
('880e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', 1, 12.99),
('880e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440002', 1, 8.50),
('880e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440003', 1, 2.50);

-- Note: To create admin users, you need to:
-- 1. Sign up through Supabase Auth UI or your app
-- 2. Insert into user_profiles table manually:
-- INSERT INTO user_profiles (id, business_id, role, email, full_name) VALUES 
-- ('your-supabase-user-id', '550e8400-e29b-41d4-a716-446655440000', 'admin', 'admin@example.com', 'Admin User');