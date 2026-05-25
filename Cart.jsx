import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag, X } from 'lucide-react'
import useCartStore from '../stores/cartStore'
import { formatCurrency } from '../utils/formatters'
import { toast } from '../components/ToastContainer'

export default function Cart() {
  const navigate = useNavigate()
  const { items, removeItem, updateQuantity, getTotal, getFinalTotal, clearCart, coupon, discount, removeCoupon } = useCartStore()

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4"
        >
          <ShoppingBag className="w-12 h-12 text-gray-300" />
        </motion.div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Keranjang Kosong</h2>
        <p className="text-gray-500 text-center mb-6">Yuk tambahkan produk ke keranjang Anda</p>
        <button 
          onClick={() => navigate('/')}
          className="px-6 py-3 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white font-bold rounded-xl hover:shadow-lg transition-shadow"
        >
          Belanja Sekarang
        </button>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 max-w-4xl mx-auto pb-24">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Keranjang Belanja</h1>

      <div className="space-y-3">
        <AnimatePresence>
          {items.map((item, index) => (
            <motion.div
              key={`${item.product._id}-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              layout
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
            >
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {item.product.images?.[0] ? (
                    <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 bg-gray-300 rounded-lg" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-gray-900 truncate">{item.product.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{item.product.game} | {item.product.category}</p>

                  {/* Game Data */}
                  {Object.entries(item.gameData).filter(([_, v]) => v).length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {Object.entries(item.gameData).filter(([_, v]) => v).map(([key, value]) => (
                        <span key={key} className="text-[10px] px-2 py-0.5 bg-gray-100 rounded-full text-gray-600">
                          {key}: {value}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                      <button 
                        onClick={() => updateQuantity(index, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(index, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#00A9E0]">{formatCurrency(item.product.price * item.quantity)}</p>
                      <p className="text-xs text-gray-400">{formatCurrency(item.product.price)} / pcs</p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    removeItem(index)
                    toast.notify('Produk dihapus dari keranjang', 'info')
                  }}
                  className="self-start p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Coupon */}
      <div className="mt-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-2">
          <Tag className="w-4 h-4 text-[#00A9E0]" />
          <span className="text-sm font-semibold text-gray-900">Kode Voucher</span>
        </div>
        {coupon ? (
          <div className="flex items-center justify-between bg-green-50 rounded-xl p-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">{coupon}</span>
              <span className="text-sm text-green-700">-{formatCurrency(discount)}</span>
            </div>
            <button onClick={removeCoupon} className="p-1 hover:bg-green-100 rounded-full">
              <X className="w-4 h-4 text-green-600" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Masukkan kode voucher"
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#00A9E0]"
            />
            <button className="px-4 py-2.5 bg-gray-200 text-gray-700 font-medium rounded-xl text-sm hover:bg-gray-300 transition-colors">
              Pakai
            </button>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="mt-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} item)</span>
            <span>{formatCurrency(getTotal())}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Diskon</span>
              <span>-{formatCurrency(discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-100">
            <span>Total</span>
            <span className="text-[#00A9E0]">{formatCurrency(getFinalTotal())}</span>
          </div>
        </div>
      </div>

      {/* Checkout Button */}
      <div className="fixed bottom-16 left-0 right-0 px-4 py-3 bg-white border-t border-gray-100 z-40">
        <button 
          onClick={() => navigate('/checkout')}
          className="w-full py-3.5 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg transition-shadow"
        >
          Checkout
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
