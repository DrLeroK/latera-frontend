'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  Bold,
  Italic,
  List,
  Link as LinkIcon,
  Quote
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function BlogCreatePage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [publishDate, setPublishDate] = useState<string>('');

  useEffect(() => {
    // Set default publish date to now
    const now = new Date();
    const formattedDate = now.toISOString().slice(0, 16);
    setPublishDate(formattedDate);
  }, []);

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
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeCoverImage = () => {
    setCoverImage(null);
    setCoverImagePreview(null);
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

    setLoading(true);
    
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

      const response = await contactApi.createBlogPost(formDataToSend);
      
      if (response.status === 201) {
        toast.success('Blog post created successfully!');
        router.push('/admin/blog');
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
      console.error('Error creating blog post:', error);
      toast.error('Failed to create blog post');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
    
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
              href="/admin/blog"
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Create New Post</h1>
            <p className="text-gray-600 mt-2">Write and publish a new blog post</p>
          </div>
          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <FileText className="h-6 w-6 text-gray-600" />
          </div>
        </div>
      </div>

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
                  placeholder="Enter post title..."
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
                    onClick={removeCoverImage}
                    className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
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
                Recommended: 150-300 characters. Will be auto-generated from content if left empty.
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
                Recommended: 150-160 characters. Will be auto-generated from content if left empty.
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

              {/* Publish Date (readonly for new posts) */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Publish Date
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="datetime-local"
                    value={publishDate}
                    readOnly
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 sm:text-sm text-gray-900"
                  />
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {formData.status === 'published' 
                    ? 'Post will be published immediately'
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
          <Link
            href="/admin/blog"
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
          >
            Cancel
          </Link>
          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => {
                setFormData(prev => ({ ...prev, status: 'draft' }));
                handleSubmit(e as any);
              }}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
            >
              Save Draft
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {formData.status === 'published' ? 'Publishing...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {formData.status === 'published' ? 'Publish Post' : 'Save as Draft'}
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Help Section */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Writing Tips</h3>
        <ul className="space-y-3 text-sm text-gray-600">
          <li className="flex items-start">
            <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Use clear, descriptive titles that include relevant keywords</span>
          </li>
          <li className="flex items-start">
            <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Break up long content with headings, images, and bullet points</span>
          </li>
          <li className="flex items-start">
            <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Write a compelling excerpt to encourage clicks from search results</span>
          </li>
          <li className="flex items-start">
            <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Add relevant keywords naturally in your content and meta description</span>
          </li>
          <li className="flex items-start">
            <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>Use high-quality images that are relevant to your content</span>
          </li>
          <li className="flex items-start">
            <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
            <span>For formatting, you can use HTML tags like &lt;p&gt;, &lt;h1&gt;, &lt;ul&gt;, &lt;li&gt;, etc.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}


























// 'use client';

// import React, { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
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
//   Bold,
//   Italic,
//   List,
//   Link as LinkIcon,
//   Quote
// } from 'lucide-react';
// import toast from 'react-hot-toast';
// import Link from 'next/link';

// export default function BlogCreatePage() {
//   const { user } = useAuth();
//   const router = useRouter();
  
//   const [loading, setLoading] = useState(false);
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
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [publishDate, setPublishDate] = useState<string>('');

//   useEffect(() => {
//     // Set default publish date to now
//     const now = new Date();
//     const formattedDate = now.toISOString().slice(0, 16);
//     setPublishDate(formattedDate);
//   }, []);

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
    
//     // Create preview
//     const reader = new FileReader();
//     reader.onloadend = () => {
//       setCoverImagePreview(reader.result as string);
//     };
//     reader.readAsDataURL(file);
//   };

//   const removeCoverImage = () => {
//     setCoverImage(null);
//     setCoverImagePreview(null);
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

//     setLoading(true);
    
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

//       const response = await contactApi.createBlogPost(formDataToSend);
      
//       if (response.status === 201) {
//         toast.success('Blog post created successfully!');
//         router.push('/admin/blog');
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
//       console.error('Error creating blog post:', error);
//       toast.error('Failed to create blog post');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
//     const { name, value, type } = e.target;
    
//     setFormData(prev => ({
//       ...prev,
//       [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
//     }));
    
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

//   if (!user || (!user.is_superuser && !user.is_owner)) {
//     return null;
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
//             <h1 className="text-3xl font-bold text-gray-900">Create New Post</h1>
//             <p className="text-gray-600 mt-2">Write and publish a new blog post</p>
//           </div>
//           <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
//             <FileText className="h-6 w-6 text-gray-600" />
//           </div>
//         </div>
//       </div>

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
//                   placeholder="Enter post title..."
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
//                     onClick={removeCoverImage}
//                     className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
//                   >
//                     <X className="h-4 w-4" />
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
//                 Recommended: 150-300 characters. Will be auto-generated from content if left empty.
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
//                 Recommended: 150-160 characters. Will be auto-generated from content if left empty.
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

//               {/* Publish Date (readonly for new posts) */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Publish Date
//                 </label>
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Calendar className="h-5 w-5 text-gray-400" />
//                   </div>
//                   <input
//                     type="datetime-local"
//                     value={publishDate}
//                     readOnly
//                     className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 sm:text-sm"
//                   />
//                 </div>
//                 <p className="mt-1 text-sm text-gray-500">
//                   {formData.status === 'published' 
//                     ? 'Post will be published immediately'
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
//           <Link
//             href="/admin/blog"
//             className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
//           >
//             Cancel
//           </Link>
//           <div className="flex items-center space-x-4">
//             <button
//               type="button"
//               onClick={() => {
//                 setFormData(prev => ({ ...prev, status: 'draft' }));
//                 handleSubmit(e as any);
//               }}
//               disabled={loading}
//               className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
//             >
//               Save Draft
//             </button>
//             <button
//               type="submit"
//               disabled={loading}
//               className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
//             >
//               {loading ? (
//                 <>
//                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
//                   {formData.status === 'published' ? 'Publishing...' : 'Saving...'}
//                 </>
//               ) : (
//                 <>
//                   <Save className="h-4 w-4 mr-2" />
//                   {formData.status === 'published' ? 'Publish Post' : 'Save as Draft'}
//                 </>
//               )}
//             </button>
//           </div>
//         </div>
//       </form>

//       {/* Help Section */}
//       <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
//         <h3 className="text-lg font-medium text-gray-900 mb-4">Writing Tips</h3>
//         <ul className="space-y-3 text-sm text-gray-600">
//           <li className="flex items-start">
//             <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
//             <span>Use clear, descriptive titles that include relevant keywords</span>
//           </li>
//           <li className="flex items-start">
//             <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
//             <span>Break up long content with headings, images, and bullet points</span>
//           </li>
//           <li className="flex items-start">
//             <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
//             <span>Write a compelling excerpt to encourage clicks from search results</span>
//           </li>
//           <li className="flex items-start">
//             <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
//             <span>Add relevant keywords naturally in your content and meta description</span>
//           </li>
//           <li className="flex items-start">
//             <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
//             <span>Use high-quality images that are relevant to your content</span>
//           </li>
//           <li className="flex items-start">
//             <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
//             <span>For formatting, you can use HTML tags like &lt;p&gt;, &lt;h1&gt;, &lt;ul&gt;, &lt;li&gt;, etc.</span>
//           </li>
//         </ul>
//       </div>
//     </div>
//   );
// }
