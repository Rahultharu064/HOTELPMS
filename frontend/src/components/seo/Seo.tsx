import { useEffect } from 'react';

const SITE_NAME = 'Itahari Namuna Hotel';

const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const setCanonical = (url: string) => {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
};

export interface SeoProps {
  title?: string;
  description?: string;
  /** Relative or absolute canonical URL. Relative paths are resolved against the site origin. */
  canonical?: string;
  image?: string;
  /** Open Graph object type, e.g. "website" or "hotel". */
  type?: string;
  /** JSON-LD structured data (schema.org). */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

/**
 * Client-side SEO head manager. Sets document title, meta description,
 * Open Graph / Twitter tags, canonical link, and JSON-LD structured data.
 * No external dependency (react-helmet) required.
 */
const Seo = ({ title, description, canonical, image, type = 'website', jsonLd }: SeoProps) => {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
    document.title = fullTitle;
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:type', type);
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:card', image ? 'summary_large_image' : 'summary');

    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
      setMetaTag('name', 'twitter:description', description);
    }

    if (image) {
      setMetaTag('property', 'og:image', image);
      setMetaTag('name', 'twitter:image', image);
    }

    if (canonical) {
      const url = canonical.startsWith('http') ? canonical : `${window.location.origin}${canonical}`;
      setCanonical(url);
      setMetaTag('property', 'og:url', url);
    }
  }, [title, description, canonical, image, type]);

  useEffect(() => {
    if (!jsonLd) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.seo = 'jsonld';
    script.text = JSON.stringify(jsonLd);
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [jsonLd]);

  return null;
};

export default Seo;
