// app/projects/page.tsx - UPDATED VERSION
'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  ChevronDown, 
  Star,
  Sparkles,
  X,
  SlidersHorizontal,
  Briefcase,
  Send,
  Award,
  CheckCircle,
  ArrowDown
} from 'lucide-react';
import { portfolioApi, contactApi } from '@/lib/api';
import type { PortfolioProject, Category } from '@/lib/types';
import EnhancedProjectCard from '@/components/portfolio/EnhancedProjectCard';
import EnhancedLoading, { SkeletonCard } from '@/components/ui/EnhancedLoading';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function EnhancedProjectsPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [sortBy, setSortBy] = useState<'latest' | 'priority' | 'featured'>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    featured: 0,
    active: 0,
    categories: 0,
  });

  // Hire Form State
  const [hireForm, setHireForm] = useState({
    name: '',
    email: '',
    job_description: '',
    job_type: 'fullstack' as 'frontend' | 'backend' | 'fullstack' | 'other',
    reference_links: ''
  });
  const [hireLoading, setHireLoading] = useState(false);
  const [hireSuccess, setHireSuccess] = useState(false);

  // Ref for scrolling to hire form
  const hireFormRef = useRef<HTMLDivElement>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [projectsRes, categoriesRes] = await Promise.all([
        portfolioApi.getPublicProjects(),
        portfolioApi.getPublicCategories(),
      ]);

      if (projectsRes.data) {
        const projectsData = Array.isArray(projectsRes.data) 
          ? projectsRes.data 
          : projectsRes.data.results || [];
        setProjects(projectsData);
        
        // Calculate stats
        setStats({
          total: projectsData.length,
          featured: projectsData.filter(p => p.is_featured).length,
          active: projectsData.filter(p => p.is_active && !p.is_deleted).length,
          categories: new Set(projectsData.flatMap(p => p.categories?.map(c => c.id) || [])).size,
        });
      } else {
        throw new Error(projectsRes.error || 'Failed to load projects');
      }

      if (categoriesRes.data) {
        const categoriesData = Array.isArray(categoriesRes.data)
          ? categoriesRes.data
          : categoriesRes.data.results || [];
        // Filter only active categories
        setCategories(categoriesData.filter(c => c.is_active));
      }
    } catch (error: any) {
      console.error('Error fetching data:', error);
      setError(error.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const scrollToHireForm = () => {
    hireFormRef.current?.scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  };

  const handleHireSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHireLoading(true);

    try {
      const response = await contactApi.submitHireRequest(hireForm);
      
      if (response.status === 201) {
        toast.success('Hire request submitted successfully!');
        setHireSuccess(true);
        setHireForm({
          name: '',
          email: '',
          job_description: '',
          job_type: 'fullstack',
          reference_links: ''
        });
      } else {
        toast.error(response.error || 'Failed to submit hire request');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
      console.error('Hire request error:', error);
    } finally {
      setHireLoading(false);
    }
  };

  const filteredProjects = React.useMemo(() => {
    return projects
      .filter(project => {
        if (project.is_deleted) return false;
        
        const matchesSearch = searchTerm === '' ||
          project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (project.technology_list?.toLowerCase().includes(searchTerm.toLowerCase())) ||
          project.technologies?.some(tech => 
            tech.toLowerCase().includes(searchTerm.toLowerCase())
          );
        
        const matchesCategory = selectedCategory === 'all' ||
          project.categories?.some(cat => cat.slug === selectedCategory);
        
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'featured') {
          if (a.is_featured && !b.is_featured) return -1;
          if (!a.is_featured && b.is_featured) return 1;
          return b.display_priority - a.display_priority;
        } else if (sortBy === 'priority') {
          return b.display_priority - a.display_priority;
        } else {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
      });
  }, [projects, searchTerm, selectedCategory, sortBy]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSortBy('featured');
  };

  const jobTypes = [
    { value: 'frontend', label: 'Frontend Development', icon: Briefcase },
    { value: 'backend', label: 'Backend Development', icon: Briefcase },
    { value: 'fullstack', label: 'Fullstack Development', icon: Briefcase },
    { value: 'other', label: 'Other Project', icon: Briefcase }
  ];

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
              <X className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Unable to Load Projects</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">{error}</p>
            <button
              onClick={fetchData}
              className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section - Updated to match contact page */}
      <section className="relative pt-24 pb-16 overflow-hidden bg-black">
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
              <Sparkles className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white tracking-wide">PORTFOLIO SHOWCASE</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-white drop-shadow-2xl">
                Project Portfolio
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 max-w-3xl mx-auto font-medium mb-12">
              Explore my collection of web development projects, each crafted with modern technologies and attention to detail.
            </p>

            {/* Stats - Simplified Design */}
            {!loading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto"
              >
                {[
                  { label: 'Total Projects', value: stats.total },
                  { label: 'Featured', value: stats.featured },
                  { label: 'Active', value: stats.active },
                  { label: 'Categories', value: stats.categories },
                ].map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-4xl sm:text-5xl font-black text-white mb-2">
                      {stat.value}
                    </div>
                    <div className="text-sm font-medium text-gray-300">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-8 bg-white border-b border-gray-100 sticky top-0 z-30 backdrop-blur-sm bg-white/95">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            {/* Mobile Filters Toggle */}
            <div className="lg:hidden w-full">
              <button
                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl border border-gray-200"
              >
                <div className="flex items-center gap-3">
                  <SlidersHorizontal className="h-5 w-5 text-gray-600" />
                  <span className="font-medium text-gray-900">Filters & Sort</span>
                  {(searchTerm || selectedCategory !== 'all' || sortBy !== 'featured') && (
                    <span className="px-2 py-1 bg-black text-white text-xs rounded-full">
                      Active
                    </span>
                  )}
                </div>
                <ChevronDown className={`h-5 w-5 text-gray-600 transition-transform ${
                  mobileFiltersOpen ? 'rotate-180' : ''
                }`} />
              </button>
            </div>

            {/* Desktop Search */}
            <div className="hidden lg:block lg:flex-1 max-w-xl">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search projects by title, tech, or description..."
                  className="block w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-black sm:text-sm text-gray-900 shadow-sm"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                  >
                    <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>
            </div>

            {/* Desktop Filters */}
            <div className="hidden lg:flex items-center gap-4">
              {/* Category Filter - FIXED: Shows all categories now */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="block pl-10 pr-10 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-black sm:text-sm text-gray-900 appearance-none shadow-sm min-w-[200px]"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.slug}>
                      {category.name} {category.project_count ? `(${category.project_count})` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>

              {/* Sort Filter */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'latest' | 'priority' | 'featured')}
                className="block px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-black sm:text-sm text-gray-900 appearance-none shadow-sm min-w-[160px]"
              >
                <option value="featured">Featured First</option>
                <option value="priority">Priority Order</option>
                <option value="latest">Latest First</option>
              </select>

              {/* View Toggle - Now default to list view */}
              <div className="flex bg-gray-100 p-1.5 rounded-xl">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 rounded-lg transition-all ${
                    viewMode === 'grid' 
                      ? 'bg-white shadow-md' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  title="Grid View"
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 rounded-lg transition-all ${
                    viewMode === 'list' 
                      ? 'bg-white shadow-md' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  title="List View"
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Filters Dropdown - FIXED: Shows all categories */}
          {mobileFiltersOpen && (
            <div className="lg:hidden mt-6 p-6 bg-white border border-gray-200 rounded-2xl shadow-lg">
              <div className="space-y-6">
                {/* Mobile Search */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search projects..."
                    className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-gray-900"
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

                {/* Category Filter - FIXED: Shows all categories */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-gray-900"
                  >
                    <option value="all">All Categories</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.slug}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'latest' | 'priority' | 'featured')}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-gray-900"
                  >
                    <option value="featured">Featured First</option>
                    <option value="priority">Priority Order</option>
                    <option value="latest">Latest First</option>
                  </select>
                </div>

                {/* View Toggle - Default to list view */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    View Mode
                  </label>
                  <div className="flex bg-gray-100 p-1.5 rounded-xl">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`flex-1 py-2.5 rounded-lg text-center font-medium transition-all ${
                        viewMode === 'grid' 
                          ? 'bg-white shadow-md text-gray-900' 
                          : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      Grid
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`flex-1 py-2.5 rounded-lg text-center font-medium transition-all ${
                        viewMode === 'list' 
                          ? 'bg-white shadow-md text-gray-900' 
                          : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      List
                    </button>
                  </div>
                </div>

                {/* Clear Filters */}
                {(searchTerm || selectedCategory !== 'all' || sortBy !== 'featured') && (
                  <button
                    onClick={clearFilters}
                    className="w-full py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors font-medium"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Projects Section */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Results Header */}
          {!loading && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 lg:mb-12">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
                  {filteredProjects.length} Project{filteredProjects.length !== 1 ? 's' : ''} Found
                </h2>
                <p className="text-gray-600 mt-2">
                  {searchTerm && `Searching for "${searchTerm}"`}
                  {selectedCategory !== 'all' && ` in ${categories.find(c => c.slug === selectedCategory)?.name || selectedCategory}`}
                  {!searchTerm && selectedCategory === 'all' && 'All available projects'}
                </p>
              </div>
              
              <div className="flex items-center gap-4">
                {(searchTerm || selectedCategory !== 'all' || sortBy !== 'featured') && (
                  <button
                    onClick={clearFilters}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
                <span className="text-sm text-gray-500">
                  Sorted by {sortBy === 'featured' ? 'Featured' : sortBy === 'priority' ? 'Priority' : 'Latest'}
                </span>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="py-12">
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {[...Array(6)].map((_, i) => (
                    <SkeletonCard key={i} type="project" />
                  ))}
                </div>
              ) : (
                <div className="space-y-8">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-2xl overflow-hidden animate-pulse">
                      <div className="flex flex-col lg:flex-row gap-6">
                        <div className="lg:w-2/5 h-64 bg-gray-200"></div>
                        <div className="lg:w-3/5 p-6 space-y-4">
                          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-4 bg-gray-200 rounded w-full"></div>
                          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                          <div className="flex space-x-2">
                            <div className="h-6 bg-gray-200 rounded w-16"></div>
                            <div className="h-6 bg-gray-200 rounded w-20"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-16 lg:py-24">
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No projects found</h3>
                <p className="text-gray-600 mb-8">
                  {searchTerm 
                    ? `No projects match "${searchTerm}"`
                    : selectedCategory !== 'all'
                    ? `No projects in this category`
                    : 'No projects available at the moment'}
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Projects Grid/List - Default to list view */}
              <div className={viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8'
                : 'space-y-6 lg:space-y-8'
              }>
                {filteredProjects.map((project, index) => (
                  <EnhancedProjectCard
                    key={project.id}
                    project={project}
                    viewMode={viewMode}
                    priority={index < 3} // Load first 3 images with priority
                  />
                ))}
              </div>

              {/* Results Summary */}
              <div className="mt-12 pt-8 border-t border-gray-100">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-gray-600">
                    Showing {filteredProjects.length} of {projects.length} total projects
                    {filteredProjects.filter(p => p.is_featured).length > 0 && (
                      <span className="ml-4">
                        <Star className="inline h-4 w-4 text-yellow-500 mr-1" />
                        {filteredProjects.filter(p => p.is_featured).length} featured
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                      View as:
                    </span>
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded ${
                          viewMode === 'grid' 
                            ? 'bg-white shadow' 
                            : 'text-gray-500 hover:text-gray-900'
                        }`}
                      >
                        <Grid className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded ${
                          viewMode === 'list' 
                            ? 'bg-white shadow' 
                            : 'text-gray-500 hover:text-gray-900'
                        }`}
                      >
                        <List className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Hire Form Section */}
      <section ref={hireFormRef} className="py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl border border-gray-200 shadow-2xl p-8 lg:p-12"
          >
            {/* Success Message */}
            {hireSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-xl">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-green-900">Thank You!</h3>
                    <p className="text-green-700">
                      Your hire request has been submitted. I'll get back to you within 24 hours.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 mb-6">
                <Award className="h-5 w-5 text-amber-600" />
                <span className="text-sm font-bold text-amber-900 tracking-wide">HIRE ME</span>
              </div>
              
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Ready to Build Together?
              </h2>
              
              <p className="text-gray-600 max-w-2xl mx-auto">
                Like what you see? Let's discuss how we can bring your project to life with the same level of quality and attention to detail.
              </p>
            </div>

            <form onSubmit={handleHireSubmit} className="space-y-8">
              {/* Name & Email */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="hire-name" className="block text-sm font-medium text-gray-700 mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    id="hire-name"
                    value={hireForm.name}
                    onChange={(e) => setHireForm({...hireForm, name: e.target.value})}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-gray-900"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label htmlFor="hire-email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="hire-email"
                    value={hireForm.email}
                    onChange={(e) => setHireForm({...hireForm, email: e.target.value})}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-gray-900"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              {/* Job Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Project Type *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {jobTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <label
                        key={type.value}
                        className={`relative cursor-pointer ${
                          hireForm.job_type === type.value
                            ? 'ring-2 ring-amber-500'
                            : 'hover:ring-1 hover:ring-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="job_type"
                          value={type.value}
                          checked={hireForm.job_type === type.value}
                          onChange={(e) => setHireForm({...hireForm, job_type: e.target.value as any})}
                          className="sr-only"
                        />
                        <div className={`p-4 rounded-xl border ${
                          hireForm.job_type === type.value
                            ? 'border-amber-500 bg-amber-50'
                            : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                        }`}>
                          <Icon className="h-5 w-5 text-gray-700 mb-2" />
                          <span className="block text-sm font-medium text-gray-900">
                            {type.label}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Job Description */}
              <div>
                <label htmlFor="job-description" className="block text-sm font-medium text-gray-700 mb-2">
                  Project Description *
                </label>
                <textarea
                  id="job-description"
                  value={hireForm.job_description}
                  onChange={(e) => setHireForm({...hireForm, job_description: e.target.value})}
                  required
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-gray-900"
                  placeholder="Describe your project requirements, goals, timeline, and budget..."
                />
                <p className="mt-2 text-sm text-gray-500">
                  Be as detailed as possible for an accurate proposal
                </p>
              </div>

              {/* Reference Links */}
              <div>
                <label htmlFor="reference-links" className="block text-sm font-medium text-gray-700 mb-2">
                  Reference Links (Optional)
                </label>
                <input
                  type="text"
                  id="reference-links"
                  value={hireForm.reference_links}
                  onChange={(e) => setHireForm({...hireForm, reference_links: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-gray-900"
                  placeholder="https://example.com, https://github.com/..."
                />
                <p className="mt-2 text-sm text-gray-500">
                  Add links to similar projects or references (comma-separated)
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={hireLoading}
                className="w-full py-4 px-6 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {hireLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Submit Hire Request
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Floating Hire Now Button - Black with amber glow */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1 }}
        onClick={scrollToHireForm}
        className="fixed bottom-8 right-8 z-50 group"
      >
        <div className="relative">
          {/* Glowing effect - Amber color */}
          <div className="absolute -inset-4 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full blur-xl opacity-30 group-hover:opacity-50 animate-pulse"></div>
          
          {/* Button - Black */}
          <div className="relative flex items-center gap-3 px-6 py-4 bg-black text-white rounded-full font-bold hover:shadow-2xl hover:scale-105 transition-all duration-300 shadow-lg group-hover:bg-gray-900">
            <Briefcase className="h-5 w-5" />
            <span className="hidden sm:inline">Hire Now</span>
            <span className="sm:hidden">Hire</span>
          </div>
        </div>
      </motion.button>
    </div>
  );
}































// // app/projects/page.tsx - UPDATED VERSION
// 'use client';

// import React, { useEffect, useState, useCallback, useRef } from 'react';
// import { 
//   Search, 
//   Filter, 
//   Grid, 
//   List, 
//   ChevronDown, 
//   Star,
//   Sparkles,
//   X,
//   SlidersHorizontal,
//   Briefcase,
//   Send,
//   Award,
//   CheckCircle,
//   ArrowDown
// } from 'lucide-react';
// import { portfolioApi, contactApi } from '@/lib/api';
// import type { PortfolioProject, Category } from '@/lib/types';
// import EnhancedProjectCard from '@/components/portfolio/EnhancedProjectCard';
// import EnhancedLoading, { SkeletonCard } from '@/components/ui/EnhancedLoading';
// import toast from 'react-hot-toast';
// import { motion } from 'framer-motion';

// export default function EnhancedProjectsPage() {
//   const [projects, setProjects] = useState<PortfolioProject[]>([]);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedCategory, setSelectedCategory] = useState<string>('all');
//   const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
//   const [sortBy, setSortBy] = useState<'latest' | 'priority' | 'featured'>('featured');
//   const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
//   const [stats, setStats] = useState({
//     total: 0,
//     featured: 0,
//     active: 0,
//     categories: 0,
//   });

//   // Hire Form State
//   const [hireForm, setHireForm] = useState({
//     name: '',
//     email: '',
//     job_description: '',
//     job_type: 'fullstack' as 'frontend' | 'backend' | 'fullstack' | 'other',
//     reference_links: ''
//   });
//   const [hireLoading, setHireLoading] = useState(false);
//   const [hireSuccess, setHireSuccess] = useState(false);

//   // Ref for scrolling to hire form
//   const hireFormRef = useRef<HTMLDivElement>(null);

//   const fetchData = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError(null);
      
//       const [projectsRes, categoriesRes] = await Promise.all([
//         portfolioApi.getPublicProjects(),
//         portfolioApi.getPublicCategories(),
//       ]);

//       if (projectsRes.data) {
//         const projectsData = Array.isArray(projectsRes.data) 
//           ? projectsRes.data 
//           : projectsRes.data.results || [];
//         setProjects(projectsData);
        
//         // Calculate stats
//         setStats({
//           total: projectsData.length,
//           featured: projectsData.filter(p => p.is_featured).length,
//           active: projectsData.filter(p => p.is_active && !p.is_deleted).length,
//           categories: new Set(projectsData.flatMap(p => p.categories?.map(c => c.id) || [])).size,
//         });
//       } else {
//         throw new Error(projectsRes.error || 'Failed to load projects');
//       }

//       if (categoriesRes.data) {
//         const categoriesData = Array.isArray(categoriesRes.data)
//           ? categoriesRes.data
//           : categoriesRes.data.results || [];
//         // Filter only active categories
//         setCategories(categoriesData.filter(c => c.is_active));
//       }
//     } catch (error: any) {
//       console.error('Error fetching data:', error);
//       setError(error.message || 'Failed to load data');
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   const scrollToHireForm = () => {
//     hireFormRef.current?.scrollIntoView({ 
//       behavior: 'smooth',
//       block: 'start'
//     });
//   };

//   const handleHireSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setHireLoading(true);

//     try {
//       const response = await contactApi.submitHireRequest(hireForm);
      
//       if (response.status === 201) {
//         toast.success('Hire request submitted successfully!');
//         setHireSuccess(true);
//         setHireForm({
//           name: '',
//           email: '',
//           job_description: '',
//           job_type: 'fullstack',
//           reference_links: ''
//         });
//       } else {
//         toast.error(response.error || 'Failed to submit hire request');
//       }
//     } catch (error) {
//       toast.error('An error occurred. Please try again.');
//       console.error('Hire request error:', error);
//     } finally {
//       setHireLoading(false);
//     }
//   };

//   const filteredProjects = React.useMemo(() => {
//     return projects
//       .filter(project => {
//         if (project.is_deleted) return false;
        
//         const matchesSearch = searchTerm === '' ||
//           project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           (project.technology_list?.toLowerCase().includes(searchTerm.toLowerCase())) ||
//           project.technologies?.some(tech => 
//             tech.toLowerCase().includes(searchTerm.toLowerCase())
//           );
        
//         const matchesCategory = selectedCategory === 'all' ||
//           project.categories?.some(cat => cat.slug === selectedCategory);
        
//         return matchesSearch && matchesCategory;
//       })
//       .sort((a, b) => {
//         if (sortBy === 'featured') {
//           if (a.is_featured && !b.is_featured) return -1;
//           if (!a.is_featured && b.is_featured) return 1;
//           return b.display_priority - a.display_priority;
//         } else if (sortBy === 'priority') {
//           return b.display_priority - a.display_priority;
//         } else {
//           return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
//         }
//       });
//   }, [projects, searchTerm, selectedCategory, sortBy]);

//   const clearFilters = () => {
//     setSearchTerm('');
//     setSelectedCategory('all');
//     setSortBy('featured');
//   };

//   const jobTypes = [
//     { value: 'frontend', label: 'Frontend Development', icon: Briefcase },
//     { value: 'backend', label: 'Backend Development', icon: Briefcase },
//     { value: 'fullstack', label: 'Fullstack Development', icon: Briefcase },
//     { value: 'other', label: 'Other Project', icon: Briefcase }
//   ];

//   if (error && !loading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
//         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
//           <div className="text-center">
//             <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
//               <X className="h-8 w-8 text-red-600" />
//             </div>
//             <h2 className="text-2xl font-bold text-gray-900 mb-3">Unable to Load Projects</h2>
//             <p className="text-gray-600 mb-6 max-w-md mx-auto">{error}</p>
//             <button
//               onClick={fetchData}
//               className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
//             >
//               Try Again
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
//       {/* Hero Section - Updated to match contact page */}
//       <section className="relative pt-24 pb-16 overflow-hidden bg-black">
//         <div className="absolute inset-0">
//           <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-50"></div>
//           <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
//         </div>

//         <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8 }}
//             className="text-center"
//           >
//             <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-2xl mb-8">
//               <Sparkles className="h-5 w-5 text-amber-400" />
//               <span className="text-sm font-bold text-white tracking-wide">PORTFOLIO SHOWCASE</span>
//             </div>
            
//             <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
//               <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-white drop-shadow-2xl">
//                 Project Portfolio
//               </span>
//             </h1>
            
//             <p className="text-xl text-gray-300 max-w-3xl mx-auto font-medium mb-12">
//               Explore my collection of web development projects, each crafted with modern technologies and attention to detail.
//             </p>

//             {/* Stats - Simplified Design */}
//             {!loading && (
//               <motion.div
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.6, delay: 0.2 }}
//                 className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto"
//               >
//                 {[
//                   { label: 'Total Projects', value: stats.total },
//                   { label: 'Featured', value: stats.featured },
//                   { label: 'Active', value: stats.active },
//                   { label: 'Categories', value: stats.categories },
//                 ].map((stat, idx) => (
//                   <div key={idx} className="text-center">
//                     <div className="text-4xl sm:text-5xl font-black text-white mb-2">
//                       {stat.value}
//                     </div>
//                     <div className="text-sm font-medium text-gray-300">{stat.label}</div>
//                   </div>
//                 ))}
//               </motion.div>
//             )}
//           </motion.div>
//         </div>
//       </section>

//       {/* Filters Section */}
//       <section className="py-8 bg-white border-b border-gray-100 sticky top-0 z-30 backdrop-blur-sm bg-white/95">
//         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//           <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
//             {/* Mobile Filters Toggle */}
//             <div className="lg:hidden w-full">
//               <button
//                 onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
//                 className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl border border-gray-200"
//               >
//                 <div className="flex items-center gap-3">
//                   <SlidersHorizontal className="h-5 w-5 text-gray-600" />
//                   <span className="font-medium text-gray-900">Filters & Sort</span>
//                   {(searchTerm || selectedCategory !== 'all' || sortBy !== 'featured') && (
//                     <span className="px-2 py-1 bg-black text-white text-xs rounded-full">
//                       Active
//                     </span>
//                   )}
//                 </div>
//                 <ChevronDown className={`h-5 w-5 text-gray-600 transition-transform ${
//                   mobileFiltersOpen ? 'rotate-180' : ''
//                 }`} />
//               </button>
//             </div>

//             {/* Desktop Search */}
//             <div className="hidden lg:block lg:flex-1 max-w-xl">
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
//                   <Search className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   type="text"
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   placeholder="Search projects by title, tech, or description..."
//                   className="block w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-black sm:text-sm text-gray-900 shadow-sm"
//                 />
//                 {searchTerm && (
//                   <button
//                     onClick={() => setSearchTerm('')}
//                     className="absolute inset-y-0 right-0 pr-4 flex items-center"
//                   >
//                     <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
//                   </button>
//                 )}
//               </div>
//             </div>

//             {/* Desktop Filters */}
//             <div className="hidden lg:flex items-center gap-4">
//               {/* Category Filter */}
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <Filter className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <select
//                   value={selectedCategory}
//                   onChange={(e) => setSelectedCategory(e.target.value)}
//                   className="block pl-10 pr-10 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-black sm:text-sm text-gray-900 appearance-none shadow-sm min-w-[200px]"
//                 >
//                   <option value="all">All Categories</option>
//                   {categories.map(category => (
//                     <option key={category.id} value={category.slug}>
//                       {category.name} {category.project_count ? `(${category.project_count})` : ''}
//                     </option>
//                   ))}
//                 </select>
//                 <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//               </div>

//               {/* Sort Filter */}
//               <select
//                 value={sortBy}
//                 onChange={(e) => setSortBy(e.target.value as 'latest' | 'priority' | 'featured')}
//                 className="block px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-black sm:text-sm text-gray-900 appearance-none shadow-sm min-w-[160px]"
//               >
//                 <option value="featured">Featured First</option>
//                 <option value="priority">Priority Order</option>
//                 <option value="latest">Latest First</option>
//               </select>

//               {/* View Toggle - Now default to list view */}
//               <div className="flex bg-gray-100 p-1.5 rounded-xl">
//                 <button
//                   onClick={() => setViewMode('grid')}
//                   className={`p-2.5 rounded-lg transition-all ${
//                     viewMode === 'grid' 
//                       ? 'bg-white shadow-md' 
//                       : 'text-gray-500 hover:text-gray-900'
//                   }`}
//                   title="Grid View"
//                 >
//                   <Grid className="h-5 w-5" />
//                 </button>
//                 <button
//                   onClick={() => setViewMode('list')}
//                   className={`p-2.5 rounded-lg transition-all ${
//                     viewMode === 'list' 
//                       ? 'bg-white shadow-md' 
//                       : 'text-gray-500 hover:text-gray-900'
//                   }`}
//                   title="List View"
//                 >
//                   <List className="h-5 w-5" />
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* Mobile Filters Dropdown */}
//           {mobileFiltersOpen && (
//             <div className="lg:hidden mt-6 p-6 bg-white border border-gray-200 rounded-2xl shadow-lg">
//               <div className="space-y-6">
//                 {/* Mobile Search */}
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Search className="h-5 w-5 text-gray-400" />
//                   </div>
//                   <input
//                     type="text"
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     placeholder="Search projects..."
//                     className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-gray-900"
//                   />
//                   {searchTerm && (
//                     <button
//                       onClick={() => setSearchTerm('')}
//                       className="absolute inset-y-0 right-0 pr-3 flex items-center"
//                     >
//                       <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
//                     </button>
//                   )}
//                 </div>

//                 {/* Category Filter */}
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Category
//                   </label>
//                   <select
//                     value={selectedCategory}
//                     onChange={(e) => setSelectedCategory(e.target.value)}
//                     className="block w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-gray-900"
//                   >
//                     <option value="all">All Categories</option>
//                     {categories.map(category => (
//                       <option key={category.id} value={category.slug}>
//                         {category.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* Sort Filter */}
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Sort By
//                   </label>
//                   <select
//                     value={sortBy}
//                     onChange={(e) => setSortBy(e.target.value as 'latest' | 'priority' | 'featured')}
//                     className="block w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-gray-900"
//                   >
//                     <option value="featured">Featured First</option>
//                     <option value="priority">Priority Order</option>
//                     <option value="latest">Latest First</option>
//                   </select>
//                 </div>

//                 {/* View Toggle - Default to list view */}
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     View Mode
//                   </label>
//                   <div className="flex bg-gray-100 p-1.5 rounded-xl">
//                     <button
//                       onClick={() => setViewMode('grid')}
//                       className={`flex-1 py-2.5 rounded-lg text-center font-medium transition-all ${
//                         viewMode === 'grid' 
//                           ? 'bg-white shadow-md text-gray-900' 
//                           : 'text-gray-500 hover:text-gray-900'
//                       }`}
//                     >
//                       Grid
//                     </button>
//                     <button
//                       onClick={() => setViewMode('list')}
//                       className={`flex-1 py-2.5 rounded-lg text-center font-medium transition-all ${
//                         viewMode === 'list' 
//                           ? 'bg-white shadow-md text-gray-900' 
//                           : 'text-gray-500 hover:text-gray-900'
//                       }`}
//                     >
//                       List
//                     </button>
//                   </div>
//                 </div>

//                 {/* Clear Filters */}
//                 {(searchTerm || selectedCategory !== 'all' || sortBy !== 'featured') && (
//                   <button
//                     onClick={clearFilters}
//                     className="w-full py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors font-medium"
//                   >
//                     Clear All Filters
//                   </button>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       </section>

//       {/* Projects Section */}
//       <section className="py-12 lg:py-16">
//         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//           {/* Results Header */}
//           {!loading && (
//             <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 lg:mb-12">
//               <div>
//                 <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
//                   {filteredProjects.length} Project{filteredProjects.length !== 1 ? 's' : ''} Found
//                 </h2>
//                 <p className="text-gray-600 mt-2">
//                   {searchTerm && `Searching for "${searchTerm}"`}
//                   {selectedCategory !== 'all' && ` in ${categories.find(c => c.slug === selectedCategory)?.name || selectedCategory}`}
//                   {!searchTerm && selectedCategory === 'all' && 'All available projects'}
//                 </p>
//               </div>
              
//               <div className="flex items-center gap-4">
//                 {(searchTerm || selectedCategory !== 'all' || sortBy !== 'featured') && (
//                   <button
//                     onClick={clearFilters}
//                     className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
//                   >
//                     Clear Filters
//                   </button>
//                 )}
//                 <span className="text-sm text-gray-500">
//                   Sorted by {sortBy === 'featured' ? 'Featured' : sortBy === 'priority' ? 'Priority' : 'Latest'}
//                 </span>
//               </div>
//             </div>
//           )}

//           {/* Loading State */}
//           {loading ? (
//             <div className="py-12">
//               {viewMode === 'grid' ? (
//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//                   {[...Array(6)].map((_, i) => (
//                     <SkeletonCard key={i} type="project" />
//                   ))}
//                 </div>
//               ) : (
//                 <div className="space-y-8">
//                   {[...Array(3)].map((_, i) => (
//                     <div key={i} className="bg-white border border-gray-200 rounded-2xl overflow-hidden animate-pulse">
//                       <div className="flex flex-col lg:flex-row gap-6">
//                         <div className="lg:w-2/5 h-64 bg-gray-200"></div>
//                         <div className="lg:w-3/5 p-6 space-y-4">
//                           <div className="h-6 bg-gray-200 rounded w-3/4"></div>
//                           <div className="h-4 bg-gray-200 rounded w-1/2"></div>
//                           <div className="h-4 bg-gray-200 rounded w-full"></div>
//                           <div className="h-4 bg-gray-200 rounded w-5/6"></div>
//                           <div className="flex space-x-2">
//                             <div className="h-6 bg-gray-200 rounded w-16"></div>
//                             <div className="h-6 bg-gray-200 rounded w-20"></div>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           ) : filteredProjects.length === 0 ? (
//             <div className="text-center py-16 lg:py-24">
//               <div className="max-w-md mx-auto">
//                 <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
//                   <Search className="h-10 w-10 text-gray-400" />
//                 </div>
//                 <h3 className="text-2xl font-bold text-gray-900 mb-3">No projects found</h3>
//                 <p className="text-gray-600 mb-8">
//                   {searchTerm 
//                     ? `No projects match "${searchTerm}"`
//                     : selectedCategory !== 'all'
//                     ? `No projects in this category`
//                     : 'No projects available at the moment'}
//                 </p>
//                 <button
//                   onClick={clearFilters}
//                   className="px-6 py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
//                 >
//                   Clear Filters
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <>
//               {/* Projects Grid/List - Default to list view */}
//               <div className={viewMode === 'grid' 
//                 ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8'
//                 : 'space-y-6 lg:space-y-8'
//               }>
//                 {filteredProjects.map((project, index) => (
//                   <EnhancedProjectCard
//                     key={project.id}
//                     project={project}
//                     viewMode={viewMode}
//                     priority={index < 3} // Load first 3 images with priority
//                   />
//                 ))}
//               </div>

//               {/* Results Summary */}
//               <div className="mt-12 pt-8 border-t border-gray-100">
//                 <div className="flex flex-col md:flex-row items-center justify-between gap-4">
//                   <div className="text-sm text-gray-600">
//                     Showing {filteredProjects.length} of {projects.length} total projects
//                     {filteredProjects.filter(p => p.is_featured).length > 0 && (
//                       <span className="ml-4">
//                         <Star className="inline h-4 w-4 text-yellow-500 mr-1" />
//                         {filteredProjects.filter(p => p.is_featured).length} featured
//                       </span>
//                     )}
//                   </div>
                  
//                   <div className="flex items-center gap-4">
//                     <span className="text-sm text-gray-600">
//                       View as:
//                     </span>
//                     <div className="flex bg-gray-100 p-1 rounded-lg">
//                       <button
//                         onClick={() => setViewMode('grid')}
//                         className={`p-2 rounded ${
//                           viewMode === 'grid' 
//                             ? 'bg-white shadow' 
//                             : 'text-gray-500 hover:text-gray-900'
//                         }`}
//                       >
//                         <Grid className="h-4 w-4" />
//                       </button>
//                       <button
//                         onClick={() => setViewMode('list')}
//                         className={`p-2 rounded ${
//                           viewMode === 'list' 
//                             ? 'bg-white shadow' 
//                             : 'text-gray-500 hover:text-gray-900'
//                         }`}
//                       >
//                         <List className="h-4 w-4" />
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </>
//           )}
//         </div>
//       </section>

//       {/* Hire Form Section */}
//       <section ref={hireFormRef} className="py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white">
//         <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
//           <motion.div
//             initial={{ opacity: 0, y: 40 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             viewport={{ once: true }}
//             className="bg-white rounded-3xl border border-gray-200 shadow-2xl p-8 lg:p-12"
//           >
//             {/* Success Message */}
//             {hireSuccess && (
//               <motion.div
//                 initial={{ opacity: 0, scale: 0.95 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl"
//               >
//                 <div className="flex items-center gap-4">
//                   <div className="p-3 bg-green-100 rounded-xl">
//                     <CheckCircle className="h-6 w-6 text-green-600" />
//                   </div>
//                   <div>
//                     <h3 className="font-bold text-green-900">Thank You!</h3>
//                     <p className="text-green-700">
//                       Your hire request has been submitted. I'll get back to you within 24 hours.
//                     </p>
//                   </div>
//                 </div>
//               </motion.div>
//             )}

//             <div className="text-center mb-12">
//               <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 mb-6">
//                 <Award className="h-5 w-5 text-amber-600" />
//                 <span className="text-sm font-bold text-amber-900 tracking-wide">HIRE ME</span>
//               </div>
              
//               <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
//                 Ready to Build Together?
//               </h2>
              
//               <p className="text-gray-600 max-w-2xl mx-auto">
//                 Like what you see? Let's discuss how we can bring your project to life with the same level of quality and attention to detail.
//               </p>
//             </div>

//             <form onSubmit={handleHireSubmit} className="space-y-8">
//               {/* Name & Email */}
//               <div className="grid md:grid-cols-2 gap-6">
//                 <div>
//                   <label htmlFor="hire-name" className="block text-sm font-medium text-gray-700 mb-2">
//                     Your Name *
//                   </label>
//                   <input
//                     type="text"
//                     id="hire-name"
//                     value={hireForm.name}
//                     onChange={(e) => setHireForm({...hireForm, name: e.target.value})}
//                     required
//                     className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-gray-900"
//                     placeholder="John Doe"
//                   />
//                 </div>
//                 <div>
//                   <label htmlFor="hire-email" className="block text-sm font-medium text-gray-700 mb-2">
//                     Email Address *
//                   </label>
//                   <input
//                     type="email"
//                     id="hire-email"
//                     value={hireForm.email}
//                     onChange={(e) => setHireForm({...hireForm, email: e.target.value})}
//                     required
//                     className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-gray-900"
//                     placeholder="john@example.com"
//                   />
//                 </div>
//               </div>

//               {/* Job Type */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-3">
//                   Project Type *
//                 </label>
//                 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
//                   {jobTypes.map((type) => {
//                     const Icon = type.icon;
//                     return (
//                       <label
//                         key={type.value}
//                         className={`relative cursor-pointer ${
//                           hireForm.job_type === type.value
//                             ? 'ring-2 ring-amber-500'
//                             : 'hover:ring-1 hover:ring-gray-300'
//                         }`}
//                       >
//                         <input
//                           type="radio"
//                           name="job_type"
//                           value={type.value}
//                           checked={hireForm.job_type === type.value}
//                           onChange={(e) => setHireForm({...hireForm, job_type: e.target.value as any})}
//                           className="sr-only"
//                         />
//                         <div className={`p-4 rounded-xl border ${
//                           hireForm.job_type === type.value
//                             ? 'border-amber-500 bg-amber-50'
//                             : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
//                         }`}>
//                           <Icon className="h-5 w-5 text-gray-700 mb-2" />
//                           <span className="block text-sm font-medium text-gray-900">
//                             {type.label}
//                           </span>
//                         </div>
//                       </label>
//                     );
//                   })}
//                 </div>
//               </div>

//               {/* Job Description */}
//               <div>
//                 <label htmlFor="job-description" className="block text-sm font-medium text-gray-700 mb-2">
//                   Project Description *
//                 </label>
//                 <textarea
//                   id="job-description"
//                   value={hireForm.job_description}
//                   onChange={(e) => setHireForm({...hireForm, job_description: e.target.value})}
//                   required
//                   rows={6}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-gray-900"
//                   placeholder="Describe your project requirements, goals, timeline, and budget..."
//                 />
//                 <p className="mt-2 text-sm text-gray-500">
//                   Be as detailed as possible for an accurate proposal
//                 </p>
//               </div>

//               {/* Reference Links */}
//               <div>
//                 <label htmlFor="reference-links" className="block text-sm font-medium text-gray-700 mb-2">
//                   Reference Links (Optional)
//                 </label>
//                 <input
//                   type="text"
//                   id="reference-links"
//                   value={hireForm.reference_links}
//                   onChange={(e) => setHireForm({...hireForm, reference_links: e.target.value})}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-gray-900"
//                   placeholder="https://example.com, https://github.com/..."
//                 />
//                 <p className="mt-2 text-sm text-gray-500">
//                   Add links to similar projects or references (comma-separated)
//                 </p>
//               </div>

//               {/* Submit Button */}
//               <button
//                 type="submit"
//                 disabled={hireLoading}
//                 className="w-full py-4 px-6 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
//               >
//                 {hireLoading ? (
//                   <>
//                     <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
//                     Processing...
//                   </>
//                 ) : (
//                   <>
//                     <Send className="h-5 w-5" />
//                     Submit Hire Request
//                   </>
//                 )}
//               </button>
//             </form>
//           </motion.div>
//         </div>
//       </section>

//       {/* Floating Hire Now Button - Black with amber glow */}
//       <motion.button
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.6, delay: 1 }}
//         onClick={scrollToHireForm}
//         className="fixed bottom-8 right-8 z-50 group"
//       >
//         <div className="relative">
//           {/* Glowing effect - Amber color */}
//           <div className="absolute -inset-4 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full blur-xl opacity-30 group-hover:opacity-50 animate-pulse"></div>
          
//           {/* Button - Black */}
//           <div className="relative flex items-center gap-3 px-6 py-4 bg-black text-white rounded-full font-bold hover:shadow-2xl hover:scale-105 transition-all duration-300 shadow-lg group-hover:bg-gray-900">
//             <Briefcase className="h-5 w-5" />
//             <span className="hidden sm:inline">Hire Now</span>
//             <span className="sm:hidden">Hire</span>
//           </div>
//         </div>
//       </motion.button>
//     </div>
//   );
// }

