import { useRef, useState } from 'react';
import { Check, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import type {
  FontPairing,
  HeroLayout,
  LogoIconStyle,
  RadiusStyle,
  SeasonalEventTheme,
  StoreSettings,
  ThemePalette,
} from '../../types';
import { api } from '../../lib/api';
import {
  FONT_PAIRINGS,
  PALETTE_PRESETS,
  RADIUS_VALUES,
  SEASONAL_THEMES,
  getEffectivePalette,
} from '../../lib/theme';
import { HawaaLogo } from '../HawaaLogo';

const ICON_STYLES: { id: LogoIconStyle; label: string }[] = [
  { id: 'monogram', label: 'Monogram' },
  { id: 'crest', label: 'Arabic Crest' },
  { id: 'bag', label: 'Shopping Bag' },
  { id: 'heart', label: 'Heart' },
  { id: 'star', label: 'Star' },
  { id: 'minimal', label: 'Minimal' },
];

const SEASONAL_ORDER: SeasonalEventTheme[] = [
  'none',
  'ramadan',
  'eid-fitr',
  'eid-adha',
  'christmas',
  'halloween',
];

const HERO_LAYOUTS: { id: HeroLayout; label: string; desc: string }[] = [
  { id: 'split', label: 'Split', desc: 'Text on left, photo on right' },
  { id: 'centered', label: 'Centered', desc: 'Centered headline above photo' },
  { id: 'banner', label: 'Full Banner', desc: 'Text overlaid on full-width hero' },
];

const PALETTE_FIELDS: { key: keyof ThemePalette; label: string }[] = [
  { key: 'primary', label: 'Primary Accent' },
  { key: 'primaryHover', label: 'Primary Hover' },
  { key: 'background', label: 'Page Background' },
  { key: 'surface', label: 'Section Surface' },
  { key: 'accentLight', label: 'Soft Tint / Pills' },
  { key: 'border', label: 'Borders' },
  { key: 'text', label: 'Main Text' },
  { key: 'textMuted', label: 'Secondary Text' },
];

interface ThemeSettingsPanelProps {
  draft: StoreSettings;
  saving: boolean;
  onChange: (next: StoreSettings) => void;
  onSave: (e: React.FormEvent) => void;
}

export function ThemeSettingsPanel({
  draft,
  saving,
  onChange,
  onSave,
}: ThemeSettingsPanelProps) {
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneFee, setNewZoneFee] = useState('65');

  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);
  const promoInputRef = useRef<HTMLInputElement>(null);
  const aboutInputRef = useRef<HTMLInputElement>(null);

  const theme = draft.theme;

  const updateTheme = (patch: Partial<StoreSettings['theme']>) => {
    onChange({
      ...draft,
      theme: {
        ...theme,
        ...patch,
      },
    });
  };

  const updatePalette = (patch: Partial<ThemePalette>) => {
    updateTheme({
      palette: {
        ...theme.palette,
        ...patch,
      },
    });
  };

  const handleImageUpload = async (
    field: 'logoUrl' | 'heroImage' | 'promoImage' | 'aboutImage',
    file: File | undefined,
  ) => {
    if (!file) return;
    setUploadingField(field);
    setUploadError('');
    try {
      const url = await api.uploadImage(file);
      updateTheme({ [field]: url });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const handleAddZone = () => {
    const trimmed = newZoneName.trim();
    if (!trimmed) return;
    updateTheme({
      deliveryZones: [...theme.deliveryZones, { name: trimmed, fee: Number(newZoneFee) || 0 }],
    });
    setNewZoneName('');
  };

  const previewPalette = getEffectivePalette(theme);

  return (
    <form onSubmit={onSave} className="space-y-6 max-w-4xl">
      {uploadError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {uploadError}
        </div>
      )}

      {/* 1. Seasonal & Event Theme Toggles */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
              Seasonal &amp; Event Themes
            </h2>
            <p className="text-xs text-[#876C72]">
              Toggle an occasion to add seasonal accents, animations, and festive logo touches.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#5C4347] cursor-pointer">
            <input
              type="checkbox"
              checked={theme.showSeasonalBanner}
              onChange={(e) => updateTheme({ showSeasonalBanner: e.target.checked })}
              className="w-4 h-4 accent-[#A65E6E]"
            />
            Show event greeting banner
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SEASONAL_ORDER.map((id) => {
            const meta = SEASONAL_THEMES[id];
            const active = theme.seasonalTheme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => updateTheme({ seasonalTheme: id })}
                className={`text-left rounded-xl border p-4 transition cursor-pointer flex flex-col justify-between gap-2 ${
                  active
                    ? 'border-[#A65E6E] bg-[#FCEEEF]/65 ring-1 ring-[#A65E6E]'
                    : 'border-[#EFE0E4] bg-white hover:border-[#D7AEBA]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#3F2B2F]">{meta.name}</span>
                    {meta.arabicLabel && (
                      <span className="font-arabic text-sm text-[#9A5262]">{meta.arabicLabel}</span>
                    )}
                  </div>
                  {active && (
                    <span className="w-5 h-5 rounded-full bg-[#A65E6E] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#785C62] leading-relaxed">{meta.description}</p>
                {meta.bannerBg && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: meta.bannerBg }}
                    />
                    {meta.accentOverride?.primary && (
                      <span
                        className="w-4 h-4 rounded-full border border-black/10"
                        style={{ backgroundColor: meta.accentOverride.primary }}
                      />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Store Identity & Logo */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            Store Identity &amp; Logo
          </h2>
          <p className="text-xs text-[#876C72]">
            Rename your brand, pick an emblem style, or upload your own logo.
          </p>
        </div>

        <div
          className="rounded-xl border p-5 flex flex-wrap items-center justify-between gap-4"
          style={{
            backgroundColor: previewPalette.surface,
            borderColor: previewPalette.border,
            ['--brand-primary' as string]: previewPalette.primary,
            ['--brand-accent-light' as string]: previewPalette.accentLight,
            ['--brand-border' as string]: previewPalette.border,
            ['--brand-text' as string]: previewPalette.text,
          }}
        >
          <HawaaLogo
            size="md"
            storeName={draft.storeName}
            arabicName={draft.arabicName}
            subtitle={theme.storeSubtitle}
            logoUrl={theme.logoUrl}
            iconStyle={theme.logoIconStyle}
            seasonalTheme={theme.seasonalTheme}
          />
          <span
            className="px-4 py-2 text-xs font-semibold text-white"
            style={{
              backgroundColor: previewPalette.primary,
              borderRadius: RADIUS_VALUES[theme.radiusStyle].button,
            }}
          >
            Button Preview
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">Store Name</label>
            <input
              value={draft.storeName}
              onChange={(e) => onChange({ ...draft, storeName: e.target.value })}
              placeholder="Your Brand"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">
              Subtitle / Niche
            </label>
            <input
              value={theme.storeSubtitle}
              onChange={(e) => updateTheme({ storeSubtitle: e.target.value })}
              placeholder="Online Store, Skincare, Fashion..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">
              Arabic / Secondary Name (Optional)
            </label>
            <input
              dir="rtl"
              value={draft.arabicName}
              onChange={(e) => onChange({ ...draft, arabicName: e.target.value })}
              placeholder="متجرك"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm font-arabic focus:outline-none focus:border-[#A65E6E]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#664D52]">Built-in Icon Style</label>
            <div className="flex flex-wrap gap-2">
              {ICON_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => updateTheme({ logoIconStyle: style.id, logoUrl: '' })}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                    !theme.logoUrl && theme.logoIconStyle === style.id
                      ? 'bg-[#A65E6E] border-[#A65E6E] text-white'
                      : 'bg-white border-[#E8D5DA] text-[#664D52] hover:border-[#CFA0AC]'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#664D52]">
              Or Upload Custom Logo Image
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                disabled={uploadingField === 'logoUrl'}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#FCEEEF] hover:bg-[#F7DFE5] border border-[#EBCAD2] text-xs font-medium text-[#8F4D5C] cursor-pointer"
              >
                {uploadingField === 'logoUrl' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                Upload Logo
              </button>
              {theme.logoUrl && (
                <button
                  type="button"
                  onClick={() => updateTheme({ logoUrl: '' })}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E8D5DA] hover:bg-red-50 text-xs text-[#7A5E64] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload('logoUrl', e.target.files?.[0])}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Typography, Corners & Hero Layout */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            Typography &amp; Layout Style
          </h2>
          <p className="text-xs text-[#876C72]">
            Control the fonts, button/card roundness, and hero layout across the entire site.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-[#664D52]">Font Pairing</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(Object.keys(FONT_PAIRINGS) as FontPairing[]).map((key) => {
              const item = FONT_PAIRINGS[key];
              const active = theme.fontPairing === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateTheme({ fontPairing: key })}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? 'border-[#A65E6E] bg-[#FCEEEF]/60'
                      : 'border-[#EFE0E4] bg-white hover:border-[#D7AEBA]'
                  }`}
                >
                  <p className="text-base font-semibold text-[#3F2B2F]" style={{ fontFamily: item.display }}>
                    {item.name}
                  </p>
                  <p className="text-[11px] text-[#8D7177] mt-0.5">{item.sample}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#664D52]">Corner Roundness</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(RADIUS_VALUES) as RadiusStyle[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateTheme({ radiusStyle: key })}
                  className={`py-2.5 px-3 border text-xs font-medium transition cursor-pointer ${
                    theme.radiusStyle === key
                      ? 'bg-[#A65E6E] border-[#A65E6E] text-white'
                      : 'bg-white border-[#E8D5DA] text-[#664D52]'
                  }`}
                  style={{ borderRadius: RADIUS_VALUES[key].button }}
                >
                  {RADIUS_VALUES[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#664D52]">Hero Layout</label>
            <div className="grid grid-cols-3 gap-2">
              {HERO_LAYOUTS.map((layout) => (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => updateTheme({ heroLayout: layout.id })}
                  className={`p-2.5 rounded-lg border text-left transition cursor-pointer ${
                    theme.heroLayout === layout.id
                      ? 'border-[#A65E6E] bg-[#FCEEEF]/60'
                      : 'border-[#EFE0E4] bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#3F2B2F]">{layout.label}</p>
                  <p className="text-[10px] text-[#8D7177] leading-tight mt-0.5">{layout.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">
              Hero Primary Button Text
            </label>
            <input
              value={theme.heroCtaLabel}
              onChange={(e) => updateTheme({ heroCtaLabel: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E8D5DA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">
              Hero Secondary Button Text
            </label>
            <input
              value={theme.heroSecondaryCtaLabel}
              onChange={(e) => updateTheme({ heroSecondaryCtaLabel: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E8D5DA] text-sm"
            />
          </div>
        </div>
      </section>

      {/* 4. Color Palette */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">Color Palette</h2>
          <p className="text-xs text-[#876C72]">
            Pick a preset or fine-tune any individual brand color.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {PALETTE_PRESETS.map((preset) => {
            const active =
              theme.palette.primary.toLowerCase() === preset.palette.primary.toLowerCase() &&
              theme.palette.surface.toLowerCase() === preset.palette.surface.toLowerCase();
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => updateTheme({ palette: { ...preset.palette } })}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'border-[#A65E6E] bg-[#FCEEEF]/50'
                    : 'border-[#EFE0E4] bg-white hover:border-[#D7AEBA]'
                }`}
              >
                <span className="text-xs font-semibold text-[#3F2B2F]">{preset.name}</span>
                <div className="flex items-center -space-x-1">
                  <span
                    className="w-4 h-4 rounded-full border border-white shadow-2xs"
                    style={{ backgroundColor: preset.palette.primary }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-white shadow-2xs"
                    style={{ backgroundColor: preset.palette.surface }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-white shadow-2xs"
                    style={{ backgroundColor: preset.palette.text }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {PALETTE_FIELDS.map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center gap-2.5 p-2.5 rounded-lg border border-[#EFE0E4] bg-[#FFFCFA] cursor-pointer"
            >
              <input
                type="color"
                value={theme.palette[key]}
                onChange={(e) => updatePalette({ [key]: e.target.value })}
                className="w-8 h-8 rounded border border-[#E8D5DA] p-0.5 bg-white cursor-pointer shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#3F2B2F] truncate">{label}</p>
                <p className="text-[10px] text-[#8D7177] uppercase">{theme.palette[key]}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* 5. Homepage Sections, Trust Bar & Promo Banner */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            Sections &amp; Promo Banner
          </h2>
          <p className="text-xs text-[#876C72]">
            Show or hide sections and edit the text shown on your homepage.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-medium text-[#4A3438]">
          {[
            { key: 'showAnnouncementBar', label: 'Announcement Bar' },
            { key: 'showTrustBar', label: 'Service / Trust Strip' },
            { key: 'showCollectionsOnHome', label: 'Collections Grid' },
            { key: 'showPromoBanner', label: 'Promo Banner' },
            { key: 'showSizeGuide', label: 'About Page Size Guide' },
          ].map(({ key, label }) => (
            <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(theme[key as keyof typeof theme])}
                onChange={(e) => updateTheme({ [key]: e.target.checked })}
                className="w-4 h-4 accent-[#A65E6E]"
              />
              {label}
            </label>
          ))}
        </div>

        {theme.showTrustBar && (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#664D52]">
              Service / Trust Bar (4 Perks)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((idx) => (
                <input
                  key={idx}
                  value={theme.trustBarItems[idx] || ''}
                  onChange={(e) => {
                    const next = [...theme.trustBarItems];
                    next[idx] = e.target.value;
                    updateTheme({ trustBarItems: next });
                  }}
                  placeholder={`Perk ${idx + 1}`}
                  className="px-3.5 py-2 rounded-lg border border-[#E8D5DA] text-xs"
                />
              ))}
            </div>
          </div>
        )}

        {theme.showPromoBanner && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#F4E6EA]">
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1">Promo Eyebrow</label>
              <input
                value={theme.promoEyebrow}
                onChange={(e) => updateTheme({ promoEyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1">Promo Title</label>
              <input
                value={theme.promoTitle}
                onChange={(e) => updateTheme({ promoTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#664D52] mb-1">
                Promo Description
              </label>
              <input
                value={theme.promoDescription}
                onChange={(e) => updateTheme({ promoDescription: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1">Button Label</label>
              <input
                value={theme.promoButtonLabel}
                onChange={(e) => updateTheme({ promoButtonLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1">
                Price Filter Cap ({draft.currency}) — 0 to disable
              </label>
              <input
                type="number"
                min="0"
                value={theme.promoPriceCap}
                onChange={(e) => updateTheme({ promoPriceCap: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
              />
            </div>
          </div>
        )}
      </section>

      {/* 6. Storefront Photos & About Page Content */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            Photos &amp; About Page
          </h2>
          <p className="text-xs text-[#876C72]">
            Upload your own storefront banners and customize your brand highlights.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(
            [
              { key: 'heroImage', label: 'Hero Photo', ref: heroInputRef },
              { key: 'promoImage', label: 'Promo Banner Photo', ref: promoInputRef },
              { key: 'aboutImage', label: 'About Page Photo', ref: aboutInputRef },
            ] as const
          ).map(({ key, label, ref }) => (
            <div key={key} className="space-y-2">
              <label className="block text-xs font-medium text-[#664D52]">{label}</label>
              <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#E8D5DA] bg-[#F9F3F0]">
                <img src={theme[key]} alt={label} className="w-full h-full object-cover" />
              </div>
              <button
                type="button"
                onClick={() => ref.current?.click()}
                disabled={uploadingField === key}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#FCEEEF] hover:bg-[#F7DFE5] border border-[#EBCAD2] text-xs font-medium text-[#8F4D5C] cursor-pointer"
              >
                {uploadingField === key ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                Upload Photo
              </button>
              <input
                ref={ref}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(key, e.target.files?.[0])}
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#664D52] mb-1.5">
            About Page Story
          </label>
          <textarea
            rows={3}
            value={theme.aboutText}
            onChange={(e) => updateTheme({ aboutText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
          />
        </div>

        <div className="space-y-2.5">
          <label className="block text-xs font-medium text-[#664D52]">
            About Page Highlights (3 Feature Cards)
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {theme.aboutHighlights.slice(0, 3).map((hl, idx) => (
              <div key={idx} className="p-3 rounded-lg border border-[#EFE0E4] space-y-2 bg-[#FFFCFA]">
                <input
                  value={hl.subtitle}
                  onChange={(e) => {
                    const next = [...theme.aboutHighlights];
                    next[idx] = { ...next[idx], subtitle: e.target.value };
                    updateTheme({ aboutHighlights: next });
                  }}
                  placeholder="Small label"
                  className="w-full px-2.5 py-1.5 rounded border border-[#E8D5DA] bg-white text-[11px]"
                />
                <input
                  value={hl.title}
                  onChange={(e) => {
                    const next = [...theme.aboutHighlights];
                    next[idx] = { ...next[idx], title: e.target.value };
                    updateTheme({ aboutHighlights: next });
                  }}
                  placeholder="Card Title"
                  className="w-full px-2.5 py-1.5 rounded border border-[#E8D5DA] bg-white text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  value={hl.description}
                  onChange={(e) => {
                    const next = [...theme.aboutHighlights];
                    next[idx] = { ...next[idx], description: e.target.value };
                    updateTheme({ aboutHighlights: next });
                  }}
                  placeholder="Short description..."
                  className="w-full px-2.5 py-1.5 rounded border border-[#E8D5DA] bg-white text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Delivery Zones, Checkout Rules & Social Links */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            Delivery Zones, Checkout &amp; Socials
          </h2>
          <p className="text-xs text-[#876C72]">
            Configure your cities/shipping fees, phone validation, WhatsApp rule, and extra social
            channels.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-[#664D52]">
            Delivery Cities / Zones ({draft.currency})
          </label>
          <div className="space-y-2">
            {theme.deliveryZones.map((zone, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  value={zone.name}
                  onChange={(e) => {
                    const next = [...theme.deliveryZones];
                    next[idx] = { ...next[idx], name: e.target.value };
                    updateTheme({ deliveryZones: next });
                  }}
                  className="flex-1 px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
                />
                <input
                  type="number"
                  min="0"
                  value={zone.fee}
                  onChange={(e) => {
                    const next = [...theme.deliveryZones];
                    next[idx] = { ...next[idx], fee: Number(e.target.value) };
                    updateTheme({ deliveryZones: next });
                  }}
                  className="w-24 px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
                />
                {theme.deliveryZones.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateTheme({
                        deliveryZones: theme.deliveryZones.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 rounded-lg border border-[#E8D5DA] hover:bg-red-50 text-[#7A5E64] hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              value={newZoneName}
              onChange={(e) => setNewZoneName(e.target.value)}
              placeholder="Add city / zone (e.g. Alexandria, Delta)..."
              className="flex-1 px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
            />
            <input
              type="number"
              min="0"
              value={newZoneFee}
              onChange={(e) => setNewZoneFee(e.target.value)}
              placeholder="Fee"
              className="w-24 px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
            />
            <button
              type="button"
              onClick={handleAddZone}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#FCEEEF] border border-[#EBCAD2] text-xs font-medium text-[#8F4D5C] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">
              Payment Method Label
            </label>
            <input
              value={theme.paymentMethodLabel}
              onChange={(e) => updateTheme({ paymentMethodLabel: e.target.value })}
              placeholder="Cash on Delivery"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E8D5DA] text-sm"
            />
          </div>

          <div className="flex flex-col justify-end gap-2 pb-1 text-xs font-medium text-[#4A3438]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={theme.requireEgyptianPhone}
                onChange={(e) => updateTheme({ requireEgyptianPhone: e.target.checked })}
                className="w-4 h-4 accent-[#A65E6E]"
              />
              Enforce Egyptian mobile format (010/011/012/015)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={theme.requireWhatsappConfirm}
                onChange={(e) => updateTheme({ requireWhatsappConfirm: e.target.checked })}
                className="w-4 h-4 accent-[#A65E6E]"
              />
              Require WhatsApp confirmation after checkout
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#F4E6EA]">
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1">
              Contact Email (Optional)
            </label>
            <input
              type="email"
              value={theme.contactEmail}
              onChange={(e) => updateTheme({ contactEmail: e.target.value })}
              placeholder="hello@yourstore.com"
              className="w-full px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1">
              TikTok URL (Optional)
            </label>
            <input
              value={theme.tiktokUrl}
              onChange={(e) => updateTheme({ tiktokUrl: e.target.value })}
              placeholder="https://tiktok.com/@..."
              className="w-full px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1">
              Facebook URL (Optional)
            </label>
            <input
              value={theme.facebookUrl}
              onChange={(e) => updateTheme({ facebookUrl: e.target.value })}
              placeholder="https://facebook.com/..."
              className="w-full px-3 py-2 rounded-lg border border-[#E8D5DA] text-xs"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || Boolean(uploadingField)}
          className="px-7 py-3 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
        >
          {saving ? 'Saving Store Builder...' : 'Save All Customizations'}
        </button>
      </div>
    </form>
  );
}
