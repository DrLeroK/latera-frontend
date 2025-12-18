// lib/utils/image.ts
export const getImageUrl = (imagePath: string | null | undefined): string | null => {
  if (!imagePath) return null;
  
  // Already a full URL
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  
  // Handle different path formats
  if (imagePath.startsWith('/media/')) {
    return `${baseUrl}${imagePath}`;
  } else if (imagePath.startsWith('media/')) {
    return `${baseUrl}/${imagePath}`;
  } else if (imagePath.startsWith('/')) {
    return `${baseUrl}${imagePath}`;
  } else {
    return `${baseUrl}/media/${imagePath}`;
  }
};

export const getOptimizedImageUrl = (
  imagePath: string | null | undefined,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
  }
): string | null => {
  const url = getImageUrl(imagePath);
  if (!url) return null;
  
  // For local development, return original
  if (url.includes('localhost')) return url;
  
  // For production, you could add image optimization parameters
  // This is a placeholder for actual image optimization service
  return url;
};

export const getImageAlt = (altText: string | null, fallback: string): string => {
  return altText?.trim() || fallback;
};