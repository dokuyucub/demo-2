import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client for browser/frontend use
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Admin client for server-side operations
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// Database types
export interface Business {
  id: string
  name: string
  created_at: string
  updated_at: string
}

export interface Table {
  id: string
  business_id: string
  table_number: string
  table_token: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  business_id: string
  name: string
  price: number
  is_active: boolean
  created_at: string
}

export interface Order {
  id: string
  table_id: string
  order_number: string
  total_amount: number
  status: 'pending' | 'paid' | 'failed'
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  unit_price: number
  total_price: number
  created_at: string
  product?: Product
}

export interface Payment {
  id: string
  order_id: string
  amount: number
  status: 'pending' | 'paid' | 'failed'
  payment_method: string
  transaction_id?: string
  created_at: string
}

export interface UserProfile {
  id: string
  business_id: string
  role: 'admin' | 'staff'
  email: string
  full_name?: string
  created_at: string
}