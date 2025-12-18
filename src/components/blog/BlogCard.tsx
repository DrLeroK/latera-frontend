'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import type { BlogPost } from '@/lib/types';

interface BlogCardProps {
  post: BlogPost;
}

export default function BlogCard({ post }: BlogCardProps) {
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

  const coverImageUrl = getImageUrl(post.cover_image);
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="group relative bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-2xl hover:scale-[1.02] transition-all duration-300"
    >
      {/* Featured Badge */}
      {post.is_featured && (
        <div className="absolute top-4 right-4 z-10">
          <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-xs font-bold rounded-full shadow-lg">
            Featured
          </span>
        </div>
      )}

      {/* Cover Image */}
      <div className="relative h-56 overflow-hidden">
        {coverImageUrl ? (
          <>
            <img
              src={coverImageUrl}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.parentElement!.innerHTML = `
                  <div class="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                    <div class="text-center p-4">
                      <div class="text-2xl text-gray-600 mb-2">📝</div>
                      <p class="text-gray-400 text-sm">Blog Post</p>
                    </div>
                  </div>
                `;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
            <div className="text-center p-4">
              <div className="text-2xl text-gray-600 mb-2">📝</div>
              <p className="text-gray-400 text-sm">Blog Post</p>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Meta Information */}
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(post.published_date || post.created_at)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{post.reading_time || '5 min read'}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {post.title}
        </h3>

        {/* Excerpt */}
        <p className="text-gray-600 mb-5 line-clamp-3 text-sm leading-relaxed">
          {post.excerpt || post.content.substring(0, 150)}...
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <Link
            href={`/blog/${post.slug}`}
            className="group/link flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
          >
            <span>Read Article</span>
            <ArrowRight className="h-4 w-4 group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Hover Glow Effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10"></div>
    </motion.article>
  );
}





















// // src/components/blog/BlogCard.tsx
// 'use client';

// import React from 'react';
// import Link from 'next/link';
// import { Calendar, Clock, ArrowRight, User, Eye } from 'lucide-react';
// import { motion } from 'framer-motion';
// import type { BlogPost } from '@/lib/types';

// interface BlogCardProps {
//   post: BlogPost;
// }

// export default function BlogCard({ post }: BlogCardProps) {
//   const getImageUrl = (imagePath: string | null | undefined): string | null => {
//     if (!imagePath) return null;
    
//     if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
//       return imagePath;
//     }
    
//     const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    
//     if (imagePath.startsWith('/media/')) {
//       return `${baseUrl}${imagePath}`;
//     } else if (imagePath.startsWith('media/')) {
//       return `${baseUrl}/${imagePath}`;
//     } else {
//       return `${baseUrl}/media/${imagePath}`;
//     }
//   };

//   const coverImageUrl = getImageUrl(post.cover_image);
  
//   const formatDate = (dateString: string) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric'
//     });
//   };

//   return (
//     <motion.article
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.5 }}
//       className="group relative bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-2xl hover:scale-[1.02] transition-all duration-300"
//     >
//       {/* Featured Badge */}
//       {post.is_featured && (
//         <div className="absolute top-4 right-4 z-10">
//           <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-xs font-bold rounded-full shadow-lg">
//             Featured
//           </span>
//         </div>
//       )}

//       {/* Cover Image */}
//       <div className="relative h-56 overflow-hidden">
//         {coverImageUrl ? (
//           <>
//             <img
//               src={coverImageUrl}
//               alt={post.title}
//               className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
//               onError={(e) => {
//                 const target = e.target as HTMLImageElement;
//                 target.style.display = 'none';
//                 target.parentElement!.innerHTML = `
//                   <div class="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
//                     <div class="text-center p-4">
//                       <div class="text-2xl text-gray-600 mb-2">📝</div>
//                       <p class="text-gray-400 text-sm">Blog Post</p>
//                     </div>
//                   </div>
//                 `;
//               }}
//             />
//             <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
//           </>
//         ) : (
//           <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
//             <div className="text-center p-4">
//               <div className="text-2xl text-gray-600 mb-2">📝</div>
//               <p className="text-gray-400 text-sm">Blog Post</p>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Content */}
//       <div className="p-6">
//         {/* Meta Information */}
//         <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
//           <div className="flex items-center gap-1">
//             <Calendar className="h-4 w-4" />
//             <span>{formatDate(post.published_date || post.created_at)}</span>
//           </div>
//           <div className="flex items-center gap-1">
//             <Clock className="h-4 w-4" />
//             <span>{post.reading_time || '5 min read'}</span>
//           </div>
//         </div>

//         {/* Title */}
//         <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
//           {post.title}
//         </h3>

//         {/* Excerpt */}
//         <p className="text-gray-600 mb-5 line-clamp-3 text-sm leading-relaxed">
//           {post.excerpt || post.content.substring(0, 150)}...
//         </p>

//         {/* Footer */}
//         <div className="flex items-center justify-between pt-4 border-t border-gray-100">
//           <Link
//             href={`/blog/${post.slug}`}
//             className="group/link flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
//           >
//             <span>Read Article</span>
//             <ArrowRight className="h-4 w-4 group-hover/link:translate-x-1 transition-transform" />
//           </Link>
          
//           {post.is_featured && (
//             <span className="px-2 py-1 bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 text-xs font-medium rounded-lg">
//               Premium
//             </span>
//           )}
//         </div>
//       </div>

//       {/* Hover Glow Effect */}
//       <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10"></div>
//     </motion.article>
//   );
// }