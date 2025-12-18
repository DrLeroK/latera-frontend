// src/components/layout/Footer.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Code, 
  Linkedin, 
  Mail, 
  MapPin,
  Phone,
  ArrowUpRight,
  Shield,
  Globe,
  Clock,
  ChevronUp
} from 'lucide-react';

const footerLinks = {
  'Quick Links': [
    { name: 'Home', href: '/' },
    { name: 'Projects', href: '/projects' },
    { name: 'Blog', href: '/blog' },
    { name: 'About', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Contact', href: '/contact' },
  ],
  'Services': [
    { name: 'Web Development', href: '/services' },
    { name: 'API Development', href: '/services' },
    { name: 'UI/UX Design', href: '/services' },
    { name: 'Consultation', href: '/services' },
    { name: 'Technical Support', href: '/services' },
    { name: 'Maintenance', href: '/services' },
  ],
};

const contactInfo = [
  {
    icon: Mail,
    label: 'Email',
    value: 'lateradrj94@gmail.com',
    href: 'mailto:lateradrj94@gmail.com',
    color: 'hover:text-amber-400'
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+251 969 456 482',
    href: 'tel:+251969456482',
    color: 'hover:text-emerald-400'
  },
  {
    icon: MapPin,
    label: 'Location',
    value: 'Addis Ababa, Ethiopia',
    color: 'hover:text-cyan-400'
  },
  {
    icon: Globe,
    label: 'Timezone',
    value: 'EAT (UTC+3)',
    color: 'hover:text-purple-400'
  },
  {
    icon: Clock,
    label: 'Response Time',
    value: 'Within 24 hours',
    color: 'hover:text-violet-400'
  },
];

const socialLinks = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/latera-dereje', icon: Linkedin, color: 'hover:text-blue-400' },
  { name: 'Email', href: 'mailto:lateradrj94@gmail.com', icon: Mail, color: 'hover:text-amber-400' },
];

export default function Footer() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial position

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <footer className="bg-gradient-to-b from-gray-950 to-black border-t border-gray-900 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-gray-900/20 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-gray-900/20 to-transparent rounded-full blur-3xl"></div>
        
        {/* Grid pattern */}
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
        
        {/* Animated floating dots */}
        <div className="absolute top-20 left-10 w-2 h-2 bg-amber-500/30 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-1 h-1 bg-blue-500/30 rounded-full animate-pulse delay-500"></div>
        <div className="absolute bottom-32 left-32 w-1.5 h-1.5 bg-purple-500/30 rounded-full animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-12">
          {/* Left Column - Brand & Contact */}
          <div className="space-y-8">
            {/* Brand */}
            <div className="space-y-6">
              <Link href="/" className="flex items-center space-x-3 group inline-block">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-amber-600/10 rounded-xl blur-lg group-hover:blur-xl transition-all duration-500"></div>
                  <div className="relative w-14 h-14 bg-gradient-to-br from-gray-900 to-black rounded-xl flex items-center justify-center border border-gray-800 shadow-2xl group-hover:shadow-amber-500/10 group-hover:border-amber-500/20 transition-all duration-300">
                    {/* <Code className="h-7 w-7 text-white group-hover:text-amber-400 transition-colors" /> */}
                    <span className="h-6 w-2 text-white group-hover:text-amber-400 transition-colors">L</span>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-white group-hover:text-amber-400 transition-colors">
                    Latera
                  </span>
                  <span className="text-sm text-gray-400 font-medium -mt-1 group-hover:text-gray-300 transition-colors">
                    Full-Stack Developer
                  </span>
                </div>
              </Link>
              
              <p className="text-gray-400 text-sm leading-relaxed max-w-md">
                Crafting exceptional digital experiences with modern technologies. 
                Specializing in clean code, intuitive design, and scalable solutions that drive business growth.
              </p>
            </div>

            {/* Contact Info */}
            <div className="space-y-4">
              {contactInfo.map((item) => {
                const Icon = item.icon;
                const content = item.href ? (
                  <a
                    href={item.href}
                    className={`flex items-center gap-3 text-gray-300 ${item.color} transition-colors duration-300 group/link`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-gray-500 group-hover/link:scale-110 transition-transform" />
                      <span className="text-sm font-medium">{item.value}</span>
                    </div>
                    <ArrowUpRight className="h-3 w-3 opacity-0 group-hover/link:opacity-100 transition-opacity" />
                  </a>
                ) : (
                  <div className="flex items-center gap-3 text-gray-300">
                    <Icon className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium">{item.value}</span>
                  </div>
                );

                return (
                  <div key={item.label} className="space-y-1">
                    <p className="text-xs uppercase tracking-wider text-gray-500">{item.label}</p>
                    {content}
                  </div>
                );
              })}
            </div>

            {/* Social Links */}
            <div className="pt-4">
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-4">Connect With Me</p>
              <div className="flex items-center space-x-4">
                {socialLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.name}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 flex items-center justify-center text-gray-400 ${item.color} transition-all duration-300 hover:scale-110 hover:shadow-lg group/social`}
                      aria-label={item.name}
                    >
                      <Icon className="h-5 w-5 group-hover/social:scale-110 transition-transform" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column - Links Grid (Now 2 columns) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category} className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-6 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full"></div>
                  {category}
                </h3>
                <ul className="space-y-2.5">
                  {links.map((item) => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-300 flex items-center gap-2 group/link"
                      >
                        <div className="w-1 h-1 bg-gray-700 rounded-full group-hover/link:bg-amber-500 transition-colors"></div>
                        {item.name}
                        <ArrowUpRight className="h-3 w-3 opacity-0 group-hover/link:opacity-100 transition-opacity ml-auto" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-gray-800 to-transparent my-8"></div>

        {/* Bottom Bar - Clean and Elegant */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
          {/* Copyright */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <Shield className="h-4 w-4" />
              <span>&copy; {new Date().getFullYear()} Latera Dereje Hirpa. All rights reserved.</span>
            </div>
          </div>
          
          {/* Professional Note */}
          <div className="text-gray-500 text-sm flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
            <span>Professional Full-Stack Developer</span>
          </div>
          
          {/* Contact Action */}
          <Link
            href="/contact"
            className="text-xs text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 group/cta"
          >
            <span>Let's Work Together</span>
            <ArrowUpRight className="h-3 w-3 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Back to Top Button */}
        <button
          onClick={scrollToTop}
          className={`fixed bottom-8 right-8 w-12 h-12 rounded-xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 group/backtotop z-50 ${
            showBackToTop 
              ? 'opacity-100 translate-y-0 pointer-events-auto' 
              : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
          aria-label="Back to top"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent rounded-full blur-md opacity-0 group-hover/backtotop:opacity-100 transition-opacity"></div>
            <ChevronUp className="h-5 w-5 relative group-hover/backtotop:scale-110 transition-transform" />
          </div>
        </button>
      </div>

      {/* Floating notification */}
      <div className="bg-gradient-to-r from-gray-900 to-black border-t border-gray-900 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <p className="text-xs text-gray-400">
              Currently <span className="text-emerald-400 font-medium">available</span> for new projects
            </p>
          </div>
          <Link
            href="/contact"
            className="text-xs text-white hover:text-amber-400 transition-colors flex items-center gap-1 group/cta"
          >
            <span>Start a conversation</span>
            <ArrowUpRight className="h-3 w-3 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </footer>
  );
}