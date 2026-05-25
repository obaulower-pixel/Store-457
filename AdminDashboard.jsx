import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, ShoppingBag, Users, DollarSign, TrendingUp, Package, Bell, Settings, ChevronRight, LogOut, BarChart3, Activity } from 'lucide-react'
import { analyticsAPI } from '../services/api'
import useAuthStore from '../stores/authStore'
import { formatCurrency, formatNumber } from '../utils/formatters'
import { toast } from '../components/ToastContainer'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.role !== 'owner' && user?.role !== 'admin') {
      toast.notify('Akses ditolak', 'error')
      navigate('/')
      return
    }
    fetchStats()
  }, [user])

  const fetchStats = async () => {
    try {
      const res = await analyticsAPI.getDashboard()
      setStats(res.data.stats)
    } catch (error) {
      toast.notify('Gagal memuat statistik', 'error')
    } finally {
      setLoading(false)
    }
  }

  const menuItems = [
    { icon: ShoppingBag, label: 'Kelola Pesanan', path: '/admin/orders', color: 'from-blue-500 to-blue-600', count: stats?.pendingOrders },
    { icon: Package, label: 'Kelola Produk', path: '/admin/products', color: 'from-green-500 to-green-600' },
    { icon: BarChart3, label: 'Verifikasi Pembayaran', path: '/admin/verify', color: 'from-orange-500 to-orange-600', count: stats?.pendingOrders },
    { icon: Bell, label: 'Kirim Notifikasi', path: '/admin', color: 'from-purple-500 to-purple-600' },
    { icon: Settings, label: 'Pengaturan', path: '/admin', color: 'from-gray-500 to-gray-600' },
  ]

  const statCards = [
    { label: 'Total Penjualan', value: formatCurrency(stats?.totalSales || 0), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Penjualan Hari Ini', value: formatCurrency(stats?.todaySales || 0), icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Pesanan', value: formatNumber(stats?.totalOrders || 0), icon: ShoppingBag, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Pengguna', value: formatNumber(stats?.totalUsers || 0), icon: Users, color: 'text-orange-600', bg: 'bg-orange-50' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar for desktop */}
      <div className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 flex-col">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#00A9E0] to-[#0088B5] rounded-xl flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900">Admin Panel</h1>
              <p className="text-xs text-gray-500">NusaStore</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Icon className="w-5 h-5" />
                <span className="flex-1">{item.label}</span>
                {item.count > 0 && (
                  <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full">
                    {item.count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={() => { logout(); navigate('/') }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Keluar
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
          <h1 className="font-bold text-lg">Admin Panel</h1>
          <button onClick={() => navigate('/')} className="text-sm text-[#00A9E0]">
            Ke Store
          </button>
        </div>

        <div className="p-4 lg:p-8 max-w-7xl">
          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Selamat Datang, {user?.name?.split(' ')[0]}!</h2>
            <p className="text-gray-500">Berikut ringkasan toko hari ini</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map((stat, i) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
                >
                  <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </motion.div>
              )
            })}
          </div>

          {/* Mobile Menu */}
          <div className="lg:hidden grid grid-cols-2 gap-3 mb-8">
            {menuItems.map(item => {
              const Icon = item.icon
              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-left"
                >
                  <div className={`w-10 h-10 bg-gradient-to-br ${item.color} rounded-lg flex items-center justify-center mb-2`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-sm font-medium text-gray-900">{item.label}</p>
                  {item.count > 0 && (
                    <p className="text-xs text-red-500 mt-1">{item.count} pending</p>
                  )}
                </button>
              )
            })}
          </div>

          {/* Charts Placeholder */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#00A9E0]" />
                Grafik Penjualan 7 Hari
              </h3>
              <div className="h-48 flex items-end justify-around gap-2">
                {stats?.dailyStats?.map((day, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div 
                      className="w-full bg-gradient-to-t from-[#00A9E0] to-[#0088B5] rounded-t-lg min-h-[20px]"
                      style={{ height: `${Math.max(20, (day.sales / Math.max(...stats.dailyStats.map(d => d.sales))) * 150)}px` }}
                    />
                    <span className="text-[10px] text-gray-500">{day._id.slice(5)}</span>
                  </div>
                )) || (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    Belum ada data penjualan
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4">Produk Terlaris</h3>
              <div className="space-y-3">
                {stats?.topProducts?.map((product, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                      {i + 1}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.game} | {product.sold} terjual</p>
                    </div>
                  </div>
                )) || (
                  <p className="text-gray-400 text-sm">Belum ada data</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
