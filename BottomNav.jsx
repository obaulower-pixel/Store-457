import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Search, ShoppingCart, User, LayoutGrid } from 'lucide-react'
import useCartStore from '../stores/cartStore'

export default function BottomNav() {
  const location = useLocation()
  const itemCount = useCartStore(state => state.getItemCount())

  const navItems = [
    { path: '/', icon: Home, label: 'Beranda' },
    { path: '/search', icon: Search, label: 'Cari' },
    { path: '/cart', icon: ShoppingCart, label: 'Keranjang', badge: itemCount },
    { path: '/orders', icon: LayoutGrid, label: 'Pesanan' },
    { path: '/profile', icon: User, label: 'Profil' },
  ]

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-gray-200/50"
      style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}
    >
      <div className="max-w-lg mx-auto flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
          const Icon = item.icon
          return (
            <Link
              key={item.path}
              to={item.path}
              className="relative flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-colors"
            >
              <div className="relative">
                <Icon 
                  className={`w-5 h-5 transition-colors ${isActive ? 'text-[#00A9E0]' : 'text-gray-400'}`} 
                  strokeWidth={isActive ? 2.5 : 2}
                />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 bg-[#FF6D00] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'text-[#00A9E0]' : 'text-gray-400'}`}>
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="bottomTab"
                  className="absolute -bottom-2 w-8 h-1 bg-[#00A9E0] rounded-full"
                />
              )}
            </Link>
          )
        })}
      </div>
    </motion.div>
  )
}
