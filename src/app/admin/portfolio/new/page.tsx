// src/app/admin/portfolio/new/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { portfolioApi } from '@/lib/api';
import type { Category } from '@/lib/types';
import { 
  ArrowLeft, 
  Save, 
  Briefcase, 
  Upload, 
  X, 
  Link as LinkIcon,
  Github,
  Star,
  Eye,
  Plus,
  Trash2,
  Image as ImageIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function NewPortfolioPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    technology_list: '',
    display_priority: 0,
    is_featured: false,
    is_active: true,
    project_url: '',
    github_url: '',
    categories_ids: [] as number[],
  });
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await portfolioApi.getCategories();
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        setCategories(data.filter(c => c.is_active));
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validate file types and size
    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
      
      if (!isValidType) {
        toast.error(`${file.name}: Invalid file type. Use JPEG, PNG, WebP, or GIF.`);
        return false;
      }
      if (!isValidSize) {
        toast.error(`${file.name}: File too large. Max 5MB.`);
        return false;
      }
      return true;
    });

    // Create previews
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });

    setImages(prev => [...prev, ...validFiles]);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.technology_list.trim()) newErrors.technology_list = 'Technologies are required';
    if (formData.categories_ids.length === 0) newErrors.categories_ids = 'Select at least one category';
    if (formData.display_priority < 0) newErrors.display_priority = 'Priority must be 0 or greater';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the errors below');
      return;
    }

    setLoading(true);
    
    try {
      const formDataToSend = new FormData();
      
      // Append all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'categories_ids' && Array.isArray(value)) {
          value.forEach(id => formDataToSend.append('categories_ids', id.toString()));
        } else {
          formDataToSend.append(key, value.toString());
        }
      });
      
      // Append images
      images.forEach(image => {
        formDataToSend.append('uploaded_images', image);
      });

      const response = await portfolioApi.createProject(formDataToSend);
      
      if (response.status === 201) {
        toast.success('Project created successfully!');
        router.push('/admin/portfolio');
      } else if (response.errors) {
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
      console.error('Error creating project:', error);
      toast.error('Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked 
              : type === 'number' ? parseInt(value) || 0 
              : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleCategoryChange = (categoryId: number) => {
    setFormData(prev => {
      const newCategories = prev.categories_ids.includes(categoryId)
        ? prev.categories_ids.filter(id => id !== categoryId)
        : [...prev.categories_ids, categoryId];
      
      return { ...prev, categories_ids: newCategories };
    });
    
    if (errors.categories_ids) {
      setErrors(prev => ({ ...prev, categories_ids: '' }));
    }
  };

  const handleTechnologiesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, technology_list: value }));
    
    if (errors.technology_list) {
      setErrors(prev => ({ ...prev, technology_list: '' }));
    }
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/admin/portfolio"
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Portfolio
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Create New Project</h1>
            <p className="text-gray-600 mt-2">Add a new portfolio project</p>
          </div>
          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Briefcase className="h-6 w-6 text-gray-600" />
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          {/* Basic Information */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
            
            {/* Title */}
            <div className="mb-6">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Project Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`block w-full px-3 py-2 border ${
                  errors.title ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
                placeholder="e.g., E-commerce Website"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div className="mb-6">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className={`block w-full px-3 py-2 border ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
                placeholder="Describe your project..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Describe the project, features, and your role in it.
              </p>
            </div>

            {/* Technologies */}
            <div className="mb-6">
              <label htmlFor="technology_list" className="block text-sm font-medium text-gray-700 mb-2">
                Technologies Used *
              </label>
              <textarea
                id="technology_list"
                name="technology_list"
                value={formData.technology_list}
                onChange={handleTechnologiesChange}
                rows={2}
                className={`block w-full px-3 py-2 border ${
                  errors.technology_list ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
                placeholder="e.g., React, Django, PostgreSQL, Tailwind CSS"
              />
              {errors.technology_list && (
                <p className="mt-1 text-sm text-red-600">{errors.technology_list}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Enter technologies separated by commas.
              </p>
            </div>
          </div>

          {/* Categories */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Categories *</h3>
            {errors.categories_ids && (
              <p className="text-sm text-red-600 mb-3">{errors.categories_ids}</p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {categories.map(category => (
                <div key={category.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`category-${category.id}`}
                    checked={formData.categories_ids.includes(category.id)}
                    onChange={() => handleCategoryChange(category.id)}
                    className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                  />
                  <label htmlFor={`category-${category.id}`} className="ml-2 block text-sm text-gray-900">
                    {category.name}
                  </label>
                </div>
              ))}
            </div>
            {categories.length === 0 && (
              <p className="text-sm text-gray-500 mt-2">
                No categories available. <Link href="/admin/categories/new" className="text-black hover:underline">Create a category first</Link>.
              </p>
            )}
          </div>

          {/* Images */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Project Images</h3>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-600 mb-4">
                Upload project screenshots (JPEG, PNG, WebP, GIF)
              </p>
              <input
                type="file"
                id="images"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <label
                htmlFor="images"
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black cursor-pointer"
              >
                <Upload className="h-4 w-4 mr-2" />
                Choose Images
              </label>
              <p className="text-xs text-gray-500 mt-3">Maximum 5MB per image</p>
            </div>

            {/* Image Previews */}
            {imagePreviews.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Selected Images ({images.length})</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <div className="w-full h-32 bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              parent.innerHTML = `
                                <div class="w-full h-full flex items-center justify-center bg-gray-200">
                                  <ImageIcon class="h-8 w-8 text-gray-400" />
                                </div>
                              `;
                            }
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <div className="text-xs text-gray-500 mt-1 truncate">
                        {images[index].name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Project Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Display Priority */}
              <div>
                <label htmlFor="display_priority" className="block text-sm font-medium text-gray-700 mb-2">
                  Display Priority
                </label>
                <input
                  type="number"
                  id="display_priority"
                  name="display_priority"
                  value={formData.display_priority}
                  onChange={handleChange}
                  min="0"
                  className={`block w-full px-3 py-2 border ${
                    errors.display_priority ? 'border-red-300' : 'border-gray-300'
                  } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
                />
                {errors.display_priority && (
                  <p className="mt-1 text-sm text-red-600">{errors.display_priority}</p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  Higher numbers appear first.
                </p>
              </div>

              {/* Links */}
              <div>
                <label htmlFor="project_url" className="block text-sm font-medium text-gray-700 mb-2">
                  Live URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LinkIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="url"
                    id="project_url"
                    name="project_url"
                    value={formData.project_url}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
                    placeholder="https://example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="github_url" className="block text-sm font-medium text-gray-700 mb-2">
                  GitHub URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Github className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="url"
                    id="github_url"
                    name="github_url"
                    value={formData.github_url}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
                    placeholder="https://github.com/username/project"
                  />
                </div>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="mt-6 space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_featured"
                  name="is_featured"
                  checked={formData.is_featured}
                  onChange={handleChange}
                  className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                />
                <label htmlFor="is_featured" className="ml-2 flex items-center text-sm text-gray-900">
                  <Star className="h-4 w-4 mr-1 text-yellow-500" />
                  Featured Project
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                />
                <label htmlFor="is_active" className="ml-2 flex items-center text-sm text-gray-900">
                  <Eye className="h-4 w-4 mr-1 text-green-500" />
                  Active (Visible on site)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-between">
          <Link
            href="/admin/portfolio"
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Create Project
              </>
            )}
          </button>
        </div>
      </form>

      {/* Help Section */}
      <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Tips for Great Portfolio Projects</h3>
        <ul className="space-y-3 text-sm text-gray-600">
          <li className="flex items-start">
            <Plus className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Use high-quality, relevant images that showcase your work</span>
          </li>
          <li className="flex items-start">
            <Plus className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Write clear, concise descriptions highlighting key features and your contributions</span>
          </li>
          <li className="flex items-start">
            <Plus className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Include all relevant technologies used in the project</span>
          </li>
          <li className="flex items-start">
            <Plus className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Add live URLs and GitHub links when available</span>
          </li>
          <li className="flex items-start">
            <Plus className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Assign appropriate categories to help visitors find your work</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
