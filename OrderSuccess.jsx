import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, Download, Share2, Copy, Home, ShoppingBag, FileText, ChevronRight, Star, MessageCircle } from 'lucide-react'
import { orderAPI } from '../services/api'
import { formatCurrency, formatDate, copyToClipboard } from '../utils/formatters'
import { toast } from '../components/ToastContainer'

export default function OrderSuccess() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showReview, setShowReview] = useState(false)
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' })

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await orderAPI.getById(orderId)
        setOrder(res.data.order)
      } catch (error) {
        toast.notify('Pesanan tidak ditemukan', 'error')
      } finally {
        setLoading(false)
      }
    }
    fetchOrder()
  }, [orderId])

  const handleDownloadInvoice = () => {
    // Generate simple invoice HTML for download
    const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice ${order?.invoiceId}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; border-bottom: 2px solid #00A9E0; padding-bottom: 20px; margin-bottom: 20px; }
    .header h1 { color: #00A9E0; margin: 0; }
    .detail { margin-bottom: 20px; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
    .total { font-size: 1.2em; font-weight: bold; color: #00A9E0; }
    .footer { margin-top: 30px; text-align: center; color: #666; font-size: 0.9em; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f5f5f5; }
  </style>
</head>
<body>
  <div class="header">
    <h1>NusaStore</h1>
    <p>Invoice Pembelian</p>
  </div>
  <div class="detail">
    <div class="detail-row"><span>No. Invoice:</span><span>${order?.invoiceId}</span></div>
    <div class="detail-row"><span>Tanggal:</span><span>${formatDate(order?.createdAt)}</span></div>
    <div class="detail-row"><span>Status:</span><span>${order?.paymentStatus === 'completed' ? 'Berhasil' : order?.paymentStatus}</span></div>
  </div>
  <table>
    <tr><th>Produk</th><th>Qty</th><th>Harga</th></tr>
    ${order?.items?.map(item => `
      <tr>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>${formatCurrency(item.price * item.quantity)}</td>
      </tr>
    `).join('')}
  </table>
  <div class="detail">
    <div class="detail-row"><span>Subtotal:</span><span>${formatCurrency(order?.totalAmount)}</span></div>
    ${order?.discountAmount > 0 ? `<div class="detail-row"><span>Diskon:</span><span>-${formatCurrency(order.discountAmount)}</span></div>` : ''}
    <div class="detail-row total"><span>Total:</span><span>${formatCurrency(order?.finalAmount)}</span></div>
  </div>
  <div class="footer">
    <p>Terima kasih telah berbelanja di NusaStore!</p>
    <p>support@nusastore.id | 0812-3456-7890</p>
  </div>
</body>
</html>`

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

  const handleShare = async () => {
    const text = `Pembelian di NusaStore berhasil! Invoice: ${order?.invoiceId} Total: ${formatCurrency(order?.finalAmount)}`
    await copyToClipboard(text)
    toast.notify('Detail pesanan disalin!', 'success')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#00A9E0] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white pb-24">
      {/* Success Animation */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="pt-12 pb-6 text-center"
      >
        <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-green-200">
          <CheckCircle className="w-12 h-12 text-white" />
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-2xl font-bold text-gray-900 mt-4"
        >
          Pembayaran Berhasil!
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-gray-500 mt-2"
        >
          Pesanan Anda sedang diproses
        </motion.p>
      </motion.div>

      <div className="px-4 max-w-lg mx-auto space-y-4">
        {/* Order Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-gray-500">No. Invoice</p>
              <p className="font-bold text-gray-900">{order?.invoiceId}</p>
            </div>
            <button 
              onClick={() => copyToClipboard(order?.invoiceId || '')}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <Copy className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          <div className="space-y-3">
            {order?.items?.map((item, i) => (
              <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-gray-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.quantity}x {formatCurrency(item.price)}</p>
                  {item.gameData && Object.entries(item.gameData).filter(([_, v]) => v).map(([key, val]) => (
                    <p key={key} className="text-[10px] text-gray-400">{key}: {val}</p>
                  ))}
                </div>
                <p className="font-bold text-sm text-[#00A9E0]">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order?.totalAmount)}</span>
            </div>
            {order?.discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Diskon</span>
                <span>-{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-[#00A9E0]">{formatCurrency(order?.finalAmount)}</span>
            </div>
          </div>
        </motion.div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-4">Status Pesanan</h3>
          <div className="space-y-4">
            {order?.timeline?.map((event, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ${
                    i === order.timeline.length - 1 ? 'bg-green-500' : 'bg-gray-300'
                  }`} />
                  {i < order.timeline.length - 1 && <div className="w-0.5 h-full bg-gray-200 mt-1" />}
                </div>
                <div className="pb-4">
                  <p className="text-sm font-medium text-gray-900">{event.message}</p>
                  <p className="text-xs text-gray-500">{formatDate(event.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Review Section */}
        {!showReview ? (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            onClick={() => setShowReview(true)}
            className="w-full py-3 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl text-sm font-medium text-yellow-700 flex items-center justify-center gap-2"
          >
            <Star className="w-4 h-4" />
            Beri Ulasan
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <h3 className="font-bold text-gray-900 mb-3">Beri Ulasan</h3>
            <div className="flex items-center gap-2 mb-3">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setReviewData(prev => ({ ...prev, rating: star }))}
                >
                  <Star className={`w-6 h-6 ${star <= reviewData.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Bagikan pengalaman Anda..."
              rows={3}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#00A9E0] resize-none mb-3"
              value={reviewData.comment}
              onChange={(e) => setReviewData(prev => ({ ...prev, comment: e.target.value }))}
            />
            <div className="flex gap-2">
              <button 
                onClick={() => setShowReview(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium"
              >
                Batal
              </button>
              <button 
                onClick={() => {
                  toast.notify('Ulasan berhasil dikirim!', 'success')
                  setShowReview(false)
                }}
                className="flex-1 py-2.5 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white rounded-xl text-sm font-medium"
              >
                Kirim Ulasan
              </button>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="grid grid-cols-2 gap-3"
        >
          <button 
            onClick={handleDownloadInvoice}
            className="py-3 bg-white border-2 border-gray-200 text-gray-700 font-medium rounded-xl flex items-center justify-center gap-2 hover:border-[#00A9E0] hover:text-[#00A9E0] transition-colors"
          >
            <FileText className="w-4 h-4" />
            Download Invoice
          </button>
          <button 
            onClick={handleShare}
            className="py-3 bg-white border-2 border-gray-200 text-gray-700 font-medium rounded-xl flex items-center justify-center gap-2 hover:border-[#00A9E0] hover:text-[#00A9E0] transition-colors"
          >
            <Share2 className="w-4 h-4" />
            Bagikan
          </button>
        </motion.div>

        {/* Back to Home */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          onClick={() => navigate('/')}
          className="w-full py-3.5 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg transition-shadow"
        >
          <Home className="w-5 h-5" />
          Kembali ke Beranda
          <ChevronRight className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  )
}
