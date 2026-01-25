// lib/server-api.ts
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Server-side API client for public endpoints (no auth required)
export async function publicServerApiCall<T = any>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  data?: any,
  options?: {
    headers?: Record<string, string>;
    params?: Record<string, any>;
  }
): Promise<{
  data?: T;
  error?: string;
  status: number;
}> {
  try {
    const headers = {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    };

    const response = await axios({
      method,
      url: `${API_BASE_URL}${url}`,
      data,
      headers,
      params: options?.params,
      timeout: 10000,
    });

    return {
      data: response.data,
      status: response.status,
    };
  } catch (error: any) {
    console.error('API Error:', error.response?.data || error.message);
    return {
      error: error.response?.data?.detail || error.message || 'An error occurred',
      status: error.response?.status || 500,
    };
  }
}

// Public API functions for server components
export const serverPortfolioApi = {
  getPublicCategories: () => publicServerApiCall('get', '/portfolio/public/categories/'),
  getPublicProjects: (params?: any) => publicServerApiCall('get', '/portfolio/public/projects/', undefined, { params }),
  getFeaturedProjects: () => publicServerApiCall('get', '/portfolio/public/projects/featured/'),
  getProjectBySlug: (slug: string) => publicServerApiCall('get', `/portfolio/public/projects/${slug}/`),
};

export const serverContactApi = {
  getPublicBlogPosts: (params?: any) => publicServerApiCall('get', '/contact/public/blog-posts/', undefined, { params }),
  getPublicBlogPost: (slug: string) => publicServerApiCall('get', `/contact/public/blog-posts/${slug}/`),
  getPublicTestimonials: (params?: any) => publicServerApiCall('get', '/contact/public/testimonials/', undefined, { params }),
};