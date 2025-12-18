'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { contactApi } from '@/lib/api';
import type { BlogPost } from '@/lib/types';
import { 
  ArrowLeft, 
  Edit, 
  Eye, 
  EyeOff, 
  Star,
  Calendar,
  Clock,
  BookOpen,
  Tag,
  Globe,
  Share2,
  BarChart3,
  ExternalLink,
  FileText,
  AlertCircle,
  Trash2,
  Copy,
  Download,
  Printer
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function BlogDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [activeTab, setActiveTab] = useState<'content' | 'seo' | 'analytics'>('content');

  const getImageUrl = (imagePath: string | null) => {
    if (!imagePath) return null;
    
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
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
        } else {
          toast.error('Blog post not found');
          router.push('/admin/blog');
        }
      } else if (response.error) {
        toast.error(response.error);
        router.push('/admin/blog');
      }
    } catch (error) {
      console.error('Error fetching blog post:', error);
      toast.error('Failed to load blog post');
      router.push('/admin/blog');
    } finally {
      setLoading(false);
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

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not published';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getReadingTime = (content: string) => {
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-8"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

  const coverImageUrl = getImageUrl(post.cover_image);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/blog"
              className="inline-flex items-center text-gray-600 hover:text-black mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{post.title}</h1>
            <div className="flex items-center mt-2 space-x-2 flex-wrap">
              <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded mb-1">
                {post.slug}
              </span>
              {post.status === 'draft' && (
                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded mb-1">
                  Draft
                </span>
              )}
              {post.is_featured && (
                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded mb-1">
                  Featured
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              href={`/admin/blog/${post.slug}/edit`}
              className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg"
              title="Edit"
            >
              <Edit className="h-5 w-5" />
            </Link>
            <button
              onClick={handleDelete}
              className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg"
              title="Delete"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Cover Image */}
      {coverImageUrl && (
        <div className="mb-8">
          <div className="relative h-64 sm:h-80 md:h-96 bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={coverImageUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 right-4 flex items-center space-x-2">
              <button
                onClick={() => copyToClipboard(coverImageUrl, 'Image URL')}
                className="p-2 bg-black/50 text-white rounded-lg hover:bg-black/70"
                title="Copy Image URL"
              >
                <Copy className="h-4 w-4" />
              </button>
              <a
                href={coverImageUrl}
                download
                className="p-2 bg-black/50 text-white rounded-lg hover:bg-black/70"
                title="Download Image"
              >
                <Download className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-4 sm:space-x-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('content')}
            className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'content'
                ? 'border-black text-black'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FileText className="h-4 w-4 inline mr-2" />
            Content
          </button>
          <button
            onClick={() => setActiveTab('seo')}
            className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'seo'
                ? 'border-black text-black'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Globe className="h-4 w-4 inline mr-2" />
            SEO
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'border-black text-black'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <BarChart3 className="h-4 w-4 inline mr-2" />
            Analytics
          </button>
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-6 lg:space-y-8">
              {/* Title & Meta */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
                <div className="flex items-start justify-between mb-4 sm:mb-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{post.title}</h2>
                    {post.excerpt && (
                      <p className="text-gray-600 mt-2">{post.excerpt}</p>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="prose prose-sm sm:prose-lg max-w-none text-gray-800">
                  <div dangerouslySetInnerHTML={{ __html: post.content }} />
                </div>
              </div>

              {/* Actions */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Content Actions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  <button
                    onClick={() => window.print()}
                    className="flex flex-col items-center justify-center p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <Printer className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600 mb-2" />
                    <span className="text-xs sm:text-sm font-medium text-gray-900">Print</span>
                  </button>
                  <button
                    onClick={() => copyToClipboard(post.content, 'Content')}
                    className="flex flex-col items-center justify-center p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <Copy className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600 mb-2" />
                    <span className="text-xs sm:text-sm font-medium text-gray-900">Copy Text</span>
                  </button>
                  <button
                    onClick={() => copyToClipboard(post.title, 'Title')}
                    className="flex flex-col items-center justify-center p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <Copy className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600 mb-2" />
                    <span className="text-xs sm:text-sm font-medium text-gray-900">Copy Title</span>
                  </button>
                  <button
                    onClick={() => {
                      const url = `${window.location.origin}/blog/${post.slug}`;
                      copyToClipboard(url, 'Post URL');
                    }}
                    className="flex flex-col items-center justify-center p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <Share2 className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600 mb-2" />
                    <span className="text-xs sm:text-sm font-medium text-gray-900">Copy URL</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SEO Tab */}
          {activeTab === 'seo' && (
            <div className="space-y-6 lg:space-y-8">
              {/* Meta Description */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-gray-900">
                  <Globe className="h-5 w-5 mr-2 text-gray-600" />
                  Meta Description
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-600 mb-2 text-sm">Preview (Search Engine Result)</p>
                  <div className="border-l-4 border-blue-500 pl-4 py-2">
                    <h4 className="text-lg text-blue-600 font-medium truncate">
                      {post.title}
                    </h4>
                    <p className="text-gray-800 text-sm mt-1">
                      {post.meta_description || post.excerpt || 'No meta description set'}
                    </p>
                    <p className="text-green-700 text-sm mt-1 truncate">
                      {window.location.origin}/blog/{post.slug}
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-600">Character Count: {post.meta_description?.length || 0}/160</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {post.meta_description 
                      ? (post.meta_description.length <= 160 ? '✅ Good length' : '⚠️ Too long')
                      : 'No meta description set'}
                  </p>
                </div>
              </div>

              {/* Meta Keywords */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-gray-900">
                  <Tag className="h-5 w-5 mr-2 text-gray-600" />
                  Meta Keywords
                </h3>
                {post.meta_keywords ? (
                  <div className="flex flex-wrap gap-2">
                    {post.meta_keywords.split(',').map((keyword, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full"
                      >
                        {keyword.trim()}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <Tag className="h-8 w-8 mx-auto mb-2" />
                    <p>No keywords set</p>
                  </div>
                )}
              </div>

              {/* URL Structure */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">URL Structure</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Permalink</p>
                    <div className="flex items-center">
                      <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm font-mono text-gray-800">
                        /blog/{post.slug}
                      </code>
                      <button
                        onClick={() => copyToClipboard(`/blog/${post.slug}`, 'Permalink')}
                        className="ml-2 p-2 text-gray-600 hover:text-gray-900"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Full URL</p>
                    <div className="flex items-center">
                      <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm font-mono text-gray-800">
                        {window.location.origin}/blog/{post.slug}
                      </code>
                      <button
                        onClick={() => copyToClipboard(`${window.location.origin}/blog/${post.slug}`, 'Full URL')}
                        className="ml-2 p-2 text-gray-600 hover:text-gray-900"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 lg:space-y-8">
              {/* Stats */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Content Statistics</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  <div className="text-center p-3 sm:p-4 border border-gray-200 rounded-lg">
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">
                      {post.content.split(/\s+/).length}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600">Words</p>
                  </div>
                  <div className="text-center p-3 sm:p-4 border border-gray-200 rounded-lg">
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">
                      {post.content.length}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600">Characters</p>
                  </div>
                  <div className="text-center p-3 sm:p-4 border border-gray-200 rounded-lg">
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">
                      {getReadingTime(post.content)}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600">Reading Time</p>
                  </div>
                  <div className="text-center p-3 sm:p-4 border border-gray-200 rounded-lg">
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">
                      {post.excerpt?.length || 0}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600">Excerpt Length</p>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">SEO Recommendations</h3>
                <div className="space-y-4">
                  {!post.meta_description && (
                    <div className="flex items-start p-4 bg-yellow-50 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-yellow-500 mr-3 mt-0.5" />
                      <div>
                        <p className="font-medium text-yellow-800">Add Meta Description</p>
                        <p className="text-sm text-yellow-700 mt-1">
                          A meta description can improve click-through rates from search results.
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {post.meta_description && post.meta_description.length > 160 && (
                    <div className="flex items-start p-4 bg-yellow-50 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-yellow-500 mr-3 mt-0.5" />
                      <div>
                        <p className="font-medium text-yellow-800">Meta Description Too Long</p>
                        <p className="text-sm text-yellow-700 mt-1">
                          Your meta description is {post.meta_description.length} characters. 
                          Try to keep it under 160 characters.
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {!post.excerpt && post.status === 'published' && (
                    <div className="flex items-start p-4 bg-yellow-50 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-yellow-500 mr-3 mt-0.5" />
                      <div>
                        <p className="font-medium text-yellow-800">Add Excerpt</p>
                        <p className="text-sm text-yellow-700 mt-1">
                          An excerpt helps users understand what your post is about in listings.
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {!post.cover_image && (
                    <div className="flex items-start p-4 bg-blue-50 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-blue-500 mr-3 mt-0.5" />
                      <div>
                        <p className="font-medium text-blue-800">Add Cover Image</p>
                        <p className="text-sm text-blue-700 mt-1">
                          A cover image makes your post more engaging and shareable on social media.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Post Info */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Post Information</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">
                    {formatDate(post.published_date)}
                  </p>
                  <p className="text-sm text-gray-600">Published</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">
                    {getReadingTime(post.content)}
                  </p>
                  <p className="text-sm text-gray-600">Reading Time</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <BookOpen className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">
                    {post.status === 'published' ? 'Published' : 'Draft'}
                  </p>
                  <p className="text-sm text-gray-600">Status</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Star className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">
                    {post.is_featured ? 'Featured' : 'Not Featured'}
                  </p>
                  <p className="text-sm text-gray-600">Featured Status</p>
                </div>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border border-red-200 rounded-lg overflow-hidden">
            <div className="px-4 sm:px-6 py-4 bg-red-50 border-b border-red-200">
              <h3 className="text-lg font-medium text-red-800">Danger Zone</h3>
            </div>
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-medium text-gray-900">Delete Post</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Once deleted, this post cannot be recovered.
                  </p>
                </div>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 whitespace-nowrap"
                >
                  <Trash2 className="h-4 w-4 inline mr-2" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
