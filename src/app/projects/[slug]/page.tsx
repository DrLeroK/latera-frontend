// app/projects/[slug]/page.tsx - FINAL VERSION
'use client';

import React, { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Github,
  Calendar,
  Tag,
  Code,
  ChevronRight,
  ChevronLeft,
  Star,
  Eye,
  Globe,
  Database,
  Smartphone,
  Server,
  Sparkles,
  Target,
  Zap,
  Users,
  Layers,
  Download,
  Maximize2,
  Award,
} from 'lucide-react';
import Link from 'next/link';
import { portfolioApi } from '@/lib/api';
import type { PortfolioProject, Category } from '@/lib/types';

export default function ProjectDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [project, setProject] = useState<PortfolioProject | null>(null);
  const [relatedProjects, setRelatedProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [imageLoading, setImageLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (slug) {
      fetchProject();
    }
  }, [slug]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await portfolioApi.getProjectBySlug(slug);
      
      if (response.data) {
        setProject(response.data);
        fetchRelatedProjects(response.data);
      } else {
        setError(response.error || 'Project not found');
      }
    } catch (error: any) {
      console.error('Error fetching project:', error);
      setError(error.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedProjects = async (currentProject: PortfolioProject) => {
    try {
      const response = await portfolioApi.getPublicProjects({
        category: currentProject.categories?.[0]?.slug,
        page_size: 3,
      });

      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const filtered = data
          .filter(p => p.id !== currentProject.id && !p.is_deleted)
          .slice(0, 3);
        setRelatedProjects(filtered);
      }
    } catch (error) {
      console.error('Error fetching related projects:', error);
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

  const nextImage = () => {
    if (project?.images && project.images.length > 0) {
      setActiveImageIndex((prev) =>
        prev === project.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (project?.images && project.images.length > 0) {
      setActiveImageIndex((prev) =>
        prev === 0 ? project.images.length - 1 : prev - 1
      );
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const downloadImage = () => {
    const activeImage = project?.images?.[activeImageIndex];
    if (activeImage) {
      const imageUrl = getImageUrl(activeImage.image);
      if (imageUrl) {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `${project?.title}-${activeImageIndex + 1}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  };

  const getTechnologyColor = (tech: string) => {
    const techLower = tech.toLowerCase();
    if (techLower.includes('react')) return 'bg-blue-500/10 text-blue-600 border-blue-200';
    if (techLower.includes('next')) return 'bg-gray-900/10 text-gray-900 border-gray-200';
    if (techLower.includes('typescript')) return 'bg-blue-600/10 text-blue-700 border-blue-200';
    if (techLower.includes('javascript')) return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
    if (techLower.includes('django') || techLower.includes('python')) return 'bg-green-500/10 text-green-700 border-green-200';
    if (techLower.includes('tailwind')) return 'bg-cyan-500/10 text-cyan-700 border-cyan-200';
    if (techLower.includes('postgres') || techLower.includes('mongodb')) return 'bg-purple-500/10 text-purple-700 border-purple-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Eye className="h-10 w-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Project Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The project you are looking for does not exist.'}</p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/projects"
              className="px-6 py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
            >
              Browse Projects
            </Link>
            <Link
              href="/"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeImage = project.images?.[activeImageIndex];
  const activeImageUrl = activeImage ? getImageUrl(activeImage.image) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Sticky Header */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-lg border-b border-gray-100 supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/projects"
              className="inline-flex items-center gap-3 text-gray-600 hover:text-black transition-colors group"
            >
              <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium hidden sm:inline">Back to Projects</span>
            </Link>
            
            <div className="flex items-center gap-3">
              {project.project_url && (
                <a
                  href={project.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base"
                >
                  <Globe className="h-4 w-4" />
                  <span className="hidden sm:inline">Live Demo</span>
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors font-medium text-sm sm:text-base"
                >
                  <Github className="h-4 w-4" />
                  <span className="hidden sm:inline">Source Code</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pb-20">
        {/* Image Gallery - FULLY VISIBLE AT TOP */}
        {project.images && project.images.length > 0 && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            {/* Big Main Image - NO OVERLAYS OBSCURING IT */}
            <div className="relative w-full h-[60vh] sm:h-[70vh] md:h-[80vh] bg-gray-100">
              {activeImageUrl ? (
                <img
                  src={activeImageUrl}
                  alt={project.title}
                  className={`w-full h-full object-contain transition-opacity duration-500 ${
                    imageLoading ? 'opacity-0' : 'opacity-100'
                  }`}
                  onLoad={() => setImageLoading(false)}
                  onError={() => setImageLoading(false)}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center">
                  <Eye className="h-16 w-16 text-gray-400 mb-4" />
                  <p className="text-gray-500">Image not available</p>
                </div>
              )}
              
              {/* Navigation Controls - VISIBLE OVERLAY */}
              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
                <div className="flex items-center gap-4 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-xl">
                  {/* Previous Button */}
                  {project.images.length > 1 && (
                    <button
                      onClick={prevImage}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5 text-gray-700" />
                    </button>
                  )}
                  
                  {/* Image Counter */}
                  {project.images.length > 1 && (
                    <div className="px-3 py-1 bg-gray-900 text-white rounded-full text-sm font-medium min-w-[70px] text-center">
                      {activeImageIndex + 1} / {project.images.length}
                    </div>
                  )}
                  
                  {/* Next Button */}
                  {project.images.length > 1 && (
                    <button
                      onClick={nextImage}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5 text-gray-700" />
                    </button>
                  )}
                  
                  {/* Action Buttons - SEPARATE VISIBLE GROUP */}
                  <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
                    <button
                      onClick={downloadImage}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                      aria-label="Download image"
                      title="Download image"
                    >
                      <Download className="h-5 w-5 text-gray-700" />
                    </button>
                    <button
                      onClick={toggleFullscreen}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                      aria-label="Fullscreen"
                      title="Fullscreen view"
                    >
                      <Maximize2 className="h-5 w-5 text-gray-700" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Thumbnails Grid - VISIBLE UNDER MAIN IMAGE */}
            {project.images.length > 1 && (
              <div className="mt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
                  {project.images.map((image, index) => {
                    const imageUrl = getImageUrl(image.image);
                    return (
                      <button
                        key={image.id}
                        onClick={() => setActiveImageIndex(index)}
                        className={`flex-shrink-0 relative rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                          activeImageIndex === index
                            ? 'border-black scale-105 shadow-lg'
                            : 'border-gray-200 hover:border-gray-400 hover:scale-105'
                        }`}
                      >
                        <div className="w-24 h-20 md:w-32 md:h-24">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={`${project.title} thumbnail ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                              <Layers className="h-6 w-6 text-gray-500" />
                            </div>
                          )}
                        </div>
                        {activeImageIndex === index && (
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                              <Eye className="h-4 w-4 text-black" />
                            </div>
                          </div>
                        )}
                        <div className="absolute bottom-1 right-1 w-6 h-6 bg-black text-white rounded-full text-xs flex items-center justify-center">
                          {index + 1}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-center text-gray-600 text-sm mt-2">
                  Click thumbnails to view different images
                </p>
              </div>
            )}
          </motion.section>
        )}

        {/* Project Info - AFTER IMAGES */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
        >
          <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-6 sm:p-8 lg:p-12">
            {/* Project Header */}
            <div className="mb-10">
              <div className="flex flex-wrap items-center gap-4 mb-6">
                {project.is_featured && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-sm font-bold rounded-full">
                    <Star className="h-4 w-4" />
                    Featured Project
                  </span>
                )}
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="h-5 w-5" />
                  <span className="text-sm sm:text-base">{formatDate(project.created_at)}</span>
                </div>
              </div>
              
              {/* Project Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-6 leading-tight text-gray-900">
                {project.title}
              </h1>
              
              {/* Description - FULLY VISIBLE */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Eye className="h-5 w-5 text-gray-700" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Project Overview</h2>
                </div>
                <p className="text-lg text-gray-700 leading-relaxed max-w-4xl">
                  {project.description}
                </p>
              </div>
              
              {/* Categories */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Tag className="h-5 w-5 text-gray-700" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Categories</h2>
                </div>
                <div className="flex flex-wrap gap-3">
                  {project.categories?.map((category) => (
                    <Link
                      key={category.id}
                      href={`/projects?category=${category.slug}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl transition-colors group font-medium"
                    >
                      {category.name}
                      <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Technologies Section */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-r from-gray-900 to-black rounded-2xl">
                  <Code className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Technologies Used</h2>
                  <p className="text-gray-600">Modern stack for exceptional performance</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {project.technologies?.map((tech, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-2xl border ${getTechnologyColor(tech)} transition-all hover:scale-105 hover:shadow-lg`}
                  >
                    <div className="flex items-center mb-2">
                      <span className="font-bold">{tech}</span>
                    </div>
                    <div className="text-xs opacity-75">
                      {tech.toLowerCase().includes('react') && 'Frontend library'}
                      {tech.toLowerCase().includes('next') && 'React framework'}
                      {tech.toLowerCase().includes('typescript') && 'Type-safe JS'}
                      {tech.toLowerCase().includes('django') && 'Python framework'}
                      {tech.toLowerCase().includes('tailwind') && 'CSS framework'}
                      {tech.toLowerCase().includes('postgres') && 'Database'}
                      {tech.toLowerCase().includes('mongodb') && 'NoSQL database'}
                      {!tech.toLowerCase().includes('react') && !tech.toLowerCase().includes('next') && 
                       !tech.toLowerCase().includes('typescript') && !tech.toLowerCase().includes('django') &&
                       !tech.toLowerCase().includes('tailwind') && !tech.toLowerCase().includes('postgres') &&
                       !tech.toLowerCase().includes('mongodb') && 'Technology'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Project Details */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl">
                  <Target className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Project Highlights</h2>
                  <p className="text-gray-600">Key features and accomplishments</p>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-amber-500" />
                    Features
                  </h3>
                  <ul className="space-y-3">
                    {[
                      'Responsive across all devices',
                      'Optimized performance',
                      'Clean code architecture',
                      'Secure authentication',
                      'Scalable infrastructure',
                      'Intuitive user interface',
                      'Comprehensive testing',
                      'SEO optimized',
                    ].map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Award className="h-5 w-5 text-blue-500" />
                    Achievements
                  </h3>
                  <ul className="space-y-3">
                    {[
                      'High client satisfaction rate',
                      'Excellent performance scores',
                      'Clean and maintainable codebase',
                      'On-time delivery',
                      'Exceeded expectations',
                      'Positive user feedback',
                    ].map((achievement, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-gray-700">{achievement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            
            {/* Action Buttons - FULLY VISIBLE */}
            <div className="flex flex-col sm:flex-row gap-4 pt-10 border-t border-gray-200">
              {project.project_url && (
                <a
                  href={project.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-4 px-6 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:shadow-xl transition-all hover:scale-[1.02] text-center font-bold flex items-center justify-center gap-3"
                >
                  <Globe className="h-5 w-5" />
                  Visit Live Site
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-4 px-6 border-2 border-gray-900 text-gray-900 rounded-xl hover:bg-gray-50 transition-all hover:scale-[1.02] text-center font-bold flex items-center justify-center gap-3"
                >
                  <Github className="h-5 w-5" />
                  View Source Code
                </a>
              )}
              <Link
                href="/contact"
                className="flex-1 py-4 px-6 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:shadow-xl transition-all hover:scale-[1.02] text-center font-bold flex items-center justify-center gap-3"
              >
                <Users className="h-5 w-5" />
                Hire Me
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-12">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">Related Projects</h2>
                <p className="text-gray-600">Explore more projects in similar categories</p>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 text-black hover:text-gray-700 font-bold transition-colors"
              >
                View All Projects
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedProjects.map((relatedProject) => {
                const primaryImage = relatedProject.images?.find(img => img.is_primary) || relatedProject.images?.[0];
                const imageUrl = primaryImage ? getImageUrl(primaryImage.image) : null;
                
                return (
                  <Link
                    key={relatedProject.id}
                    href={`/projects/${relatedProject.slug}`}
                    className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                  >
                    <div className="relative h-48 overflow-hidden">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={relatedProject.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                          <Layers className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    </div>
                    <div className="p-6">
                      <h3 className="font-bold text-gray-900 mb-2 line-clamp-1">{relatedProject.title}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{relatedProject.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Calendar className="h-4 w-4" />
                          {new Date(relatedProject.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                        <span className="text-sm font-medium bg-gray-100 text-gray-800 px-3 py-1 rounded-full">
                          {relatedProject.display_priority}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* CTA Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
        >
          <div className="bg-gradient-to-r from-gray-900 to-black rounded-3xl p-8 lg:p-12 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-3xl"></div>
            
            <div className="relative z-10 text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8">
                <Sparkles className="h-4 w-4 text-white" />
                <span className="text-sm font-bold text-white tracking-wide">READY TO COLLABORATE?</span>
              </div>
              
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-6">
                Have a Similar Project in Mind?
              </h2>
              
              <p className="text-gray-300 mb-10 text-base sm:text-lg leading-relaxed">
                Let's work together to bring your ideas to life with modern technologies, 
                best practices, and attention to detail that makes your project stand out.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 text-base sm:text-lg font-bold bg-white text-black rounded-xl hover:bg-gray-100 transition-all hover:scale-105 shadow-2xl"
                >
                  <Users className="h-5 w-5" />
                  Start a Project
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 text-base sm:text-lg font-bold bg-transparent border-2 border-white text-white rounded-xl hover:bg-white/10 transition-all"
                >
                  <Eye className="h-5 w-5" />
                  Browse More Projects
                </Link>
              </div>
            </div>
          </div>
        </motion.section>
      </main>
    </div>
  );
}

