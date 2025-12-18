// src/app/page.tsx - Updated with new components
import Hero from '@/components/home/Hero';
import Skills from '@/components/home/Skills';
import FeaturedProjects from '@/components/home/FeaturedProjects';
import Stats from '@/components/home/Stats';
import Testimonials from '@/components/home/Testimonials';
import CTA from '@/components/home/CTA';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Hero />
      <Skills />
      <FeaturedProjects />
      <Stats />
      <Testimonials />
      <CTA />
    </div>
  );
}

