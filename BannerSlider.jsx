import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function BannerSlider({ banners, autoplay = true, interval = 5000 }) {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(0)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 0.95
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      zIndex: 1
    },
    exit: (direction) => ({
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 0.95,
      zIndex: 0
    })
  }

  const paginate = useCallback((newDirection) => {
    setDirection(newDirection)
    setCurrent((prev) => {
      if (newDirection === 1) return prev === banners.length - 1 ? 0 : prev + 1
      return prev === 0 ? banners.length - 1 : prev - 1
    })
  }, [banners.length])

  useEffect(() => {
    if (!autoplay || banners.length <= 1) return
    const timer = setInterval(() => paginate(1), interval)
    return () => clearInterval(timer)
  }, [autoplay, interval, paginate, banners.length])

  if (!banners || banners.length === 0) return null

  const banner = banners[current]

  return (
    <div className="relative w-full aspect-[16/9] max-h-[400px] rounded-2xl overflow-hidden shadow-xl group">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={current}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ x: { type: 'spring', stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
          className="absolute inset-0"
        >
          <Link to={banner.link || '#'} className="block w-full h-full">
            {banner.type === 'video' && banner.video ? (
              <div className="relative w-full h-full bg-gray-900">
                {isVideoPlaying ? (
                  <video autoPlay loop muted playsInline className="w-full h-full object-cover">
                    <source src={banner.video} type="video/mp4" />
                  </video>
                ) : (
                  <>
                    <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
                    <button 
                      onClick={(e) => { e.preventDefault(); setIsVideoPlaying(true) }}
                      className="absolute inset-0 flex items-center justify-center bg-black/30"
                    >
                      <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                        <Play className="w-7 h-7 text-[#00A9E0] ml-1" fill="currentColor" />
                      </div>
                    </button>
                  </>
                )}
              </div>
            ) : (
              <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" loading="eager" />
            )}

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

            {/* Content */}
            <div className="absolute bottom-0 left-0 right-0 p-5 md:p-8">
              <motion.h2 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-xl md:text-3xl font-bold text-white mb-2"
              >
                {banner.title}
              </motion.h2>
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-sm md:text-base text-white/80 mb-4 max-w-lg"
              >
                {banner.subtitle}
              </motion.p>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#00A9E0] font-bold rounded-full text-sm hover:bg-[#00A9E0] hover:text-white transition-colors">
                  Lihat Detail
                  <ChevronRight className="w-4 h-4" />
                </span>
              </motion.div>
            </div>
          </Link>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      {banners.length > 1 && (
        <>
          <button 
            onClick={() => paginate(-1)}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
          <button 
            onClick={() => paginate(1)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
          >
            <ChevronRight className="w-5 h-5 text-gray-700" />
          </button>
        </>
      )}

      {/* Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setDirection(i > current ? 1 : -1)
                setCurrent(i)
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === current ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
