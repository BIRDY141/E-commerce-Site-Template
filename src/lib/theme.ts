import type {
  FontPairing,
  RadiusStyle,
  SeasonalEventTheme,
  StoreThemeConfig,
  ThemePalette,
} from '../types';

export const DEFAULT_PALETTE: ThemePalette = {
  primary: '#A65E6E',
  primaryHover: '#8F4D5C',
  background: '#FFFCFA',
  surface: '#FDF5F6',
  accentLight: '#FCEEEF',
  border: '#EFE0E4',
  text: '#3F2B2F',
  textMuted: '#6E5359',
};

export const FONT_PAIRINGS: Record<
  FontPairing,
  { name: string; display: string; body: string; sample: string }
> = {
  editorial: {
    name: 'Editorial Serif',
    display: "'Cormorant Garamond', Georgia, serif",
    body: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    sample: 'Cormorant + DM Sans',
  },
  modern: {
    name: 'Modern Minimal',
    display: "'Plus Jakarta Sans', -apple-system, sans-serif",
    body: "'DM Sans', -apple-system, sans-serif",
    sample: 'Jakarta + DM Sans',
  },
  classic: {
    name: 'Classic Boutique',
    display: "'Playfair Display', Georgia, serif",
    body: "'DM Sans', -apple-system, sans-serif",
    sample: 'Playfair + DM Sans',
  },
  artisan: {
    name: 'Warm Artisan',
    display: "'Fraunces', Georgia, serif",
    body: "'DM Sans', -apple-system, sans-serif",
    sample: 'Fraunces + DM Sans',
  },
};

export const RADIUS_VALUES: Record<RadiusStyle, { label: string; card: string; button: string }> = {
  sharp: { label: 'Sharp', card: '2px', button: '2px' },
  soft: { label: 'Soft', card: '12px', button: '8px' },
  rounded: { label: 'Rounded', card: '22px', button: '999px' },
};

export const DEFAULT_THEME_CONFIG: StoreThemeConfig = {
  storeSubtitle: 'Online Store',
  logoUrl: '',
  logoIconStyle: 'monogram',
  fontPairing: 'editorial',
  radiusStyle: 'soft',
  heroLayout: 'split',
  heroImage: '/placeholders/hero.svg',
  heroCtaLabel: 'Shop Collection',
  heroSecondaryCtaLabel: 'Browse Categories',
  promoImage: '/placeholders/collection.svg',
  promoEyebrow: 'Featured Offer',
  promoTitle: 'Everyday Picks Under 500',
  promoDescription:
    'Highlight your best-value collection, seasonal bundle, or special discount here.',
  promoButtonLabel: 'Shop Offer',
  promoPriceCap: 500,
  aboutImage: '/placeholders/about.svg',
  aboutText:
    'Share your brand story here — what inspired your store, the quality behind your products, and what customers can expect from every order.',
  aboutHighlights: [
    {
      subtitle: 'Highlight 01',
      title: 'Quality Materials',
      description: 'Describe your craftsmanship, ingredients, or fabrics in one or two sentences.',
    },
    {
      subtitle: 'Highlight 02',
      title: 'Fast Local Delivery',
      description: 'Explain your shipping timeline and packaging care for every customer order.',
    },
    {
      subtitle: 'Highlight 03',
      title: 'Easy Support',
      description: 'Let shoppers know how to reach you on WhatsApp or Instagram with questions.',
    },
  ],
  showAnnouncementBar: true,
  showTrustBar: true,
  trustBarItems: [
    'Fast Local Delivery',
    'Cash on Delivery',
    '2–3 Working Days',
    'Easy Exchange Support',
  ],
  showCollectionsOnHome: true,
  showPromoBanner: true,
  showSizeGuide: false,
  deliveryZones: [
    { name: 'Cairo', fee: 65 },
    { name: 'Giza', fee: 65 },
    { name: 'Alexandria', fee: 85 },
  ],
  paymentMethodLabel: 'Cash on Delivery',
  requireEgyptianPhone: true,
  requireWhatsappConfirm: true,
  tiktokUrl: '',
  facebookUrl: '',
  contactEmail: '',
  palette: DEFAULT_PALETTE,
  seasonalTheme: 'none',
  showSeasonalBanner: true,
};

export interface PalettePreset {
  id: string;
  name: string;
  palette: ThemePalette;
}

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'blush-rose',
    name: 'Blush Rose',
    palette: DEFAULT_PALETTE,
  },
  {
    id: 'sage-linen',
    name: 'Sage & Linen',
    palette: {
      primary: '#5C7A67',
      primaryHover: '#496353',
      background: '#FCFBF8',
      surface: '#F4F6F2',
      accentLight: '#EAF0EA',
      border: '#DFE5DD',
      text: '#2B362F',
      textMuted: '#5D6B62',
    },
  },
  {
    id: 'mocha-cream',
    name: 'Mocha Minimal',
    palette: {
      primary: '#8B624C',
      primaryHover: '#734F3C',
      background: '#FDFAF7',
      surface: '#F7F1EB',
      accentLight: '#F1E6DC',
      border: '#E7DCD2',
      text: '#36271F',
      textMuted: '#6D584D',
    },
  },
  {
    id: 'lavender-mist',
    name: 'Lavender Mist',
    palette: {
      primary: '#7E6599',
      primaryHover: '#685182',
      background: '#FDFBFF',
      surface: '#F6F2FA',
      accentLight: '#EFE8F7',
      border: '#E5DCEB',
      text: '#32283D',
      textMuted: '#665A73',
    },
  },
  {
    id: 'terracotta',
    name: 'Terracotta Sand',
    palette: {
      primary: '#B55D47',
      primaryHover: '#994B38',
      background: '#FFFBF8',
      surface: '#FAF1EC',
      accentLight: '#F6E5DC',
      border: '#ECDAD0',
      text: '#3D2722',
      textMuted: '#735750',
    },
  },
  {
    id: 'midnight-noir',
    name: 'Editorial Noir',
    palette: {
      primary: '#232326',
      primaryHover: '#0F0F11',
      background: '#FFFFFF',
      surface: '#F6F6F7',
      accentLight: '#EFEFF1',
      border: '#E4E4E7',
      text: '#18181B',
      textMuted: '#63636B',
    },
  },
];

export interface SeasonalThemeMeta {
  id: SeasonalEventTheme;
  name: string;
  arabicLabel: string;
  description: string;
  bannerText: string;
  bannerBg: string;
  bannerTextColor: string;
  accentOverride?: Partial<ThemePalette>;
}

export const SEASONAL_THEMES: Record<SeasonalEventTheme, SeasonalThemeMeta> = {
  none: {
    id: 'none',
    name: 'Default Store',
    arabicLabel: 'الافتراضي',
    description: 'Uses your custom brand color palette with no seasonal overlay.',
    bannerText: '',
    bannerBg: '',
    bannerTextColor: '',
  },
  christmas: {
    id: 'christmas',
    name: 'Christmas',
    arabicLabel: 'الكريسماس',
    description: 'Adds a Santa hat to your logo, gentle snowfall, and festive pine & crimson accents.',
    bannerText: 'Happy Holidays · Festive Season Offers & Gift Picks',
    bannerBg: '#1F4A38',
    bannerTextColor: '#FFF9F0',
    accentOverride: {
      primary: '#9E2A3B',
      primaryHover: '#821F2E',
      surface: '#FBF4F4',
      accentLight: '#F7E7E9',
      border: '#E8D4D7',
    },
  },
  halloween: {
    id: 'halloween',
    name: 'Halloween',
    arabicLabel: 'هالوين',
    description: 'Adds a witch hat to your logo, subtle floating bats, and warm autumn-plum accents.',
    bannerText: 'Spooky Season · Limited Autumn & Halloween Picks',
    bannerBg: '#2D1E38',
    bannerTextColor: '#FFE8D1',
    accentOverride: {
      primary: '#C2592B',
      primaryHover: '#A3471F',
      surface: '#FAF4F0',
      accentLight: '#F6E8DE',
      border: '#E7D8CE',
    },
  },
  ramadan: {
    id: 'ramadan',
    name: 'Ramadan',
    arabicLabel: 'رمضان كريم',
    description: 'Hanging fanoos lanterns, crescent moon accents, and warm royal-gold tones.',
    bannerText: 'رمضان كريم · Ramadan Kareem — Special Seasonal Collection',
    bannerBg: '#1B2A4A',
    bannerTextColor: '#F5DFB0',
    accentOverride: {
      primary: '#9E7834',
      primaryHover: '#826026',
      surface: '#FBF8F1',
      accentLight: '#F5ECDA',
      border: '#E8DEC7',
    },
  },
  'eid-fitr': {
    id: 'eid-fitr',
    name: 'Eid al-Fitr',
    arabicLabel: 'عيد الفطر',
    description: 'Celebratory crescent & gold confetti accents with soft emerald and champagne-gold styling.',
    bannerText: 'عيد فطر مبارك · Eid al-Fitr Mubarak — Celebrate in Style',
    bannerBg: '#1C5446',
    bannerTextColor: '#F9E8C2',
    accentOverride: {
      primary: '#236B58',
      primaryHover: '#1A5445',
      surface: '#F5FAF7',
      accentLight: '#E5F2EC',
      border: '#D5E6DE',
    },
  },
  'eid-adha': {
    id: 'eid-adha',
    name: 'Eid al-Adha',
    arabicLabel: 'عيد الأضحى',
    description: 'Festive hanging lanterns, crescent emblem, and warm desert-gold & olive accents.',
    bannerText: 'عيد أضحى مبارك · Eid al-Adha Mubarak — Wishing You Joy & Peace',
    bannerBg: '#5C4028',
    bannerTextColor: '#FBEBD2',
    accentOverride: {
      primary: '#9E6E3B',
      primaryHover: '#82572B',
      surface: '#FBF7F2',
      accentLight: '#F4EAE0',
      border: '#E6D9CA',
    },
  },
};

export function mergeThemeConfig(partial?: Partial<StoreThemeConfig> | null): StoreThemeConfig {
  const safe = partial && typeof partial === 'object' ? partial : {};
  return {
    ...DEFAULT_THEME_CONFIG,
    ...safe,
    palette: {
      ...DEFAULT_PALETTE,
      ...(safe.palette || {}),
    },
    aboutHighlights:
      Array.isArray(safe.aboutHighlights) && safe.aboutHighlights.length > 0
        ? safe.aboutHighlights
        : DEFAULT_THEME_CONFIG.aboutHighlights,
    trustBarItems:
      Array.isArray(safe.trustBarItems) && safe.trustBarItems.length > 0
        ? safe.trustBarItems
        : DEFAULT_THEME_CONFIG.trustBarItems,
    deliveryZones:
      Array.isArray(safe.deliveryZones) && safe.deliveryZones.length > 0
        ? safe.deliveryZones
        : DEFAULT_THEME_CONFIG.deliveryZones,
  };
}

export function getEffectivePalette(theme: StoreThemeConfig): ThemePalette {
  const seasonal = SEASONAL_THEMES[theme.seasonalTheme || 'none'];
  if (!seasonal?.accentOverride) return theme.palette;
  return {
    ...theme.palette,
    ...seasonal.accentOverride,
  };
}
