// src/components/ClientLayoutWrapper.tsx
'use client';

import { useEffect } from 'react';
import { syncAuthToCookies } from '@/lib/auth';

export default function ClientLayoutWrapper({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  useEffect(() => {
    // Sync tokens on every page load
    syncAuthToCookies();
    
    // Optional: Listen for storage changes (if user logs in from another tab)
    const handleStorageChange = () => {
      syncAuthToCookies();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return <>{children}</>;
}