// src/app/profile/page.tsx (Updated - Without stats section)
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import ProfileHeader from '@/components/profile/ProfileHeader';
import ProfileDetails from '@/components/profile/ProfileDetails';
import { User } from '@/lib/types';
import { userApi } from '@/lib/api';
import { ArrowLeft, RefreshCw, Shield, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user: currentUser, isAuthenticated, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login?redirect=/profile');
      return;
    }

    const loadUserProfile = async () => {
      setLoading(true);
      try {
        const response = await userApi.getProfile();
        if (response.data) {
          setUser(response.data);
        } else {
          toast.error('Failed to load profile');
          router.push('/');
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        toast.error('Error loading profile');
      } finally {
        setLoading(false);
      }
    };

    loadUserProfile();
  }, [isAuthenticated, router]);

  const handleEditProfile = () => {
    setIsEditing(true);
    // In a real app, you would open an edit modal or navigate to edit page
    toast('Edit profile feature coming soon!');
  };

  const handleRefresh = async () => {
    await refreshUser();
    toast.success('Profile refreshed!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
          <p className="text-gray-600 mb-6">Unable to load your profile information.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl font-bold hover:shadow-lg transition-all"
          >
            <ArrowLeft className="h-5 w-5" />
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Navigation */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Home
            </Link>
            
            <div className="flex items-center gap-4">
              <button
                onClick={handleRefresh}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </button>
              
              {user.is_admin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                >
                  <Shield className="h-4 w-4" />
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-8 md:py-12">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white"></div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <ProfileHeader user={user} onEdit={handleEditProfile} />
          </motion.div>
        </div>
      </section>

      {/* Details Section */}
      <section className="py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <ProfileDetails user={user} />
          </motion.div>
        </div>
      </section>

      {/* Account Actions */}
      <section className="py-8 md:py-12 bg-gradient-to-b from-gray-50 to-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <button
                onClick={() => setIsEditing(true)}
                className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-100 hover:border-blue-300 transition-all hover:shadow-lg text-left group"
              >
                <div className="text-blue-600 font-bold mb-3">Edit Profile</div>
                <p className="text-gray-600 text-sm mb-4">Update your personal information and preferences</p>
                <span className="text-blue-600 font-medium group-hover:underline">Edit Now →</span>
              </button>

              <button
                onClick={() => toast('Security settings feature coming soon!')}
                className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100 hover:border-purple-300 transition-all hover:shadow-lg text-left group"
              >
                <div className="text-purple-600 font-bold mb-3">Security Settings</div>
                <p className="text-gray-600 text-sm mb-4">Change password and manage security preferences</p>
                <span className="text-purple-600 font-medium group-hover:underline">Manage Security →</span>
              </button>

              <button
                onClick={() => logout()}
                className="p-6 bg-gradient-to-br from-red-50 to-orange-50 rounded-xl border border-red-100 hover:border-red-300 transition-all hover:shadow-lg text-left group"
              >
                <div className="text-red-600 font-bold mb-3">Sign Out</div>
                <p className="text-gray-600 text-sm mb-4">Securely log out from all devices</p>
                <span className="text-red-600 font-medium group-hover:underline">Sign Out →</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer Note */}
      <footer className="py-8 text-center text-gray-500 text-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          <p className="mt-2">Need help? Contact support if you have any questions about your account.</p>
        </div>
      </footer>
    </div>
  );
}