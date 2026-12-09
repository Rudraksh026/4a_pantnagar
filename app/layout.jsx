import "./globals.css";

export const metadata = {
  title: {
    default: "4A Pantnagar – Alumni Alma Mater Advancement Association, GBPUAT",
    template: "%s | 4A Pantnagar",
  },
  description: "Connecting alumni of Govind Ballabh Pant University of Agriculture and Technology. Join the alumni network, stay updated with events, news, and campus resources.",
  keywords: ["GBPUAT", "Pantnagar", "Alumni", "Alumni Association", "4A", "Agriculture University"],
  authors: [{ name: "4A Pantnagar" }],
  creator: "4A Pantnagar",
  publisher: "4A Pantnagar",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://4apantnagar.org",
    siteName: "4A Pantnagar",
    title: "4A Pantnagar – Alumni Alma Mater Advancement Association",
    description: "Connecting alumni of Govind Ballabh Pant University of Agriculture and Technology.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "4A Pantnagar Alumni Association",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "4A Pantnagar",
    description: "Connecting alumni of Govind Ballabh Pant University of Agriculture and Technology.",
    images: ["/og-image.jpg"],
    creator: "@4apantnagar",
  },
  verification: {
    google: "google-site-verification-code",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "4A Pantnagar",
  alternateName: "Alumni Alma Mater Advancement Association",
  url: "https://4apantnagar.org",
  logo: "https://4apantnagar.org/logo.png",
  description: "Alumni Association of Govind Ballabh Pant University of Agriculture and Technology, connecting generations of Pantnagarians.",
  foundingDate: "1960",
  address: {
    "@type": "PostalAddress",
    streetAddress: "GBPUAT Campus",
    addressLocality: "Pantnagar",
    addressRegion: "Uttarakhand",
    postalCode: "263145",
    addressCountry: "IN",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-XXXXXXXXXX",
    contactType: "customer service",
    availableLanguage: ["English", "Hindi"],
  },
  sameAs: [
    "https://facebook.com/4apantnagar",
    "https://instagram.com/4apantnagar",
    "https://linkedin.com/company/4apantnagar",
    "https://youtube.com/@4apantnagar",
    "https://x.com/4apantnagar",
  ],
  alumniOf: {
    "@type": "EducationalOrganization",
    name: "G.B. Pant University of Agriculture & Technology",
    url: "https://gbpuat.ac.in",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}