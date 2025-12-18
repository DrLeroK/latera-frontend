// app/about/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Code, 
  Server, 
  Database, 
  Palette, 
  Cloud, 
  Terminal,
  Award,
  Briefcase,
  Users,
  Zap,
  Clock,
  CheckCircle,
  Sparkles,
  Target,
  Heart,
  Coffee,
  Globe,
  Cpu,
  Shield,
  Rocket,
  Book,
  Dumbbell,
  Mountain,
  Film,
  BookOpen,
  TrendingUp,
  Star,
  Calendar,
  Layers,
  Brain,
  Compass,
  ArrowRight,
  ExternalLink,
  Mail,
  Bookmark,
  Map,
  Telescope,
  Flame,
  Target as TargetIcon,
  ArrowUpRight,
  ChevronRight
} from 'lucide-react';
import { portfolioApi, contactApi } from '@/lib/api';
import type { PortfolioProject } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
// import profileImage from '@/public/images/profile-5.jpg'
import profileImage from '@/assets/images/profile-5.jpg'

export default function AboutPage() {
  const [stats, setStats] = useState({
    yearsExperience: 3,
    techStacks: 0,
    totalProjects: 0,
    featuredProjects: 0,
    happyClients: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [projectsResponse, testimonialsResponse] = await Promise.all([
        portfolioApi.getPublicProjects(),
        contactApi.getPublicTestimonials(),
      ]);

      let totalProjects = 0;
      let featuredProjects = 0;
      let techStacks = 0;
      let happyClients = 0;

      // Process projects data - using Stats component approach
      if (projectsResponse.data) {
        const projects = Array.isArray(projectsResponse.data) 
          ? projectsResponse.data 
          : projectsResponse.data?.results || [];

        totalProjects = projects.length;
        
        // Count featured projects - exact same logic as Stats component
        const featured = projects.filter((project: PortfolioProject) => {
          return project.is_featured === true && 
                 project.is_active !== false && 
                 project.is_deleted !== true;
        });
        featuredProjects = featured.length;
        
        // Calculate unique technologies
        const allTechnologies = projects.reduce((acc: string[], project: PortfolioProject) => {
          if (project.technologies && Array.isArray(project.technologies)) {
            return [...acc, ...project.technologies];
          } else if (project.technology_list) {
            // Fallback to technology_list if technologies array isn't available
            const techs = project.technology_list.split(',').map(t => t.trim());
            return [...acc, ...techs];
          }
          return acc;
        }, []);
        techStacks = [...new Set(allTechnologies)].length;
      }

      // Process testimonials data
      if (testimonialsResponse.data) {
        const testimonials = Array.isArray(testimonialsResponse.data) 
          ? testimonialsResponse.data 
          : testimonialsResponse.data?.results || [];
        happyClients = testimonials.length;
      }
      
      setStats({
        yearsExperience: 3,
        techStacks,
        totalProjects,
        featuredProjects,
        happyClients
      });
      
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Fallback to default stats
      setStats({
        yearsExperience: 5,
        techStacks: 12,
        totalProjects: 25,
        featuredProjects: 8,
        happyClients: 15
      });
    } finally {
      setLoading(false);
    }
  };

  const skills = [
    {
      category: 'Frontend',
      icon: Code,
      technologies: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
      level: 95,
      color: 'from-blue-500 to-purple-500',
      gradient: 'bg-gradient-to-br from-blue-500 to-purple-500'
    },
    {
      category: 'Backend',
      icon: Server,
      technologies: ['Django', 'Laravel', 'Python', 'REST APIs'],
      level: 90,
      color: 'from-green-500 to-emerald-500',
      gradient: 'bg-gradient-to-br from-green-500 to-emerald-500'
    },
    {
      category: 'Database',
      icon: Database,
      technologies: ['PostgreSQL', 'MongoDB', 'Redis', 'SQL'],
      level: 85,
      color: 'from-cyan-500 to-blue-500',
      gradient: 'bg-gradient-to-br from-cyan-500 to-blue-500'
    },
    {
      category: 'Design',
      icon: Palette,
      technologies: ['Figma', 'UI/UX', 'Responsive', 'Prototyping'],
      level: 80,
      color: 'from-pink-500 to-purple-500',
      gradient: 'bg-gradient-to-br from-pink-500 to-purple-500'
    },
    {
      category: 'DevOps',
      icon: Cloud,
      technologies: ['Docker', 'AWS', 'Vercel', 'CI/CD'],
      level: 75,
      color: 'from-orange-500 to-red-500',
      gradient: 'bg-gradient-to-br from-orange-500 to-red-500'
    },
    {
      category: 'Tools',
      icon: Terminal,
      technologies: ['Git', 'VS Code', 'Postman', 'Jest'],
      level: 95,
      color: 'from-gray-800 to-black',
      gradient: 'bg-gradient-to-br from-gray-800 to-black'
    }
  ];

  // Enhanced hobbies section without links
  const hobbies = [
    {
      icon: BookOpen,
      title: 'Reading',
      description: 'Diving into tech books, business psychology, and industry insights',
      highlights: ['Tech Innovations', 'Business Strategy', 'Personal Growth'],
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50',
      borderColor: 'border-blue-100',
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100',
      features: ['Latest Tech Trends', 'Leadership Books', 'Case Studies']
    },
    {
      icon: Dumbbell,
      title: 'Fitness',
      description: 'Daily workouts for mental clarity, physical strength, and sustained energy',
      highlights: ['Strength Training', 'Cardio', 'Mind-Body Balance'],
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50',
      borderColor: 'border-green-100',
      iconColor: 'text-green-600',
      iconBg: 'bg-green-100',
      features: ['Weight Training', 'HIIT Workouts', 'Yoga & Meditation']
    },
    {
      icon: Mountain,
      title: 'Hiking & Nature',
      description: 'Exploring mountain trails and natural landscapes for inspiration and peace',
      highlights: ['Mountain Trails', 'Nature Therapy', 'Adventure Photography'],
      color: 'from-amber-500 to-yellow-500',
      bgColor: 'bg-gradient-to-br from-amber-50 to-yellow-50',
      borderColor: 'border-amber-100',
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-100',
      features: ['Weekend Hikes', 'Nature Photography', 'Trail Exploration']
    },
    {
      icon: Brain,
      title: 'Documentaries',
      description: 'Learning from science, history, and technology documentaries for continuous growth',
      highlights: ['Tech Advancements', 'Historical Insights', 'Scientific Discovery'],
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50',
      borderColor: 'border-purple-100',
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-100',
      features: ['Tech Documentaries', 'History Series', 'Science Explained']
    }
  ];

  const timeline = [
    {
      id: '1',
      year: '2024',
      // title: 'Senior Full-Stack Developer',
      title: 'Full-Stack Developer',
      description: 'Leading complex web applications and big projects',
      icon: Rocket
    },
    {
      id: '2', 
      year: '2022',
      // title: 'Full-Stack Developer',
      title: 'Junior Backend Developer',
      description: 'Working on enterprise-level applications and APIs',
      icon: Cpu
    },
    {
      id: '3',
      year: '2022',
      // title: 'Web Developer',
      title: 'Junior Frontend Developer',
      description: 'Building responsive websites and small web applications',
      icon: Code
    },
    {
      id: '4',
      year: '2021',
      title: 'Started Development Journey',
      description: 'First steps into web development and programming',
      icon: Heart
    }
  ];

  const principles = [
    {
      icon: Shield,
      title: 'Code Quality',
      description: 'Clean, maintainable, and well-documented code'
    },
    {
      icon: Zap,
      title: 'Performance',
      description: 'Optimized for speed and efficiency'
    },
    {
      icon: Users,
      title: 'Collaboration',
      description: 'Clear communication and teamwork'
    },
    {
      icon: Clock,
      title: 'Reliability',
      description: 'On-time delivery and consistent results'
    }
  ];

  const statsCards = [
    {
      icon: Calendar,
      value: stats.yearsExperience,
      label: 'Years Experience',
      suffix: '+',
      color: 'from-blue-500 to-cyan-500',
      description: 'Professional development',
      gradient: 'bg-gradient-to-br from-blue-500 to-cyan-500'
    },
    {
      icon: Briefcase,
      value: loading ? '...' : stats.totalProjects,
      label: 'Total Projects',
      suffix: '+',
      color: 'from-purple-500 to-pink-500',
      description: 'Completed and deployed',
      gradient: 'bg-gradient-to-br from-purple-500 to-pink-500'
    },
    {
      icon: Star,
      value: loading ? '...' : stats.featuredProjects,
      label: 'Featured Projects',
      color: 'from-amber-500 to-yellow-500',
      description: 'Highlighted portfolio works',
      gradient: 'bg-gradient-to-br from-amber-500 to-yellow-500'
    },
    {
      icon: Users,
      value: loading ? '...' : stats.happyClients,
      label: 'Happy Clients',
      suffix: '+',
      color: 'from-green-500 to-emerald-500',
      description: 'Satisfied clients',
      gradient: 'bg-gradient-to-br from-green-500 to-emerald-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section - Responsive Layout */}
      <section className="relative pt-20 pb-12 sm:pt-24 sm:pb-16 overflow-hidden bg-white">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-100 to-transparent rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-100 to-transparent rounded-full blur-3xl opacity-30"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile Layout: Image on top, content below */}
          <div className="lg:hidden">
            {/* Image Section */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="relative mb-8 max-w-xs mx-auto"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-gray-800/10 via-transparent to-gray-800/10 rounded-3xl blur-xl"></div>
                <div className="relative rounded-2xl overflow-hidden border-4 border-gray-900 shadow-2xl aspect-square">
                  <div className="relative w-full h-full">
                    <Image
                      // src="/images/profile-5.jpg"
                      src={profileImage}
                      alt="Latera Dereje Hirpa - Full-Stack Developer"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                  </div>
                  <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-gray-900"></div>
                  <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-gray-900"></div>
                  <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-gray-900"></div>
                  <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-gray-900"></div>
                </div>
                <motion.div
                  animate={{ 
                    y: [0, -10, 0],
                    rotate: [0, 360, 0]
                  }}
                  transition={{ 
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute -top-2 -right-2"
                >
                  <Sparkles className="h-6 w-6 text-amber-500" />
                </motion.div>
              </div>
            </motion.div>

            {/* Content Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-center"
            >
              <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gray-900/10 backdrop-blur-sm border border-gray-300 shadow-sm mb-6">
                <Award className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-bold text-gray-900 tracking-wide">ABOUT ME</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight">
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 drop-shadow-sm">
                  Latera Dereje Hirpa
                </span>
              </h1>
              
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="h-px w-8 bg-gradient-to-r from-gray-900 to-gray-700"></div>
                <span className="text-xl text-gray-800 font-bold tracking-wide">
                  Full-Stack Developer
                </span>
                <div className="h-px w-8 bg-gradient-to-r from-gray-700 to-gray-900"></div>
              </div>
              
              <p className="text-lg text-gray-700 mb-8 leading-relaxed font-medium px-4">
                I specialize in creating elegant, high-performance web applications that 
                deliver exceptional user experiences.
              </p>
            </motion.div>
          </div>

          {/* Desktop Layout: Image left, content right (grid) */}
          <div className="hidden lg:grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Column - Photo */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="relative max-w-md">
                <div className="absolute -inset-4 bg-gradient-to-r from-gray-800/10 via-transparent to-gray-800/10 rounded-3xl blur-xl"></div>
                <div className="relative rounded-2xl overflow-hidden border-4 border-gray-900 shadow-2xl aspect-square">
                  <div className="relative w-full h-full">
                    <Image
                      src={profileImage}
                      // src="/images/profile-5.jpg"
                      alt="Latera Dereje Hirpa - Full-Stack Developer"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 50vw, 40vw"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                  </div>
                  <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-gray-900"></div>
                  <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-gray-900"></div>
                  <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-gray-900"></div>
                  <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-gray-900"></div>
                </div>
                <motion.div
                  animate={{ 
                    y: [0, -10, 0],
                    rotate: [0, 360, 0]
                  }}
                  transition={{ 
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute -top-3 -right-3"
                >
                  <Sparkles className="h-8 w-8 text-amber-500" />
                </motion.div>
              </div>
            </motion.div>

            {/* Right Column - Intro */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-left"
            >
              <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gray-900/10 backdrop-blur-sm border border-gray-300 shadow-sm mb-8">
                <Award className="h-5 w-5 text-amber-600" />
                <span className="text-sm font-bold text-gray-900 tracking-wide">ABOUT ME</span>
              </div>
              
              <h1 className="text-5xl xl:text-6xl font-black mb-6 tracking-tight">
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 drop-shadow-sm">
                  Latera Dereje Hirpa
                </span>
              </h1>
              
              <div className="flex items-center gap-4 mb-8">
                <div className="h-px w-16 bg-gradient-to-r from-gray-900 to-gray-700"></div>
                <span className="text-2xl text-gray-800 font-bold tracking-wide">
                  Full-Stack Developer
                </span>
                <div className="h-px w-16 bg-gradient-to-r from-gray-700 to-gray-900"></div>
              </div>
              
              <p className="text-xl text-gray-700 mb-10 leading-relaxed font-medium">
                I specialize in creating elegant, high-performance web applications that 
                deliver exceptional user experiences. With a passion for clean code and 
                innovative solutions, I help businesses transform their digital presence.
              </p>
            </motion.div>
          </div>

          {/* Stats Cards - Below on all screen sizes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-8 lg:mt-12"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-3xl mx-auto">
              {statsCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="text-center p-4 sm:p-5 bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className={`inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg ${stat.gradient} mb-3`}>
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
                      {loading ? '...' : stat.value}{stat.suffix || ''}
                    </div>
                    <div className="text-sm font-medium text-gray-700">{stat.label}</div>
                    <div className="text-xs text-gray-500 mt-1 hidden sm:block">{stat.description}</div>
                  </motion.div>
                );
              })}
            </div>

            {/* Location & Availability */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 text-gray-600"
            >
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                <span className="text-sm sm:text-base">Addis Ababa, Ethiopia</span>
              </div>
              <div className="hidden sm:block h-6 w-px bg-gray-400"></div>
              <div className="flex items-center gap-2">
                <Coffee className="h-4 w-4" />
                <span className="text-sm sm:text-base">Available for new projects</span>
              </div>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="mt-8 flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-lg font-medium hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
              >
                <Mail className="h-4 w-4" />
                <span>Get in Touch</span>
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-900 text-gray-900 rounded-lg font-medium hover:bg-gray-900 hover:text-white transition-all duration-300"
              >
                <ExternalLink className="h-4 w-4" />
                <span>View Projects</span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white border border-gray-200 shadow-sm mb-6">
              <Code className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
              <span className="text-sm font-bold text-gray-900 tracking-wide">TECHNICAL EXPERTISE</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              Full-Stack Development Skills
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
              Mastery across modern web technologies and frameworks
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {skills.map((skill, index) => {
              const Icon = skill.icon;
              return (
                <motion.div
                  key={skill.category}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl ${skill.gradient} p-3 flex items-center justify-center`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">{skill.category}</h3>
                    </div>
                    <span className="text-sm font-bold text-gray-700">{skill.level}%</span>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {skill.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1.5 bg-gray-50 text-gray-700 text-xs font-medium rounded-lg border border-gray-100"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      viewport={{ once: true }}
                      className={`h-full rounded-full ${skill.gradient}`}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hobbies Section - Elegant Design Without Links */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gray-50 border border-gray-200 shadow-sm mb-6">
              <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
              <span className="text-sm font-bold text-gray-900 tracking-wide">BEYOND CODING</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              Passions & Interests
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
              What fuels my creativity and personal growth outside of work
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {hobbies.map((hobby, index) => {
              const Icon = hobby.icon;
              return (
                <motion.div
                  key={hobby.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -8 }}
                  className="group relative"
                >
                  {/* Card Container */}
                  <div className="relative h-full bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm hover:shadow-2xl transition-all duration-500 group-hover:border-gray-300 overflow-hidden">
                    
                    {/* Animated Background Gradient on Hover */}
                    <div className={`absolute inset-0 ${hobby.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-2xl`}></div>
                    
                    {/* Floating Icon Container */}
                    <motion.div 
                      className="relative mb-5"
                      whileHover={{ scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <div className={`absolute inset-0 ${hobby.bgColor} rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                      <div className={`relative w-14 h-14 rounded-xl ${hobby.bgColor} border ${hobby.borderColor} p-3 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:scale-105`}>
                        <Icon className={`h-7 w-7 ${hobby.iconColor} transition-transform duration-300 group-hover:rotate-6`} />
                      </div>
                    </motion.div>

                    {/* Title with Animated Underline */}
                    <div className="mb-3 relative">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 group-hover:text-gray-800 transition-colors duration-300">
                        {hobby.title}
                      </h3>
                      <motion.div 
                        className="h-1 w-0 bg-gradient-to-r from-gray-300 to-transparent rounded-full group-hover:w-16 transition-all duration-500"
                        initial={false}
                      ></motion.div>
                    </div>
                    
                    {/* Description with Fade In Effect */}
                    <motion.p 
                      className="text-gray-600 text-sm sm:text-base leading-relaxed mb-4 transition-opacity duration-300 group-hover:opacity-90"
                      initial={false}
                    >
                      {hobby.description}
                    </motion.p>

                    {/* Features with Staggered Animation */}
                    <div className="space-y-2.5 mb-5">
                      {hobby.features.map((feature, idx) => (
                        <motion.div 
                          key={idx} 
                          className="flex items-center gap-2"
                          initial={false}
                          whileHover={{ x: 4 }}
                          transition={{ type: "spring", stiffness: 400 }}
                        >
                          <div className={`w-2 h-2 rounded-full ${hobby.gradient} transition-all duration-300 group-hover:scale-125`}></div>
                          <span className="text-xs sm:text-sm text-gray-700 font-medium transition-colors duration-300 group-hover:text-gray-900">
                            {feature}
                          </span>
                        </motion.div>
                      ))}
                    </div>

                    {/* Floating Highlights on Hover */}
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="h-4 w-4 text-amber-500" />
                      </motion.div>
                    </div>
                    
                    {/* Subtle Pulse Effect on Hover */}
                    <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-gradient-to-br from-gray-50 to-transparent rounded-full blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    
                    {/* Corner Accents */}
                    <div className="absolute top-3 left-3 w-2 h-2 bg-gradient-to-br from-gray-300 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute bottom-3 right-3 w-2 h-2 bg-gradient-to-tl from-gray-300 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Quote */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <div className="inline-flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl shadow-sm max-w-lg mx-auto hover:shadow-md transition-shadow duration-300">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
                  <TargetIcon className="h-5 w-5 text-blue-600" />
                </div>
              </div>
              <div className="text-left">
                <p className="text-sm sm:text-base text-gray-700 italic">
                  "Balance between work and personal interests fuels sustained creativity and productivity"
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white border border-gray-200 shadow-sm mb-6 sm:mb-8">
                <Compass className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                <span className="text-sm font-bold text-gray-900 tracking-wide">MY PHILOSOPHY</span>
              </div>
              
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">
                Building with Purpose & Precision
              </h2>
              
              <div className="space-y-4 sm:space-y-6">
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  I believe that great software is built on three pillars: <span className="font-bold text-gray-900">clarity</span>, 
                  <span className="font-bold text-gray-900"> quality</span>, and <span className="font-bold text-gray-900">impact</span>. 
                  Every line of code should have a purpose, every feature should solve a real problem, 
                  and every project should leave the client better than before.
                </p>
                
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  My approach combines technical expertise with business understanding, ensuring 
                  that solutions are not only technically sound but also strategically valuable 
                  and scalable for future growth.
                </p>
              </div>
              
              <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-gradient-to-br from-white to-gray-50 rounded-xl sm:rounded-2xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3 mb-3 sm:mb-4">
                  <Flame className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" />
                  <h3 className="font-bold text-gray-900 text-lg sm:text-xl">What drives me</h3>
                </div>
                <ul className="space-y-2 sm:space-y-3">
                  {[
                    'Solving complex problems elegantly',
                    'Creating tools that empower people',
                    'Mentoring the next generation of developers',
                    'Pushing the boundaries of what\'s possible on the web'
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-2 sm:gap-3 text-gray-700 text-sm sm:text-base">
                      <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6"
            >
              {principles.map((principle, index) => {
                const Icon = principle.icon;
                return (
                  <div
                    key={principle.title}
                    className="bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow hover:-translate-y-1"
                  >
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 p-3 flex items-center justify-center mb-4`}>
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{principle.title}</h3>
                    <p className="text-gray-600 text-sm">{principle.description}</p>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gray-50 border border-gray-200 shadow-sm mb-6">
              <Map className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600" />
              <span className="text-sm font-bold text-gray-900 tracking-wide">MY JOURNEY</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              Professional Timeline
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
              From passionate beginner to experienced developer
            </p>
          </motion.div>
          
          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 hidden sm:block"></div>
            
            <div className="space-y-8 sm:space-y-12">
              {timeline.map((item, index) => {
                const Icon = item.icon;
                const isLeft = index % 2 === 0;
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className={`relative flex items-center ${isLeft ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`w-full sm:w-5/12 ${isLeft ? 'sm:pr-0 sm:pl-12' : 'sm:pl-0 sm:pr-12'}`}>
                      <div className={`bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow ${isLeft ? 'sm:text-right' : 'sm:text-left'}`}>
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-gray-900 to-black text-white text-xs sm:text-sm font-bold mb-2 sm:mb-3 ${isLeft ? 'sm:float-right sm:ml-3' : 'sm:float-left sm:mr-3'}`}>
                          <Bookmark className="h-3 w-3" />
                          {item.year}
                        </div>
                        
                        <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2 clear-both">{item.title}</h3>
                        <p className="text-gray-600 text-sm sm:text-base">{item.description}</p>
                        
                        <div className={`mt-3 sm:mt-4 ${isLeft ? 'sm:text-right' : 'sm:text-left'}`}>
                          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-blue-50 to-cyan-50">
                            <Icon className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 sm:w-6 sm:h-6 bg-white border-4 border-blue-500 rounded-full z-10 hidden sm:block"></div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-gray-900 to-black rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12 text-center relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-2xl sm:blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-tl from-white/10 to-transparent rounded-full blur-2xl sm:blur-3xl"></div>
            
            <div className="relative z-10">
              <Telescope className="h-8 w-8 sm:h-12 sm:w-12 text-amber-400 mx-auto mb-4 sm:mb-6" />
              
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4 sm:mb-6">
                Let's Create Something Extraordinary
              </h2>
              
              <p className="text-gray-300 text-sm sm:text-lg mb-6 sm:mb-8 max-w-2xl mx-auto">
                Ready to bring your vision to life? I'd love to hear about your project 
                and explore how we can work together to achieve amazing results.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <Link
                  href="/contact"
                  className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-white to-gray-100 text-black rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base"
                >
                  <Briefcase className="h-4 w-4 sm:h-5 sm:w-5" />
                  Start a Project
                </Link>
                <Link
                  href="/contact?tab=message"
                  className="px-6 sm:px-8 py-3 sm:py-4 border-2 border-white text-white rounded-xl font-bold hover:bg-white hover:text-black transition-all duration-300 text-sm sm:text-base"
                >
                  Just Say Hello
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
