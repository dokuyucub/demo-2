'use client'

import { useState, useEffect } from 'react'
import { supabase, Table } from '@/lib/supabase'
import QRCode from 'qrcode'

export default function TablesManager() {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [newTableNumber, setNewTableNumber] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTables()
  }, [])

  const fetchTables = async () => {
    try {
      const { data, error } = await supabase
        .from('tables')
        .select('*')
        .order('table_number')

      if (error) throw error
      setTables(data || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const createTable = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTableNumber.trim()) return

    setCreating(true)
    setError(null)

    try {
      const response = await fetch('/api/admin/table', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          table_number: newTableNumber.trim(),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create table')
      }

      setNewTableNumber('')
      fetchTables()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  const deleteTable = async (tableId: string) => {
    if (!confirm('Are you sure you want to delete this table?')) return

    try {
      const response = await fetch(`/api/admin/table/${tableId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Failed to delete table')
      }

      fetchTables()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const generateQRCodeDataURL = async (tableToken: string): Promise<string> => {
    const url = `${process.env.NEXT_PUBLIC_APP_BASE_URL || window.location.origin}/pay/${tableToken}`
    return await QRCode.toDataURL(url)
  }

  const downloadQR = async (table: Table, format: 'png' | 'svg') => {
    try {
      const url = `${process.env.NEXT_PUBLIC_APP_BASE_URL || window.location.origin}/pay/${table.table_token}`
      
      if (format === 'png') {
        const dataURL = await QRCode.toDataURL(url)
        const link = document.createElement('a')
        link.href = dataURL
        link.download = `table-${table.table_number}-qr.png`
        link.click()
      } else {
        const svgString = await QRCode.toString(url, { type: 'svg' })
        const blob = new Blob([svgString], { type: 'image/svg+xml' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `table-${table.table_number}-qr.svg`
        link.click()
      }
    } catch (err) {
      console.error('Failed to generate QR code:', err)
    }
  }

  if (loading) {
    return <div className="text-center py-4">Loading tables...</div>
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="border-4 border-dashed border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Table Management</h3>
        
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Create new table form */}
        <form onSubmit={createTable} className="mb-8 flex gap-4">
          <input
            type="text"
            value={newTableNumber}
            onChange={(e) => setNewTableNumber(e.target.value)}
            placeholder="Table number (e.g., Table 4)"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={creating}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Table'}
          </button>
        </form>

        {/* Tables list */}
        <div className="space-y-4">
          {tables.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No tables created yet.</p>
          ) : (
            tables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                onDelete={deleteTable}
                onDownloadQR={downloadQR}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function TableCard({ 
  table, 
  onDelete, 
  onDownloadQR 
}: { 
  table: Table
  onDelete: (id: string) => void
  onDownloadQR: (table: Table, format: 'png' | 'svg') => void
}) {
  const [qrDataURL, setQrDataURL] = useState<string>('')

  useEffect(() => {
    const generateQR = async () => {
      const url = `${process.env.NEXT_PUBLIC_APP_BASE_URL || window.location.origin}/pay/${table.table_token}`
      const dataURL = await QRCode.toDataURL(url)
      setQrDataURL(dataURL)
    }
    generateQR()
  }, [table.table_token])

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-gray-900">{table.table_number}</h4>
          <p className="text-sm text-gray-500 mt-1">Token: {table.table_token}</p>
          <p className="text-sm text-gray-500">
            QR Link: /pay/{table.table_token}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {qrDataURL && (
            <div className="text-center">
              <img src={qrDataURL} alt="QR Code" className="w-20 h-20 border rounded" />
              <div className="mt-2 flex space-x-1">
                <button
                  onClick={() => onDownloadQR(table, 'png')}
                  className="text-xs bg-green-100 hover:bg-green-200 text-green-800 px-2 py-1 rounded"
                >
                  PNG
                </button>
                <button
                  onClick={() => onDownloadQR(table, 'svg')}
                  className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded"
                >
                  SVG
                </button>
              </div>
            </div>
          )}
          
          <button
            onClick={() => onDelete(table.id)}
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}