import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const gameConfig = {
  roblox: {
    name: 'Roblox',
    color: 'from-[#00A9E0] to-[#0088B5]',
    bgColor: 'bg-[#E0F7FF]',
    textColor: 'text-[#0088B5]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
    )
  },
  freefire: {
    name: 'Free Fire',
    color: 'from-[#F37021] to-[#E55A00]',
    bgColor: 'bg-[#FFF3E0]',
    textColor: 'text-[#E55A00]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    )
  },
  mobilelegends: {
    name: 'Mobile Legends',
    color: 'from-[#005FA9] to-[#003D7A]',
    bgColor: 'bg-[#E3F2FD]',
    textColor: 'text-[#005FA9]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
      </svg>
    )
  },
  voucher: {
    name: 'Voucher',
    color: 'from-[#00C853] to-[#00A344]',
    bgColor: 'bg-[#E8F5E9]',
    textColor: 'text-[#00A344]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>
      </svg>
    )
  }
}

export default function GameCard({ game, index }) {
  const config = gameConfig[game] || gameConfig.voucher

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <Link 
        to={`/game/${game}`}
        className={`block p-4 rounded-2xl ${config.bgColor} card-hover group`}
      >
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center text-white mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
          {config.icon}
        </div>
        <h3 className={`font-bold text-sm ${config.textColor}`}>{config.name}</h3>
        <p className="text-xs text-gray-500 mt-0.5">Top Up & Items</p>
        <div className={`mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/80 text-xs font-medium ${config.textColor}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"/>
          Ready
        </div>
      </Link>
    </motion.div>
  )
}
