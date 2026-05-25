import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Phone, LogOut, ChevronRight, Shield, Bell, HelpCircle, FileText, Heart, Settings, Crown, Star, Award } from 'lucide-react'
import useAuthStore from '../stores/authStore'
import { toast } from '../components/ToastContainer'

export default function Profile() {
  const navigate = useNavigate()
  const { user, logout, isAuthenticated } = useAuthStore()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  if (!isAuthenticated) {
    navigate('/login', { state: { from: '/profile' } })
    return null
  }

  const menuItems = [
    { icon: FileText, label: 'Riwayat Pesanan', path: '/orders', color: 'text-blue-500', bg: 'bg-blue-50' },
    { icon: Heart, label: 'Favorit', path: '/profile', color: 'text-red-500', bg: 'bg-red-50' },
    { icon: Bell, label: 'Notifikasi', path: '/notifications', color: 'text-yellow-500', bg: 'bg-yellow-50' },
    { icon: Shield, label: 'Keamanan', path: '/profile', color: 'text-green-500', bg: 'bg-green-50' },
    { icon: HelpCircle, label: 'Bantuan', path: '/profile', color: 'text-purple-500', bg: 'bg-purple-50' },
    { icon: Settings, label: 'Pengaturan', path: '/profile', color: 'text-gray-500', bg: 'bg-gray-50' },
  ]

  const handleLogout = () => {
    logout()
    toast.notify('Berhasil keluar', 'success')
    navigate('/')
  }

  return (
    <div className="pb-24">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white">
        <div className="px-6 pt-8 pb-12">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-4"
          >
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30">
              <User className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold">{user?.name || 'User'}</h1>
              <p className="text-sm text-white/80">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-2.5 py-1 bg-white/20 rounded-full text-xs font-medium flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  Level {user?.level || 1}
                </span>
                <span className="px-2.5 py-1 bg-white/20 rounded-full text-xs font-medium flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  {user?.points || 0} Poin
                </span>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20">
              <p className="text-lg font-bold">{user?.totalSpent ? `Rp${(user.totalSpent / 1000).toFixed(0)}K` : 'Rp0'}</p>
              <p className="text-xs text-white/70">Total Belanja</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20">
              <p className="text-lg font-bold">0</p>
              <p className="text-xs text-white/70">Pesanan</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20">
              <p className="text-lg font-bold">0</p>
              <p className="text-xs text-white/70">Review</p>
            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="px-4 -mt-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {menuItems.map((item, i) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-4 px-4 py-4 hover:bg-gray-50 transition-colors ${i !== menuItems.length - 1 ? 'border-b border-gray-100' : ''}`}
              >
                <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <span className="flex-1 text-left font-medium text-gray-900">{item.label}</span>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            )
          })}
        </div>

        {/* Logout */}
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full mt-4 flex items-center gap-4 px-4 py-4 bg-white rounded-2xl shadow-sm border border-gray-100 hover:bg-red-50 transition-colors"
        >
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
            <LogOut className="w-5 h-5 text-red-500" />
          </div>
          <span className="flex-1 text-left font-medium text-red-500">Keluar</span>
        </button>

        {/* Version */}
        <p className="text-center text-xs text-gray-400 mt-6">NusaStore v2.0.0</p>
      </div>

      {/* Logout Confirmation */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-sm"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-2">Konfirmasi Keluar</h3>
            <p className="text-sm text-gray-500 mb-6">Apakah Anda yakin ingin keluar dari akun?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl"
              >
                Batal
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-3 bg-red-500 text-white font-medium rounded-xl"
              >
                Keluar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
