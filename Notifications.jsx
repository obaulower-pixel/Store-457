import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, ChevronLeft, Trash2, CheckCheck, Gift, AlertTriangle, CheckCircle, Tag, Info } from 'lucide-react'
import { notificationAPI } from '../services/api'
import { formatRelativeTime } from '../utils/formatters'
import { toast } from '../components/ToastContainer'

const typeConfig = {
  promo: { icon: Tag, color: 'text-purple-500', bg: 'bg-purple-50' },
  flashsale: { icon: Gift, color: 'text-red-500', bg: 'bg-red-50' },
  payment_success: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' },
  payment_failed: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50' },
  new_product: { icon: Gift, color: 'text-blue-500', bg: 'bg-blue-50' },
  voucher: { icon: Tag, color: 'text-yellow-500', bg: 'bg-yellow-50' },
  maintenance: { icon: Info, color: 'text-gray-500', bg: 'bg-gray-50' },
  event: { icon: Gift, color: 'text-pink-500', bg: 'bg-pink-50' },
  order_update: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' }
}

export default function Notifications() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await notificationAPI.getMy()
      setNotifications(res.data.notifications)
      setUnreadCount(res.data.unreadCount)
    } catch (error) {
      toast.notify('Gagal memuat notifikasi', 'error')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id) => {
    try {
      await notificationAPI.markRead(id)
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error) {}
  }

  const markAllAsRead = async () => {
    try {
      await notificationAPI.markAllRead()
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
      setUnreadCount(0)
      toast.notify('Semua notifikasi dibaca', 'success')
    } catch (error) {}
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">Notifikasi</h1>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllAsRead} className="text-sm text-[#00A9E0] font-medium">
              Baca Semua
            </button>
          )}
        </div>
      </div>

      <div className="px-4 py-4 space-y-2">
        {loading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-4 shadow-sm">
              <div className="h-4 skeleton w-3/4 mb-2"/>
              <div className="h-3 skeleton w-1/2"/>
            </div>
          ))
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Tidak ada notifikasi</p>
          </div>
        ) : (
          <AnimatePresence>
            {notifications.map((notif, i) => {
              const config = typeConfig[notif.type] || typeConfig.info
              const Icon = config.icon

              return (
                <motion.div
                  key={notif._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => {
                    if (!notif.isRead) markAsRead(notif._id)
                    if (notif.link) navigate(notif.link)
                  }}
                  className={`bg-white rounded-xl p-4 shadow-sm border cursor-pointer transition-colors ${
                    notif.isRead ? 'border-gray-100' : 'border-[#00A9E0]/30 bg-[#E0F7FF]/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 ${config.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm text-gray-900">{notif.title}</h3>
                        {!notif.isRead && (
                          <span className="w-2 h-2 bg-[#00A9E0] rounded-full flex-shrink-0"/>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-0.5">{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatRelativeTime(notif.createdAt)}</p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
