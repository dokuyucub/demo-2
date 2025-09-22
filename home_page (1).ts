import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            QR Payment System
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            A simple, efficient QR-based table payment system for restaurants. 
            Manage tables, orders, and payments with ease.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link
              href="/admin"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Admin Panel
            </Link>
            
            <Link
              href="/staff"
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Staff Panel
            </Link>
            
            <Link
              href="/pay/11111111-2222-3333-4444-555555555551"
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Demo Customer View
            </Link>
          </div>
          
          <div className="mt-16 bg-white rounded-lg shadow-lg p-8 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">How it works</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📱</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Scan QR Code</h3>
                <p className="text-gray-600">Customers scan the QR code at their table</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🧾</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">View Bill</h3>
                <p className="text-gray-600">See their order items and total amount</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💳</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Pay Online</h3>
                <p className="text-gray-600">Complete payment securely through the app</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}