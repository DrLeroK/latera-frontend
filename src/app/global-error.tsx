// src/app/global-error.tsx
'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Error Icon */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-48 h-48 bg-gradient-to-br from-red-500/10 to-rose-500/10 rounded-full blur-2xl"></div>
          </div>
          <div className="relative z-10 inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-xl border border-gray-200">
            <AlertTriangle className="w-12 h-12 text-red-500" />
          </div>
        </div>

        {/* Message */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">
            Something went wrong!
          </h1>
          <p className="text-gray-600">
            We apologize for the inconvenience. Please try refreshing the page.
          </p>
          {error.digest && (
            <p className="text-gray-400 text-sm">
              Error ID: {error.digest}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <button
            onClick={() => reset()}
            className="px-6 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-[1.02] flex items-center justify-center gap-2 group"
          >
            <RefreshCw className="h-5 w-5 group-hover:rotate-180 transition-transform duration-500" />
            Try Again
          </button>
          
          <Link
            href="/"
            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-[1.02] flex items-center justify-center gap-2 group"
          >
            <Home className="h-5 w-5 group-hover:scale-110 transition-transform" />
            Return Home
          </Link>
        </div>

        {/* Contact Info */}
        <div className="pt-8 border-t border-gray-200">
          <p className="text-gray-400 text-sm">
            If the problem persists, please{' '}
            <Link href="/contact" className="text-amber-500 hover:underline">
              contact support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}