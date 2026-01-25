// src/lib/api.ts
import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiResponse } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://lala.pldassociation.org';


// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 40000,
});

// Request interceptor to add auth token - Client-side only
api.interceptors.request.use(
  (config) => {
    // Only add token on client side
    if (typeof window !== 'undefined') {
      const accessToken = localStorage.getItem('access_token');
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Only attempt refresh on client side
        if (typeof window === 'undefined') {
          throw new Error('Cannot refresh token on server');
        }

        // Attempt to refresh token
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const refreshResponse = await axios.post<{ access: string }>(
          `${API_BASE_URL}/api/token/refresh/`,
          { refresh: refreshToken }
        );

        const { access } = refreshResponse.data;
        
        // Store new access token
        localStorage.setItem('access_token', access);
        
        // Update original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${access}`;
        }

        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - clear tokens and redirect to login
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user_data');
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Generic API call wrapper
export async function apiCall<T = any>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<ApiResponse<T>> {
  try {
    const response: AxiosResponse = await api({
      method,
      url,
      data,
      ...config,
    });

    return {
      data: response.data,
      status: response.status,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return {
        error: error.response?.data?.detail || error.message,
        errors: error.response?.data,
        status: error.response?.status || 500,
      };
    }
    return {
      error: 'An unexpected error occurred',
      status: 500,
    };
  }
}

// User Management API
export const userApi = {
  // Auth
  login: (data: { email: string; password: string }) =>
    apiCall('post', '/user_management/login/', data),

  register: (data: any) =>
    apiCall('post', '/user_management/register/', data),

  verifyEmail: (data: { email: string; otp: string }) =>
    apiCall('post', '/user_management/verify-email/', data),

  resendOTP: (data: { email: string }) =>
    apiCall('post', '/user_management/resend-otp/', data),

  logout: (data: { refresh: string }) =>
    apiCall('post', '/user_management/logout/', data),

  // Profile
  getProfile: () =>
    apiCall('get', '/user_management/profile/'),

  updateProfile: (data: any) =>
    apiCall('put', '/user_management/update/', data),

  // Users (Admin/Owner only)
  getUsers: () =>
    apiCall('get', '/user_management/users/'),

  // Password reset (Djoser)
  requestPasswordReset: (data: { email: string }) =>
    apiCall('post', '/auth/users/reset_password/', data),

  confirmPasswordReset: (data: { uid: string; token: string; new_password: string; re_new_password: string }) =>
    apiCall('post', '/auth/users/reset_password_confirm/', data),
};

// Portfolio API
export const portfolioApi = {
  // Public endpoints
  getPublicCategories: () =>
    apiCall('get', '/portfolio/public/categories/'),

  getPublicProjects: (params?: any) =>
    apiCall('get', '/portfolio/public/projects/', undefined, { params }),

  getFeaturedProjects: () =>
    apiCall('get', '/portfolio/public/projects/featured/'),

  getProjectBySlug: (slug: string) =>
    apiCall('get', `/portfolio/public/projects/${slug}/`),

  // Admin/Owner endpoints
  getCategories: () =>
    apiCall('get', '/portfolio/private/categories/'),

  createCategory: (data: any) =>
    apiCall('post', '/portfolio/private/categories/', data),

  updateCategory: (slug: string, data: any) =>
    apiCall('put', `/portfolio/private/categories/${slug}/`, data),

  deleteCategory: (slug: string) =>
    apiCall('delete', `/portfolio/private/categories/${slug}/`),

  getProjects: (params?: any) =>
    apiCall('get', '/portfolio/private/projects/', undefined, { params }),

  createProject: (data: FormData) =>
    apiCall('post', '/portfolio/private/projects/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updateProject: (slug: string, data: FormData) =>
    apiCall('put', `/portfolio/private/projects/${slug}/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteProject: (slug: string) =>
    apiCall('delete', `/portfolio/private/projects/${slug}/`),

  restoreProject: (slug: string) =>
    apiCall('post', `/portfolio/private/projects/${slug}/restore/`),

   // Activity Logs
  getActivityLogs: (params?: any) =>
    apiCall('get', '/portfolio/private/activity-logs/', undefined, { params }),

  deleteActivityLog: (id: number) =>
    apiCall('delete', `/portfolio/private/activity-logs/${id}/`),

  clearOldActivityLogs: (days: number) =>
    apiCall('post', '/portfolio/private/activity-logs/clear-old/', { days }),
};

// Contact API
export const contactApi = {
  // Public endpoints
  submitContact: (data: any) =>
    apiCall('post', '/contact/public/contact/', data),

  submitHireRequest: (data: any) =>
    apiCall('post', '/contact/public/hire-request/', data),

  getPublicBlogPosts: (params?: any) =>
    apiCall('get', '/contact/public/blog-posts/', undefined, { params }),

  getPublicBlogPost: (slug: string) =>
    apiCall('get', `/contact/public/blog-posts/${slug}/`),

  getPublicTestimonials: (params?: any) =>
    apiCall('get', '/contact/public/testimonials/', undefined, { params }),

  // Admin/Owner endpoints
  getContacts: (params?: any) =>
    apiCall('get', '/contact/private/contacts/', undefined, { params }),

  updateContact: (id: number, data: any) =>
    apiCall('put', `/contact/private/contacts/${id}/`, data),

  deleteContact: (id: number) =>
    apiCall('delete', `/contact/private/contacts/${id}/`),

  markContactAsRead: (id: number) =>
    apiCall('post', `/contact/private/contacts/${id}/mark-read/`),

  markContactAsReplied: (id: number) =>
    apiCall('post', `/contact/private/contacts/${id}/mark-replied/`),

  getBlogPosts: (params?: any) =>
    apiCall('get', '/contact/private/blog-posts/', undefined, { params }),

  createBlogPost: (data: FormData) =>
    apiCall('post', '/contact/private/blog-posts/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updateBlogPost: (slug: string, data: FormData) =>
    apiCall('put', `/contact/private/blog-posts/${slug}/`, data, {
      headers: { 'Content-type': 'multipart/form-data' },
    }),

  deleteBlogPost: (slug: string) =>
    apiCall('delete', `/contact/private/blog-posts/${slug}/`),

  getHireRequests: (params?: any) =>
    apiCall('get', '/contact/private/hire-requests/', undefined, { params }),

  updateHireRequest: (id: number, data: any) =>
    apiCall('put', `/contact/private/hire-requests/${id}/`, data),

  markHireRequestAsReviewed: (id: number) =>
    apiCall('post', `/contact/private/hire-requests/${id}/mark-reviewed/`),

  getTestimonials: (params?: any) =>
    apiCall('get', '/contact/private/testimonials/', undefined, { params }),

  createTestimonial: (data: FormData) =>
    apiCall('post', '/contact/private/testimonials/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updateTestimonial: (id: number, data: FormData) =>
    apiCall('put', `/contact/private/testimonials/${id}/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteTestimonial: (id: number) =>
    apiCall('delete', `/contact/private/testimonials/${id}/`),
};

export default api;