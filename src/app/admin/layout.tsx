// src/app/admin/layout.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Sidebar from '@/components/admin/Sidebar';
import { Loader2 } from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, isAuthenticated, isLoading: authLoading, isAdmin } = useAuth();
  const router = useRouter();

  // Check if user is admin/owner and redirect if not
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/unauthorized');
    }
  }, [user, isAuthenticated, isAdmin, authLoading, router]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-gray-900" />
          <p className="mt-4 text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  // Don't render layout if not authenticated or not admin
  if (!isAuthenticated || !isAdmin) {
    return null; // Redirect will happen in useEffect
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Fixed on left for desktop */}
      <div className="hidden lg:block fixed left-0 top-0 h-screen z-30">
        <Sidebar 
          mobileOpen={false}
          onMobileClose={() => {}}
        />
      </div>

      {/* Mobile header and sidebar */}
      <div className="lg:hidden">
        <Sidebar 
          mobileOpen={mobileSidebarOpen}
          onMobileClose={() => setMobileSidebarOpen(false)}
        />
      </div>

      {/* Main content area */}
      <div className="flex-1 lg:ml-64">
        {/* Mobile header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileSidebarOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
            <div 
              onClick={() => router.push('/admin')}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
                <span className="text-white font-bold">A</span>
              </div>
              <span className="font-semibold">Admin</span>
            </div>
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium">
                {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
              </span>
            </div>
          </div>
        </div>

        {/* Main content */}
        <main className="pt-16 lg:pt-0 min-h-screen">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
          
          {/* Footer */}
          <footer className="border-t border-gray-200 bg-white py-4 px-6 mt-8">
            <div className="text-center text-sm text-gray-600">
              © {new Date().getFullYear()} Portfolio Admin
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}






















// 'use client';

// import React, { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { useAuth } from '@/contexts/AuthContext';
// import Sidebar from '@/components/admin/Sidebar';

// interface AdminLayoutProps {
//   children: React.ReactNode;
// }

// export default function AdminLayout({ children }: AdminLayoutProps) {
//   const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
//   const { user } = useAuth();
//   const router = useRouter();

//   // Check if user is admin/owner
//   React.useEffect(() => {
//     if (!user || (!user.is_superuser && !user.is_owner)) {
//       router.push('/unauthorized');
//     }
//   }, [user, router]);

//   if (!user || (!user.is_superuser && !user.is_owner)) {
//     return null; // Will redirect in useEffect
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 flex">
//       {/* Sidebar - Fixed on left for desktop */}
//       <div className="hidden lg:block fixed left-0 top-0 h-screen z-30">
//         <Sidebar 
//           mobileOpen={false}
//           onMobileClose={() => {}}
//         />
//       </div>

//       {/* Mobile header and sidebar */}
//       <div className="lg:hidden">
//         <Sidebar 
//           mobileOpen={mobileSidebarOpen}
//           onMobileClose={() => setMobileSidebarOpen(false)}
//         />
//       </div>

//       {/* Main content area */}
//       <div className="flex-1 lg:ml-64">
//         {/* Mobile header */}
//         <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 px-4 py-3">
//           <div className="flex items-center justify-between">
//             <button
//               onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
//               className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
//             >
//               <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 {mobileSidebarOpen ? (
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                 ) : (
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
//                 )}
//               </svg>
//             </button>
//             <div 
//               onClick={() => router.push('/admin')}
//               className="flex items-center space-x-2 cursor-pointer"
//             >
//               <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
//                 <span className="text-white font-bold">A</span>
//               </div>
//               <span className="font-semibold">Admin</span>
//             </div>
//             <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
//               <span className="text-sm font-medium">
//                 {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
//               </span>
//             </div>
//           </div>
//         </div>

//         {/* Main content */}
//         <main className="pt-16 lg:pt-0 min-h-screen">
//           <div className="p-4 sm:p-6 lg:p-8">
//             {children}
//           </div>
          
//           {/* Footer */}
//           <footer className="border-t border-gray-200 bg-white py-4 px-6 mt-8">
//             <div className="text-center text-sm text-gray-600">
//               © {new Date().getFullYear()} Portfolio Admin
//             </div>
//           </footer>
//         </main>
//       </div>
//     </div>
//   );
// }