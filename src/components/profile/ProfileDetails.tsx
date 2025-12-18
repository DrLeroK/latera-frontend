// src/components/profile/ProfileDetails.tsx (Minor update)
'use client';

import { motion } from 'framer-motion';
import { 
  Shield, 
  Users, 
  Calendar, 
  Globe, 
  Award, 
  Key,
  Activity,
  Settings,
  Mail,
  Phone,
  MapPin,
  Lock,
  Bell,
  Globe as GlobeIcon
} from 'lucide-react';
import { User as UserType } from '@/lib/types';

interface ProfileDetailsProps {
  user: UserType;
}

export default function ProfileDetails({ user }: ProfileDetailsProps) {
  const details = [
    {
      icon: Shield,
      title: 'Account Type',
      value: user.is_superuser ? 'Super User' : 
             user.is_admin ? 'Administrator' : 
             user.is_staff ? 'Staff Member' : 'Regular User',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: Users,
      title: 'User Groups',
      value: user.groups?.length > 0 ? user.groups.join(', ') : 'No groups assigned',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: Award,
      title: 'Permissions',
      value: [
        user.is_owner && 'Owner',
        user.is_admin && 'Admin Access',
        user.is_staff && 'Staff Access'
      ].filter(Boolean).join(' • ') || 'Basic User',
      color: 'text-amber-600',
      bgColor: 'bg-amber-100'
    },
    {
      icon: Globe,
      title: 'Account Status',
      value: user.is_active ? 
             (user.is_email_verified ? 'Active & Verified' : 'Active (Unverified)') : 
             'Inactive',
      color: user.is_active ? 'text-emerald-600' : 'text-red-600',
      bgColor: user.is_active ? 'bg-emerald-100' : 'bg-red-100'
    }
  ];

  const contactDetails = [
    {
      icon: Mail,
      title: 'Email Address',
      value: user.email,
      status: user.is_email_verified ? 'Verified' : 'Not Verified',
      statusColor: user.is_email_verified ? 'text-green-600' : 'text-amber-600',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: Phone,
      title: 'Phone Number',
      value: user.phone_number || 'Not provided',
      status: user.phone_number ? 'Provided' : 'Missing',
      statusColor: user.phone_number ? 'text-green-600' : 'text-gray-600',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: GlobeIcon,
      title: 'Location',
      value: 'Ethiopia',
      status: 'UTC+3 (EAT)',
      statusColor: 'text-gray-600',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  const preferences = [
    {
      icon: Bell,
      title: 'Notifications',
      value: 'Enabled',
      description: 'Receive email updates',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100'
    },
    {
      icon: Lock,
      title: 'Two-Factor Auth',
      value: 'Disabled',
      description: 'Add extra security',
      color: 'text-rose-600',
      bgColor: 'bg-rose-100'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Account Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-100 rounded-xl">
            <Settings className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Account Information</h2>
            <p className="text-gray-600">Your account details and permissions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {details.map((detail, index) => {
            const Icon = detail.icon;
            return (
              <motion.div
                key={detail.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200 border border-gray-100"
              >
                <div className={`p-3 ${detail.bgColor} rounded-lg`}>
                  <Icon className={`h-5 w-5 ${detail.color}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 mb-1">{detail.title}</p>
                  <p className="font-medium text-gray-900">{detail.value}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Contact Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-green-100 rounded-xl">
            <Key className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Contact Information</h2>
            <p className="text-gray-600">Your primary contact details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {contactDetails.map((detail, index) => {
            const Icon = detail.icon;
            return (
              <motion.div
                key={detail.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-6 bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 ${detail.bgColor} rounded-lg`}>
                    <Icon className={`h-5 w-5 ${detail.color}`} />
                  </div>
                  <h3 className="font-bold text-gray-900">{detail.title}</h3>
                </div>
                <p className="text-gray-700 font-medium mb-2">{detail.value}</p>
                <div className={`text-sm ${detail.statusColor}`}>
                  {detail.status}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Preferences */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-purple-100 rounded-xl">
            <Activity className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Preferences</h2>
            <p className="text-gray-600">Your account settings and preferences</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {preferences.map((pref, index) => {
            const Icon = pref.icon;
            return (
              <motion.div
                key={pref.title}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 hover:border-gray-300 transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 ${pref.bgColor} rounded-lg`}>
                    <Icon className={`h-5 w-5 ${pref.color}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{pref.title}</h3>
                    <p className="text-sm text-gray-600">{pref.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{pref.value}</span>
                  <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                    Manage →
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}