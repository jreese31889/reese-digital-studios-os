import { Helmet } from 'react-helmet-async';
import { useSettings } from '../context/SettingsContext';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
}

export default function SEO({ title, description, canonical }: SEOProps) {
  const { settings } = useSettings();
  
  const siteTitle = title || `${settings.agency_name} | Marketing & AI Automation for Roofing Companies`;
  const siteDescription = description || `York, PA-based, Black-owned, family-operated marketing and AI automation agency for roofing companies. We build growth systems that help you capture more leads and book more estimates.`;
  const siteUrl = window.location.origin;
  const siteCanonical = canonical || window.location.href;

  return (
    <Helmet>
      <title>{siteTitle}</title>
      <meta name="description" content={siteDescription} />
      <link rel="canonical" href={siteCanonical} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={siteUrl} />
      <meta property="og:title" content={siteTitle} />
      <meta property="og:description" content={siteDescription} />
      <meta property="og:image" content={`${siteUrl}/og-image.jpg`} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={siteUrl} />
      <meta property="twitter:title" content={siteTitle} />
      <meta property="twitter:description" content={siteDescription} />
      <meta property="twitter:image" content={`${siteUrl}/og-image.jpg`} />
    </Helmet>
  );
}
