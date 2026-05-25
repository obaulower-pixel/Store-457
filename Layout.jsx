import React, { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import ToastContainer from '../components/ToastContainer'
import InstallPrompt from '../components/InstallPrompt'
import useAuthStore from '../stores/authStore'

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const [showInstall, setShowInstall] = useState(false)
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  const isAdminPage = location.pathname.startsWith('/admin')
  const hideNav = ['/login', '/register', '/qris/', '/payment/', '/checkout'].some(p => location.pathname.includes(p)) || isAdminPage

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    // Show install prompt after 5 seconds
    const timer = setTimeout(() => {
      if (!window.matchMedia('(display-mode: standalone)').matches) {
        setShowInstall(true)
      }
    }, 5000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-[#F8FAFC] relative">
      {/* Offline Banner */}
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ y: -40 }}
            animate={{ y: 0 }}
            exit={{ y: -40 }}
            className="fixed top-0 left-0 right-0 z-[9999] bg-red-500 text-white text-center py-2 text-sm font-medium"
          >
            Anda sedang offline. Beberapa fitur mungkin tidak tersedia.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar */}
      {!hideNav && <Navbar />}

      {/* Main Content */}
      <main className={`${!hideNav ? 'pt-16 pb-20' : ''} min-h-screen`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      {!hideNav && <BottomNav />}

      {/* Toast Container */}
      <ToastContainer />

      {/* Install PWA Prompt */}
      <InstallPrompt show={showInstall} onClose={() => setShowInstall(false)} />
    </div>
  )
}
