// src/app/admin/testimony/[id]/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { Testimonial } from '@/lib/types';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Star,
  User,
  Briefcase,
  Calendar,
  Eye,
  EyeOff,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function TestimonyDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  
  const [loading, setLoading] = useState(true);
  const [testimonial, setTestimonial] = useState<Testimonial | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [updating, setUpdating] = useState(false);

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

  const handleDelete = async () => {
    if (!testimonial || !confirm(`Are you sure you want to delete testimonial from ${testimonial.client_name}?`)) {
      return;
    }

    setDeleting(true);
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
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!testimonial) return;

    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append('is_active', (!testimonial.is_active).toString());
      
      const response = await contactApi.updateTestimonial(testimonial.id, formData);
      
      if (response.data) {
        setTestimonial({ ...testimonial, is_active: !testimonial.is_active });
        toast.success(`Testimonial ${testimonial.is_active ? 'deactivated' : 'activated'}`);
      } else {
        toast.error(response.error || 'Failed to update testimonial status');
      }
    } catch (error) {
      toast.error('Failed to update testimonial status');
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleFeatured = async () => {
    if (!testimonial) return;

    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append('is_featured', (!testimonial.is_featured).toString());
      
      const response = await contactApi.updateTestimonial(testimonial.id, formData);
      
      if (response.data) {
        setTestimonial({ ...testimonial, is_featured: !testimonial.is_featured });
        toast.success(`Testimonial ${testimonial.is_featured ? 'removed from' : 'added to'} featured`);
      } else {
        toast.error(response.error || 'Failed to update testimonial');
      }
    } catch (error) {
      toast.error('Failed to update testimonial');
    } finally {
      setUpdating(false);
    }
  };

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
            className={`h-6 w-6 ${i < rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/admin/testimony"
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Testimonials
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{testimonial.client_name}</h1>
            <div className="flex items-center mt-2 space-x-3">
              <span className="text-sm text-gray-600">ID: {testimonial.id}</span>
              {testimonial.is_featured && (
                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                  Featured
                </span>
              )}
              <span className={`px-2 py-1 text-xs font-medium rounded ${
                testimonial.is_active
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {testimonial.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleToggleStatus}
              disabled={updating}
              className={`p-2 rounded-lg ${
                testimonial.is_active
                  ? 'text-green-600 hover:text-green-800 hover:bg-green-50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              } disabled:opacity-50`}
              title={testimonial.is_active ? 'Deactivate' : 'Activate'}
            >
              {updating ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
              ) : testimonial.is_active ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={handleToggleFeatured}
              disabled={updating}
              className={`p-2 rounded-lg ${
                testimonial.is_featured
                  ? 'text-yellow-500 hover:text-yellow-600 hover:bg-yellow-50'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              } disabled:opacity-50`}
              title={testimonial.is_featured ? 'Remove from featured' : 'Add to featured'}
            >
              {updating ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
              ) : (
                <Star className={`h-5 w-5 ${testimonial.is_featured ? 'fill-current' : ''}`} />
              )}
            </button>
            <Link
              href={`/admin/testimony/${testimonial.id}/edit`}
              className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg"
              title="Edit"
            >
              <Edit className="h-5 w-5" />
            </Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg disabled:opacity-50"
              title="Delete"
            >
              {deleting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
              ) : (
                <Trash2 className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Client Card */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-start space-y-6 md:space-y-0 md:space-x-6">
              {/* Client Image */}
              <div className="flex-shrink-0">
                {testimonial.client_image ? (
                  <div className="relative">
                    <img
                      src={getImageUrl(testimonial.client_image) || ''}
                      alt={testimonial.client_name}
                      className="h-40 w-40 rounded-full object-cover border-4 border-white shadow-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = `
                            <div class="h-40 w-40 bg-gray-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                              <User class="h-16 w-16 text-gray-400" />
                            </div>
                          `;
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div className="h-40 w-40 bg-gray-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                    <User className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>
              
              {/* Client Info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-start justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{testimonial.client_name}</h2>
                    {testimonial.client_position && (
                      <div className="flex items-center mt-2 text-gray-600">
                        <Briefcase className="h-4 w-4 mr-2" />
                        {testimonial.client_position}
                      </div>
                    )}
                  </div>
                  <div className="mt-4 md:mt-0 md:text-right">
                    <div className="text-lg font-semibold text-gray-900 mb-2">
                      {testimonial.rating} out of 5
                    </div>
                    <div>{renderStars(testimonial.rating)}</div>
                  </div>
                </div>
                
                {/* Testimonial Content */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <MessageSquare className="h-5 w-5 mr-2" />
                    Testimonial
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-6">
                    <p className="text-gray-700 italic text-lg leading-relaxed">
                      "{testimonial.content}"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Display Settings</h4>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Display Order</dt>
                    <dd className="font-medium">{testimonial.display_order}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Status</dt>
                    <dd>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        testimonial.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {testimonial.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Featured</dt>
                    <dd>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        testimonial.is_featured
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {testimonial.is_featured ? 'Yes' : 'No'}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Timestamps</h4>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Created</dt>
                    <dd className="text-sm font-medium">{formatDate(testimonial.created_at)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Last Updated</dt>
                    <dd className="text-sm font-medium">{formatDate(testimonial.updated_at)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Quick Actions */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                href={`/admin/testimony/${testimonial.id}/edit`}
                className="block w-full text-center px-4 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                Edit Testimonial
              </Link>
              
              <button
                onClick={handleToggleStatus}
                disabled={updating}
                className="block w-full text-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                {updating ? 'Updating...' : testimonial.is_active ? 'Deactivate' : 'Activate'}
              </button>
              
              <button
                onClick={handleToggleFeatured}
                disabled={updating}
                className="block w-full text-center px-4 py-3 border border-yellow-300 text-yellow-600 rounded-lg hover:bg-yellow-50 transition-colors disabled:opacity-50"
              >
                {updating ? 'Updating...' : testimonial.is_featured ? 'Remove from Featured' : 'Add to Featured'}
              </button>
              
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="block w-full text-center px-4 py-3 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Testimonial'}
              </button>
            </div>
          </div>

          {/* Preview Card */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Live Preview</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  {testimonial.client_image ? (
                    <img
                      src={getImageUrl(testimonial.client_image) || ''}
                      alt={testimonial.client_name}
                      className="h-12 w-12 rounded-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = `
                            <div class="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center">
                              <User class="h-6 w-6 text-gray-400" />
                            </div>
                          `;
                        }
                      }}
                    />
                  ) : (
                    <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">{testimonial.client_name}</h4>
                  {testimonial.client_position && (
                    <p className="text-xs text-gray-600">{testimonial.client_position}</p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < testimonial.rating
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">{testimonial.rating}/5</span>
              </div>
              
              <p className="text-gray-700 text-sm italic line-clamp-3">
                "{testimonial.content.substring(0, 150)}..."
              </p>
              
              <div className="flex items-center space-x-2">
                {testimonial.is_featured && (
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                    Featured
                  </span>
                )}
                <span className={`px-2 py-1 text-xs font-medium rounded ${
                  testimonial.is_active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {testimonial.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="mt-8">
            <Link
              href="/admin/testimony"
              className="inline-flex items-center text-gray-600 hover:text-black"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to All Testimonials
            </Link>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{testimonial.rating}</div>
            <div className="text-sm text-gray-600">Rating</div>
            <div className="mt-1 flex justify-center">{renderStars(testimonial.rating)}</div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{testimonial.content.length}</div>
            <div className="text-sm text-gray-600">Characters</div>
            <div className="text-xs text-gray-500 mt-1">
              {Math.ceil(testimonial.content.length / 200)} min read
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{testimonial.display_order}</div>
            <div className="text-sm text-gray-600">Display Order</div>
            <div className="text-xs text-gray-500 mt-1">
              {testimonial.display_order === 0 ? 'Default' : 'Custom'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
