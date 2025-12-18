'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { portfolioApi } from '@/lib/api';
import type { PortfolioProject } from '@/lib/types';
import { 
  ArrowLeft, 
  Briefcase, 
  Edit, 
  ExternalLink, 
  Github, 
  Star, 
  Eye, 
  EyeOff,
  Folder,
  Calendar,
  Link as LinkIcon,
  Tag,
  ChevronRight,
  Image as ImageIcon,
  Trash2,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function PortfolioDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<PortfolioProject | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    fetchProject();
  }, [slug]);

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

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await portfolioApi.getProjects();
      
      if (response.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const foundProject = data.find(p => p.slug === slug);
        
        if (foundProject) {
          setProject(foundProject);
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

  const handleDelete = async () => {
    if (!project || !confirm(`Are you sure you want to delete "${project.title}"?`)) {
      return;
    }

    try {
      await portfolioApi.deleteProject(project.slug);
      toast.success('Project deleted successfully');
      router.push('/admin/portfolio');
    } catch (error) {
      console.error('Error deleting project:', error);
      toast.error('Failed to delete project');
    }
  };

  const handleRestore = async () => {
    if (!project) return;

    try {
      await portfolioApi.restoreProject(project.slug);
      toast.success('Project restored successfully');
      router.push('/admin/portfolio');
    } catch (error) {
      console.error('Error restoring project:', error);
      toast.error('Failed to restore project');
    }
  };

  const handleToggleActive = async () => {
    if (!project) return;

    try {
      const updatedProject = { ...project, is_active: !project.is_active };
      const response = await portfolioApi.updateProject(project.slug, updatedProject);
      
      if (response.data) {
        setProject(response.data);
        toast.success(`Project ${project.is_active ? 'deactivated' : 'activated'} successfully`);
      }
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    }
  };

  const handleToggleFeatured = async () => {
    if (!project) return;

    try {
      const updatedProject = { ...project, is_featured: !project.is_featured };
      const response = await portfolioApi.updateProject(project.slug, updatedProject);
      
      if (response.data) {
        setProject(response.data);
        toast.success(`Project ${project.is_featured ? 'removed from' : 'added to'} featured`);
      }
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    }
  };

  if (!user || (!user.is_superuser && !user.is_owner)) {
    return null;
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-8"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Project not found</h3>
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
    <div className="max-w-6xl mx-auto">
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
            <h1 className="text-3xl font-bold text-gray-900">{project.title}</h1>
            <div className="flex items-center mt-2 space-x-3">
              <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded">
                {project.slug}
              </span>
              {project.is_deleted && (
                <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                  Deleted
                </span>
              )}
              {!project.is_active && !project.is_deleted && (
                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                  Inactive
                </span>
              )}
              {project.is_featured && (
                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                  Featured
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleToggleActive}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
              title={project.is_active ? 'Deactivate' : 'Activate'}
            >
              {project.is_active ? (
                <Eye className="h-5 w-5" />
              ) : (
                <EyeOff className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={handleToggleFeatured}
              className={`p-2 ${project.is_featured ? 'text-yellow-500' : 'text-gray-600'} hover:text-yellow-600 hover:bg-gray-100 rounded-lg`}
              title={project.is_featured ? 'Remove from featured' : 'Add to featured'}
            >
              <Star className={`h-5 w-5 ${project.is_featured ? 'fill-current' : ''}`} />
            </button>
            <Link
              href={`/admin/portfolio/${project.slug}/edit`}
              className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg"
              title="Edit"
            >
              <Edit className="h-5 w-5" />
            </Link>
            {project.is_deleted ? (
              <button
                onClick={handleRestore}
                className="p-2 text-green-600 hover:text-green-900 hover:bg-green-50 rounded-lg"
                title="Restore"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
              </button>
            ) : (
              <button
                onClick={handleDelete}
                className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg"
                title="Delete"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Images Gallery */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8">
            {project.images && project.images.length > 0 ? (
              <>
                {/* Main Image */}
                <div className="h-96 bg-gray-100 relative overflow-hidden">
                  {(() => {
                    const image = project.images[activeImageIndex];
                    const imageUrl = getImageUrl(image.image);
                    
                    return imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={image.alt_text || project.title}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = `
                              <div class="w-full h-full flex flex-col items-center justify-center">
                                <ImageIcon class="h-16 w-16 text-gray-400 mb-4" />
                                <span class="text-gray-500">Image failed to load</span>
                              </div>
                            `;
                          }
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center">
                        <ImageIcon className="h-16 w-16 text-gray-400 mb-4" />
                        <span className="text-gray-500">No image available</span>
                      </div>
                    );
                  })()}
                  {project.images[activeImageIndex].is_primary && (
                    <span className="absolute top-4 left-4 px-3 py-1 text-sm font-medium bg-blue-500 text-white rounded">
                      Primary Image
                    </span>
                  )}
                </div>
                
                {/* Thumbnails */}
                {project.images.length > 1 && (
                  <div className="p-4 bg-gray-50 border-t border-gray-200">
                    <div className="flex space-x-2 overflow-x-auto">
                      {project.images.map((image, index) => {
                        const thumbUrl = getImageUrl(image.image);
                        
                        return (
                          <button
                            key={image.id}
                            onClick={() => setActiveImageIndex(index)}
                            className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                              activeImageIndex === index 
                                ? 'border-black' 
                                : 'border-transparent hover:border-gray-300'
                            }`}
                          >
                            {thumbUrl ? (
                              <img
                                src={thumbUrl}
                                alt={`Thumbnail ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const parent = target.parentElement;
                                  if (parent) {
                                    parent.innerHTML = `
                                      <div class="w-full h-full flex items-center justify-center bg-gray-200">
                                        <ImageIcon class="h-6 w-6 text-gray-400" />
                                      </div>
                                    `;
                                  }
                                }}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-200">
                                <ImageIcon className="h-6 w-6 text-gray-400" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="h-96 bg-gray-100 flex flex-col items-center justify-center">
                <ImageIcon className="h-16 w-16 text-gray-400 mb-4" />
                <p className="text-gray-500">No images available</p>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4">Description</h3>
            <div className="prose max-w-none text-gray-700">
              {project.description.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-4">{paragraph}</p>
              ))}
            </div>
          </div>

          {/* Technologies */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Technologies Used</h3>
            <div className="flex flex-wrap gap-2">
              {project.technologies?.map((tech, index) => (
                <span 
                  key={index} 
                  className="px-3 py-1.5 bg-gray-100 text-gray-800 text-sm rounded-lg flex items-center"
                >
                  <Tag className="h-3 w-3 mr-2" />
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Categories */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4">Categories</h3>
            <div className="space-y-2">
              {project.categories.map(category => (
                <div key={category.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Folder className="h-4 w-4 text-gray-500 mr-3" />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </div>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4">Project Links</h3>
            <div className="space-y-3">
              {project.project_url && (
                <a
                  href={project.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3 group-hover:bg-black group-hover:text-white transition-colors">
                      <ExternalLink className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-medium">Live Project</div>
                      <div className="text-sm text-gray-500 truncate max-w-[180px]">
                        {project.project_url.replace(/^https?:\/\//, '')}
                      </div>
                    </div>
                  </div>
                  <LinkIcon className="h-4 w-4 text-gray-400" />
                </a>
              )}
              
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3 group-hover:bg-black group-hover:text-white transition-colors">
                      <Github className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-medium">GitHub Repository</div>
                      <div className="text-sm text-gray-500 truncate max-w-[180px]">
                        {project.github_url.replace(/^https?:\/\//, '')}
                      </div>
                    </div>
                  </div>
                  <LinkIcon className="h-4 w-4 text-gray-400" />
                </a>
              )}
              
              {!project.project_url && !project.github_url && (
                <div className="text-center py-6 text-gray-500">
                  <LinkIcon className="h-8 w-8 mx-auto mb-2" />
                  <p>No links added</p>
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Project Details</h3>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm text-gray-500 mb-1">Display Priority</dt>
                <dd className="font-medium">{project.display_priority}</dd>
              </div>
              
              <div>
                <dt className="text-sm text-gray-500 mb-1">Status</dt>
                <dd>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    project.is_deleted ? 'bg-red-100 text-red-800' :
                    project.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {project.is_deleted ? 'Deleted' : project.is_active ? 'Active' : 'Inactive'}
                  </span>
                </dd>
              </div>
              
              <div>
                <dt className="text-sm text-gray-500 mb-1">Created</dt>
                <dd className="font-medium flex items-center">
                  <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                  {new Date(project.created_at).toLocaleDateString()}
                </dd>
              </div>
              
              <div>
                <dt className="text-sm text-gray-500 mb-1">Last Updated</dt>
                <dd className="font-medium flex items-center">
                  <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                  {new Date(project.updated_at).toLocaleDateString()}
                </dd>
              </div>
              
              <div>
                <dt className="text-sm text-gray-500 mb-1">Images</dt>
                <dd className="font-medium">{project.images.length}</dd>
              </div>
            </dl>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 space-y-3">
            <Link
              href={`/admin/portfolio/${project.slug}/edit`}
              className="block w-full text-center px-4 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              Edit Project
            </Link>
            {project.is_deleted ? (
              <button
                onClick={handleRestore}
                className="block w-full text-center px-4 py-3 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors"
              >
                Restore Project
              </button>
            ) : (
              <button
                onClick={handleDelete}
                className="block w-full text-center px-4 py-3 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
              >
                Delete Project
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

