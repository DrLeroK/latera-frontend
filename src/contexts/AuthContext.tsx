// contexts/AuthContext.tsx
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import toast from 'react-hot-toast';
import { 
  storeAuthData, 
  clearAuthData, 
  getUserData, 
  isAuthenticated,
  canAccessAdmin,
  isEmailVerified,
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

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  isEmailVerified: boolean;
  
  login: (data: LoginData, redirectTo?: string) => Promise<ApiResponse<AuthResponse>>;
  register: (data: RegisterData) => Promise<ApiResponse>;
  verifyEmail: (data: VerifyEmailData) => Promise<ApiResponse>;
  resendOTP: (email: string) => Promise<ApiResponse>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<ApiResponse<User>>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  // Initialize auth state
  useEffect(() => {
    const initAuth = () => {
      try {
        const storedUser = getUserData();
        setUser(storedUser);
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setIsInitialized(true);
      }
    };

    initAuth();
  }, []);

  // Handle route protection
  useEffect(() => {
    if (!isInitialized) return;

    const isAuthPage = ['/login', '/register', '/verify-email'].includes(pathname);
    const isProtectedPage = pathname.startsWith('/admin') || pathname.startsWith('/profile');
    
    if (isProtectedPage && !isAuthenticated()) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
    
    if (isAuthPage && isAuthenticated()) {
      router.push(canAccessAdmin() ? '/dashboard' : '/');
    }
  }, [pathname, isInitialized, router]);



  // In contexts/AuthContext.tsx - Update the login function
const login = async (data: LoginData, redirectTo?: string): Promise<ApiResponse<AuthResponse>> => {
  setIsLoading(true);
  
  try {
    const response = await userApi.login(data);
    
    if (response.data) {
      storeAuthData(response.data);
      setUser(response.data.user);
      toast.success('Login successful!');
      
      // After storing auth data, check if we need to redirect to admin
      if (redirectTo?.includes('/admin')) {
        // Force page reload to ensure middleware sees cookies
        window.location.href = redirectTo;
      } else {
        // Normal navigation for non-admin pages
        const targetPath = redirectTo || (canAccessAdmin() ? '/' : '/');
        router.push(targetPath);
      }
    } else if (response.error) {
      toast.error(response.error || 'Login failed');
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


  // const login = async (data: LoginData, redirectTo?: string): Promise<ApiResponse<AuthResponse>> => {
  //   setIsLoading(true);
    
  //   try {
  //     const response = await userApi.login(data);
      
  //     if (response.data) {
  //       storeAuthData(response.data);
  //       setUser(response.data.user);
  //       toast.success('Login successful!');
        
  //       setTimeout(() => {
  //         // const targetPath = redirectTo || (canAccessAdmin() ? '/dashboard' : '/');
  //         const targetPath = redirectTo || (canAccessAdmin() ? '/' : '/');
  //         router.push(targetPath);
  //       }, 1000);
  //     } else if (response.error) {
  //       toast.error(response.error || 'Login failed');
  //     }
      
  //     return response;
  //   } catch (error) {
  //     console.error('Login error:', error);
  //     toast.error('An error occurred during login');
  //     return {
  //       error: 'An error occurred during login',
  //       status: 500,
  //     };
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };


  const register = async (data: RegisterData): Promise<ApiResponse> => {
    setIsLoading(true);
    
    try {
      const response = await userApi.register(data);
      
      if (response.status === 201) {
        toast.success('Registration successful! Please check your email for verification OTP.');
        router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
      } else if (response.error) {
        toast.error(response.error || 'Registration failed');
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
        
        if (user) {
          const updatedUser = { ...user, is_email_verified: true };
          updateUserData(updatedUser);
          setUser(updatedUser);
        }
        
        router.push(`/login?email=${encodeURIComponent(data.email)}&verified=true`);
      } else if (response.error) {
        toast.error(response.error || 'Verification failed');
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
        toast.error(response.error || 'Failed to send OTP');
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
        toast.error(response.error || 'Profile update failed');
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

  const value: AuthContextType = {
    user,
    isAuthenticated: isAuthenticated(),
    isLoading,
    isAdmin: canAccessAdmin(),
    isOwner: user?.is_owner || false,
    isEmailVerified: isEmailVerified(),
    
    login,
    register,
    verifyEmail,
    resendOTP,
    logout,
    updateProfile,
    refreshUser,
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}