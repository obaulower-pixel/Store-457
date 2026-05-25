import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, Clock, CheckCircle, XCircle, RefreshCw, ChevronRight, Filter, Download, Search } from 'lucide-react'
import { orderAPI } from '../services/api'
import { formatCurrency, formatDate, formatRelativeTime } from '../utils/formatters'
import useAuthStore from '../stores/authStore'
import { toast } from '../components/ToastContainer'

const statusConfig = {
  pending: { label: 'Menunggu', color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', icon: Clock },
  waiting_verification: { label: 'Verifikasi', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', icon: RefreshCw },
  processing: { label: 'Diproses', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200', icon: RefreshCw },
  completed: { label: 'Berhasil', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', icon: CheckCircle },
  failed: { label: 'Gagal', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', icon: XCircle },
  refunded: { label: 'Refund', color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200', icon: RefreshCw }
}

const tabs = [
  { id: 'all', label: 'Semua' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Berhasil' },
  { id: 'failed', label: 'Gagal' }
]

export default function Orders() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/orders' } })
      return
    }
    fetchOrders()
  }, [isAuthenticated, activeTab])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = activeTab !== 'all' ? { status: activeTab } : {}
      const res = await orderAPI.getMyOrders(params)
      setOrders(res.data.orders)
    } catch (error) {
      toast.notify('Gagal memuat pesanan', 'error')
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter(order => 
    order.invoiceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const handleDownloadInvoice = (order) => {
    const invoiceHTML = `
<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>Invoice ${order.invoiceId}</title>
<style>
body{font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px}
.header{text-align:center;border-bottom:2px solid #00A9E0;padding-bottom:20px;margin-bottom:20px}
.header h1{color:#00A9E0;margin:0}.detail{margin-bottom:20px}
.detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}
.total{font-size:1.2em;font-weight:bold;color:#00A9E0}
.footer{margin-top:30px;text-align:center;color:#666;font-size:0.9em}
table{width:100%;border-collapse:collapse;margin:20px 0}
th,td{padding:10px;text-align:left;border-bottom:1px solid #eee}
th{background:#f5f5f5}
</style></head>
<body>
<div class="header"><h1>NusaStore</h1><p>Invoice Pembelian</p></div>
<div class="detail">
<div class="detail-row"><span>No. Invoice:</span><span>${order.invoiceId}</span></div>
<div class="detail-row"><span>Tanggal:</span><span>${formatDate(order.createdAt)}</span></div>
<div class="detail-row"><span>Status:</span><span>${statusConfig[order.paymentStatus]?.label || order.paymentStatus}</span></div>
</div>
<table><tr><th>Produk</th><th>Qty</th><th>Harga</th></tr>
${order.items.map(item => `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${formatCurrency(item.price * item.quantity)}</td></tr>`).join('')}
</table>
<div class="detail">
<div class="detail-row"><span>Subtotal:</span><span>${formatCurrency(order.totalAmount)}</span></div>
${order.discountAmount > 0 ? `<div class="detail-row"><span>Diskon:</span><span>-${formatCurrency(order.discountAmount)}</span></div>` : ''}
<div class="detail-row total"><span>Total:</span><span>${formatCurrency(order.finalAmount)}</span></div>
</div>
<div class="footer"><p>Terima kasih telah berbelanja di NusaStore!</p></div>
</body></html>`

    const blob = new Blob([invoiceHTML], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Invoice-${order.invoiceId}.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.notify('Invoice berhasil diunduh!', 'success')
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-16 z-30 bg-white border-b border-gray-100">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-gray-900 mb-3">Riwayat Pesanan</h1>

          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari invoice atau produk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-[#00A9E0] transition-all"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="px-4 py-4 space-y-3">
        {loading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="h-4 skeleton w-1/3 mb-3"/>
              <div className="h-3 skeleton w-2/3 mb-2"/>
              <div className="h-3 skeleton w-1/2"/>
            </div>
          ))
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Tidak ada pesanan</p>
            <p className="text-sm text-gray-400 mt-1">Yuk mulai belanja!</p>
            <button 
              onClick={() => navigate('/')}
              className="mt-4 px-6 py-2.5 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white font-medium rounded-xl text-sm"
            >
              Belanja Sekarang
            </button>
          </div>
        ) : (
          <AnimatePresence>
            {filteredOrders.map((order, i) => {
              const status = statusConfig[order.paymentStatus] || statusConfig.pending
              const StatusIcon = status.icon

              return (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/orders/${order._id}`)}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">{order.invoiceId}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${status.bg} ${status.color} ${status.border} border`}>
                        {status.label}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">{formatRelativeTime(order.createdAt)}</span>
                  </div>

                  {/* Items */}
                  <div className="space-y-2 mb-3">
                    {order.items.map((item, j) => (
                      <div key={j} className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Package className="w-4 h-4 text-gray-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.quantity}x {formatCurrency(item.price)}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500">Total Pembayaran</p>
                      <p className="font-bold text-[#00A9E0]">{formatCurrency(order.finalAmount)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDownloadInvoice(order)
                        }}
                        className="p-2 hover:bg-gray-100 rounded-full"
                      >
                        <Download className="w-4 h-4 text-gray-500" />
                      </button>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
