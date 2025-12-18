'use client';

import React, { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  User, 
  ArrowLeft, 
  Link as LinkIcon,
  ChevronRight,
  Eye,
  Tag
} from 'lucide-react';
import Link from 'next/link';
import { contactApi } from '@/lib/api';
import type { BlogPost } from '@/lib/types';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function BlogDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recentPosts, setRecentPosts] = useState<BlogPost[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchPost();
    fetchRecentPosts();
  }, [slug]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await contactApi.getPublicBlogPost(slug);
      
      if (response.data) {
        setPost(response.data as BlogPost);
      } else if (response.error) {
        setError(response.error);
        if (response.status === 404) {
          notFound();
        }
      }
    } catch (error: any) {
      console.error('Error fetching blog post:', error);
      setError('Failed to load article');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentPosts = async () => {
    try {
      const response = await contactApi.getPublicBlogPosts();
      if (response.data) {
        let data: BlogPost[] = [];
        
        if (Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data.results && Array.isArray(response.data.results)) {
          data = response.data.results;
        }
        
        // Filter out current post and take next 3
        const filtered = data
          .filter(p => p.slug !== slug)
          .slice(0, 3);
        
        setRecentPosts(filtered);
      }
    } catch (error) {
      console.error('Error fetching recent posts:', error);
    }
  };

  const getImageUrl = (imagePath: string | null | undefined): string | null => {
    if (!imagePath) return null;
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    
    if (imagePath.startsWith('/media/')) {
      return `${baseUrl}${imagePath}`;
    } else if (imagePath.startsWith('media/')) {
      return `${baseUrl}/${imagePath}`;
    } else {
      return `${baseUrl}/media/${imagePath}`;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Article not found</h2>
          <Link href="/blog" className="text-blue-600 hover:text-blue-800">
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const coverImageUrl = getImageUrl(post.cover_image);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Back Navigation */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-lg border-b border-gray-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            {/* Categories */}
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {post.is_featured && (
                <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-sm font-bold rounded-full">
                  Featured
                </span>
              )}
              <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-medium rounded-full flex items-center gap-1">
                <Tag className="h-3 w-3" />
                Development
              </span>
            </div>
            
            {/* Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-8 tracking-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700">
                {post.title}
              </span>
            </h1>
            
            {/* Meta Information */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-gray-600 mb-8">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(post.published_date || post.created_at)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{post.reading_time || '5 min read'}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>Latera Dereje</span>
              </div>
            </div>
            
            {/* Share Button */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <button
                onClick={copyToClipboard}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors relative"
                title="Copy link"
              >
                <LinkIcon className="h-5 w-5 text-gray-700" />
                {copied && (
                  <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap">
                    Copied!
                  </span>
                )}
              </button>
            </div>
          </motion.div>
          
          {/* Cover Image */}
          {coverImageUrl && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative h-[400px] sm:h-[500px] rounded-2xl overflow-hidden mb-12 shadow-2xl"
            >
              <img
                src={coverImageUrl}
                alt={post.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.parentElement!.innerHTML = `
                    <div class="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                      <div class="text-center p-8">
                        <div class="text-4xl text-gray-600 mb-4">📝</div>
                        <p class="text-gray-400 text-xl">${post.title}</p>
                      </div>
                    </div>
                  `;
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
            </motion.div>
          )}
          
          {/* Article Content */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="prose prose-lg max-w-none"
          >
            {/* Excerpt */}
            {post.excerpt && (
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-8 mb-12 border border-blue-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4">TL;DR</h3>
                <p className="text-gray-700 text-lg leading-relaxed">{post.excerpt}</p>
              </div>
            )}
            
            {/* Main Content */}
            <div 
              className="text-gray-700 leading-relaxed text-lg"
              dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br>') }}
            />
            
            {/* Meta Description if available */}
            {post.meta_description && (
              <div className="mt-12 p-6 bg-gray-50 rounded-xl border border-gray-200">
                <p className="text-gray-600 text-sm">{post.meta_description}</p>
              </div>
            )}
          </motion.article>
          
          {/* Tags */}
          {post.meta_keywords && (
            <div className="mt-12 pt-8 border-t border-gray-200">
              <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Tag className="h-5 w-5" />
                Tags
              </h4>
              <div className="flex flex-wrap gap-2">
                {post.meta_keywords.split(',').map((keyword, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
                  >
                    {keyword.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recent Posts */}
      {recentPosts.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Continue Reading</h2>
              <Link
                href="/blog"
                className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
              >
                View All Articles
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {recentPosts.map((recentPost) => (
                <Link
                  key={recentPost.id}
                  href={`/blog/${recentPost.slug}`}
                  className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
                >
                  <div className="h-48 overflow-hidden">
                    {getImageUrl(recentPost.cover_image) ? (
                      <img
                        src={getImageUrl(recentPost.cover_image)!}
                        alt={recentPost.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        <Eye className="h-12 w-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {recentPost.title}
                    </h3>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(recentPost.published_date || recentPost.created_at)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}