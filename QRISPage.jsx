import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Clock, Download, Shield, AlertCircle, CheckCircle, Copy, Share2, RefreshCw, QrCode, Smartphone, Info } from 'lucide-react'
import { orderAPI } from '../services/api'
import { formatCurrency, formatDate, copyToClipboard } from '../utils/formatters'
import { toast } from '../components/ToastContainer'

export default function QRISPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeLeft, setTimeLeft] = useState(24 * 60 * 60)
  const [copied, setCopied] = useState(false)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await orderAPI.getById(orderId)
        setOrder(res.data.order)
        if (res.data.order.expiresAt) {
          const diff = new Date(res.data.order.expiresAt) - new Date()
          setTimeLeft(Math.max(0, Math.floor(diff / 1000)))
        }
      } catch (error) {
        toast.notify('Pesanan tidak ditemukan', 'error')
        navigate('/orders')
      } finally {
        setLoading(false)
      }
    }
    fetchOrder()
  }, [orderId])

  useEffect(() => {
    if (timeLeft <= 0) return
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [timeLeft])

  useEffect(() => {
    // Poll for status update every 10 seconds
    const poll = setInterval(async () => {
      try {
        const res = await orderAPI.getById(orderId)
        if (res.data.order.paymentStatus !== 'pending') {
          setOrder(res.data.order)
          if (res.data.order.paymentStatus === 'completed') {
            toast.notify('Pembayaran berhasil diverifikasi!', 'success')
            navigate(`/order-success/${orderId}`)
          }
        }
      } catch (e) {}
    }, 10000)
    return () => clearInterval(poll)
  }, [orderId])

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const handleDownloadQRIS = () => {
    const link = document.createElement('a')
    link.href = '/assets/images/qris-payment.jpg'
    link.download = `QRIS-NusaStore-${order?.invoiceId || 'payment'}.jpg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.notify('QRIS berhasil diunduh!', 'success')
  }

  const handleCopyInvoice = async () => {
    await copyToClipboard(order?.invoiceId || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.notify('Nomor invoice disalin!', 'success')
  }

  const checkStatus = async () => {
    setChecking(true)
    try {
      const res = await orderAPI.getById(orderId)
      setOrder(res.data.order)
      if (res.data.order.paymentStatus === 'completed') {
        toast.notify('Pembayaran berhasil!', 'success')
        navigate(`/order-success/${orderId}`)
      } else if (res.data.order.paymentStatus === 'waiting_verification') {
        toast.notify('Pembayaran sedang diverifikasi admin', 'info')
      } else {
        toast.notify('Menunggu pembayaran...', 'info')
      }
    } catch (error) {
      toast.notify('Gagal memeriksa status', 'error')
    } finally {
      setChecking(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#00A9E0] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!order) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E0F7FF] to-white pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 glass border-b border-gray-200/50">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate('/orders')} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold">Pembayaran QRIS</h1>
        </div>
      </div>

      <div className="px-4 py-6 max-w-lg mx-auto">
        {/* Status Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-4 mb-6 ${
            order.paymentStatus === 'pending' 
              ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200' 
              : order.paymentStatus === 'waiting_verification'
              ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200'
              : 'bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200'
          }`}
        >
          <div className="flex items-center gap-3">
            {order.paymentStatus === 'pending' ? (
              <Clock className="w-8 h-8 text-orange-500" />
            ) : order.paymentStatus === 'waiting_verification' ? (
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
            ) : (
              <CheckCircle className="w-8 h-8 text-green-500" />
            )}
            <div>
              <p className="font-bold text-sm">
                {order.paymentStatus === 'pending' ? 'Menunggu Pembayaran' : 
                 order.paymentStatus === 'waiting_verification' ? 'Sedang Diverifikasi' :
                 order.paymentStatus === 'completed' ? 'Pembayaran Berhasil' : 'Status'}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                {order.paymentStatus === 'pending' ? 'Silakan scan QRIS di bawah ini' : 
                 order.paymentStatus === 'waiting_verification' ? 'Admin sedang memeriksa pembayaran Anda' :
                 'Pesanan Anda sedang diproses'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Countdown Timer */}
        {order.paymentStatus === 'pending' && timeLeft > 0 && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center mb-6"
          >
            <p className="text-sm text-gray-500 mb-2">Selesaikan pembayaran dalam</p>
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-3 rounded-2xl font-bold text-2xl font-mono shadow-lg">
              <Clock className="w-5 h-5" />
              {formatTime(timeLeft)}
            </div>
          </motion.div>
        )}

        {/* Invoice Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">No. Invoice</span>
            <button onClick={handleCopyInvoice} className="flex items-center gap-1 text-sm font-bold text-[#00A9E0]">
              {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {order.invoiceId}
            </button>
          </div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">Total Pembayaran</span>
            <span className="text-xl font-bold text-[#00A9E0]">{formatCurrency(order.finalAmount)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Tanggal</span>
            <span className="text-sm font-medium">{formatDate(order.createdAt)}</span>
          </div>
        </motion.div>

        {/* QRIS Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-sm border-2 border-[#00A9E0] mb-4"
        >
          <div className="text-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-[#00A9E0] to-[#0088B5] rounded-xl flex items-center justify-center mx-auto mb-2">
              <QrCode className="w-6 h-6 text-white" />
            </div>
            <h2 className="font-bold text-gray-900">Scan QRIS</h2>
            <p className="text-xs text-gray-500 mt-1">Gunakan aplikasi DANA, GoPay, OVO, atau bank</p>
          </div>

          <div className="relative bg-white p-4 rounded-xl border border-gray-200">
            <img 
              src="/assets/images/qris-payment.jpg" 
              alt="QRIS Payment" 
              className="w-full max-w-[280px] mx-auto rounded-lg"
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/50 rounded-xl">
              <button 
                onClick={handleDownloadQRIS}
                className="px-4 py-2 bg-white text-gray-900 rounded-lg font-medium flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download QRIS
              </button>
            </div>
          </div>

          <button
            onClick={handleDownloadQRIS}
            className="mt-4 w-full py-3 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg transition-shadow"
          >
            <Download className="w-5 h-5" />
            Download QRIS
          </button>
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-4"
        >
          <h3 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#00A9E0]" />
            Cara Pembayaran
          </h3>
          <ol className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 bg-[#00A9E0] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
              <span>Buka aplikasi e-wallet atau mobile banking Anda</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 bg-[#00A9E0] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
              <span>Pilih menu Scan QR / QRIS</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 bg-[#00A9E0] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
              <span>Scan QR code di atas</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 bg-[#00A9E0] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
              <span>Masukkan nominal sesuai total pembayaran</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 bg-[#00A9E0] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">5</span>
              <span>Konfirmasi pembayaran</span>
            </li>
          </ol>
        </motion.div>

        {/* Important Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-100 mb-4"
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-blue-900">Informasi Penting</p>
              <p className="text-xs text-blue-700 mt-1">
                Setelah pembayaran berhasil, sistem akan otomatis memverifikasi dalam 1-5 menit. 
                Jika ada kendala, hubungi admin via WhatsApp.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Auto Delivery Info */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs font-medium">
            <CheckCircle className="w-4 h-4" />
            Setelah dibayar otomatis akan terkirim
          </div>
        </div>

        {/* Check Status Button */}
        <button
          onClick={checkStatus}
          disabled={checking}
          className="w-full py-3.5 bg-white border-2 border-[#00A9E0] text-[#00A9E0] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#E0F7FF] transition-colors disabled:opacity-70"
        >
          {checking ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <RefreshCw className="w-5 h-5" />
          )}
          {checking ? 'Memeriksa...' : 'Cek Status Pembayaran'}
        </button>
      </div>
    </div>
  )
}
