'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AuthForm from '@/components/auth/AuthForm';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthFooter from '@/components/auth/AuthFooter';
import { Shield, CheckCircle } from 'lucide-react';

export default function RegisterPage() {
  const { register, isLoading } = useAuth();

  const handleRegister = async (data: any) => {
    try {
      await register(data);
    } catch (error) {
      console.error('Registration error:', error);
    }
  };

  return (
    <div className="animate-fade-in">
      <AuthHeader
        title="Create Account"
        subtitle="Join our platform to showcase your work and connect with clients"
        showBackButton={true}
      />
      
      <AuthForm
        type="register"
        onSubmit={handleRegister}
        loading={isLoading}
      />
      
      {/* Benefits Section */}
      <div className="mt-10">
        <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-5 w-5 text-gray-700" />
            <h3 className="text-sm font-semibold text-gray-900">Account Benefits</h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600">Full portfolio management capabilities</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600">Direct communication with potential clients</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600">Analytics and performance tracking</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600">Priority support and updates</p>
            </div>
          </div>
        </div>
      </div>
      
      <AuthFooter type="register" />
    </div>
  );
}






























// // app/src/app/(auth)/register/page.tsx
// 'use client';

// import React from 'react';
// import { useAuth } from '@/contexts/AuthContext';
// import AuthForm from '@/components/auth/AuthForm';
// import AuthHeader from '@/components/auth/AuthHeader';
// import AuthFooter from '@/components/auth/AuthFooter';

// export default function RegisterPage() {
//   const { register, isLoading } = useAuth();

//   const handleRegister = async (data: any) => {
//     try {
//       await register(data);
//     } catch (error) {
//       console.error('Registration error:', error);
//     }
//   };

//   return (
//     <div className="animate-fade-in">
//       <AuthHeader
//         title="Create Account"
//         subtitle="Join our community of developers"
//         showBackButton={true}
//       />
      
//       <AuthForm
//         type="register"
//         onSubmit={handleRegister}
//         loading={isLoading}
//       />
      
//       <div className="mt-8">
//         <div className="relative">
//           <div className="absolute inset-0 flex items-center">
//             <div className="w-full border-t border-gray-300"></div>
//           </div>
//           <div className="relative flex justify-center text-sm">
//             <span className="px-2 bg-white text-gray-500">
//               Or sign up with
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
      
//       <div className="mt-8 p-4 bg-gray-50 rounded-lg">
//         <h4 className="font-medium text-sm mb-2">Why create an account?</h4>
//         <ul className="text-sm text-gray-600 space-y-1">
//           <li>• Save and manage your portfolio projects</li>
//           <li>• Receive project inquiries and messages</li>
//           <li>• Access exclusive features and tools</li>
//           <li>• Join our developer community</li>
//         </ul>
//       </div>
      
//       <AuthFooter type="register" />
//     </div>
//   );
// }