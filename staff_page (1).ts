'use client'

import { useState, useEffect } from 'react'
import { supabase, Table, Order, OrderItem, Product } from '@/lib/supabase'
import Link from 'next/link'

interface TableWithOrder extends Table {
  orders?: (Order & { order_items?: (OrderItem & { product?: Product })[] })[]
}

export default function StaffPage() {
  const [tables, setTables] = useState<TableWithOrder[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch tables with their orders
      const { data: tablesData, error: tablesError } = await supabase
        .from('tables')
        .select(`
          *,
          orders!orders_table_id_fkey(
            *,
            order_items!order_items_order_id_fkey(
              *,
              product:products!order_items_product_id_fkey(*)
            )
          )
        `)
        .order('table_number')

      if (tablesError) throw tablesError

      // Fetch all products for adding items
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (productsError) throw productsError

      setTables(tablesData || [])
      setProducts(productsData || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading staff panel...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">Staff Panel</h1>
            </div>
            <Link
              href="/"
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="border-4 border-dashed border-gray-200 rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">Table Orders</h3>
              <button
                onClick={fetchData}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Refresh
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tables.map((table) => (
                <TableCard
                  key={table.id}
                  table={table}
                  products={products}
                  onOrderUpdate={fetchData}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TableCard({ 
  table, 
  products, 
  onOrderUpdate 
}: { 
  table: TableWithOrder
  products: Product[]
  onOrderUpdate: () => void
}) {
  const [selectedProduct, setSelectedProduct] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  // Get the active (pending) order for this table
  const activeOrder = table.orders?.find(order => order.status === 'pending')
  const hasOrder = !!activeOrder

  const addOrderItem = async () => {
    if (!selectedProduct || !activeOrder) return

    setAdding(true)
    try {
      const product = products.find(p => p.id === selectedProduct)
      if (!product) throw new Error('Product not found')

      const { error } = await supabase
        .from('order_items')
        .insert({
          order_id: activeOrder.id,
          product_id: selectedProduct,
          quantity: quantity,
          unit_price: product.price,
        })

      if (error) throw error

      // Update order total
      const newTotal = (activeOrder.total_amount || 0) + (product.price * quantity)
      await supabase
        .from('orders')
        .update({ 
          total_amount: newTotal,
          updated_at: new Date().toISOString()
        })
        .eq('id', activeOrder.id)

      setSelectedProduct('')
      setQuantity(1)
      onOrderUpdate()
    } catch (err: any) {
      alert('Failed to add item: ' + err.message)
    } finally {
      setAdding(false)
    }
  }

  const removeOrderItem = async (itemId: string, itemTotal: number) => {
    if (!activeOrder) return

    try {
      const { error } = await supabase
        .from('order_items')
        .delete()
        .eq('id', itemId)

      if (error) throw error

      // Update order total
      const newTotal = Math.max(0, (activeOrder.total_amount || 0) - itemTotal)
      await supabase
        .from('orders')
        .update({ 
          total_amount: newTotal,
          updated_at: new Date().toISOString()
        })
        .eq('id', activeOrder.id)

      onOrderUpdate()
    } catch (err: any) {
      alert('Failed to remove item: ' + err.message)
    }
  }

  const createNewOrder = async () => {
    try {
      const orderNumber = `ORD-${Date.now()}`
      const { error } = await supabase
        .from('orders')
        .insert({
          table_id: table.id,
          order_number: orderNumber,
          total_amount: 0,
          status: 'pending'
        })

      if (error) throw error
      onOrderUpdate()
    } catch (err: any) {
      alert('Failed to create order: ' + err.message)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
      <h4 className="text-lg font-semibold text-gray-900 mb-4">{table.table_number}</h4>
      
      {!hasOrder ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">No active order</p>
          <button
            onClick={createNewOrder}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Start New Order
          </button>
        </div>
      ) : (
        <>
          {/* Order items list */}
          <div className="mb-4">
            <h5 className="font-medium text-gray-900 mb-2">
              Order #{activeOrder.order_number}
            </h5>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {activeOrder.order_items?.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <span>
                    {item.quantity}x {item.product?.name || 'Unknown'} 
                    <span className="text-gray-500 ml-1">
                      (${item.unit_price})
                    </span>
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">${item.total_price?.toFixed(2)}</span>
                    <button
                      onClick={() => removeOrderItem(item.id, item.total_price || 0)}
                      className="text-red-600 hover:text-red-800 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )) || []}
            </div>
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between items-center font-semibold">
                <span>Total:</span>
                <span>${activeOrder.total_amount?.toFixed(2) || '0.00'}</span>
              </div>
            </div>
          </div>

          {/* Add item form */}
          <div className="border-t pt-4">
            <h6 className="text-sm font-medium text-gray-900 mb-2">Add Item</h6>
            <div className="space-y-2">
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full px-3 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Select product...</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - ${product.price}
                  </option>
                ))}
              </select>
              
              <div className="flex space-x-2">
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={addOrderItem}
                  disabled={!selectedProduct || adding}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-3 py-1 rounded text-sm font-medium"
                >
                  {adding ? 'Adding...' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      
      {/* QR link */}
      <div className="mt-4 pt-4 border-t">
        <p className="text-xs text-gray-500">
          Customer link: /pay/{table.table_token}
        </p>
      </div>
    </div>
  )
}