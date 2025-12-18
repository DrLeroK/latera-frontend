'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { userApi } from '@/lib/api';
import type { User, PaginatedResponse } from '@/lib/types';
import { 
  DownloadCloud,
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  RefreshCw, 
  MoreVertical,
  Mail,
  Phone,
  Shield,
  Star,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User as UserIcon,
  Clock,
  AlertCircle,
  ShieldCheck,
  ShieldOff,
  Ban,
  Check,
  X,
  Menu
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface UserFilters {
  search: string;
  role: string;
  status: string;
  verified: string;
}

export default function UsersPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null as string | null,
    previous: null as string | null,
    page: 1,
    page_size: 20,
  });
  
  const [filters, setFilters] = useState<UserFilters>({
    search: '',
    role: 'all',
    status: 'all',
    verified: 'all',
  });
  
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    verified: 0,
    admins: 0,
    owners: 0,
  });

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Check admin access
  useEffect(() => {
    if (user && (!user.is_superuser && !user.is_owner)) {
      router.push('/unauthorized');
    }
  }, [user, router]);

  useEffect(() => {
    if (user && (user.is_superuser || user.is_owner)) {
      fetchUsers();
      fetchStats();
    }
  }, [pagination.page, filters, user]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      const params: any = {
        page: pagination.page,
        page_size: pagination.page_size,
      };

      // Apply filters
      if (filters.search) {
        params.search = filters.search;
      }

      const response = await userApi.getUsers();
      
      if (response.data) {
        let data: User[] = [];
        let count = 0;
        
        if (Array.isArray(response.data)) {
          data = response.data;
          count = response.data.length;
        } else if (response.data.results) {
          data = response.data.results;
          count = response.data.count || response.data.results.length;
        } else {
          data = response.data as any;
          count = Array.isArray(data) ? data.length : 1;
        }
        
        // Apply client-side filtering
        let filteredData = data;
        
        if (filters.role !== 'all') {
          if (filters.role === 'admin') {
            filteredData = filteredData.filter(u => u.is_superuser);
          } else if (filters.role === 'owner') {
            filteredData = filteredData.filter(u => u.is_owner);
          }
        }
        
        if (filters.status !== 'all') {
          filteredData = filteredData.filter(u => 
            filters.status === 'active' ? u.is_active : !u.is_active
          );
        }
        
        if (filters.verified !== 'all') {
          filteredData = filteredData.filter(u => 
            filters.verified === 'verified' ? u.is_email_verified : !u.is_email_verified
          );
        }
        
        setUsers(filteredData);
        setPagination(prev => ({
          ...prev,
          count: filteredData.length,
          next: (response.data as any)?.next || null,
          previous: (response.data as any)?.previous || null,
        }));
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await userApi.getUsers();
      
      if (response.data) {
        let data: User[] = [];
        
        if (Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data.results) {
          data = response.data.results;
        } else {
          data = response.data as any;
        }
        
        setStats({
          total: data.length,
          active: data.filter(u => u.is_active).length,
          verified: data.filter(u => u.is_email_verified).length,
          admins: data.filter(u => u.is_superuser).length,
          owners: data.filter(u => u.is_owner).length,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleFilterChange = (newFilters: Partial<UserFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      role: 'all',
      status: 'all',
      verified: 'all',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleToggleActive = async (userItem: User) => {
    try {
      const updatedUser = { ...userItem, is_active: !userItem.is_active };
      const response = await userApi.updateProfile(updatedUser);
      
      if (response.data) {
        setUsers(users.map(u => u.id === userItem.id ? response.data : u));
        toast.success(`User ${userItem.is_active ? 'deactivated' : 'activated'} successfully`);
        fetchStats();
      } else {
        toast.error(response.error || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    }
  };

  const handleDeleteUser = async (userItem: User) => {
    if (userItem.id === user?.id) {
      toast.error('You cannot delete your own account');
      return;
    }

    if (!confirm(`Are you sure you want to delete ${userItem.email}? This action cannot be undone.`)) {
      return;
    }

    try {
      toast.success(`User ${userItem.email} deletion feature coming soon`);
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  const handleResendVerification = async (userItem: User) => {
    try {
      const response = await userApi.resendOTP({ email: userItem.email });
      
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

  const getRoleBadge = (userItem: User) => {
    if (userItem.is_superuser) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
          <ShieldCheck className="h-3 w-3 mr-1" />
          Admin
        </span>
      );
    }
    if (userItem.is_owner) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
          <Star className="h-3 w-3 mr-1" />
          Owner
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
        <UserIcon className="h-3 w-3 mr-1" />
        User
      </span>
    );
  };

  const getStatusBadge = (userItem: User) => {
    if (!userItem.is_active) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
          <Ban className="h-3 w-3 mr-1" />
          Inactive
        </span>
      );
    }
    if (!userItem.is_email_verified) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
          <AlertCircle className="h-3 w-3 mr-1" />
          Unverified
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
        <Check className="h-3 w-3 mr-1" />
        Active
      </span>
    );
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  return (
    <div className="px-4 sm:px-6">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Users Management</h1>
            <p className="text-gray-600 mt-2 text-sm sm:text-base">Manage all registered users and their permissions</p>
          </div>
          <div className="flex items-center space-x-3 mt-2 sm:mt-0">
            <button
              onClick={fetchUsers}
              disabled={loading}
              className="inline-flex items-center px-3 sm:px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 sm:mr-2 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden xs:inline">Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards - Top */}
      <div className="mb-6 sm:mb-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Total Users</p>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold mt-2 text-gray-900">{stats.total}</p>
            </div>
            <Users className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-gray-700 flex-shrink-0" />
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Active</p>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold mt-2 text-gray-900">{stats.active}</p>
            </div>
            <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-green-600 flex-shrink-0" />
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Verified</p>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold mt-2 text-gray-900">{stats.verified}</p>
            </div>
            <Shield className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-blue-600 flex-shrink-0" />
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Admins</p>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold mt-2 text-gray-900">{stats.admins}</p>
            </div>
            <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-red-600 flex-shrink-0" />
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Owners</p>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold mt-2 text-gray-900">{stats.owners}</p>
            </div>
            <Star className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-purple-600 flex-shrink-0" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-6 sm:mb-8 bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button
            onClick={() => toast.success('Add user feature coming soon')}
            className="inline-flex items-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-black hover:bg-gray-800 transition-colors"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            <span className="hidden xs:inline">Add User</span>
            <span className="xs:hidden">Add</span>
          </button>
          <button
            onClick={() => toast.success('Export users feature coming soon')}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <DownloadCloud className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={() => toast.success('Bulk actions feature coming soon')}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <Users className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Bulk Actions</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 sm:mb-8 bg-white border border-gray-200 rounded-lg p-4">
        {/* Mobile Filter Toggle Header */}
        <div className="flex items-center justify-between mb-3 sm:hidden">
          <div className="flex items-center space-x-2">
            <h3 className="text-sm font-medium text-gray-900">Filters</h3>
            <button
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              className="p-1.5 rounded-md bg-gray-100 hover:bg-gray-200"
            >
              {isFiltersOpen ? (
                <X className="h-4 w-4 text-gray-900" />
              ) : (
                <Menu className="h-4 w-4 text-gray-900" />
              )}
            </button>
          </div>
          {(filters.search || filters.role !== 'all' || filters.status !== 'all' || filters.verified !== 'all') && (
            <button
              onClick={handleClearFilters}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Clear
            </button>
          )}
        </div>

        {/* Search Input - Always Visible */}
        <div className="mb-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange({ search: e.target.value })}
              placeholder="Search users..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black text-sm text-gray-900"
            />
          </div>
        </div>

        {/* Filters - Collapsible on Mobile */}
        <div className={`${isFiltersOpen ? 'block' : 'hidden'} sm:block`}>
          <div className="space-y-4 sm:space-y-0 sm:grid sm:grid-cols-3 sm:gap-4">
            {/* Role Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Role</label>
              <select
                value={filters.role}
                onChange={(e) => handleFilterChange({ role: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admins</option>
                <option value="owner">Owners</option>
                <option value="user">Regular Users</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange({ status: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Verification Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Verification</label>
              <select
                value={filters.verified}
                onChange={(e) => handleFilterChange({ verified: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
              >
                <option value="all">All Verification</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-sm text-gray-900">
                Showing {users.length} of {stats.total} users
              </div>
              {(filters.search || filters.role !== 'all' || filters.status !== 'all' || filters.verified !== 'all') && (
                <button
                  onClick={handleClearFilters}
                  className="text-sm text-black hover:underline hidden sm:block"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Users Display */}
      {loading ? (
        <div className="text-center py-8 sm:py-12">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading users...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-8 sm:py-12">
          <Users className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
          <p className="text-gray-600 mb-4 max-w-md mx-auto px-4">
            {filters.search ? 'Try adjusting your search' : 'No users registered yet'}
          </p>
          <button
            onClick={() => toast.success('Add user feature coming soon')}
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors text-sm"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add User
          </button>
        </div>
      ) : (
        <>
          {/* Mobile View */}
          <div className="lg:hidden space-y-4">
            {users.map((userItem) => (
              <div key={userItem.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start space-x-3">
                    <div className="h-10 w-10 flex-shrink-0 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="font-medium text-gray-900">
                        {userItem.first_name?.charAt(0)}{userItem.last_name?.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-base text-gray-900 truncate">
                        {userItem.first_name} {userItem.last_name}
                      </h3>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {getRoleBadge(userItem)}
                        {getStatusBadge(userItem)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleToggleActive(userItem)}
                      className={`p-1.5 ${userItem.is_active ? 'text-green-600 hover:text-green-800' : 'text-red-600 hover:text-red-800'}`}
                      title={userItem.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {userItem.is_active ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                    </button>
                    <button className="p-1.5 text-gray-500 hover:text-gray-700">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center text-sm text-gray-700">
                    <Mail className="h-4 w-4 mr-1.5 flex-shrink-0" />
                    <span className="truncate">{userItem.email}</span>
                  </div>
                  {userItem.phone_number && (
                    <div className="flex items-center text-sm text-gray-700">
                      <Phone className="h-4 w-4 mr-1.5 flex-shrink-0" />
                      <span>{userItem.phone_number}</span>
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-700">
                    <Calendar className="h-4 w-4 mr-1.5 flex-shrink-0" />
                    <span>Joined {new Date(userItem.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <div className="flex items-center space-x-3">
                    <Link
                      href={`/admin/users/${userItem.id}`}
                      className="text-gray-700 hover:text-black flex items-center space-x-1 text-sm"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                      <span className="hidden sm:inline">Details</span>
                    </Link>
                    
                    {!userItem.is_email_verified && (
                      <button
                        onClick={() => handleResendVerification(userItem)}
                        className="text-blue-600 hover:text-blue-800 flex items-center space-x-1 text-sm"
                        title="Resend Verification"
                      >
                        <Mail className="h-4 w-4" />
                        <span className="hidden sm:inline">Verify</span>
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleDeleteUser(userItem)}
                      disabled={userItem.id === user?.id}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1 text-sm"
                      title="Delete User"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop View */}
          <div className="hidden lg:block bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                      User
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                      Contact
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                      Role
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                      Joined
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((userItem) => (
                    <tr key={userItem.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                            <span className="font-medium text-gray-900">
                              {userItem.first_name?.charAt(0)}{userItem.last_name?.charAt(0)}
                            </span>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {userItem.first_name} {userItem.last_name}
                            </div>
                            <div className="text-xs text-gray-600">
                              ID: {userItem.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900">{userItem.email}</div>
                        {userItem.phone_number && (
                          <div className="text-sm text-gray-600">{userItem.phone_number}</div>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {getRoleBadge(userItem)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {getStatusBadge(userItem)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                          {new Date(userItem.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-3">
                          <Link
                            href={`/admin/users/${userItem.id}`}
                            className="text-gray-600 hover:text-black transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleToggleActive(userItem)}
                            className={`transition-colors ${
                              userItem.is_active ? 'text-green-600 hover:text-green-800' : 'text-red-600 hover:text-red-800'
                            }`}
                            title={userItem.is_active ? 'Deactivate' : 'Activate'}
                          >
                            {userItem.is_active ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              <XCircle className="h-4 w-4" />
                            )}
                          </button>
                          {!userItem.is_email_verified && (
                            <button
                              onClick={() => handleResendVerification(userItem)}
                              className="text-blue-600 hover:text-blue-800 transition-colors"
                              title="Resend Verification"
                            >
                              <Mail className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteUser(userItem)}
                            disabled={userItem.id === user?.id}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Pagination */}
      {users.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 rounded-lg">
            <div className="flex flex-1 justify-between sm:justify-end items-center">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={!pagination.previous}
                className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-900 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <div className="hidden sm:flex items-center mx-4">
                <span className="text-sm text-gray-900">
                  Page <span className="font-medium">{pagination.page}</span> of{' '}
                  <span className="font-medium">{Math.ceil(stats.total / pagination.page_size)}</span>
                </span>
              </div>
              <div className="sm:hidden text-sm text-gray-900 mx-2">
                {pagination.page}/{Math.ceil(stats.total / pagination.page_size)}
              </div>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={!pagination.next}
                className="relative ml-3 inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-900 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

