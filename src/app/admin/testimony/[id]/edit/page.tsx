// src/app/admin/testimony/[id]/edit/page.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { Testimonial } from '@/lib/types';
import {
  ArrowLeft,
  Save,
  Upload,
  Star,
  User,
  Briefcase,
  MessageSquare,
  X,
  AlertCircle,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function TestimonyEditPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testimonial, setTestimonial] = useState<Testimonial | null>(null);
  
  const [formData, setFormData] = useState({
    client_name: '',
    client_position: '',
    content: '',
    rating: 5,
    is_featured: false,
    display_order: 0,
    is_active: true
  });
  
  const [clientImage, setClientImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [existingImage, setExistingImage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Function to get the full image URL
  const getImageUrl = (imagePath: string | null) => {
    if (!imagePath) return null;
    
    // Check if it's already a full URL
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // Handle relative paths
    let cleanPath = imagePath;
    
    // Remove leading slash if present to avoid double slashes
    if (imagePath.startsWith('/')) {
      cleanPath = imagePath.substring(1);
    }
    
    // Construct full URL using API base URL
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    
    // Check if the path already has the media/ prefix
    if (cleanPath.startsWith('media/')) {
      return `${baseUrl}/${cleanPath}`;
    }
    
    // Add media/ prefix if not present (common in Django)
    return `${baseUrl}/media/${cleanPath}`;
  };

  useEffect(() => {
    fetchTestimonial();
  }, [id]);

  const fetchTestimonial = async () => {
    try {
      setLoading(true);
      const response = await contactApi.getTestimonials();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const foundTestimonial = data.find(t => t.id.toString() === id);
        
        if (foundTestimonial) {
          setTestimonial(foundTestimonial);
          setFormData({
            client_name: foundTestimonial.client_name,
            client_position: foundTestimonial.client_position || '',
            content: foundTestimonial.content,
            rating: foundTestimonial.rating,
            is_featured: foundTestimonial.is_featured,
            display_order: foundTestimonial.display_order,
            is_active: foundTestimonial.is_active
          });
          
          // Set the existing image URL
          if (foundTestimonial.client_image) {
            const imageUrl = getImageUrl(foundTestimonial.client_image);
            setExistingImage(imageUrl);
            console.log('Setting existing image:', imageUrl);
          }
        } else {
          toast.error('Testimonial not found');
          router.push('/admin/testimony');
        }
      } else if (response.error) {
        toast.error(response.error);
        router.push('/admin/testimony');
      }
    } catch (error) {
      console.error('Error fetching testimonial:', error);
      toast.error('Failed to load testimonial');
      router.push('/admin/testimony');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleRatingChange = (rating: number) => {
    setFormData(prev => ({ ...prev, rating }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, GIF, WebP)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setClientImage(file);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setClientImage(null);
    setPreviewImage(null);
    setExistingImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.client_name.trim()) {
      newErrors.client_name = 'Client name is required';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Testimonial content is required';
    } else if (formData.content.length < 10) {
      newErrors.content = 'Testimonial content is too short';
    }

    if (formData.rating < 1 || formData.rating > 5) {
      newErrors.rating = 'Rating must be between 1 and 5';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setSaving(true);
    
    try {
      const formDataToSend = new FormData();
      
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, value.toString());
      });
      
      if (clientImage) {
        formDataToSend.append('client_image', clientImage);
      } else if (!existingImage) {
        // If no existing image and no new image, send empty to remove image
        formDataToSend.append('client_image', '');
      }
      
      const response = await contactApi.updateTestimonial(parseInt(id), formDataToSend);
      
      if (response.data) {
        toast.success('Testimonial updated successfully');
        router.push(`/admin/testimony/${id}`);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            setErrors(prev => ({ ...prev, [field]: messages[0] }));
            toast.error(`${field}: ${messages[0]}`);
          }
        });
      } else if (response.error) {
        toast.error(response.error);
      }
    } catch (error) {
      console.error('Error updating testimonial:', error);
      toast.error('Failed to update testimonial');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!testimonial || !confirm(`Are you sure you want to delete testimonial from ${testimonial.client_name}?`)) {
      return;
    }

    try {
      const response = await contactApi.deleteTestimonial(testimonial.id);
      
      if (response.status === 200) {
        toast.success('Testimonial deleted successfully');
        router.push('/admin/testimony');
      } else {
        toast.error(response.error || 'Failed to delete testimonial');
      }
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      toast.error('Failed to delete testimonial');
    }
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
          <p className="text-gray-600">You don't have permission to view this page.</p>
          <Link
            href="/admin/testimony"
            className="inline-flex items-center px-4 py-2 mt-4 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Testimonials
          </Link>
        </div>
      </div>
    );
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

  if (!testimonial) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Testimonial not found</h3>
          <Link
            href="/admin/testimony"
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Testimonials
          </Link>
        </div>
      </div>
    );
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleRatingChange(star)}
            className="p-1 focus:outline-none"
          >
            <Star
              className={`h-8 w-8 transition-colors ${
                star <= rating
                  ? 'text-yellow-500 fill-yellow-500'
                  : 'text-gray-300 hover:text-yellow-400'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  // Determine which image to display in preview
  const displayImage = previewImage || existingImage;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href={`/admin/testimony/${id}`}
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Testimonial
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Edit Testimonial</h1>
            <p className="text-gray-600 mt-2">Update client testimonial details</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-gray-600" />
            </div>
            <button
              onClick={handleDelete}
              className="inline-flex items-center px-4 py-2 border border-red-600 text-red-600 text-sm font-medium rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="p-6 space-y-8">
            {/* Client Information */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Client Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    name="client_name"
                    value={formData.client_name}
                    onChange={handleInputChange}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-black focus:border-black sm:text-sm ${
                      errors.client_name ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  {errors.client_name && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.client_name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Client Position
                  </label>
                  <input
                    type="text"
                    name="client_position"
                    value={formData.client_position}
                    onChange={handleInputChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-black focus:border-black sm:text-sm"
                  />
                </div>
              </div>

              {/* Client Image */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Client Photo
                </label>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-4">
                    {displayImage ? (
                      <div className="relative">
                        <img
                          src={displayImage}
                          alt="Client"
                          className="h-24 w-24 rounded-full object-cover border-2 border-gray-300"
                          onError={(e) => {
                            console.error('Image failed to load:', displayImage);
                            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.client_name)}&background=random`;
                          }}
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 hover:bg-red-200"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center border-2 border-dashed border-gray-300">
                        <User className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                    
                    <div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        accept="image/*"
                        className="hidden"
                        id="client-image"
                      />
                      <label
                        htmlFor="client-image"
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black cursor-pointer"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {displayImage ? 'Change Photo' : 'Upload Photo'}
                      </label>
                      <p className="mt-1 text-xs text-gray-500">
                        Recommended: Square image, at least 200x200 pixels
                      </p>
                      {existingImage && (
                        <p className="mt-1 text-xs text-green-600">
                          ✓ Current photo will be kept unless changed
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Testimonial Content */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MessageSquare className="h-5 w-5 mr-2" />
                Testimonial Content
              </h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Testimonial Text *
                </label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  rows={6}
                  className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-black focus:border-black sm:text-sm ${
                    errors.content ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.content && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.content}
                    </p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  {formData.content.length} characters
                </p>
              </div>

              {/* Rating */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating *
                </label>
                <div className="flex items-center space-x-4">
                  {renderStars(formData.rating)}
                  <span className="text-lg font-medium text-gray-700">
                    {formData.rating} out of 5
                  </span>
                </div>
                {errors.rating && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.rating}
                  </p>
                )}
              </div>
            </div>

            {/* Settings */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Briefcase className="h-5 w-5 mr-2" />
                Display Settings
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Display Order
                  </label>
                  <input
                    type="number"
                    name="display_order"
                    value={formData.display_order}
                    onChange={handleInputChange}
                    min="0"
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-black focus:border-black sm:text-sm"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Lower numbers appear first
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      id="is_featured"
                    />
                    <label htmlFor="is_featured" className="ml-2 block text-sm text-gray-700">
                      <span className="font-medium">Featured Testimonial</span>
                      <p className="text-gray-500">Show in featured section</p>
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      id="is_active"
                    />
                    <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700">
                      <span className="font-medium">Active</span>
                      <p className="text-gray-500">Show on website</p>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
            <div className="flex space-x-3">
              <Link
                href={`/admin/testimony/${id}`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
              >
                Cancel
              </Link>
              <Link
                href={`/admin/testimony/${id}`}
                className="inline-flex items-center px-4 py-2 border border-blue-600 text-blue-600 rounded-md shadow-sm text-sm font-medium bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                View Testimonial
              </Link>
            </div>
            
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 disabled:cursor-not-allowed"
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
        </div>
      </form>

      {/* Preview Card */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview</h3>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              {displayImage ? (
                <img
                  src={displayImage}
                  alt="Client"
                  className="h-16 w-16 rounded-full object-cover"
                  onError={(e) => {
                    console.error('Preview image failed to load:', displayImage);
                    (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.client_name)}&background=random`;
                  }}
                />
              ) : (
                <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <User className="h-8 w-8 text-gray-400" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {formData.client_name || 'Client Name'}
                  </h4>
                  {formData.client_position && (
                    <p className="text-sm text-gray-600">{formData.client_position}</p>
                  )}
                </div>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < formData.rating
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-3 text-gray-700 italic">
                "{formData.content.substring(0, 200) || 'Testimonial content will appear here...'}"
              </p>
              <div className="mt-4 flex items-center space-x-2">
                {formData.is_featured && (
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                    Featured
                  </span>
                )}
                <span className={`px-2 py-1 text-xs font-medium rounded ${
                  formData.is_active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {formData.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

