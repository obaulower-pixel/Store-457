import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Bell, ShoppingCart, User, Menu, X, ChevronRight, LogOut, Settings, Package } from 'lucide-react'
import useAuthStore from '../stores/authStore'
import useCartStore from '../stores/cartStore'

export default function Navbar() {
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuthStore()
  const itemCount = useCartStore(state => state.getItemCount())
  const [isScrolled, setIsScrolled] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifications, setNotifications] = useState(3)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
      setShowSearch(false)
      setSearchQuery('')
    }
  }

  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'glass shadow-lg' : 'bg-gradient-to-r from-[#00A9E0] to-[#0088B5]'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isScrolled ? 'bg-gradient-to-br from-[#00A9E0] to-[#0088B5]' : 'bg-white/20'}`}>
              <svg width="22" height="22" viewBox="0 0 60 60" fill="none">
                <rect width="60" height="60" rx="15" fill={isScrolled ? "#00A9E0" : "white"}/>
                <path d="M20 30L28 22L36 30L28 38L20 30Z" fill={isScrolled ? "white" : "#00A9E0"}/>
                <path d="M32 30L40 22L48 30L40 38L32 30Z" fill={isScrolled ? "white" : "#00A9E0"} opacity="0.6"/>
              </svg>
            </div>
            <span className={`font-bold text-lg tracking-wide ${isScrolled ? 'text-[#1A1A2E]' : 'text-white'}`}>
              NusaStore
            </span>
          </Link>

          {/* Desktop Search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isScrolled ? 'text-gray-400' : 'text-white/70'}`} />
              <input
                type="text"
                placeholder="Cari game, diamonds, robux..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 rounded-full text-sm outline-none transition-all ${
                  isScrolled 
                    ? 'bg-gray-100 text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-[#00A9E0]' 
                    : 'bg-white/20 text-white placeholder-white/70 focus:bg-white/30'
                }`}
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-1 md:gap-3">
            {/* Mobile Search Toggle */}
            <button 
              onClick={() => setShowSearch(!showSearch)}
              className={`p-2 rounded-full transition-colors ${isScrolled ? 'hover:bg-gray-100 text-gray-700' : 'hover:bg-white/20 text-white'}`}
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <button 
              onClick={() => navigate('/notifications')}
              className={`relative p-2 rounded-full transition-colors ${isScrolled ? 'hover:bg-gray-100 text-gray-700' : 'hover:bg-white/20 text-white'}`}
            >
              <Bell className="w-5 h-5" />
              {notifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {notifications}
                </span>
              )}
            </button>

            {/* Cart */}
            <button 
              onClick={() => navigate('/cart')}
              className={`relative p-2 rounded-full transition-colors ${isScrolled ? 'hover:bg-gray-100 text-gray-700' : 'hover:bg-white/20 text-white'}`}
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#FF6D00] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Profile */}
            {isAuthenticated ? (
              <div className="relative">
                <button 
                  onClick={() => setShowProfile(!showProfile)}
                  className={`flex items-center gap-2 p-1.5 pl-2 pr-3 rounded-full transition-colors ${
                    isScrolled ? 'hover:bg-gray-100' : 'hover:bg-white/20'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00A9E0] to-[#0088B5] flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className={`hidden md:block text-sm font-medium ${isScrolled ? 'text-gray-700' : 'text-white'}`}>
                    {user?.name?.split(' ')[0] || 'User'}
                  </span>
                </button>

                <AnimatePresence>
                  {showProfile && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
                    >
                      <div className="p-4 bg-gradient-to-r from-[#00A9E0] to-[#0088B5]">
                        <p className="text-white font-semibold">{user?.name}</p>
                        <p className="text-white/80 text-sm">{user?.email}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                            Level {user?.level || 1}
                          </span>
                          <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                            {user?.points || 0} Poin
                          </span>
                        </div>
                      </div>
                      <div className="p-2">
                        <button onClick={() => { navigate('/profile'); setShowProfile(false) }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left text-sm">
                          <User className="w-4 h-4 text-gray-500" /> Profil Saya
                        </button>
                        <button onClick={() => { navigate('/orders'); setShowProfile(false) }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left text-sm">
                          <Package className="w-4 h-4 text-gray-500" /> Riwayat Pesanan
                        </button>
                        <button onClick={() => { navigate('/profile'); setShowProfile(false) }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left text-sm">
                          <Settings className="w-4 h-4 text-gray-500" /> Pengaturan
                        </button>
                        {user?.role === 'owner' && (
                          <button onClick={() => { navigate('/admin'); setShowProfile(false) }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left text-sm text-[#F37021]">
                            <Settings className="w-4 h-4" /> Admin Panel
                          </button>
                        )}
                        <hr className="my-1" />
                        <button onClick={() => { logout(); navigate('/'); setShowProfile(false) }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 text-left text-sm text-red-500">
                          <LogOut className="w-4 h-4" /> Keluar
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button 
                onClick={() => navigate('/login')}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  isScrolled 
                    ? 'bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white hover:shadow-lg' 
                    : 'bg-white text-[#00A9E0] hover:bg-white/90'
                }`}
              >
                Masuk
              </button>
            )}
          </div>
        </div>
      </motion.nav>

      {/* Mobile Search Overlay */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-white"
          >
            <div className="flex items-center gap-3 p-4 border-b">
              <form onSubmit={handleSearch} className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Cari produk, game..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00A9E0]"
                  />
                </div>
              </form>
              <button onClick={() => setShowSearch(false)} className="p-2">
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-sm font-semibold text-gray-500 mb-3">Pencarian Populer</p>
              <div className="flex flex-wrap gap-2">
                {['Robux', 'Diamonds FF', 'Diamonds ML', 'WDP', 'Weekly Pass'].map(tag => (
                  <button 
                    key={tag}
                    onClick={() => { setSearchQuery(tag); handleSearch({ preventDefault: () => {} }) }}
                    className="px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-700 hover:bg-[#00A9E0] hover:text-white transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
