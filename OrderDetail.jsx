import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Package, Clock, CheckCircle, XCircle, RefreshCw, Download, Copy, MapPin, Phone, Mail } from 'lucide-react'
import { orderAPI } from '../services/api'
import { formatCurrency, formatDate, copyToClipboard } from '../utils/formatters'
import { toast } from '../components/ToastContainer'

const statusConfig = {
  pending: { label: 'Menunggu Pembayaran', color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', icon: Clock },
  waiting_verification: { label: 'Menunggu Verifikasi', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', icon: RefreshCw },
  processing: { label: 'Sedang Diproses', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200', icon: RefreshCw },
  completed: { label: 'Berhasil', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', icon: CheckCircle },
  failed: { label: 'Gagal', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', icon: XCircle },
  refunded: { label: 'Refund', color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200', icon: RefreshCw }
}

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await orderAPI.getById(id)
        setOrder(res.data.order)
      } catch (error) {
        toast.notify('Pesanan tidak ditemukan', 'error')
        navigate('/orders')
      } finally {
        setLoading(false)
      }
    }
    fetchOrder()
  }, [id])

  const handleDownloadInvoice = () => {
    const invoiceHTML = `
<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>Invoice ${order?.invoiceId}</title>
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
<div class="detail-row"><span>No. Invoice:</span><span>${order?.invoiceId}</span></div>
<div class="detail-row"><span>Tanggal:</span><span>${formatDate(order?.createdAt)}</span></div>
<div class="detail-row"><span>Status:</span><span>${statusConfig[order?.paymentStatus]?.label || order?.paymentStatus}</span></div>
</div>
<table><tr><th>Produk</th><th>Qty</th><th>Harga</th></tr>
${order?.items?.map(item => `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${formatCurrency(item.price * item.quantity)}</td></tr>`).join('')}
</table>
<div class="detail">
<div class="detail-row"><span>Subtotal:</span><span>${formatCurrency(order?.totalAmount)}</span></div>
${order?.discountAmount > 0 ? `<div class="detail-row"><span>Diskon:</span><span>-${formatCurrency(order.discountAmount)}</span></div>` : ''}
<div class="detail-row total"><span>Total:</span><span>${formatCurrency(order?.finalAmount)}</span></div>
</div>
<div class="footer"><p>Terima kasih telah berbelanja di NusaStore!</p></div>
</body></html>`

    const blob = new Blob([invoiceHTML], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Invoice-${order?.invoiceId}.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.notify('Invoice berhasil diunduh!', 'success')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#00A9E0] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!order) return null

  const status = statusConfig[order.paymentStatus] || statusConfig.pending
  const StatusIcon = status.icon

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold">Detail Pesanan</h1>
        </div>
      </div>

      <div className="px-4 py-4 max-w-lg mx-auto space-y-4">
        {/* Status Banner */}
        <div className={`rounded-2xl p-4 ${status.bg} border ${status.border}`}>
          <div className="flex items-center gap-3">
            <StatusIcon className={`w-8 h-8 ${status.color}`} />
            <div>
              <p className={`font-bold ${status.color}`}>{status.label}</p>
              <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
            </div>
          </div>
        </div>

        {/* Invoice Info */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-gray-500">No. Invoice</p>
              <p className="font-bold text-gray-900">{order.invoiceId}</p>
            </div>
            <button 
              onClick={() => copyToClipboard(order.invoiceId)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <Copy className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-500 text-xs">Metode Pembayaran</p>
              <p className="font-medium capitalize">{order.paymentMethod}</p>
            </div>
            <div>
              <p className="text-gray-500 text-xs">Total</p>
              <p className="font-bold text-[#00A9E0]">{formatCurrency(order.finalAmount)}</p>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-3">Produk Dibeli</h3>
          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-14 h-14 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-gray-400" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.quantity}x {formatCurrency(item.price)}</p>
                  {item.gameData && Object.entries(item.gameData).filter(([_, v]) => v).map(([key, val]) => (
                    <p key={key} className="text-[10px] text-gray-400">{key}: {val}</p>
                  ))}
                  {item.variant && <p className="text-xs text-gray-500">Variant: {item.variant}</p>}
                </div>
                <p className="font-bold text-sm text-[#00A9E0]">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Riwayat Status</h3>
          <div className="space-y-4">
            {order.timeline?.map((event, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-[#00A9E0]' : 'bg-gray-300'}`} />
                  {i < order.timeline.length - 1 && <div className="w-0.5 h-full bg-gray-200 mt-1" />}
                </div>
                <div className="pb-4">
                  <p className="text-sm font-medium text-gray-900">{event.message}</p>
                  <p className="text-xs text-gray-500">{formatDate(event.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Details */}
        {order.paymentStatus === 'pending' && (
          <div className="bg-yellow-50 rounded-2xl p-4 border border-yellow-200">
            <p className="text-sm font-medium text-yellow-800 mb-2">Pembayaran Belum Selesai</p>
            <p className="text-xs text-yellow-700">
            Silakan selesaikan pembayaran Anda. Jika sudah membayar, status akan diperbarui otomatis.
            </p>
            <button 
              onClick={() => navigate(`/qris/${order._id}`)}
              className="mt-3 w-full py-2.5 bg-yellow-500 text-white font-medium rounded-xl text-sm"
            >
              Lanjutkan Pembayaran
            </button>
          </div>
        )}

        {/* Actions */}
        <button
          onClick={handleDownloadInvoice}
          className="w-full py-3.5 bg-white border-2 border-gray-200 text-gray-700 font-bold rounded-xl flex items-center justify-center gap-2 hover:border-[#00A9E0] hover:text-[#00A9E0] transition-colors"
        >
          <Download className="w-5 h-5" />
          Download Invoice
        </button>
      </div>
    </div>
  )
}
