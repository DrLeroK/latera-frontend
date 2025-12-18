// lib/types.ts

// User Types
export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  is_staff: boolean;
  is_superuser: boolean;
  is_admin: boolean;
  is_active: boolean;
  is_email_verified: boolean;
  groups: string[];
  is_owner: boolean;
}

export interface RegisterData {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  password: string;
  password2: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
  is_admin: boolean;
  email: string;
  first_name: string;
  last_name: string;
  groups: string[];
  is_owner: boolean;
}

export interface VerifyEmailData {
  email: string;
  otp: string;
}

// Portfolio Types
export interface Category {
  id: number;
  name: string;
  slug: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  project_count?: number;
}

export interface ProjectImage {
  id: number;
  image: string;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface PortfolioProject {
  id: number;
  title: string;
  slug: string;
  description: string;
  technology_list: string;
  technologies: string[];
  categories: Category[];
  display_priority: number;
  is_featured: boolean;
  project_url: string | null;
  github_url: string | null;
  is_active: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  images: ProjectImage[];
  primary_image?: ProjectImage | null;
}

export interface ActivityLog {
  id: number;
  user: number | null;
  user_name: string | null;
  user_email: string | null;
  action: 'create' | 'update' | 'delete' | 'user_login' | 'user_logout';
  action_display: string;
  model_name: string;
  object_id: string;
  description: string;
  old_value: string;
  new_value: string;
  ip_address: string | null;
  timestamp: string;
}

// Contact Types
export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'spam' | 'archived';
  admin_notes: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
  replied_at: string | null;
  is_replied: boolean;
  is_new: boolean;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  status: 'draft' | 'published';
  is_featured: boolean;
  published_date: string | null;
  created_at: string;
  updated_at: string;
  is_published?: boolean;
  reading_time?: string;
}

export interface HireRequest {
  id: number;
  name: string;
  email: string;
  job_description: string;
  job_type: 'frontend' | 'backend' | 'fullstack' | 'other';
  job_type_display: string;
  reference_links: string | null;
  reference_links_list: string[];
  status: 'new' | 'reviewed';
  status_display: string;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: number;
  client_name: string;
  client_position: string | null;
  client_image: string | null;
  content: string;
  rating: number;
  stars: string;
  is_featured: boolean;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  data?: T;
  detail?: string;
  error?: string;
  errors?: Record<string, string[]>;
  status: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Form Types
export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface HireRequestFormData {
  name: string;
  email: string;
  job_description: string;
  job_type: 'frontend' | 'backend' | 'fullstack' | 'other';
  reference_links?: string;
}

// Query Params Types
export interface PortfolioQueryParams {
  search?: string;
  category?: string;
  featured?: boolean;
  technology?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface BlogQueryParams {
  search?: string;
  featured?: boolean;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface PaginationParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
}

export interface ErrorResponse {
  detail: string;
  [key: string]: any;
}