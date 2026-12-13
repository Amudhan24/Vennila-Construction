import './globals.css';
import React from 'react';
import type { Viewport } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FloatingContact } from '@/components/FloatingContact';
import { COMPANY_INFO } from '@/data/companyData';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata = {
  title: 'Construction Company in Chennai | Vennila Construction',
  description:
    'Vennila Construction offers house construction, luxury villas, turnkey building solutions, home renovation and interior design services in Chennai, Tamil Nadu.',
  keywords: [
    'Construction company in Chennai',
    'Builders in Chennai',
    'House construction in Chennai',
    'Residential construction Chennai',
    'Luxury villa construction Chennai',
    'Building contractors in Chennai',
    'Turnkey construction Chennai',
    'Home renovation Chennai',
    'Interior design Chennai',
    'Civil contractors in Chennai',
    'Construction services in Tamil Nadu',
    'Custom home builders in Chennai',
  ],
  metadataBase: new URL('https://www.vennilaconstruction.com'),
  openGraph: {
    title: 'Construction Company in Chennai | Vennila Construction',
    description:
      'Vennila Construction offers house construction, luxury villas, turnkey building solutions, home renovation and interior design services in Chennai, Tamil Nadu.',
    url: 'https://www.vennilaconstruction.com',
    siteName: 'Vennila Construction',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: '/Logo.jpg',
        alt: 'Vennila Construction - Construction Company in Chennai',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Construction Company in Chennai | Vennila Construction',
    description:
      'Vennila Construction offers house construction, luxury villas, turnkey building solutions, home renovation and interior design services in Chennai, Tamil Nadu.',
    images: ['/Logo.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLdSchema = {
    '@context': 'https://schema.org',
    '@type': ['GeneralContractor', 'LocalBusiness'],
    name: COMPANY_INFO.name,
    description:
      'Vennila Construction offers house construction, luxury villas, turnkey building solutions, home renovation and interior design services in Chennai, Tamil Nadu.',
    image: 'https://www.vennilaconstruction.com/Logo.jpg',
    '@id': 'https://www.vennilaconstruction.com',
    url: 'https://www.vennilaconstruction.com',
    telephone: COMPANY_INFO.phone,
    email: COMPANY_INFO.email,
    priceRange: '$$$',
    hasMap: COMPANY_INFO.mapUrl,
    sameAs: [COMPANY_INFO.instagramUrl],
    address: {
      '@type': 'PostalAddress',
      streetAddress: COMPANY_INFO.address,
      addressLocality: 'Chennai',
      addressRegion: 'Tamil Nadu',
      postalCode: COMPANY_INFO.pincode,
      addressCountry: 'IN',
    },
    areaServed: [
      {
        '@type': 'City',
        name: 'Chennai',
      },
      {
        '@type': 'State',
        name: 'Tamil Nadu',
      },
    ],
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '19:00',
    },
    knowsAbout: [
      'Construction company in Chennai',
      'House construction in Chennai',
      'Residential construction Chennai',
      'Luxury villa construction Chennai',
      'Turnkey construction Chennai',
      'Home renovation Chennai',
      'Interior design Chennai',
      'Civil contractors in Chennai',
      'Custom home builders in Chennai',
      'Commercial Construction',
      'Architectural Planning',
    ],
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
      </head>
      <body className="antialiased bg-cream-100 text-charcoal-900 selection:bg-gold-400 selection:text-white min-h-[100svh] flex flex-col overflow-x-clip">
        <Navbar />
        <div className="flex-1 w-full">
          {children}
        </div>
        <Footer />
        <FloatingContact />
      </body>
    </html>
  );
}
