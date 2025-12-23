'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { BlogPost } from '@/lib/types';
import { 
  ArrowLeft, 
  Save, 
  Upload, 
  Eye, 
  EyeOff, 
  Star,
  Calendar,
  Type,
  FileText,
  Tag,
  Globe,
  Image as ImageIcon,
  X,
  AlertCircle,
  Trash2,
  ExternalLink,
  Clock,
  Bold,
  Italic
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function BlogEditPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    meta_description: '',
    meta_keywords: '',
    status: 'draft' as 'draft' | 'published',
    is_featured: false
  });
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
  const [originalCoverImage, setOriginalCoverImage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [originalData, setOriginalData] = useState<typeof formData | null>(null);
  const [removeCoverImage, setRemoveCoverImage] = useState(false);

  const getImageUrl = (imagePath: string | null) => {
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
    fetchPost();
  }, [slug]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const response = await contactApi.getBlogPosts();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const foundPost = data.find(p => p.slug === slug);
        
        if (foundPost) {
          setPost(foundPost);
          const initialData = {
            title: foundPost.title,
            excerpt: foundPost.excerpt || '',
            content: foundPost.content,
            meta_description: foundPost.meta_description || '',
            meta_keywords: foundPost.meta_keywords || '',
            status: foundPost.status,
            is_featured: foundPost.is_featured
          };
          setFormData(initialData);
          setOriginalData(initialData);
          
          if (foundPost.cover_image) {
            const imageUrl = getImageUrl(foundPost.cover_image);
            setOriginalCoverImage(imageUrl);
            setCoverImagePreview(imageUrl);
          }
        } else {
          toast.error('Blog post not found');
          router.push('/admin/blog');
        }
      } else if (response.error) {
        toast.error(response.error);
        router.push('/admin/blog');
      }
    } catch (error) {
      // console.error('Error fetching blog post:', error);
      toast.error('Failed to load blog post');
      router.push('/admin/blog');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const isValidType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);
    const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB

    if (!isValidType) {
      toast.error('Invalid file type. Use JPEG, PNG, WebP, or GIF.');
      return;
    }
    if (!isValidSize) {
      toast.error('File too large. Max 5MB.');
      return;
    }

    setCoverImage(file);
    setRemoveCoverImage(false);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveCoverImage = () => {
    setCoverImage(null);
    setCoverImagePreview(null);
    setRemoveCoverImage(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.content.trim()) newErrors.content = 'Content is required';
    if (formData.status === 'published' && !formData.excerpt.trim()) {
      newErrors.excerpt = 'Excerpt is required for published posts';
    }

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
        formDataToSend.append(key, value.toString());
      });
      
      // Append cover image if exists
      if (coverImage) {
        formDataToSend.append('cover_image', coverImage);
      }
      
      // Handle cover image removal
      if (removeCoverImage && originalCoverImage) {
        // In Django, you might need to send empty string or null
        formDataToSend.append('cover_image', '');
      }

      const response = await contactApi.updateBlogPost(slug, formDataToSend);
      
      if (response.data) {
        toast.success('Blog post updated successfully!');
        setOriginalData(formData);
        fetchPost(); // Refresh post data
        setCoverImage(null);
        setRemoveCoverImage(false);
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
      // console.error('Error updating blog post:', error);
      toast.error('Failed to update blog post');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    const newFormData = {
      ...formData,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    };
    
    setFormData(newFormData);
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Auto-generate excerpt if empty and content has enough text
    if (name === 'content' && !formData.excerpt && value.length > 100) {
      const excerpt = value.substring(0, 297) + (value.length > 300 ? '...' : '');
      setFormData(prev => ({ ...prev, excerpt }));
    }
    
    // Auto-generate meta description if empty
    if (name === 'content' && !formData.meta_description && value.length > 50) {
      const metaDesc = value.substring(0, 157) + (value.length > 160 ? '...' : '');
      setFormData(prev => ({ ...prev, meta_description: metaDesc }));
    }
  };

  const handleDelete = async () => {
    if (!post) return;

    if (!confirm(`Are you sure you want to delete "${post.title}"? This action cannot be undone.`)) return;

    try {
      await contactApi.deleteBlogPost(post.slug);
      toast.success('Blog post deleted');
      router.push('/admin/blog');
    } catch (error) {
      toast.error('Failed to delete blog post');
    }
  };

  const hasChanges = () => {
    if (!originalData) return false;
    return Object.keys(formData).some(key => 
      JSON.stringify(formData[key as keyof typeof formData]) !== 
      JSON.stringify(originalData[key as keyof typeof originalData])
    ) || coverImage !== null || removeCoverImage;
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

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Blog post not found</h3>
          <p className="text-gray-600 mb-4">The post you're looking for doesn't exist.</p>
          <Link
            href="/admin/blog"
            className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Blog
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
              href="/admin/blog"
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Edit Post</h1>
            <p className="text-gray-600 mt-2">
              Update blog post: {post.title}
              <span className="ml-2 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded">
                {post.slug}
              </span>
            </p>
          </div>
          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <FileText className="h-6 w-6 text-gray-600" />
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
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Basic Information</h3>
            
            {/* Title */}
            <div className="mb-6">
              <label htmlFor="title" className="block text-sm font-medium text-gray-900 mb-2">
                Post Title *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Type className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`block w-full pl-10 pr-3 py-2 border ${
                    errors.title ? 'border-red-300' : 'border-gray-300'
                  } rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
                />
              </div>
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Cover Image */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Cover Image
              </label>
              {coverImagePreview ? (
                <div className="relative">
                  <img
                    src={coverImagePreview}
                    alt="Cover preview"
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveCoverImage}
                    className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-sm text-gray-600 mb-4">
                    Upload a cover image (JPEG, PNG, WebP, GIF)
                  </p>
                  <input
                    type="file"
                    id="cover_image"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="cover_image"
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black cursor-pointer"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Choose Image
                  </label>
                  <p className="text-xs text-gray-500 mt-3">Maximum 5MB</p>
                </div>
              )}
              {originalCoverImage && !coverImagePreview && (
                <p className="mt-2 text-sm text-gray-500">
                  Current cover image will be removed when you save.
                </p>
              )}
            </div>

            {/* Excerpt */}
            <div className="mb-6">
              <label htmlFor="excerpt" className="block text-sm font-medium text-gray-900 mb-2">
                Excerpt {formData.status === 'published' && '*'}
              </label>
              <textarea
                id="excerpt"
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                rows={3}
                className={`block w-full px-3 py-2 border ${
                  errors.excerpt ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900`}
                placeholder="Brief summary of your post (appears in listings)"
              />
              {errors.excerpt && (
                <p className="mt-1 text-sm text-red-600">{errors.excerpt}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Recommended: 150-300 characters.
              </p>
            </div>
          </div>

          {/* Content Editor */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Content *</h3>
            <div className={`border rounded-md ${errors.content ? 'border-red-300' : 'border-gray-300'}`}>
              <textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                placeholder="Start writing your blog post here..."
                className="w-full h-96 p-4 focus:outline-none resize-y text-gray-900 placeholder-gray-500"
              />
            </div>
            {errors.content && (
              <p className="mt-1 text-sm text-red-600">{errors.content}</p>
            )}
            
            {/* Editor Tooltips */}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
              <div className="flex items-center">
                <Bold className="h-4 w-4 mr-1" />
                <span>Use plain text or HTML formatting</span>
              </div>
              <div className="flex items-center">
                <Italic className="h-4 w-4 mr-1" />
                <span>Basic text editor - HTML allowed</span>
              </div>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Character count: {formData.content.length}
            </p>
          </div>

          {/* SEO Settings */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-gray-900">
              <Globe className="h-5 w-5 mr-2 text-gray-600" />
              SEO Settings
            </h3>
            
            {/* Meta Description */}
            <div className="mb-6">
              <label htmlFor="meta_description" className="block text-sm font-medium text-gray-900 mb-2">
                Meta Description
              </label>
              <textarea
                id="meta_description"
                name="meta_description"
                value={formData.meta_description}
                onChange={handleChange}
                rows={3}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
                placeholder="Brief description for search engines"
              />
              <p className="mt-1 text-sm text-gray-500">
                Recommended: 150-160 characters.
              </p>
            </div>

            {/* Meta Keywords */}
            <div className="mb-6">
              <label htmlFor="meta_keywords" className="block text-sm font-medium text-gray-900 mb-2 flex items-center">
                <Tag className="h-4 w-4 mr-1" />
                Meta Keywords
              </label>
              <textarea
                id="meta_keywords"
                name="meta_keywords"
                value={formData.meta_keywords}
                onChange={handleChange}
                rows={2}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900"
                placeholder="comma, separated, keywords"
              />
              <p className="mt-1 text-sm text-gray-500">
                Separate keywords with commas (optional)
              </p>
            </div>
          </div>

          {/* Settings */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Post Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-900 mb-2">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm text-gray-900 bg-white"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
                <p className="mt-1 text-sm text-gray-500">
                  {formData.status === 'draft' 
                    ? 'Post will be saved as draft and not visible publicly.'
                    : 'Post will be published immediately.'}
                </p>
              </div>

              {/* Publish Date */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Publish Date
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={post.published_date ? new Date(post.published_date).toLocaleString() : 'Not published'}
                    readOnly
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 sm:text-sm text-gray-900"
                  />
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {post.published_date 
                    ? `Published on ${new Date(post.published_date).toLocaleDateString()}`
                    : 'Will be set when published'}
                </p>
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
                  Featured Post
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex space-x-4">
            <Link
              href="/admin/blog"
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
                  setCoverImage(null);
                  setCoverImagePreview(originalCoverImage);
                  setRemoveCoverImage(false);
                }
              }}
              disabled={!hasChanges()}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
            >
              Reset Changes
            </button>
          </div>
          <div className="flex items-center space-x-4">
            <button
              type="submit"
              disabled={saving || !hasChanges()}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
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

      {/* Post Info & Danger Zone */}
      <div className="space-y-8">
        {/* Post Information */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Post Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Details</h4>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Slug:</dt>
                  <dd className="text-sm font-medium text-gray-900">{post.slug}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Created:</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {new Date(post.created_at).toLocaleDateString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Last Updated:</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {new Date(post.updated_at).toLocaleDateString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Reading Time:</dt>
                  <dd className="text-sm font-medium flex items-center text-gray-900">
                    <Clock className="h-4 w-4 mr-1 text-gray-400" />
                    {Math.ceil(post.content.split(/\s+/).length / 200)} min read
                  </dd>
                </div>
              </dl>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Statistics</h4>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Word Count:</dt>
                  <dd className="text-sm font-medium text-gray-900">{post.content.split(/\s+/).length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Characters:</dt>
                  <dd className="text-sm font-medium text-gray-900">{post.content.length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Excerpt Length:</dt>
                  <dd className="text-sm font-medium text-gray-900">{post.excerpt?.length || 0}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Has Cover Image:</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {post.cover_image ? 'Yes' : 'No'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Preview & Danger Zone */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Preview */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Preview</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Public URL</p>
                <div className="flex items-center">
                  <a
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 truncate"
                  >
                    /blog/{post.slug}
                  </a>
                  <ExternalLink className="h-4 w-4 ml-2 text-gray-400" />
                </div>
              </div>
              {post.status === 'published' && (
                <button
                  onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
                  className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Live Post
                </button>
              )}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border border-red-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 bg-red-50 border-b border-red-200">
              <h3 className="text-lg font-medium text-red-800">Danger Zone</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Delete Post</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Once deleted, this post cannot be recovered.
                  </p>
                </div>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  <Trash2 className="h-4 w-4 inline mr-2" />
                  Delete Post
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}




















// 'use client';

// import React, { useState, useEffect } from 'react';
// import { useRouter, useParams } from 'next/navigation';
// import { useAuth } from '@/contexts/AuthContext';
// import { contactApi } from '@/lib/api';
// import type { BlogPost } from '@/lib/types';
// import { 
//   ArrowLeft, 
//   Save, 
//   Upload, 
//   Eye, 
//   EyeOff, 
//   Star,
//   Calendar,
//   Type,
//   FileText,
//   Tag,
//   Globe,
//   Image as ImageIcon,
//   X,
//   AlertCircle,
//   Trash2,
//   ExternalLink,
//   Clock,
//   Bold,
//   Italic
// } from 'lucide-react';
// import toast from 'react-hot-toast';
// import Link from 'next/link';

// export default function BlogEditPage() {
//   const { user } = useAuth();
//   const router = useRouter();
//   const params = useParams();
//   const slug = params.slug as string;
  
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [post, setPost] = useState<BlogPost | null>(null);
//   const [formData, setFormData] = useState({
//     title: '',
//     excerpt: '',
//     content: '',
//     meta_description: '',
//     meta_keywords: '',
//     status: 'draft' as 'draft' | 'published',
//     is_featured: false
//   });
//   const [coverImage, setCoverImage] = useState<File | null>(null);
//   const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
//   const [originalCoverImage, setOriginalCoverImage] = useState<string | null>(null);
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [originalData, setOriginalData] = useState<typeof formData | null>(null);
//   const [removeCoverImage, setRemoveCoverImage] = useState(false);

//   const getImageUrl = (imagePath: string | null) => {
//     if (!imagePath) return null;
    
//     // Remove leading slash if present to avoid double slashes
//     const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    
//     // Check if it's already a full URL
//     if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
//       return imagePath;
//     }
    
//     // Construct full URL
//     const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
//     return `${baseUrl}/${cleanPath}`;
//   };

//   useEffect(() => {
//     fetchPost();
//   }, [slug]);

//   const fetchPost = async () => {
//     try {
//       setLoading(true);
//       const response = await contactApi.getBlogPosts();
      
//       if (response.data) {
//         const data = Array.isArray(response.data) ? response.data : response.data.results || [];
//         const foundPost = data.find(p => p.slug === slug);
        
//         if (foundPost) {
//           setPost(foundPost);
//           const initialData = {
//             title: foundPost.title,
//             excerpt: foundPost.excerpt || '',
//             content: foundPost.content,
//             meta_description: foundPost.meta_description || '',
//             meta_keywords: foundPost.meta_keywords || '',
//             status: foundPost.status,
//             is_featured: foundPost.is_featured
//           };
//           setFormData(initialData);
//           setOriginalData(initialData);
          
//           if (foundPost.cover_image) {
//             const imageUrl = getImageUrl(foundPost.cover_image);
//             setOriginalCoverImage(imageUrl);
//             setCoverImagePreview(imageUrl);
//           }
//         } else {
//           toast.error('Blog post not found');
//           router.push('/admin/blog');
//         }
//       } else if (response.error) {
//         toast.error(response.error);
//         router.push('/admin/blog');
//       }
//     } catch (error) {
//       // console.error('Error fetching blog post:', error);
//       toast.error('Failed to load blog post');
//       router.push('/admin/blog');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     // Validate file
//     const isValidType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);
//     const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB

//     if (!isValidType) {
//       toast.error('Invalid file type. Use JPEG, PNG, WebP, or GIF.');
//       return;
//     }
//     if (!isValidSize) {
//       toast.error('File too large. Max 5MB.');
//       return;
//     }

//     setCoverImage(file);
//     setRemoveCoverImage(false);
    
//     // Create preview
//     const reader = new FileReader();
//     reader.onloadend = () => {
//       setCoverImagePreview(reader.result as string);
//     };
//     reader.readAsDataURL(file);
//   };

//   const handleRemoveCoverImage = () => {
//     setCoverImage(null);
//     setCoverImagePreview(null);
//     setRemoveCoverImage(true);
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
    
//     // Validation
//     const newErrors: Record<string, string> = {};
//     if (!formData.title.trim()) newErrors.title = 'Title is required';
//     if (!formData.content.trim()) newErrors.content = 'Content is required';
//     if (formData.status === 'published' && !formData.excerpt.trim()) {
//       newErrors.excerpt = 'Excerpt is required for published posts';
//     }

//     if (Object.keys(newErrors).length > 0) {
//       setErrors(newErrors);
//       toast.error('Please fix the errors below');
//       return;
//     }

//     setSaving(true);
    
//     try {
//       const formDataToSend = new FormData();
      
//       // Append all form fields
//       Object.entries(formData).forEach(([key, value]) => {
//         formDataToSend.append(key, value.toString());
//       });
      
//       // Append cover image if exists
//       if (coverImage) {
//         formDataToSend.append('cover_image', coverImage);
//       }
      
//       // Handle cover image removal
//       if (removeCoverImage && originalCoverImage) {
//         // In Django, you might need to send empty string or null
//         formDataToSend.append('cover_image', '');
//       }

//       const response = await contactApi.updateBlogPost(slug, formDataToSend);
      
//       if (response.data) {
//         toast.success('Blog post updated successfully!');
//         setOriginalData(formData);
//         fetchPost(); // Refresh post data
//         setCoverImage(null);
//         setRemoveCoverImage(false);
//       } else if (response.errors) {
//         const apiErrors: Record<string, string> = {};
//         Object.entries(response.errors).forEach(([field, messages]) => {
//           if (Array.isArray(messages)) {
//             apiErrors[field] = messages[0];
//           }
//         });
//         setErrors(apiErrors);
//         toast.error('Please fix the errors below');
//       } else if (response.error) {
//         toast.error(response.error);
//       }
//     } catch (error) {
//       // console.error('Error updating blog post:', error);
//       toast.error('Failed to update blog post');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
//     const { name, value, type } = e.target;
    
//     const newFormData = {
//       ...formData,
//       [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
//     };
    
//     setFormData(newFormData);
    
//     if (errors[name]) {
//       setErrors(prev => ({ ...prev, [name]: '' }));
//     }
    
//     // Auto-generate excerpt if empty and content has enough text
//     if (name === 'content' && !formData.excerpt && value.length > 100) {
//       const excerpt = value.substring(0, 297) + (value.length > 300 ? '...' : '');
//       setFormData(prev => ({ ...prev, excerpt }));
//     }
    
//     // Auto-generate meta description if empty
//     if (name === 'content' && !formData.meta_description && value.length > 50) {
//       const metaDesc = value.substring(0, 157) + (value.length > 160 ? '...' : '');
//       setFormData(prev => ({ ...prev, meta_description: metaDesc }));
//     }
//   };

//   const handleDelete = async () => {
//     if (!post) return;

//     if (!confirm(`Are you sure you want to delete "${post.title}"? This action cannot be undone.`)) return;

//     try {
//       await contactApi.deleteBlogPost(post.slug);
//       toast.success('Blog post deleted');
//       router.push('/admin/blog');
//     } catch (error) {
//       toast.error('Failed to delete blog post');
//     }
//   };

//   const hasChanges = () => {
//     if (!originalData) return false;
//     return Object.keys(formData).some(key => 
//       JSON.stringify(formData[key as keyof typeof formData]) !== 
//       JSON.stringify(originalData[key as keyof typeof originalData])
//     ) || coverImage !== null || removeCoverImage;
//   };

//   if (!user || (!user.is_superuser && !user.is_owner)) {
//     return null;
//   }

//   if (loading) {
//     return (
//       <div className="max-w-4xl mx-auto">
//         <div className="animate-pulse">
//           <div className="h-8 w-48 bg-gray-200 rounded mb-8"></div>
//           <div className="h-96 bg-gray-200 rounded"></div>
//         </div>
//       </div>
//     );
//   }

//   if (!post) {
//     return (
//       <div className="max-w-4xl mx-auto">
//         <div className="text-center py-12">
//           <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
//           <h3 className="text-lg font-medium text-gray-900 mb-2">Blog post not found</h3>
//           <p className="text-gray-600 mb-4">The post you're looking for doesn't exist.</p>
//           <Link
//             href="/admin/blog"
//             className="inline-flex items-center px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition-colors"
//           >
//             <ArrowLeft className="h-4 w-4 mr-2" />
//             Back to Blog
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-4xl mx-auto">
//       {/* Header */}
//       <div className="mb-8">
//         <div className="flex items-center justify-between">
//           <div>
//             <Link
//               href="/admin/blog"
//               className="inline-flex items-center text-gray-600 hover:text-black mb-4"
//             >
//               <ArrowLeft className="h-4 w-4 mr-2" />
//               Back to Blog
//             </Link>
//             <h1 className="text-3xl font-bold text-gray-900">Edit Post</h1>
//             <p className="text-gray-600 mt-2">
//               Update blog post: {post.title}
//               <span className="ml-2 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded">
//                 {post.slug}
//               </span>
//             </p>
//           </div>
//           <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
//             <FileText className="h-6 w-6 text-gray-600" />
//           </div>
//         </div>
//       </div>

//       {/* Unsaved Changes Warning */}
//       {hasChanges() && (
//         <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
//           <div className="flex">
//             <AlertCircle className="h-5 w-5 text-yellow-400" />
//             <div className="ml-3">
//               <h3 className="text-sm font-medium text-yellow-800">Unsaved Changes</h3>
//               <div className="mt-2 text-sm text-yellow-700">
//                 <p>You have unsaved changes. Don't forget to save your changes.</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Form */}
//       <form onSubmit={handleSubmit}>
//         <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
//           {/* Basic Information */}
//           <div className="mb-8">
//             <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
            
//             {/* Title */}
//             <div className="mb-6">
//               <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
//                 Post Title *
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <Type className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   type="text"
//                   id="title"
//                   name="title"
//                   value={formData.title}
//                   onChange={handleChange}
//                   className={`block w-full pl-10 pr-3 py-2 border ${
//                     errors.title ? 'border-red-300' : 'border-gray-300'
//                   } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm`}
//                 />
//               </div>
//               {errors.title && (
//                 <p className="mt-1 text-sm text-red-600">{errors.title}</p>
//               )}
//             </div>

//             {/* Cover Image */}
//             <div className="mb-6">
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Cover Image
//               </label>
//               {coverImagePreview ? (
//                 <div className="relative">
//                   <img
//                     src={coverImagePreview}
//                     alt="Cover preview"
//                     className="w-full h-64 object-cover rounded-lg"
//                   />
//                   <button
//                     type="button"
//                     onClick={handleRemoveCoverImage}
//                     className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
//                   >
//                     <Trash2 className="h-4 w-4" />
//                   </button>
//                 </div>
//               ) : (
//                 <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
//                   <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
//                   <p className="text-sm text-gray-600 mb-4">
//                     Upload a cover image (JPEG, PNG, WebP, GIF)
//                   </p>
//                   <input
//                     type="file"
//                     id="cover_image"
//                     accept="image/*"
//                     onChange={handleImageUpload}
//                     className="hidden"
//                   />
//                   <label
//                     htmlFor="cover_image"
//                     className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black cursor-pointer"
//                   >
//                     <Upload className="h-4 w-4 mr-2" />
//                     Choose Image
//                   </label>
//                   <p className="text-xs text-gray-500 mt-3">Maximum 5MB</p>
//                 </div>
//               )}
//               {originalCoverImage && !coverImagePreview && (
//                 <p className="mt-2 text-sm text-gray-500">
//                   Current cover image will be removed when you save.
//                 </p>
//               )}
//             </div>

//             {/* Excerpt */}
//             <div className="mb-6">
//               <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700 mb-2">
//                 Excerpt {formData.status === 'published' && '*'}
//               </label>
//               <textarea
//                 id="excerpt"
//                 name="excerpt"
//                 value={formData.excerpt}
//                 onChange={handleChange}
//                 rows={3}
//                 className={`block w-full px-3 py-2 border ${
//                   errors.excerpt ? 'border-red-300' : 'border-gray-300'
//                 } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm`}
//                 placeholder="Brief summary of your post (appears in listings)"
//               />
//               {errors.excerpt && (
//                 <p className="mt-1 text-sm text-red-600">{errors.excerpt}</p>
//               )}
//               <p className="mt-1 text-sm text-gray-500">
//                 Recommended: 150-300 characters.
//               </p>
//             </div>
//           </div>

//           {/* Content Editor */}
//           <div className="mb-8">
//             <h3 className="text-lg font-semibold mb-4">Content *</h3>
//             <div className={`border rounded-md ${errors.content ? 'border-red-300' : 'border-gray-300'}`}>
//               <textarea
//                 id="content"
//                 name="content"
//                 value={formData.content}
//                 onChange={handleChange}
//                 placeholder="Start writing your blog post here..."
//                 className="w-full h-96 p-4 focus:outline-none resize-y"
//               />
//             </div>
//             {errors.content && (
//               <p className="mt-1 text-sm text-red-600">{errors.content}</p>
//             )}
            
//             {/* Editor Tooltips */}
//             <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
//               <div className="flex items-center">
//                 <Bold className="h-4 w-4 mr-1" />
//                 <span>Use plain text or HTML formatting</span>
//               </div>
//               <div className="flex items-center">
//                 <Italic className="h-4 w-4 mr-1" />
//                 <span>Basic text editor - HTML allowed</span>
//               </div>
//             </div>
//             <p className="mt-2 text-sm text-gray-500">
//               Character count: {formData.content.length}
//             </p>
//           </div>

//           {/* SEO Settings */}
//           <div className="mb-8">
//             <h3 className="text-lg font-semibold mb-4 flex items-center">
//               <Globe className="h-5 w-5 mr-2 text-gray-600" />
//               SEO Settings
//             </h3>
            
//             {/* Meta Description */}
//             <div className="mb-6">
//               <label htmlFor="meta_description" className="block text-sm font-medium text-gray-700 mb-2">
//                 Meta Description
//               </label>
//               <textarea
//                 id="meta_description"
//                 name="meta_description"
//                 value={formData.meta_description}
//                 onChange={handleChange}
//                 rows={3}
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm"
//                 placeholder="Brief description for search engines"
//               />
//               <p className="mt-1 text-sm text-gray-500">
//                 Recommended: 150-160 characters.
//               </p>
//             </div>

//             {/* Meta Keywords */}
//             <div className="mb-6">
//               <label htmlFor="meta_keywords" className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
//                 <Tag className="h-4 w-4 mr-1" />
//                 Meta Keywords
//               </label>
//               <textarea
//                 id="meta_keywords"
//                 name="meta_keywords"
//                 value={formData.meta_keywords}
//                 onChange={handleChange}
//                 rows={2}
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm"
//                 placeholder="comma, separated, keywords"
//               />
//               <p className="mt-1 text-sm text-gray-500">
//                 Separate keywords with commas (optional)
//               </p>
//             </div>
//           </div>

//           {/* Settings */}
//           <div className="mb-8">
//             <h3 className="text-lg font-semibold mb-4">Post Settings</h3>
            
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               {/* Status */}
//               <div>
//                 <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
//                   Status
//                 </label>
//                 <select
//                   id="status"
//                   name="status"
//                   value={formData.status}
//                   onChange={handleChange}
//                   className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm"
//                 >
//                   <option value="draft">Draft</option>
//                   <option value="published">Published</option>
//                 </select>
//                 <p className="mt-1 text-sm text-gray-500">
//                   {formData.status === 'draft' 
//                     ? 'Post will be saved as draft and not visible publicly.'
//                     : 'Post will be published immediately.'}
//                 </p>
//               </div>

//               {/* Publish Date */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Publish Date
//                 </label>
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Calendar className="h-5 w-5 text-gray-400" />
//                   </div>
//                   <input
//                     type="text"
//                     value={post.published_date ? new Date(post.published_date).toLocaleString() : 'Not published'}
//                     readOnly
//                     className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 sm:text-sm"
//                   />
//                 </div>
//                 <p className="mt-1 text-sm text-gray-500">
//                   {post.published_date 
//                     ? `Published on ${new Date(post.published_date).toLocaleDateString()}`
//                     : 'Will be set when published'}
//                 </p>
//               </div>
//             </div>

//             {/* Checkboxes */}
//             <div className="mt-6 space-y-4">
//               <div className="flex items-center">
//                 <input
//                   type="checkbox"
//                   id="is_featured"
//                   name="is_featured"
//                   checked={formData.is_featured}
//                   onChange={handleChange}
//                   className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
//                 />
//                 <label htmlFor="is_featured" className="ml-2 flex items-center text-sm text-gray-900">
//                   <Star className="h-4 w-4 mr-1 text-yellow-500" />
//                   Featured Post
//                 </label>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Form Actions */}
//         <div className="flex items-center justify-between mb-8">
//           <div className="flex space-x-4">
//             <Link
//               href="/admin/blog"
//               className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
//             >
//               Cancel
//             </Link>
//             <button
//               type="button"
//               onClick={() => {
//                 if (originalData) {
//                   setFormData(originalData);
//                   setErrors({});
//                   setCoverImage(null);
//                   setCoverImagePreview(originalCoverImage);
//                   setRemoveCoverImage(false);
//                 }
//               }}
//               disabled={!hasChanges()}
//               className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
//             >
//               Reset Changes
//             </button>
//           </div>
//           <div className="flex items-center space-x-4">
//             <button
//               type="submit"
//               disabled={saving || !hasChanges()}
//               className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
//             >
//               {saving ? (
//                 <>
//                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
//                   Saving...
//                 </>
//               ) : (
//                 <>
//                   <Save className="h-4 w-4 mr-2" />
//                   Save Changes
//                 </>
//               )}
//             </button>
//           </div>
//         </div>
//       </form>

//       {/* Post Info & Danger Zone */}
//       <div className="space-y-8">
//         {/* Post Information */}
//         <div className="bg-white border border-gray-200 rounded-lg p-6">
//           <h3 className="text-lg font-semibold mb-4">Post Information</h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             <div>
//               <h4 className="text-sm font-medium text-gray-700 mb-2">Details</h4>
//               <dl className="space-y-2">
//                 <div className="flex justify-between">
//                   <dt className="text-sm text-gray-500">Slug:</dt>
//                   <dd className="text-sm font-medium">{post.slug}</dd>
//                 </div>
//                 <div className="flex justify-between">
//                   <dt className="text-sm text-gray-500">Created:</dt>
//                   <dd className="text-sm font-medium">
//                     {new Date(post.created_at).toLocaleDateString()}
//                   </dd>
//                 </div>
//                 <div className="flex justify-between">
//                   <dt className="text-sm text-gray-500">Last Updated:</dt>
//                   <dd className="text-sm font-medium">
//                     {new Date(post.updated_at).toLocaleDateString()}
//                   </dd>
//                 </div>
//                 <div className="flex justify-between">
//                   <dt className="text-sm text-gray-500">Reading Time:</dt>
//                   <dd className="text-sm font-medium flex items-center">
//                     <Clock className="h-4 w-4 mr-1 text-gray-400" />
//                     {Math.ceil(post.content.split(/\s+/).length / 200)} min read
//                   </dd>
//                 </div>
//               </dl>
//             </div>
//             <div>
//               <h4 className="text-sm font-medium text-gray-700 mb-2">Statistics</h4>
//               <dl className="space-y-2">
//                 <div className="flex justify-between">
//                   <dt className="text-sm text-gray-500">Word Count:</dt>
//                   <dd className="text-sm font-medium">{post.content.split(/\s+/).length}</dd>
//                 </div>
//                 <div className="flex justify-between">
//                   <dt className="text-sm text-gray-500">Characters:</dt>
//                   <dd className="text-sm font-medium">{post.content.length}</dd>
//                 </div>
//                 <div className="flex justify-between">
//                   <dt className="text-sm text-gray-500">Excerpt Length:</dt>
//                   <dd className="text-sm font-medium">{post.excerpt?.length || 0}</dd>
//                 </div>
//                 <div className="flex justify-between">
//                   <dt className="text-sm text-gray-500">Has Cover Image:</dt>
//                   <dd className="text-sm font-medium">
//                     {post.cover_image ? 'Yes' : 'No'}
//                   </dd>
//                 </div>
//               </dl>
//             </div>
//           </div>
//         </div>

//         {/* Preview & Danger Zone */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
//           {/* Preview */}
//           <div className="bg-white border border-gray-200 rounded-lg p-6">
//             <h3 className="text-lg font-semibold mb-4">Preview</h3>
//             <div className="space-y-4">
//               <div>
//                 <p className="text-sm text-gray-600 mb-2">Public URL</p>
//                 <div className="flex items-center">
//                   <a
//                     href={`/blog/${post.slug}`}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="text-blue-600 hover:text-blue-800 truncate"
//                   >
//                     /blog/{post.slug}
//                   </a>
//                   <ExternalLink className="h-4 w-4 ml-2 text-gray-400" />
//                 </div>
//               </div>
//               {post.status === 'published' && (
//                 <button
//                   onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
//                   className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
//                 >
//                   <Eye className="h-4 w-4 mr-2" />
//                   View Live Post
//                 </button>
//               )}
//             </div>
//           </div>

//           {/* Danger Zone */}
//           <div className="border border-red-200 rounded-lg overflow-hidden">
//             <div className="px-6 py-4 bg-red-50 border-b border-red-200">
//               <h3 className="text-lg font-medium text-red-800">Danger Zone</h3>
//             </div>
//             <div className="p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <h4 className="font-medium text-gray-900">Delete Post</h4>
//                   <p className="text-sm text-gray-600 mt-1">
//                     Once deleted, this post cannot be recovered.
//                   </p>
//                 </div>
//                 <button
//                   onClick={handleDelete}
//                   className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
//                 >
//                   <Trash2 className="h-4 w-4 inline mr-2" />
//                   Delete Post
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
