import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, X, Smartphone } from 'lucide-react'

export default function InstallPrompt({ show, onClose }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setDeferredPrompt(null)
        onClose()
      }
    }
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-20 left-4 right-4 z-[70] bg-white rounded-2xl shadow-2xl p-4 border border-gray-100"
        >
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-[#00A9E0] to-[#0088B5] rounded-xl flex items-center justify-center flex-shrink-0">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">Install NusaStore</h3>
              <p className="text-sm text-gray-500 mt-0.5">Tambahkan ke layar utama untuk pengalaman lebih baik</p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <button
            onClick={handleInstall}
            className="mt-3 w-full py-2.5 bg-gradient-to-r from-[#00A9E0] to-[#0088B5] text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg transition-shadow"
          >
            <Download className="w-4 h-4" />
            Install Sekarang
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
