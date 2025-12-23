// src/components/home/FeaturedProjects.tsx - FIXED IMAGE URLS
'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Github, Star, Sparkles, Eye, Zap, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import { portfolioApi } from '@/lib/api';
import type { PortfolioProject } from '@/lib/types';

export default function FeaturedProjects() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFeaturedProjects();
  }, []);

  const fetchFeaturedProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // console.log('Fetching projects from:', process.env.NEXT_PUBLIC_API_URL);
      
      // Try to fetch projects
      const response = await portfolioApi.getPublicProjects();
      
      if (response.data) {
        // console.log('API Response received:', response);
        
        // Handle different response formats
        let data: PortfolioProject[] = [];
        
        if (Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data.results && Array.isArray(response.data.results)) {
          data = response.data.results;
        } else if (typeof response.data === 'object') {
          // Try to extract array from object
          data = Object.values(response.data).find(val => Array.isArray(val)) || [];
        }
        
        // console.log('Processed data:', data);
        // console.log('Number of projects:', data.length);
        
        // if (data.length > 0) {
        //   console.log('First project properties:', {
        //     title: data[0].title,
        //     is_featured: data[0].is_featured,
        //     is_active: data[0].is_active,
        //     is_deleted: data[0].is_deleted,
        //     categories: data[0].categories,
        //     technologies: data[0].technologies,
        //     images: data[0].images,
        //     image_urls: data[0].images?.map(img => getImageUrl(img.image))
        //   });
        // }
        
        // Filter for featured projects
        const featuredProjects = data
          .filter(project => {
            // Make filtering less strict for debugging
            const isFeatured = project.is_featured === true;
            const isActive = project.is_active !== false; // default to true if undefined
            const notDeleted = project.is_deleted !== true; // default to false if undefined
            
            // console.log(`Project "${project.title}":`, {
            //   is_featured: project.is_featured,
            //   is_active: project.is_active,
            //   is_deleted: project.is_deleted,
            //   passes: isFeatured && isActive && notDeleted
            // });
            
            return isFeatured && isActive && notDeleted;
          })
          .sort((a, b) => (b.display_priority || 0) - (a.display_priority || 0))
          .slice(0, 3);
        
        // console.log('Featured projects found:', featuredProjects.length);
        setProjects(featuredProjects);
        
      } else if (response.error) {
        // console.error('API Error response:', response);
        setError(response.error || 'Unknown API error');
      } else {
        // console.error('Unexpected response format:', response);
        setError('Unexpected response format from server');
      }
      
    } catch (error: any) {
      // console.error('Fetch error details:', error);
      setError(error.message || 'Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  // FIXED: Proper image URL construction
  const getImageUrl = (imagePath: string | null | undefined): string | null => {
    if (!imagePath) return null;
    
    // If it's already a full URL, return as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // Handle relative paths
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    
    // Check if the path starts with /media/
    if (imagePath.startsWith('/media/')) {
      // Django media URL - remove leading slash to avoid double slash
      const cleanPath = imagePath.substring(1); // Remove leading slash
      return `${baseUrl}/${cleanPath}`;
    } else if (imagePath.startsWith('media/')) {
      // Already has media prefix
      return `${baseUrl}/${imagePath}`;
    } else {
      // Generic path
      return `${baseUrl}/media/${imagePath}`;
    }
  };

  // Always render the section, even with errors or no projects
  return (
    <section className="relative py-20 sm:py-32 bg-black overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-40">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.3) 1px, transparent 1px),
                             linear-gradient(to bottom, rgba(255,255,255,0.3) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
            backgroundColor: 'black'
          }}
        ></div>
      </div>

      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header - Always show */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-2xl mb-8">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <span className="text-sm font-bold text-white tracking-wide">FEATURED WORK</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-white drop-shadow-2xl">
              Featured Projects
            </span>
          </h2>
          
          <p className="text-xl text-gray-300 max-w-3xl mx-auto font-medium">
            Selected works that showcase my expertise in modern web development
          </p>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-white/10 to-white/5 rounded-full mb-6">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/30 border-t-white"></div>
            </div>
            <p className="text-white/70">Loading featured projects...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-10">
            <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-800 max-w-2xl mx-auto">
              <p className="text-white/70 mb-4">Unable to load featured projects</p>
              <p className="text-gray-400 text-sm mb-4">{error}</p>
              <button
                onClick={fetchFeaturedProjects}
                className="px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Projects Grid - Only show if we have projects */}
        {!loading && !error && projects.length > 0 && (
          <motion.div
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.2,
                  delayChildren: 0.3
                }
              }
            }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {projects.map((project) => {
              const primaryImage = project.images?.find(img => img.is_primary) || project.images?.[0];
              const imageUrl = getImageUrl(primaryImage?.image);
              
              // console.log(`Project: ${project.title}`);
              // console.log('Primary image:', primaryImage);
              // console.log('Image URL:', imageUrl);
              
              return (
                <motion.div
                  key={project.id}
                  variants={{
                    hidden: { y: 40, opacity: 0 },
                    visible: {
                      y: 0,
                      opacity: 1,
                      transition: {
                        duration: 0.8,
                        ease: "easeOut"
                      }
                    }
                  }}
                  className="group relative"
                >
                  {/* Project Card */}
                  <div className="relative h-full bg-gradient-to-b from-gray-900/50 to-gray-900/20 rounded-2xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
                    
                    {/* Image Container */}
                    <div className="relative h-64 overflow-hidden bg-gradient-to-br from-gray-900 to-black">
                      {imageUrl ? (
                        <>
                          <img
                            src={imageUrl}
                            alt={project.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            onError={(e) => {
                              // console.error(`Failed to load image: ${imageUrl}`);
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = `
                                  <div class="w-full h-full flex flex-col items-center justify-center">
                                    <ImageIcon class="h-12 w-12 text-gray-600 mb-3" />
                                    <p class="text-gray-500 text-sm">Image not available</p>
                                    <p class="text-gray-600 text-xs mt-1">${imageUrl?.split('/').pop() || 'Unknown'}</p>
                                  </div>
                                `;
                              }
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center">
                          <ImageIcon className="h-12 w-12 text-gray-600 mb-4" />
                          <p className="text-gray-500 text-sm">No image available</p>
                        </div>
                      )}
                      
                      {/* Featured Badge */}
                      <div className="absolute top-4 right-4">
                        <div className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full shadow-lg">
                          <Star className="h-4 w-4 text-white" />
                          <span className="text-xs font-bold text-white">FEATURED</span>
                        </div>
                      </div>
                      
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                        <div className="flex gap-3">
                          {project.project_url && (
                            <a
                              href={project.project_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ExternalLink className="h-4 w-4" />
                              Live Demo
                            </a>
                          )}
                          {project.github_url && (
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Github className="h-4 w-4" />
                              Code
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      {/* Categories */}
                      {project.categories && project.categories.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {project.categories.slice(0, 2).map(category => (
                            <span
                              key={category.id}
                              className="px-3 py-1 bg-gray-800 text-gray-300 text-xs font-medium rounded-full border border-gray-700"
                            >
                              {category.name}
                            </span>
                          ))}
                          {project.categories.length > 2 && (
                            <span className="px-3 py-1 bg-gray-800 text-gray-400 text-xs font-medium rounded-full">
                              +{project.categories.length - 2}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Title */}
                      <h3 className="text-xl font-bold text-white mb-3 line-clamp-1">
                        {project.title}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-400 mb-5 line-clamp-2 text-sm leading-relaxed">
                        {project.description}
                      </p>

                      {/* Technologies */}
                      {project.technologies && project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-6">
                          {project.technologies.slice(0, 3).map((tech, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-gray-800/50 text-gray-300 text-xs rounded-lg border border-gray-700"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.technologies.length > 3 && (
                            <span className="px-2 py-1 bg-gray-800/50 text-gray-400 text-xs rounded-lg">
                              +{project.technologies.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="group/link flex items-center gap-2 text-white hover:text-gray-300 transition-colors font-medium"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="text-sm">View Details</span>
                          <ArrowRight className="h-4 w-4 ml-1 group-hover/link:translate-x-1 transition-transform" />
                        </Link>
                        
                        {/* Project Meta */}
                        <div className="flex items-center gap-4 text-gray-500 text-xs">
                          <div className="flex items-center gap-1">
                            <Zap className="h-3 w-3" />
                            {/* <span>Priority: {project.display_priority || 0}</span> */}
                          </div>
                          <span>
                            {new Date(project.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* No Projects Message */}
        {!loading && !error && projects.length === 0 && (
          <div className="text-center py-10">
            <div className="bg-gray-900/50 p-8 rounded-lg border border-gray-800 max-w-2xl mx-auto">
              <Star className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-white/70 mb-4">No featured projects available</p>
              <p className="text-gray-400 text-sm mb-6">
                Check back soon or explore all projects below.
              </p>
            </div>
          </div>
        )}

        {/* CTA - Always show */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <Link
            href="/projects"
            className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-white to-gray-50 text-black rounded-xl font-bold hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
          >
            <span className="font-extrabold">VIEW ALL PROJECTS</span>
            <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform duration-300" />
          </Link>
          
          <p className="text-gray-400 mt-6 text-sm">
            Explore more of my work and case studies
          </p>
        </motion.div>
      </div>
    </section>
  );
}