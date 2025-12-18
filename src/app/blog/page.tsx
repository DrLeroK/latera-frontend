'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Calendar, 
  BookOpen, 
  TrendingUp, 
  Sparkles,
  Grid,
  List,
  ChevronDown,
  Clock
} from 'lucide-react';
import { contactApi } from '@/lib/api';
import type { BlogPost } from '@/lib/types';
import BlogCard from '@/components/blog/BlogCard';
import Link from 'next/link';

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'date' | 'featured'>('date');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await contactApi.getPublicBlogPosts();
      
      if (response.data) {
        let data: BlogPost[] = [];
        
        if (Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data.results && Array.isArray(response.data.results)) {
          data = response.data.results;
        } else if (typeof response.data === 'object') {
          const possibleArrays = Object.values(response.data).filter(val => Array.isArray(val));
          data = possibleArrays.length > 0 ? possibleArrays[0] : [];
        }
        
        // Sort by published date
        data.sort((a, b) => {
          const dateA = new Date(a.published_date || a.created_at).getTime();
          const dateB = new Date(b.published_date || b.created_at).getTime();
          return dateB - dateA;
        });
        
        setPosts(data);
      } else if (response.error) {
        setError(response.error);
      }
    } catch (error: any) {
      console.error('Error fetching blog posts:', error);
      setError('Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = searchTerm === '' ||
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (sortBy === 'featured') {
      return matchesSearch && post.is_featured;
    }
    
    return matchesSearch;
  });

  const featuredPosts = posts.filter(post => post.is_featured).slice(0, 2);
  const recentPosts = posts.slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden bg-black">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-2xl mb-8">
              <BookOpen className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white tracking-wide">BLOG & ARTICLES</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-white drop-shadow-2xl">
                Developer Blog
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 max-w-3xl mx-auto font-medium mb-8">
              Insights, tutorials, and deep dives into web development, technology, and best practices
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full pl-12 pr-4 py-4 bg-gray-900/50 border border-gray-700 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Posts - Only show if we have featured posts */}
      {featuredPosts.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-amber-500" />
                <h2 className="text-3xl font-bold text-gray-900">Featured Articles</h2>
              </div>
              <span className="px-3 py-1 bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 text-sm font-medium rounded-full">
                Premium Content
              </span>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {featuredPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group relative bg-gradient-to-br from-gray-900 to-black rounded-2xl overflow-hidden shadow-2xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  <div className="relative p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-400">
                        {new Date(post.published_date || post.created_at).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                      <span className="text-gray-500">•</span>
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-400">{post.reading_time || '5 min read'}</span>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-blue-300 transition-colors">
                      {post.title}
                    </h3>
                    
                    <p className="text-gray-300 mb-6 line-clamp-3">
                      {post.excerpt || post.content.substring(0, 200)}...
                    </p>
                    
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-medium hover:shadow-lg hover:scale-[1.02] transition-all"
                    >
                      Read Full Article
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filters and Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
            <div className="flex items-center gap-4">
              <div className="relative">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-xl hover:border-gray-400 transition-colors"
                >
                  <Filter className="h-4 w-4" />
                  <span className="text-sm font-medium">Filter</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </button>
                
                {showFilters && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-10">
                    <button
                      onClick={() => {
                        setSortBy('date');
                        setShowFilters(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                        sortBy === 'date' ? 'text-blue-600 font-medium' : 'text-gray-700'
                      }`}
                    >
                      Sort by Date
                    </button>
                    <button
                      onClick={() => {
                        setSortBy('featured');
                        setShowFilters(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                        sortBy === 'featured' ? 'text-blue-600 font-medium' : 'text-gray-700'
                      }`}
                    >
                      Featured Only
                    </button>
                  </div>
                )}
              </div>
              
              <div className="hidden sm:flex items-center border border-gray-300 rounded-xl overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 ${
                    viewMode === 'grid'
                      ? 'bg-gray-100 text-gray-900'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 border-l border-gray-300 ${
                    viewMode === 'list'
                      ? 'bg-gray-100 text-gray-900'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <div className="text-sm text-gray-600">
              {filteredPosts.length} article{filteredPosts.length !== 1 ? 's' : ''} found
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-gray-900/10 to-gray-900/5 rounded-full mb-6">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-900/30 border-t-gray-900"></div>
              </div>
              <p className="text-gray-600">Loading articles...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="text-center py-20">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-8 rounded-2xl border border-gray-200 max-w-2xl mx-auto">
                <p className="text-gray-700 mb-4">{error}</p>
                <button
                  onClick={fetchPosts}
                  className="px-6 py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* Blog Posts Grid/List */}
          {!loading && !error && (
            <>
              {filteredPosts.length === 0 ? (
                <div className="text-center py-20">
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-12 rounded-2xl border border-gray-200 max-w-2xl mx-auto">
                    <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-6" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">No articles found</h3>
                    <p className="text-gray-600 mb-6">
                      {searchTerm 
                        ? `No articles match "${searchTerm}"`
                        : 'No articles available yet. Check back soon!'
                      }
                    </p>
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="px-6 py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
                      >
                        Clear Search
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className={viewMode === 'grid' 
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                  : "space-y-8"
                }>
                  {filteredPosts.map((post, index) => (
                    <BlogCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Recent Posts Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white rounded-2xl border border-gray-200 p-8">
          <div className="flex items-center gap-3 mb-8">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <h3 className="text-xl font-bold text-gray-900">Most Recent</h3>
          </div>
          
          <div className="space-y-6">
            {recentPosts.map((post, index) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-700">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {post.title}
                  </h4>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                    <span>{new Date(post.published_date || post.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    })}</span>
                    <span>•</span>
                    <span>{post.reading_time || '5 min read'}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
