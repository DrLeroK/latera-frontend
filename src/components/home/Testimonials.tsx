// src/components/home/Testimonials.tsx
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  Quote, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles,
  Award,
  UserCheck,
  Heart,
  ThumbsUp,
  MessageCircle,
  Star as StarIcon,
  Users,
  MessageSquare
} from 'lucide-react';
import { contactApi } from '@/lib/api';
import type { Testimonial } from '@/lib/types';

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  useEffect(() => {
    if (autoPlay && testimonials.length > 1) {
      intervalRef.current = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % testimonials.length);
      }, 5000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoPlay, testimonials.length]);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // console.log('Fetching testimonials from API...');
      
      const response = await contactApi.getPublicTestimonials();
      
      // console.log('API Response:', response);
      
      if (response.data) {
        // Handle different response formats
        let data: Testimonial[] = [];
        
        if (Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data.results && Array.isArray(response.data.results)) {
          data = response.data.results;
        } else if (typeof response.data === 'object') {
          // Try to extract array from object
          const possibleArrays = Object.values(response.data).filter(val => Array.isArray(val));
          data = possibleArrays.length > 0 ? possibleArrays[0] : [];
        }
        
        // console.log('Processed testimonials:', data);
        // console.log('Number of testimonials:', data.length);
        
        // if (data.length > 0) {
        //   console.log('Sample testimonial:', data[0]);
        // }
        
        // Sort by featured first, then rating, then date
        const sortedTestimonials = data
          .sort((a, b) => {
            if (a.is_featured && !b.is_featured) return -1;
            if (!a.is_featured && b.is_featured) return 1;
            if (b.rating !== a.rating) return b.rating - a.rating;
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          })
          .slice(0, 6); // Show max 6 testimonials
        
        // console.log('Sorted testimonials:', sortedTestimonials);
        setTestimonials(sortedTestimonials);
        
        if (sortedTestimonials.length === 0) {
          setError('No testimonials found in the response');
        }
      } else if (response.error) {
        console.error('API Error:', response.error);
        setError(response.error);
      } else {
        console.error('Unexpected response format:', response);
        setError('Unexpected response format from server');
      }
    } catch (error: any) {
      // console.error('Fetch error:', error);
      setError(error.message || 'Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imagePath: string | null | undefined): string | null => {
    if (!imagePath) return null;
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    
    // Handle Django media URLs
    if (imagePath.startsWith('/media/')) {
      return `${baseUrl}${imagePath}`;
    } else if (imagePath.startsWith('media/')) {
      return `${baseUrl}/${imagePath}`;
    } else {
      return `${baseUrl}/media/${imagePath}`;
    }
  };

  const nextTestimonial = () => {
    if (testimonials.length > 1) {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
      resetAutoPlay();
    }
  };

  const prevTestimonial = () => {
    if (testimonials.length > 1) {
      setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
      resetAutoPlay();
    }
  };

  const resetAutoPlay = () => {
    setAutoPlay(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimeout(() => setAutoPlay(true), 10000);
  };

  const getRatingLabel = (rating: number) => {
    switch (rating) {
      case 5: return 'Excellent';
      case 4: return 'Great';
      case 3: return 'Good';
      case 2: return 'Fair';
      case 1: return 'Poor';
      default: return '';
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      return 'Recently';
    }
  };

  // Show loading state
  if (loading) {
    return (
      <section className="relative py-24 overflow-hidden bg-gradient-to-b from-white to-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-pulse space-y-12">
            <div className="h-12 bg-gray-200 rounded-full w-48 mx-auto"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-100 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // If there's an error OR no testimonials, show a helpful message
  if (error || testimonials.length === 0) {
    return (
      <section className="relative py-24 overflow-hidden bg-gradient-to-b from-white to-gray-50">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-amber-50/30 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-blue-50/30 to-transparent rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header - Same as main component */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-amber-50 to-yellow-50 backdrop-blur-sm border border-amber-200 shadow-sm mb-8">
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span className="text-sm font-bold text-amber-700 tracking-wide">CLIENT TESTIMONIALS</span>
            </div>
            
            {/* Title */}
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-amber-700">
                Client Feedback
              </span>
            </h2>
            
            {/* Description */}
            <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
              What clients and partners say about working with me
            </p>
          </motion.div>

          {/* No Testimonials Message - UPDATED PART */}
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl border border-gray-200 p-12 max-w-3xl mx-auto shadow-xl">
            <div className="text-center">
              {/* Icon */}
              <div className="mb-8">
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-full blur-2xl opacity-20"></div>
                  <div className="relative w-24 h-24 bg-gradient-to-r from-amber-100 to-yellow-100 rounded-full flex items-center justify-center border-8 border-white shadow-2xl">
                    <MessageSquare className="h-12 w-12 text-amber-600" />
                  </div>
                </div>
              </div>
              
              {/* Title */}
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Share Your Experience
              </h3>
              
              {/* Description */}
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Be the first to leave a testimonial and share your experience working with me. Your feedback helps build trust with future clients.
              </p>
              
              {/* CTA Button */}
              <button
                onClick={fetchTestimonials}
                className="px-8 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:shadow-xl hover:scale-[1.02] transition-all duration-300 font-medium shadow-lg mb-4"
              >
                Refresh Testimonials
              </button>
              
              {/* Additional Info */}
              <p className="text-sm text-gray-500">
                Contact me to share your feedback
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // REST OF THE COMPONENT REMAINS EXACTLY THE SAME - I'm keeping your original code below
  
  // Only render the full component if we have testimonials
  return (
    <section className="relative py-32 overflow-hidden bg-gradient-to-b from-white to-gray-50">
      {/* Decorative background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-amber-50/30 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-blue-50/30 to-transparent rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-amber-50 to-yellow-50 backdrop-blur-sm border border-amber-200 shadow-sm mb-8">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-bold text-amber-700 tracking-wide">CLIENT TESTIMONIALS</span>
          </div>
          
          {/* Title */}
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-amber-700">
              Client Feedback
            </span>
          </h2>
          
          {/* Description */}
          <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
            What clients and partners say about working with me
          </p>
          
          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">{testimonials.length}</div>
              <div className="text-sm text-gray-600">Testimonials</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {(testimonials.reduce((acc, t) => acc + (t.rating || 0), 0) / testimonials.length).toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">Avg Rating</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {testimonials.filter(t => t.is_featured).length}
              </div>
              <div className="text-sm text-gray-600">Featured</div>
            </div>
          </div>
        </motion.div>

        {/* Main Testimonial Display */}
        {testimonials.length > 0 && (
          <div className="relative mb-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  {/* Left side - Testimonial content */}
                  <div className="p-8 lg:p-12">
                    <div className="mb-6">
                      <Quote className="h-10 w-10 text-amber-400" />
                    </div>
                    
                    <blockquote className="mb-8">
                      <p className="text-xl lg:text-2xl font-medium text-gray-900 leading-relaxed">
                        "{testimonials[activeIndex].content || 'No content available'}"
                      </p>
                    </blockquote>
                    
                    <div className="flex items-center gap-4 mb-8">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-5 w-5 ${
                              i < (testimonials[activeIndex].rating || 0)
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="px-3 py-1 bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 rounded-full text-sm font-medium">
                        {getRatingLabel(testimonials[activeIndex].rating || 0)}
                      </span>
                      {testimonials[activeIndex].is_featured && (
                        <span className="px-3 py-1 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 rounded-full text-sm font-medium flex items-center gap-1">
                          <Award className="h-3 w-3" />
                          Featured
                        </span>
                      )}
                    </div>
                    
                    {/* CLIENT INFO SECTION - ONLY CHANGED THE PICTURE SIZE HERE */}
                    <div className="flex items-center">
                      {testimonials[activeIndex].client_image && (
                        <div className="relative mr-6">
                          <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-yellow-400 rounded-full blur-lg opacity-30"></div>
                          {/* CHANGED: Made the picture bigger - from w-16 h-16 to w-24 h-24 */}
                          <img
                            src={getImageUrl(testimonials[activeIndex].client_image) || ''}
                            alt={testimonials[activeIndex].client_name || 'Client'}
                            className="relative w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement?.parentElement;
                              if (parent) {
                                const fallback = document.createElement('div');
                                // CHANGED: Made the fallback bigger too - from w-16 h-16 to w-24 h-24
                                fallback.className = 'relative w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center border-4 border-white shadow-lg mr-6';
                                fallback.innerHTML = `
                                  <span class="text-3xl font-bold text-white">
                                    ${(testimonials[activeIndex].client_name || 'C').charAt(0)}
                                  </span>
                                `;
                                parent.insertBefore(fallback, parent.firstChild);
                              }
                            }}
                          />
                        </div>
                      )}
                      
                      <div>
                        <h4 className="text-lg font-bold text-gray-900">
                          {testimonials[activeIndex].client_name || 'Anonymous Client'}
                        </h4>
                        {testimonials[activeIndex].client_position && (
                          <p className="text-gray-600 mb-1 text-sm">
                            {testimonials[activeIndex].client_position}
                          </p>
                        )}
                        <p className="text-xs text-gray-500">
                          {formatDate(testimonials[activeIndex].created_at || new Date().toISOString())}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Right side - Decorative */}
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 lg:p-12 relative">
                    <div className="relative z-10 h-full flex flex-col items-center justify-center">
                      <div className="grid grid-cols-2 gap-6">
                        {[ThumbsUp, Heart, UserCheck, Award].map((Icon, i) => (
                          <div key={i} className="text-center">
                            <div className="w-12 h-12 bg-gradient-to-br from-white to-gray-50 rounded-xl flex items-center justify-center shadow-lg mb-3 mx-auto">
                              <Icon className="h-6 w-6 text-gray-600" />
                            </div>
                            <div className="text-xs text-gray-700">
                              {['Quality', 'Satisfaction', 'Reliability', 'Excellence'][i]}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
            
            {/* Navigation arrows */}
            {testimonials.length > 1 && (
              <>
                <button
                  onClick={prevTestimonial}
                  className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform border border-gray-200"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-700" />
                </button>
                <button
                  onClick={nextTestimonial}
                  className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform border border-gray-200"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="h-5 w-5 text-gray-700" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Testimonial thumbnails */}
        {testimonials.length > 1 && (
          <div className="flex justify-center gap-3 mb-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setActiveIndex(index);
                  resetAutoPlay();
                }}
                className="relative group"
                aria-label={`Go to testimonial ${index + 1}`}
              >
                <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === activeIndex 
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 scale-125' 
                    : 'bg-gray-300 group-hover:bg-gray-400'
                }`} />
              </button>
            ))}
          </div>
        )}

        {/* Additional testimonials grid - only show if we have more than 1 */}
        {testimonials.length > 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {testimonials.slice(0, Math.min(3, testimonials.length)).map((testimonial, index) => {
              if (index === activeIndex) return null;
              
              const imageUrl = getImageUrl(testimonial.client_image);
              
              return (
                <motion.div
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  onClick={() => {
                    const newIndex = testimonials.findIndex(t => t.id === testimonial.id);
                    if (newIndex !== -1) {
                      setActiveIndex(newIndex);
                      resetAutoPlay();
                    }
                  }}
                  className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 cursor-pointer transition-all duration-300 group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={testimonial.client_name || 'Client'}
                          className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center border-2 border-white shadow-sm">
                          <span className="text-sm font-bold text-white">
                            {(testimonial.client_name || 'C').charAt(0)}
                          </span>
                        </div>
                      )}
                      
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">
                          {testimonial.client_name || 'Client'}
                        </h4>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < (testimonial.rating || 0)
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <Quote className="h-4 w-4 text-gray-300 group-hover:text-amber-400 transition-colors" />
                  </div>
                  
                  <p className="text-gray-600 line-clamp-3 text-xs leading-relaxed">
                    "{testimonial.content || 'Great work!'}"
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-lg font-bold hover:shadow-lg hover:scale-[1.02] transition-all duration-300 shadow-md">
            <Heart className="h-4 w-4" />
            <span className="text-sm">Your Experience</span>
          </div>
          <p className="text-gray-600 mt-4 text-xs">
            Contact me to discuss your project
          </p>
        </motion.div>
      </div>
    </section>
  );
}
















// // src/components/home/Testimonials.tsx - FIXED WITH BIGGER CLIENT PICTURE
// 'use client';

// import React, { useEffect, useState, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { 
//   Star, 
//   Quote, 
//   ChevronLeft, 
//   ChevronRight, 
//   Sparkles,
//   Award,
//   UserCheck,
//   Heart,
//   ThumbsUp,
//   MessageCircle
// } from 'lucide-react';
// import { contactApi } from '@/lib/api';
// import type { Testimonial } from '@/lib/types';

// export default function Testimonials() {
//   const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [autoPlay, setAutoPlay] = useState(true);
//   const intervalRef = useRef<NodeJS.Timeout | null>(null);

//   useEffect(() => {
//     fetchTestimonials();
//   }, []);

//   useEffect(() => {
//     if (autoPlay && testimonials.length > 1) {
//       intervalRef.current = setInterval(() => {
//         setActiveIndex((prev) => (prev + 1) % testimonials.length);
//       }, 5000);
//     }
//     return () => {
//       if (intervalRef.current) clearInterval(intervalRef.current);
//     };
//   }, [autoPlay, testimonials.length]);

//   const fetchTestimonials = async () => {
//     try {
//       setLoading(true);
//       setError(null);
      
//       console.log('Fetching testimonials from API...');
      
//       const response = await contactApi.getPublicTestimonials();
      
//       console.log('API Response:', response);
      
//       if (response.data) {
//         // Handle different response formats
//         let data: Testimonial[] = [];
        
//         if (Array.isArray(response.data)) {
//           data = response.data;
//         } else if (response.data.results && Array.isArray(response.data.results)) {
//           data = response.data.results;
//         } else if (typeof response.data === 'object') {
//           // Try to extract array from object
//           const possibleArrays = Object.values(response.data).filter(val => Array.isArray(val));
//           data = possibleArrays.length > 0 ? possibleArrays[0] : [];
//         }
        
//         console.log('Processed testimonials:', data);
//         console.log('Number of testimonials:', data.length);
        
//         if (data.length > 0) {
//           console.log('Sample testimonial:', data[0]);
//         }
        
//         // Sort by featured first, then rating, then date
//         const sortedTestimonials = data
//           .sort((a, b) => {
//             if (a.is_featured && !b.is_featured) return -1;
//             if (!a.is_featured && b.is_featured) return 1;
//             if (b.rating !== a.rating) return b.rating - a.rating;
//             return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
//           })
//           .slice(0, 6); // Show max 6 testimonials
        
//         console.log('Sorted testimonials:', sortedTestimonials);
//         setTestimonials(sortedTestimonials);
        
//         if (sortedTestimonials.length === 0) {
//           setError('No testimonials found in the response');
//         }
//       } else if (response.error) {
//         console.error('API Error:', response.error);
//         setError(response.error);
//       } else {
//         console.error('Unexpected response format:', response);
//         setError('Unexpected response format from server');
//       }
//     } catch (error: any) {
//       console.error('Fetch error:', error);
//       setError(error.message || 'Failed to load testimonials');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getImageUrl = (imagePath: string | null | undefined): string | null => {
//     if (!imagePath) return null;
    
//     if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
//       return imagePath;
//     }
    
//     const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    
//     // Handle Django media URLs
//     if (imagePath.startsWith('/media/')) {
//       return `${baseUrl}${imagePath}`;
//     } else if (imagePath.startsWith('media/')) {
//       return `${baseUrl}/${imagePath}`;
//     } else {
//       return `${baseUrl}/media/${imagePath}`;
//     }
//   };

//   const nextTestimonial = () => {
//     if (testimonials.length > 1) {
//       setActiveIndex((prev) => (prev + 1) % testimonials.length);
//       resetAutoPlay();
//     }
//   };

//   const prevTestimonial = () => {
//     if (testimonials.length > 1) {
//       setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
//       resetAutoPlay();
//     }
//   };

//   const resetAutoPlay = () => {
//     setAutoPlay(false);
//     if (intervalRef.current) clearInterval(intervalRef.current);
//     setTimeout(() => setAutoPlay(true), 10000);
//   };

//   const getRatingLabel = (rating: number) => {
//     switch (rating) {
//       case 5: return 'Excellent';
//       case 4: return 'Great';
//       case 3: return 'Good';
//       case 2: return 'Fair';
//       case 1: return 'Poor';
//       default: return '';
//     }
//   };

//   const formatDate = (dateString: string) => {
//     try {
//       const date = new Date(dateString);
//       return date.toLocaleDateString('en-US', {
//         month: 'long',
//         year: 'numeric'
//       });
//     } catch (error) {
//       return 'Recently';
//     }
//   };

//   // Show loading state
//   if (loading) {
//     return (
//       <section className="relative py-24 overflow-hidden bg-gradient-to-b from-white to-gray-50">
//         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
//           <div className="animate-pulse space-y-12">
//             <div className="h-12 bg-gray-200 rounded-full w-48 mx-auto"></div>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//               {[...Array(3)].map((_, i) => (
//                 <div key={i} className="h-64 bg-gray-100 rounded-2xl"></div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>
//     );
//   }

//   // If there's an error OR no testimonials, show a helpful message
//   if (error || testimonials.length === 0) {
//     return (
//       <section className="relative py-24 overflow-hidden bg-gradient-to-b from-white to-gray-50">
//         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
//           <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-12 rounded-3xl border border-gray-200 max-w-2xl mx-auto">
//             <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-6" />
//             <h3 className="text-2xl font-bold text-gray-900 mb-4">
//               {error ? 'Error Loading Testimonials' : 'No Testimonials Yet'}
//             </h3>
//             <p className="text-gray-600 mb-6">
//               {error || 'Be the first to share your experience!'}
//             </p>
//             <div className="text-left bg-white p-6 rounded-lg border border-gray-200 mb-6">
//               <p className="text-sm text-gray-700 mb-3 font-medium">Debug Info:</p>
//               <ul className="text-sm text-gray-600 space-y-2">
//                 <li>• API URL: {process.env.NEXT_PUBLIC_API_URL || 'Not set'}</li>
//                 <li>• Endpoint: /contact/public/testimonials/</li>
//                 <li>• Error: {error || 'No data returned'}</li>
//               </ul>
//             </div>
//             <button
//               onClick={fetchTestimonials}
//               className="px-8 py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
//             >
//               Try Again
//             </button>
//           </div>
//         </div>
//       </section>
//     );
//   }

//   // Only render the full component if we have testimonials
//   return (
//     <section className="relative py-32 overflow-hidden bg-gradient-to-b from-white to-gray-50">
//       {/* Decorative background elements */}
//       <div className="absolute inset-0">
//         <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-amber-50/30 to-transparent rounded-full blur-3xl"></div>
//         <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-blue-50/30 to-transparent rounded-full blur-3xl"></div>
//       </div>

//       <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//         {/* Header */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           viewport={{ once: true }}
//           className="text-center mb-20"
//         >
//           {/* Badge */}
//           <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-amber-50 to-yellow-50 backdrop-blur-sm border border-amber-200 shadow-sm mb-8">
//             <Sparkles className="h-4 w-4 text-amber-600" />
//             <span className="text-sm font-bold text-amber-700 tracking-wide">CLIENT TESTIMONIALS</span>
//           </div>
          
//           {/* Title */}
//           <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
//             <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-amber-700">
//               Client Feedback
//             </span>
//           </h2>
          
//           {/* Description */}
//           <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
//             What clients and partners say about working with me
//           </p>
          
//           {/* Stats */}
//           <div className="flex flex-wrap justify-center gap-8 mt-12">
//             <div className="text-center">
//               <div className="text-3xl font-bold text-gray-900">{testimonials.length}</div>
//               <div className="text-sm text-gray-600">Testimonials</div>
//             </div>
//             <div className="text-center">
//               <div className="text-3xl font-bold text-gray-900">
//                 {(testimonials.reduce((acc, t) => acc + (t.rating || 0), 0) / testimonials.length).toFixed(1)}
//               </div>
//               <div className="text-sm text-gray-600">Avg Rating</div>
//             </div>
//             <div className="text-center">
//               <div className="text-3xl font-bold text-gray-900">
//                 {testimonials.filter(t => t.is_featured).length}
//               </div>
//               <div className="text-sm text-gray-600">Featured</div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Main Testimonial Display */}
//         {testimonials.length > 0 && (
//           <div className="relative mb-16">
//             <AnimatePresence mode="wait">
//               <motion.div
//                 key={activeIndex}
//                 initial={{ opacity: 0, x: 100 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: -100 }}
//                 transition={{ duration: 0.5 }}
//                 className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden"
//               >
//                 <div className="grid grid-cols-1 lg:grid-cols-2">
//                   {/* Left side - Testimonial content */}
//                   <div className="p-8 lg:p-12">
//                     <div className="mb-6">
//                       <Quote className="h-10 w-10 text-amber-400" />
//                     </div>
                    
//                     <blockquote className="mb-8">
//                       <p className="text-xl lg:text-2xl font-medium text-gray-900 leading-relaxed">
//                         "{testimonials[activeIndex].content || 'No content available'}"
//                       </p>
//                     </blockquote>
                    
//                     <div className="flex items-center gap-4 mb-8">
//                       <div className="flex items-center">
//                         {[...Array(5)].map((_, i) => (
//                           <Star
//                             key={i}
//                             className={`h-5 w-5 ${
//                               i < (testimonials[activeIndex].rating || 0)
//                                 ? 'text-amber-500 fill-amber-500'
//                                 : 'text-gray-300'
//                             }`}
//                           />
//                         ))}
//                       </div>
//                       <span className="px-3 py-1 bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 rounded-full text-sm font-medium">
//                         {getRatingLabel(testimonials[activeIndex].rating || 0)}
//                       </span>
//                       {testimonials[activeIndex].is_featured && (
//                         <span className="px-3 py-1 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 rounded-full text-sm font-medium flex items-center gap-1">
//                           <Award className="h-3 w-3" />
//                           Featured
//                         </span>
//                       )}
//                     </div>
                    
//                     {/* CLIENT INFO SECTION - ONLY CHANGED THE PICTURE SIZE HERE */}
//                     <div className="flex items-center">
//                       {testimonials[activeIndex].client_image && (
//                         <div className="relative mr-6">
//                           <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-yellow-400 rounded-full blur-lg opacity-30"></div>
//                           {/* CHANGED: Made the picture bigger - from w-16 h-16 to w-24 h-24 */}
//                           <img
//                             src={getImageUrl(testimonials[activeIndex].client_image) || ''}
//                             alt={testimonials[activeIndex].client_name || 'Client'}
//                             className="relative w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
//                             onError={(e) => {
//                               const target = e.target as HTMLImageElement;
//                               target.style.display = 'none';
//                               const parent = target.parentElement?.parentElement;
//                               if (parent) {
//                                 const fallback = document.createElement('div');
//                                 // CHANGED: Made the fallback bigger too - from w-16 h-16 to w-24 h-24
//                                 fallback.className = 'relative w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center border-4 border-white shadow-lg mr-6';
//                                 fallback.innerHTML = `
//                                   <span class="text-3xl font-bold text-white">
//                                     ${(testimonials[activeIndex].client_name || 'C').charAt(0)}
//                                   </span>
//                                 `;
//                                 parent.insertBefore(fallback, parent.firstChild);
//                               }
//                             }}
//                           />
//                         </div>
//                       )}
                      
//                       <div>
//                         <h4 className="text-lg font-bold text-gray-900">
//                           {testimonials[activeIndex].client_name || 'Anonymous Client'}
//                         </h4>
//                         {testimonials[activeIndex].client_position && (
//                           <p className="text-gray-600 mb-1 text-sm">
//                             {testimonials[activeIndex].client_position}
//                           </p>
//                         )}
//                         <p className="text-xs text-gray-500">
//                           {formatDate(testimonials[activeIndex].created_at || new Date().toISOString())}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
                  
//                   {/* Right side - Decorative */}
//                   <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 lg:p-12 relative">
//                     <div className="relative z-10 h-full flex flex-col items-center justify-center">
//                       <div className="grid grid-cols-2 gap-6">
//                         {[ThumbsUp, Heart, UserCheck, Award].map((Icon, i) => (
//                           <div key={i} className="text-center">
//                             <div className="w-12 h-12 bg-gradient-to-br from-white to-gray-50 rounded-xl flex items-center justify-center shadow-lg mb-3 mx-auto">
//                               <Icon className="h-6 w-6 text-gray-600" />
//                             </div>
//                             <div className="text-xs text-gray-700">
//                               {['Quality', 'Satisfaction', 'Reliability', 'Excellence'][i]}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </motion.div>
//             </AnimatePresence>
            
//             {/* Navigation arrows */}
//             {testimonials.length > 1 && (
//               <>
//                 <button
//                   onClick={prevTestimonial}
//                   className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform border border-gray-200"
//                   aria-label="Previous testimonial"
//                 >
//                   <ChevronLeft className="h-5 w-5 text-gray-700" />
//                 </button>
//                 <button
//                   onClick={nextTestimonial}
//                   className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform border border-gray-200"
//                   aria-label="Next testimonial"
//                 >
//                   <ChevronRight className="h-5 w-5 text-gray-700" />
//                 </button>
//               </>
//             )}
//           </div>
//         )}

//         {/* Testimonial thumbnails */}
//         {testimonials.length > 1 && (
//           <div className="flex justify-center gap-3 mb-8">
//             {testimonials.map((_, index) => (
//               <button
//                 key={index}
//                 onClick={() => {
//                   setActiveIndex(index);
//                   resetAutoPlay();
//                 }}
//                 className="relative group"
//                 aria-label={`Go to testimonial ${index + 1}`}
//               >
//                 <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
//                   index === activeIndex 
//                     ? 'bg-gradient-to-r from-amber-500 to-yellow-500 scale-125' 
//                     : 'bg-gray-300 group-hover:bg-gray-400'
//                 }`} />
//               </button>
//             ))}
//           </div>
//         )}

//         {/* Additional testimonials grid - only show if we have more than 1 */}
//         {testimonials.length > 1 && (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//             {testimonials.slice(0, Math.min(3, testimonials.length)).map((testimonial, index) => {
//               if (index === activeIndex) return null;
              
//               const imageUrl = getImageUrl(testimonial.client_image);
              
//               return (
//                 <motion.div
//                   key={testimonial.id}
//                   initial={{ opacity: 0, y: 20 }}
//                   whileInView={{ opacity: 1, y: 0 }}
//                   transition={{ duration: 0.5, delay: index * 0.1 }}
//                   viewport={{ once: true }}
//                   onClick={() => {
//                     const newIndex = testimonials.findIndex(t => t.id === testimonial.id);
//                     if (newIndex !== -1) {
//                       setActiveIndex(newIndex);
//                       resetAutoPlay();
//                     }
//                   }}
//                   className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 cursor-pointer transition-all duration-300 group"
//                 >
//                   <div className="flex items-start justify-between mb-3">
//                     <div className="flex items-center gap-2">
//                       {imageUrl ? (
//                         <img
//                           src={imageUrl}
//                           alt={testimonial.client_name || 'Client'}
//                           className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
//                         />
//                       ) : (
//                         <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center border-2 border-white shadow-sm">
//                           <span className="text-sm font-bold text-white">
//                             {(testimonial.client_name || 'C').charAt(0)}
//                           </span>
//                         </div>
//                       )}
                      
//                       <div>
//                         <h4 className="font-bold text-gray-900 text-sm">
//                           {testimonial.client_name || 'Client'}
//                         </h4>
//                         <div className="flex items-center gap-0.5">
//                           {[...Array(5)].map((_, i) => (
//                             <Star
//                               key={i}
//                               className={`h-3 w-3 ${
//                                 i < (testimonial.rating || 0)
//                                   ? 'text-amber-500 fill-amber-500'
//                                   : 'text-gray-300'
//                               }`}
//                             />
//                           ))}
//                         </div>
//                       </div>
//                     </div>
                    
//                     <Quote className="h-4 w-4 text-gray-300 group-hover:text-amber-400 transition-colors" />
//                   </div>
                  
//                   <p className="text-gray-600 line-clamp-3 text-xs leading-relaxed">
//                     "{testimonial.content || 'Great work!'}"
//                   </p>
//                 </motion.div>
//               );
//             })}
//           </div>
//         )}

//         {/* CTA */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6, delay: 0.5 }}
//           viewport={{ once: true }}
//           className="mt-12 text-center"
//         >
//           <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-lg font-bold hover:shadow-lg hover:scale-[1.02] transition-all duration-300 shadow-md">
//             <Heart className="h-4 w-4" />
//             <span className="text-sm">Your Experience</span>
//           </div>
//           <p className="text-gray-600 mt-4 text-xs">
//             Contact me to discuss your project
//           </p>
//         </motion.div>
//       </div>
//     </section>
//   );
// }
