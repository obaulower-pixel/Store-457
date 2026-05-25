import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, CheckCircle, XCircle, Search, RefreshCw, Eye, ImageIcon } from 'lucide-react'
import { orderAPI } from '../services/api'
import { formatCurrency, formatDate } from '../utils/formatters'
import useAuthStore from '../stores/authStore'
import { toast } from '../components/ToastContainer'

export default function AdminVerify() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [verifying, setVerifying] = useState(null)

  useEffect(() => {
    if (user?.role !== 'owner' && user?.role !== 'admin') {
      navigate('/')
      return
    }
    fetchPendingOrders()
  }, [user])

  const fetchPendingOrders = async () => {
    setLoading(true)
    try {
      const res = await orderAPI.getAllOrders({ status: 'waiting_verification' })
      setOrders(res.data.orders)
    } catch (error) {
      toast.notify('Gagal memuat pesanan', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (orderId, status) => {
    setVerifying(orderId)
    try {
      await orderAPI.verifyPayment({ orderId, status })
      toast.notify(`Pesanan ${status === 'completed' ? 'disetujui' : 'ditolak'}!`, 'success')
      fetchPendingOrders()
    } catch (error) {
      toast.notify('Gagal memverifikasi', 'error')
    } finally {
      setVerifying(null)
    }
  }

  const filteredOrders = orders.filter(order =>
    order.invoiceId.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate('/admin')} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold">Verifikasi Pembayaran</h1>
          <button onClick={fetchPendingOrders} className="ml-auto p-2 hover:bg-gray-100 rounded-full">
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="p-4 max-w-7xl mx-auto">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari invoice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-[#00A9E0]"
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="h-4 skeleton w-1/3 mb-2"/>
                <div className="h-3 skeleton w-2/3"/>
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-green-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Tidak ada pesanan menunggu verifikasi</p>
            <p className="text-sm text-gray-400 mt-1">Semua pembayaran sudah diverifikasi</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order, i) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
              >
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold text-gray-900">{order.invoiceId}</span>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">
                        Menunggu Verifikasi
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Pelanggan:</span> {order.user?.name} ({order.user?.email})
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Total:</span> <span className="text-[#00A9E0] font-bold">{formatCurrency(order.finalAmount)}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Metode:</span> {order.paymentMethod}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(order.createdAt)}</p>

                    <div className="mt-3 space-y-1">
                      {order.items.map((item, j) => (
                        <p key={j} className="text-xs text-gray-500">
                          - {item.name} ({item.quantity}x)
                        </p>
                      ))}
                    </div>

                    {order.notes && (
                      <p className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                        Catatan: {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleVerify(order._id, 'completed')}
                      disabled={verifying === order._id}
                      className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white font-medium rounded-xl text-sm flex items-center justify-center gap-2 hover:shadow-lg transition-shadow disabled:opacity-70"
                    >
                      {verifying === order._id ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4" />
                      )}
                      Terima & Proses
                    </button>
                    <button
                      onClick={() => handleVerify(order._id, 'failed')}
                      disabled={verifying === order._id}
                      className="px-6 py-2.5 bg-white border-2 border-red-200 text-red-600 font-medium rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-red-50 transition-colors disabled:opacity-70"
                    >
                      <XCircle className="w-4 h-4" />
                      Tolak
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
