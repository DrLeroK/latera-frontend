// src/components/layout/Header.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Code,
  Menu,
  X,
  User,
  Home,
  Briefcase,
  FileText,
  Mail,
  Settings,
  LogOut,
  ChevronDown,
  Sparkles,
  Grid,
  BookOpen,
  Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { 
    name: 'Home', 
    href: '/', 
    icon: <Home className="h-4 w-4" /> 
  },
  { 
    name: 'Projects', 
    href: '/projects', 
    icon: <Briefcase className="h-4 w-4" /> 
  },
  { 
    name: 'About', 
    href: '/about', 
    icon: <User className="h-4 w-4" /> 
  },
  { 
    name: 'Services', 
    href: '/services', 
    icon: <Wrench className="h-4 w-4" /> 
  },
  { 
    name: 'Blog', 
    href: '/blog', 
    icon: <BookOpen className="h-4 w-4" /> 
  },
  { 
    name: 'Contact', 
    href: '/contact', 
    icon: <Mail className="h-4 w-4" /> 
  },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const userMenuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Close mobile menu when clicking outside (only on desktop if needed)
      if (
        mobileMenuOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node) &&
        mobileMenuButtonRef.current &&
        !mobileMenuButtonRef.current.contains(event.target as Node)
      ) {
        setMobileMenuOpen(false);
      }

      // Close user menu when clicking outside (desktop)
      if (
        userMenuOpen &&
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node) &&
        userMenuButtonRef.current &&
        !userMenuButtonRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen, userMenuOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    router.push('/');
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(path);
  };

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-white/95 backdrop-blur-lg border-b border-gray-200 shadow-lg' 
        : 'bg-white/90 backdrop-blur-sm border-b border-gray-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center space-x-10">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black rounded-xl blur-md opacity-30 group-hover:opacity-50 transition-opacity"></div>
                <div className="relative w-10 h-10 bg-gradient-to-br from-gray-900 to-black rounded-xl flex items-center justify-center shadow-lg">
                  {/* <Code className="h-5 w-5 text-white" /> */}
                  <span>L</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-gray-900 group-hover:text-gray-800 transition-colors">
                  Latera
                </span>
                <span className="text-xs text-gray-500 font-medium -mt-1">Full-Stack Developer</span>
              </div>
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => (
                <Link 
                  key={item.name}
                  href={item.href} 
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 relative group ${
                    isActive(item.href) 
                      ? 'text-gray-900 bg-gradient-to-r from-gray-50 to-gray-100' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {item.icon}
                  {item.name}
                  
                  {/* Active indicator */}
                  {isActive(item.href) && (
                    <motion.div 
                      layoutId="activeIndicator"
                      className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-gray-900 to-black rounded-full"
                      initial={false}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  
                  {/* Hover effect */}
                  {!isActive(item.href) && (
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-gray-900/5 to-gray-800/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  )}
                </Link>
              ))}
            </nav>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-3">
            {/* Desktop Auth/User Menu */}
            <div className="hidden lg:flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    ref={userMenuButtonRef}
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-all group"
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black rounded-full blur-sm opacity-30 group-hover:opacity-50 transition-opacity"></div>
                      <div className="relative w-9 h-9 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center text-white font-medium text-sm shadow-md">
                        {user?.first_name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-900">{user?.first_name}</p>
                      <div className="flex items-center gap-1">
                        <p className="text-xs text-gray-500">
                          {user?.email?.split('@')[0]}
                        </p>
                        {user?.is_superuser && (
                          <span className="px-1.5 py-0.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs rounded-full">
                            Admin
                          </span>
                        )}
                        {user?.is_owner && (
                          <span className="px-1.5 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs rounded-full">
                            Owner
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`} />
                  </button>
                  
                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 z-50 overflow-hidden"
                      >
                        <div className="py-2">
                          {/* User Info */}
                          <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
                            <p className="text-sm font-bold text-gray-900">
                              {user?.first_name} {user?.last_name}
                            </p>
                            <p className="text-xs text-gray-600 truncate mt-1">{user?.email}</p>
                          </div>
                          
                          {/* Profile Link */}
                          <Link
                            href="/profile"
                            className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors group/item"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <User className="h-4 w-4 text-gray-400 group-hover/item:text-gray-600" />
                            <span>Profile</span>
                          </Link>
                          
                          {/* Admin Dashboard */}
                          {(user?.is_superuser || user?.is_owner) && (
                            <Link
                              href="/admin"
                              className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors group/item"
                              onClick={() => setUserMenuOpen(false)}
                            >
                              <Settings className="h-4 w-4 text-gray-400 group-hover/item:text-gray-600" />
                              <span>Dashboard</span>
                            </Link>
                          )}
                          
                          {/* Divider */}
                          <div className="border-t border-gray-200 mt-2 pt-2">
                            <button
                              onClick={handleLogout}
                              className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 transition-colors group/item"
                            >
                              <LogOut className="h-4 w-4 group-hover/item:scale-110 transition-transform" />
                              <span>Logout</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                // Removed Sign In and Get Started buttons
                // User menu will only appear when logged in
                <div className="w-9 h-9 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center shadow-md">
                  <User className="h-5 w-5 text-white" />
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              ref={mobileMenuButtonRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors relative z-60"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-gray-800" />
              ) : (
                <Menu className="w-6 h-6 text-gray-800" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Overlay - positioned properly */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/30 z-40 lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
              
              {/* Menu Content - fixed positioning */}
              <motion.div
                ref={mobileMenuRef}
                initial={{ opacity: 0, x: '100%' }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: '100%' }}
                className="lg:hidden fixed right-0 top-0 h-screen w-80 max-w-full bg-white z-50 overflow-y-auto shadow-2xl"
                style={{ left: 'auto' }} // Ensure it only comes from the right
              >
                <div className="h-full overflow-y-auto">
                  {/* Mobile Menu Header - REMOVED duplicate X button */}
                  <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-900 to-black rounded-xl flex items-center justify-center shadow-md">
                        {/* <Code className="h-5 w-5 text-white" /> */}
                        <span>L</span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">Navigation Menu</p>
                        <p className="text-xs text-gray-500">Tap outside to close</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 mb-3">
                        Navigation
                      </p>
                      {navItems.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-colors ${
                            isActive(item.href)
                              ? 'bg-gradient-to-r from-gray-50 to-gray-100 text-gray-900'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {item.icon}
                          {item.name}
                        </Link>
                      ))}
                      
                      {/* Divider */}
                      <div className="pt-6 mt-6 border-t border-gray-200">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 mb-3">
                          Account
                        </p>
                        
                        {/* Admin Dashboard in Mobile Menu */}
                        {isAuthenticated && (user?.is_superuser || user?.is_owner) && (
                          <Link
                            href="/admin"
                            className="flex items-center gap-3 px-4 py-3.5 text-gray-700 hover:bg-gray-50 rounded-xl font-medium mb-2"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <Settings className="h-4 w-4 text-gray-400" />
                            <span>Dashboard</span>
                          </Link>
                        )}
                        
                        {isAuthenticated ? (
                          <>
                            <div className="px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl mb-4">
                              <p className="text-sm font-bold text-gray-900">
                                {user?.first_name} {user?.last_name}
                              </p>
                              <p className="text-xs text-gray-600 truncate mt-1">{user?.email}</p>
                              <div className="flex gap-2 mt-2">
                                {user?.is_superuser && (
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs rounded-full">
                                    Admin
                                  </span>
                                )}
                                {user?.is_owner && (
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs rounded-full">
                                    Owner
                                  </span>
                                )}
                              </div>
                            </div>
                            <Link
                              href="/profile"
                              className="flex items-center gap-3 px-4 py-3.5 text-gray-700 hover:bg-gray-50 rounded-xl font-medium"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              <User className="h-4 w-4 text-gray-400" />
                              <span>Profile</span>
                            </Link>
                            <button
                              onClick={handleLogout}
                              className="flex items-center gap-3 w-full text-left px-4 py-3.5 text-red-600 hover:bg-red-50 rounded-xl font-medium mt-2"
                            >
                              <LogOut className="h-4 w-4" />
                              <span>Logout</span>
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
                            <div className="w-10 h-10 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center">
                              <User className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">Welcome Visitor</p>
                              <p className="text-xs text-gray-600">Explore my portfolio</p>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Spacer to ensure content is scrollable */}
                      <div className="h-20"></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

































// // src/components/layout/Header.tsx
// 'use client';

// import React, { useState, useEffect, useRef } from 'react';
// import Link from 'next/link';
// import { usePathname, useRouter } from 'next/navigation';
// import { useAuth } from '@/contexts/AuthContext';
// import { 
//   Code,
//   Menu,
//   X,
//   User,
//   Home,
//   Briefcase,
//   FileText,
//   Mail,
//   Settings,
//   LogOut,
//   ChevronDown,
//   Sparkles,
//   Grid,
//   BookOpen,
//   Wrench
// } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';

// const navItems = [
//   { 
//     name: 'Home', 
//     href: '/', 
//     icon: <Home className="h-4 w-4" /> 
//   },
//   { 
//     name: 'Projects', 
//     href: '/projects', 
//     icon: <Briefcase className="h-4 w-4" /> 
//   },
//   { 
//     name: 'About', 
//     href: '/about', 
//     icon: <User className="h-4 w-4" /> 
//   },
//   { 
//     name: 'Services', 
//     href: '/services', 
//     icon: <Wrench className="h-4 w-4" /> 
//   },
//   { 
//     name: 'Blog', 
//     href: '/blog', 
//     icon: <BookOpen className="h-4 w-4" /> 
//   },
//   { 
//     name: 'Contact', 
//     href: '/contact', 
//     icon: <Mail className="h-4 w-4" /> 
//   },
// ];

// export default function Header() {
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [userMenuOpen, setUserMenuOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const pathname = usePathname();
//   const router = useRouter();
//   const { user, isAuthenticated, logout } = useAuth();
//   const mobileMenuRef = useRef<HTMLDivElement>(null);
//   const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
//   const userMenuRef = useRef<HTMLDivElement>(null);
//   const userMenuButtonRef = useRef<HTMLButtonElement>(null);

//   useEffect(() => {
//     const handleScroll = () => {
//       setIsScrolled(window.scrollY > 10);
//     };
//     window.addEventListener('scroll', handleScroll);
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, []);

//   // Close menus when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       // Close mobile menu when clicking outside (only on desktop if needed)
//       if (
//         mobileMenuOpen &&
//         mobileMenuRef.current &&
//         !mobileMenuRef.current.contains(event.target as Node) &&
//         mobileMenuButtonRef.current &&
//         !mobileMenuButtonRef.current.contains(event.target as Node)
//       ) {
//         setMobileMenuOpen(false);
//       }

//       // Close user menu when clicking outside (desktop)
//       if (
//         userMenuOpen &&
//         userMenuRef.current &&
//         !userMenuRef.current.contains(event.target as Node) &&
//         userMenuButtonRef.current &&
//         !userMenuButtonRef.current.contains(event.target as Node)
//       ) {
//         setUserMenuOpen(false);
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, [mobileMenuOpen, userMenuOpen]);

//   // Prevent body scroll when mobile menu is open
//   useEffect(() => {
//     if (mobileMenuOpen) {
//       document.body.style.overflow = 'hidden';
//     } else {
//       document.body.style.overflow = 'auto';
//     }
    
//     return () => {
//       document.body.style.overflow = 'auto';
//     };
//   }, [mobileMenuOpen]);

//   const handleLogout = async () => {
//     await logout();
//     router.push('/');
//     setUserMenuOpen(false);
//     setMobileMenuOpen(false);
//   };

//   const isActive = (path: string) => {
//     if (path === '/') return pathname === '/';
//     return pathname === path || pathname.startsWith(path);
//   };

//   return (
//     <header className={`sticky top-0 z-50 transition-all duration-300 ${
//       isScrolled 
//         ? 'bg-white/95 backdrop-blur-lg border-b border-gray-200 shadow-lg' 
//         : 'bg-white/90 backdrop-blur-sm border-b border-gray-100'
//     }`}>
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
//         <div className="flex justify-between items-center">
//           {/* Logo */}
//           <div className="flex items-center space-x-10">
//             <Link href="/" className="flex items-center space-x-3 group">
//               <div className="relative">
//                 <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black rounded-xl blur-md opacity-30 group-hover:opacity-50 transition-opacity"></div>
//                 <div className="relative w-10 h-10 bg-gradient-to-br from-gray-900 to-black rounded-xl flex items-center justify-center shadow-lg">
//                   {/* <Code className="h-5 w-5 text-white" /> */}
//                   <span>L</span>
//                 </div>
//               </div>
//               <div className="flex flex-col">
//                 <span className="text-xl font-bold text-gray-900 group-hover:text-gray-800 transition-colors">
//                   Latera
//                 </span>
//                 <span className="text-xs text-gray-500 font-medium -mt-1">Full-Stack Developer</span>
//               </div>
//             </Link>
            
//             {/* Desktop Navigation */}
//             <nav className="hidden lg:flex items-center space-x-1">
//               {navItems.map((item) => (
//                 <Link 
//                   key={item.name}
//                   href={item.href} 
//                   className={`px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 relative group ${
//                     isActive(item.href) 
//                       ? 'text-gray-900 bg-gradient-to-r from-gray-50 to-gray-100' 
//                       : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
//                   }`}
//                 >
//                   {item.icon}
//                   {item.name}
                  
//                   {/* Active indicator */}
//                   {isActive(item.href) && (
//                     <motion.div 
//                       layoutId="activeIndicator"
//                       className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-gray-900 to-black rounded-full"
//                       initial={false}
//                       transition={{ type: "spring", stiffness: 380, damping: 30 }}
//                     />
//                   )}
                  
//                   {/* Hover effect */}
//                   {!isActive(item.href) && (
//                     <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-gray-900/5 to-gray-800/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
//                   )}
//                 </Link>
//               ))}
//             </nav>
//           </div>

//           {/* User Actions */}
//           <div className="flex items-center space-x-3">
//             {/* Desktop Auth/User Menu */}
//             <div className="hidden lg:flex items-center space-x-4">
//               {isAuthenticated ? (
//                 <div className="relative" ref={userMenuRef}>
//                   <button
//                     ref={userMenuButtonRef}
//                     onClick={() => setUserMenuOpen(!userMenuOpen)}
//                     className="flex items-center space-x-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-all group"
//                   >
//                     <div className="relative">
//                       <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black rounded-full blur-sm opacity-30 group-hover:opacity-50 transition-opacity"></div>
//                       <div className="relative w-9 h-9 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center text-white font-medium text-sm shadow-md">
//                         {user?.first_name?.charAt(0).toUpperCase() || 'U'}
//                       </div>
//                     </div>
//                     <div className="text-left">
//                       <p className="text-sm font-medium text-gray-900">{user?.first_name}</p>
//                       <div className="flex items-center gap-1">
//                         <p className="text-xs text-gray-500">
//                           {user?.email?.split('@')[0]}
//                         </p>
//                         {user?.is_superuser && (
//                           <span className="px-1.5 py-0.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs rounded-full">
//                             Admin
//                           </span>
//                         )}
//                         {user?.is_owner && (
//                           <span className="px-1.5 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs rounded-full">
//                             Owner
//                           </span>
//                         )}
//                       </div>
//                     </div>
//                     <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${
//                       userMenuOpen ? 'rotate-180' : ''
//                     }`} />
//                   </button>
                  
//                   {/* Dropdown Menu */}
//                   <AnimatePresence>
//                     {userMenuOpen && (
//                       <motion.div
//                         initial={{ opacity: 0, y: -10, scale: 0.95 }}
//                         animate={{ opacity: 1, y: 0, scale: 1 }}
//                         exit={{ opacity: 0, y: -10, scale: 0.95 }}
//                         transition={{ duration: 0.2 }}
//                         className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 z-50 overflow-hidden"
//                       >
//                         <div className="py-2">
//                           {/* User Info */}
//                           <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
//                             <p className="text-sm font-bold text-gray-900">
//                               {user?.first_name} {user?.last_name}
//                             </p>
//                             <p className="text-xs text-gray-600 truncate mt-1">{user?.email}</p>
//                           </div>
                          
//                           {/* Profile Link */}
//                           <Link
//                             href="/profile"
//                             className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors group/item"
//                             onClick={() => setUserMenuOpen(false)}
//                           >
//                             <User className="h-4 w-4 text-gray-400 group-hover/item:text-gray-600" />
//                             <span>Profile</span>
//                           </Link>
                          
//                           {/* Admin Dashboard */}
//                           {(user?.is_superuser || user?.is_owner) && (
//                             <Link
//                               href="/admin"
//                               className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors group/item"
//                               onClick={() => setUserMenuOpen(false)}
//                             >
//                               <Settings className="h-4 w-4 text-gray-400 group-hover/item:text-gray-600" />
//                               <span>Dashboard</span>
//                             </Link>
//                           )}
                          
//                           {/* Divider */}
//                           <div className="border-t border-gray-200 mt-2 pt-2">
//                             <button
//                               onClick={handleLogout}
//                               className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 transition-colors group/item"
//                             >
//                               <LogOut className="h-4 w-4 group-hover/item:scale-110 transition-transform" />
//                               <span>Logout</span>
//                             </button>
//                           </div>
//                         </div>
//                       </motion.div>
//                     )}
//                   </AnimatePresence>
//                 </div>
//               ) : (
//                 // Removed Sign In and Get Started buttons
//                 // User menu will only appear when logged in
//                 <div className="w-9 h-9 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center shadow-md">
//                   <User className="h-5 w-5 text-white" />
//                 </div>
//               )}
//             </div>

//             {/* Mobile Menu Button */}
//             <button
//               ref={mobileMenuButtonRef}
//               onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
//               className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors relative z-60"
//               aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
//             >
//               {mobileMenuOpen ? (
//                 <X className="w-6 h-6" />
//               ) : (
//                 <Menu className="w-6 h-6" />
//               )}
//             </button>
//           </div>
//         </div>

//         {/* Mobile Menu */}
//         <AnimatePresence>
//           {mobileMenuOpen && (
//             <>
//               {/* Overlay - positioned properly */}
//               <motion.div
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//                 className="fixed inset-0 bg-black/30 z-40 lg:hidden"
//                 onClick={() => setMobileMenuOpen(false)}
//               />
              
//               {/* Menu Content - fixed positioning */}
//               <motion.div
//                 ref={mobileMenuRef}
//                 initial={{ opacity: 0, x: '100%' }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: '100%' }}
//                 className="lg:hidden fixed right-0 top-0 h-screen w-80 max-w-full bg-white z-50 overflow-y-auto shadow-2xl"
//                 style={{ left: 'auto' }} // Ensure it only comes from the right
//               >
//                 <div className="h-full overflow-y-auto">
//                   {/* Mobile Menu Header */}
//                   <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-10 h-10 bg-gradient-to-br from-gray-900 to-black rounded-xl flex items-center justify-center shadow-md">
//                         {/* <Code className="h-5 w-5 text-white" /> */}
//                         <span>L</span>
//                       </div>
//                       <div>
//                         <p className="font-bold text-gray-900">Menu</p>
//                         <p className="text-xs text-gray-500">Navigation</p>
//                       </div>
//                     </div>
//                     <button
//                       onClick={() => setMobileMenuOpen(false)}
//                       className="p-2 rounded-lg hover:bg-gray-100"
//                     >
//                       <X className="w-5 h-5" />
//                     </button>
//                   </div>
                  
//                   <div className="p-4">
//                     <div className="space-y-2">
//                       <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 mb-3">
//                         Navigation
//                       </p>
//                       {navItems.map((item) => (
//                         <Link
//                           key={item.name}
//                           href={item.href}
//                           className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-colors ${
//                             isActive(item.href)
//                               ? 'bg-gradient-to-r from-gray-50 to-gray-100 text-gray-900'
//                               : 'text-gray-700 hover:bg-gray-50'
//                           }`}
//                           onClick={() => setMobileMenuOpen(false)}
//                         >
//                           {item.icon}
//                           {item.name}
//                         </Link>
//                       ))}
                      
//                       {/* Divider */}
//                       <div className="pt-6 mt-6 border-t border-gray-200">
//                         <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 mb-3">
//                           Account
//                         </p>
                        
//                         {/* Admin Dashboard in Mobile Menu */}
//                         {isAuthenticated && (user?.is_superuser || user?.is_owner) && (
//                           <Link
//                             href="/admin"
//                             className="flex items-center gap-3 px-4 py-3.5 text-gray-700 hover:bg-gray-50 rounded-xl font-medium mb-2"
//                             onClick={() => setMobileMenuOpen(false)}
//                           >
//                             <Settings className="h-4 w-4 text-gray-400" />
//                             <span>Dashboard</span>
//                           </Link>
//                         )}
                        
//                         {isAuthenticated ? (
//                           <>
//                             <div className="px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl mb-4">
//                               <p className="text-sm font-bold text-gray-900">
//                                 {user?.first_name} {user?.last_name}
//                               </p>
//                               <p className="text-xs text-gray-600 truncate mt-1">{user?.email}</p>
//                               <div className="flex gap-2 mt-2">
//                                 {user?.is_superuser && (
//                                   <span className="px-2 py-0.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs rounded-full">
//                                     Admin
//                                   </span>
//                                 )}
//                                 {user?.is_owner && (
//                                   <span className="px-2 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs rounded-full">
//                                     Owner
//                                   </span>
//                                 )}
//                               </div>
//                             </div>
//                             <Link
//                               href="/profile"
//                               className="flex items-center gap-3 px-4 py-3.5 text-gray-700 hover:bg-gray-50 rounded-xl font-medium"
//                               onClick={() => setMobileMenuOpen(false)}
//                             >
//                               <User className="h-4 w-4 text-gray-400" />
//                               <span>Profile</span>
//                             </Link>
//                             <button
//                               onClick={handleLogout}
//                               className="flex items-center gap-3 w-full text-left px-4 py-3.5 text-red-600 hover:bg-red-50 rounded-xl font-medium mt-2"
//                             >
//                               <LogOut className="h-4 w-4" />
//                               <span>Logout</span>
//                             </button>
//                           </>
//                         ) : (
//                           <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
//                             <div className="w-10 h-10 bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center">
//                               <User className="h-5 w-5 text-white" />
//                             </div>
//                             <div>
//                               <p className="text-sm font-medium text-gray-900">Welcome Visitor</p>
//                               <p className="text-xs text-gray-600">Explore my portfolio</p>
//                             </div>
//                           </div>
//                         )}
//                       </div>
                      
//                       {/* Spacer to ensure content is scrollable */}
//                       <div className="h-20"></div>
//                     </div>
//                   </div>
//                 </div>
//               </motion.div>
//             </>
//           )}
//         </AnimatePresence>
//       </div>
//     </header>
//   );
// }
