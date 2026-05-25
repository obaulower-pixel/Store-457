import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, X, TrendingUp, Clock, SlidersHorizontal, ArrowUpDown } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { productAPI } from '../services/api'

const trendingSearches = ['Robux', 'Diamonds FF', 'Diamonds ML', 'WDP', 'Weekly Pass', 'Twilight Pass', 'Grow A Garden']
const recentSearches = []

export default function Search() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''

  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState('popular')
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })

  const performSearch = useCallback(async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([])
      return
    }
    setLoading(true)
    try {
      const res = await productAPI.getAll({
        search: searchQuery,
        sort: sortBy,
        minPrice: priceRange.min || undefined,
        maxPrice: priceRange.max || undefined,
        limit: 50
      })
      setResults(res.data.products)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }, [sortBy, priceRange])

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery)
    }
  }, [initialQuery, performSearch])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) {
      setSearchParams({ q: query })
      performSearch(query)
    }
  }

  const handleTrendingClick = (term) => {
    setQuery(term)
    setSearchParams({ q: term })
    performSearch(term)
  }

  return (
    <div className="pb-24">
      {/* Search Header */}
      <div className="sticky top-16 z-30 bg-white border-b border-gray-100">
        <div className="px-4 py-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              autoFocus
              type="text"
              placeholder="Cari produk, game, diamonds..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-3 bg-gray-100 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-[#00A9E0] transition-all"
            />
            {query && (
              <button 
                type="button"
                onClick={() => { setQuery(''); setResults([]); setSearchParams({}) }}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            )}
          </form>

          {/* Filter Toggle */}
          {results.length > 0 && (
            <div className="flex items-center gap-2 mt-3">
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg text-sm text-gray-700"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filter
              </button>
              <select 
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); performSearch(query) }}
                className="text-sm bg-gray-100 rounded-lg px-3 py-1.5 outline-none"
              >
                <option value="popular">Populer</option>
                <option value="newest">Terbaru</option>
                <option value="price_asc">Harga: Rendah - Tinggi</option>
                <option value="price_desc">Harga: Tinggi - Rendah</option>
              </select>
            </div>
          )}

          {/* Filter Panel */}
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-3 p-3 bg-gray-50 rounded-xl"
            >
              <p className="text-sm font-medium text-gray-700 mb-2">Rentang Harga</p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                  className="flex-1 px-3 py-2 bg-white rounded-lg text-sm border border-gray-200 outline-none"
                />
                <span className="text-gray-400">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                  className="flex-1 px-3 py-2 bg-white rounded-lg text-sm border border-gray-200 outline-none"
                />
                <button 
                  onClick={() => performSearch(query)}
                  className="px-4 py-2 bg-[#00A9E0] text-white rounded-lg text-sm font-medium"
                >
                  Terapkan
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="px-4 py-4">
        {query && !loading && results.length > 0 && (
          <p className="text-sm text-gray-500 mb-3">
            {results.length} hasil untuk "{query}"
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden">
                <div className="aspect-square skeleton"/>
                <div className="p-3 space-y-2">
                  <div className="h-4 skeleton w-3/4"/>
                  <div className="h-3 skeleton w-1/2"/>
                </div>
              </div>
            ))}
          </div>
        ) : query && results.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Tidak ada hasil untuk "{query}"</p>
            <p className="text-sm text-gray-400 mt-1">Coba kata kunci lain</p>
          </div>
        ) : query ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {results.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        ) : (
          /* Default State - Trending & Recent */
          <div className="space-y-6">
            {/* Trending */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-[#00A9E0]" />
                <h2 className="font-bold text-gray-900">Pencarian Populer</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {trendingSearches.map(term => (
                  <button
                    key={term}
                    onClick={() => handleTrendingClick(term)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:border-[#00A9E0] hover:text-[#00A9E0] transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Recent */}
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <h2 className="font-bold text-gray-900">Pencarian Terakhir</h2>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((term, i) => (
                    <button
                      key={i}
                      onClick={() => handleTrendingClick(term)}
                      className="w-full flex items-center gap-3 px-4 py-3 bg-white rounded-xl text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Clock className="w-4 h-4 text-gray-400" />
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
