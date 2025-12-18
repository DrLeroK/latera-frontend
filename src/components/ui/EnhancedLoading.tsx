// components/ui/EnhancedLoading.tsx
import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

interface EnhancedLoadingProps {
  type?: 'spinner' | 'skeleton' | 'dots' | 'pulse';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  text?: string;
  fullScreen?: boolean;
}

export default function EnhancedLoading({
  type = 'spinner',
  size = 'md',
  text,
  fullScreen = false,
}: EnhancedLoadingProps) {
  const sizeClasses = {
    sm: { container: 'h-8 w-8', text: 'text-sm' },
    md: { container: 'h-12 w-12', text: 'text-base' },
    lg: { container: 'h-16 w-16', text: 'text-lg' },
    xl: { container: 'h-24 w-24', text: 'text-xl' },
  };

  const renderLoader = () => {
    switch (type) {
      case 'dots':
        return (
          <div className="flex space-x-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-3 h-3 bg-current rounded-full animate-bounce`}
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        );

      case 'pulse':
        return (
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-md animate-pulse"></div>
            <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 rounded-full p-4">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </div>
        );

      case 'skeleton':
        return (
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
          </div>
        );

      default: // spinner
        return (
          <div className="relative">
            <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
            <div className={`${sizeClasses[size].container} border-4 border-t-black border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin`}></div>
          </div>
        );
    }
  };

  const content = (
    <div className="flex flex-col items-center justify-center space-y-4">
      {renderLoader()}
      {text && (
        <p className={`text-gray-600 ${sizeClasses[size].text} font-medium animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
        {content}
      </div>
    );
  }

  return <div className="py-8">{content}</div>;
}

// Skeleton Loader Component
export function SkeletonCard({ type = 'project' }: { type?: 'project' | 'text' | 'image' }) {
  if (type === 'project') {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden animate-pulse">
        <div className="h-64 bg-gray-200"></div>
        <div className="p-6 space-y-4">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          <div className="flex space-x-2">
            <div className="h-6 bg-gray-200 rounded w-16"></div>
            <div className="h-6 bg-gray-200 rounded w-20"></div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'image') {
    return (
      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse rounded-2xl"></div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      <div className="h-4 bg-gray-200 rounded w-4/6"></div>
    </div>
  );
}
