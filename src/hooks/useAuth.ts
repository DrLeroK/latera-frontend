// hooks/useAuth.ts
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import toast from 'react-hot-toast';
import { 
  storeAuthData, 
  clearAuthData, 
  getUserData, 
  isAuthenticated,
  canAccessAdmin,
  isEmailVerified,
  getAuthStatus,
  updateUserData,
  getAccessToken,
  getRefreshToken,
} from '@/lib/auth';
import { userApi } from '@/lib/api';
import { 
  User, 
  LoginData, 
  RegisterData, 
  VerifyEmailData, 
  ApiResponse,
  AuthResponse 
} from '@/lib/types';

interface UseAuthReturn {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  isEmailVerified: boolean;
  isInitializing: boolean;
  
  // Actions
  login: (data: LoginData, redirectTo?: string) => Promise<ApiResponse<AuthResponse>>;
  register: (data: RegisterData) => Promise<ApiResponse>;
  verifyEmail: (data: VerifyEmailData) => Promise<ApiResponse>;
  resendOTP: (email: string) => Promise<ApiResponse>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<ApiResponse<User>>;
  refreshUser: () => Promise<void>;
  refreshTokens: () => Promise<boolean>;
  
  // Utilities
  checkAuth: () => void;
  requireAuth: (redirectTo?: string) => boolean;
  requireAdmin: (redirectTo?: string) => boolean;
  requireOwner: (redirectTo?: string) => boolean;
  requireVerified: (redirectTo?: string) => boolean;
  hasPermission: (permission: string) => boolean;
  
  // Token management
  getTokens: () => { accessToken: string | null; refreshToken: string | null };
  clearTokens: () => void;
}

export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const pathname = usePathname();
  
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = () => {
      const authStatus = getAuthStatus();
      setUser(authStatus.user);
      setIsInitializing(false);
      
      // If on protected route and not authenticated, redirect
      const isProtectedRoute = ![
        '/',
        '/login',
        '/register',
        '/verify-email',
        '/forgot-password',
        '/reset-password',
        '/portfolio',
        '/projects',
        '/blog',
        '/contact',
      ].some(route => pathname === route || pathname.startsWith(`${route}/`));
      
      if (isProtectedRoute && !authStatus.isAuthenticated) {
        router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      }
      
      // If on admin route and not admin, redirect
      // const isAdminRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/admin');
      const isAdminRoute = pathname.startsWith('/admin');
      if (isAdminRoute && !authStatus.isAdmin) {
        router.push('/unauthorized');
      }
    };

    initializeAuth();
  }, [pathname, router]);

  const checkAuth = useCallback(() => {
    const authStatus = getAuthStatus();
    setUser(authStatus.user);
  }, []);

  const login = async (
    data: LoginData, 
    redirectTo?: string
  ): Promise<ApiResponse<AuthResponse>> => {
    setIsLoading(true);
    
    try {
      const response = await userApi.login(data);
      
      if (response.data) {
        storeAuthData(response.data);
        setUser(response.data.user);
        toast.success('Login successful!');
        
        // Redirect after successful login
        setTimeout(() => {
          const targetPath = redirectTo || (
            // canAccessAdmin() ? '/dashboard' : '/profile'
            canAccessAdmin() ? '/' : '/'
          );
          router.push(targetPath);
        }, 1000);
      } else if (response.error) {
        toast.error(response.error);
      } else if (response.errors) {
        // Handle validation errors
        Object.entries(response.errors).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach(msg => toast.error(`${field}: ${msg}`));
          }
        });
      }
      
      return response;
    } catch (error) {
      console.error('Login error:', error);
      toast.error('An error occurred during login');
      return {
        error: 'An error occurred during login',
        status: 500,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData): Promise<ApiResponse> => {
    setIsLoading(true);
    
    try {
      const response = await userApi.register(data);
      
      if (response.status === 201) {
        toast.success('Registration successful! Please check your email for verification OTP.');
        router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
      } else if (response.errors) {
        // Handle validation errors
        Object.entries(response.errors).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach(msg => toast.error(`${field}: ${msg}`));
          }
        });
      } else if (response.error) {
        toast.error(response.error);
      }
      
      return response;
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('An error occurred during registration');
      return {
        error: 'An error occurred during registration',
        status: 500,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyEmail = async (data: VerifyEmailData): Promise<ApiResponse> => {
    setIsLoading(true);
    
    try {
      const response = await userApi.verifyEmail(data);
      
      if (response.status === 200) {
        toast.success('Email verified successfully! You can now login.');
        
        // Update local user data if logged in
        const currentUser = getUserData();
        if (currentUser) {
          const updatedUser = { ...currentUser, is_email_verified: true };
          updateUserData(updatedUser);
          setUser(updatedUser);
        }
        
        router.push(`/login?email=${encodeURIComponent(data.email)}`);
      } else if (response.error) {
        toast.error(response.error);
      }
      
      return response;
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('An error occurred during verification');
      return {
        error: 'An error occurred during verification',
        status: 500,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const resendOTP = async (email: string): Promise<ApiResponse> => {
    setIsLoading(true);
    
    try {
      const response = await userApi.resendOTP({ email });
      
      if (response.status === 200) {
        toast.success('OTP sent successfully! Please check your email.');
      } else if (response.error) {
        toast.error(response.error);
      }
      
      return response;
    } catch (error) {
      console.error('Resend OTP error:', error);
      toast.error('An error occurred while sending OTP');
      return {
        error: 'An error occurred while sending OTP',
        status: 500,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    
    try {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        await userApi.logout({ refresh: refreshToken });
      }
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with client-side logout even if API call fails
    } finally {
      clearAuthData();
      setUser(null);
      setIsLoading(false);
      
      toast.success('Logged out successfully');
      router.push('/login');
    }
  };

  const updateProfile = async (data: Partial<User>): Promise<ApiResponse<User>> => {
    setIsLoading(true);
    
    try {
      const response = await userApi.updateProfile(data);
      
      if (response.data) {
        updateUserData(response.data);
        setUser(response.data);
        toast.success('Profile updated successfully!');
      } else if (response.error) {
        toast.error(response.error);
      }
      
      return response;
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error('An error occurred while updating profile');
      return {
        error: 'An error occurred while updating profile',
        status: 500,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const response = await userApi.getProfile();
      if (response.data) {
        updateUserData(response.data);
        setUser(response.data);
      }
    } catch (error) {
      console.error('Failed to refresh user data:', error);
    }
  };

  const refreshTokens = async (): Promise<boolean> => {
    try {
      const refreshToken = getRefreshToken();
      if (!refreshToken) return false;

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      if (response.ok) {
        const { access } = await response.json();
        localStorage.setItem('access_token', access);
        return true;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
    }
    
    return false;
  };

  const requireAuth = (redirectTo: string = '/login'): boolean => {
    if (!isAuthenticated()) {
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
      router.push(`${redirectTo}?redirect=${encodeURIComponent(currentPath)}`);
      return false;
    }
    return true;
  };

  const requireAdmin = (redirectTo: string = '/unauthorized'): boolean => {
    if (!canAccessAdmin()) {
      router.push(redirectTo);
      return false;
    }
    return true;
  };

  const requireOwner = (redirectTo: string = '/unauthorized'): boolean => {
    if (!user?.is_owner) {
      router.push(redirectTo);
      return false;
    }
    return true;
  };

  const requireVerified = (redirectTo: string = '/verify-email'): boolean => {
    if (!isEmailVerified()) {
      router.push(redirectTo);
      return false;
    }
    return true;
  };

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false;
    
    switch (permission) {
      case 'manage_portfolio':
      case 'manage_blog':
      case 'manage_contacts':
      case 'manage_testimonials':
        return user.is_admin || user.is_owner || user.groups.includes('Owner');
      
      case 'view_activity_logs':
      case 'manage_users':
        return user.is_admin || user.is_owner;
      
      case 'edit_profile':
        return isAuthenticated();
      
      default:
        return false;
    }
  }, [user]);

  const getTokens = () => ({
    accessToken: getAccessToken(),
    refreshToken: getRefreshToken(),
  });

  const clearTokens = () => {
    clearAuthData();
    setUser(null);
  };

  // Memoize computed values
  const computedValues = useMemo(() => ({
    isAuthenticated: isAuthenticated(),
    isAdmin: canAccessAdmin(),
    isOwner: user?.is_owner || false,
    isEmailVerified: isEmailVerified(),
  }), [user]);

  return {
    // State
    user,
    isAuthenticated: computedValues.isAuthenticated,
    isLoading,
    isAdmin: computedValues.isAdmin,
    isOwner: computedValues.isOwner,
    isEmailVerified: computedValues.isEmailVerified,
    isInitializing,
    
    // Actions
    login,
    register,
    verifyEmail,
    resendOTP,
    logout,
    updateProfile,
    refreshUser,
    refreshTokens,
    
    // Utilities
    checkAuth,
    requireAuth,
    requireAdmin,
    requireOwner,
    requireVerified,
    hasPermission,
    
    // Token management
    getTokens,
    clearTokens,
  };
}

// Hook for checking specific permissions with more granular control
export function usePermissions() {
  const { user, hasPermission } = useAuth();
  
  const can = useCallback((action: string, resource?: string): boolean => {
    if (!user) return false;
    
    // Build permission string
    const permission = resource ? `${action}_${resource}` : action;
    
    return hasPermission(permission);
  }, [user, hasPermission]);

  const permissions = useMemo(() => ({
    // Portfolio permissions
    canViewPortfolio: can('view', 'portfolio'),
    canManagePortfolio: can('manage', 'portfolio'),
    canCreateProject: can('create', 'project'),
    canEditProject: can('edit', 'project'),
    canDeleteProject: can('delete', 'project'),
    
    // Blog permissions
    canViewBlog: can('view', 'blog'),
    canManageBlog: can('manage', 'blog'),
    canCreatePost: can('create', 'post'),
    canEditPost: can('edit', 'post'),
    canDeletePost: can('delete', 'post'),
    
    // Contact permissions
    canViewContacts: can('view', 'contacts'),
    canManageContacts: can('manage', 'contacts'),
    canReplyContacts: can('reply', 'contacts'),
    
    // Testimonial permissions
    canViewTestimonials: can('view', 'testimonials'),
    canManageTestimonials: can('manage', 'testimonials'),
    
    // User permissions
    canViewUsers: can('view', 'users'),
    canManageUsers: can('manage', 'users'),
    
    // Activity log permissions
    canViewActivityLogs: can('view', 'activity_logs'),
    
    // Profile permissions
    canEditProfile: can('edit', 'profile'),
  }), [can]);

  return { can, permissions };
}

// Hook for API calls with automatic auth handling
export function useApi() {
  const { 
    requireAuth, 
    requireAdmin, 
    requireOwner, 
    requireVerified, 
    refreshTokens,
    getTokens 
  } = useAuth();
  
  const withAuth = useCallback(async <T>(
    apiCall: () => Promise<ApiResponse<T>>,
    options?: { 
      requireAuth?: boolean; 
      requireAdmin?: boolean; 
      requireOwner?: boolean; 
      requireVerified?: boolean;
      autoRefresh?: boolean;
    }
  ): Promise<ApiResponse<T>> => {
    // Check requirements
    if (options?.requireAuth && !requireAuth()) {
      return { error: 'Authentication required', status: 401 };
    }
    
    if (options?.requireAdmin && !requireAdmin()) {
      return { error: 'Admin access required', status: 403 };
    }
    
    if (options?.requireOwner && !requireOwner()) {
      return { error: 'Owner access required', status: 403 };
    }
    
    if (options?.requireVerified && !requireVerified()) {
      return { error: 'Email verification required', status: 403 };
    }
    
    try {
      // Make API call
      const response = await apiCall();
      
      // Handle token expiration (401)
      if (response.status === 401 && options?.autoRefresh !== false) {
        const refreshed = await refreshTokens();
        if (refreshed) {
          // Retry the original request
          return apiCall();
        }
      }
      
      return response;
    } catch (error) {
      console.error('API call error:', error);
      return {
        error: 'An unexpected error occurred',
        status: 500,
      };
    }
  }, [requireAuth, requireAdmin, requireOwner, requireVerified, refreshTokens]);

  return {
    withAuth,
    getTokens,
  };
}

// Hook for protected route guarding
export function useRouteGuard(options?: {
  requireAuth?: boolean;
  requireAdmin?: boolean;
  requireOwner?: boolean;
  requireVerified?: boolean;
  redirectTo?: string;
}) {
  const {
    requireAuth: checkAuth,
    requireAdmin: checkAdmin,
    requireOwner: checkOwner,
    requireVerified: checkVerified,
    isInitializing,
  } = useAuth();
  
  const router = useRouter();
  const pathname = usePathname();
  
  useEffect(() => {
    if (isInitializing) return;
    
    const checkAccess = () => {
      if (options?.requireAuth && !checkAuth(options.redirectTo)) {
        return false;
      }
      
      if (options?.requireAdmin && !checkAdmin(options.redirectTo)) {
        return false;
      }
      
      if (options?.requireOwner && !checkOwner(options.redirectTo)) {
        return false;
      }
      
      if (options?.requireVerified && !checkVerified(options.redirectTo)) {
        return false;
      }
      
      return true;
    };
    
    const hasAccess = checkAccess();
    
    if (!hasAccess && !options?.redirectTo) {
      // If no redirect specified and access denied, redirect to appropriate page
      if (options?.requireAdmin || options?.requireOwner) {
        router.push('/unauthorized');
      } else if (options?.requireAuth) {
        router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      } else if (options?.requireVerified) {
        router.push('/verify-email');
      }
    }
  }, [
    isInitializing,
    checkAuth,
    checkAdmin,
    checkOwner,
    checkVerified,
    options,
    router,
    pathname,
  ]);
  
  return { isChecking: isInitializing };
}