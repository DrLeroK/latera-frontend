// src/app/services/page.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Code, 
  Server, 
  Palette, 
  Cloud, 
  Database, 
  Sparkles,
  Target,
  Zap,
  Shield,
  Users,
  Clock,
  Globe,
  Lock,
  Headphones,
  Layers,
  Rocket,
  Award,
  Star,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

const services = [
  {
    icon: Code,
    title: 'Frontend Development',
    description: 'Crafting modern, responsive user interfaces with React, Next.js, and TypeScript for exceptional user experiences.',
    features: ['React & Next.js Applications', 'Responsive Web Design', 'Performance Optimization', 'State Management', 'Component Libraries'],
    color: 'from-blue-500 to-cyan-500',
    iconBg: 'bg-gradient-to-br from-blue-50 to-cyan-50',
    iconColor: 'text-blue-600',
    technologies: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS']
  },
  {
    icon: Server,
    title: 'Backend Development',
    description: 'Building scalable server-side solutions with Django, Laravel, and RESTful APIs for robust applications.',
    features: ['API Development & Integration', 'Database Architecture', 'Authentication Systems', 'Server Configuration', 'API Documentation'],
    color: 'from-green-500 to-emerald-500',
    iconBg: 'bg-gradient-to-br from-green-50 to-emerald-50',
    iconColor: 'text-green-600',
    technologies: ['Django', 'Laravel', 'Python', 'REST APIs']
  },
  {
    icon: Layers,
    title: 'Full-Stack Solutions',
    description: 'End-to-end web application development from concept to deployment with seamless integration.',
    features: ['Complete Project Lifecycle', 'Database Integration', 'DevOps & Deployment', 'Ongoing Maintenance', 'Performance Monitoring'],
    color: 'from-purple-500 to-pink-500',
    iconBg: 'bg-gradient-to-br from-purple-50 to-pink-50',
    iconColor: 'text-purple-600',
    technologies: ['Full-Stack Frameworks', 'Database Systems', 'Cloud Services', 'CI/CD']
  },
  {
    icon: Palette,
    title: 'UI/UX Design',
    description: 'Creating user-centered designs that enhance engagement and drive conversion rates.',
    features: ['Wireframing & Prototyping', 'User Research & Testing', 'Visual Design Systems', 'Interaction Design', 'Design Handoff'],
    color: 'from-amber-500 to-yellow-500',
    iconBg: 'bg-gradient-to-br from-amber-50 to-yellow-50',
    iconColor: 'text-amber-600',
    technologies: ['Figma', 'Adobe XD', 'User Testing', 'Design Systems']
  },
  {
    icon: Database,
    title: 'Database Solutions',
    description: 'Designing efficient data architecture and implementing optimization strategies for peak performance.',
    features: ['Database Design & Modeling', 'Query Optimization', 'Data Migration', 'Backup Strategies', 'Performance Tuning'],
    color: 'from-red-500 to-rose-500',
    iconBg: 'bg-gradient-to-br from-red-50 to-rose-50',
    iconColor: 'text-red-600',
    technologies: ['PostgreSQL', 'MongoDB', 'Redis', 'SQL']
  },
  {
    icon: Cloud,
    title: 'DevOps & Deployment',
    description: 'Implementing CI/CD pipelines and managing cloud infrastructure for reliable deployments.',
    features: ['Docker & Containerization', 'Cloud Infrastructure Setup', 'CI/CD Pipeline', 'Monitoring & Logging', 'Scalability Planning'],
    color: 'from-gray-800 to-black',
    iconBg: 'bg-gradient-to-br from-gray-50 to-gray-100',
    iconColor: 'text-gray-700',
    technologies: ['Docker', 'AWS', 'Vercel', 'CI/CD']
  },
];

const processSteps = [
  {
    step: '01',
    title: 'Discovery',
    description: 'Understanding your goals, audience, and technical requirements through detailed discussions.',
    icon: Target,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    step: '02',
    title: 'Planning',
    description: 'Creating detailed project architecture, timeline, and technology stack selection.',
    icon: Award,
    color: 'from-green-500 to-emerald-500'
  },
  {
    step: '03',
    title: 'Development',
    description: 'Building your solution with clean, maintainable code and regular progress updates.',
    icon: Code,
    color: 'from-purple-500 to-pink-500'
  },
  {
    step: '04',
    title: 'Testing',
    description: 'Comprehensive quality assurance, performance testing, and security audits.',
    icon: Shield,
    color: 'from-amber-500 to-yellow-500'
  },
  {
    step: '05',
    title: 'Deployment',
    description: 'Smooth production deployment with monitoring setup and performance optimization.',
    icon: Rocket,
    color: 'from-red-500 to-rose-500'
  },
  {
    step: '06',
    title: 'Support',
    description: 'Ongoing maintenance, updates, and optimization for long-term success.',
    icon: Headphones,
    color: 'from-gray-800 to-black'
  },
];

const benefits = [
  {
    icon: Zap,
    title: 'Fast Delivery',
    description: 'Efficient development process with clear timelines and regular milestones.'
  },
  {
    icon: Shield,
    title: 'Quality Code',
    description: 'Clean, maintainable, and well-documented code following best practices.'
  },
  {
    icon: Users,
    title: 'Collaborative Approach',
    description: 'Regular updates and transparent communication throughout the project.'
  },
  {
    icon: Clock,
    title: 'On-Time Delivery',
    description: 'Commitment to deadlines and delivery schedules for project success.'
  },
  {
    icon: Globe,
    title: 'Modern Technologies',
    description: 'Utilizing the latest technologies and industry best practices.'
  },
  {
    icon: Lock,
    title: 'Security First',
    description: 'Security-first approach implemented in all development stages.'
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden bg-black">
        {/* Abstract background elements */}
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

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-2xl mb-8">
              <Sparkles className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white tracking-wide">SERVICES</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 tracking-tight">
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-white drop-shadow-2xl">
                Professional Services
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 max-w-3xl mx-auto font-medium mb-8">
              Expert web development solutions crafted to elevate your digital presence. 
              From concept to deployment, delivering exceptional quality and performance.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/projects"
                className="group px-8 py-4 bg-gradient-to-r from-white to-gray-100 text-black rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all duration-300 text-lg flex items-center justify-center gap-3"
              >
                <span className="font-extrabold">VIEW MY WORK</span>
                <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform duration-300" />
              </Link>
              <Link
                href="/contact"
                className="px-8 py-4 border-2 border-white text-white rounded-xl font-bold hover:bg-white hover:text-black transition-all duration-300 text-lg"
              >
                GET IN TOUCH
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Grid Section with Hero Background */}
      <section className="relative py-16 overflow-hidden bg-black">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-20"></div>
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-20">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)`,
              backgroundSize: '50px 50px',
              backgroundColor: 'black'
            }}
          ></div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-2xl mb-6">
              <Layers className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white tracking-wide">MY SERVICES</span>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-4">
              Comprehensive Development Solutions
            </h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Tailored services designed to meet your specific business requirements and deliver maximum value
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -8 }}
                  className="group relative"
                >
                  {/* Service Card */}
                  <div className="relative h-full bg-black/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6 shadow-lg hover:shadow-2xl transition-all duration-500 group-hover:border-gray-700 overflow-hidden">
                    
                    {/* Animated Background Gradient */}
                    <div className={`absolute inset-0 ${service.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-2xl`}></div>
                    
                    {/* Icon Container */}
                    <div className="relative mb-6">
                      <div className={`absolute inset-0 ${service.color} rounded-xl blur-lg opacity-0 group-hover:opacity-20 transition-opacity duration-500`}></div>
                      <div className={`relative w-16 h-16 rounded-xl ${service.iconBg} border border-gray-700 p-4 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:scale-110`}>
                        <Icon className={`h-8 w-8 ${service.iconColor} transition-transform duration-300 group-hover:rotate-6`} />
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-gray-200 transition-colors duration-300">
                      {service.title}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-gray-300 mb-6 leading-relaxed text-sm">
                      {service.description}
                    </p>

                    {/* Features */}
                    <div className="space-y-2.5 mb-6">
                      {service.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-300">{feature}</span>
                        </div>
                      ))}
                    </div>

                    {/* Technologies */}
                    <div className="pt-4 border-t border-gray-800">
                      <div className="flex flex-wrap gap-2">
                        {service.technologies.map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1.5 bg-gray-900 text-gray-300 text-xs font-medium rounded-lg border border-gray-800"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Floating Sparkles */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="h-4 w-4 text-amber-500" />
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Development Process Section with Hero Background */}
      <section className="relative py-16 overflow-hidden bg-black">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-20"></div>
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-20">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)`,
              backgroundSize: '50px 50px',
              backgroundColor: 'black'
            }}
          ></div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-2xl mb-6">
              <Target className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white tracking-wide">WORKFLOW</span>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-4">
              Structured Development Process
            </h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              A proven methodology that ensures quality, transparency, and successful project delivery
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {processSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative group"
                >
                  {/* Process Card */}
                  <div className="bg-black/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-gray-700">
                    {/* Step Number */}
                    <div className="absolute -top-3 -left-3 z-10">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.color} text-white flex items-center justify-center font-black text-sm shadow-lg`}>
                        {step.step}
                      </div>
                    </div>

                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} bg-opacity-20 p-3 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className={`h-6 w-6 ${step.color.replace('from-', 'text-').split(' ')[0]}`} />
                    </div>
                    
                    <h3 className="text-lg font-bold text-white mb-3">
                      {step.title}
                    </h3>
                    
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Connecting Line for Desktop */}
                  {index < processSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 right-0 w-4 h-0.5 bg-gradient-to-r from-gray-700 to-gray-800 transform translate-x-full -translate-y-1/2"></div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section with Hero Background */}
      <section className="relative py-16 overflow-hidden bg-black">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-20"></div>
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-20">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)`,
              backgroundSize: '50px 50px',
              backgroundColor: 'black'
            }}
          ></div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/80 backdrop-blur-sm border border-gray-700 shadow-2xl mb-6">
              <Award className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white tracking-wide">WHY WORK WITH ME</span>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-4">
              Benefits of Collaboration
            </h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              What sets my approach apart and ensures your project's success
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group"
                >
                  <div className="bg-black/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-gray-700">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-3 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                      <Icon className="h-6 w-6 text-blue-400" />
                    </div>
                    
                    <h3 className="text-lg font-bold text-white mb-3">
                      {benefit.title}
                    </h3>
                    
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
            className="mt-16 bg-gradient-to-br from-gray-900/80 to-black/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl relative overflow-hidden border border-gray-800"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div 
                className="absolute inset-0"
                style={{
                  backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px),
                                   linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                  backgroundSize: '50px 50px',
                }}
              ></div>
            </div>

            <div className="relative z-10">
              <h3 className="text-2xl font-bold text-white text-center mb-8">
                Proven Track Record
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { value: '100%', label: 'Client Satisfaction', icon: Star },
                  { value: '10+', label: 'Projects Completed', icon: CheckCircle },
                  { value: '24/7', label: 'Support Available', icon: Headphones },
                  { value: '98%', label: 'On-Time Delivery', icon: Clock },
                ].map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="text-center">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-gray-700 p-4 flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                      <div className="text-3xl font-bold text-white mb-2">{stat.value}</div>
                      <div className="text-sm text-gray-300">{stat.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section with Hero Background */}
      <section className="relative py-16 overflow-hidden bg-black">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-gray-900 to-transparent rounded-full blur-3xl opacity-40"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-gray-900 to-transparent rounded-full blur-3xl opacity-30"></div>
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-20">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)`,
              backgroundSize: '50px 50px',
              backgroundColor: 'black'
            }}
          ></div>
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-gray-900/80 to-black/80 backdrop-blur-sm rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden border border-gray-800"
          >
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-white/10 to-transparent rounded-full blur-3xl"></div>
            
            <div className="relative z-10">
              <Rocket className="h-12 w-12 text-amber-400 mx-auto mb-6" />
              
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                Ready to Start Your Project?
              </h2>
              
              <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
                Let's discuss your ideas and create a custom solution that perfectly fits your needs.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/contact"
                  className="px-8 py-4 bg-gradient-to-r from-white to-gray-100 text-black rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all duration-300 text-lg"
                >
                  Start a Conversation
                </Link>
                <Link
                  href="/projects"
                  className="px-8 py-4 border-2 border-white text-white rounded-xl font-bold hover:bg-white hover:text-black transition-all duration-300 text-lg"
                >
                  Explore My Work
                </Link>
              </div>
              
              <p className="text-gray-400 text-sm mt-8">
                Quick response • Tailored solutions • Professional service
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

