import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Heart, Share2, Copy, Check, ChevronLeft, ShoppingCart, Clock, Shield, MessageCircle, TrendingUp, Minus, Plus, Zap } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { productAPI, reviewAPI } from '../services/api'
import { formatCurrency, formatNumber, copyToClipboard } from '../utils/formatters'
import useCartStore from '../stores/cartStore'
import useAuthStore from '../stores/authStore'
import { toast } from '../components/ToastContainer'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const addItem = useCartStore(state => state.addItem)

  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [gameData, setGameData] = useState({})
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showAllReviews, setShowAllReviews] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const res = await productAPI.getBySlug(slug)
        setProduct(res.data.product)
        setRelated(res.data.related)
        setReviews(res.data.reviews)
        // Initialize game data fields
        const initialData = {}
        res.data.product.fields?.forEach(f => {
          initialData[f.name] = ''
        })
        setGameData(initialData)
      } catch (error) {
        toast.notify('Produk tidak ditemukan', 'error')
        navigate('/')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [slug])

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.notify('Silakan login terlebih dahulu', 'warning')
      navigate('/login', { state: { from: `/product/${slug}` } })
      return
    }

    // Validate required fields
    const missingFields = product.fields?.filter(f => f.required && !gameData[f.name])
    if (missingFields?.length > 0) {
      toast.notify(`Mohon isi: ${missingFields.map(f => f.label).join(', ')}`, 'warning')
      return
    }

    addItem(product, gameData, '')
    toast.notify('Produk ditambahkan ke keranjang!', 'success')
  }

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      toast.notify('Silakan login terlebih dahulu', 'warning')
      navigate('/login', { state: { from: `/product/${slug}` } })
      return
    }
    handleAddToCart()
    navigate('/checkout')
  }

  const handleShare = async () => {
    const url = window.location.href
    await copyToClipboard(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.notify('Link produk disalin!', 'success')
  }

  if (loading) {
    return (
      <div className="px-4 py-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-square skeleton rounded-2xl"/>
          <div className="space-y-4">
            <div className="h-8 skeleton w-3/4"/>
            <div className="h-6 skeleton w-1/4"/>
            <div className="h-4 skeleton w-full"/>
            <div className="h-4 skeleton w-2/3"/>
          </div>
        </div>
      </div>
    )
  }

  if (!product) return null

  const discountPercent = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0

  return (
    <div className="pb-8">
      {/* Breadcrumb */}
      <div className="px-4 py-3 flex items-center gap-2 text-sm text-gray-500">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 hover:text-[#00A9E0]">
          <ChevronLeft className="w-4 h-4" /> Kembali
        </button>
        <span>/</span>
        <span className="capitalize">{product.game}</span>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate">{product.name}</span>
      </div>

      <div className="px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
          {/* Image Section */}
          <div>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl overflow-hidden shadow-lg"
            >
              {product.images?.[selectedImage] ? (
                <img 
                  src={product.images[selectedImage]} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-32 h-32 bg-gray-300 rounded-3xl"/>
                </div>
              )}

              {product.badge && (
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold rounded-lg shadow-lg">
                  {product.badge}
                </div>
              )}

              {discountPercent > 0 && (
                <div className="absolute top-4 right-4 w-14 h-14 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg">
                  <div className="text-center">
                    <div className="text-xs font-bold">-{discountPercent}%</div>
                    <div className="text-[9px]">OFF</div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Thumbnail Gallery */}
            {product.images?.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-colors ${
                      selectedImage === i ? 'border-[#00A9E0]' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Tags */}
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-lg uppercase">
                {product.game}
              </span>
              <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg">
                {product.category}
              </span>
              {product.isFlashSale && (
                <span className="px-2.5 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-lg flex items-center gap-1">
                  <Zap className="w-3 h-3" /> FLASH SALE
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                  />
                ))}
                <span className="text-sm font-bold text-gray-900 ml-1">{product.rating}</span>
              </div>
              <span className="text-sm text-gray-500">{formatNumber(product.reviewCount)} ulasan</span>
              <span className="text-sm text-gray-300">|</span>
              <span className="text-sm text-gray-500">{formatNumber(product.sold)} terjual</span>
            </div>

            {/* Price */}
            <div className="bg-gradient-to-r from-[#E0F7FF] to-white rounded-xl p-4 mb-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#00A9E0]">{formatCurrency(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-lg text-gray-400 line-through">{formatCurrency(product.originalPrice)}</span>
                )}
              </div>
              {discountPercent > 0 && (
                <p className="text-sm text-green-600 font-medium mt-1">
                  Hemat {formatCurrency(product.originalPrice - product.price)} ({discountPercent}%)
                </p>
              )}
            </div>

            {/* Stock & Processing */}
            <div className="flex items-center gap-4 mb-4 text-sm">
              <div className="flex items-center gap-1.5 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${product.stock > 10 ? 'bg-green-500' : product.stock > 0 ? 'bg-yellow-500' : 'bg-red-500'}`}/>
                Stok: {product.stock}
              </div>
              <div className="flex items-center gap-1.5 text-gray-600">
                <Clock className="w-4 h-4" />
                {product.processingTime}
              </div>
              <div className="flex items-center gap-1.5 text-gray-600">
                <Shield className="w-4 h-4" />
                Garansi
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-600 text-sm leading-relaxed mb-4">{product.description}</p>

            {/* Game Data Fields */}
            {product.fields?.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
                <h3 className="font-semibold text-sm text-gray-900 mb-3">Informasi Game</h3>
                <div className="space-y-3">
                  {product.fields.map(field => (
                    <div key={field.name}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                      </label>
                      <input
                        type="text"
                        placeholder={field.placeholder}
                        value={gameData[field.name] || ''}
                        onChange={(e) => setGameData(prev => ({ ...prev, [field.name]: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#00A9E0] focus:ring-2 focus:ring-[#00A9E0]/20 transition-all"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm font-medium text-gray-700">Jumlah:</span>
              <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-1">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-gray-50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-bold text-sm">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-4">
              <button 
                onClick={handleAddToCart}
                className="flex-1 py-3.5 bg-white border-2 border-[#00A9E0] text-[#00A9E0] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#E0F7FF] transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                Keranjang
              </button>
              <button 
                onClick={handleBuyNow}
                className="flex-1 py-3.5 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg transition-shadow"
              >
                <Zap className="w-5 h-5" />
                Beli Langsung
              </button>
            </div>

            {/* Secondary Actions */}
            <div className="flex gap-2">
              <button 
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                  isWishlisted ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                {isWishlisted ? 'Favorit' : 'Tambah Favorit'}
              </button>
              <button 
                onClick={handleShare}
                className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
                {copied ? 'Disalin!' : 'Bagikan'}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Reviews */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-[#00A9E0]" />
            Ulasan Pembeli
          </h2>

          {reviews.length === 0 ? (
            <div className="bg-gray-50 rounded-xl p-8 text-center">
              <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Belum ada ulasan untuk produk ini</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(showAllReviews ? reviews : reviews.slice(0, 4)).map((review, i) => (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00A9E0] to-[#0088B5] flex items-center justify-center text-white font-bold text-sm">
                      {review.user?.name?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{review.user?.name || 'User'}</p>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, j) => (
                          <Star 
                            key={j} 
                            className={`w-3 h-3 ${j < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    {review.isVerified && (
                      <span className="ml-auto px-2 py-0.5 bg-green-100 text-green-600 text-[10px] font-bold rounded-full">
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-700">{review.comment}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(review.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </motion.div>
              ))}
            </div>
          )}

          {reviews.length > 4 && !showAllReviews && (
            <button 
              onClick={() => setShowAllReviews(true)}
              className="mt-4 w-full py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Lihat Semua Ulasan ({reviews.length})
            </button>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#00A9E0]" />
              Produk Terkait
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {related.map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
