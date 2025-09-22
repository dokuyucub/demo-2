'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

interface ReportData {
  totalOrders: number
  totalPaid: number
  totalPending: number
  revenueToday: number
  revenueTotal: number
}

export default function ReportsView() {
  const [reportData, setReportData] = useState<ReportData>({
    totalOrders: 0,
    totalPaid: 0,
    totalPending: 0,
    revenueToday: 0,
    revenueTotal: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async () => {
    try {
      // Get all orders
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('total_amount, status, created_at')

      if (ordersError) throw ordersError

      // Calculate metrics
      const totalOrders = orders?.length || 0
      const paidOrders = orders?.filter(o => o.status === 'paid') || []
      const pendingOrders = orders?.filter(o => o.status === 'pending') || []
      
      const totalPaid = paidOrders.length
      const totalPending = pendingOrders.length
      
      const revenueTotal = paidOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0)
      
      // Calculate today's revenue
      const today = new Date().toISOString().split('T')[0]
      const todayOrders = paidOrders.filter(order => 
        order.created_at.startsWith(today)
      )
      const revenueToday = todayOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0)

      setReportData({
        totalOrders,
        totalPaid,
        totalPending,
        revenueToday,
        revenueTotal,
      })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-4">Loading reports...</div>
  }

  if (error) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error loading reports: {error}
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="border-4 border-dashed border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Reports & Analytics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Total Orders */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">📋</span>
                </div>
              </div>
              <div className="ml-4">
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Total Orders
                </h4>
                <p className="text-2xl font-bold text-gray-900">{reportData.totalOrders}</p>
              </div>
            </div>
          </div>

          {/* Paid Orders */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">✅</span>
                </div>
              </div>
              <div className="ml-4">
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Paid Orders
                </h4>
                <p className="text-2xl font-bold text-gray-900">{reportData.totalPaid}</p>
              </div>
            </div>
          </div>

          {/* Pending Orders */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <span className="text-yellow-600 font-bold">⏳</span>
                </div>
              </div>
              <div className="ml-4">
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Pending Orders
                </h4>
                <p className="text-2xl font-bold text-gray-900">{reportData.totalPending}</p>
              </div>
            </div>
          </div>

          {/* Today's Revenue */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-bold">💰</span>
                </div>
              </div>
              <div className="ml-4">
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Today's Revenue
                </h4>
                <p className="text-2xl font-bold text-gray-900">
                  ${reportData.revenueToday.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Total Revenue */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-bold">📈</span>
                </div>
              </div>
              <div className="ml-4">
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Total Revenue
                </h4>
                <p className="text-2xl font-bold text-gray-900">
                  ${reportData.revenueTotal.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Success Rate */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-teal-600 font-bold">📊</span>
                </div>
              </div>
              <div className="ml-4">
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Payment Success Rate
                </h4>
                <p className="text-2xl font-bold text-gray-900">
                  {reportData.totalOrders > 0 
                    ? Math.round((reportData.totalPaid / reportData.totalOrders) * 100)
                    : 0
                  }%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={fetchReportData}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
          >
            Refresh Data
          </button>
        </div>
      </div>
    </div>
  )
}