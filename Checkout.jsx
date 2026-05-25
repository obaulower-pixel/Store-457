import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, CreditCard, Shield, Clock, ChevronRight, Wallet, QrCode } from 'lucide-react'
import useCartStore from '../stores/cartStore'
import useAuthStore from '../stores/authStore'
import { orderAPI } from '../services/api'
import { formatCurrency } from '../utils/formatters'
import { toast } from '../components/ToastContainer'

const paymentMethods = [
  { id: 'qris', name: 'QRIS', icon: QrCode, desc: 'Scan QR code untuk bayar', color: 'from-[#00A9E0] to-[#0088B5]' },
  { id: 'transfer', name: 'Transfer Bank', icon: Wallet, desc: 'BCA, BNI, BRI, Mandiri', color: 'from-[#005FA9] to-[#003D7A]' },
  { id: 'ewallet', name: 'E-Wallet', icon: CreditCard, desc: 'DANA, GoPay, OVO, ShopeePay', color: 'from-[#00C853] to-[#00A344]' },
]

export default function Checkout() {
  const navigate = useNavigate()
  const { items, getFinalTotal, clearCart, coupon } = useCartStore()
  const { user } = useAuthStore()
  const [selectedPayment, setSelectedPayment] = useState('qris')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  const handleCheckout = async () => {
    setLoading(true)
    try {
      const orderItems = items.map(item => ({
        productId: item.product._id,
        quantity: item.quantity,
        gameData: item.gameData,
        variant: item.variant
      }))

      const res = await orderAPI.create({
        items: orderItems,
        paymentMethod: selectedPayment,
        couponCode: coupon,
        notes
      })

      clearCart()
      toast.notify('Pesanan berhasil dibuat!', 'success')

      if (selectedPayment === 'qris') {
        navigate(`/qris/${res.data.order._id}`)
      } else {
        navigate(`/payment/${res.data.order._id}`)
      }
    } catch (error) {
      toast.notify(error.response?.data?.message || 'Gagal membuat pesanan', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold">Checkout</h1>
        </div>
      </div>

      <div className="px-4 py-4 max-w-2xl mx-auto space-y-4">
        {/* Order Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
        >
          <h2 className="font-bold text-gray-900 mb-3">Ringkasan Pesanan</h2>
          <div className="space-y-3">
            {items.map((item, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {item.product.images?.[0] ? (
                    <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 bg-gray-300 rounded" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{item.product.name}</p>
                  <p className="text-xs text-gray-500">{item.quantity}x {formatCurrency(item.product.price)}</p>
                  {Object.entries(item.gameData).filter(([_, v]) => v).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {Object.entries(item.gameData).filter(([_, v]) => v).map(([key, val]) => (
                        <span key={key} className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">{key}: {val}</span>
                      ))}
                    </div>
                  )}
                </div>
                <p className="font-bold text-sm text-[#00A9E0]">{formatCurrency(item.product.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatCurrency(useCartStore.getState().getTotal())}</span>
            </div>
            {useCartStore.getState().discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Diskon</span>
                <span>-{formatCurrency(useCartStore.getState().discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base pt-1">
              <span>Total Pembayaran</span>
              <span className="text-[#00A9E0]">{formatCurrency(getFinalTotal())}</span>
            </div>
          </div>
        </motion.div>

        {/* Payment Methods */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
        >
          <h2 className="font-bold text-gray-900 mb-3">Metode Pembayaran</h2>
          <div className="space-y-2">
            {paymentMethods.map(method => {
              const Icon = method.icon
              const isSelected = selectedPayment === method.id
              return (
                <button
                  key={method.id}
                  onClick={() => setSelectedPayment(method.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                    isSelected 
                      ? 'border-[#00A9E0] bg-[#E0F7FF]' 
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${method.color} flex items-center justify-center text-white`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-gray-900">{method.name}</p>
                    <p className="text-xs text-gray-500">{method.desc}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-[#00A9E0] bg-[#00A9E0]' : 'border-gray-300'
                  }`}>
                    {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Notes */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
        >
          <h2 className="font-bold text-gray-900 mb-2">Catatan (Opsional)</h2>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tambahkan catatan untuk pesanan Anda..."
            rows={3}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#00A9E0] resize-none"
          />
        </motion.div>

        {/* Security Info */}
        <div className="flex items-center gap-2 text-xs text-gray-500 justify-center">
          <Shield className="w-4 h-4" />
          <span>Pembayaran aman & terenkripsi</span>
          <span className="mx-1">|</span>
          <Clock className="w-4 h-4" />
          <span>Expired 24 jam</span>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 px-4 py-4 bg-white border-t border-gray-100 z-50">
        <button
          onClick={handleCheckout}
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg transition-shadow disabled:opacity-70"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Bayar {formatCurrency(getFinalTotal())}
              <ChevronRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
