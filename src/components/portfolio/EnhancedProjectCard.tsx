'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ExternalLink, 
  Github, 
  Star, 
  ArrowRight, 
  Eye,
  Layers,
  Calendar,
  ChevronRight
} from 'lucide-react';
import type { PortfolioProject } from '@/lib/types';
import { getImageUrl, getImageAlt } from '@/lib/utils/image';
import EnhancedLoading from '@/components/ui/EnhancedLoading';

interface EnhancedProjectCardProps {
  project: PortfolioProject;
  viewMode: 'grid' | 'list';
  priority?: boolean;
}

export default function EnhancedProjectCard({ 
  project, 
  viewMode, 
  priority = false 
}: EnhancedProjectCardProps) {
  const router = useRouter();
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  
  const primaryImage = project.images?.find(img => img.is_primary) || project.images?.[0];
  const imageUrl = primaryImage ? getImageUrl(primaryImage.image) : null;
  const imageAlt = getImageAlt(primaryImage?.alt_text, project.title);
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short'
    });
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Only navigate if the click wasn't on a button or link
    if (!(e.target as HTMLElement).closest('button, a')) {
      router.push(`/projects/${project.slug}`);
    }
  };

  const renderTechnologies = () => {
    if (!project.technologies || project.technologies.length === 0) return null;
    
    return (
      <div className="flex flex-wrap gap-2">
        {project.technologies.slice(0, 3).map((tech, idx) => (
          <span
            key={idx}
            className="px-3 py-1.5 bg-gradient-to-r from-gray-900 to-black text-white text-xs font-medium rounded-full shadow-sm"
          >
            {tech}
          </span>
        ))}
        {project.technologies.length > 3 && (
          <span className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
            +{project.technologies.length - 3}
          </span>
        )}
      </div>
    );
  };

  const renderCategories = () => {
    if (!project.categories || project.categories.length === 0) return null;
    
    return (
      <div className="flex flex-wrap gap-2">
        {project.categories.slice(0, 2).map(category => (
          <a
            key={category.id}
            href={`/projects?category=${category.slug}`}
            className="inline-flex items-center px-3 py-1.5 bg-gray-50 text-gray-700 text-xs font-medium rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <Layers className="h-3 w-3 mr-1.5" />
            {category.name}
          </a>
        ))}
        {project.categories.length > 2 && (
          <span className="px-3 py-1.5 bg-gray-50 text-gray-500 text-xs font-medium rounded-full border border-gray-200">
            +{project.categories.length - 2}
          </span>
        )}
      </div>
    );
  };

  if (viewMode === 'list') {
    return (
      <div 
        onClick={handleCardClick}
        className="group bg-white border border-gray-200 rounded-3xl p-6 hover:shadow-2xl hover:border-gray-300 transition-all duration-500 hover:scale-[1.005] cursor-pointer"
      >
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Image Section - Updated to show full image */}
          <div className="lg:w-2/5 relative overflow-hidden rounded-2xl cursor-pointer">
            <div className="relative h-72 rounded-2xl overflow-hidden bg-gray-100">
              {imageLoading && !imageError && (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse flex items-center justify-center">
                  <EnhancedLoading type="dots" size="md" />
                </div>
              )}
              
              {imageUrl && !imageError ? (
                <img
                  src={imageUrl}
                  alt={imageAlt}
                  className={`w-full h-full object-contain transition-all duration-700 ${
                    imageLoading ? 'opacity-0' : 'opacity-100'
                  }`}
                  onLoad={() => setImageLoading(false)}
                  onError={() => {
                    setImageLoading(false);
                    setImageError(true);
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                  <div className="text-center">
                    <Eye className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">Project Preview</p>
                  </div>
                </div>
              )}
              
              {/* Overlay Gradient - Reduced opacity to see title */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Featured Badge */}
              {project.is_featured && (
                <div className="absolute top-4 right-4">
                  <div className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-full shadow-lg backdrop-blur-sm">
                    <Star className="h-4 w-4" />
                    <span className="text-xs font-bold">FEATURED</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Content Section */}
          <div className="lg:w-3/5">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-500">
                    {formatDate(project.created_at)}
                  </span>
                </div>
                {project.display_priority > 0 && (
                  <span className="px-3 py-1.5 bg-black text-white text-xs font-bold rounded-full">
                    {/* #{project.display_priority} */}
                  </span>
                )}
              </div>
              
              {/* Title - Always visible now */}
              <h3 className="text-2xl lg:text-3xl font-bold mb-4 text-gray-900 group-hover:text-gray-700 transition-colors cursor-pointer">
                {project.title}
              </h3>
              
              {renderCategories()}
            </div>

            {/* Description */}
            <p className="text-gray-600 mb-6 leading-relaxed line-clamp-3">
              {project.description}
            </p>

            {/* Technologies */}
            <div className="mb-8">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Technologies</h4>
              {renderTechnologies()}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-100">
              <button
                onClick={() => router.push(`/projects/${project.slug}`)}
                className="group/link inline-flex items-center text-black font-semibold hover:text-gray-700 transition-colors"
              >
                <span>View Project Details</span>
                <ArrowRight className="ml-3 h-5 w-5 group-hover/link:translate-x-2 transition-transform duration-300" />
              </button>
              
              <div className="flex items-center gap-4">
                {project.project_url && (
                  <a
                    href={project.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 hover:text-black transition-all duration-300 hover:scale-110"
                    title="Live Demo"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="h-5 w-5" />
                  </a>
                )}
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-gray-900 text-white rounded-lg hover:bg-black transition-all duration-300 hover:scale-110"
                    title="Source Code"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Github className="h-5 w-5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div 
      onClick={handleCardClick}
      className="group bg-white border border-gray-200 rounded-3xl overflow-hidden hover:shadow-2xl hover:border-gray-300 transition-all duration-500 h-full hover:scale-[1.02] cursor-pointer"
    >
      {/* Image Section - Updated to show full image */}
      <div className="relative h-72 overflow-hidden bg-gray-100">
        {imageLoading && !imageError && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse flex items-center justify-center">
            <EnhancedLoading type="dots" size="md" />
          </div>
        )}
        
        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={imageAlt}
            className={`w-full h-full object-contain transition-all duration-700 ${
              imageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onLoad={() => setImageLoading(false)}
            onError={() => {
              setImageLoading(false);
              setImageError(true);
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
            <div className="text-center">
              <Eye className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Project Preview</p>
            </div>
          </div>
        )}
        
        {/* Overlay Gradient - Reduced opacity */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        
        {/* Featured Badge */}
        {project.is_featured && (
          <div className="absolute top-4 right-4">
            <div className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-full shadow-lg backdrop-blur-sm">
              <Star className="h-4 w-4" />
              <span className="text-xs font-bold">FEATURED</span>
            </div>
          </div>
        )}
        
        {/* Date Badge */}
        <div className="absolute bottom-4 left-4">
          <div className="px-3 py-1.5 bg-black/80 backdrop-blur-sm text-white text-xs font-medium rounded-full">
            {formatDate(project.created_at)}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6">
        {/* Header */}
        <div className="mb-4">
          {/* Title - Always visible now */}
          <h3 className="text-xl font-bold mb-3 line-clamp-1 text-gray-900 group-hover:text-gray-700 transition-colors cursor-pointer">
            {project.title}
          </h3>
          {renderCategories()}
        </div>

        {/* Description */}
        <p className="text-gray-600 mb-6 line-clamp-2 leading-relaxed">
          {project.description}
        </p>

        {/* Technologies */}
        <div className="mb-6">
          {renderTechnologies()}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <button
            onClick={() => router.push(`/projects/${project.slug}`)}
            className="inline-flex items-center text-black font-semibold group-hover:text-gray-700 transition-colors"
          >
            View Details
            <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <div className="flex items-center gap-2">
            {project.project_url && (
              <a
                href={project.project_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-gray-400 hover:text-black transition-colors hover:scale-110"
                title="Live Demo"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-gray-400 hover:text-black transition-colors hover:scale-110"
                title="Source Code"
                onClick={(e) => e.stopPropagation()}
              >
                <Github className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}




















// // components/portfolio/EnhancedProjectCard.tsx - FIXED VERSION
// 'use client';

// import React, { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { 
//   ExternalLink, 
//   Github, 
//   Star, 
//   ArrowRight, 
//   Eye,
//   Layers,
//   Calendar,
//   ChevronRight
// } from 'lucide-react';
// import type { PortfolioProject } from '@/lib/types';
// import { getImageUrl, getImageAlt } from '@/lib/utils/image';
// import EnhancedLoading from '@/components/ui/EnhancedLoading';

// interface EnhancedProjectCardProps {
//   project: PortfolioProject;
//   viewMode: 'grid' | 'list';
//   priority?: boolean;
// }

// export default function EnhancedProjectCard({ 
//   project, 
//   viewMode, 
//   priority = false 
// }: EnhancedProjectCardProps) {
//   const router = useRouter();
//   const [imageLoading, setImageLoading] = useState(true);
//   const [imageError, setImageError] = useState(false);
  
//   const primaryImage = project.images?.find(img => img.is_primary) || project.images?.[0];
//   const imageUrl = primaryImage ? getImageUrl(primaryImage.image) : null;
//   const imageAlt = getImageAlt(primaryImage?.alt_text, project.title);
  
//   const formatDate = (dateString: string) => {
//     return new Date(dateString).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short'
//     });
//   };

//   const handleCardClick = (e: React.MouseEvent) => {
//     // Only navigate if the click wasn't on a button or link
//     if (!(e.target as HTMLElement).closest('button, a')) {
//       router.push(`/projects/${project.slug}`);
//     }
//   };

//   const renderTechnologies = () => {
//     if (!project.technologies || project.technologies.length === 0) return null;
    
//     return (
//       <div className="flex flex-wrap gap-2">
//         {project.technologies.slice(0, 3).map((tech, idx) => (
//           <span
//             key={idx}
//             className="px-3 py-1.5 bg-gradient-to-r from-gray-900 to-black text-white text-xs font-medium rounded-full shadow-sm"
//           >
//             {tech}
//           </span>
//         ))}
//         {project.technologies.length > 3 && (
//           <span className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
//             +{project.technologies.length - 3}
//           </span>
//         )}
//       </div>
//     );
//   };

//   const renderCategories = () => {
//     if (!project.categories || project.categories.length === 0) return null;
    
//     return (
//       <div className="flex flex-wrap gap-2">
//         {project.categories.slice(0, 2).map(category => (
//           <a
//             key={category.id}
//             href={`/projects?category=${category.slug}`}
//             className="inline-flex items-center px-3 py-1.5 bg-gray-50 text-gray-700 text-xs font-medium rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <Layers className="h-3 w-3 mr-1.5" />
//             {category.name}
//           </a>
//         ))}
//         {project.categories.length > 2 && (
//           <span className="px-3 py-1.5 bg-gray-50 text-gray-500 text-xs font-medium rounded-full border border-gray-200">
//             +{project.categories.length - 2}
//           </span>
//         )}
//       </div>
//     );
//   };

//   if (viewMode === 'list') {
//     return (
//       <div 
//         onClick={handleCardClick}
//         className="group bg-white border border-gray-200 rounded-3xl p-6 hover:shadow-2xl hover:border-gray-300 transition-all duration-500 hover:scale-[1.005] cursor-pointer"
//       >
//         <div className="flex flex-col lg:flex-row gap-8">
//           {/* Image Section */}
//           <div className="lg:w-2/5 relative overflow-hidden rounded-2xl cursor-pointer">
//             <div className="relative h-64 lg:h-full rounded-2xl overflow-hidden">
//               {imageLoading && !imageError && (
//                 <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse flex items-center justify-center">
//                   <EnhancedLoading type="dots" size="md" />
//                 </div>
//               )}
              
//               {imageUrl && !imageError ? (
//                 <img
//                   src={imageUrl}
//                   alt={imageAlt}
//                   className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${
//                     imageLoading ? 'opacity-0' : 'opacity-100'
//                   }`}
//                   onLoad={() => setImageLoading(false)}
//                   onError={() => {
//                     setImageLoading(false);
//                     setImageError(true);
//                   }}
//                 />
//               ) : (
//                 <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
//                   <div className="text-center">
//                     <Eye className="h-12 w-12 text-gray-400 mx-auto mb-3" />
//                     <p className="text-gray-500 text-sm">Project Preview</p>
//                   </div>
//                 </div>
//               )}
              
//               {/* Overlay Gradient */}
//               <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
//               {/* Featured Badge */}
//               {project.is_featured && (
//                 <div className="absolute top-4 right-4">
//                   <div className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-full shadow-lg backdrop-blur-sm">
//                     <Star className="h-4 w-4" />
//                     <span className="text-xs font-bold">FEATURED</span>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Content Section */}
//           <div className="lg:w-3/5">
//             {/* Header */}
//             <div className="mb-6">
//               <div className="flex items-center justify-between mb-4">
//                 <div className="flex items-center gap-3">
//                   <Calendar className="h-5 w-5 text-gray-400" />
//                   <span className="text-sm text-gray-500">
//                     {formatDate(project.created_at)}
//                   </span>
//                 </div>
//                 {project.display_priority > 0 && (
//                   <span className="px-3 py-1.5 bg-black text-white text-xs font-bold rounded-full">
//                     #{project.display_priority}
//                   </span>
//                 )}
//               </div>
              
//               <h3 className="text-2xl lg:text-3xl font-bold mb-4 group-hover:text-gray-700 transition-colors cursor-pointer">
//                 {project.title}
//               </h3>
              
//               {renderCategories()}
//             </div>

//             {/* Description */}
//             <p className="text-gray-600 mb-6 leading-relaxed line-clamp-3">
//               {project.description}
//             </p>

//             {/* Technologies */}
//             <div className="mb-8">
//               <h4 className="text-sm font-semibold text-gray-900 mb-3">Technologies</h4>
//               {renderTechnologies()}
//             </div>

//             {/* Footer Actions */}
//             <div className="flex items-center justify-between pt-6 border-t border-gray-100">
//               <button
//                 onClick={() => router.push(`/projects/${project.slug}`)}
//                 className="group/link inline-flex items-center text-black font-semibold hover:text-gray-700 transition-colors"
//               >
//                 <span>View Project Details</span>
//                 <ArrowRight className="ml-3 h-5 w-5 group-hover/link:translate-x-2 transition-transform duration-300" />
//               </button>
              
//               <div className="flex items-center gap-4">
//                 {project.project_url && (
//                   <a
//                     href={project.project_url}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 hover:text-black transition-all duration-300 hover:scale-110"
//                     title="Live Demo"
//                     onClick={(e) => e.stopPropagation()}
//                   >
//                     <ExternalLink className="h-5 w-5" />
//                   </a>
//                 )}
//                 {project.github_url && (
//                   <a
//                     href={project.github_url}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="p-2 bg-gray-900 text-white rounded-lg hover:bg-black transition-all duration-300 hover:scale-110"
//                     title="Source Code"
//                     onClick={(e) => e.stopPropagation()}
//                   >
//                     <Github className="h-5 w-5" />
//                   </a>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Grid View
//   return (
//     <div 
//       onClick={handleCardClick}
//       className="group bg-white border border-gray-200 rounded-3xl overflow-hidden hover:shadow-2xl hover:border-gray-300 transition-all duration-500 h-full hover:scale-[1.02] cursor-pointer"
//     >
//       {/* Image Section */}
//       <div className="relative h-72 overflow-hidden">
//         {imageLoading && !imageError && (
//           <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse flex items-center justify-center">
//             <EnhancedLoading type="dots" size="md" />
//           </div>
//         )}
        
//         {imageUrl && !imageError ? (
//           <img
//             src={imageUrl}
//             alt={imageAlt}
//             className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${
//               imageLoading ? 'opacity-0' : 'opacity-100'
//             }`}
//             onLoad={() => setImageLoading(false)}
//             onError={() => {
//               setImageLoading(false);
//               setImageError(true);
//             }}
//           />
//         ) : (
//           <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
//             <div className="text-center">
//               <Eye className="h-12 w-12 text-gray-400 mx-auto mb-3" />
//               <p className="text-gray-500 text-sm">Project Preview</p>
//             </div>
//           </div>
//         )}
        
//         {/* Overlay Gradient */}
//         <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        
//         {/* Featured Badge */}
//         {project.is_featured && (
//           <div className="absolute top-4 right-4">
//             <div className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-full shadow-lg backdrop-blur-sm">
//               <Star className="h-4 w-4" />
//               <span className="text-xs font-bold">FEATURED</span>
//             </div>
//           </div>
//         )}
        
//         {/* Date Badge */}
//         <div className="absolute bottom-4 left-4">
//           <div className="px-3 py-1.5 bg-black/80 backdrop-blur-sm text-white text-xs font-medium rounded-full">
//             {formatDate(project.created_at)}
//           </div>
//         </div>
//       </div>

//       {/* Content Section */}
//       <div className="p-6">
//         {/* Header */}
//         <div className="mb-4">
//           <h3 className="text-xl font-bold mb-3 line-clamp-1 group-hover:text-gray-700 transition-colors cursor-pointer">
//             {project.title}
//           </h3>
//           {renderCategories()}
//         </div>

//         {/* Description */}
//         <p className="text-gray-600 mb-6 line-clamp-2 leading-relaxed">
//           {project.description}
//         </p>

//         {/* Technologies */}
//         <div className="mb-6">
//           {renderTechnologies()}
//         </div>

//         {/* Footer */}
//         <div className="flex items-center justify-between pt-4 border-t border-gray-100">
//           <button
//             onClick={() => router.push(`/projects/${project.slug}`)}
//             className="inline-flex items-center text-black font-semibold group-hover:text-gray-700 transition-colors"
//           >
//             View Details
//             <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
//           </button>
          
//           <div className="flex items-center gap-2">
//             {project.project_url && (
//               <a
//                 href={project.project_url}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="p-1.5 text-gray-400 hover:text-black transition-colors hover:scale-110"
//                 title="Live Demo"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <ExternalLink className="h-4 w-4" />
//               </a>
//             )}
//             {project.github_url && (
//               <a
//                 href={project.github_url}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="p-1.5 text-gray-400 hover:text-black transition-colors hover:scale-110"
//                 title="Source Code"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <Github className="h-4 w-4" />
//               </a>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
