'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { HireRequest } from '@/lib/types';
import { 
  Search, 
  Filter, 
  Briefcase, 
  Mail, 
  Clock, 
  CheckCircle, 
  XCircle,
  User,
  Phone,
  Calendar,
  Eye,
  MoreVertical,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Download,
  MessageSquare,
  Menu,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';

type HireRequestStatus = 'new' | 'reviewed' | 'all';
type JobType = 'frontend' | 'backend' | 'fullstack' | 'other' | 'all';
type SortField = 'created_at' | 'name' | 'status';
type SortOrder = 'asc' | 'desc';

export default function HireRequestListPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<HireRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<HireRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<HireRequestStatus>('all');
  const [jobTypeFilter, setJobTypeFilter] = useState<JobType>('all');
  const [sortConfig, setSortConfig] = useState<{ field: SortField; order: SortOrder }>({
    field: 'created_at',
    order: 'desc'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {};
      
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      if (jobTypeFilter !== 'all') {
        params.job_type = jobTypeFilter;
      }
      
      // Add ordering
      params.ordering = sortConfig.order === 'desc' ? `-${sortConfig.field}` : sortConfig.field;
      
      const response = await contactApi.getHireRequests(params);
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        setRequests(data);
        setFilteredRequests(data);
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error fetching hire requests:', error);
      toast.error('Failed to load hire requests');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, jobTypeFilter, sortConfig]);

  useEffect(() => {
    if (user && (user.is_superuser || user.is_owner)) {
      fetchRequests();
    }
  }, [user, fetchRequests]);

  // Apply search filter
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredRequests(requests);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = requests.filter(request =>
      request.name.toLowerCase().includes(term) ||
      request.email.toLowerCase().includes(term) ||
      request.job_description.toLowerCase().includes(term) ||
      request.job_type_display.toLowerCase().includes(term)
    );
    
    setFilteredRequests(filtered);
  }, [searchTerm, requests]);

  const handleSort = (field: SortField) => {
    setSortConfig(prev => ({
      field,
      order: prev.field === field && prev.order === 'desc' ? 'asc' : 'desc'
    }));
  };

  const handleMarkAsReviewed = async (id: number) => {
    try {
      await contactApi.markHireRequestAsReviewed(id);
      toast.success('Marked as reviewed');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to mark as reviewed');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete the hire request from ${name}?`)) return;

    try {
      await contactApi.deleteContact(id);
      toast.success('Hire request deleted');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to delete hire request');
    }
  };

  const getStatusBadge = (status: HireRequest['status']) => {
    const statusConfig = {
      new: { color: 'blue', icon: Clock, label: 'New' },
      reviewed: { color: 'green', icon: CheckCircle, label: 'Reviewed' }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge color={config.color as any} className="inline-flex items-center gap-1">
        <Icon className="h-3 w-3" />
        <span className="hidden sm:inline">{config.label}</span>
        <span className="sm:hidden">{config.label.charAt(0)}</span>
      </Badge>
    );
  };

  const getJobTypeBadge = (jobType: HireRequest['job_type']) => {
    const jobTypeConfig = {
      frontend: { color: 'blue', label: 'Frontend' },
      backend: { color: 'green', label: 'Backend' },
      fullstack: { color: 'purple', label: 'Fullstack' },
      other: { color: 'gray', label: 'Other' }
    };

    const config = jobTypeConfig[jobType];
    return (
      <Badge color={config.color as any}>
        <span className="hidden sm:inline">{config.label}</span>
        <span className="sm:hidden">
          {config.label === 'Frontend' ? 'FE' : 
           config.label === 'Backend' ? 'BE' : 
           config.label === 'Fullstack' ? 'FS' : 'OT'}
        </span>
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const exportToCSV = () => {
    if (filteredRequests.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = ['Name', 'Email', 'Job Type', 'Status', 'Date', 'Description'];
    const csvContent = [
      headers.join(','),
      ...filteredRequests.map(request => [
        `"${request.name.replace(/"/g, '""')}"`,
        `"${request.email}"`,
        `"${request.job_type_display}"`,
        `"${request.status_display}"`,
        `"${new Date(request.created_at).toLocaleDateString()}"`,
        `"${request.job_description.substring(0, 100).replace(/"/g, '""')}..."`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `hire-requests-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('CSV exported successfully');
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  if (loading && requests.length === 0) {
    return (
      <div className="animate-pulse">
        <div className="h-6 md:h-8 w-48 md:w-64 bg-gray-200 rounded mb-6 md:mb-8"></div>
        <div className="h-64 md:h-96 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Hire Requests</h1>
            <p className="text-gray-600 mt-1 md:mt-2 text-sm md:text-base">
              Manage and review job/project proposals
            </p>
          </div>
          <div className="h-10 w-10 md:h-12 md:w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Briefcase className="h-5 w-5 md:h-6 md:w-6 text-gray-600" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
              placeholder="Search requests..."
            />
          </div>

          {/* Actions - Mobile Menu Toggle */}
          <div className="flex items-center space-x-2 md:space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-3 py-2 md:px-4 md:py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Filter className="h-4 w-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">Filters</span>
              <span className="md:hidden">Filter</span>
            </button>
            
            <button
              onClick={fetchRequests}
              className="hidden md:inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-gray-200">
            <div className="space-y-3">
              <button
                onClick={exportToCSV}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </button>
              
              <button
                onClick={fetchRequests}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
            </div>
          </div>
        )}

        {/* Desktop Actions */}
        <div className="hidden md:flex md:items-center md:space-x-3 mt-4">
          <button
            onClick={exportToCSV}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </button>
          
          <button
            onClick={fetchRequests}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as HireRequestStatus)}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md sm:text-sm text-gray-900"
                >
                  <option value="all" className="text-gray-900">All Statuses</option>
                  <option value="new" className="text-gray-900">New</option>
                  <option value="reviewed" className="text-gray-900">Reviewed</option>
                </select>
              </div>

              {/* Job Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Job Type
                </label>
                <select
                  value={jobTypeFilter}
                  onChange={(e) => setJobTypeFilter(e.target.value as JobType)}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md sm:text-sm text-gray-900"
                >
                  <option value="all" className="text-gray-900">All Job Types</option>
                  <option value="frontend" className="text-gray-900">Frontend Development</option>
                  <option value="backend" className="text-gray-900">Backend Development</option>
                  <option value="fullstack" className="text-gray-900">Fullstack Development</option>
                  <option value="other" className="text-gray-900">Other</option>
                </select>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Sort By
                </label>
                <select
                  value={`${sortConfig.field}-${sortConfig.order}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('-');
                    setSortConfig({ field: field as SortField, order: order as SortOrder });
                  }}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md sm:text-sm text-gray-900"
                >
                  <option value="created_at-desc" className="text-gray-900">Date (Newest)</option>
                  <option value="created_at-asc" className="text-gray-900">Date (Oldest)</option>
                  <option value="name-asc" className="text-gray-900">Name (A-Z)</option>
                  <option value="name-desc" className="text-gray-900">Name (Z-A)</option>
                </select>
              </div>
            </div>

            {/* Clear Filters */}
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setJobTypeFilter('all');
                  setSearchTerm('');
                  setSortConfig({ field: 'created_at', order: 'desc' });
                }}
                className="text-sm text-gray-900 hover:text-black"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Requests Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {filteredRequests.length === 0 ? (
          <div className="text-center py-8 md:py-12">
            <Briefcase className="h-10 w-10 md:h-12 md:w-12 text-gray-400 mx-auto mb-3 md:mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hire requests found</h3>
            <p className="text-gray-600 mb-4 text-sm md:text-base">
              {searchTerm || statusFilter !== 'all' || jobTypeFilter !== 'all'
                ? 'Try adjusting your filters or search term'
                : 'No hire requests have been submitted yet.'}
            </p>
            {(searchTerm || statusFilter !== 'all' || jobTypeFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setJobTypeFilter('all');
                }}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    scope="col" 
                    className="pl-3 pr-2 md:px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center">
                      <span className="hidden sm:inline">Client</span>
                      <span className="sm:hidden">Client</span>
                      {sortConfig.field === 'name' && (
                        <span className="ml-1">
                          {sortConfig.order === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th scope="col" className="px-2 md:px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    <span className="hidden sm:inline">Job Type</span>
                    <span className="sm:hidden">Type</span>
                  </th>
                  <th scope="col" className="px-2 md:px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider hidden md:table-cell">
                    Description
                  </th>
                  <th 
                    scope="col" 
                    className="px-2 md:px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center">
                      <span className="hidden sm:inline">Status</span>
                      <span className="sm:hidden">Stat</span>
                      {sortConfig.field === 'status' && (
                        <span className="ml-1">
                          {sortConfig.order === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    scope="col" 
                    className="px-2 md:px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('created_at')}
                  >
                    <div className="flex items-center">
                      Date
                      {sortConfig.field === 'created_at' && (
                        <span className="ml-1">
                          {sortConfig.order === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th scope="col" className="pl-2 pr-3 md:px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRequests.map((request) => (
                  <tr 
                    key={request.id} 
                    className={`hover:bg-gray-50 ${request.status === 'new' ? 'bg-blue-50' : ''}`}
                  >
                    <td className="pl-3 pr-2 md:px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-8 w-8 md:h-10 md:w-10 flex-shrink-0 bg-gray-100 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
                        </div>
                        <div className="ml-2 md:ml-4">
                          <div className="text-sm font-medium text-gray-900 truncate max-w-[120px] md:max-w-none">
                            {request.name}
                            {request.status === 'new' && (
                              <span className="ml-1 md:ml-2 inline-flex items-center px-1.5 md:px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                New
                              </span>
                            )}
                          </div>
                          <div className="text-xs md:text-sm text-gray-900 truncate max-w-[120px] md:max-w-none">{request.email}</div>
                          <div className="md:hidden text-xs text-gray-600 truncate max-w-[150px] mt-1">
                            {request.job_description.substring(0, 40)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 md:px-6 py-4">
                      {getJobTypeBadge(request.job_type)}
                    </td>
                    <td className="px-2 md:px-6 py-4 hidden md:table-cell">
                      <div className="max-w-xs">
                        <p className="text-sm text-gray-900 line-clamp-2">
                          {request.job_description}
                        </p>
                        {request.reference_links_list && request.reference_links_list.length > 0 && (
                          <p className="text-xs text-gray-900 mt-1">
                            {request.reference_links_list.length} reference link(s)
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-2 md:px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(request.status)}
                    </td>
                    <td className="px-2 md:px-6 py-4 whitespace-nowrap text-xs md:text-sm text-gray-900">
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2 text-gray-400" />
                        {formatDate(request.created_at)}
                      </div>
                    </td>
                    <td className="pl-2 pr-3 md:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-1 md:space-x-2">
                        <Link
                          href={`/admin/hire/${request.id}`}
                          className="text-gray-700 hover:text-black"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {request.status === 'new' && (
                          <button
                            onClick={() => handleMarkAsReviewed(request.id)}
                            className="text-green-600 hover:text-green-900"
                            title="Mark as Reviewed"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        <a
                          href={`mailto:${request.email}?subject=Regarding your hire request`}
                          className="text-gray-600 hover:text-gray-900"
                          title="Email Client"
                        >
                          <Mail className="h-4 w-4" />
                        </a>
                        <button
                          onClick={() => handleDelete(request.id, request.name)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      {filteredRequests.length > 0 && (
        <div className="mt-4 md:mt-6 flex flex-col md:flex-row md:items-center justify-between text-sm text-gray-900">
          <div className="mb-2 md:mb-0">
            Showing {filteredRequests.length} of {requests.length} requests
            {searchTerm && ` matching "${searchTerm}"`}
            {statusFilter !== 'all' && ` with status "${statusFilter}"`}
            {jobTypeFilter !== 'all' && ` for job type "${jobTypeFilter}"`}
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="flex items-center text-xs">
                <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-blue-500 mr-1"></div>
                New: {requests.filter(r => r.status === 'new').length}
              </span>
              <span className="flex items-center text-xs">
                <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-green-500 mr-1"></div>
                Reviewed: {requests.filter(r => r.status === 'reviewed').length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards - Moved to bottom */}
      <div className="mt-6 md:mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Total Requests</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900 mt-1 md:mt-2">{requests.length}</p>
            </div>
            <Briefcase className="h-5 w-5 md:h-8 md:w-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">New Requests</p>
              <p className="text-xl md:text-2xl font-bold text-blue-600 mt-1 md:mt-2">
                {requests.filter(r => r.status === 'new').length}
              </p>
            </div>
            <Clock className="h-5 w-5 md:h-8 md:w-8 text-blue-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Reviewed</p>
              <p className="text-xl md:text-2xl font-bold text-green-600 mt-1 md:mt-2">
                {requests.filter(r => r.status === 'reviewed').length}
              </p>
            </div>
            <CheckCircle className="h-5 w-5 md:h-8 md:w-8 text-green-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Frontend Projects</p>
              <p className="text-xl md:text-2xl font-bold text-purple-600 mt-1 md:mt-2">
                {requests.filter(r => r.job_type === 'frontend').length}
              </p>
            </div>
            <Briefcase className="h-5 w-5 md:h-8 md:w-8 text-purple-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

