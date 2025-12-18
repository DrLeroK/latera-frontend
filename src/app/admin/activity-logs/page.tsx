'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { portfolioApi } from '@/lib/api';
import type { ActivityLog, PaginatedResponse } from '@/lib/types';
import { 
  Activity, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Filter, 
  RefreshCw, 
  Search, 
  User, 
  Clock,
  Eye,
  EyeOff,
  DownloadCloud,
  FileText,
  AlertCircle,
  CheckCircle,
  XCircle,
  Trash2,
  Edit,
  Save,
  ExternalLink,
  MoreVertical,
  Menu,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import ActivityLogsTable from '@/components/admin/ActivityLogsTable';
import ActivityLogsFilters from '@/components/admin/ActivityLogsFilters';
import ActivityLogsStats from '@/components/admin/ActivityLogsStats';

interface ActivityLogsFiltersType {
  model: string;
  action: string;
  startDate: string;
  endDate: string;
  user_email: string;
}

interface ActivityLogsStatsType {
  total: number;
  today: number;
  users: number;
  models: Record<string, number>;
  actions: Record<string, number>;
}

export default function ActivityLogsPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null as string | null,
    previous: null as string | null,
    page: 1,
    page_size: 20,
  });
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<ActivityLogsFiltersType>({
    model: '',
    action: '',
    startDate: '',
    endDate: '',
    user_email: '',
  });
  
  const [exportLoading, setExportLoading] = useState(false);
  const [stats, setStats] = useState<ActivityLogsStatsType>({
    total: 0,
    today: 0,
    users: 0,
    models: {},
    actions: {},
  });

  // Mobile states
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Check admin access
  useEffect(() => {
    if (user && (!user.is_superuser && !user.is_owner)) {
      router.push('/unauthorized');
    }
  }, [user, router]);

  useEffect(() => {
    if (user && (user.is_superuser || user.is_owner)) {
      fetchActivityLogs();
      fetchStats();
    }
  }, [pagination.page, filters, user]);

  const fetchActivityLogs = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        page_size: pagination.page_size,
        ...filters,
      };

      if (searchTerm) {
        params.search = searchTerm;
      }

      // Remove empty filter values
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const response = await portfolioApi.getActivityLogs(params);
      
      if (response.data) {
        // Handle both array and paginated response formats
        let data: ActivityLog[] = [];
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
        
        setLogs(data);
        setPagination(prev => ({
          ...prev,
          count,
          next: (response.data as any)?.next || null,
          previous: (response.data as any)?.previous || null,
        }));
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      // console.error('Error fetching activity logs:', error);
      toast.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const params = {
        page_size: 100,
        ...filters,
      };

      const response = await portfolioApi.getActivityLogs(params);
      
      if (response.data) {
        let data: ActivityLog[] = [];
        
        if (Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data.results && Array.isArray(response.data.results)) {
          data = response.data.results;
        } else {
          data = [];
        }
        
        const today = new Date().toISOString().split('T')[0];
        const todayLogs = data.filter(log => 
          log && log.timestamp && log.timestamp.startsWith(today)
        );
        
        // Count unique users
        const userEmails = new Set(
          data
            .map(log => log?.user_email)
            .filter(Boolean)
        );
        
        // Count by model
        const models = data.reduce((acc, log) => {
          if (log && log.model_name) {
            acc[log.model_name] = (acc[log.model_name] || 0) + 1;
          }
          return acc;
        }, {} as Record<string, number>);
        
        // Count by action
        const actions = data.reduce((acc, log) => {
          if (log && log.action) {
            acc[log.action] = (acc[log.action] || 0) + 1;
          }
          return acc;
        }, {} as Record<string, number>);
        
        setStats({
          total: data.length,
          today: todayLogs.length,
          users: userEmails.size,
          models,
          actions,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleFilterChange = (newFilters: Partial<ActivityLogsFiltersType>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchActivityLogs();
  };

  const handleClearFilters = () => {
    setFilters({
      model: '',
      action: '',
      startDate: '',
      endDate: '',
      user_email: '',
    });
    setSearchTerm('');
    setPagination(prev => ({ ...prev, page: 1 }));
    setMobileFiltersOpen(false);
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      setExportLoading(true);
      setShowExportMenu(false);
      
      const params = {
        page_size: 1000,
        ...filters,
        format,
      };

      if (searchTerm) {
        params.search = searchTerm;
      }

      const response = await portfolioApi.getActivityLogs(params);
      
      if (response.data) {
        let data: ActivityLog[] = [];
        
        if (Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data.results && Array.isArray(response.data.results)) {
          data = response.data.results;
        } else {
          data = [];
        }
        
        let content: string;
        let filename: string;
        let mimeType: string;

        const dateStr = new Date().toISOString().split('T')[0];
        
        if (format === 'csv') {
          const headers = ['Timestamp', 'User', 'Email', 'Action', 'Model', 'Object ID', 'Description', 'IP Address'];
          const rows = data.map(log => [
            new Date(log.timestamp).toLocaleString(),
            log.user_name || 'System',
            log.user_email || 'N/A',
            log.action_display,
            log.model_name,
            log.object_id || 'N/A',
            `"${log.description.replace(/"/g, '""')}"`,
            log.ip_address || 'N/A',
          ]);
          
          content = [headers, ...rows].map(row => row.join(',')).join('\n');
          filename = `activity_logs_${dateStr}.csv`;
          mimeType = 'text/csv';
        } else {
          content = JSON.stringify(data, null, 2);
          filename = `activity_logs_${dateStr}.json`;
          mimeType = 'application/json';
        }

        const blob = new Blob([content], { type: mimeType });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        toast.success(`Exported ${data.length} logs successfully`);
      }
    } catch (error) {
      // console.error('Export error:', error);
      toast.error('Failed to export logs');
    } finally {
      setExportLoading(false);
    }
  };

  const handleDeleteLog = async (id: number) => {
    if (!confirm('Are you sure you want to delete this log? This action cannot be undone.')) {
      return;
    }

    try {
      toast.success('Log deletion feature coming soon');
      fetchActivityLogs();
    } catch (error) {
      // console.error('Error deleting log:', error);
      toast.error('Failed to delete log');
    }
  };

  const handleClearOldLogs = async (days: number) => {
    const confirmMessage = `Are you sure you want to delete logs older than ${days} days? This action cannot be undone.`;
    
    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      toast.success(`Cleared logs older than ${days} days (feature coming soon)`);
      fetchActivityLogs();
      fetchStats();
    } catch (error) {
      console.error('Error clearing old logs:', error);
      toast.error('Failed to clear old logs');
    }
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  return (
    <div className="px-4 sm:px-6">
      {/* Mobile Filters Overlay */}
      {mobileFiltersOpen && (
        <div className="lg:hidden fixed inset-0 bg-gray-500 bg-opacity-75 z-50">
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-xl p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-gray-900">Filter Activity Logs</h3>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ActivityLogsFilters
              filters={filters}
              searchTerm={searchTerm}
              onFilterChange={handleFilterChange}
              onSearchChange={setSearchTerm}
              onSearch={() => {
                handleSearch();
                setMobileFiltersOpen(false);
              }}
              onClear={() => {
                handleClearFilters();
                setMobileFiltersOpen(false);
              }}
              loading={loading}
              isMobile={true}
            />
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm border border-gray-200 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="h-6 w-6 text-gray-700 sm:hidden" />
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 truncate">Activity Logs</h1>
            </div>
            <p className="text-sm sm:text-base text-gray-600">Monitor all system activities and user actions</p>
          </div>
          
          <div className="flex items-center justify-between sm:justify-end gap-3">
            {/* Mobile Filter Button */}
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="sm:hidden inline-flex items-center justify-center p-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              title="Filters"
            >
              <Filter className="h-5 w-5" />
            </button>
            
            <div className="flex items-center gap-2">
              <button
                onClick={fetchActivityLogs}
                disabled={loading}
                className="inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 border border-gray-300 rounded-lg sm:rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 min-w-[40px] sm:min-w-0"
                title="Refresh"
              >
                <RefreshCw className={`h-4 w-4 sm:mr-2 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 border border-transparent rounded-lg sm:rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black min-w-[40px] sm:min-w-0"
                  title="Export"
                >
                  <DownloadCloud className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Export</span>
                </button>
                
                {showExportMenu && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowExportMenu(false)}
                    />
                    <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                      <div className="py-1">
                        <button
                          onClick={() => handleExport('csv')}
                          disabled={exportLoading}
                          className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                          <FileText className="h-4 w-4 mr-3" />
                          CSV Format
                        </button>
                        <button
                          onClick={() => handleExport('json')}
                          disabled={exportLoading}
                          className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                          <FileText className="h-4 w-4 mr-3" />
                          JSON Format
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats - Responsive Grid */}
      <ActivityLogsStats stats={stats} />

      {/* Desktop Filters */}
      <div className="hidden sm:block bg-white border border-gray-200 rounded-lg p-4 mb-4 sm:mb-6">
        <ActivityLogsFilters
          filters={filters}
          searchTerm={searchTerm}
          onFilterChange={handleFilterChange}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          onClear={handleClearFilters}
          loading={loading}
          isMobile={false}
        />
      </div>

      {/* Mobile Search Bar */}
      <div className="sm:hidden bg-white border border-gray-200 rounded-lg p-4 mb-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search activity logs..."
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center text-sm text-gray-700 hover:text-gray-900"
          >
            <Filter className="h-4 w-4 mr-2" />
            Advanced Filters
          </button>
          {(searchTerm || Object.values(filters).some(v => v !== '')) && (
            <button
              onClick={handleClearFilters}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-4 sm:mb-6">
        <ActivityLogsTable
          logs={logs}
          loading={loading}
          pagination={pagination}
          onPageChange={handlePageChange}
          onDelete={handleDeleteLog}
          onClearOldLogs={handleClearOldLogs}
        />
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 sm:p-6">
        <div className="flex items-start">
          <Activity className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
          <div className="min-w-0">
            <h3 className="font-medium text-gray-900 mb-2">About Activity Logs</h3>
            <ul className="text-sm text-gray-600 space-y-1.5">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Logs track all CRUD operations, user logins/logouts, and system events</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Use filters to find specific actions or users</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Export logs for auditing or backup purposes</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Regular cleanup of old logs is recommended for performance</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Only administrators can view and manage these logs</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
