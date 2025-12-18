'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { BlogPost } from '@/lib/types';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Eye, 
  EyeOff, 
  Trash2,
  Calendar,
  Clock,
  Star,
  BookOpen,
  ChevronRight,
  AlertCircle,
  MoreVertical,
  RefreshCw,
  FileText,
  BarChart3,
  Menu,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

type PostStatus = 'draft' | 'published' | 'all';
type SortField = 'published_date' | 'created_at' | 'title';
type SortOrder = 'asc' | 'desc';

export default function BlogListPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<PostStatus>('all');
  const [featuredFilter, setFeaturedFilter] = useState<string>('all');
  const [sortConfig, setSortConfig] = useState<{ field: SortField; order: SortOrder }>({
    field: 'published_date',
    order: 'desc'
  });
  const [selectedPosts, setSelectedPosts] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {};
      
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      if (featuredFilter !== 'all') {
        params.featured = featuredFilter === 'featured';
      }
      
      // Add ordering
      params.ordering = sortConfig.order === 'desc' ? `-${sortConfig.field}` : sortConfig.field;
      
      const response = await contactApi.getBlogPosts(params);
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        setPosts(data);
        setFilteredPosts(data);
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error fetching blog posts:', error);
      toast.error('Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, featuredFilter, sortConfig]);

  useEffect(() => {
    if (user && (user.is_superuser || user.is_owner)) {
      fetchPosts();
    }
  }, [user, fetchPosts]);

  // Apply search filter
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredPosts(posts);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = posts.filter(post =>
      post.title.toLowerCase().includes(term) ||
      post.excerpt?.toLowerCase().includes(term) ||
      post.content.toLowerCase().includes(term) ||
      post.meta_keywords?.toLowerCase().includes(term)
    );
    
    setFilteredPosts(filtered);
  }, [searchTerm, posts]);

  const handleSort = (field: SortField) => {
    setSortConfig(prev => ({
      field,
      order: prev.field === field && prev.order === 'desc' ? 'asc' : 'desc'
    }));
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const post = posts.find(p => p.id === id);
      if (!post) return;

      await contactApi.deleteBlogPost(post.slug);
      toast.success('Blog post deleted');
      fetchPosts();
    } catch (error) {
      toast.error('Failed to delete blog post');
    }
  };

  const handleToggleFeatured = async (post: BlogPost) => {
    try {
      const formData = new FormData();
      formData.append('is_featured', (!post.is_featured).toString());
      
      const response = await contactApi.updateBlogPost(post.slug, formData);
      
      if (response.data) {
        toast.success(`Post ${post.is_featured ? 'removed from' : 'added to'} featured`);
        fetchPosts();
      }
    } catch (error) {
      toast.error('Failed to update post');
    }
  };

  const handleToggleStatus = async (post: BlogPost) => {
    try {
      const formData = new FormData();
      const newStatus = post.status === 'draft' ? 'published' : 'draft';
      formData.append('status', newStatus);
      
      const response = await contactApi.updateBlogPost(post.slug, formData);
      
      if (response.data) {
        toast.success(`Post marked as ${newStatus}`);
        fetchPosts();
      }
    } catch (error) {
      toast.error('Failed to update post status');
    }
  };

  const getStatusBadge = (status: BlogPost['status'], isFeatured: boolean) => {
    const statusConfig = {
      draft: { color: 'yellow', icon: FileText, label: 'Draft' },
      published: { color: 'green', icon: Eye, label: 'Published' }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <div className="flex items-center gap-2">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          status === 'published' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-yellow-100 text-yellow-800'
        }`}>
          <Icon className="h-3 w-3 mr-1" />
          {config.label}
        </span>
        {isFeatured && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <Star className="h-3 w-3 mr-1" />
            Featured
          </span>
        )}
      </div>
    );
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not published';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getReadingTime = (content: string) => {
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  const getImageUrl = (imagePath: string | null) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${imagePath}`;
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  if (loading && posts.length === 0) {
    return (
      <div className="px-4 sm:px-6 py-4 sm:py-6">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-8"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 py-4 sm:py-6">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Blog Posts</h1>
            <p className="text-gray-600 mt-1 text-sm">
              Manage your blog posts and articles
            </p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <div className="h-10 w-10 sm:h-12 sm:w-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <BookOpen className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
            </div>
            <Link
              href="/admin/blog/new"
              className="inline-flex items-center px-3 py-2 sm:px-4 sm:py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
            >
              <Plus className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden xs:inline">New Post</span>
              <span className="xs:hidden">New</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 sm:pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
              placeholder="Search posts..."
            />
          </div>

          {/* Filter Button */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-3 sm:px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Filter className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Filters</span>
            </button>
            
            <button
              onClick={fetchPosts}
              className="inline-flex items-center px-2 sm:px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as PostStatus)}
                  className="block w-full pl-3 pr-10 py-2 text-sm border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              {/* Featured Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Featured
                </label>
                <select
                  value={featuredFilter}
                  onChange={(e) => setFeaturedFilter(e.target.value)}
                  className="block w-full pl-3 pr-10 py-2 text-sm border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md"
                >
                  <option value="all">All Posts</option>
                  <option value="featured">Featured Only</option>
                  <option value="not-featured">Not Featured</option>
                </select>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  value={`${sortConfig.field}-${sortConfig.order}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('-');
                    setSortConfig({ field: field as SortField, order: order as SortOrder });
                  }}
                  className="block w-full pl-3 pr-10 py-2 text-sm border border-gray-300 focus:outline-none focus:ring-black focus:border-black rounded-md"
                >
                  <option value="published_date-desc">Publish Date (Newest)</option>
                  <option value="published_date-asc">Publish Date (Oldest)</option>
                  <option value="created_at-desc">Created Date (Newest)</option>
                  <option value="created_at-asc">Created Date (Oldest)</option>
                  <option value="title-asc">Title (A-Z)</option>
                  <option value="title-desc">Title (Z-A)</option>
                </select>
              </div>
            </div>

            {/* Clear Filters */}
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setFeaturedFilter('all');
                  setSearchTerm('');
                  setSortConfig({ field: 'published_date', order: 'desc' });
                }}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Posts Grid */}
      {filteredPosts.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-12 text-center">
          <BookOpen className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-1 sm:mb-2">No blog posts found</h3>
          <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
            {searchTerm || statusFilter !== 'all' || featuredFilter !== 'all'
              ? 'Try adjusting your filters or search term'
              : 'Get started by creating your first blog post.'}
          </p>
          {(searchTerm || statusFilter !== 'all' || featuredFilter !== 'all') ? (
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setFeaturedFilter('all');
              }}
              className="inline-flex items-center px-3 sm:px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              Clear all filters
            </button>
          ) : (
            <Link
              href="/admin/blog/new"
              className="inline-flex items-center px-3 sm:px-4 py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create First Post
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredPosts.map((post) => (
            <div 
              key={post.id} 
              className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
            >
              {/* Cover Image */}
              {post.cover_image ? (
                <div className="h-40 sm:h-48 bg-gray-100 overflow-hidden">
                  <img
                    src={getImageUrl(post.cover_image) || ''}
                    alt={post.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ) : (
                <div className="h-40 sm:h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <BookOpen className="h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
                </div>
              )}

              {/* Content */}
              <div className="p-4 sm:p-6">
                {/* Status & Featured */}
                <div className="mb-3">
                  {getStatusBadge(post.status, post.is_featured)}
                </div>

                {/* Title */}
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {post.title}
                </h3>

                {/* Excerpt */}
                {post.excerpt && (
                  <p className="text-gray-600 text-sm mb-3 sm:mb-4 line-clamp-2">
                    {post.excerpt}
                  </p>
                )}

                {/* Meta Info */}
                <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                  <div className="flex items-center">
                    <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    {formatDate(post.published_date)}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    {getReadingTime(post.content)}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-gray-100">
                  <Link
                    href={`/admin/blog/${post.slug}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                  >
                    View Details
                    <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                  </Link>
                  
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <button
                      onClick={() => handleToggleStatus(post)}
                      className={`p-1 rounded ${
                        post.status === 'published' 
                          ? 'text-green-600 hover:text-green-800' 
                          : 'text-yellow-600 hover:text-yellow-800'
                      }`}
                      title={post.status === 'published' ? 'Mark as draft' : 'Publish'}
                    >
                      {post.status === 'published' ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                    
                    <Link
                      href={`/admin/blog/${post.slug}/edit`}
                      className="p-1 text-gray-600 hover:text-gray-800 rounded"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </Link>
                    
                    <button
                      onClick={() => handleDelete(post.id, post.title)}
                      className="p-1 text-red-600 hover:text-red-800 rounded"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {filteredPosts.length > 0 && (
        <div className="mt-4 sm:mt-6 text-sm text-gray-500">
          Showing {filteredPosts.length} of {posts.length} posts
          {searchTerm && ` matching "${searchTerm}"`}
          {statusFilter !== 'all' && ` with status "${statusFilter}"`}
          {featuredFilter !== 'all' && ` (${featuredFilter})`}
        </div>
      )}

      {/* Stats Cards - Moved to bottom */}
      <div className="mt-6 sm:mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Total Posts</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mt-1">{posts.length}</p>
            </div>
            <BookOpen className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Published</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-green-600 mt-1">
                {posts.filter(p => p.status === 'published').length}
              </p>
            </div>
            <Eye className="h-5 w-5 sm:h-6 sm:w-6 text-green-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Drafts</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-yellow-600 mt-1">
                {posts.filter(p => p.status === 'draft').length}
              </p>
            </div>
            <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Featured</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-blue-600 mt-1">
                {posts.filter(p => p.is_featured).length}
              </p>
            </div>
            <Star className="h-5 w-5 sm:h-6 sm:w-6 text-blue-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

