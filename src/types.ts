export interface ProductColor {
  name: string;
  hex: string;
}

export interface Category {
  id: string;
  name: string;
  arabicName?: string;
  slug: string;
  description: string;
  image: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  arabicName?: string;
  categoryId: string;
  price: number;
  compareAtPrice?: number | null;
  description: string;
  fabric: string;
  sizes: string[];
  colors: ProductColor[];
  images: string[];
  inStock: boolean;
  featured: boolean;
  badge?: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

export type OrderStatus = 'new' | 'confirmed' | 'delivering' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  area: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export type SeasonalEventTheme =
  | 'none'
  | 'christmas'
  | 'halloween'
  | 'ramadan'
  | 'eid-fitr'
  | 'eid-adha';

export type LogoIconStyle = 'crest' | 'monogram' | 'bag' | 'heart' | 'star' | 'minimal';
export type FontPairing = 'editorial' | 'modern' | 'classic' | 'artisan';
export type RadiusStyle = 'sharp' | 'soft' | 'rounded';
export type HeroLayout = 'split' | 'centered' | 'banner';

export interface ThemePalette {
  primary: string;
  primaryHover: string;
  background: string;
  surface: string;
  accentLight: string;
  border: string;
  text: string;
  textMuted: string;
}

export interface DeliveryZone {
  name: string;
  fee: number;
}

export interface BrandHighlight {
  subtitle: string;
  title: string;
  description: string;
}

export interface StoreThemeConfig {
  storeSubtitle: string;
  logoUrl: string;
  logoIconStyle: LogoIconStyle;
  fontPairing: FontPairing;
  radiusStyle: RadiusStyle;
  heroLayout: HeroLayout;
  heroImage: string;
  heroCtaLabel: string;
  heroSecondaryCtaLabel: string;
  promoImage: string;
  promoEyebrow: string;
  promoTitle: string;
  promoDescription: string;
  promoButtonLabel: string;
  promoPriceCap: number;
  aboutImage: string;
  aboutText: string;
  aboutHighlights: BrandHighlight[];
  showAnnouncementBar: boolean;
  showTrustBar: boolean;
  trustBarItems: string[];
  showCollectionsOnHome: boolean;
  showPromoBanner: boolean;
  showSizeGuide: boolean;
  deliveryZones: DeliveryZone[];
  paymentMethodLabel: string;
  requireEgyptianPhone: boolean;
  requireWhatsappConfirm: boolean;
  tiktokUrl: string;
  facebookUrl: string;
  contactEmail: string;
  palette: ThemePalette;
  seasonalTheme: SeasonalEventTheme;
  showSeasonalBanner: boolean;
}

export interface StoreSettings {
  storeName: string;
  arabicName: string;
  tagline: string;
  subTagline: string;
  announcement: string;
  deliveryNote: string;
  deliveryFeeCairo: number;
  deliveryFeeGiza: number;
  freeDeliveryThreshold: number;
  currency: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappNumber: string;
  adminPin: string;
  theme: StoreThemeConfig;
}

export interface StoreDatabase {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  orders: Order[];
}
