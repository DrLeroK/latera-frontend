// src/app/admin/portfolio/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { portfolioApi } from '@/lib/api';
import type { PortfolioProject } from '@/lib/types';
import { 
  Briefcase, 
  Edit, 
  Trash2, 
  Plus, 
  Search, 
  Filter,
  Eye,
  EyeOff,
  MoreVertical,
  ChevronUp,
  ChevronDown,
  Star,
  Grid,
  List,
  Image as ImageIcon,
  ExternalLink,
  Github,
  Calendar,
  Eye as ViewIcon,
  Info,
  Menu,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function PortfolioPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProjects, setSelectedProjects] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showDeleted, setShowDeleted] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'title' | 'display_priority' | 'created_at'>('display_priority');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchCategories();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await portfolioApi.getProjects({ show_deleted: showDeleted });
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        setProjects(data);
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await portfolioApi.getCategories();
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return null;
    
    // Remove leading slash if present to avoid double slashes
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    
    // Check if it's already a full URL
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // Construct full URL
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    return `${baseUrl}/${cleanPath}`;
  };

  const handleDeleteProject = async (slug: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      const response = await portfolioApi.deleteProject(slug);
      
      if (response.status === 200 || response.status === 204) {
        toast.success(`Project "${title}" deleted successfully`);
        fetchProjects();
      } else {
        toast.error(response.error || 'Failed to delete project');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      toast.error('Failed to delete project');
    }
  };

  const handleRestoreProject = async (slug: string, title: string) => {
    try {
      const response = await portfolioApi.restoreProject(slug);
      
      if (response.status === 200) {
        toast.success(`Project "${title}" restored successfully`);
        fetchProjects();
      } else {
        toast.error(response.error || 'Failed to restore project');
      }
    } catch (error) {
      console.error('Error restoring project:', error);
      toast.error('Failed to restore project');
    }
  };

  const handleToggleActive = async (project: PortfolioProject) => {
    try {
      const updatedProject = { ...project, is_active: !project.is_active };
      const response = await portfolioApi.updateProject(project.slug, updatedProject);
      
      if (response.data) {
        setProjects(projects.map(p => 
          p.id === project.id ? response.data : p
        ));
        toast.success(`Project ${project.is_active ? 'deactivated' : 'activated'} successfully`);
      } else {
        toast.error(response.error || 'Failed to update project');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    }
  };

  const handleToggleFeatured = async (project: PortfolioProject) => {
    try {
      const updatedProject = { ...project, is_featured: !project.is_featured };
      const response = await portfolioApi.updateProject(project.slug, updatedProject);
      
      if (response.data) {
        setProjects(projects.map(p => 
          p.id === project.id ? response.data : p
        ));
        toast.success(`Project ${project.is_featured ? 'removed from' : 'added to'} featured`);
      } else {
        toast.error(response.error || 'Failed to update project');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    }
  };

  const handleBulkAction = async (action: 'activate' | 'deactivate' | 'delete' | 'feature' | 'unfeature') => {
    if (selectedProjects.length === 0) {
      toast.error('No projects selected');
      return;
    }

    if (action === 'delete' && !confirm(`Are you sure you want to delete ${selectedProjects.length} projects?`)) {
      return;
    }

    try {
      for (const id of selectedProjects) {
        const project = projects.find(p => p.id === id);
        if (!project) continue;

        switch (action) {
          case 'activate':
          case 'deactivate':
            await portfolioApi.updateProject(project.slug, {
              ...project,
              is_active: action === 'activate'
            });
            break;
          case 'feature':
          case 'unfeature':
            await portfolioApi.updateProject(project.slug, {
              ...project,
              is_featured: action === 'feature'
            });
            break;
          case 'delete':
            await portfolioApi.deleteProject(project.slug);
            break;
        }
      }

      toast.success(`Bulk ${action} completed successfully`);
      setSelectedProjects([]);
      fetchProjects();
    } catch (error) {
      console.error(`Error in bulk ${action}:`, error);
      toast.error(`Failed to ${action} projects`);
    }
  };

  const toggleSelectAll = () => {
    if (selectedProjects.length === filteredProjects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(filteredProjects.map(p => p.id));
    }
  };

  const toggleSelectProject = (id: number) => {
    setSelectedProjects(prev =>
      prev.includes(id)
        ? prev.filter(projectId => projectId !== id)
        : [...prev, id]
    );
  };

  const handleSort = (field: 'title' | 'display_priority' | 'created_at') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const filteredProjects = projects
    .filter(project => 
      (selectedCategory === 'all' || project.categories.some(c => c.slug === selectedCategory)) &&
      (searchTerm === '' || 
       project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
       project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
       project.technology_list.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'display_priority':
          comparison = a.display_priority - b.display_priority;
          break;
        case 'created_at':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Portfolio Projects</h1>
            <p className="text-gray-600 mt-1 md:mt-2 text-sm md:text-base">Manage your portfolio projects</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg"
              title={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
            >
              {viewMode === 'grid' ? <List className="h-5 w-5" /> : <Grid className="h-5 w-5" />}
            </button>
            <Link
              href="/admin/portfolio/new"
              className="inline-flex items-center px-3 py-2 md:px-4 md:py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Plus className="h-4 w-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">New Project</span>
              <span className="sm:hidden">New</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedProjects.length > 0 && (
        <div className="mb-4 md:mb-6 bg-gray-50 border border-gray-200 rounded-lg p-3 md:p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-900">
                {selectedProjects.length} project(s) selected
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleBulkAction('delete')}
                  className="text-sm text-red-600 hover:text-red-800 px-2 py-1"
                >
                  Delete
                </button>
                <button
                  onClick={() => handleBulkAction('activate')}
                  className="text-sm text-green-600 hover:text-green-800 px-2 py-1"
                >
                  Activate
                </button>
                <button
                  onClick={() => handleBulkAction('deactivate')}
                  className="text-sm text-yellow-600 hover:text-yellow-800 px-2 py-1"
                >
                  Deactivate
                </button>
              </div>
            </div>
            <button
              onClick={() => setSelectedProjects([])}
              className="text-sm text-gray-600 hover:text-gray-800 self-start md:self-center"
            >
              Clear selection
            </button>
          </div>
        </div>
      )}

      {/* Filters - Mobile Toggle */}
      <div className="mb-4 md:mb-6 bg-white border border-gray-200 rounded-lg p-3 md:p-4">
        <div className="flex items-center justify-between mb-3 md:hidden">
          <h3 className="text-sm font-medium text-gray-900">Filters</h3>
          <button
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className="p-2 rounded-md bg-gray-100 hover:bg-gray-200"
          >
            {isFiltersOpen ? (
              <X className="h-4 w-4 text-gray-900" />
            ) : (
              <Menu className="h-4 w-4 text-gray-900" />
            )}
          </button>
        </div>

        {/* Search Input - Always Visible */}
        <div className="mb-3 md:mb-0">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search projects..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
            />
          </div>
        </div>

        {/* Filters - Collapsible on Mobile */}
        <div className={`${isFiltersOpen ? 'block' : 'hidden'} md:block mt-3 md:mt-0`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-5 w-5 text-gray-400" />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
              >
                <option value="all" className="text-gray-900">All Categories</option>
                {categories
                  .filter(c => c.is_active)
                  .map(category => (
                    <option key={category.id} value={category.slug} className="text-gray-900">
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowDeleted(!showDeleted)}
                className={`px-3 py-2 text-sm rounded-md flex items-center ${
                  showDeleted
                    ? 'bg-gray-800 text-white'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                {showDeleted ? 'Show Active' : 'Show Deleted'}
              </button>
            </div>

            {/* Sort Options */}
            <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-4">
              <span className="text-sm text-gray-900 hidden md:block">Sort:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleSort('display_priority')}
                  className={`px-3 py-1 text-sm rounded-md flex items-center space-x-1 ${
                    sortBy === 'display_priority'
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  <span>Priority</span>
                  {sortBy === 'display_priority' && (
                    sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                <button
                  onClick={() => handleSort('created_at')}
                  className={`px-3 py-1 text-sm rounded-md flex items-center space-x-1 ${
                    sortBy === 'created_at'
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  <span>Date</span>
                  {sortBy === 'created_at' && (
                    sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Display */}
      {loading ? (
        <div className="text-center py-8 md:py-12">
          <div className="animate-spin rounded-full h-8 w-8 md:h-12 md:w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-8 md:py-12">
          <Briefcase className="h-10 w-10 md:h-12 md:w-12 text-gray-400 mx-auto mb-3 md:mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm ? 'Try adjusting your search' : 'Get started by creating your first project'}
          </p>
          <Link
            href="/admin/portfolio/new"
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Project
          </Link>
        </div>
      ) : viewMode === 'grid' ? (
        // Grid View
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredProjects.map((project) => {
            const primaryImage = project.images?.find(img => img.is_primary) || project.images?.[0];
            const imageUrl = primaryImage ? getImageUrl(primaryImage.image) : null;
            
            return (
              <div 
                key={project.id} 
                className={`bg-white border rounded-lg overflow-hidden hover:shadow-lg transition-shadow ${
                  project.is_deleted ? 'border-red-200 bg-red-50' : 
                  !project.is_active ? 'border-gray-200 bg-gray-50' : 
                  'border-gray-200'
                }`}
              >
                {/* Project Image */}
                <div className="h-40 md:h-48 bg-gray-100 relative overflow-hidden">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = `
                            <div class="w-full h-full flex flex-col items-center justify-center">
                              <ImageIcon class="h-8 w-8 md:h-12 md:w-12 text-gray-400 mb-2" />
                              <span class="text-xs text-gray-500">Image not found</span>
                            </div>
                          `;
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <ImageIcon className="h-8 w-8 md:h-12 md:w-12 text-gray-400 mb-2" />
                      <span className="text-xs text-gray-500">No image</span>
                    </div>
                  )}
                  
                  {/* Status Badges - Only show deleted, inactive, and featured */}
                  <div className="absolute top-2 left-2 flex flex-col space-y-1">
                    {project.is_deleted && (
                      <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                        Deleted
                      </span>
                    )}
                    {!project.is_active && !project.is_deleted && (
                      <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                        Inactive
                      </span>
                    )}
                    {project.is_featured && (
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded flex items-center">
                        <Star className="h-3 w-3 mr-1" />
                        Featured
                      </span>
                    )}
                  </div>
                </div>

                {/* Project Info */}
                <div className="p-4 md:p-6">
                  <div className="flex items-start justify-between mb-2 md:mb-3">
                    <h3 className="font-bold text-base md:text-lg truncate text-gray-900">{project.title}</h3>
                    <div className="flex items-center space-x-1">
                      <span className="text-xs md:text-sm font-medium bg-gray-100 text-gray-800 px-2 py-1 rounded">
                        {project.display_priority}
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4 line-clamp-2">
                    {project.description}
                  </p>

                  {/* Categories */}
                  <div className="flex flex-wrap gap-1 md:gap-2 mb-3 md:mb-4">
                    {project.categories.slice(0, 2).map(category => (
                      <span 
                        key={category.id} 
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded"
                      >
                        {category.name}
                      </span>
                    ))}
                    {project.categories.length > 2 && (
                      <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                        +{project.categories.length - 2}
                      </span>
                    )}
                  </div>

                  {/* Technologies */}
                  <div className="flex flex-wrap gap-1 md:gap-2 mb-4 md:mb-6">
                    {project.technologies?.slice(0, 3).map((tech, index) => (
                      <span 
                        key={index} 
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.technologies && project.technologies.length > 3 && (
                      <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                        +{project.technologies.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between border-t border-gray-200 pt-3 md:pt-4">
                    <div className="flex items-center space-x-3">
                      {/* View Details Button */}
                      <Link
                        href={`/admin/portfolio/${project.slug}`}
                        className="text-gray-700 hover:text-black flex items-center space-x-1 text-sm"
                        title="View Details"
                      >
                        <ViewIcon className="h-4 w-4" />
                        <span className="hidden md:inline">Details</span>
                      </Link>
                      
                      {/* Edit Button */}
                      <Link
                        href={`/admin/portfolio/${project.slug}/edit`}
                        className="text-blue-600 hover:text-blue-900 flex items-center space-x-1 text-sm"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                        <span className="hidden md:inline">Edit</span>
                      </Link>
                      
                      {/* Delete/Restore Button */}
                      {project.is_deleted ? (
                        <button
                          onClick={() => handleRestoreProject(project.slug, project.title)}
                          className="text-green-600 hover:text-green-900 flex items-center space-x-1 text-sm"
                          title="Restore"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                          </svg>
                          <span className="hidden md:inline">Restore</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDeleteProject(project.slug, project.title)}
                          className="text-red-600 hover:text-red-900 flex items-center space-x-1 text-sm"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="hidden md:inline">Delete</span>
                        </button>
                      )}
                    </div>
                    
                    {/* External Links */}
                    <div className="flex items-center space-x-2">
                      {project.project_url && (
                        <a
                          href={project.project_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-600 hover:text-black"
                          title="View Live"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-600 hover:text-black"
                          title="View on GitHub"
                        >
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // List View - Responsive
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="pl-4 pr-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedProjects.length === filteredProjects.length && filteredProjects.length > 0}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                    />
                  </th>
                  <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Project
                  </th>
                  <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider hidden md:table-cell">
                    Categories
                  </th>
                  <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider hidden md:table-cell">
                    Priority
                  </th>
                  <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider hidden lg:table-cell">
                    Created
                  </th>
                  <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProjects.map((project) => {
                  const primaryImage = project.images?.find(img => img.is_primary) || project.images?.[0];
                  const imageUrl = primaryImage ? getImageUrl(primaryImage.image) : null;
                  
                  return (
                    <tr key={project.id} className={`hover:bg-gray-50 ${project.is_deleted ? 'bg-red-50' : ''}`}>
                      <td className="pl-4 pr-3 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedProjects.includes(project.id)}
                          onChange={() => toggleSelectProject(project.id)}
                          className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex items-center">
                          <div className="h-8 w-8 md:h-10 md:w-10 flex-shrink-0 bg-gray-100 rounded-lg flex items-center justify-center">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={project.title}
                                className="h-8 w-8 md:h-10 md:w-10 object-cover rounded-lg"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const parent = target.parentElement;
                                  if (parent) {
                                    parent.innerHTML = `
                                      <div class="w-full h-full flex items-center justify-center">
                                        <Briefcase class="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
                                      </div>
                                    `;
                                  }
                                }}
                              />
                            ) : (
                              <Briefcase className="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
                            )}
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900 flex items-center">
                              {project.title}
                              {project.is_featured && (
                                <Star className="h-3 w-3 md:h-4 md:w-4 text-yellow-500 ml-2" />
                              )}
                            </div>
                            <div className="text-xs text-gray-500 truncate max-w-[150px] md:max-w-xs">
                              {project.description.substring(0, 50)}...
                            </div>
                            <div className="md:hidden text-xs text-gray-500 mt-1">
                              Priority: {project.display_priority}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {project.categories.slice(0, 2).map(category => (
                            <span 
                              key={category.id} 
                              className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded"
                            >
                              {category.name}
                            </span>
                          ))}
                          {project.categories.length > 2 && (
                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                              +{project.categories.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          {project.is_deleted ? (
                            <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                              Deleted
                            </span>
                          ) : (
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              project.is_active
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {project.is_active ? 'Active' : 'Inactive'}
                            </span>
                          )}
                          {project.is_featured && (
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 hidden md:table-cell">
                        {project.display_priority}
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500 hidden lg:table-cell">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-gray-400 hidden md:block" />
                          {new Date(project.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          {/* View Details Button */}
                          <Link
                            href={`/admin/portfolio/${project.slug}`}
                            className="text-gray-700 hover:text-black"
                            title="View Details"
                          >
                            <ViewIcon className="h-4 w-4" />
                          </Link>
                          
                          {/* Edit Button */}
                          <Link
                            href={`/admin/portfolio/${project.slug}/edit`}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          
                          {/* Delete/Restore Button */}
                          {project.is_deleted ? (
                            <button
                              onClick={() => handleRestoreProject(project.slug, project.title)}
                              className="text-green-600 hover:text-green-900"
                              title="Restore"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                              </svg>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleDeleteProject(project.slug, project.title)}
                              className="text-red-600 hover:text-red-900"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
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

      {/* Stats - Responsive */}
      <div className="mt-6 md:mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Total Projects</p>
              <p className="text-xl md:text-3xl font-bold mt-1 md:mt-2 text-gray-900">{projects.length}</p>
            </div>
            <Briefcase className="h-6 w-6 md:h-8 md:w-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Active</p>
              <p className="text-xl md:text-3xl font-bold mt-1 md:mt-2 text-gray-900">
                {projects.filter(p => p.is_active && !p.is_deleted).length}
              </p>
            </div>
            <Eye className="h-6 w-6 md:h-8 md:w-8 text-green-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Featured</p>
              <p className="text-xl md:text-3xl font-bold mt-1 md:mt-2 text-gray-900">
                {projects.filter(p => p.is_featured).length}
              </p>
            </div>
            <Star className="h-6 w-6 md:h-8 md:w-8 text-yellow-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-900">Deleted</p>
              <p className="text-xl md:text-3xl font-bold mt-1 md:mt-2 text-gray-900">
                {projects.filter(p => p.is_deleted).length}
              </p>
            </div>
            <Trash2 className="h-6 w-6 md:h-8 md:w-8 text-red-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

