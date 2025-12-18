// lib/auth.ts
import { User, AuthResponse } from './types';


// Token storage keys
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_DATA_KEY = 'user_data';

// Store tokens and user data

// export function storeAuthData(authData: AuthResponse): void {
//   if (typeof window === 'undefined') return;

//   localStorage.setItem(ACCESS_TOKEN_KEY, authData.access);
//   localStorage.setItem(REFRESH_TOKEN_KEY, authData.refresh);
//   localStorage.setItem(USER_DATA_KEY, JSON.stringify(authData.user));
// }



// Store tokens in both localStorage AND cookies
export function storeAuthData(authData: AuthResponse): void {
  if (typeof window === 'undefined') return;

  // 1. Store in localStorage (for client-side)
  localStorage.setItem(ACCESS_TOKEN_KEY, authData.access);
  localStorage.setItem(REFRESH_TOKEN_KEY, authData.refresh);
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(authData.user));
  
  // 2. ALSO store in cookies (for middleware)
  const oneDay = 24 * 60 * 60; // seconds in a day
  const sevenDays = 7 * 24 * 60 * 60; // seconds in a week
  
  document.cookie = `access_token=${authData.access}; path=/; max-age=${oneDay}; SameSite=Lax`;
  document.cookie = `refresh_token=${authData.refresh}; path=/; max-age=${sevenDays}; SameSite=Lax`;
  document.cookie = `user_data=${JSON.stringify(authData.user)}; path=/; max-age=${oneDay}; SameSite=Lax`;
}


// Get access token
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

// Get refresh token
export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

// Get stored user data
export function getUserData(): User | null {
  if (typeof window === 'undefined') return null;
  
  const userData = localStorage.getItem(USER_DATA_KEY);
  if (!userData) return null;

  try {
    return JSON.parse(userData);
  } catch {
    return null;
  }
}

// Check if user is authenticated
export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

// Check if user has specific role
export function hasRole(role: 'admin' | 'owner' | 'staff'): boolean {
  const user = getUserData();
  if (!user) return false;

  switch (role) {
    case 'admin':
      return user.is_admin || user.is_superuser;
    case 'owner':
      return user.is_owner || user.groups.includes('Owner');
    case 'staff':
      return user.is_staff;
    default:
      return false;
  }
}

// Check if user can access admin routes
export function canAccessAdmin(): boolean {
  return hasRole('admin') || hasRole('owner');
}


// Clear from both localStorage AND cookies
export function clearAuthData(): void {
  if (typeof window === 'undefined') return;

  // Clear localStorage
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_DATA_KEY);
  
  // Clear cookies too
  const pastDate = 'Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = `access_token=; path=/; expires=${pastDate}`;
  document.cookie = `refresh_token=; path=/; expires=${pastDate}`;
  document.cookie = `user_data=; path=/; expires=${pastDate}`;
}


// Clear auth data (logout)
// export function clearAuthData(): void {
//   if (typeof window === 'undefined') return;

//   localStorage.removeItem(ACCESS_TOKEN_KEY);
//   localStorage.removeItem(REFRESH_TOKEN_KEY);
//   localStorage.removeItem(USER_DATA_KEY);
// }

// Update user data
export function updateUserData(user: Partial<User>): void {
  if (typeof window === 'undefined') return;

  const currentUser = getUserData();
  if (currentUser) {
    const updatedUser = { ...currentUser, ...user };
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(updatedUser));
  }
}

// Validate email format
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate phone number format (matches Django regex)
export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^\+?1?\d{9,15}$/;
  return phoneRegex.test(phone.replace(/\s+/g, ''));
}

// Check if token is expired (client-side estimate)
export function isTokenExpired(token: string): boolean {
  if (!token) return true;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

// Check if refresh token is needed
export function needsTokenRefresh(): boolean {
  const accessToken = getAccessToken();
  if (!accessToken) return false;

  try {
    const payload = JSON.parse(atob(accessToken.split('.')[1]));
    const expiresIn = payload.exp * 1000 - Date.now();
    // Refresh if token expires in less than 5 minutes
    return expiresIn < 5 * 60 * 1000;
  } catch {
    return false;
  }
}

// Format user display name
export function getDisplayName(user: User | null): string {
  if (!user) return 'Guest';
  
  if (user.first_name && user.last_name) {
    return `${user.first_name} ${user.last_name}`;
  }
  
  return user.email.split('@')[0];
}

// Check if email is verified
export function isEmailVerified(): boolean {
  const user = getUserData();
  return user?.is_email_verified || false;
}

// Auth status for initial app load
export function getAuthStatus() {
  return {
    isAuthenticated: isAuthenticated(),
    user: getUserData(),
    isAdmin: canAccessAdmin(),
    needsVerification: !isEmailVerified(),
  };
}








// NEW: Sync existing localStorage tokens to cookies
export function syncAuthToCookies(): void {
  if (typeof window === 'undefined') return;
  
  const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  const userData = localStorage.getItem(USER_DATA_KEY);
  
  if (accessToken) {
    const oneDay = 24 * 60 * 60;
    document.cookie = `access_token=${accessToken}; path=/; max-age=${oneDay}; SameSite=Lax`;
  }
  if (refreshToken) {
    const sevenDays = 7 * 24 * 60 * 60;
    document.cookie = `refresh_token=${refreshToken}; path=/; max-age=${sevenDays}; SameSite=Lax`;
  }
  if (userData) {
    const oneDay = 24 * 60 * 60;
    document.cookie = `user_data=${userData}; path=/; max-age=${oneDay}; SameSite=Lax`;
  }
}