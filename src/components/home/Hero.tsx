// src/components/home/Hero.tsx
'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react'
import Image from 'next/image'
import profileImage from '@/assets/images/profile-5.jpg'
// import profileImage from '@/public/images/profile-5.jpg'

export default function Hero() {
  return (
    <div className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-black">
      {/* Abstract background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-40">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.3) 1px, transparent 1px),
                             linear-gradient(to bottom, rgba(255,255,255,0.3) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
            backgroundColor: 'black'
          }}
        ></div>
      </div>

      {/* Content Container */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 lg:py-24 w-full">
        {/* Mobile: Image at top, Content below */}
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-8 md:gap-12 lg:gap-20 items-center">
          
          {/* Left Column - Your Photo (Mobile: Order first, Desktop: Left) */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="order-1 lg:order-1 w-full lg:relative"
          >
            {/* Photo Container with Elegant Frame */}
            <div className="relative max-w-xs sm:max-w-sm md:max-w-md mx-auto lg:mx-0">
              {/* Outer Glow */}
              <div className="absolute -inset-3 sm:-inset-4 bg-gradient-to-r from-gray-800/50 via-transparent to-gray-800/50 rounded-2xl sm:rounded-3xl blur-lg sm:blur-xl"></div>
              
              {/* Photo Frame */}
              <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border sm:border-2 border-gray-700 shadow-lg sm:shadow-2xl aspect-square">
                {/* Your Photo */}
                <div className="relative w-full h-full">
                  <Image
                    // src="/images/profile-5.jpg"
                    src={profileImage}
                    alt="Latera Dereje Hirpa - Full-Stack Developer"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                  />
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                </div>
                
                {/* Decorative corner accents - Responsive sizing */}
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 border-t border-l sm:border-t-2 sm:border-l-2 border-gray-600"></div>
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 border-t border-r sm:border-t-2 sm:border-r-2 border-gray-600"></div>
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 border-b border-l sm:border-b-2 sm:border-l-2 border-gray-600"></div>
                <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 border-b border-r sm:border-b-2 sm:border-r-2 border-gray-600"></div>
              </div>
              
              {/* Floating Sparkles - Responsive positioning */}
              <motion.div
                animate={{ 
                  y: [0, -8, 0],
                  rotate: [0, 360, 0]
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3"
              >
                <Sparkles className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-amber-400" />
              </motion.div>
            </div>
          </motion.div>

          {/* Right Column - Your Name & Content (Mobile: Order second, Desktop: Right) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="order-2 lg:order-2 text-center lg:text-left"
          >
            {/* Premium badge - Responsive sizing */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-xl sm:shadow-2xl mb-6 sm:mb-8"
            >
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400" />
              <span className="text-xs sm:text-sm font-bold text-white tracking-wide">FULL-STACK DEVELOPER</span>
            </motion.div>

            {/* Your Name - Responsive typography */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black mb-4 sm:mb-6 tracking-tight"
            >
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-gray-200 drop-shadow-xl sm:drop-shadow-2xl">
                Latera
              </span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-300 via-gray-200 to-white drop-shadow-xl sm:drop-shadow-2xl mt-1 sm:mt-2">
                Dereje Hirpa
              </span>
            </motion.h1>

            {/* Title - Clean layout without lines */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="mb-6 sm:mb-8 md:mb-10"
            >
              <span className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-gray-300 font-bold tracking-wide">
                Full-Stack Developer
              </span>
            </motion.div>

            {/* Description - Responsive sizing */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 md:mb-10 leading-relaxed font-medium max-w-2xl mx-auto lg:mx-0"
            >
              Crafting elegant digital solutions with modern technologies. 
              Specializing in clean code, intuitive design, and scalable architecture.
            </motion.p>

            {/* CTA Buttons - Responsive sizing */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-12 sm:mb-16"
            >
              <Link
                href="/projects"
                className="group px-6 py-3 sm:px-8 sm:py-4 lg:px-10 lg:py-5 bg-gradient-to-r from-white to-gray-50 text-black rounded-lg sm:rounded-xl font-bold hover:shadow-xl sm:hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base lg:text-lg shadow-[0_8px_20px_rgba(255,255,255,0.1)] sm:shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
              >
                <span className="font-extrabold">VIEW MY WORK</span>
                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 group-hover:translate-x-1 sm:group-hover:translate-x-2 transition-transform duration-300" />
              </Link>
              <Link
                href="/contact"
                className="px-6 py-3 sm:px-8 sm:py-4 lg:px-10 lg:py-5 border border-white sm:border-2 border-white text-white rounded-lg sm:rounded-xl font-bold hover:bg-white hover:text-black transition-all duration-300 text-sm sm:text-base lg:text-lg shadow-[0_8px_20px_rgba(255,255,255,0.05)] sm:shadow-[0_10px_30px_rgba(255,255,255,0.1)] hover:shadow-[0_10px_30px_rgba(255,255,255,0.2)] sm:hover:shadow-[0_10px_40px_rgba(255,255,255,0.3)]"
              >
                CONTACT ME
              </Link>
            </motion.div>

            {/* Simple Links - Responsive sizing */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="flex items-center justify-center lg:justify-start gap-4 sm:gap-6 md:gap-8 text-gray-400"
            >
              <Link 
                href="/about" 
                className="hover:text-white transition-colors font-medium text-sm sm:text-base lg:text-lg"
              >
                About Me
              </Link>
              <div className="h-4 sm:h-5 lg:h-6 w-px bg-gray-600"></div>
              <Link 
                href="/portfolio" 
                className="hover:text-white transition-colors font-medium text-sm sm:text-base lg:text-lg"
              >
                Portfolio
              </Link>
              <div className="h-4 sm:h-5 lg:h-6 w-px bg-gray-600"></div>
              <Link 
                href="/contact" 
                className="hover:text-white transition-colors font-medium text-sm sm:text-base lg:text-lg"
              >
                Let's Talk
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-6 sm:bottom-8 left-1/2 transform -translate-x-1/2 z-20"
        initial={{ opacity: 0, y: -10 }}
        animate={{ 
          opacity: 1, 
          y: [0, 6, 0]
        }}
        transition={{ 
          opacity: { delay: 1, duration: 0.5 },
          y: { 
            delay: 1.2, 
            duration: 1.5, 
            repeat: Infinity,
            repeatType: "loop"
          }
        }}
      >
        <ChevronDown className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-white" />
      </motion.div>
    </div>
  )
}

