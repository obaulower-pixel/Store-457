import React, { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Filter, ChevronDown, Grid3X3, List, SlidersHorizontal } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import BannerSlider from '../components/BannerSlider'
import { productAPI, bannerAPI } from '../services/api'

const gameThemes = {
  roblox: {
    name: 'Roblox',
    gradient: 'from-[#00A9E0] to-[#0088B5]',
    bg: 'bg-[#E0F7FF]',
    text: 'text-[#0088B5]',
    accent: '#00A9E0',
    description: 'Top up Robux, Grow A Garden Coins, dan membership Roblox dengan harga termurah dan proses tercepat.'
  },
  freefire: {
    name: 'Free Fire',
    gradient: 'from-[#F37021] to-[#E55A00]',
    bg: 'bg-[#FFF3E0]',
    text: 'text-[#E55A00]',
    accent: '#F37021',
    description: 'Beli Diamonds Free Fire, Weekly Diamond Pass, dan membership dengan proses instan.'
  },
  mobilelegends: {
    name: 'Mobile Legends',
    gradient: 'from-[#005FA9] to-[#003D7A]',
    bg: 'bg-[#E3F2FD]',
    text: 'text-[#005FA9]',
    accent: '#005FA9',
    description: 'Top up Diamonds ML, Weekly Diamond Pass, dan Twilight Pass dengan harga terbaik.'
  },
  voucher: {
    name: 'Voucher',
    gradient: 'from-[#00C853] to-[#00A344]',
    bg: 'bg-[#E8F5E9]',
    text: 'text-[#00A344]',
    accent: '#00C853',
    description: 'Voucher Google Play, Steam Wallet, dan berbagai voucher game lainnya.'
  }
}

export default function GamePage() {
  const { game } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const theme = gameThemes[game] || gameThemes.voucher

  const [products, setProducts] = useState([])
  const [banners, setBanners] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('grid')
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'popular')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [productsRes, bannersRes] = await Promise.all([
          productAPI.getAll({ 
            game, 
            category: selectedCategory,
            sort: sortBy,
            limit: 50 
          }),
          bannerAPI.getAll({ position: 'game_page' })
        ])
        setProducts(productsRes.data.products)
        setBanners(bannersRes.data.banners)

        // Extract unique categories
        const cats = [...new Set(productsRes.data.products.map(p => p.category))]
        setCategories(cats)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [game, selectedCategory, sortBy])

  const handleSort = (sort) => {
    setSortBy(sort)
    const params = new URLSearchParams(searchParams)
    params.set('sort', sort)
    setSearchParams(params)
  }

  const handleCategory = (cat) => {
    setSelectedCategory(cat === selectedCategory ? '' : cat)
    const params = new URLSearchParams(searchParams)
    if (cat === selectedCategory) {
      params.delete('category')
    } else {
      params.set('category', cat)
    }
    setSearchParams(params)
  }

  return (
    <div className="pb-8">
      {/* Game Header */}
      <div className={`bg-gradient-to-r ${theme.gradient} text-white`}>
        <div className="px-4 py-8 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-2xl md:text-3xl font-bold mb-2">{theme.name}</h1>
            <p className="text-sm text-white/80 max-w-xl">{theme.description}</p>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-1 text-sm">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"/>
                Server Online
              </div>
              <div className="text-sm text-white/70">
                {products.length} Produk Tersedia
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Banner */}
      {banners.length > 0 && (
        <div className="px-4 mt-4">
          <BannerSlider banners={banners} />
        </div>
      )}

      {/* Filters */}
      <div className="px-4 mt-6">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm text-sm font-medium text-gray-700 flex-shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filter
          </button>

          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat 
                  ? `bg-gradient-to-r ${theme.gradient} text-white` 
                  : 'bg-white text-gray-700 shadow-sm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort & View */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Urutkan:</span>
            <select 
              value={sortBy}
              onChange={(e) => handleSort(e.target.value)}
              className="text-sm bg-white border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-[#00A9E0]"
            >
              <option value="popular">Paling Populer</option>
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga: Rendah ke Tinggi</option>
              <option value="price_desc">Harga: Tinggi ke Rendah</option>
            </select>
          </div>
          <div className="flex items-center gap-1 bg-white rounded-lg p-1 shadow-sm">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-gray-100 text-gray-900' : 'text-gray-400'}`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-gray-100 text-gray-900' : 'text-gray-400'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="px-4 mt-4">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm">
                <div className="aspect-square skeleton"/>
                <div className="p-3 space-y-2">
                  <div className="h-4 skeleton w-3/4"/>
                  <div className="h-3 skeleton w-1/2"/>
                  <div className="h-5 skeleton w-1/3"/>
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500">Tidak ada produk yang ditemukan</p>
          </div>
        ) : (
          <div className={`grid gap-3 ${
            viewMode === 'grid' 
              ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6' 
              : 'grid-cols-1'
          }`}>
            {products.map((product, i) => (
              <ProductCard 
                key={product._id} 
                product={product} 
                index={i} 
                variant={viewMode === 'list' ? 'horizontal' : 'default'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
