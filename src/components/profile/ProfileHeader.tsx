// src/components/profile/ProfileHeader.tsx (Updated - No picture)
'use client';

import { motion } from 'framer-motion';
import { User, Mail, Phone, Shield, Calendar, Edit } from 'lucide-react';
import { User as UserType } from '@/lib/types';

interface ProfileHeaderProps {
  user: UserType;
  onEdit?: () => void;
}

export default function ProfileHeader({ user, onEdit }: ProfileHeaderProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-black to-gray-900 rounded-3xl shadow-2xl">
      {/* Background pattern */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-800/50 to-transparent rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-800/30 to-transparent rounded-full blur-3xl opacity-30"></div>
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px),
                             linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        ></div>
      </div>

      <div className="relative z-10 p-8">
        <div className="flex flex-col">
          {/* Header Content */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
            <div className="mb-6 lg:mb-0">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6"
              >
                <User className="h-4 w-4 text-amber-400" />
                <span className="text-sm font-bold text-white">PROFILE</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-3xl md:text-4xl lg:text-5xl font-black mb-3"
              >
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-gray-200">
                  {user.first_name} {user.last_name}
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-xl text-gray-300 font-medium"
              >
                {user.is_admin ? 'Administrator' : user.is_staff ? 'Staff Member' : 'Registered User'}
              </motion.p>
            </div>

            {onEdit && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                onClick={onEdit}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex items-center gap-2"
              >
                <Edit className="h-5 w-5" />
                Edit Profile
              </motion.button>
            )}
          </div>

          {/* Contact Info Grid - Full width without picture */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <div className="flex items-center gap-3 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-colors">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Mail className="h-5 w-5 text-blue-400" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-400 mb-1">Email Address</p>
                <p className="font-medium text-white">{user.email}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {user.is_email_verified ? '✓ Verified' : '⏳ Pending Verification'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-colors">
              <div className="p-3 bg-green-500/20 rounded-lg">
                <Phone className="h-5 w-5 text-green-400" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-400 mb-1">Phone Number</p>
                <p className="font-medium text-white">{user.phone_number || 'Not provided'}</p>
                <p className="text-xs text-gray-400 mt-1">For account recovery</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-colors">
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <Shield className="h-5 w-5 text-purple-400" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-400 mb-1">Account Status</p>
                <p className="font-medium text-white">
                  {user.is_active ? 'Active' : 'Inactive'}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {user.is_email_verified ? 'Email verified' : 'Email not verified'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-colors">
              <div className="p-3 bg-amber-500/20 rounded-lg">
                <Calendar className="h-5 w-5 text-amber-400" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-400 mb-1">Member Since</p>
                <p className="font-medium text-white">2024</p>
                <p className="text-xs text-gray-400 mt-1">UTC+3 (EAT)</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}