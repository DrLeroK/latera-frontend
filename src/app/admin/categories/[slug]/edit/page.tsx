// src/app/admin/categories/[slug]/edit/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { portfolioApi } from '@/lib/api';
import type { Category } from '@/lib/types';
import { ArrowLeft, Save, Folder, AlertCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

// Delete Confirmation Component
interface DeleteConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  categoryName: string;
  hasProjects: boolean;
}

function DeleteConfirmation({ isOpen, onClose, onConfirm, categoryName, hasProjects }: DeleteConfirmationProps) {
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
                <p className="text-sm text-gray-600 mb-3">
                  Are you sure you want to delete <span className="font-semibold">"{categoryName}"</span>? 
                  This action cannot be undone.
                </p>
                {hasProjects && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-700 font-medium">
                      ⚠️ Warning: This category has projects assigned to it!
                    </p>
                    <p className="text-sm text-red-600 mt-1">
                      Deleting this category will remove it from all associated projects.
                    </p>
                  </div>
                )}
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
              Delete Category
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

export default function EditCategoryPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [category, setCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    display_order: 0,
    is_active: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [originalData, setOriginalData] = useState<typeof formData | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    name: string;
  }>({
    isOpen: false,
    name: '',
  });

  useEffect(() => {
    fetchCategory();
  }, [slug]);

  const fetchCategory = async () => {
    try {
      setLoading(true);
      const response = await portfolioApi.getCategories();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const foundCategory = data.find(c => c.slug === slug);
        
        if (foundCategory) {
          setCategory(foundCategory);
          const initialData = {
            name: foundCategory.name,
            display_order: foundCategory.display_order,
            is_active: foundCategory.is_active,
          };
          setFormData(initialData);
          setOriginalData(initialData);
        } else {
          toast.error('Category not found');
          router.push('/admin/categories');
        }
      } else if (response.error) {
        toast.error(response.error);
        router.push('/admin/categories');
      }
    } catch (error) {
      console.error('Error fetching category:', error);
      toast.error('Failed to load category');
      router.push('/admin/categories');
    } finally {
      setLoading(false);
    }
  };

  const hasChanges = () => {
    if (!originalData) return false;
    return Object.keys(formData).some(key => 
      formData[key as keyof typeof formData] !== originalData[key as keyof typeof originalData]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (formData.display_order < 0) {
      newErrors.display_order = 'Display order must be 0 or greater';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    
    try {
      const response = await portfolioApi.updateCategory(slug, formData);
      
      if (response.data) {
        toast.success('Category updated successfully!');
        setOriginalData(formData);
        // Update local category data
        setCategory(prev => prev ? { ...prev, ...response.data } : null);
      } else if (response.errors) {
        // Handle API validation errors
        const apiErrors: Record<string, string> = {};
        Object.entries(response.errors).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            apiErrors[field] = messages[0];
          }
        });
        setErrors(apiErrors);
        toast.error('Please fix the errors below');
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error updating category:', error);
      toast.error('Failed to update category');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked 
              : type === 'number' ? parseInt(value) || 0 
              : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleDeleteCategory = async () => {
    try {
      const response = await portfolioApi.deleteCategory(slug);
      
      if (response.status === 204 || response.status === 200) {
        toast.success('Category deleted successfully');
        router.push('/admin/categories');
      } else if (response.error) {
        toast.error(response.error || 'Failed to delete category');
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Failed to delete category');
    }
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-8"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Category not found</h3>
          <p className="text-gray-600 mb-4">The category you're looking for doesn't exist.</p>
          <Link
            href="/admin/categories"
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Categories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, name: '' })}
        onConfirm={handleDeleteCategory}
        categoryName={deleteModal.name}
        hasProjects={(category.project_count || 0) > 0}
      />

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/admin/categories"
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Categories
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Edit Category</h1>
            <p className="text-gray-600 mt-2">
              Update category details
              <span className="ml-2 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded">
                {category.slug}
              </span>
            </p>
          </div>
          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Folder className="h-6 w-6 text-gray-600" />
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        {hasChanges() && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">Unsaved Changes</h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>You have unsaved changes. Don't forget to save your changes.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Name Field */}
          <div className="mb-6">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Category Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`block w-full px-3 py-2 border ${
                errors.name ? 'border-red-300' : 'border-gray-300'
              } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
              placeholder="e.g., Web Development, Mobile Apps"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
            <p className="mt-1 text-sm text-gray-500">
              Changing the name will automatically update the slug.
            </p>
          </div>

          {/* Display Order */}
          <div className="mb-6">
            <label htmlFor="display_order" className="block text-sm font-medium text-gray-700 mb-2">
              Display Order
            </label>
            <input
              type="number"
              id="display_order"
              name="display_order"
              value={formData.display_order}
              onChange={handleChange}
              min="0"
              className={`block w-full px-3 py-2 border ${
                errors.display_order ? 'border-red-300' : 'border-gray-300'
              } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
            />
            {errors.display_order && (
              <p className="mt-1 text-sm text-red-600">{errors.display_order}</p>
            )}
            <p className="mt-1 text-sm text-gray-500">
              Higher numbers appear first. Current order: {category.display_order}
            </p>
          </div>

          {/* Status */}
          <div className="mb-8">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_active"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
              />
              <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                Active Category
              </label>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              {formData.is_active 
                ? 'This category is currently visible on the website.'
                : 'This category is hidden from the public site.'}
            </p>
          </div>

          {/* Category Info */}
          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-sm mb-3 text-gray-700">Category Information</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Slug:</span>
                <span className="ml-2 font-medium text-gray-900">{category.slug}</span>
              </div>
              <div>
                <span className="text-gray-500">Created:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {new Date(category.created_at).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Last Updated:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {new Date(category.updated_at).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Projects:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {category.project_count || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-between space-x-4 pt-6 border-t border-gray-200">
            <div className="flex space-x-4">
              <Link
                href="/admin/categories"
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              >
                Cancel
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (originalData) {
                    setFormData(originalData);
                    setErrors({});
                  }
                }}
                disabled={!hasChanges()}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset Changes
              </button>
            </div>
            <button
              type="submit"
              disabled={saving || !hasChanges()}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="mt-8 border border-red-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 bg-red-50 border-b border-red-200">
          <h3 className="text-lg font-medium text-red-800">Danger Zone</h3>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Delete Category</h4>
              <p className="text-sm text-gray-600 mt-1">
                Once deleted, this category cannot be recovered. 
                {(category.project_count || 0) > 0 && (
                  <span className="text-red-600 font-medium">
                    {' '}Note: This category has {(category.project_count || 0)} project(s) assigned to it.
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={() => setDeleteModal({
                isOpen: true,
                name: category.name,
              })}
              className="px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              Delete Category
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
