import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, TrendingUp, Zap, Crown, Clock } from 'lucide-react'
import { formatCurrency, formatNumber } from '../utils/formatters'

export default function ProductCard({ product, index, variant = 'default' }) {
  const discountPercent = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0

  const getBadge = () => {
    if (product.isFlashSale) return { text: 'FLASH SALE', icon: Zap, color: 'bg-gradient-to-r from-red-500 to-orange-500' }
    if (product.isBestSeller) return { text: 'BEST SELLER', icon: Crown, color: 'bg-gradient-to-r from-yellow-500 to-amber-500' }
    if (product.isTrending) return { text: 'TRENDING', icon: TrendingUp, color: 'bg-gradient-to-r from-green-500 to-emerald-500' }
    if (discountPercent > 0) return { text: `-${discountPercent}%`, icon: null, color: 'bg-gradient-to-r from-[#00A9E0] to-[#0088B5]' }
    return null
  }

  const badge = getBadge()

  if (variant === 'horizontal') {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        whileTap={{ scale: 0.98 }}
      >
        <Link to={`/product/${product.slug}`} className="flex gap-3 p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {product.images?.[0] ? (
              <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
            ) : (
              <div className="w-10 h-10 bg-gray-300 rounded-lg"/>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-gray-900 truncate">{product.name}</h3>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-xs text-gray-600">{product.rating}</span>
              <span className="text-xs text-gray-400">({formatNumber(product.reviewCount)})</span>
            </div>
            <div className="flex items-end gap-2 mt-1">
              <span className="font-bold text-[#00A9E0]">{formatCurrency(product.price)}</span>
              {product.originalPrice && (
                <span className="text-xs text-gray-400 line-through">{formatCurrency(product.originalPrice)}</span>
              )}
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              {product.processingTime}
            </div>
          </div>
          {badge && (
            <div className={`self-start px-2 py-0.5 rounded-md text-[10px] font-bold text-white ${badge.color}`}>
              {badge.text}
            </div>
          )}
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileTap={{ scale: 0.95 }}
      className="h-full"
    >
      <Link to={`/product/${product.slug}`} className="block h-full">
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 card-hover h-full flex flex-col">
          {/* Image */}
          <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
            {product.images?.[0] ? (
              <img 
                src={product.images[0]} 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-16 h-16 bg-gray-300 rounded-2xl"/>
              </div>
            )}

            {/* Badge */}
            {badge && (
              <div className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-bold text-white shadow-lg ${badge.color} flex items-center gap-1`}>
                {badge.icon && <badge.icon className="w-3 h-3" />}
                {badge.text}
              </div>
            )}

            {/* Stock indicator */}
            <div className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/60 backdrop-blur-sm rounded-full text-[10px] text-white font-medium">
              Stok: {product.stock}
            </div>

            {/* Discount badge corner */}
            {discountPercent > 0 && !product.isFlashSale && !product.isBestSeller && (
              <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-6 bg-gradient-to-r from-red-500 to-orange-500 transform rotate-45 translate-y-4 translate-x-6 flex items-center justify-center">
                  <span className="text-[9px] font-bold text-white">-{discountPercent}%</span>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-3 flex-1 flex flex-col">
            <div className="flex items-center gap-1 mb-1">
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 uppercase">
                {product.game}
              </span>
              <span className="text-[10px] text-gray-400">{product.category}</span>
            </div>

            <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 mb-1">{product.name}</h3>

            <div className="flex items-center gap-1 mb-2">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-medium text-gray-700">{product.rating}</span>
              <span className="text-xs text-gray-400">({formatNumber(product.reviewCount)})</span>
              <span className="text-xs text-gray-300 mx-1">|</span>
              <span className="text-xs text-gray-400">{formatNumber(product.sold)} terjual</span>
            </div>

            <div className="mt-auto">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#00A9E0]">{formatCurrency(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-xs text-gray-400 line-through">{formatCurrency(product.originalPrice)}</span>
                )}
              </div>
              <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                {product.processingTime}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
