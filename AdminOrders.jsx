import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Search, Filter, Package, Clock, CheckCircle, XCircle, RefreshCw, Eye, Download } from 'lucide-react'
import { orderAPI } from '../services/api'
import { formatCurrency, formatDate } from '../utils/formatters'
import useAuthStore from '../stores/authStore'
import { toast } from '../components/ToastContainer'

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
  waiting_verification: { label: 'Verifikasi', color: 'bg-blue-100 text-blue-700' },
  processing: { label: 'Diproses', color: 'bg-purple-100 text-purple-700' },
  completed: { label: 'Berhasil', color: 'bg-green-100 text-green-700' },
  failed: { label: 'Gagal', color: 'bg-red-100 text-red-700' },
  refunded: { label: 'Refund', color: 'bg-gray-100 text-gray-700' }
}

export default function AdminOrders() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    if (user?.role !== 'owner' && user?.role !== 'admin') {
      navigate('/')
      return
    }
    fetchOrders()
  }, [user, statusFilter])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter } : {}
      const res = await orderAPI.getAllOrders(params)
      setOrders(res.data.orders)
    } catch (error) {
      toast.notify('Gagal memuat pesanan', 'error')
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter(order =>
    order.invoiceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.user?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate('/admin')} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold">Kelola Pesanan</h1>
        </div>
      </div>

      <div className="p-4 max-w-7xl mx-auto">
        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari invoice, nama, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-[#00A9E0]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-[#00A9E0]"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="waiting_verification">Verifikasi</option>
            <option value="processing">Diproses</option>
            <option value="completed">Berhasil</option>
            <option value="failed">Gagal</option>
          </select>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Invoice</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Pelanggan</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Produk</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Total</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Tanggal</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      <td colSpan={7} className="px-4 py-4">
                        <div className="h-4 skeleton w-full"/>
                      </td>
                    </tr>
                  ))
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                      Tidak ada pesanan
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map(order => {
                    const status = statusConfig[order.paymentStatus] || statusConfig.pending
                    return (
                      <tr key={order._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-sm text-gray-900">{order.invoiceId}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-gray-900">{order.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-gray-500">{order.user?.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-gray-900">{order.items.length} item</p>
                          <p className="text-xs text-gray-500 truncate max-w-[150px]">
                            {order.items.map(i => i.name).join(', ')}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-sm text-[#00A9E0]">{formatCurrency(order.finalAmount)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button 
                              onClick={() => navigate(`/orders/${order._id}`)}
                              className="p-1.5 hover:bg-gray-100 rounded-lg"
                            >
                              <Eye className="w-4 h-4 text-gray-500" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
