'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  LayoutDashboard, 
  Folder, 
  Briefcase, 
  MessageSquare, 
  FileText, 
  Users, 
  BarChart3,
  LogOut,
  Home,
  Shield,
  Globe,
  Mail,
  Award,
  X,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const mainMenuItems = [
    { 
      name: 'Dashboard', 
      icon: <LayoutDashboard className="h-5 w-5" />, 
      href: '/admin',
      badge: null
    },
    { 
      name: 'Categories', 
      icon: <Folder className="h-5 w-5" />, 
      href: '/admin/categories',
      badge: null
    },
    { 
      name: 'Portfolio', 
      icon: <Briefcase className="h-5 w-5" />, 
      href: '/admin/portfolio',
      badge: null
    },
    { 
      name: 'Blog Posts', 
      icon: <FileText className="h-5 w-5" />, 
      href: '/admin/blog',
      badge: null
    },
    { 
      name: 'Messages', 
      icon: <MessageSquare className="h-5 w-5" />, 
      href: '/admin/contact',
      badge: null
    },
    { 
      name: 'Testimonials', 
      icon: <Award className="h-5 w-5" />, 
      href: '/admin/testimony',
      badge: null
    },
    { 
      name: 'Hire Requests', 
      icon: <Mail className="h-5 w-5" />, 
      href: '/admin/hire',
      badge: null
    },
    { 
      name: 'Activity Logs', 
      icon: <BarChart3 className="h-5 w-5" />, 
      href: '/admin/activity-logs',
      badge: null
    },
    { 
      name: 'Users', 
      icon: <Users className="h-5 w-5" />, 
      href: '/admin/users',
      badge: null
    },
  ];

  const bottomMenuItems = [
    {
      name: 'View Site',
      icon: <Globe className="h-5 w-5" />,
      href: '/',
      badge: null,
      onClick: () => router.push('/'),
      isExternal: true
    },
    {
      name: 'Logout',
      icon: <LogOut className="h-5 w-5" />,
      href: '#',
      badge: null,
      onClick: () => {
        logout();
        router.push('/login');
      },
      isDanger: true
    }
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const isActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    if (href === '/') {
      return false; // View Site is never active in admin
    }
    return pathname.startsWith(href);
  };

  // User role
  const userRole = user?.is_superuser ? 'Super Admin' : user?.is_owner ? 'Owner' : 'Admin';

  const MenuItem = ({ item, isBottom = false }: { item: any, isBottom?: boolean }) => {
    if (item.onClick) {
      return (
        <button
          onClick={item.onClick}
          className={`flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
            isActive(item.href)
              ? 'bg-black text-white shadow-md'
              : item.isDanger
              ? 'text-gray-700 hover:text-red-600 hover:bg-red-50 hover:shadow-sm'
              : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50 hover:shadow-sm'
          }`}
        >
          <div className="flex items-center">
            <div className={`p-2 rounded-lg ${
              isActive(item.href)
                ? 'bg-white/10'
                : item.isDanger
                ? 'bg-red-100'
                : 'bg-gray-100'
            }`}>
              {item.icon}
            </div>
            <span className={`ml-3 font-medium ${
              item.isDanger ? 'text-red-600' : ''
            }`}>{item.name}</span>
          </div>
          {isActive(item.href) && <ChevronRight className="h-4 w-4" />}
        </button>
      );
    }

    return (
      <Link
        href={item.href}
        onClick={isBottom ? onMobileClose : undefined}
        target={item.isExternal ? '_blank' : undefined}
        rel={item.isExternal ? 'noopener noreferrer' : undefined}
        className={`flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
          isActive(item.href)
            ? 'bg-black text-white shadow-md'
            : item.isDanger
            ? 'text-gray-700 hover:text-red-600 hover:bg-red-50 hover:shadow-sm'
            : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50 hover:shadow-sm'
        }`}
      >
        <div className="flex items-center">
          <div className={`p-2 rounded-lg ${
            isActive(item.href)
              ? 'bg-white/10'
              : item.isDanger
              ? 'bg-red-100'
              : 'bg-gray-100'
          }`}>
            {item.icon}
          </div>
          <span className={`ml-3 font-medium ${
            item.isDanger ? 'text-red-600' : ''
          }`}>{item.name}</span>
        </div>
        {isActive(item.href) && <ChevronRight className="h-4 w-4" />}
      </Link>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-col h-screen bg-white border-r border-gray-100 w-64 fixed left-0 top-0 z-40 shadow-sm">
        {/* Logo */}
        <div className="p-6 border-b border-gray-100">
          <Link href="/admin" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center transition-transform group-hover:scale-105">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="font-bold text-xl text-gray-900">Admin</span>
              <p className="text-xs text-gray-500 mt-1">Portfolio Management</p>
            </div>
          </Link>
        </div>
        
        {/* Main Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {mainMenuItems.map((item) => (
            <MenuItem key={item.name} item={item} />
          ))}
          
          {/* Bottom Navigation - View Site & Logout */}
          <div className="mt-6 pt-4 border-t border-gray-100 space-y-1">
            {bottomMenuItems.map((item) => (
              <MenuItem key={item.name} item={item} isBottom />
            ))}
          </div>
        </nav>

        {/* User Profile Footer */}
        <div className="border-t border-gray-100 p-5 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="h-11 w-11 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center shadow-sm">
              <span className="font-medium text-white text-sm">
                {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-xs text-gray-600 truncate">{user?.email}</p>
              <span className="inline-block mt-1 px-2.5 py-1 text-xs font-medium bg-white text-gray-800 rounded-full border border-gray-200">
                {userRole}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onMobileClose}></div>
          <div className="relative flex flex-col w-full max-w-xs h-full bg-white shadow-xl">
            {/* Mobile Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <span className="font-bold text-xl text-gray-900">Admin</span>
                  <p className="text-xs text-gray-500">Portfolio</p>
                </div>
              </div>
              <button
                onClick={onMobileClose}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="h-6 w-6 text-gray-600" />
              </button>
            </div>
            
            {/* Mobile Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {mainMenuItems.map((item) => (
                <MenuItem key={item.name} item={item} isBottom />
              ))}
              
              {/* Bottom Navigation - View Site & Logout */}
              <div className="mt-6 pt-4 border-t border-gray-100 space-y-1">
                {bottomMenuItems.map((item) => (
                  <MenuItem key={item.name} item={item} isBottom />
                ))}
              </div>
            </nav>

            {/* Mobile User Profile Footer */}
            <div className="border-t border-gray-100 p-5 bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="h-11 w-11 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center shadow-sm">
                  <span className="font-medium text-white text-sm">
                    {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {user?.first_name} {user?.last_name}
                  </p>
                  <span className="inline-block mt-1 px-2.5 py-1 text-xs font-medium bg-white text-gray-800 rounded-full border border-gray-200">
                    {userRole}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
