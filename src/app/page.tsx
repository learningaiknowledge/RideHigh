// FILE: src/app/page.tsx
// This is the main Homepage component (a Next.js Server Component).

import React from 'react';
// We assume 'src/types/supabase.d.ts' has been created, which defines the Tour interface
import type { Tour } from '@/types/supabase'; 
import Link from 'next/link';
import { Search, Calendar, Users, Star, Lock } from 'lucide-react';

// --- MOCK DATA for Phase 1/2 UI Development ---
// This will be replaced by actual Supabase fetching in Phase 2
const MOCK_TOURS: Partial<Tour>[] = [
  { id: '1', title: 'Himalayan Base Camp Trek', base_price: 1999.00, duration_days: 14, slug: 'himalayan-base-camp', difficulty: 'challenging' },
  { id: '2', title: 'Patagonia Glacier Kayaking', base_price: 1450.00, duration_days: 7, slug: 'patagonia-kayaking', difficulty: 'moderate' },
  { id: '3', title: 'Kilimanjaro Summit Climb', base_price: 2900.00, duration_days: 8, slug: 'kilimanjaro-climb', difficulty: 'expert' },
];

/**
 * The main Homepage component for RideHigh.com.
 * This is the scaffold for a mobile-first, conversion-focused layout.
 */
export default function HomePage() {
  // In Phase 2:
  // import { supabase } from '@/lib/supabase';
  // const { data: tours } = await supabase.from('tours').select('*').limit(3);

  return (
    <div className="min-h-screen bg-background font-sans antialiased">
      
      {/* -----------------------------------------------------------------
        1. HERO SECTION (Phase 2: Full-bleed video, cinematic headline, Booking Widget)
        ----------------------------------------------------------------- */}
      <header className="relative h-[90vh] md:h-[80vh] flex flex-col justify-center items-center text-center overflow-hidden">
        {/* Cinematic Background Placeholder (To be replaced with a video in Phase 2) */}
        <div className="absolute inset-0 bg-cover bg-center z-0 transition-opacity duration-1000" 
          style={{ 
            backgroundImage: "url('https://placehold.co/1920x1080/00254D/FF6B35?text=RideHigh+Adventure+Video+Hero')",
            backgroundAttachment: 'fixed' // Adds depth/cinematic scroll effect
          }}
        >
          {/* Dark overlay based on Primary color to ensure text contrast */}
          <div className="absolute inset-0 bg-primary opacity-60 z-10"></div>
        </div>
        
        <div className="relative z-20 p-4 max-w-5xl mx-auto text-white animate-fade-in">
          <h1 className="font-heading text-4xl sm:text-6xl lg:text-7xl font-bold mb-6 tracking-tighter leading-tight drop-shadow-lg">
            The World&apos;s High Places Await.
          </h1>
          <p className="text-xl sm:text-2xl mb-10 font-light drop-shadow-md">
            Book the adventure of a lifetime with certified local experts.
          </p>
          
          {/* Main Booking/Search Widget (Conversion Focus) */}
          <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-2xl w-full max-w-3xl mx-auto -mb-20 animate-slide-up">
            <h2 className="text-primary text-2xl font-heading font-bold mb-4">Find Your Adventure</h2>
            <BookingWidget />
          </div>
        </div>
      </header>

      {/* Trust Badges located below the fold, connecting the hero to the content */}
      <div className="relative z-30 container mx-auto px-4 pt-4 md:pt-10">
        <TrustBadges />
      </div>


      {/* -----------------------------------------------------------------
        2. FEATURED TOURS (Phase 2: Grid/Carousel)
        ----------------------------------------------------------------- */}
      <section className="py-20 md:py-32 container mx-auto px-4">
        <h2 className="text-center text-primary text-3xl md:text-4xl font-heading font-bold mb-16 animate-slide-up">
          Featured Expeditions You Can Book Now
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {MOCK_TOURS.map(tour => (
            <TourCard key={tour.id} tour={tour as Tour} />
          ))}
        </div>
        <div className="text-center mt-16">
          <Link href="/tours" passHref>
            <button className="bg-primary text-white px-10 py-4 rounded-xl font-heading font-semibold hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20 active:scale-[0.98]">
              Explore All Destinations &rarr;
            </button>
          </Link>
        </div>
      </section>

      {/* -----------------------------------------------------------------
        3. TESTIMONIALS (Phase 2: Carousel)
        ----------------------------------------------------------------- */}
      <section className="py-20 bg-stone-gray/5">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-primary text-3xl md:text-4xl font-heading font-bold mb-12">
            What Our Travelers Say
          </h2>
          <div className="h-64 flex items-center justify-center text-stone-gray border-4 border-dashed border-stone-gray/20 rounded-2xl bg-white/70">
            [Testimonial Video/Text Carousel Placeholder]
          </div>
        </div>
      </section>

      {/* -----------------------------------------------------------------
        4. FOOTER (Simple, fixed structure)
        ----------------------------------------------------------------- */}
      <footer className="bg-primary text-white py-12 mt-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xl font-heading font-semibold mb-4">Ready for Your Next High?</p>
          <div className="flex justify-center space-x-6 text-sm">
            <Link href="/about" className="hover:text-accent transition-colors">About Us</Link>
            <Link href="/contact" className="hover:text-accent transition-colors">Contact</Link>
            <Link href="/policy" className="hover:text-accent transition-colors">Privacy Policy</Link>
          </div>
          <p className="text-sm mt-8 opacity-75">© {new Date().getFullYear()} RideHigh.com. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}


// ---------------------------------------------------------------------------
// --- SHARED COMPONENTS (Simplified for initial scaffold) ---
// ---------------------------------------------------------------------------

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  primary?: boolean;
}

const Button: React.FC<ButtonProps> = ({ children, primary = true, className = '', ...props }) => (
    <button 
        className={`w-full flex items-center justify-center space-x-2 font-heading font-bold rounded-xl transition-all shadow-md active:scale-[0.99] text-lg p-3 md:p-4 ${
            primary 
                ? 'bg-accent text-white hover:bg-accent-dark shadow-accent/30' 
                : 'border-2 border-primary text-primary hover:bg-primary/5'
        } ${className}`}
        {...props}
    >
        {children}
    </button>
);

const Input: React.FC<{ placeholder: string, icon: React.ReactNode, type?: string }> = ({ placeholder, icon, type = 'text' }) => (
    <div className="relative w-full">
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-gray">{icon}</div>
        <input
            placeholder={placeholder}
            type={type}
            className="w-full pl-10 pr-4 py-3 border border-stone-gray/30 rounded-xl focus:ring-2 focus:ring-accent focus:border-accent outline-none text-text text-lg transition-shadow"
        />
    </div>
);

const TrustBadges: React.FC = () => (
    <div className="flex flex-wrap justify-center space-x-4 md:space-x-8 mt-4 bg-white p-4 rounded-xl shadow-lg border border-stone-gray/10 text-primary">
        <div className="flex items-center space-x-2 p-2 font-semibold">
            <Star className="w-5 h-5 fill-yellow-500 text-yellow-500"/>
            <span>5/5 Rating</span>
        </div>
        <div className="flex items-center space-x-2 p-2 font-semibold">
            <Lock className="w-5 h-5 text-accent"/>
            <span>Secure Booking</span>
        </div>
        <div className="flex items-center space-x-2 p-2 font-semibold">
            <Users className="w-5 h-5 text-accent"/>
            <span>Certified Local Experts</span>
        </div>
    </div>
);

const TourCard: React.FC<{ tour: Partial<Tour> }> = ({ tour }) => {
    // Determine color/icon based on difficulty
    let difficultyColor = 'text-green-600 bg-green-100';
    if (tour.difficulty === 'moderate') difficultyColor = 'text-yellow-600 bg-yellow-100';
    if (tour.difficulty === 'challenging' || tour.difficulty === 'expert') difficultyColor = 'text-red-600 bg-red-100';

    return (
        <article className="bg-white rounded-2xl shadow-xl overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-stone-gray/10">
          <div className="relative h-64 overflow-hidden">
            <img 
              // Placeholder image with the primary color theme
              src={`https://placehold.co/600x400/003366/FFFFFF?text=${tour.title ? tour.title.replace(/\s/g, '+') : 'Adventure'}`} 
              alt={tour.title || 'Adventure Tour'} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
            />
            <div className={`absolute top-3 right-3 px-3 py-1 text-xs font-bold rounded-full ${difficultyColor}`}>
                {tour.difficulty || 'Easy'}
            </div>
          </div>
          <div className="p-5 md:p-6">
            <h3 className="font-heading text-2xl font-bold text-primary mb-2 transition-colors group-hover:text-accent">
                {tour.title}
            </h3>
            <p className="text-stone-gray text-sm mb-4 flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{tour.duration_days} Days Expedition</span>
            </p>
            <div className="flex justify-between items-center pt-4 border-t border-stone-gray/10">
              <div>
                <span className="text-sm text-stone-gray block">Starting From</span>
                <span className="text-3xl font-heading font-bold text-accent">${(tour.base_price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <Link href={`/tours/${tour.slug}`} passHref>
                <button className="text-primary font-semibold hover:text-accent transition-colors border border-primary/20 rounded-lg px-4 py-2 text-sm hover:border-accent">
                    View Tour &rarr;
                </button>
              </Link>
            </div>
          </div>
        </article>
    );
};

const BookingWidget: React.FC = () => (
  <div className="space-y-4 md:space-y-0 md:flex md:space-x-4">
    {/* Destination Input */}
    <Input placeholder="Destination or Tour Name" icon={<Search className="w-5 h-5" />} />
    
    {/* Date Input */}
    <Input placeholder="Select Date" icon={<Calendar className="w-5 h-5" />} type="date" />
    
    {/* Travelers Input */}
    <Input placeholder="Travelers (2)" icon={<Users className="w-5 h-5" />} type="number" />
    
    {/* CTA Button */}
    <Button primary className="md:w-auto md:min-w-[150px] whitespace-nowrap">
      Check
    </Button>
  </div>
);