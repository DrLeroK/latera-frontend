// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = [
  '/',
  '/login',
  '/register',
  '/verify-email',
  '/portfolio',
  '/projects',
  '/blog',
  '/contact',
  '/services',
  '/about',
  '/faq',
  '/case-studies',
  '/tech-stack',
  '/testimonials',
];

const ADMIN_PATHS = ['/admin', '/dashboard'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Add pathname to headers for server components
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);
  
  // Check if path is public
  const isPublicPath = PUBLIC_PATHS.some(path => 
    pathname === path || pathname.startsWith(`${path}/`)
  );

  // Check if path requires admin
  const isAdminPath = ADMIN_PATHS.some(path => 
    pathname.startsWith(path)
  );

  // Public paths - allow access
  if (isPublicPath) {
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  // Get tokens from cookies
  const accessToken = request.cookies.get('access_token')?.value;

  // No token and not public path - redirect to login
  if (!accessToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

// Run on all routes except API, static files, and images
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};






















// import { NextResponse } from 'next/server';
// import type { NextRequest } from 'next/server';

// const PUBLIC_PATHS = [
//   '/',
//   '/login',
//   '/register',
//   '/verify-email',
//   '/portfolio',
//   '/projects',
//   '/blog',
//   '/contact',
// ];

// const ADMIN_PATHS = ['/admin', '/dashboard'];

// export function middleware(request: NextRequest) {
//   const { pathname } = request.nextUrl;
  
//   // Check if path is public
//   const isPublicPath = PUBLIC_PATHS.some(path => 
//     pathname === path || pathname.startsWith(`${path}/`)
//   );

//   // Check if path requires admin
//   const isAdminPath = ADMIN_PATHS.some(path => 
//     pathname.startsWith(path)
//   );

//   // Public paths - allow access
//   if (isPublicPath) {
//     return NextResponse.next();
//   }

//   // Get tokens from cookies
//   const accessToken = request.cookies.get('access_token')?.value;

//   // No token and not public path - redirect to login
//   if (!accessToken) {
//     const loginUrl = new URL('/login', request.url);
//     loginUrl.searchParams.set('redirect', pathname);
//     return NextResponse.redirect(loginUrl);
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
//     '/dashboard/:path*',
//     '/admin/:path*',
//     '/profile/:path*',
//   ],
// };