// src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import LayoutWrapper from '@/components/layout/LayoutWrapper';
import ClientLayoutWrapper from '@/components/ClientLayoutWrapper';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Portfolio - Latera',
  description: 'Professional portfolio showcasing projects and skills',
  keywords: ['portfolio', 'developer', 'projects', 'web development'],
  authors: [{ name: 'Latera' }],
  creator: 'Latera',
  // ADDED: Favicon and icon metadata
  icons: {
    icon: [
      {
        // url: '/favicon.ico',
        url: '/favicon-32x32.png' ,
        sizes: 'any',
      },
      {
        url: '/favicon-32x32.png',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        url: '/favicon-16x16.png',
        sizes: '16x16',
        type: 'image/png',
      },
    ],
    apple: [
      {
        url: '/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    other: [
      {
        rel: 'android-chrome-192x192',
        url: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        rel: 'android-chrome-512x512',
        url: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  },
  manifest: '/site.webmanifest',
  // KEEPING: OpenGraph metadata (unchanged)
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://frontend-latera.vercel.app',
    title: 'Portfolio - Latera',
    description: 'Professional portfolio showcasing projects and skills',
    siteName: 'Portfolio - Latera',
  },
  // KEEPING: Twitter metadata (unchanged)
  twitter: {
    card: 'summary_large_image',
    title: 'Portfolio - Latera',
    description: 'Professional portfolio showcasing projects and skills',
    creator: '@latera',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  // ADDED: Theme color for better PWA support
  themeColor: '#000000',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      {/* ADDED: Link tags for better browser compatibility */}
      <head>
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body className={`${inter.className} antialiased bg-white text-black`}>
        <AuthProvider>
          <ClientLayoutWrapper>
            <LayoutWrapper>
              {children}
            </LayoutWrapper>
           </ClientLayoutWrapper>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#000',
                color: '#fff',
                border: '1px solid #333',
                borderRadius: '8px',
                padding: '16px',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Analytics />
          <SpeedInsights />
        </AuthProvider>
      </body>
    </html>
  );
}
















// // src/app/layout.tsx
// import type { Metadata, Viewport } from 'next';
// import { Inter } from 'next/font/google';
// import './globals.css';
// import { Toaster } from 'react-hot-toast';
// import { AuthProvider } from '@/contexts/AuthContext';
// import { Analytics } from '@vercel/analytics/react';
// import { SpeedInsights } from '@vercel/speed-insights/next';
// import LayoutWrapper from '@/components/layout/LayoutWrapper';

// const inter = Inter({ subsets: ['latin'] });

// export const metadata: Metadata = {
//   title: 'Portfolio - Latera',
//   description: 'Professional portfolio showcasing projects and skills',
//   keywords: ['portfolio', 'developer', 'projects', 'web development'],
//   authors: [{ name: 'Latera' }],
//   creator: 'Latera',
//   openGraph: {
//     type: 'website',
//     locale: 'en_US',
//     url: 'https://frontend-latera.vercel.app',
//     title: 'Portfolio - Latera',
//     description: 'Professional portfolio showcasing projects and skills',
//     siteName: 'Portfolio - Latera',
//   },
//   twitter: {
//     card: 'summary_large_image',
//     title: 'Portfolio - Latera',
//     description: 'Professional portfolio showcasing projects and skills',
//     creator: '@latera',
//   },
// };

// export const viewport: Viewport = {
//   width: 'device-width',
//   initialScale: 1,
//   maximumScale: 1,
// };

// export default function RootLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <html lang="en" className="scroll-smooth">
//       <body className={`${inter.className} antialiased bg-white text-black`}>
//         <AuthProvider>
//           <LayoutWrapper>
//             {children}
//           </LayoutWrapper>
//           <Toaster 
//             position="top-right"
//             toastOptions={{
//               duration: 4000,
//               style: {
//                 background: '#000',
//                 color: '#fff',
//                 border: '1px solid #333',
//                 borderRadius: '8px',
//                 padding: '16px',
//               },
//               success: {
//                 iconTheme: {
//                   primary: '#10b981',
//                   secondary: '#fff',
//                 },
//               },
//               error: {
//                 iconTheme: {
//                   primary: '#ef4444',
//                   secondary: '#fff',
//                 },
//               },
//             }}
//           />
//           <Analytics />
//           <SpeedInsights />
//         </AuthProvider>
//       </body>
//     </html>
//   );
// }
















// // src/app/layout.tsx
// import type { Metadata, Viewport } from 'next';
// import { Inter } from 'next/font/google';
// import './globals.css';
// import { Toaster } from 'react-hot-toast';
// import { AuthProvider } from '@/contexts/AuthContext';
// import { Analytics } from '@vercel/analytics/react';
// import { SpeedInsights } from '@vercel/speed-insights/next';
// import Header from '@/components/layout/Header';
// import Footer from '@/components/layout/Footer';

// const inter = Inter({ subsets: ['latin'] });


// export const metadata: Metadata = {
//   title: 'Portfolio - Latera',
//   description: 'Professional portfolio showcasing projects and skills',
//   keywords: ['portfolio', 'developer', 'projects', 'web development'],
//   authors: [{ name: 'Latera' }],
//   creator: 'Latera',
//   openGraph: {
//     type: 'website',
//     locale: 'en_US',
//     url: 'https://portfolio-latera.vercel.app',
//     title: 'Portfolio - Latera',
//     description: 'Professional portfolio showcasing projects and skills',
//     siteName: 'Portfolio - Latera',
//   },
//   twitter: {
//     card: 'summary_large_image',
//     title: 'Portfolio - Latera',
//     description: 'Professional portfolio showcasing projects and skills',
//     creator: '@latera',
//   },
// };


// export const viewport: Viewport = {
//   width: 'device-width',
//   initialScale: 1,
//   maximumScale: 1,
// };

// export default function RootLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <html lang="en" className="scroll-smooth">
//       <body className={`${inter.className} antialiased bg-white text-black`}>
//         <AuthProvider>
//           <div className="min-h-screen flex flex-col">
//             <Header />
//             <main className="flex-grow">{children}</main>
//             <Footer />
//           </div>
//           <Toaster 
//             position="top-right"
//             toastOptions={{
//               duration: 4000,
//               style: {
//                 background: '#000',
//                 color: '#fff',
//                 border: '1px solid #333',
//                 borderRadius: '8px',
//                 padding: '16px',
//               },
//               success: {
//                 iconTheme: {
//                   primary: '#10b981',
//                   secondary: '#fff',
//                 },
//               },
//               error: {
//                 iconTheme: {
//                   primary: '#ef4444',
//                   secondary: '#fff',
//                 },
//               },
//             }}
//           />
//           <Analytics />
//           <SpeedInsights />
//         </AuthProvider>
//       </body>
//     </html>
//   );
// }