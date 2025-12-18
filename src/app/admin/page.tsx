'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation'; 
import { useAuth } from '@/contexts/AuthContext';
import { portfolioApi, contactApi } from '@/lib/api';
import type { ActivityLog } from '@/lib/types';
import { 
  ChevronRight,  
  ArrowRight,
  Folder, 
  Briefcase, 
  MessageSquare, 
  FileText, 
  Users, 
  BarChart3,
  Mail,
  Award,
  Calendar,
  ArrowUp,
  Plus,
  TrendingUp,
  Clock,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading: authLoading, isAdmin } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    categories: 0,
    projects: 0,
    activeProjects: 0,
    featuredProjects: 0,
    messages: 0,
    newMessages: 0,
    blogPosts: 0,
    publishedPosts: 0,
    testimonials: 0,
    featuredTestimonials: 0,
    hireRequests: 0,
    newHireRequests: 0,
  });
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);

  // 1. Check authentication and redirect if not authorized
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin');
    }
  }, [isAuthenticated, isAdmin, authLoading, router]);

  // 2. Only fetch dashboard data when user is authenticated and is admin
  useEffect(() => {
    if (isAuthenticated && isAdmin && !authLoading) {
      fetchDashboardData();
    }
  }, [isAuthenticated, isAdmin, authLoading]);

  const fetchDashboardData = async () => {
    try {
      setDashboardLoading(true);
      setActivityLoading(true);
      
      // Fetch all data in parallel
      const [
        categoriesRes,
        projectsRes,
        messagesRes,
        blogRes,
        testimonialsRes,
        hireRequestsRes,
        activityRes
      ] = await Promise.all([
        portfolioApi.getCategories(),
        portfolioApi.getProjects({ is_deleted: 'false' }),
        contactApi.getContacts(),
        contactApi.getBlogPosts(),
        contactApi.getTestimonials(),
        contactApi.getHireRequests(),
        portfolioApi.getActivityLogs({ limit: 7, ordering: '-timestamp' })
      ]);

      // Process categories
      const categories = Array.isArray(categoriesRes.data) ? categoriesRes.data : categoriesRes.data?.results || [];
      
      // Process projects
      const projects = Array.isArray(projectsRes.data) ? projectsRes.data : projectsRes.data?.results || [];
      const activeProjects = projects.filter(p => p.is_active && !p.is_deleted).length;
      const featuredProjects = projects.filter(p => p.is_featured && p.is_active && !p.is_deleted).length;
      
      // Process messages
      const messages = Array.isArray(messagesRes.data) ? messagesRes.data : messagesRes.data?.results || [];
      const newMessages = messages.filter(m => m.status === 'new').length;
      
      // Process blog posts
      const blogPosts = Array.isArray(blogRes.data) ? blogRes.data : blogRes.data?.results || [];
      const publishedPosts = blogPosts.filter(b => b.status === 'published').length;
      
      // Process testimonials
      const testimonials = Array.isArray(testimonialsRes.data) ? testimonialsRes.data : testimonialsRes.data?.results || [];
      const featuredTestimonials = testimonials.filter(t => t.is_featured && t.is_active).length;
      
      // Process hire requests
      const hireRequests = Array.isArray(hireRequestsRes.data) ? hireRequestsRes.data : hireRequestsRes.data?.results || [];
      const newHireRequests = hireRequests.filter(h => h.status === 'new').length;
      
      // Process activity logs
      const activity = Array.isArray(activityRes.data) ? activityRes.data : activityRes.data?.results || [];

      setStats({
        categories: categories.length,
        projects: projects.length,
        activeProjects,
        featuredProjects,
        messages: messages.length,
        newMessages,
        blogPosts: blogPosts.length,
        publishedPosts,
        testimonials: testimonials.length,
        featuredTestimonials,
        hireRequests: hireRequests.length,
        newHireRequests,
      });

      setRecentActivity(activity.slice(0, 7)); // Only latest 7 activities
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setDashboardLoading(false);
      setActivityLoading(false);
    }
  };

  // 1. Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-gray-900" />
          <p className="mt-4 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // 2. Don't render anything if not authenticated or not admin
  if (!isAuthenticated || !isAdmin) {
    return null; // Redirect will happen in useEffect
  }

  // 3. Show dashboard loading state
  if (dashboardLoading) {
    return (
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 py-8">
        {/* Header skeleton */}
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-4"></div>
          <div className="h-4 w-64 bg-gray-200 rounded"></div>
        </div>
        
        {/* Stats cards skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 bg-gray-200 rounded-xl"></div>
          ))}
        </div>
        
        {/* Content skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 h-64 bg-gray-200 rounded-xl"></div>
          <div className="lg:col-span-2 h-64 bg-gray-200 rounded-xl"></div>
        </div>
        
        {/* Activity skeleton */}
        <div className="h-64 bg-gray-200 rounded-xl"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Categories',
      value: stats.categories,
      icon: <Folder className="h-5 w-5" />,
      color: 'bg-blue-50 text-blue-600',
      borderColor: 'border-blue-200',
      href: '/admin/categories',
      description: 'Portfolio categories',
      subText: `${stats.categories} total`
    },
    {
      title: 'Projects',
      value: stats.projects,
      icon: <Briefcase className="h-5 w-5" />,
      color: 'bg-green-50 text-green-600',
      borderColor: 'border-green-200',
      href: '/admin/portfolio',
      description: 'Portfolio items',
      subText: `${stats.activeProjects} active • ${stats.featuredProjects} featured`
    },
    {
      title: 'Messages',
      value: stats.messages,
      icon: <MessageSquare className="h-5 w-5" />,
      color: 'bg-amber-50 text-amber-600',
      borderColor: 'border-amber-200',
      href: '/admin/contact',
      description: 'Contact messages',
      subText: `${stats.newMessages} new messages`
    },
    {
      title: 'Blog Posts',
      value: stats.blogPosts,
      icon: <FileText className="h-5 w-5" />,
      color: 'bg-purple-50 text-purple-600',
      borderColor: 'border-purple-200',
      href: '/admin/blog',
      description: 'Published articles',
      subText: `${stats.publishedPosts} published`
    },
  ];

  const secondaryCards = [
    {
      title: 'Testimonials',
      value: stats.testimonials,
      icon: <Award className="h-4 w-4" />,
      color: 'bg-pink-50 text-pink-600',
      borderColor: 'border-pink-200',
      href: '/admin/testimony',
      subText: `${stats.featuredTestimonials} featured`
    },
    {
      title: 'Hire Requests',
      value: stats.hireRequests,
      icon: <Mail className="h-4 w-4" />,
      color: 'bg-indigo-50 text-indigo-600',
      borderColor: 'border-indigo-200',
      href: '/admin/hire',
      subText: `${stats.newHireRequests} new`
    },
    {
      title: 'Activity Logs',
      value: recentActivity.length,
      icon: <BarChart3 className="h-4 w-4" />,
      color: 'bg-gray-50 text-gray-600',
      borderColor: 'border-gray-200',
      href: '/admin/activity-logs',
      subText: 'Last 7 activities'
    },
    {
      title: 'Users',
      value: 1, // Currently only the logged in user
      icon: <Users className="h-4 w-4" />,
      color: 'bg-cyan-50 text-cyan-600',
      borderColor: 'border-cyan-200',
      href: '/admin/users',
      subText: 'Admin users'
    },
  ];

  const quickActions = [
    { label: 'Add Category', href: '/admin/categories/new', icon: <Folder className="h-4 w-4" /> },
    { label: 'Create Project', href: '/admin/portfolio/new', icon: <Briefcase className="h-4 w-4" /> },
    { label: 'Write Blog Post', href: '/admin/blog/new', icon: <FileText className="h-4 w-4" /> },
    { label: 'Add Testimonial', href: '/admin/testimony/new', icon: <Award className="h-4 w-4" /> },
  ];

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'create':
        return <Plus className="h-3.5 w-3.5 text-green-600" />;
      case 'update':
        return <TrendingUp className="h-3.5 w-3.5 text-blue-600" />;
      case 'delete':
        return <XCircle className="h-3.5 w-3.5 text-red-600" />;
      case 'user_login':
        return <Eye className="h-3.5 w-3.5 text-purple-600" />;
      case 'user_logout':
        return <EyeOff className="h-3.5 w-3.5 text-gray-600" />;
      default:
        return <BarChart3 className="h-3.5 w-3.5 text-gray-600" />;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">
            Welcome back, <span className="font-semibold text-gray-900">{user?.first_name}!</span> Here's your overview.
          </p>
        </div>
        <div className="mt-3 sm:mt-4 md:mt-0 flex items-center space-x-2 text-xs sm:text-sm text-gray-700 bg-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border border-gray-200 shadow-sm">
          <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="text-xs sm:text-sm">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'short', 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            })}
          </span>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat) => (
          <Link
            key={stat.title}
            href={stat.href}
            className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 hover:shadow-lg transition-all duration-300 hover:border-gray-300 group"
          >
            <div className="flex items-center justify-between mb-4 sm:mb-5">
              <div className={`${stat.color} p-2 sm:p-3 rounded-lg sm:rounded-xl`}>
                {stat.icon}
              </div>
              <div className="text-right">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">{stat.title}</div>
              </div>
            </div>
            <p className="text-sm sm:text-base text-gray-900 font-medium mb-1 sm:mb-2">{stat.description}</p>
            <p className="text-xs sm:text-sm text-gray-600">{stat.subText}</p>
            <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100 flex items-center text-xs sm:text-sm text-gray-500 group-hover:text-gray-700">
              <span>View details</span>
              <ArrowUp className="h-3 w-3 sm:h-3.5 sm:w-3.5 ml-1 transform rotate-45 group-hover:translate-x-0.5 sm:group-hover:translate-x-1 group-hover:-translate-y-0.5 sm:group-hover:-translate-y-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions & Secondary Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Quick Actions</h3>
            <div className="space-y-2 sm:space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center p-2.5 sm:p-3.5 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-all duration-200 group"
                >
                  <div className="h-8 w-8 sm:h-9 sm:w-9 bg-gray-100 rounded-lg flex items-center justify-center mr-2 sm:mr-3 group-hover:bg-black group-hover:text-white transition-colors">
                    {action.icon}
                  </div>
                  <span className="text-sm sm:text-base font-medium text-gray-900 group-hover:text-black flex-1">
                    {action.label}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400 group-hover:text-black" />
                </Link>
              ))}
            </div>
            
            {/* Add Button */}
            <div className="mt-4 sm:mt-6">
              <Link
                href="/admin/portfolio/new"
                className="flex items-center justify-center w-full px-3 sm:px-4 py-2.5 sm:py-3.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium text-sm sm:text-base shadow-sm hover:shadow"
              >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Add New Item
              </Link>
            </div>
          </div>
        </div>

        {/* Secondary Stats */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">System Overview</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {secondaryCards.map((card) => (
                <Link
                  key={card.title}
                  href={card.href}
                  className="text-center p-3 sm:p-5 border border-gray-200 rounded-lg sm:rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 group"
                >
                  <div className={`${card.color} h-10 w-10 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-105 transition-transform`}>
                    {card.icon}
                  </div>
                  <div className="text-lg sm:text-2xl font-bold text-gray-900 mb-0.5 sm:mb-1">{card.value}</div>
                  <div className="text-xs sm:text-sm font-medium text-gray-900 mb-0.5 sm:mb-1">{card.title}</div>
                  <div className="text-xs text-gray-600 line-clamp-2">{card.subText}</div>
                </Link>
              ))}
            </div>
            
            {/* Performance Indicator */}
            <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-4">
                <h4 className="font-medium text-gray-900 text-sm sm:text-base mb-1 sm:mb-0">System Status</h4>
                <div className="flex items-center text-xs sm:text-sm text-green-600">
                  <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
                  <span>All Systems Operational</span>
                </div>
              </div>
              <div className="h-1.5 sm:h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 w-full"></div>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between mt-1.5 sm:mt-2 text-xs text-gray-600">
                <span>Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="mt-0.5 sm:mt-0">100% uptime</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between">
            <div className="mb-2 sm:mb-0">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">Recent Activity</h3>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1">Latest 7 activities from your portfolio</p>
            </div>
            <Link 
              href="/admin/activity-logs" 
              className="text-xs sm:text-sm text-gray-600 hover:text-black font-medium flex items-center self-end sm:self-auto"
            >
              View all
              <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 ml-1" />
            </Link>
          </div>
        </div>
        <div className="divide-y divide-gray-100">
          {activityLoading ? (
            <div className="p-6 sm:p-8 text-center">
              <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-black mx-auto"></div>
              <p className="mt-3 sm:mt-4 text-sm sm:text-base text-gray-600">Loading activities...</p>
            </div>
          ) : recentActivity.length > 0 ? (
            recentActivity.map((activity) => (
              <div key={activity.id} className="px-3 sm:px-6 py-3 sm:py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="h-7 w-7 sm:h-9 sm:w-9 bg-gray-100 rounded-lg flex items-center justify-center">
                      {getActivityIcon(activity.action)}
                    </div>
                  </div>
                  <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 line-clamp-1 sm:line-clamp-2">
                          {activity.description}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center text-xs sm:text-sm text-gray-600 gap-1 sm:gap-2">
                          <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                            {activity.action_display}
                          </span>
                          <span className="hidden sm:inline">•</span>
                          <span className="font-medium truncate">{activity.model_name}</span>
                          {activity.user_name && (
                            <>
                              <span className="hidden sm:inline">•</span>
                              <span className="truncate">By {activity.user_name}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center text-xs text-gray-500 mt-1 sm:mt-0 sm:ml-2">
                        <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 flex-shrink-0" />
                        <span className="whitespace-nowrap">{formatTimeAgo(activity.timestamp)}</span>
                      </div>
                    </div>
                    {activity.ip_address && (
                      <div className="mt-1.5 text-xs text-gray-500 truncate">
                        IP: {activity.ip_address}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="px-4 sm:px-6 py-6 sm:py-8 text-center">
              <BarChart3 className="h-8 w-8 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 text-gray-400" />
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-1 sm:mb-2">No recent activity</h3>
              <p className="text-sm sm:text-base text-gray-600">Activities will appear here as you use the admin panel</p>
            </div>
          )}
        </div>
      </div>

      {/* Welcome Note */}
      <div className="bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start">
          <div className="flex-shrink-0 mb-3 sm:mb-0 sm:mr-5">
            <div className="h-10 w-10 sm:h-12 sm:w-12 bg-black rounded-xl flex items-center justify-center shadow-sm">
              <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
          </div>
          <div className="flex-1">
            <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-1.5 sm:mb-2">Getting Started</h4>
            <p className="text-sm sm:text-base text-gray-700 mb-3 sm:mb-4">
              Start by organizing your portfolio with categories, then add your projects with relevant technologies. 
              Keep your blog updated and respond to messages promptly.
            </p>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <Link 
                href="/admin/categories/new" 
                className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                <Folder className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" />
                Add Category
              </Link>
              <Link 
                href="/admin/portfolio/new" 
                className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium bg-white text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" />
                Create Project
              </Link>
              <Link 
                href="/admin/contact" 
                className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium bg-white text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" />
                Check Messages
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

























// 'use client';

// import React, { useEffect, useState } from 'react';
// import { useRouter } from 'next/navigation'; 
// import { useAuth } from '@/contexts/AuthContext';
// import { portfolioApi, contactApi } from '@/lib/api';
// import type { ActivityLog } from '@/lib/types';
// import { 
//   ChevronRight,  
//   ArrowRight,
//   Folder, 
//   Briefcase, 
//   MessageSquare, 
//   FileText, 
//   Users, 
//   BarChart3,
//   Mail,
//   Award,
//   Calendar,
//   ArrowUp,
//   Plus,
//   TrendingUp,
//   Clock,
//   Eye,
//   EyeOff,
//   CheckCircle,
//   XCircle,
//   Loader2
// } from 'lucide-react';
// import Link from 'next/link';

// export default function AdminDashboard() {
//   const { user, isAuthenticated, isLoading, isAdmin } = useAuth();
//   const router = useRouter(); // Add this
//   const [stats, setStats] = useState({
//     categories: 0,
//     projects: 0,
//     activeProjects: 0,
//     featuredProjects: 0,
//     messages: 0,
//     newMessages: 0,
//     blogPosts: 0,
//     publishedPosts: 0,
//     testimonials: 0,
//     featuredTestimonials: 0,
//     hireRequests: 0,
//     newHireRequests: 0,
//   });
//   const [loading, setLoading] = useState(true);
//   const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);
//   const [activityLoading, setActivityLoading] = useState(true);

//   useEffect(() => {
//     fetchDashboardData();
//   }, []);

//   useEffect(() => {
//     if (!isLoading && (!isAuthenticated || !isAdmin)) {
//       router.push('/login?redirect=/admin');
//     }
//   }, [isAuthenticated, isAdmin, isLoading, router]);


//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true);
//       setActivityLoading(true);
      
//       // Fetch all data in parallel
//       const [
//         categoriesRes,
//         projectsRes,
//         messagesRes,
//         blogRes,
//         testimonialsRes,
//         hireRequestsRes,
//         activityRes
//       ] = await Promise.all([
//         portfolioApi.getCategories(),
//         portfolioApi.getProjects({ is_deleted: 'false' }),
//         contactApi.getContacts(),
//         contactApi.getBlogPosts(),
//         contactApi.getTestimonials(),
//         contactApi.getHireRequests(),
//         portfolioApi.getActivityLogs({ limit: 7, ordering: '-timestamp' })
//       ]);

//       // Process categories
//       const categories = Array.isArray(categoriesRes.data) ? categoriesRes.data : categoriesRes.data?.results || [];
      
//       // Process projects
//       const projects = Array.isArray(projectsRes.data) ? projectsRes.data : projectsRes.data?.results || [];
//       const activeProjects = projects.filter(p => p.is_active && !p.is_deleted).length;
//       const featuredProjects = projects.filter(p => p.is_featured && p.is_active && !p.is_deleted).length;
      
//       // Process messages
//       const messages = Array.isArray(messagesRes.data) ? messagesRes.data : messagesRes.data?.results || [];
//       const newMessages = messages.filter(m => m.status === 'new').length;
      
//       // Process blog posts
//       const blogPosts = Array.isArray(blogRes.data) ? blogRes.data : blogRes.data?.results || [];
//       const publishedPosts = blogPosts.filter(b => b.status === 'published').length;
      
//       // Process testimonials
//       const testimonials = Array.isArray(testimonialsRes.data) ? testimonialsRes.data : testimonialsRes.data?.results || [];
//       const featuredTestimonials = testimonials.filter(t => t.is_featured && t.is_active).length;
      
//       // Process hire requests
//       const hireRequests = Array.isArray(hireRequestsRes.data) ? hireRequestsRes.data : hireRequestsRes.data?.results || [];
//       const newHireRequests = hireRequests.filter(h => h.status === 'new').length;
      
//       // Process activity logs
//       const activity = Array.isArray(activityRes.data) ? activityRes.data : activityRes.data?.results || [];

//       setStats({
//         categories: categories.length,
//         projects: projects.length,
//         activeProjects,
//         featuredProjects,
//         messages: messages.length,
//         newMessages,
//         blogPosts: blogPosts.length,
//         publishedPosts,
//         testimonials: testimonials.length,
//         featuredTestimonials,
//         hireRequests: hireRequests.length,
//         newHireRequests,
//       });

//       setRecentActivity(activity.slice(0, 7)); // Only latest 7 activities
//     } catch (error) {
//       console.error('Error fetching dashboard data:', error);
//     } finally {
//       setLoading(false);
//       setActivityLoading(false);
//     }
//   };

//   const statCards = [
//     {
//       title: 'Categories',
//       value: stats.categories,
//       icon: <Folder className="h-5 w-5" />,
//       color: 'bg-blue-50 text-blue-600',
//       borderColor: 'border-blue-200',
//       href: '/admin/categories',
//       description: 'Portfolio categories',
//       subText: `${stats.categories} total`
//     },
//     {
//       title: 'Projects',
//       value: stats.projects,
//       icon: <Briefcase className="h-5 w-5" />,
//       color: 'bg-green-50 text-green-600',
//       borderColor: 'border-green-200',
//       href: '/admin/portfolio',
//       description: 'Portfolio items',
//       subText: `${stats.activeProjects} active • ${stats.featuredProjects} featured`
//     },
//     {
//       title: 'Messages',
//       value: stats.messages,
//       icon: <MessageSquare className="h-5 w-5" />,
//       color: 'bg-amber-50 text-amber-600',
//       borderColor: 'border-amber-200',
//       href: '/admin/contact',
//       description: 'Contact messages',
//       subText: `${stats.newMessages} new messages`
//     },
//     {
//       title: 'Blog Posts',
//       value: stats.blogPosts,
//       icon: <FileText className="h-5 w-5" />,
//       color: 'bg-purple-50 text-purple-600',
//       borderColor: 'border-purple-200',
//       href: '/admin/blog',
//       description: 'Published articles',
//       subText: `${stats.publishedPosts} published`
//     },
//   ];

//   const secondaryCards = [
//     {
//       title: 'Testimonials',
//       value: stats.testimonials,
//       icon: <Award className="h-4 w-4" />,
//       color: 'bg-pink-50 text-pink-600',
//       borderColor: 'border-pink-200',
//       href: '/admin/testimony',
//       subText: `${stats.featuredTestimonials} featured`
//     },
//     {
//       title: 'Hire Requests',
//       value: stats.hireRequests,
//       icon: <Mail className="h-4 w-4" />,
//       color: 'bg-indigo-50 text-indigo-600',
//       borderColor: 'border-indigo-200',
//       href: '/admin/hire',
//       subText: `${stats.newHireRequests} new`
//     },
//     {
//       title: 'Activity Logs',
//       value: recentActivity.length,
//       icon: <BarChart3 className="h-4 w-4" />,
//       color: 'bg-gray-50 text-gray-600',
//       borderColor: 'border-gray-200',
//       href: '/admin/activity-logs',
//       subText: 'Last 7 activities'
//     },
//     {
//       title: 'Users',
//       value: 1, // Currently only the logged in user
//       icon: <Users className="h-4 w-4" />,
//       color: 'bg-cyan-50 text-cyan-600',
//       borderColor: 'border-cyan-200',
//       href: '/admin/users',
//       subText: 'Admin users'
//     },
//   ];

//   const quickActions = [
//     { label: 'Add Category', href: '/admin/categories/new', icon: <Folder className="h-4 w-4" /> },
//     { label: 'Create Project', href: '/admin/portfolio/new', icon: <Briefcase className="h-4 w-4" /> },
//     { label: 'Write Blog Post', href: '/admin/blog/new', icon: <FileText className="h-4 w-4" /> },
//     { label: 'Add Testimonial', href: '/admin/testimony/new', icon: <Award className="h-4 w-4" /> },
//   ];

//   const getActivityIcon = (action: string) => {
//     switch (action) {
//       case 'create':
//         return <Plus className="h-3.5 w-3.5 text-green-600" />;
//       case 'update':
//         return <TrendingUp className="h-3.5 w-3.5 text-blue-600" />;
//       case 'delete':
//         return <XCircle className="h-3.5 w-3.5 text-red-600" />;
//       case 'user_login':
//         return <Eye className="h-3.5 w-3.5 text-purple-600" />;
//       case 'user_logout':
//         return <EyeOff className="h-3.5 w-3.5 text-gray-600" />;
//       default:
//         return <BarChart3 className="h-3.5 w-3.5 text-gray-600" />;
//     }
//   };

//   const formatTimeAgo = (timestamp: string) => {
//     const date = new Date(timestamp);
//     const now = new Date();
//     const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
//     if (diffInHours < 1) {
//       return 'Just now';
//     } else if (diffInHours < 24) {
//       return `${diffInHours}h ago`;
//     } else {
//       const diffInDays = Math.floor(diffInHours / 24);
//       return `${diffInDays}d ago`;
//     }
//   };

//   if (loading) {
//     return (
//       <div className="space-y-8 px-4 sm:px-6 lg:px-8">
//         <div className="animate-pulse">
//           <div className="h-8 w-48 bg-gray-200 rounded mb-6"></div>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
//             {[1, 2, 3, 4].map((i) => (
//               <div key={i} className="h-32 sm:h-36 bg-gray-200 rounded-xl"></div>
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between">
//         <div>
//           <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
//           <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">
//             Welcome back, <span className="font-semibold text-gray-900">{user?.first_name}!</span> Here's your overview.
//           </p>
//         </div>
//         <div className="mt-3 sm:mt-4 md:mt-0 flex items-center space-x-2 text-xs sm:text-sm text-gray-700 bg-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border border-gray-200 shadow-sm">
//           <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
//           <span className="text-xs sm:text-sm">
//             {new Date().toLocaleDateString('en-US', { 
//               weekday: 'short', 
//               year: 'numeric', 
//               month: 'short', 
//               day: 'numeric' 
//             })}
//           </span>
//         </div>
//       </div>

//       {/* Main Stats */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
//         {statCards.map((stat) => (
//           <Link
//             key={stat.title}
//             href={stat.href}
//             className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 hover:shadow-lg transition-all duration-300 hover:border-gray-300 group"
//           >
//             <div className="flex items-center justify-between mb-4 sm:mb-5">
//               <div className={`${stat.color} p-2 sm:p-3 rounded-lg sm:rounded-xl`}>
//                 {stat.icon}
//               </div>
//               <div className="text-right">
//                 <div className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</div>
//                 <div className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">{stat.title}</div>
//               </div>
//             </div>
//             <p className="text-sm sm:text-base text-gray-900 font-medium mb-1 sm:mb-2">{stat.description}</p>
//             <p className="text-xs sm:text-sm text-gray-600">{stat.subText}</p>
//             <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100 flex items-center text-xs sm:text-sm text-gray-500 group-hover:text-gray-700">
//               <span>View details</span>
//               <ArrowUp className="h-3 w-3 sm:h-3.5 sm:w-3.5 ml-1 transform rotate-45 group-hover:translate-x-0.5 sm:group-hover:translate-x-1 group-hover:-translate-y-0.5 sm:group-hover:-translate-y-1 transition-transform" />
//             </div>
//           </Link>
//         ))}
//       </div>

//       {/* Quick Actions & Secondary Stats */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         {/* Quick Actions */}
//         <div className="lg:col-span-1">
//           <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6">
//             <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Quick Actions</h3>
//             <div className="space-y-2 sm:space-y-3">
//               {quickActions.map((action) => (
//                 <Link
//                   key={action.label}
//                   href={action.href}
//                   className="flex items-center p-2.5 sm:p-3.5 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-all duration-200 group"
//                 >
//                   <div className="h-8 w-8 sm:h-9 sm:w-9 bg-gray-100 rounded-lg flex items-center justify-center mr-2 sm:mr-3 group-hover:bg-black group-hover:text-white transition-colors">
//                     {action.icon}
//                   </div>
//                   <span className="text-sm sm:text-base font-medium text-gray-900 group-hover:text-black flex-1">
//                     {action.label}
//                   </span>
//                   <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400 group-hover:text-black" />
//                 </Link>
//               ))}
//             </div>
            
//             {/* Add Button */}
//             <div className="mt-4 sm:mt-6">
//               <Link
//                 href="/admin/portfolio/new"
//                 className="flex items-center justify-center w-full px-3 sm:px-4 py-2.5 sm:py-3.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium text-sm sm:text-base shadow-sm hover:shadow"
//               >
//                 <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
//                 Add New Item
//               </Link>
//             </div>
//           </div>
//         </div>

//         {/* Secondary Stats */}
//         <div className="lg:col-span-2">
//           <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6">
//             <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">System Overview</h3>
//             <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
//               {secondaryCards.map((card) => (
//                 <Link
//                   key={card.title}
//                   href={card.href}
//                   className="text-center p-3 sm:p-5 border border-gray-200 rounded-lg sm:rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 group"
//                 >
//                   <div className={`${card.color} h-10 w-10 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-105 transition-transform`}>
//                     {card.icon}
//                   </div>
//                   <div className="text-lg sm:text-2xl font-bold text-gray-900 mb-0.5 sm:mb-1">{card.value}</div>
//                   <div className="text-xs sm:text-sm font-medium text-gray-900 mb-0.5 sm:mb-1">{card.title}</div>
//                   <div className="text-xs text-gray-600 line-clamp-2">{card.subText}</div>
//                 </Link>
//               ))}
//             </div>
            
//             {/* Performance Indicator */}
//             <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-4">
//                 <h4 className="font-medium text-gray-900 text-sm sm:text-base mb-1 sm:mb-0">System Status</h4>
//                 <div className="flex items-center text-xs sm:text-sm text-green-600">
//                   <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
//                   <span>All Systems Operational</span>
//                 </div>
//               </div>
//               <div className="h-1.5 sm:h-2 bg-gray-200 rounded-full overflow-hidden">
//                 <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 w-full"></div>
//               </div>
//               <div className="flex flex-col sm:flex-row sm:justify-between mt-1.5 sm:mt-2 text-xs text-gray-600">
//                 <span>Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
//                 <span className="mt-0.5 sm:mt-0">100% uptime</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Recent Activity */}
//       <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
//         <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50">
//           <div className="flex flex-col sm:flex-row sm:items-center justify-between">
//             <div className="mb-2 sm:mb-0">
//               <h3 className="text-base sm:text-lg font-semibold text-gray-900">Recent Activity</h3>
//               <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1">Latest 7 activities from your portfolio</p>
//             </div>
//             <Link 
//               href="/admin/activity-logs" 
//               className="text-xs sm:text-sm text-gray-600 hover:text-black font-medium flex items-center self-end sm:self-auto"
//             >
//               View all
//               <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 ml-1" />
//             </Link>
//           </div>
//         </div>
//         <div className="divide-y divide-gray-100">
//           {activityLoading ? (
//             <div className="p-6 sm:p-8 text-center">
//               <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-black mx-auto"></div>
//               <p className="mt-3 sm:mt-4 text-sm sm:text-base text-gray-600">Loading activities...</p>
//             </div>
//           ) : recentActivity.length > 0 ? (
//             recentActivity.map((activity) => (
//               <div key={activity.id} className="px-3 sm:px-6 py-3 sm:py-4 hover:bg-gray-50 transition-colors">
//                 <div className="flex items-start">
//                   <div className="flex-shrink-0 mt-0.5">
//                     <div className="h-7 w-7 sm:h-9 sm:w-9 bg-gray-100 rounded-lg flex items-center justify-center">
//                       {getActivityIcon(activity.action)}
//                     </div>
//                   </div>
//                   <div className="ml-3 sm:ml-4 flex-1 min-w-0">
//                     <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
//                       <div className="flex-1 min-w-0">
//                         <p className="text-sm font-medium text-gray-900 line-clamp-1 sm:line-clamp-2">
//                           {activity.description}
//                         </p>
//                         <div className="mt-1.5 flex flex-wrap items-center text-xs sm:text-sm text-gray-600 gap-1 sm:gap-2">
//                           <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 capitalize">
//                             {activity.action_display}
//                           </span>
//                           <span className="hidden sm:inline">•</span>
//                           <span className="font-medium truncate">{activity.model_name}</span>
//                           {activity.user_name && (
//                             <>
//                               <span className="hidden sm:inline">•</span>
//                               <span className="truncate">By {activity.user_name}</span>
//                             </>
//                           )}
//                         </div>
//                       </div>
//                       <div className="flex items-center text-xs text-gray-500 mt-1 sm:mt-0 sm:ml-2">
//                         <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 flex-shrink-0" />
//                         <span className="whitespace-nowrap">{formatTimeAgo(activity.timestamp)}</span>
//                       </div>
//                     </div>
//                     {activity.ip_address && (
//                       <div className="mt-1.5 text-xs text-gray-500 truncate">
//                         IP: {activity.ip_address}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="px-4 sm:px-6 py-6 sm:py-8 text-center">
//               <BarChart3 className="h-8 w-8 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 text-gray-400" />
//               <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-1 sm:mb-2">No recent activity</h3>
//               <p className="text-sm sm:text-base text-gray-600">Activities will appear here as you use the admin panel</p>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Welcome Note */}
//       <div className="bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl p-4 sm:p-6">
//         <div className="flex flex-col sm:flex-row sm:items-start">
//           <div className="flex-shrink-0 mb-3 sm:mb-0 sm:mr-5">
//             <div className="h-10 w-10 sm:h-12 sm:w-12 bg-black rounded-xl flex items-center justify-center shadow-sm">
//               <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
//             </div>
//           </div>
//           <div className="flex-1">
//             <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-1.5 sm:mb-2">Getting Started</h4>
//             <p className="text-sm sm:text-base text-gray-700 mb-3 sm:mb-4">
//               Start by organizing your portfolio with categories, then add your projects with relevant technologies. 
//               Keep your blog updated and respond to messages promptly.
//             </p>
//             <div className="flex flex-wrap gap-2 sm:gap-3">
//               <Link 
//                 href="/admin/categories/new" 
//                 className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
//               >
//                 <Folder className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" />
//                 Add Category
//               </Link>
//               <Link 
//                 href="/admin/portfolio/new" 
//                 className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium bg-white text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
//               >
//                 <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" />
//                 Create Project
//               </Link>
//               <Link 
//                 href="/admin/contact" 
//                 className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium bg-white text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
//               >
//                 <MessageSquare className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" />
//                 Check Messages
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }




































// 'use client';

// import React, { useEffect, useState } from 'react';
// import { useAuth } from '@/contexts/AuthContext';
// import { portfolioApi, contactApi } from '@/lib/api';
// import { 
//   Folder, 
//   Briefcase, 
//   MessageSquare, 
//   FileText, 
//   Users, 
//   BarChart3,
//   Mail,
//   Award,
//   Calendar,
//   ArrowUp,
//   Plus,
//   TrendingUp
// } from 'lucide-react';
// import Link from 'next/link';

// export default function AdminDashboard() {
//   const { user } = useAuth();
//   const [stats, setStats] = useState({
//     categories: 0,
//     projects: 0,
//     messages: 0,
//     blogPosts: 0,
//     testimonials: 0,
//     hireRequests: 0,
//   });
//   const [loading, setLoading] = useState(true);
//   const [recentActivity, setRecentActivity] = useState<any[]>([]);

//   useEffect(() => {
//     fetchDashboardData();
//   }, []);

//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true);
      
//       // Fetch categories
//       const categoriesRes = await portfolioApi.getCategories();
//       const categories = Array.isArray(categoriesRes.data) ? categoriesRes.data : categoriesRes.data?.results || [];
      
//       // Fetch projects
//       const projectsRes = await portfolioApi.getProjects();
//       const projects = Array.isArray(projectsRes.data) ? projectsRes.data : projectsRes.data?.results || [];
      
//       // Fetch messages
//       const messagesRes = await contactApi.getContacts();
//       const messages = Array.isArray(messagesRes.data) ? messagesRes.data : messagesRes.data?.results || [];
      
//       // Fetch blog posts
//       const blogRes = await contactApi.getBlogPosts();
//       const blogPosts = Array.isArray(blogRes.data) ? blogRes.data : blogRes.data?.results || [];
      
//       // Fetch testimonials
//       const testimonialsRes = await contactApi.getTestimonials();
//       const testimonials = Array.isArray(testimonialsRes.data) ? testimonialsRes.data : testimonialsRes.data?.results || [];
      
//       // Fetch hire requests
//       const hireRequestsRes = await contactApi.getHireRequests();
//       const hireRequests = Array.isArray(hireRequestsRes.data) ? hireRequestsRes.data : hireRequestsRes.data?.results || [];
      
//       // Fetch activity logs
//       const activityRes = await portfolioApi.getActivityLogs({ limit: 5 });
//       const activity = Array.isArray(activityRes.data) ? activityRes.data : activityRes.data?.results || [];

//       setStats({
//         categories: categories.length,
//         projects: projects.length,
//         messages: messages.length,
//         blogPosts: blogPosts.length,
//         testimonials: testimonials.length,
//         hireRequests: hireRequests.length,
//       });

//       setRecentActivity(activity);
//     } catch (error) {
//       console.error('Error fetching dashboard data:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const statCards = [
//     {
//       title: 'Categories',
//       value: stats.categories,
//       icon: <Folder className="h-6 w-6" />,
//       color: 'bg-blue-50 text-blue-600',
//       href: '/admin/categories',
//       description: 'Portfolio categories',
//       trend: '+2 this week',
//     },
//     {
//       title: 'Projects',
//       value: stats.projects,
//       icon: <Briefcase className="h-6 w-6" />,
//       color: 'bg-green-50 text-green-600',
//       href: '/admin/portfolio',
//       description: 'Portfolio items',
//       trend: '+1 new',
//     },
//     {
//       title: 'Messages',
//       value: stats.messages,
//       icon: <MessageSquare className="h-6 w-6" />,
//       color: 'bg-yellow-50 text-yellow-600',
//       href: '/admin/messages',
//       description: 'Contact messages',
//       trend: `${stats.messages > 0 ? stats.messages + ' unread' : 'All read'}`,
//     },
//     {
//       title: 'Blog Posts',
//       value: stats.blogPosts,
//       icon: <FileText className="h-6 w-6" />,
//       color: 'bg-purple-50 text-purple-600',
//       href: '/admin/blog',
//       description: 'Published articles',
//       trend: '2 drafts',
//     },
//   ];

//   const secondaryCards = [
//     {
//       title: 'Testimonials',
//       value: stats.testimonials,
//       icon: <Award className="h-5 w-5" />,
//       color: 'bg-pink-50 text-pink-600',
//       href: '/admin/testimonials',
//     },
//     {
//       title: 'Hire Requests',
//       value: stats.hireRequests,
//       icon: <Mail className="h-5 w-5" />,
//       color: 'bg-indigo-50 text-indigo-600',
//       href: '/admin/hire-requests',
//     },
//     {
//       title: 'Activity Logs',
//       value: recentActivity.length,
//       icon: <BarChart3 className="h-5 w-5" />,
//       color: 'bg-orange-50 text-orange-600',
//       href: '/admin/activity-logs',
//     },
//     {
//       title: 'Users',
//       value: '1',
//       icon: <Users className="h-5 w-5" />,
//       color: 'bg-cyan-50 text-cyan-600',
//       href: '/admin/users',
//     },
//   ];

//   const quickActions = [
//     { label: 'Add Category', href: '/admin/categories/new', icon: <Folder className="h-4 w-4" /> },
//     { label: 'Create Project', href: '/admin/portfolio/new', icon: <Briefcase className="h-4 w-4" /> },
//     { label: 'Write Blog Post', href: '/admin/blog/new', icon: <FileText className="h-4 w-4" /> },
//     { label: 'Add Testimonial', href: '/admin/testimonials/new', icon: <Award className="h-4 w-4" /> },
//   ];

//   if (loading) {
//     return (
//       <div className="space-y-8">
//         <div className="animate-pulse">
//           <div className="h-8 w-64 bg-gray-200 rounded mb-6"></div>
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//             {[1, 2, 3, 4].map((i) => (
//               <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-8">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
//           <p className="text-gray-600 mt-2">
//             Welcome back, {user?.first_name}! Here's your overview.
//           </p>
//         </div>
//         <div className="mt-4 md:mt-0 flex items-center space-x-2 text-sm text-gray-600">
//           <Calendar className="h-4 w-4" />
//           <span>{new Date().toLocaleDateString()}</span>
//         </div>
//       </div>

//       {/* Main Stats */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         {statCards.map((stat) => (
//           <Link
//             key={stat.title}
//             href={stat.href}
//             className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
//           >
//             <div className="flex items-center justify-between mb-4">
//               <div className={`${stat.color} p-3 rounded-lg`}>
//                 {stat.icon}
//               </div>
//               <span className="text-xs font-medium text-gray-500">
//                 {stat.trend}
//               </span>
//             </div>
//             <h3 className="text-3xl font-bold mb-2">{stat.value}</h3>
//             <p className="font-medium text-gray-900 mb-1">{stat.title}</p>
//             <p className="text-sm text-gray-600">{stat.description}</p>
//           </Link>
//         ))}
//       </div>

//       {/* Quick Actions & Secondary Stats */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         {/* Quick Actions */}
//         <div className="lg:col-span-1">
//           <div className="bg-white border border-gray-200 rounded-xl p-6">
//             <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
//             <div className="space-y-3">
//               {quickActions.map((action) => (
//                 <Link
//                   key={action.label}
//                   href={action.href}
//                   className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-colors"
//                 >
//                   <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
//                     {action.icon}
//                   </div>
//                   <span className="font-medium">{action.label}</span>
//                 </Link>
//               ))}
//             </div>
            
//             {/* Add Button */}
//             <div className="mt-6">
//               <Link
//                 href="/admin/portfolio/new"
//                 className="flex items-center justify-center w-full px-4 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
//               >
//                 <Plus className="h-4 w-4 mr-2" />
//                 Add New Item
//               </Link>
//             </div>
//           </div>
//         </div>

//         {/* Secondary Stats */}
//         <div className="lg:col-span-2">
//           <div className="bg-white border border-gray-200 rounded-xl p-6">
//             <h3 className="text-lg font-semibold mb-6">Overview</h3>
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//               {secondaryCards.map((card) => (
//                 <Link
//                   key={card.title}
//                   href={card.href}
//                   className="text-center p-4 border border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-colors"
//                 >
//                   <div className={`${card.color} h-10 w-10 rounded-lg flex items-center justify-center mx-auto mb-3`}>
//                     {card.icon}
//                   </div>
//                   <div className="text-xl font-bold mb-1">{card.value}</div>
//                   <div className="text-sm text-gray-600">{card.title}</div>
//                 </Link>
//               ))}
//             </div>
            
//             {/* Performance Indicator */}
//             <div className="mt-8 pt-6 border-t border-gray-200">
//               <div className="flex items-center justify-between mb-4">
//                 <h4 className="font-medium">Site Performance</h4>
//                 <div className="flex items-center text-sm text-green-600">
//                   <ArrowUp className="h-4 w-4 mr-1" />
//                   <span>Good</span>
//                 </div>
//               </div>
//               <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
//                 <div className="h-full bg-green-500 w-3/4"></div>
//               </div>
//               <p className="text-sm text-gray-600 mt-2">All systems operational</p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Recent Activity */}
//       <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
//         <div className="px-6 py-4 border-b border-gray-200">
//           <div className="flex items-center justify-between">
//             <h3 className="text-lg font-semibold">Recent Activity</h3>
//             <Link 
//               href="/admin/activity-logs" 
//               className="text-sm text-gray-600 hover:text-black"
//             >
//               View all
//             </Link>
//           </div>
//         </div>
//         <div className="divide-y divide-gray-200">
//           {recentActivity.length > 0 ? (
//             recentActivity.map((activity) => (
//               <div key={activity.id} className="px-6 py-4 hover:bg-gray-50">
//                 <div className="flex items-start">
//                   <div className="flex-shrink-0 mt-1">
//                     <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
//                       <BarChart3 className="h-4 w-4 text-gray-600" />
//                     </div>
//                   </div>
//                   <div className="ml-4 flex-1">
//                     <p className="text-sm text-gray-900">
//                       {activity.description}
//                     </p>
//                     <div className="mt-1 flex items-center text-sm text-gray-500">
//                       <span className="capitalize">{activity.action_display}</span>
//                       <span className="mx-2">•</span>
//                       <span>{activity.model_name}</span>
//                       {activity.user_name && (
//                         <>
//                           <span className="mx-2">•</span>
//                           <span>By {activity.user_name}</span>
//                         </>
//                       )}
//                     </div>
//                   </div>
//                   <div className="text-sm text-gray-500">
//                     {new Date(activity.timestamp).toLocaleDateString()}
//                   </div>
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="px-6 py-8 text-center text-gray-500">
//               <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
//               <p>No recent activity</p>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Welcome Note */}
//       <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
//         <div className="flex items-start">
//           <div className="flex-shrink-0">
//             <div className="h-10 w-10 bg-black rounded-lg flex items-center justify-center">
//               <TrendingUp className="h-5 w-5 text-white" />
//             </div>
//           </div>
//           <div className="ml-4">
//             <h4 className="font-medium text-gray-900 mb-2">Getting Started</h4>
//             <p className="text-gray-600">
//               Start by adding categories to organize your portfolio projects. 
//               Then create projects and add them to relevant categories.
//             </p>
//             <div className="mt-3 flex space-x-4">
//               <Link 
//                 href="/admin/categories/new" 
//                 className="text-sm font-medium text-black hover:text-gray-700"
//               >
//                 Add Category →
//               </Link>
//               <Link 
//                 href="/admin/portfolio/new" 
//                 className="text-sm font-medium text-black hover:text-gray-700"
//               >
//                 Create Project →
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }