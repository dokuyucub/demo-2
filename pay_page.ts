'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Order, OrderItem, Product } from '@/lib/supabase'

interface OrderWithItems extends Order {
  order_items: (OrderItem & { product: Product })[]
}

export default function PayPage() {
  const params = useParams()
  const tableToken = params.tableToken as string
  
  const [order, setOrder] = useState<OrderWithItems | null>(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'success' | 'failed'>('idle')

  useEffect(() => {
    if (tableToken) {
      fetchOrder()
    }
  }, [tableToken])

  const fetchOrder = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/pay/${tableToken}`)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch order')
      }

      setOrder(result.order)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    if (!order) return

    setPaying(true)
    setError(null)

    try {
      const response = await fetch('/api/pay/charge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: order.id,
          amount: order.total_amount,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Payment failed')
      }

      if (result.success) {
        setPaymentStatus('success')
        // Refresh order to show updated status
        setTimeout(fetchOrder, 1000)
      } else {
        setPaymentStatus('failed')
        setError(result.message || 'Payment was declined')
      }
    } catch (err: any) {
      setPaymentStatus('failed')
      setError(err.message)
    } finally {
      setPaying(false)
    }
  }

  const resetPayment = () => {
    setPaymentStatus('idle')
    setError(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your order...</p>
        </div>
      </div>
    )
  }

  if (error && !order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">❌</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={fetchOrder}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📋</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">No Active Order</h1>
            <p className="text-gray-600">There's no active order for this table yet.</p>
          </div>
        </div>
      </div>
    )
  }

  if (paymentStatus === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✅</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
            <p className="text-gray-600 mb-6">
              Your payment of <span className="font-semibold">${order.total_amount.toFixed(2)}</span> has been processed successfully.
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-800 text-sm">
                Order #{order.order_number} has been paid. Thank you for dining with us!
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 text-white px-6 py-4">
            <h1 className="text-2xl font-bold">Your Order</h1>
            <p className="text-blue-100">Order #{order.order_number}</p>
          </div>

          {/* Order Items */}
          <div className="px-6 py-4">
            <div className="space-y-3">
              {order.order_items.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.product.name}</h3>
                    <p className="text-sm text-gray-600">
                      ${item.unit_price.toFixed(2)} x {item.quantity}
                    </p>
                  </div>
                  <div className="text-lg font-semibold text-gray-900">
                    ${item.total_price.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="border-t mt-4 pt-4">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-blue-600">
                  ${order.total_amount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Section */}
          <div className="px-6 py-4 bg-gray-50 border-t">
            {order.status === 'paid' ? (
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">✅</span>
                </div>
                <p className="text-green-800 font-medium">This order has been paid</p>
              </div>
            ) : paymentStatus === 'failed' ? (
              <div className="space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">❌</span>
                    <div>
                      <h3 className="font-medium text-red-800">Payment Failed</h3>
                      <p className="text-red-600 text-sm">{error}</p>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={resetPayment}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={fetchOrder}
                    className="px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium"
                  >
                    Refresh
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-800 mb-2">Ready to Pay?</h3>
                  <p className="text-blue-600 text-sm">
                    Click the button below to securely pay for your order.
                  </p>
                </div>
                
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-700 text-sm">{error}</p>
                  </div>
                )}

                <button
                  onClick={handlePayment}
                  disabled={paying}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-4 rounded-lg font-bold text-lg transition-colors"
                >
                  {paying ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Processing Payment...
                    </div>
                  ) : (
                    `Pay $${order.total_amount.toFixed(2)}`
                  )}
                </button>

                <p className="text-xs text-gray-500 text-center">
                  This is a demo payment system. No real money will be charged.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Refresh button */}
        <div className="mt-4 text-center">
          <button
            onClick={fetchOrder}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Refresh Order
          </button>
        </div>
      </div>
    </div>
  )
}