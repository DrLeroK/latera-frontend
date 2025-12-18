'use client';

import React from 'react';
import { Search, Filter, Calendar, User, X, RefreshCw } from 'lucide-react';

interface ActivityLogsFiltersProps {
  filters: {
    model: string;
    action: string;
    startDate: string;
    endDate: string;
    user_email: string;
  };
  searchTerm: string;
  onFilterChange: (filters: Partial<ActivityLogsFiltersProps['filters']>) => void;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  onClear: () => void;
  loading: boolean;
  isMobile?: boolean;
}

const MODEL_OPTIONS = [
  { value: '', label: 'All Models' },
  { value: 'User', label: 'User' },
  { value: 'Category', label: 'Category' },
  { value: 'PortfolioProject', label: 'Portfolio Project' },
  { value: 'Contact', label: 'Contact' },
  { value: 'BlogPost', label: 'Blog Post' },
  { value: 'Testimonial', label: 'Testimonial' },
  { value: 'HireRequest', label: 'Hire Request' },
  { value: 'ActivityLog', label: 'Activity Log' },
];

const ACTION_OPTIONS = [
  { value: '', label: 'All Actions' },
  { value: 'create', label: 'Create' },
  { value: 'update', label: 'Update' },
  { value: 'delete', label: 'Delete' },
  { value: 'user_login', label: 'User Login' },
  { value: 'user_logout', label: 'User Logout' },
];

export default function ActivityLogsFilters({
  filters,
  searchTerm,
  onFilterChange,
  onSearchChange,
  onSearch,
  onClear,
  loading,
  isMobile = false,
}: ActivityLogsFiltersProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '') || searchTerm !== '';

  return (
    <form onSubmit={handleSubmit} className={isMobile ? 'space-y-4' : 'space-y-4'}>
      {/* Search Bar - Only in mobile mode if isMobile is true */}
      {isMobile && (
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search activity logs..."
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm text-gray-900"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
      )}

      {/* Filters Grid */}
      <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
        {/* Model Filter */}
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
            Model
          </label>
          <select
            value={filters.model}
            onChange={(e) => onFilterChange({ model: e.target.value })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg sm:rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm text-gray-900"
          >
            {MODEL_OPTIONS.map(option => (
              <option key={option.value} value={option.value} className="text-gray-900">
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Action Filter */}
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
            Action
          </label>
          <select
            value={filters.action}
            onChange={(e) => onFilterChange({ action: e.target.value })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg sm:rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm text-gray-900"
          >
            {ACTION_OPTIONS.map(option => (
              <option key={option.value} value={option.value} className="text-gray-900">
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className={isMobile ? 'space-y-3' : 'sm:col-span-2 lg:col-span-1'}>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
            Date Range
          </label>
          <div className={`${isMobile ? 'space-y-3' : 'grid grid-cols-2 gap-2'}`}>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                <Calendar className="h-3.5 w-3.5 text-gray-400" />
              </div>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => onFilterChange({ startDate: e.target.value })}
                className="block w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg sm:rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm text-gray-900"
                placeholder="Start"
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                <Calendar className="h-3.5 w-3.5 text-gray-400" />
              </div>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => onFilterChange({ endDate: e.target.value })}
                className="block w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg sm:rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm text-gray-900"
                placeholder="End"
              />
            </div>
          </div>
        </div>

        {/* User Email Filter */}
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
            User Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="email"
              value={filters.user_email}
              onChange={(e) => onFilterChange({ user_email: e.target.value })}
              placeholder="Filter by user email..."
              className="block w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg sm:rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm text-gray-900"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className={`flex flex-wrap items-center justify-between gap-3 pt-3 ${!isMobile && 'border-t border-gray-200'}`}>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg sm:rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Filter className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Apply Filters
          </button>
          
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClear}
              disabled={loading}
              className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 rounded-lg sm:rounded-md shadow-sm text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
            >
              <X className="h-4 w-4 mr-1.5" />
              Clear All
            </button>
          )}
        </div>

        {hasActiveFilters && !isMobile && (
          <div className="text-xs sm:text-sm text-gray-600">
            <span className="font-medium">Active filters:</span>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {filters.model && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Model: {filters.model}
                </span>
              )}
              {filters.action && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Action: {filters.action}
                </span>
              )}
              {filters.startDate && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  From: {filters.startDate}
                </span>
              )}
              {filters.endDate && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  To: {filters.endDate}
                </span>
              )}
              {filters.user_email && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  User: {filters.user_email}
                </span>
              )}
              {searchTerm && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  Search: {searchTerm.length > 10 ? `${searchTerm.substring(0, 10)}...` : searchTerm}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

