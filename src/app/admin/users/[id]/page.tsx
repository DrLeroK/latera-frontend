'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { userApi } from '@/lib/api';
import type { User } from '@/lib/types';
import { 
  ArrowLeft, 
  Save, 
  Edit, 
  Trash2, 
  Mail, 
  Phone, 
  Shield, 
  Star, 
  Calendar,
  User as UserIcon,
  CheckCircle,
  XCircle,
  AlertCircle,
  Activity,
  Clock,
  ShieldCheck,
  ShieldOff,
  Key,
  Lock,
  RefreshCw,
  Mail as MailIcon,
  Phone as PhoneIcon,
  UserCheck,
  UserX,
  Eye,
  EyeOff,
  MoreVertical,
  Settings,
  History,
  FileText,
  Download
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function UserDetailPage() {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    is_active: true,
    is_superuser: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Check admin access
  useEffect(() => {
    if (currentUser && (!currentUser.is_superuser && !currentUser.is_owner)) {
      router.push('/unauthorized');
    }
  }, [currentUser, router]);

  useEffect(() => {
    if (currentUser && (currentUser.is_superuser || currentUser.is_owner)) {
      fetchUser();
    }
  }, [userId, currentUser]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      const response = await userApi.getUsers();
      
      if (response.data) {
        let users: User[] = [];
        
        if (Array.isArray(response.data)) {
          users = response.data;
        } else if (response.data.results) {
          users = response.data.results;
        } else {
          users = response.data as any;
        }
        
        const foundUser = users.find(u => u.id.toString() === userId);
        
        if (foundUser) {
          setUser(foundUser);
          setFormData({
            first_name: foundUser.first_name || '',
            last_name: foundUser.last_name || '',
            email: foundUser.email,
            phone_number: foundUser.phone_number || '',
            is_active: foundUser.is_active,
            is_superuser: foundUser.is_superuser,
          });
        } else {
          toast.error('User not found');
          router.push('/admin/users');
        }
      } else if (response.error) {
        toast.error(response.error);
        router.push('/admin/users');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      toast.error('Failed to load user details');
      router.push('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSave = async () => {
    // Validation
    const newErrors: Record<string, string> = {};
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone_number.trim()) newErrors.phone_number = 'Phone number is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the errors below');
      return;
    }

    try {
      const response = await userApi.updateProfile(formData);
      
      if (response.data) {
        setUser(response.data);
        setEditing(false);
        toast.success('User updated successfully');
      } else if (response.error) {
        toast.error(response.error || 'Failed to update user');
      } else if (response.errors) {
        const apiErrors: Record<string, string> = {};
        Object.entries(response.errors).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            apiErrors[field] = messages[0];
          }
        });
        setErrors(apiErrors);
        toast.error('Please fix the errors below');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    }
  };

  const handleToggleActive = async () => {
    if (!user) return;

    try {
      const updatedUser = { ...user, is_active: !user.is_active };
      const response = await userApi.updateProfile(updatedUser);
      
      if (response.data) {
        setUser(response.data);
        setFormData(prev => ({ ...prev, is_active: response.data.is_active }));
        toast.success(`User ${user.is_active ? 'deactivated' : 'activated'} successfully`);
      } else {
        toast.error(response.error || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    }
  };

  const handleDeleteUser = async () => {
    if (!user) return;

    if (user.id === currentUser?.id) {
      toast.error('You cannot delete your own account');
      return;
    }

    if (!confirm(`Are you sure you want to delete ${user.email}? This action cannot be undone.`)) {
      return;
    }

    try {
      // Note: You need to add a delete endpoint in your API
      toast.success(`User ${user.email} deletion feature coming soon`);
      router.push('/admin/users');
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;

    try {
      const response = await userApi.resendOTP({ email: user.email });
      
      if (response.status === 200) {
        toast.success('Verification email sent successfully');
      } else {
        toast.error(response.error || 'Failed to send verification email');
      }
    } catch (error) {
      console.error('Error resending verification:', error);
      toast.error('Failed to send verification email');
    }
  };

  const handleResetPassword = async () => {
    if (!user) return;

    try {
      const response = await userApi.requestPasswordReset({ email: user.email });
      
      if (response.status === 200) {
        toast.success('Password reset email sent successfully');
      } else {
        toast.error(response.error || 'Failed to send password reset email');
      }
    } catch (error) {
      console.error('Error resetting password:', error);
      toast.error('Failed to send password reset email');
    }
  };

  const getRoleBadge = () => {
    if (!user) return null;
    
    if (user.is_superuser) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
          <ShieldCheck className="h-4 w-4 mr-2" />
          Administrator
        </span>
      );
    }
    if (user.is_owner) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
          <Star className="h-4 w-4 mr-2" />
          Owner
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
        <UserIcon className="h-4 w-4 mr-2" />
        Regular User
      </span>
    );
  };

  const getStatusBadge = () => {
    if (!user) return null;
    
    if (!user.is_active) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
          <UserX className="h-4 w-4 mr-2" />
          Inactive
        </span>
      );
    }
    if (!user.is_email_verified) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
          <AlertCircle className="h-4 w-4 mr-2" />
          Unverified
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
        <UserCheck className="h-4 w-4 mr-2" />
        Active
      </span>
    );
  };

  if (!currentUser || (!currentUser.is_superuser && !currentUser.is_owner)) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <UserIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">User not found</h3>
        <Link
          href="/admin/users"
          className="inline-flex items-center text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Users
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/users"
            className="inline-flex items-center text-gray-600 hover:text-black mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Users
          </Link>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-gray-900">
                {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
              </span>
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                {user.first_name} {user.last_name}
              </h1>
              <div className="flex items-center gap-2 mt-2">
                {getRoleBadge()}
                {getStatusBadge()}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setEditing(!editing)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            {editing ? (
              <>
                <XCircle className="h-4 w-4 mr-2" />
                Cancel Edit
              </>
            ) : (
              <>
                <Edit className="h-4 w-4 mr-2" />
                Edit User
              </>
            )}
          </button>
          <button
            onClick={handleToggleActive}
            className={`inline-flex items-center px-4 py-2 border rounded-lg text-sm font-medium ${
              user.is_active
                ? 'border-red-300 text-red-700 bg-red-50 hover:bg-red-100'
                : 'border-green-300 text-green-700 bg-green-50 hover:bg-green-100'
            }`}
          >
            {user.is_active ? (
              <>
                <UserX className="h-4 w-4 mr-2" />
                Deactivate
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4 mr-2" />
                Activate
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - User Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
              {editing && (
                <button
                  onClick={handleSave}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-black hover:bg-gray-800"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name
                </label>
                {editing ? (
                  <>
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleInputChange}
                      className={`block w-full px-3 py-2 border ${
                        errors.first_name ? 'border-red-300' : 'border-gray-300'
                      } rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm`}
                    />
                    {errors.first_name && (
                      <p className="mt-1 text-sm text-red-600">{errors.first_name}</p>
                    )}
                  </>
                ) : (
                  <p className="text-gray-900">{user.first_name}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                {editing ? (
                  <>
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleInputChange}
                      className={`block w-full px-3 py-2 border ${
                        errors.last_name ? 'border-red-300' : 'border-gray-300'
                      } rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm`}
                    />
                    {errors.last_name && (
                      <p className="mt-1 text-sm text-red-600">{errors.last_name}</p>
                    )}
                  </>
                ) : (
                  <p className="text-gray-900">{user.last_name}</p>
                )}
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                {editing ? (
                  <>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`block w-full px-3 py-2 border ${
                        errors.email ? 'border-red-300' : 'border-gray-300'
                      } rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                    )}
                  </>
                ) : (
                  <div className="flex items-center">
                    <MailIcon className="h-5 w-5 text-gray-400 mr-2" />
                    <p className="text-gray-900">{user.email}</p>
                  </div>
                )}
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                {editing ? (
                  <>
                    <input
                      type="tel"
                      name="phone_number"
                      value={formData.phone_number}
                      onChange={handleInputChange}
                      className={`block w-full px-3 py-2 border ${
                        errors.phone_number ? 'border-red-300' : 'border-gray-300'
                      } rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm`}
                    />
                    {errors.phone_number && (
                      <p className="mt-1 text-sm text-red-600">{errors.phone_number}</p>
                    )}
                  </>
                ) : (
                  <div className="flex items-center">
                    <PhoneIcon className="h-5 w-5 text-gray-400 mr-2" />
                    <p className="text-gray-900">{user.phone_number}</p>
                  </div>
                )}
              </div>
              
              {editing && (
                <div className="md:col-span-2">
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="is_superuser"
                        name="is_superuser"
                        checked={formData.is_superuser}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                      <label htmlFor="is_superuser" className="ml-2 flex items-center text-sm text-gray-900">
                        <Shield className="h-4 w-4 mr-1" />
                        Administrator Access
                      </label>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="is_active"
                        name="is_active"
                        checked={formData.is_active}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                      <label htmlFor="is_active" className="ml-2 flex items-center text-sm text-gray-900">
                        {formData.is_active ? (
                          <>
                            <CheckCircle className="h-4 w-4 mr-1 text-green-500" />
                            Active Account
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 mr-1 text-red-500" />
                            Inactive Account
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Account Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User ID
                </label>
                <p className="text-gray-900 font-mono">{user.id}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registration Date
                </label>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">
                    {new Date(user.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Updated
                </label>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">
                    {new Date(user.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Verification
                </label>
                <div className="flex items-center">
                  {user.is_email_verified ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-green-700">Verified</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-yellow-500 mr-2" />
                      <span className="text-yellow-700">Pending</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Actions & Stats */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
            
            <div className="space-y-3">
              <button
                onClick={handleResetPassword}
                className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <Key className="h-5 w-5 text-gray-400 mr-3" />
                  <span>Reset Password</span>
                </div>
                <ArrowLeft className="h-4 w-4 text-gray-400 transform rotate-180" />
              </button>
              
              {!user.is_email_verified && (
                <button
                  onClick={handleResendVerification}
                  className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50"
                >
                  <div className="flex items-center">
                    <Mail className="h-5 w-5 text-gray-400 mr-3" />
                    <span>Resend Verification</span>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 transform rotate-180" />
                </button>
              )}
              
              <Link
                href={`/admin/activity-logs?user_email=${user.email}`}
                className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <Activity className="h-5 w-5 text-gray-400 mr-3" />
                  <span>View Activity Logs</span>
                </div>
                <ArrowLeft className="h-4 w-4 text-gray-400 transform rotate-180" />
              </Link>
            </div>
          </div>

          {/* Account Stats */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Account Stats</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Account Status</span>
                <span className={`font-medium ${
                  user.is_active ? 'text-green-600' : 'text-red-600'
                }`}>
                  {user.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Email Status</span>
                <span className={`font-medium ${
                  user.is_email_verified ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {user.is_email_verified ? 'Verified' : 'Unverified'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-600">User Role</span>
                <span className="font-medium">
                  {user.is_superuser ? 'Administrator' : user.is_owner ? 'Owner' : 'User'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Account Age</span>
                <span className="font-medium">
                  {Math.floor((new Date().getTime() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24))} days
                </span>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-red-900 mb-4">Danger Zone</h3>
            <p className="text-sm text-red-700 mb-4">
              These actions are irreversible. Please proceed with caution.
            </p>
            
            <div className="space-y-3">
              <button
                onClick={handleDeleteUser}
                disabled={user.id === currentUser?.id}
                className="w-full flex items-center justify-between p-3 border border-red-300 rounded-lg bg-red-100 hover:bg-red-200 disabled:opacity-50"
              >
                <div className="flex items-center">
                  <Trash2 className="h-5 w-5 text-red-600 mr-3" />
                  <span className="text-red-700 font-medium">Delete User Account</span>
                </div>
                <ArrowLeft className="h-4 w-4 text-red-600 transform rotate-180" />
              </button>
              
              <button
                onClick={handleToggleActive}
                className="w-full flex items-center justify-between p-3 border border-red-300 rounded-lg bg-red-100 hover:bg-red-200"
              >
                <div className="flex items-center">
                  {user.is_active ? (
                    <>
                      <UserX className="h-5 w-5 text-red-600 mr-3" />
                      <span className="text-red-700 font-medium">Deactivate Account</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-5 w-5 text-green-600 mr-3" />
                      <span className="text-green-700 font-medium">Activate Account</span>
                    </>
                  )}
                </div>
                <ArrowLeft className="h-4 w-4 text-red-600 transform rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}