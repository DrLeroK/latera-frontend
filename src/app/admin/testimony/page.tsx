'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { Testimonial } from '@/lib/types';
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Star,
  User,
  Briefcase,
  Calendar,
  Eye,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  Menu,
  X,
  ChevronUp,
  ChevronDown,
  MoreVertical,
  CheckCircle,
  XCircle,
  Grid3x3,
  List
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function TestimonyPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [filteredTestimonials, setFilteredTestimonials] = useState<Testimonial[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [featuredFilter, setFeaturedFilter] = useState<'all' | 'featured' | 'not-featured'>('all');
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'client_name' | 'rating' | 'created_at'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedTestimonials, setSelectedTestimonials] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const itemsPerPage = 10;

  useEffect(() => {
    if (user && (user.is_superuser || user.is_owner)) {
      fetchTestimonials();
    }
  }, [user]);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const response = await contactApi.getTestimonials();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        setTestimonials(data);
        setFilteredTestimonials(data);
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error fetching testimonials:', error);
      toast.error('Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = testimonials;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(t =>
        t.client_name.toLowerCase().includes(term) ||
        t.client_position?.toLowerCase().includes(term) ||
        t.content.toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(t =>
        statusFilter === 'active' ? t.is_active : !t.is_active
      );
    }

    if (featuredFilter !== 'all') {
      filtered = filtered.filter(t =>
        featuredFilter === 'featured' ? t.is_featured : !t.is_featured
      );
    }

    if (ratingFilter !== null) {
      filtered = filtered.filter(t => t.rating === ratingFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'client_name':
          comparison = a.client_name.localeCompare(b.client_name);
          break;
        case 'rating':
          comparison = a.rating - b.rating;
          break;
        case 'created_at':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredTestimonials(filtered);
    setCurrentPage(1);
  }, [searchTerm, statusFilter, featuredFilter, ratingFilter, testimonials, sortBy, sortOrder]);

  const handleDelete = async (id: number, clientName: string) => {
    if (!confirm(`Are you sure you want to delete testimonial from ${clientName}?`)) return;

    try {
      const response = await contactApi.deleteTestimonial(id);
      
      if (response.status === 200) {
        toast.success('Testimonial deleted successfully');
        fetchTestimonials();
      } else {
        toast.error(response.error || 'Failed to delete testimonial');
      }
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      toast.error('Failed to delete testimonial');
    }
  };

  const handleToggleStatus = async (testimonial: Testimonial) => {
    try {
      const formData = new FormData();
      formData.append('is_active', (!testimonial.is_active).toString());
      
      const response = await contactApi.updateTestimonial(testimonial.id, formData);
      
      if (response.data) {
        setTestimonials(prev =>
          prev.map(t =>
            t.id === testimonial.id ? { ...t, is_active: !t.is_active } : t
          )
        );
        toast.success(`Testimonial ${testimonial.is_active ? 'deactivated' : 'activated'}`);
      }
    } catch (error) {
      toast.error('Failed to update testimonial status');
    }
  };

  const handleToggleFeatured = async (testimonial: Testimonial) => {
    try {
      const formData = new FormData();
      formData.append('is_featured', (!testimonial.is_featured).toString());
      
      const response = await contactApi.updateTestimonial(testimonial.id, formData);
      
      if (response.data) {
        setTestimonials(prev =>
          prev.map(t =>
            t.id === testimonial.id ? { ...t, is_featured: !t.is_featured } : t
          )
        );
        toast.success(`Testimonial ${testimonial.is_featured ? 'removed from' : 'added to'} featured`);
      }
    } catch (error) {
      toast.error('Failed to update testimonial');
    }
  };

  const handleBulkAction = async (action: 'activate' | 'deactivate' | 'feature' | 'unfeature' | 'delete') => {
    if (selectedTestimonials.length === 0) {
      toast.error('No testimonials selected');
      return;
    }

    if (action === 'delete' && !confirm(`Are you sure you want to delete ${selectedTestimonials.length} testimonial(s)?`)) {
      return;
    }

    try {
      for (const id of selectedTestimonials) {
        const testimonial = testimonials.find(t => t.id === id);
        if (!testimonial) continue;

        const formData = new FormData();
        
        switch (action) {
          case 'activate':
          case 'deactivate':
            formData.append('is_active', (action === 'activate').toString());
            break;
          case 'feature':
          case 'unfeature':
            formData.append('is_featured', (action === 'feature').toString());
            break;
          case 'delete':
            await contactApi.deleteTestimonial(id);
            continue;
        }
        
        await contactApi.updateTestimonial(id, formData);
      }

      toast.success(`Bulk ${action} completed successfully`);
      setSelectedTestimonials([]);
      fetchTestimonials();
    } catch (error) {
      console.error(`Error in bulk ${action}:`, error);
      toast.error(`Failed to ${action} testimonials`);
    }
  };

  const toggleSelectAll = () => {
    if (selectedTestimonials.length === currentItems.length) {
      setSelectedTestimonials([]);
    } else {
      setSelectedTestimonials(currentItems.map(t => t.id));
    }
  };

  const toggleSelectTestimonial = (id: number) => {
    setSelectedTestimonials(prev =>
      prev.includes(id)
        ? prev.filter(testimonialId => testimonialId !== id)
        : [...prev, id]
    );
  };

  const handleSort = (field: 'client_name' | 'rating' | 'created_at') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredTestimonials.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredTestimonials.slice(startIndex, endIndex);

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <AlertCircle className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mb-4" />
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 text-center">Access Denied</h3>
        <p className="text-gray-600 text-center max-w-md">You don't have permission to view this page.</p>
      </div>
    );
  }

  const getImageUrl = (imagePath: string | null) => {
    if (!imagePath) return null;
    
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    return `${baseUrl}/${cleanPath}`;
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-3 w-3 sm:h-4 ${i < rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  if (loading && testimonials.length === 0) {
    return (
      <div className="p-4 sm:p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 sm:h-10 w-48 sm:w-64 bg-gray-200 rounded"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 sm:h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="h-64 sm:h-80 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 sm:px-4 md:px-6">
      {/* Header */}
      <div className="mb-4 sm:mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">Testimonials</h1>
            <p className="text-gray-600 mt-1 sm:mt-2 text-xs sm:text-sm md:text-base">Manage client testimonials and reviews</p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-3 mt-2 sm:mt-0">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg"
              title={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
            >
              {viewMode === 'grid' ? (
                <List className="h-4 w-4 sm:h-5 sm:w-5" />
              ) : (
                <Grid3x3 className="h-4 w-4 sm:h-5 sm:w-5" />
              )}
            </button>
            <Link
              href="/admin/testimony/new"
              className="inline-flex items-center px-3 py-2 sm:px-4 sm:py-2 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden xs:inline">New Testimonial</span>
              <span className="xs:hidden">New</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bulk Actions - Mobile Optimized */}
      {selectedTestimonials.length > 0 && (
        <div className="mb-3 sm:mb-4 md:mb-6 bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <span className="text-xs sm:text-sm font-medium text-gray-900">
                {selectedTestimonials.length} selected
              </span>
              <div className="flex flex-wrap gap-1 sm:gap-2">
                <button
                  onClick={() => handleBulkAction('activate')}
                  className="text-xs sm:text-sm text-green-600 hover:text-green-800 px-2 py-1"
                >
                  Activate
                </button>
                <button
                  onClick={() => handleBulkAction('deactivate')}
                  className="text-xs sm:text-sm text-yellow-600 hover:text-yellow-800 px-2 py-1"
                >
                  Deactivate
                </button>
                <button
                  onClick={() => handleBulkAction('delete')}
                  className="text-xs sm:text-sm text-red-600 hover:text-red-800 px-2 py-1"
                >
                  Delete
                </button>
              </div>
            </div>
            <button
              onClick={() => setSelectedTestimonials([])}
              className="text-xs sm:text-sm text-gray-600 hover:text-gray-800 self-start sm:self-center mt-1 sm:mt-0"
            >
              Clear selection
            </button>
          </div>
        </div>
      )}

      {/* Filters - Mobile Optimized */}
      <div className="mb-4 sm:mb-6 bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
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
          <button
            onClick={fetchTestimonials}
            className="p-1.5 text-gray-600 hover:text-black hover:bg-gray-100 rounded-md"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {/* Search Input - Always Visible */}
        <div className="mb-3 sm:mb-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search testimonials..."
              className="block w-full pl-9 sm:pl-10 pr-3 py-2 sm:py-2.5 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black text-sm sm:text-base text-gray-900"
            />
          </div>
        </div>

        {/* Filters - Collapsible on Mobile */}
        <div className={`${isFiltersOpen ? 'block' : 'hidden'} sm:block`}>
          <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-1 md:grid-cols-3 sm:gap-4">
            {/* Status Filter */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="block w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-md text-sm sm:text-base bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>

            {/* Featured Filter */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">Featured</label>
              <select
                value={featuredFilter}
                onChange={(e) => setFeaturedFilter(e.target.value as any)}
                className="block w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-md text-sm sm:text-base bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
              >
                <option value="all">All</option>
                <option value="featured">Featured Only</option>
                <option value="not-featured">Not Featured</option>
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">Rating</label>
              <div className="flex flex-col sm:flex-row sm:items-end gap-2">
                <div className="flex-1">
                  <select
                    value={ratingFilter || ''}
                    onChange={(e) => setRatingFilter(e.target.value ? parseInt(e.target.value) : null)}
                    className="block w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-md text-sm sm:text-base bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                  >
                    <option value="">All Ratings</option>
                    <option value="5">★★★★★ (5)</option>
                    <option value="4">★★★★☆ (4)</option>
                    <option value="3">★★★☆☆ (3)</option>
                    <option value="2">★★☆☆☆ (2)</option>
                    <option value="1">★☆☆☆☆ (1)</option>
                  </select>
                </div>
                {/* Sort Button - Mobile Only */}
                <div className="sm:hidden">
                  <label className="block text-xs font-medium text-gray-900 mb-1">Sort</label>
                  <button
                    onClick={() => handleSort('rating')}
                    className={`w-full px-3 py-2 text-sm rounded-md flex items-center justify-center space-x-1 ${
                      sortBy === 'rating'
                        ? 'bg-black text-white'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    <span>Rating</span>
                    {sortBy === 'rating' && (
                      sortOrder === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Sort Options - Desktop Only */}
            <div className="hidden md:flex md:flex-col md:items-end md:justify-end">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-900">Sort:</span>
                <button
                  onClick={() => handleSort('rating')}
                  className={`px-3 py-1.5 text-sm rounded-md flex items-center space-x-1 ${
                    sortBy === 'rating'
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  <span>Rating</span>
                  {sortBy === 'rating' && (
                    sortOrder === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary - Mobile Optimized */}
        <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs sm:text-sm text-gray-900">
              Showing {currentItems.length} of {filteredTestimonials.length} testimonials
            </div>
            {filteredTestimonials.length === 0 && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setFeaturedFilter('all');
                  setRatingFilter(null);
                }}
                className="text-xs sm:text-sm text-black hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Testimonials Display - Mobile Optimized */}
      {loading ? (
        <div className="text-center py-6 sm:py-8 md:py-12">
          <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 md:h-12 md:w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-gray-600">Loading testimonials...</p>
        </div>
      ) : filteredTestimonials.length === 0 ? (
        <div className="text-center py-6 sm:py-8 md:py-12">
          <MessageSquare className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg md:text-xl font-medium text-gray-900 mb-2">No testimonials found</h3>
          <p className="text-gray-600 mb-4 max-w-md mx-auto text-sm sm:text-base px-4">
            {searchTerm ? 'Try adjusting your search' : 'Get started by creating your first testimonial'}
          </p>
          <Link
            href="/admin/testimony/new"
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors text-sm sm:text-base"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Testimonial
          </Link>
        </div>
      ) : viewMode === 'grid' ? (
        // Grid View - Mobile Optimized
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
          {currentItems.map((testimonial) => {
            const imageUrl = testimonial.client_image ? getImageUrl(testimonial.client_image) : null;
            
            return (
              <div 
                key={testimonial.id} 
                className={`bg-white border rounded-lg overflow-hidden hover:shadow-md sm:hover:shadow-lg transition-shadow ${
                  !testimonial.is_active ? 'border-gray-200 bg-gray-50' : 'border-gray-200'
                }`}
              >
                {/* Testimonial Header */}
                <div className="p-3 sm:p-4 md:p-6">
                  <div className="flex items-start justify-between mb-2 sm:mb-3 md:mb-4">
                    <div className="flex items-start space-x-2 sm:space-x-3">
                      <div className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 flex-shrink-0">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={testimonial.client_name}
                            className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-full object-cover ring-2 ring-gray-100"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = `
                                  <div class="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 bg-gray-100 rounded-full flex items-center justify-center ring-2 ring-gray-100">
                                    <User class="h-3 w-3 sm:h-4 sm:w-4 md:h-6 md:w-6 text-gray-400" />
                                  </div>
                                `;
                              }
                            }}
                          />
                        ) : (
                          <div className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 bg-gray-100 rounded-full flex items-center justify-center ring-2 ring-gray-100">
                            <User className="h-3 w-3 sm:h-4 sm:w-4 md:h-6 md:w-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm sm:text-base md:text-lg text-gray-900 truncate">{testimonial.client_name}</h3>
                        {testimonial.client_position && (
                          <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1 flex items-center truncate">
                            <Briefcase className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1.5 flex-shrink-0" />
                            <span className="truncate">{testimonial.client_position}</span>
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 sm:space-x-2 ml-2">
                      <input
                        type="checkbox"
                        checked={selectedTestimonials.includes(testimonial.id)}
                        onChange={() => toggleSelectTestimonial(testimonial.id)}
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                      <MoreVertical className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center justify-between mb-2 sm:mb-3 md:mb-4">
                    <div className="flex items-center">
                      {renderStars(testimonial.rating)}
                      <span className="ml-2 text-xs sm:text-sm font-medium text-gray-900">{testimonial.rating}/5</span>
                    </div>
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      {testimonial.is_featured && (
                        <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full flex items-center">
                          <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5 sm:mr-1" />
                          <span className="hidden xs:inline">Featured</span>
                        </span>
                      )}
                      <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 text-xs font-medium rounded-full ${
                        testimonial.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {testimonial.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  {/* Testimonial Content */}
                  <p className="text-gray-600 text-xs sm:text-sm md:text-base mb-3 sm:mb-4 md:mb-6 line-clamp-2 sm:line-clamp-3">
                    "{testimonial.content}"
                  </p>

                  {/* Date */}
                  <div className="flex items-center text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4 md:mb-6">
                    <Calendar className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 mr-1.5 sm:mr-2 flex-shrink-0" />
                    {new Date(testimonial.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between border-t border-gray-200 pt-2 sm:pt-3 md:pt-4">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                      <Link
                        href={`/admin/testimony/${testimonial.id}`}
                        className="text-gray-700 hover:text-black flex items-center space-x-1 text-xs sm:text-sm"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <span className="hidden sm:inline">Details</span>
                      </Link>
                      
                      <Link
                        href={`/admin/testimony/${testimonial.id}/edit`}
                        className="text-blue-600 hover:text-blue-900 flex items-center space-x-1 text-xs sm:text-sm"
                        title="Edit"
                      >
                        <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <span className="hidden sm:inline">Edit</span>
                      </Link>
                      
                      <button
                        onClick={() => handleDelete(testimonial.id, testimonial.client_name)}
                        className="text-red-600 hover:text-red-900 flex items-center space-x-1 text-xs sm:text-sm"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                    
                    {/* Toggle Buttons */}
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <button
                        onClick={() => handleToggleFeatured(testimonial)}
                        className={`p-1 rounded ${testimonial.is_featured ? 'text-yellow-600 hover:text-yellow-800' : 'text-gray-400 hover:text-gray-600'}`}
                        title={testimonial.is_featured ? 'Remove from featured' : 'Add to featured'}
                      >
                        <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(testimonial)}
                        className={`p-1 rounded ${testimonial.is_active ? 'text-green-600 hover:text-green-800' : 'text-gray-400 hover:text-gray-600'}`}
                        title={testimonial.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {testimonial.is_active ? (
                          <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // List View - Mobile Optimized
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="pl-3 pr-2 py-2.5 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedTestimonials.length === currentItems.length && currentItems.length > 0}
                      onChange={toggleSelectAll}
                      className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-black focus:ring-black border-gray-300 rounded"
                    />
                  </th>
                  <th 
                    scope="col" 
                    className="px-2 py-2.5 text-left text-xs font-medium text-gray-900 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('client_name')}
                  >
                    <div className="flex items-center">
                      <span className="hidden xs:inline">Client</span>
                      <span className="xs:hidden">Client</span>
                      {sortBy === 'client_name' && (
                        sortOrder === 'asc' ? <ChevronUp className="h-3 w-3 ml-0.5" /> : <ChevronDown className="h-3 w-3 ml-0.5" />
                      )}
                    </div>
                  </th>
                  <th scope="col" className="px-2 py-2.5 text-left text-xs font-medium text-gray-900 uppercase tracking-wider hidden sm:table-cell">
                    Testimonial
                  </th>
                  <th 
                    scope="col" 
                    className="px-2 py-2.5 text-left text-xs font-medium text-gray-900 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('rating')}
                  >
                    <div className="flex items-center">
                      <span className="hidden sm:inline">Rating</span>
                      <Star className="h-3 w-3 sm:hidden" />
                      {sortBy === 'rating' && (
                        sortOrder === 'asc' ? <ChevronUp className="h-3 w-3 ml-0.5 hidden sm:block" /> : <ChevronDown className="h-3 w-3 ml-0.5 hidden sm:block" />
                      )}
                    </div>
                  </th>
                  <th scope="col" className="px-2 py-2.5 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-2 py-2.5 text-left text-xs font-medium text-gray-900 uppercase tracking-wider hidden lg:table-cell">
                    Date
                  </th>
                  <th scope="col" className="px-2 py-2.5 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentItems.map((testimonial) => {
                  const imageUrl = testimonial.client_image ? getImageUrl(testimonial.client_image) : null;
                  
                  return (
                    <tr key={testimonial.id} className={`hover:bg-gray-50 ${!testimonial.is_active ? 'bg-gray-50' : ''}`}>
                      <td className="pl-3 pr-2 py-3 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedTestimonials.includes(testimonial.id)}
                          onChange={() => toggleSelectTestimonial(testimonial.id)}
                          className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-black focus:ring-black border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex items-center">
                          <div className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 flex-shrink-0">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={testimonial.client_name}
                                className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 rounded-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const parent = target.parentElement;
                                  if (parent) {
                                    parent.innerHTML = `
                                      <div class="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 bg-gray-100 rounded-full flex items-center justify-center">
                                        <User class="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-gray-400" />
                                      </div>
                                    `;
                                  }
                                }}
                              />
                            ) : (
                              <div className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 bg-gray-100 rounded-full flex items-center justify-center">
                                <User className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="ml-2 sm:ml-3 min-w-0">
                            <div className="text-xs sm:text-sm font-medium text-gray-900 truncate max-w-[80px] xs:max-w-[120px] sm:max-w-none">
                              {testimonial.client_name}
                              {testimonial.is_featured && (
                                <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 md:h-4 md:w-4 text-yellow-500 ml-1 sm:ml-2 inline" />
                              )}
                            </div>
                            {testimonial.client_position && (
                              <div className="text-xs text-gray-500 truncate max-w-[80px] xs:max-w-[120px] sm:max-w-[150px] md:max-w-xs flex items-center">
                                <Briefcase className="h-2.5 w-2.5 mr-1 flex-shrink-0 hidden sm:block" />
                                <span className="truncate">{testimonial.client_position}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-3 hidden sm:table-cell">
                        <div className="text-xs sm:text-sm text-gray-900 line-clamp-2 max-w-[150px] md:max-w-xs">
                          "{testimonial.content}"
                        </div>
                      </td>
                      <td className="px-2 py-3 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          <div className="flex items-center">
                            {renderStars(testimonial.rating)}
                            <span className="ml-1 sm:ml-2 text-xs sm:text-sm font-medium text-gray-900">{testimonial.rating}/5</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-3 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 text-xs font-medium rounded-full ${
                            testimonial.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {testimonial.is_active ? 'Active' : 'Inactive'}
                          </span>
                          {testimonial.is_featured && (
                            <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full hidden xs:inline-block">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 py-3 whitespace-nowrap text-xs sm:text-sm text-gray-500 hidden lg:table-cell">
                        <div className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1.5 text-gray-400 hidden md:block" />
                          {new Date(testimonial.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </td>
                      <td className="px-2 py-3 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-1 sm:space-x-2">
                          <Link
                            href={`/admin/testimony/${testimonial.id}`}
                            className="text-gray-700 hover:text-black"
                            title="View Details"
                          >
                            <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </Link>
                          
                          <Link
                            href={`/admin/testimony/${testimonial.id}/edit`}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </Link>
                          
                          <button
                            onClick={() => handleDelete(testimonial.id, testimonial.client_name)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination - Mobile Optimized */}
      {totalPages > 1 && (
        <div className="mt-4 sm:mt-6">
          <div className="flex items-center justify-between border-t border-gray-200 bg-white px-2 sm:px-4 py-3 rounded-lg">
            <div className="flex flex-1 justify-between sm:justify-end items-center">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-2.5 sm:px-3 py-1.5 sm:py-2 border border-gray-300 text-xs sm:text-sm font-medium rounded-md text-gray-900 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <div className="hidden sm:flex items-center mx-3 sm:mx-4">
                <span className="text-xs sm:text-sm text-gray-900">
                  Page <span className="font-medium">{currentPage}</span> of{' '}
                  <span className="font-medium">{totalPages}</span>
                </span>
              </div>
              <div className="sm:hidden text-xs text-gray-900 mx-2">
                {currentPage}/{totalPages}
              </div>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="relative ml-1 sm:ml-3 inline-flex items-center px-2.5 sm:px-3 py-1.5 sm:py-2 border border-gray-300 text-xs sm:text-sm font-medium rounded-md text-gray-900 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats - Mobile Optimized */}
      <div className="mt-4 sm:mt-6 md:mt-8 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Total</p>
              <p className="text-lg sm:text-xl md:text-3xl font-bold mt-1 sm:mt-2 text-gray-900">{testimonials.length}</p>
            </div>
            <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5 md:h-8 md:w-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Active</p>
              <p className="text-lg sm:text-xl md:text-3xl font-bold mt-1 sm:mt-2 text-gray-900">
                {testimonials.filter(t => t.is_active).length}
              </p>
            </div>
            <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 md:h-8 md:w-8 text-green-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Featured</p>
              <p className="text-lg sm:text-xl md:text-3xl font-bold mt-1 sm:mt-2 text-gray-900">
                {testimonials.filter(t => t.is_featured).length}
              </p>
            </div>
            <Star className="h-4 w-4 sm:h-5 sm:w-5 md:h-8 md:w-8 text-yellow-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Avg. Rating</p>
              <p className="text-lg sm:text-xl md:text-3xl font-bold mt-1 sm:mt-2 text-gray-900">
                {testimonials.length > 0
                  ? (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1)
                  : '0.0'}
              </p>
            </div>
            <Star className="h-4 w-4 sm:h-5 sm:w-5 md:h-8 md:w-8 text-yellow-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

