import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Shield, Lock } from 'lucide-react';

interface AuthHeaderProps {
  title: string;
  subtitle: string;
  showBackButton?: boolean;
  isAdmin?: boolean;
}

export default function AuthHeader({ title, subtitle, showBackButton = false, isAdmin = false }: AuthHeaderProps) {
  return (
    <div className="text-center mb-10">
      {showBackButton && (
        <div className="flex justify-start mb-6">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">Back to home</span>
          </Link>
        </div>
      )}

      {isAdmin && (
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-gradient-to-br from-gray-900 to-black rounded-2xl shadow-xl">
            {title.includes('Login') ? (
              <Lock className="h-8 w-8 text-amber-400" />
            ) : (
              <Shield className="h-8 w-8 text-amber-400" />
            )}
          </div>
        </div>
      )}

      <h1 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-black to-gray-900">
          {title}
        </span>
      </h1>
      <p className="text-lg text-gray-600 max-w-md mx-auto leading-relaxed">
        {subtitle}
      </p>

      {/* Decorative line */}
      <div className="mt-8 flex justify-center">
        <div className="h-px w-24 bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
      </div>
    </div>
  );
}



























// import React from 'react';
// import Link from 'next/link';
// import { ArrowLeft } from 'lucide-react';

// interface AuthHeaderProps {
//   title: string;
//   subtitle: string;
//   showBackButton?: boolean;
// }

// export default function AuthHeader({ title, subtitle, showBackButton = false }: AuthHeaderProps) {
//   return (
//     <div className="text-center mb-8">
//       {showBackButton && (
//         <Link 
//           href="/" 
//           className="inline-flex items-center text-sm text-gray-600 hover:text-black mb-4"
//         >
//           <ArrowLeft className="mr-1 h-4 w-4" />
//           Back to home
//         </Link>
//       )}
//       <h1 className="text-3xl font-bold mb-2">{title}</h1>
//       <p className="text-gray-600">{subtitle}</p>
//     </div>
//   );
// }