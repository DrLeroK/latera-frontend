'use client';

import { useRouter } from 'next/navigation';
import { AlertTriangle, Shield, Home, Lock, ArrowRight, ChevronLeft, Briefcase, Mail, Code, Sparkles, ShieldOff, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Unauthorized() {
  const router = useRouter();

  const handleShieldClick = () => {
    const shield = document.querySelector('.shield-icon');
    if (shield) {
      shield.classList.add('animate-ping');
      setTimeout(() => shield.classList.remove('animate-ping'), 1000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.1 }}
          transition={{ duration: 1 }}
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-300 to-transparent rounded-full blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.08 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-400 to-transparent rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 max-w-4xl w-full mx-auto">
        {/* Header with floating animation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-black/5 backdrop-blur-sm border border-gray-200 rounded-full mb-8"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 5 }}
            >
              <Lock className="h-4 w-4 text-gray-700" />
            </motion.div>
            <span className="text-sm font-bold text-gray-700 tracking-wide">ACCESS RESTRICTED</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 tracking-tight"
          >
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-black">
              Access Denied
            </span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-gray-600 max-w-2xl mx-auto font-medium"
          >
            This area is reserved for administrators and authorized personnel only.
          </motion.p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Left Card - Visual & Message */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white rounded-2xl border border-gray-200 p-8 shadow-lg relative overflow-hidden group"
          >
            {/* Animated border */}
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-gray-300 rounded-2xl transition-all duration-500"></div>
            
            <div className="flex flex-col items-center">
              {/* Icon Container with hover effect */}
              <motion.div 
                className="relative mb-8 cursor-pointer"
                onClick={handleShieldClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Pulsing outer ring */}
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black rounded-full blur-xl opacity-20"
                />
                {/* Rotating middle ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-4 bg-gradient-to-br from-gray-800 to-gray-900 rounded-full blur-lg opacity-30"
                />
                {/* Main icon with floating animation */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="relative w-32 h-32 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center shadow-2xl"
                >
                  <div className="absolute inset-4 bg-gradient-to-br from-gray-800 to-gray-900 rounded-full opacity-80"></div>
                  <Shield className="h-16 w-16 text-white relative z-10 shield-icon" />
                  
                  {/* Sparkle effect */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-2 -right-2"
                  >
                    <Sparkles className="h-6 w-6 text-white/50" />
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* Warning Message with staggered animation */}
              <div className="text-left space-y-4 w-full">
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="flex items-start gap-3"
                >
                  <AlertTriangle className="h-5 w-5 text-gray-700 mt-1 flex-shrink-0" />
                  <p className="text-gray-700">
                    You don't have the necessary permissions to access this page.
                  </p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="flex items-start gap-3"
                >
                  <ShieldOff className="h-5 w-5 text-gray-700 mt-1 flex-shrink-0" />
                  <p className="text-gray-700">
                    This section is protected and requires administrator privileges.
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Right Card - Actions */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Option 1: Go Home with enhanced animation */}
            <motion.button
              whileHover={{ 
                scale: 1.02,
                boxShadow: "0 20px 40px rgba(0,0,0,0.08)"
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/')}
              className="group w-full bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:border-gray-300 text-left relative overflow-hidden"
            >
              {/* Hover effect background */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-50/50 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-4">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg blur-sm group-hover:blur-md transition-all duration-300"></div>
                    <div className="relative w-12 h-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg flex items-center justify-center group-hover:from-gray-100 group-hover:to-gray-200 transition-all duration-300">
                      <Home className="h-6 w-6 text-gray-700" />
                    </div>
                  </motion.div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Return Home</h3>
                    <p className="text-sm text-gray-600 mt-1">Go back to the main portfolio</p>
                  </div>
                </div>
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-gray-700 group-hover:translate-x-1 transition-all duration-300" />
                </motion.div>
              </div>
            </motion.button>

            {/* Option 2: View Projects */}
            <motion.button
              whileHover={{ 
                scale: 1.02,
                boxShadow: "0 20px 40px rgba(0,0,0,0.08)"
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/projects')}
              className="group w-full bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:border-gray-300 text-left relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-50/50 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-4">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg blur-sm group-hover:blur-md transition-all duration-300"></div>
                    <div className="relative w-12 h-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg flex items-center justify-center group-hover:from-gray-100 group-hover:to-gray-200 transition-all duration-300">
                      <Briefcase className="h-6 w-6 text-gray-700" />
                    </div>
                  </motion.div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">View Projects</h3>
                    <p className="text-sm text-gray-600 mt-1">Explore my portfolio work</p>
                  </div>
                </div>
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-gray-700 group-hover:translate-x-1 transition-all duration-300" />
                </motion.div>
              </div>
            </motion.button>

            {/* Option 3: Read Blog */}
            <motion.button
              whileHover={{ 
                scale: 1.02,
                boxShadow: "0 20px 40px rgba(0,0,0,0.08)"
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/blog')}
              className="group w-full bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:border-gray-300 text-left relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-50/50 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-4">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg blur-sm group-hover:blur-md transition-all duration-300"></div>
                    <div className="relative w-12 h-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg flex items-center justify-center group-hover:from-gray-100 group-hover:to-gray-200 transition-all duration-300">
                      <BookOpen className="h-6 w-6 text-gray-700" />
                    </div>
                  </motion.div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Read Blog</h3>
                    <p className="text-sm text-gray-600 mt-1">Check out my latest articles</p>
                  </div>
                </div>
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-gray-700 group-hover:translate-x-1 transition-all duration-300" />
                </motion.div>
              </div>
            </motion.button>

            {/* Option 4: Contact Me */}
            <motion.button
              whileHover={{ 
                scale: 1.02,
                boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/contact')}
              className="group w-full bg-gradient-to-br from-gray-900 to-black text-white rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:from-gray-800 hover:to-gray-900 text-left relative overflow-hidden"
            >
              {/* Animated gradient background */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-4">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="relative"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute inset-0 bg-white/10 rounded-lg blur-sm group-hover:blur-md transition-all duration-300"
                    />
                    <div className="relative w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center backdrop-blur-sm">
                      <Mail className="h-6 w-6 text-white" />
                    </div>
                  </motion.div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Contact Me</h3>
                    <p className="text-sm text-gray-300 mt-1">Get in touch for collaboration</p>
                  </div>
                </div>
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <ArrowRight className="h-5 w-5 text-gray-300 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
                </motion.div>
              </div>
            </motion.button>
          </motion.div>
        </div>

        {/* Footer with animated particles */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-black/5 backdrop-blur-sm rounded-full border border-gray-200 group hover:border-gray-300 transition-all duration-300">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Lock className="h-4 w-4 text-gray-600" />
            </motion.div>
            <span className="text-sm text-gray-600 font-medium">
              Error Code: 403 • Unauthorized Access
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
