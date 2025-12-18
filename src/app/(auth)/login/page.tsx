'use client';

import React, { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import AuthForm from '@/components/auth/AuthForm';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthFooter from '@/components/auth/AuthFooter';
import toast from 'react-hot-toast';
import { CheckCircle } from 'lucide-react';

export default function LoginPage() {
  const searchParams = useSearchParams();
  const { login, isLoading } = useAuth();
  
  const redirect = searchParams.get('redirect');
  const email = searchParams.get('email');
  const verified = searchParams.get('verified');

  useEffect(() => {
    if (verified === 'true') {
      toast.success('Email verified successfully! You can now login.');
    }
  }, [verified]);

  const handleLogin = async (data: any) => {
    try {
      await login(data, redirect || undefined);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="animate-fade-in">
      <AuthHeader
        title="Welcome Back"
        subtitle="Sign in to access your account and manage your portfolio"
        showBackButton={true}
        isAdmin={redirect?.includes('/admin')}
      />
      
      <AuthForm
        type="login"
        onSubmit={handleLogin}
        loading={isLoading}
        isAdmin={redirect?.includes('/admin')}
      />
      
      {/* Features Section */}
      <div className="mt-10">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 text-center">Why Sign In?</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-100">
            <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900">Manage Portfolio</p>
              <p className="text-xs text-gray-600">Add and update your projects</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 bg-gradient-to-br from-green-50 to-white rounded-xl border border-green-100">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900">Track Messages</p>
              <p className="text-xs text-gray-600">View and respond to inquiries</p>
            </div>
          </div>
        </div>
      </div>
      
      <AuthFooter 
        type="login" 
        isAdmin={redirect?.includes('/admin')}
      />
    </div>
  );
}






















// // src/app/(auth)/login/page.tsx
// 'use client';

// import React, { useEffect } from 'react';
// import { useSearchParams } from 'next/navigation';
// import { useAuth } from '@/contexts/AuthContext';
// import AuthForm from '@/components/auth/AuthForm';
// import AuthHeader from '@/components/auth/AuthHeader';
// import AuthFooter from '@/components/auth/AuthFooter';
// import toast from 'react-hot-toast';

// export default function LoginPage() {
//   const searchParams = useSearchParams();
//   const { login, isLoading } = useAuth();
  
//   const redirect = searchParams.get('redirect');
//   const email = searchParams.get('email');
//   const verified = searchParams.get('verified');

//   useEffect(() => {
//     if (verified === 'true') {
//       toast.success('Email verified successfully! You can now login.');
//     }
//   }, [verified]);

//   const handleLogin = async (data: any) => {
//     try {
//       await login(data, redirect || undefined);
//     } catch (error) {
//       console.error('Login error:', error);
//     }
//   };

//   return (
//     <div className="animate-fade-in">
//       <AuthHeader
//         title="Welcome Back"
//         subtitle="Sign in to your account to continue"
//         showBackButton={true}
//       />
      
//       <AuthForm
//         type="login"
//         onSubmit={handleLogin}
//         loading={isLoading}
//       />
      
//       <div className="mt-8">
//         <div className="relative">
//           <div className="absolute inset-0 flex items-center">
//             <div className="w-full border-t border-gray-300"></div>
//           </div>
//           <div className="relative flex justify-center text-sm">
//             <span className="px-2 bg-white text-gray-500">
//               Or continue with
//             </span>
//           </div>
//         </div>
        
//         <div className="mt-6 grid grid-cols-2 gap-3">
//           <button
//             type="button"
//             className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-colors"
//             disabled={isLoading}
//           >
//             Google
//           </button>
//           <button
//             type="button"
//             className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-colors"
//             disabled={isLoading}
//           >
//             GitHub
//           </button>
//         </div>
//       </div>
      
//       <AuthFooter type="login" />
//     </div>
//   );
// }