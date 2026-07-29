export type TemplateFormat = 
  | 'Canva Website' 
  | 'Canva Landing Page' 
  | 'Canva Portofolio' 
  | 'Canva Link-in-Bio'
  | 'Canva Presentation';

export type TemplateBadge = 'BESTSELLER' | 'NEW' | 'HOT' | 'PROMO' | 'FREE' | 'FEATURED';

export type TemplateLicense = 'Komersial' | 'Personal';

export interface Template {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  categoryId: string;
  format: TemplateFormat;
  price: number; // in IDR, 0 = Gratis
  originalPrice: number;
  rating: number; // e.g. 4.9
  reviewCount: number;
  salesCount: number;
  badge?: TemplateBadge;
  thumbnail: string;
  gallery: string[];
  features: string[];
  industries: string[];
  pagesCount: number;
  colorPalette?: string[];
  canvaUrl?: string; // link to access Canva template
  sociabuzzUrl?: string; // link payment via Sociabuzz
  demoPreviewUrl?: string;
  tags: string[];
  license: TemplateLicense;
  isPublished: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  count?: number;
}

export interface FilterState {
  search: string;
  categoryId: string;
  format: string;
  minPrice: number;
  maxPrice: number;
  sortBy: 'popular' | 'newest' | 'price_low' | 'price_high' | 'rating';
  isFreeOnly: boolean;
  isBestsellerOnly: boolean;
  selectedTag: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceType: 'presales' | 'template_help' | 'custom_website' | 'other';
  templateTitle?: string;
  message: string;
  status: 'Unread' | 'Replied' | 'Closed';
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  type: 'view_product' | 'search' | 'buy_click' | 'share' | 'wishlist_toggle' | 'contact_submit';
  targetTitle?: string;
  details?: string;
  timestamp: string;
}

export interface SeoConfig {
  siteTitle: string;
  siteDescription: string;
  keywords: string;
  ogImage: string;
  authorName: string;
  whatsappNumber: string;
  instagramUrl: string;
  tikTokUrl: string;
  telegramUrl: string;
}
