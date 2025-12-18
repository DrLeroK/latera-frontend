// src/components/home/CTA.tsx - UPDATED WITH HERO BACKGROUND
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Calendar, Sparkles, Zap, Target } from 'lucide-react';
import Link from 'next/link';

export default function CTA() {
  return (
    <section className="relative py-12 sm:py-16 md:py-20 lg:py-24 xl:py-32 overflow-hidden">
      {/* Background Elements - Match Hero Section */}
      <div className="absolute inset-0 bg-black">
        {/* Abstract background elements - Match Hero */}
        <div className="absolute top-1/4 left-1/4 w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 sm:w-96 sm:h-96 md:w-[500px] md:h-[500px] bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
        
        {/* Grid pattern - Match Hero */}
        <div className="absolute inset-0 opacity-30 sm:opacity-40">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.3) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(255,255,255,0.3) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
              backgroundColor: 'black'
            }}
          ></div>
        </div>
        
        {/* Animated floating elements */}
        <div className="absolute top-1/4 left-1/4 w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-white/5 to-transparent rounded-full animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-20 h-20 md:w-24 md:h-24 bg-gradient-to-tr from-white/5 to-transparent rounded-full animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="bg-gradient-to-br from-gray-900/80 to-black/90 backdrop-blur-sm border border-gray-800 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-10 lg:p-12 xl:p-16 overflow-hidden"
        >
          {/* Decorative corner elements */}
          <div className="absolute top-0 left-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-t border-l sm:border-t-2 sm:border-l-2 border-gray-700/50 rounded-tl-2xl sm:rounded-tl-3xl"></div>
          <div className="absolute top-0 right-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-t border-r sm:border-t-2 sm:border-r-2 border-gray-700/50 rounded-tr-2xl sm:rounded-tr-3xl"></div>
          <div className="absolute bottom-0 left-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-b border-l sm:border-b-2 sm:border-l-2 border-gray-700/50 rounded-bl-2xl sm:rounded-bl-3xl"></div>
          <div className="absolute bottom-0 right-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-b border-r sm:border-b-2 sm:border-r-2 border-gray-700/50 rounded-br-2xl sm:rounded-br-3xl"></div>
          
          {/* Glowing dot effect */}
          <div className="absolute -top-8 -right-8 sm:-top-10 sm:-right-10 w-32 h-32 sm:w-40 sm:h-40 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-8 -left-8 sm:-bottom-10 sm:-left-10 w-32 h-32 sm:w-40 sm:h-40 bg-gradient-to-r from-amber-500/10 to-rose-500/10 rounded-full blur-3xl"></div>

          <div className="grid lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 xl:gap-16 items-center relative z-10">
            {/* Left Column - Content */}
            <div>
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-3 rounded-full bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm border border-gray-700 shadow-lg mb-6 sm:mb-8"
              >
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400" />
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide">LET'S COLLABORATE</span>
              </motion.div>
              
              {/* Title */}
              <motion.h2
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                viewport={{ once: true }}
                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black mb-4 sm:mb-6 tracking-tight"
              >
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-gray-200 drop-shadow-xl sm:drop-shadow-2xl">
                  Ready to Build
                </span>
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-300 via-gray-200 to-white drop-shadow-xl sm:drop-shadow-2xl mt-1 sm:mt-2">
                  Something Amazing?
                </span>
              </motion.h2>
              
              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                viewport={{ once: true }}
                className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 md:mb-10 leading-relaxed font-medium"
              >
                Let's transform your vision into reality. From concept to deployment, 
                I'll work with you to create exceptional digital solutions that drive results.
              </motion.p>
              
              {/* Contact Options */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                viewport={{ once: true }}
                className="space-y-4 sm:space-y-6"
              >
                <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-gradient-to-r from-gray-900/50 to-gray-800/30 border border-gray-700 hover:border-gray-600 transition-all duration-300 group">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full blur-md opacity-30 group-hover:opacity-50 transition-opacity"></div>
                    <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 p-2 sm:p-3 flex items-center justify-center border border-gray-700">
                      <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-gray-400">Send me an email</p>
                    <a
                      href="mailto:lateradereje@gmail.com"
                      className="font-medium text-white hover:text-gray-300 transition-colors text-sm sm:text-base md:text-lg truncate block"
                    >
                      lateradereje@gmail.com
                    </a>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-gradient-to-r from-gray-900/50 to-gray-800/30 border border-gray-700 hover:border-gray-600 transition-all duration-300 group">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-full blur-md opacity-30 group-hover:opacity-50 transition-opacity"></div>
                    <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 p-2 sm:p-3 flex items-center justify-center border border-gray-700">
                      <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-gray-400">Schedule a consultation</p>
                    <a
                      href="https://calendly.com/lateradereje"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-white hover:text-gray-300 transition-colors text-sm sm:text-base md:text-lg truncate block"
                    >
                      Book a discovery call
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>
            
            {/* Right Column - CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              viewport={{ once: true }}
              className="space-y-4 sm:space-y-6"
            >
              {/* Main Contact Button */}
              <Link
                href="/contact"
                className="group relative block w-full"
              >
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 rounded-xl sm:rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>
                
                {/* Button */}
                <div className="relative w-full">
                  <div className="absolute inset-0 bg-gradient-to-r from-white to-gray-100 rounded-xl sm:rounded-2xl transform group-hover:scale-[1.02] transition-transform duration-300"></div>
                  <button className="relative w-full py-3 sm:py-4 md:py-5 px-4 sm:px-6 md:px-8 rounded-xl sm:rounded-2xl bg-gradient-to-r from-white to-gray-50 text-black group-hover:shadow-xl sm:group-hover:shadow-2xl transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-md opacity-20"></div>
                          <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                            <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                          </div>
                        </div>
                        <div className="text-left">
                          <div className="text-sm sm:text-base md:text-lg font-extrabold tracking-tight">Start Your Project</div>
                          <div className="text-xs sm:text-sm text-gray-600">Get in touch today</div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 group-hover:translate-x-1 sm:group-hover:translate-x-2 transition-transform duration-300" />
                    </div>
                  </button>
                </div>
              </Link>
              
              {/* Secondary Portfolio Button */}
              <Link
                href="/portfolio"
                className="group relative block w-full"
              >
                <div className="relative w-full">
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl sm:rounded-2xl transform group-hover:scale-[1.02] transition-transform duration-300"></div>
                  <button className="relative w-full py-3 sm:py-4 md:py-5 px-4 sm:px-6 md:px-8 rounded-xl sm:rounded-2xl bg-gradient-to-r from-gray-900 to-black border border-gray-800 text-white group-hover:shadow-xl sm:group-hover:shadow-2xl group-hover:border-gray-700 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full blur-md opacity-20"></div>
                          <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 flex items-center justify-center">
                            <Target className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                          </div>
                        </div>
                        <div className="text-left">
                          <div className="text-sm sm:text-base md:text-lg font-extrabold tracking-tight">Explore My Work</div>
                          <div className="text-xs sm:text-sm text-gray-400">View portfolio projects</div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 group-hover:translate-x-1 sm:group-hover:translate-x-2 transition-transform duration-300" />
                    </div>
                  </button>
                </div>
              </Link>
              
              {/* Quick Info */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                viewport={{ once: true }}
                className="grid grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-gray-800"
              >
                <div className="text-center">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-white">24/7</div>
                  <div className="text-xs text-gray-400 mt-1">Response Time</div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-white">100%</div>
                  <div className="text-xs text-gray-400 mt-1">Satisfaction</div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-white">Free</div>
                  <div className="text-xs text-gray-400 mt-1">Consultation</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
          
          {/* Bottom decorative line */}
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: '100%' }}
            transition={{ duration: 1.5, delay: 1 }}
            viewport={{ once: true }}
            className="mt-8 sm:mt-12 h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"
          />
        </motion.div>
      </div>
    </section>
  );
}