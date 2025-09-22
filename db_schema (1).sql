-- Enable RLS
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create enum for user roles
CREATE TYPE user_role AS ENUM ('admin', 'staff');

-- Create enum for payment status
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed');

-- Business table
CREATE TABLE business (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tables table
CREATE TABLE tables (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id UUID REFERENCES business(id) ON DELETE CASCADE,
  table_number TEXT NOT NULL,
  table_token UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(business_id, table_number)
);

-- Products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id UUID REFERENCES business(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  table_id UUID REFERENCES tables(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL,
  total_amount DECIMAL(10,2) DEFAULT 0,
  status payment_status DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments table
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  status payment_status DEFAULT 'pending',
  payment_method TEXT DEFAULT 'mock',
  transaction_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User profiles table (extends Supabase auth.users)
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  business_id UUID REFERENCES business(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE business ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Business policies
CREATE POLICY "Users can view their own business" ON business
  FOR SELECT USING (id IN (
    SELECT business_id FROM user_profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Admins can manage their business" ON business
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND business_id = business.id AND role = 'admin'
    )
  );

-- Tables policies
CREATE POLICY "Users can view tables from their business" ON tables
  FOR SELECT USING (business_id IN (
    SELECT business_id FROM user_profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Admins can manage tables in their business" ON tables
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND business_id = tables.business_id AND role = 'admin'
    )
  );

-- Products policies
CREATE POLICY "Users can view products from their business" ON products
  FOR SELECT USING (business_id IN (
    SELECT business_id FROM user_profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Admins can manage products in their business" ON products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND business_id = products.business_id AND role = 'admin'
    )
  );

-- Orders policies
CREATE POLICY "Users can view orders from their business tables" ON orders
  FOR SELECT USING (table_id IN (
    SELECT t.id FROM tables t
    JOIN user_profiles up ON up.business_id = t.business_id
    WHERE up.id = auth.uid()
  ));

CREATE POLICY "Staff can manage orders from their business tables" ON orders
  FOR ALL USING (
    table_id IN (
      SELECT t.id FROM tables t
      JOIN user_profiles up ON up.business_id = t.business_id
      WHERE up.id = auth.uid()
    )
  );

-- Order items policies
CREATE POLICY "Users can view order items from their business" ON order_items
  FOR SELECT USING (order_id IN (
    SELECT o.id FROM orders o
    JOIN tables t ON t.id = o.table_id
    JOIN user_profiles up ON up.business_id = t.business_id
    WHERE up.id = auth.uid()
  ));

CREATE POLICY "Staff can manage order items from their business" ON order_items
  FOR ALL USING (
    order_id IN (
      SELECT o.id FROM orders o
      JOIN tables t ON t.id = o.table_id
      JOIN user_profiles up ON up.business_id = t.business_id
      WHERE up.id = auth.uid()
    )
  );

-- Payments policies
CREATE POLICY "Users can view payments from their business" ON payments
  FOR SELECT USING (order_id IN (
    SELECT o.id FROM orders o
    JOIN tables t ON t.id = o.table_id
    JOIN user_profiles up ON up.business_id = t.business_id
    WHERE up.id = auth.uid()
  ));

CREATE POLICY "System can manage payments" ON payments
  FOR ALL USING (true);

-- User profiles policies
CREATE POLICY "Users can view their own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create indexes for performance
CREATE INDEX idx_tables_business_id ON tables(business_id);
CREATE INDEX idx_tables_token ON tables(table_token);
CREATE INDEX idx_orders_table_id ON orders(table_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_user_profiles_business_id ON user_profiles(business_id);