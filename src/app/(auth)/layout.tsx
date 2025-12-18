// src/app/(auth)/layut.tsx

import React from 'react';
import Link from 'next/link';
import { Code2, Shield } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Background pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-gradient-to-br from-gray-100 to-transparent rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-gradient-to-tl from-gray-100 to-transparent rounded-full blur-3xl opacity-30"></div>
      </div>

      <div className="relative container mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-900 to-black rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                {/* <Code2 className="h-5 w-5 text-white" /> */}
                <span>L</span>
              </div>
              <div className="text-left">
                <span className="text-xl font-black tracking-tight group-hover:text-gray-600 transition-colors">
                  Portfolio
                </span>
                <p className="text-xs text-gray-500">Professional Platform</p>
              </div>
            </Link>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                <Shield className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Secure Login</span>
              </div>
              <Link 
                href="/" 
                className="text-sm text-gray-600 hover:text-gray-900 hover:underline transition-colors font-medium"
              >
                ← Return Home
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-lg mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-white p-8 border-b border-gray-200">
              {children}
            </div>
            
            {/* Footer note */}
            <div className="bg-gray-50 p-6 border-t border-gray-200">
              <div className="text-center">
                <p className="text-xs text-gray-500">
                  © {new Date().getFullYear()} Portfolio Platform. All rights reserved.
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Secure authentication system
                </p>
              </div>
            </div>
          </div>

          {/* Additional links */}
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-6 text-sm text-gray-500">
              <a href="/privacy" className="hover:text-gray-700 hover:underline transition-colors">
                Privacy Policy
              </a>
              <div className="h-4 w-px bg-gray-300"></div>
              <a href="/terms" className="hover:text-gray-700 hover:underline transition-colors">
                Terms of Service
              </a>
              <div className="h-4 w-px bg-gray-300"></div>
              <a href="/contact" className="hover:text-gray-700 hover:underline transition-colors">
                Contact Support
              </a>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}



















// import React from 'react';
// import Link from 'next/link';
// import { Code2 } from 'lucide-react';

// export default function AuthLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
//       <div className="container mx-auto px-4 py-8">
//         {/* Header */}
//         <header className="mb-8">
//           <div className="flex items-center justify-between">
//             <Link href="/" className="flex items-center gap-2 group">
//               <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
//                 <Code2 className="h-5 w-5 text-white" />
//               </div>
//               <span className="text-xl font-bold group-hover:text-gray-600 transition-colors">
//                 Portfolio
//               </span>
//             </Link>
//             <Link 
//               href="/" 
//               className="text-sm text-gray-600 hover:text-black transition-colors"
//             >
//               ← Back to home
//             </Link>
//           </div>
//         </header>

//         {/* Main Content */}
//         <main className="max-w-md mx-auto">
//           {children}
//         </main>

//         {/* Footer */}
//         <footer className="mt-12 text-center">
//           <p className="text-sm text-gray-500">
//             © {new Date().getFullYear()} Portfolio. All rights reserved.
//           </p>
//         </footer>
//       </div>
//     </div>
//   );
// }