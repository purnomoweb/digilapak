import { AnalyticsEvent, SeoConfig, Template } from '../types';

const STORAGE_KEYS = {
  TEMPLATES: 'canvacraft_templates_v1',
  CATEGORIES: 'canvacraft_categories_v1',
  MESSAGES: 'canvacraft_messages_v1',
  ANALYTICS: 'canvacraft_analytics_v1',
  WISHLIST: 'canvacraft_wishlist_v1',
  SEO: 'canvacraft_seo_v1',
};

// Analytics Helper
export function logAnalyticsEvent(event: Omit<AnalyticsEvent, 'id' | 'timestamp'>) {
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.ANALYTICS);
    const events: AnalyticsEvent[] = existingStr ? JSON.parse(existingStr) : [];
    
    const newEvent: AnalyticsEvent = {
      ...event,
      id: 'evt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
    };
    
    events.unshift(newEvent);
    // Keep max 200 events
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(events.slice(0, 200)));
  } catch (err) {
    console.error('Failed to log analytics:', err);
  }
}

export function getAnalyticsEvents(): AnalyticsEvent[] {
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.ANALYTICS);
    return existingStr ? JSON.parse(existingStr) : [];
  } catch {
    return [];
  }
}

// JSON-LD Generator
export function generateProductJsonLd(template: Template, config: SeoConfig) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': template.title,
    'image': [template.thumbnail, ...template.gallery],
    'description': template.summary,
    'sku': template.id,
    'brand': {
      '@type': 'Brand',
      'name': 'Digilapak'
    },
    'offers': {
      '@type': 'Offer',
      'url': window.location.origin + '?product=' + template.id,
      'priceCurrency': 'IDR',
      'price': template.price,
      'priceValidUntil': '2027-12-31',
      'itemCondition': 'https://schema.org/NewCondition',
      'availability': 'https://schema.org/InStock',
      'seller': {
        '@type': 'Organization',
        'name': config.authorName
      }
    },
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': template.rating,
      'reviewCount': template.reviewCount || 10
    }
  };
}

export function generateWebsiteJsonLd(config: SeoConfig) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': config.siteTitle,
    'description': config.siteDescription,
    'url': window.location.origin,
    'potentialAction': {
      '@type': 'SearchAction',
      'target': {
        '@type': 'EntryPoint',
        'urlTemplate': window.location.origin + '/?search={search_term_string}'
      },
      'query-input': 'required name=search_term_string'
    }
  };
}

export interface MetaTagsOptions {
  title: string;
  description: string;
  keywords: string;
  ogImage?: string;
  ogType?: 'website' | 'product' | 'article';
  canonicalUrl?: string;
  jsonLd?: object;
  authorName?: string;
}

export function updateMetaTags(options: MetaTagsOptions) {
  if (typeof document === 'undefined') return;

  // Document Title
  document.title = options.title;

  const setMeta = (nameOrProperty: string, content: string, isProperty = false) => {
    if (!content) return;
    const selector = isProperty ? `meta[property="${nameOrProperty}"]` : `meta[name="${nameOrProperty}"]`;
    let el = document.querySelector(selector) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      if (isProperty) {
        el.setAttribute('property', nameOrProperty);
      } else {
        el.setAttribute('name', nameOrProperty);
      }
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  // Standard Meta Tags
  setMeta('description', options.description);
  setMeta('keywords', options.keywords);
  if (options.authorName) {
    setMeta('author', options.authorName);
  }

  // Open Graph Meta Tags
  setMeta('og:title', options.title, true);
  setMeta('og:description', options.description, true);
  setMeta('og:site_name', 'Digilapak Studio', true);
  if (options.ogImage) setMeta('og:image', options.ogImage, true);
  if (options.ogType) setMeta('og:type', options.ogType, true);
  if (options.canonicalUrl) setMeta('og:url', options.canonicalUrl, true);

  // Twitter Card Meta Tags
  setMeta('twitter:card', 'summary_large_image');
  setMeta('twitter:title', options.title);
  setMeta('twitter:description', options.description);
  if (options.ogImage) setMeta('twitter:image', options.ogImage);

  // Canonical Link
  if (options.canonicalUrl) {
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', options.canonicalUrl);
  }

  // JSON-LD Structured Data
  if (options.jsonLd) {
    let script = document.querySelector('script#json-ld-seo') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'json-ld-seo';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(options.jsonLd);
  }
}

export function formatRupiah(amount: number): string {
  if (amount === 0) return 'GRATIS';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
