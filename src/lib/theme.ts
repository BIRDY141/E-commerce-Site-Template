import type { SeasonalEventTheme, StoreThemeConfig, ThemePalette } from '../types';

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

export const DEFAULT_THEME_CONFIG: StoreThemeConfig = {
  storeSubtitle: 'Homewear',
  logoUrl: '',
  logoIconStyle: 'crest',
  heroImage:
    'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/hero-flatlay.jpg',
  promoImage:
    'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-bows.jpg',
  aboutImage:
    'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/robe-three-piece.jpg',
  aboutText:
    'Started with a simple idea: the pieces you wear every morning and night deserve thoughtful fabrics, feminine details, and relaxed cuts that stay soft wash after wash.',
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
    bannerText: 'Happy Holidays · Festive Season Collection & Gift Picks',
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
    bannerText: 'Spooky Season · Cozy Autumn & Halloween Picks',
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
    description: 'Hanging fanoos lanterns, crescent moon accents, subtle gold stars, and warm royal-gold tones.',
    bannerText: 'رمضان كريم · Ramadan Kareem — Cozy Nights & Suhoor Sets',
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
    bannerText: 'عيد فطر مبارك · Eid al-Fitr Mubarak — Celebrate in Comfort',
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
    description: 'Festive hanging stars, crescent emblem, and warm desert-gold & olive accents.',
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
