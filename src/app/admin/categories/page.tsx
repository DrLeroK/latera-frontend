// src/app/admin/categories/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { portfolioApi } from '@/lib/api';
import type { Category } from '@/lib/types';
import { 
  Folder, 
  Edit, 
  Trash2, 
  Plus, 
  Search, 
  Filter,
  ChevronUp,
  ChevronDown,
  Menu,
  X,
  Grid,
  List
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

// Delete Confirmation Component
interface DeleteConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  categoryName: string;
}

function DeleteConfirmation({ isOpen, onClose, onConfirm, categoryName }: DeleteConfirmationProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        {/* Modal */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen"></span>
        &#8203;
        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div className="sm:flex sm:items-start">
            <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Delete Category
              </h3>
              <div className="mt-2">
                <p className="text-sm text-gray-600">
                  Are you sure you want to delete <span className="font-semibold">"{categoryName}"</span>? 
                  This action cannot be undone.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black sm:mt-0 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [showInactive, setShowInactive] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'display_order' | 'created_at'>('display_order');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: number | null;
    name: string;
  }>({
    isOpen: false,
    id: null,
    name: '',
  });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    recent: 0,
  });
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await portfolioApi.getCategories();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        setCategories(data);
        
        // Calculate real stats
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        const activeCount = data.filter(c => c.is_active).length;
        const inactiveCount = data.filter(c => !c.is_active).length;
        const recentCount = data.filter(c => new Date(c.created_at) > sevenDaysAgo).length;
        
        setStats({
          total: data.length,
          active: activeCount,
          inactive: inactiveCount,
          recent: recentCount,
        });
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    try {
      const category = categories.find(c => c.id === id);
      if (!category) return;

      const response = await portfolioApi.deleteCategory(category.slug);
      
      if (response.status === 204 || response.status === 200) {
        toast.success(`Category "${name}" deleted successfully`);
        setCategories(categories.filter(c => c.id !== id));
        
        // Update stats after deletion
        setStats(prev => ({
          ...prev,
          total: prev.total - 1,
          active: prev.active - (category.is_active ? 1 : 0),
          inactive: prev.inactive - (!category.is_active ? 1 : 0),
        }));
      } else {
        toast.error(response.error || 'Failed to delete category');
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Failed to delete category');
    }
  };

  const handleBulkAction = async (action: 'activate' | 'deactivate' | 'delete') => {
    if (selectedCategories.length === 0) {
      toast.error('No categories selected');
      return;
    }

    if (action === 'delete') {
      if (selectedCategories.length > 0) {
        const categoryNames = selectedCategories
          .map(id => categories.find(c => c.id === id)?.name)
          .filter(Boolean)
          .join(', ');
        
        if (!confirm(`Are you sure you want to delete ${selectedCategories.length} category(ies): ${categoryNames}?`)) {
          return;
        }
      }
    }

    try {
      for (const id of selectedCategories) {
        const category = categories.find(c => c.id === id);
        if (!category) continue;

        switch (action) {
          case 'activate':
          case 'deactivate':
            await portfolioApi.updateCategory(category.slug, {
              ...category,
              is_active: action === 'activate'
            });
            break;
          case 'delete':
            await portfolioApi.deleteCategory(category.slug);
            break;
        }
      }

      toast.success(`Bulk ${action} completed successfully`);
      setSelectedCategories([]);
      fetchCategories();
    } catch (error) {
      console.error(`Error in bulk ${action}:`, error);
      toast.error(`Failed to ${action} categories`);
    }
  };

  const toggleSelectAll = () => {
    if (selectedCategories.length === filteredCategories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(filteredCategories.map(c => c.id));
    }
  };

  const toggleSelectCategory = (id: number) => {
    setSelectedCategories(prev =>
      prev.includes(id)
        ? prev.filter(categoryId => categoryId !== id)
        : [...prev, id]
    );
  };

  const handleSort = (field: 'name' | 'display_order' | 'created_at') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const filteredCategories = categories
    .filter(category => 
      (showInactive ? true : category.is_active) &&
      (searchTerm === '' || 
       category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
       category.slug.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'display_order':
          comparison = a.display_order - b.display_order;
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
    <div className="px-4 sm:px-6 py-4 sm:py-6">
      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
        onConfirm={() => {
          if (deleteModal.id) {
            handleDeleteCategory(deleteModal.id, deleteModal.name);
          }
        }}
        categoryName={deleteModal.name}
      />

      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
            <p className="text-gray-600 mt-1 text-sm">Manage portfolio categories</p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* View Mode Toggle - Mobile Only */}
            <div className="flex items-center sm:hidden">
              <button
                onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
                className="p-2 rounded-md bg-gray-100 hover:bg-gray-200"
                title={`Switch to ${viewMode === 'list' ? 'grid' : 'list'} view`}
              >
                {viewMode === 'list' ? (
                  <Grid className="h-4 w-4 text-gray-600" />
                ) : (
                  <List className="h-4 w-4 text-gray-600" />
                )}
              </button>
            </div>
            <Link
              href="/admin/categories/new"
              className="inline-flex items-center px-3 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Plus className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden xs:inline">New Category</span>
              <span className="xs:hidden">New</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedCategories.length > 0 && (
        <div className="mb-4 sm:mb-6 bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-3">
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-sm font-medium text-gray-700">
                {selectedCategories.length} selected
              </span>
              <div className="flex flex-wrap gap-1 xs:gap-2">
                <button
                  onClick={() => handleBulkAction('activate')}
                  className="text-xs xs:text-sm text-green-600 hover:text-green-800 px-2 py-1 bg-green-50 hover:bg-green-100 rounded"
                >
                  Activate
                </button>
                <button
                  onClick={() => handleBulkAction('deactivate')}
                  className="text-xs xs:text-sm text-yellow-600 hover:text-yellow-800 px-2 py-1 bg-yellow-50 hover:bg-yellow-100 rounded"
                >
                  Deactivate
                </button>
                <button
                  onClick={() => handleBulkAction('delete')}
                  className="text-xs xs:text-sm text-red-600 hover:text-red-800 px-2 py-1 bg-red-50 hover:bg-red-100 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
            <button
              onClick={() => setSelectedCategories([])}
              className="text-xs xs:text-sm text-gray-600 hover:text-gray-800 self-start xs:self-center mt-1 xs:mt-0"
            >
              Clear selection
            </button>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-4 sm:mb-6 bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          {/* Search Input */}
          <div className="w-full sm:w-auto sm:flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search categories..."
                className="block w-full pl-9 sm:pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black text-sm sm:text-sm text-gray-900"
              />
            </div>
          </div>

          {/* Filter Toggle for Mobile */}
          <div className="flex items-center justify-between sm:hidden">
            <button
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              className="flex items-center px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {isFiltersOpen ? (
                <ChevronUp className="h-4 w-4 ml-2" />
              ) : (
                <ChevronDown className="h-4 w-4 ml-2" />
              )}
            </button>
          </div>

          {/* Filters - Desktop & Mobile when open */}
          <div className={`${isFiltersOpen ? 'block' : 'hidden'} sm:flex sm:items-center space-y-3 sm:space-y-0 sm:space-x-3`}>
            <button
              onClick={() => setShowInactive(!showInactive)}
              className={`px-3 py-2 text-sm rounded-md w-full sm:w-auto ${
                showInactive
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {showInactive ? 'Show Active' : 'Show All'}
            </button>
            
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
              <span className="text-sm text-gray-600 hidden sm:block">Sort:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleSort('display_order')}
                  className={`px-3 py-1 text-xs sm:text-sm rounded-md flex items-center space-x-1 ${
                    sortBy === 'display_order'
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>Order</span>
                  {sortBy === 'display_order' && (
                    sortOrder === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                  )}
                </button>
                <button
                  onClick={() => handleSort('name')}
                  className={`px-3 py-1 text-xs sm:text-sm rounded-md flex items-center space-x-1 ${
                    sortBy === 'name'
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>Name</span>
                  {sortBy === 'name' && (
                    sortOrder === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Table/Grid */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-6 sm:p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-6 sm:p-8 text-center">
            <Folder className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-1 sm:mb-2">No categories found</h3>
            <p className="text-sm text-gray-600 mb-3 sm:mb-4">
              {searchTerm ? 'Try adjusting your search' : 'Get started by creating a new category'}
            </p>
            <Link
              href="/admin/categories/new"
              className="inline-flex items-center px-3 sm:px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors text-sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Link>
          </div>
        ) : viewMode === 'grid' ? (
          // Grid View for Mobile
          <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {filteredCategories.map((category) => (
              <div key={category.id} className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                      <Folder className={`h-4 w-4 ${category.is_active ? 'text-gray-600' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 truncate max-w-[120px] sm:max-w-[150px]">
                        {category.name}
                      </h3>
                      <p className="text-xs text-gray-500">{category.slug}</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.id)}
                    onChange={() => toggleSelectCategory(category.id)}
                    className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                  />
                </div>
                
                <div className="space-y-2 mb-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Order:</span>
                    <span className="font-medium">{category.display_order}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Status:</span>
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      category.is_active
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {category.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Created:</span>
                    <span className="text-gray-900">{new Date(category.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-100">
                  <Link
                    href={`/admin/categories/${category.slug}/edit`}
                    className="text-blue-600 hover:text-blue-900 p-1"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => setDeleteModal({
                      isOpen: true,
                      id: category.id,
                      name: category.name,
                    })}
                    className="text-red-600 hover:text-red-900 p-1"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Table View (default)
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="pl-3 pr-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedCategories.length === filteredCategories.length && filteredCategories.length > 0}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                    />
                  </th>
                  <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                    Order
                  </th>
                  <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                    Created
                  </th>
                  <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCategories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="pl-3 pr-2 py-3 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category.id)}
                        onChange={() => toggleSelectCategory(category.id)}
                        className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex items-center">
                        <div className="h-8 w-8 flex-shrink-0 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Folder className={`h-4 w-4 ${category.is_active ? 'text-gray-600' : 'text-gray-400'}`} />
                        </div>
                        <div className="ml-2 min-w-0">
                          <div className="text-sm font-medium text-gray-900 truncate max-w-[120px] sm:max-w-[200px]">
                            {category.name}
                          </div>
                          <div className="text-xs text-gray-500 truncate max-w-[120px] sm:max-w-[200px]">
                            {category.slug}
                          </div>
                          <div className="sm:hidden text-xs text-gray-500 mt-1">
                            Order: {category.display_order}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-900 hidden sm:table-cell">
                      {category.display_order}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        category.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {category.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
                      {new Date(category.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <Link
                          href={`/admin/categories/${category.slug}/edit`}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteModal({
                            isOpen: true,
                            id: category.id,
                            name: category.name,
                          })}
                          className="text-red-600 hover:text-red-900 p-1"
                          title="Delete"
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
        )}
      </div>

      {/* Stats */}
      <div className="mt-6 sm:mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-600">Total</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold mt-1 text-gray-900">{stats.total}</p>
            </div>
            <Folder className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-600">Active</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold mt-1 text-gray-900">
                {stats.active}
              </p>
            </div>
            <div className="h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-green-100 flex items-center justify-center">
              <div className="h-2 w-2 sm:h-3 sm:w-3 rounded-full bg-green-500"></div>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-600">Inactive</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold mt-1 text-gray-900">
                {stats.inactive}
              </p>
            </div>
            <div className="h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-gray-100 flex items-center justify-center">
              <div className="h-2 w-2 sm:h-3 sm:w-3 rounded-full bg-gray-400"></div>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-600">Recent</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold mt-1 text-gray-900">
                {stats.recent}
              </p>
            </div>
            <Plus className="h-5 w-5 sm:h-6 sm:w-6 text-blue-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

