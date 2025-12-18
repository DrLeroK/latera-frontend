// src/components/home/Stats.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  Star, 
  Users, 
  Clock, 
  Code,
  Sparkles,
  TrendingUp,
  Target,
  Zap
} from 'lucide-react';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';
import { portfolioApi, contactApi } from '@/lib/api';
import { PortfolioProject, Testimonial } from '@/lib/types';

interface StatItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  description: string;
  color: string;
}

export default function Stats() {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  const [stats, setStats] = useState<StatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStatsData();
  }, []);

  const fetchStatsData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all necessary data
      const [projectsResponse, testimonialsResponse] = await Promise.all([
        portfolioApi.getPublicProjects(),
        contactApi.getPublicTestimonials(),
      ]);

      if (projectsResponse.error) throw new Error(projectsResponse.error);
      if (testimonialsResponse.error) throw new Error(testimonialsResponse.error);

      // Process projects data
      const projects = Array.isArray(projectsResponse.data) 
        ? projectsResponse.data as PortfolioProject[]
        : projectsResponse.data?.results as PortfolioProject[] || [];

      const totalProjects = projects.length;
      const featuredProjects = projects.filter((p: PortfolioProject) => p.is_featured).length;
      
      // Process testimonials data
      const testimonials = Array.isArray(testimonialsResponse.data)
        ? testimonialsResponse.data as Testimonial[]
        : testimonialsResponse.data?.results as Testimonial[] || [];

      const totalTestimonials = testimonials.length;
      const featuredTestimonials = testimonials.filter((t: Testimonial) => t.is_featured).length;
      const averageRating = testimonials.length > 0 
        ? testimonials.reduce((acc: number, t: Testimonial) => acc + t.rating, 0) / testimonials.length 
        : 0;

      // Calculate experience years (you can adjust this based on your actual experience)
      const experienceYears = new Date().getFullYear() - 2019; // Example: Started in 2019
      
      // Calculate total technologies used across all projects
      const allTechnologies = projects.reduce((acc: string[], project: PortfolioProject) => {
        if (project.technologies && Array.isArray(project.technologies)) {
          return [...acc, ...project.technologies];
        }
        return acc;
      }, []);
      const uniqueTechnologies = [...new Set(allTechnologies)].length;

      // Set the stats
      setStats([
        {
          icon: Briefcase,
          label: 'Total Projects',
          value: totalProjects,
          suffix: '+',
          description: 'Completed and deployed',
          color: 'from-blue-500 to-cyan-500'
        },
        {
          icon: Star,
          label: 'Featured Works',
          value: featuredProjects,
          description: 'Highlighted portfolio projects',
          color: 'from-amber-500 to-yellow-500'
        },
        {
          icon: Users,
          label: 'Client Testimonials',
          value: totalTestimonials,
          suffix: '+',
          description: 'Happy clients served',
          color: 'from-emerald-500 to-green-500'
        },
        {
          icon: Clock,
          label: 'Years Experience',
          value: experienceYears,
          suffix: '+',
          description: 'Professional development',
          color: 'from-purple-500 to-pink-500'
        },
        {
          icon: Code,
          label: 'Techs',
          value: uniqueTechnologies,
          suffix: '+',
          description: 'Different tech mastered',
          color: 'from-orange-500 to-red-500'
        }
      ]);

    } catch (error: any) {
      console.error('Error fetching stats:', error);
      setError(error.message || 'Failed to load statistics');
      
      // Fallback to placeholder stats if API fails
      setStats([
        {
          icon: Briefcase,
          label: 'Total Projects',
          value: 25,
          suffix: '+',
          description: 'Completed and deployed',
          color: 'from-blue-500 to-cyan-500'
        },
        {
          icon: Star,
          label: 'Featured Works',
          value: 8,
          description: 'Highlighted portfolio projects',
          color: 'from-amber-500 to-yellow-500'
        },
        {
          icon: Users,
          label: 'Client Testimonials',
          value: 15,
          suffix: '+',
          description: 'Happy clients served',
          color: 'from-emerald-500 to-green-500'
        },
        {
          icon: Clock,
          label: 'Years Experience',
          value: 5,
          suffix: '+',
          description: 'Professional development',
          color: 'from-purple-500 to-pink-500'
        },
        {
          icon: Code,
          label: 'Technologies',
          value: 12,
          suffix: '+',
          description: 'Different tech mastered',
          color: 'from-orange-500 to-red-500'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section ref={ref} className="relative py-24 overflow-hidden bg-white">
      {/* Decorative background elements */}
      <div className="absolute inset-0">
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-white"></div>
        
        {/* Geometric patterns */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-blue-50 to-transparent rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-purple-50 to-transparent rounded-full blur-3xl opacity-20"></div>
        
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-5">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
              backgroundColor: 'transparent'
            }}
          ></div>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/5 backdrop-blur-sm border border-gray-200 shadow-sm mb-8">
            <Sparkles className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-bold text-gray-700 tracking-wide">ACHIEVEMENTS & METRICS</span>
          </div>
          
          {/* Title */}
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700">
              By The Numbers
            </span>
          </h2>
          
          {/* Description */}
          <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
            Quantifying impact through measurable achievements and real results
          </p>
        </motion.div>

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="h-64 bg-gray-100 rounded-2xl"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-8 rounded-2xl border border-gray-200 max-w-2xl mx-auto">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-700 mb-4">Unable to load statistics</p>
              <button
                onClick={fetchStatsData}
                className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
              >
                Retry Loading
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 40, scale: 0.95 }}
                  animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
                  transition={{ 
                    duration: 0.6, 
                    delay: index * 0.1,
                    ease: "easeOut"
                  }}
                  className="group relative"
                >
                  {/* Glow effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} rounded-2xl opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500 -z-10`}></div>
                  
                  {/* Stat Card */}
                  <div className="relative h-full bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-xl hover:border-gray-200 transition-all duration-300 group-hover:scale-[1.02]">
                    
                    {/* Icon with gradient background */}
                    <div className="relative mb-6">
                      <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} rounded-xl blur-lg opacity-20`}></div>
                      <div className={`relative w-14 h-14 rounded-xl bg-gradient-to-br ${stat.color} p-3 flex items-center justify-center shadow-lg`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                    </div>

                    {/* Value with counter animation */}
                    <div className="mb-3">
                      <div className="text-3xl sm:text-4xl font-bold text-gray-900">
                        {inView ? (
                          <CountUp
                            start={0}
                            end={stat.value}
                            duration={2}
                            delay={index * 0.2}
                            prefix={stat.prefix || ''}
                            suffix={stat.suffix || ''}
                            className="font-black"
                          />
                        ) : (
                          `0${stat.suffix || ''}`
                        )}
                      </div>
                      <div className="h-1 w-12 bg-gradient-to-r from-gray-300 to-transparent rounded-full mt-2"></div>
                    </div>

                    {/* Label */}
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {stat.label}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {stat.description}
                    </p>

                    {/* Progress indicator (decorative) */}
                    <div className="mt-6">
                      <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={inView ? { width: '100%' } : {}}
                          transition={{ 
                            duration: 1.5, 
                            delay: index * 0.1 + 0.5,
                            ease: "easeOut"
                          }}
                          className={`h-full rounded-full bg-gradient-to-r ${stat.color}`}
                        />
                      </div>
                    </div>

                    {/* Decorative corner */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Zap className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-full">
            <Target className="h-4 w-4 text-gray-600" />
            <span className="text-sm text-gray-700 font-medium">
              Data-driven results updated in real-time
            </span>
          </div>
        </motion.div>

        {/* Bottom decorative line */}
        <motion.div
          initial={{ width: 0 }}
          animate={inView ? { width: '100%' } : {}}
          transition={{ duration: 1.5, delay: 1 }}
          className="mt-16 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"
        />
      </div>
    </section>
  );
}
