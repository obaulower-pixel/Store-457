import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, TrendingUp, Star, ChevronRight, Clock, Shield, Headphones, Truck, Award, Users, MessageCircle } from 'lucide-react'
import GameCard from '../components/GameCard'
import ProductCard from '../components/ProductCard'
import BannerSlider from '../components/BannerSlider'
import { productAPI, bannerAPI } from '../services/api'
import { formatCurrency } from '../utils/formatters'

const games = ['roblox', 'freefire', 'mobilelegends', 'voucher']

const features = [
  { icon: Zap, title: 'Proses Instan', desc: '1-5 Menit' },
  { icon: Shield, title: '100% Aman', desc: 'Garansi Uang Kembali' },
  { icon: Headphones, title: 'Support 24/7', desc: 'Siap Membantu' },
  { icon: Truck, title: 'Pengiriman Cepat', desc: 'Auto Delivery' },
]

const testimonials = [
  { name: 'Ahmad R.', text: 'Paling cepat! Robux masuk dalam 2 menit. Recommended banget!', rating: 5, game: 'Roblox' },
  { name: 'Siti K.', text: 'Diamonds FF murah dan trusted. Sudah beli 10x lebih.', rating: 5, game: 'Free Fire' },
  { name: 'Budi W.', text: 'WDP ML paling murah se-Indonesia. Adminnya ramah.', rating: 5, game: 'Mobile Legends' },
  { name: 'Dewi L.', text: 'QRIS payment gampang banget. Langsung terkirim!', rating: 5, game: 'Roblox' },
]

export default function Home() {
  const [banners, setBanners] = useState([])
  const [featured, setFeatured] = useState([])
  const [flashSale, setFlashSale] = useState([])
  const [bestSellers, setBestSellers] = useState([])
  const [trending, setTrending] = useState([])
  const [loading, setLoading] = useState(true)
  const [promoBanners, setPromoBanners] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bannersRes, featuredRes, flashRes, bestRes, trendRes] = await Promise.all([
          bannerAPI.getAll({ position: 'home_top' }),
          productAPI.getFeatured(),
          productAPI.getFlashSale(),
          productAPI.getBestSellers(),
          productAPI.getTrending()
        ])
        setBanners(bannersRes.data.banners)
        setFeatured(featuredRes.data.products)
        setFlashSale(flashRes.data.products)
        setBestSellers(bestRes.data.products)
        setTrending(trendRes.data.products)
      } catch (error) {
        console.error('Fetch error:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="pb-8">
      {/* Hero Banner */}
      <section className="px-4 pt-4">
        <BannerSlider banners={banners} />
      </section>

      {/* Quick Stats */}
      <section className="px-4 mt-6">
        <div className="grid grid-cols-4 gap-3">
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-xl p-3 text-center shadow-sm"
            >
              <div className="w-10 h-10 mx-auto bg-gradient-to-br from-[#00A9E0] to-[#0088B5] rounded-lg flex items-center justify-center mb-2">
                <feat.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-[11px] font-bold text-gray-800">{feat.title}</p>
              <p className="text-[9px] text-gray-500 mt-0.5">{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Games Grid */}
      <section className="px-4 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Pilih Game</h2>
          <Link to="/search" className="text-sm text-[#00A9E0] font-semibold flex items-center gap-1">
            Lihat Semua <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {games.map((game, i) => (
            <GameCard key={game} game={game} index={i} />
          ))}
        </div>
      </section>

      {/* Flash Sale */}
      {flashSale.length > 0 && (
        <section className="mt-8">
          <div className="px-4 flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-orange-500" />
              <h2 className="text-lg font-bold text-gray-900">Flash Sale</h2>
              <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded-full">
                BERAKHIR 24J
              </span>
            </div>
            <Link to="/search?sort=flash" className="text-sm text-[#00A9E0] font-semibold flex items-center gap-1">
              Lihat Semua <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="px-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {flashSale.map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Promo Banners */}
      <section className="px-4 mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { title: 'Roblox Sale', desc: 'Diskon 20% Robux', color: 'from-[#00A9E0] to-[#0088B5]', link: '/game/roblox' },
            { title: 'FF Mega Deal', desc: 'Diamonds mulai 15rb', color: 'from-[#F37021] to-[#E55A00]', link: '/game/freefire' },
            { title: 'MLBB Event', desc: 'Twilight Pass Spesial', color: 'from-[#005FA9] to-[#003D7A]', link: '/game/mobilelegends' },
          ].map((promo, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              whileTap={{ scale: 0.95 }}
            >
              <Link to={promo.link} className={`block p-5 rounded-2xl bg-gradient-to-r ${promo.color} text-white shadow-lg hover:shadow-xl transition-shadow`}>
                <h3 className="font-bold text-lg">{promo.title}</h3>
                <p className="text-sm text-white/80 mt-1">{promo.desc}</p>
                <div className="mt-3 flex items-center gap-1 text-sm font-semibold">
                  Beli Sekarang <ChevronRight className="w-4 h-4" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="px-4 mt-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              <h2 className="text-lg font-bold text-gray-900">Best Seller</h2>
            </div>
            <Link to="/search?sort=popular" className="text-sm text-[#00A9E0] font-semibold flex items-center gap-1">
              Lihat Semua <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {bestSellers.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="px-4 mt-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-[#00A9E0]" />
              <h2 className="text-lg font-bold text-gray-900">Produk Unggulan</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {featured.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Trending */}
      {trending.length > 0 && (
        <section className="px-4 mt-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <h2 className="text-lg font-bold text-gray-900">Sedang Trending</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {trending.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="px-4 mt-10">
        <div className="flex items-center gap-2 mb-4">
          <MessageCircle className="w-5 h-5 text-[#00A9E0]" />
          <h2 className="text-lg font-bold text-gray-900">Kata Pelanggan</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {testimonials.map((testi, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-4 shadow-sm"
            >
              <div className="flex items-center gap-1 mb-2">
                {[...Array(testi.rating)].map((_, j) => (
                  <Star key={j} className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-sm text-gray-700 mb-3">"{testi.text}"</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00A9E0] to-[#0088B5] flex items-center justify-center text-white text-xs font-bold">
                    {testi.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{testi.name}</p>
                    <p className="text-[10px] text-gray-500">Pembeli {testi.game}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-green-100 text-green-600 text-[10px] font-bold rounded-full">
                  Verified
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer Info */}
      <section className="px-4 mt-10 mb-4">
        <div className="bg-gradient-to-r from-[#1A1A2E] to-[#16213E] rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 60 60" fill="none">
                <rect width="60" height="60" rx="15" fill="#00A9E0"/>
                <path d="M20 30L28 22L36 30L28 38L20 30Z" fill="white"/>
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-lg">NusaStore</h3>
              <p className="text-sm text-white/60">Top Up Game Terbesar Indonesia</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-white/60 mb-1">Domain</p>
              <p className="font-medium">nusastore.id</p>
            </div>
            <div>
              <p className="text-white/60 mb-1">Email</p>
              <p className="font-medium">support@nusastore.id</p>
            </div>
            <div>
              <p className="text-white/60 mb-1">WhatsApp</p>
              <p className="font-medium">0812-3456-7890</p>
            </div>
            <div>
              <p className="text-white/60 mb-1">Jam Operasional</p>
              <p className="font-medium">24 Jam / 7 Hari</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 text-center text-xs text-white/40">
            NusaStore 2026. All rights reserved. | Owned by FATAH@OWNER.COM
          </div>
        </div>
      </section>
    </div>
  )
}
