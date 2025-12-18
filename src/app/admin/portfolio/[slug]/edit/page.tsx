// src/app/admin/portfolio/[slug]/edit/page.tsx

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { portfolioApi } from '@/lib/api';
import type { PortfolioProject, Category } from '@/lib/types';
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
  AlertCircle,
  Image as ImageIcon,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function EditPortfolioPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [project, setProject] = useState<PortfolioProject | null>(null);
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
  const [imagesToDelete, setImagesToDelete] = useState<number[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [originalData, setOriginalData] = useState<typeof formData | null>(null);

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

  useEffect(() => {
    fetchProject();
    fetchCategories();
  }, [slug]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await portfolioApi.getProjects();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const foundProject = data.find(p => p.slug === slug);
        
        if (foundProject) {
          setProject(foundProject);
          const initialData = {
            title: foundProject.title,
            description: foundProject.description,
            technology_list: foundProject.technology_list,
            display_priority: foundProject.display_priority,
            is_featured: foundProject.is_featured,
            is_active: foundProject.is_active,
            project_url: foundProject.project_url || '',
            github_url: foundProject.github_url || '',
            categories_ids: foundProject.categories.map(c => c.id),
          };
          setFormData(initialData);
          setOriginalData(initialData);
        } else {
          toast.error('Project not found');
          router.push('/admin/portfolio');
        }
      } else if (response.error) {
        toast.error(response.error);
        router.push('/admin/portfolio');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('Failed to load project');
      router.push('/admin/portfolio');
    } finally {
      setLoading(false);
    }
  };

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
    
    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024;
      
      if (!isValidType) {
        toast.error(`${file.name}: Invalid file type`);
        return false;
      }
      if (!isValidSize) {
        toast.error(`${file.name}: File too large. Max 5MB.`);
        return false;
      }
      return true;
    });

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });

    setImages(prev => [...prev, ...validFiles]);
  };

  const removeNewImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const markImageForDeletion = (imageId: number) => {
    setImagesToDelete(prev => [...prev, imageId]);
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

    setSaving(true);
    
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
      
      // Append new images
      images.forEach(image => {
        formDataToSend.append('uploaded_images', image);
      });
      
      // Append images to delete
      imagesToDelete.forEach(id => {
        formDataToSend.append('images_to_delete', id.toString());
      });

      const response = await portfolioApi.updateProject(slug, formDataToSend);
      
      if (response.data) {
        toast.success('Project updated successfully!');
        setOriginalData(formData);
        fetchProject(); // Refresh project data
        setImages([]);
        setImagePreviews([]);
        setImagesToDelete([]);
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
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    } finally {
      setSaving(false);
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

  const hasChanges = () => {
    if (!originalData) return false;
    return Object.keys(formData).some(key => 
      JSON.stringify(formData[key as keyof typeof formData]) !== 
      JSON.stringify(originalData[key as keyof typeof originalData])
    ) || images.length > 0 || imagesToDelete.length > 0;
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-8"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Project not found</h3>
          <p className="text-gray-600 mb-4">The project you're looking for doesn't exist.</p>
          <Link
            href="/admin/portfolio"
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Portfolio
          </Link>
        </div>
      </div>
    );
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
            <h1 className="text-3xl font-bold text-gray-900">Edit Project</h1>
            <p className="text-gray-600 mt-2">
              Update project details
              <span className="ml-2 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded">
                {project.slug}
              </span>
            </p>
          </div>
          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Briefcase className="h-6 w-6 text-gray-600" />
          </div>
        </div>
      </div>

      {/* Unsaved Changes Warning */}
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
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
              )}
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
                onChange={handleChange}
                rows={2}
                className={`block w-full px-3 py-2 border ${
                  errors.technology_list ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
              />
              {errors.technology_list && (
                <p className="mt-1 text-sm text-red-600">{errors.technology_list}</p>
              )}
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
          </div>

          {/* Images */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Project Images</h3>
            
            {/* Existing Images */}
            {project.images && project.images.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Current Images ({project.images.filter(img => !imagesToDelete.includes(img.id)).length})
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {project.images.map(image => {
                    if (imagesToDelete.includes(image.id)) return null;
                    
                    const imageUrl = getImageUrl(image.image);
                    
                    return (
                      <div key={image.id} className="relative group">
                        <div className="w-full h-32 bg-gray-100 rounded-lg overflow-hidden">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={image.alt_text || project.title}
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
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-200">
                              <ImageIcon className="h-8 w-8 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => markImageForDeletion(image.id)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        {image.is_primary && (
                          <span className="absolute top-2 left-2 px-2 py-1 text-xs font-medium bg-blue-500 text-white rounded">
                            Primary
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* New Images Upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-600 mb-4">
                Upload additional images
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
                Add Images
              </label>
            </div>

            {/* New Image Previews */}
            {imagePreviews.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">New Images ({images.length})</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <div className="w-full h-32 bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={preview}
                          alt={`New preview ${index + 1}`}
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
                        onClick={() => removeNewImage(index)}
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
        <div className="flex items-center justify-between mb-8">
          <div className="flex space-x-4">
            <Link
              href="/admin/portfolio"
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
                  setImages([]);
                  setImagePreviews([]);
                  setImagesToDelete([]);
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

      {/* Project Info & Danger Zone */}
      <div className="space-y-8">
        {/* Project Information */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Project Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Details</h4>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Slug:</dt>
                  <dd className="text-sm font-medium text-gray-900">{project.slug}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Created:</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {new Date(project.created_at).toLocaleDateString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Last Updated:</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {new Date(project.updated_at).toLocaleDateString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Status:</dt>
                  <dd>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      project.is_deleted ? 'bg-red-100 text-red-800' :
                      project.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {project.is_deleted ? 'Deleted' : project.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Statistics</h4>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Categories:</dt>
                  <dd className="text-sm font-medium text-gray-900">{project.categories.length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Images:</dt>
                  <dd className="text-sm font-medium text-gray-900">{project.images.length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Technologies:</dt>
                  <dd className="text-sm font-medium text-gray-900">{project.technologies?.length || 0}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Priority:</dt>
                  <dd className="text-sm font-medium text-gray-900">{project.display_priority}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="border border-red-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 bg-red-50 border-b border-red-200">
            <h3 className="text-lg font-medium text-red-800">Danger Zone</h3>
          </div>
          <div className="p-6">
            {/* Delete/Restore */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-medium text-gray-900">
                  {project.is_deleted ? 'Restore Project' : 'Delete Project'}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  {project.is_deleted 
                    ? 'Restore this project to make it visible again.'
                    : 'Once deleted, this project will be moved to trash.'}
                </p>
              </div>
              {project.is_deleted ? (
                <button
                  onClick={async () => {
                    try {
                      const response = await portfolioApi.restoreProject(project.slug);
                      if (response.status === 200) {
                        toast.success('Project restored successfully');
                        router.push('/admin/portfolio');
                      }
                    } catch (error) {
                      toast.error('Failed to restore project');
                    }
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  Restore Project
                </button>
              ) : (
                <button
                  onClick={async () => {
                    if (!confirm(`Are you sure you want to delete "${project.title}"?`)) {
                      return;
                    }
                    try {
                      await portfolioApi.deleteProject(project.slug);
                      toast.success('Project deleted successfully');
                      router.push('/admin/portfolio');
                    } catch (error) {
                      toast.error('Failed to delete project');
                    }
                  }}
                  className="px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  Move to Trash
                </button>
              )}
            </div>

            {/* Permanent Delete (if deleted) */}
            {project.is_deleted && (
              <div className="flex items-center justify-between pt-4 border-t border-red-100">
                <div>
                  <h4 className="font-medium text-red-700">Permanently Delete</h4>
                  <p className="text-sm text-red-600 mt-1">
                    This action cannot be undone. All project data will be permanently deleted.
                  </p>
                </div>
                <button
                  onClick={async () => {
                    if (!confirm(`Are you sure you want to permanently delete "${project.title}"? This action cannot be undone.`)) {
                      return;
                    }
                    // Note: Your API might need a hard delete endpoint
                    toast.error('Hard delete not implemented in current API');
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  Delete Forever
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

