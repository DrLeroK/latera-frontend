import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface AuthFooterProps {
  type: 'login' | 'register' | 'verify';
  isAdmin?: boolean;
}

export default function AuthFooter({ type, isAdmin = false }: AuthFooterProps) {
  const links = {
    login: {
      text: "Don't have an account?",
      linkText: "Sign up",
      href: "/register"
    },
    register: {
      text: "Already have an account?",
      linkText: "Sign in",
      href: "/login"
    },
    verify: {
      text: "Remember your password?",
      linkText: "Sign in",
      href: "/login"
    }
  };

  const currentLinks = links[type];

  return (
    <div className="mt-8 pt-8 border-t border-gray-200">
      <div className="text-center">
        <p className="text-sm text-gray-600 mb-4">
          {currentLinks.text}
        </p>
        <Link 
          href={currentLinks.href} 
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl font-medium hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group"
        >
          {currentLinks.linkText}
          <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {isAdmin && type === 'login' && (
        <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
          <p className="text-sm text-blue-800 text-center">
            <span className="font-medium">Admin Access:</span> Contact system administrator for credentials
          </p>
        </div>
      )}

      {!isAdmin && type === 'login' && (
        <div className="mt-6 text-center">
          <Link 
            href="/forgot-password" 
            className="text-sm text-gray-500 hover:text-gray-700 hover:underline transition-colors"
          >
            Forgot your password?
          </Link>
        </div>
      )}
    </div>
  );
}





















// import React from 'react';
// import Link from 'next/link';

// interface AuthFooterProps {
//   type: 'login' | 'register' | 'verify';
// }

// export default function AuthFooter({ type }: AuthFooterProps) {
//   const links = {
//     login: {
//       text: "Don't have an account?",
//       linkText: "Sign up",
//       href: "/register"
//     },
//     register: {
//       text: "Already have an account?",
//       linkText: "Sign in",
//       href: "/login"
//     },
//     verify: {
//       text: "Remember your password?",
//       linkText: "Sign in",
//       href: "/login"
//     }
//   };

//   const currentLinks = links[type];

//   return (
//     <div className="mt-6 text-center">
//       <p className="text-sm text-gray-600">
//         {currentLinks.text}{' '}
//         <Link 
//           href={currentLinks.href} 
//           className="font-medium text-black hover:text-gray-800"
//         >
//           {currentLinks.linkText}
//         </Link>
//       </p>
//       {type === 'login' && (
//         <div className="mt-4">
//           <Link 
//             href="/forgot-password" 
//             className="text-sm text-gray-600 hover:text-black"
//           >
//             Forgot your password?
//           </Link>
//         </div>
//       )}
//     </div>
//   );
// }