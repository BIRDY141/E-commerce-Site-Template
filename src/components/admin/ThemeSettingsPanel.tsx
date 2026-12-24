import { useRef, useState } from 'react';
import { Check, Loader2, Trash2, Upload } from 'lucide-react';
import type {
  LogoIconStyle,
  SeasonalEventTheme,
  StoreSettings,
  ThemePalette,
} from '../../types';
import { api } from '../../lib/api';
import {
  PALETTE_PRESETS,
  SEASONAL_THEMES,
  getEffectivePalette,
} from '../../lib/theme';
import { HawaaLogo } from '../HawaaLogo';

const ICON_STYLES: { id: LogoIconStyle; label: string }[] = [
  { id: 'crest', label: 'Arabic Crest' },
  { id: 'monogram', label: 'Monogram' },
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
              Toggle an event theme to add seasonal accents, animations, and logo hats across your
              store.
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
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#3F2B2F]">{meta.name}</span>
                      {meta.arabicLabel && (
                        <span className="font-arabic text-sm text-[#9A5262]">
                          {meta.arabicLabel}
                        </span>
                      )}
                    </div>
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
                    {meta.accentOverride?.surface && (
                      <span
                        className="w-4 h-4 rounded-full border border-black/10"
                        style={{ backgroundColor: meta.accentOverride.surface }}
                      />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Store Name, Icon & Logo */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            Store Identity &amp; Logo
          </h2>
          <p className="text-xs text-[#876C72]">
            Rename your store, choose an icon style, or upload your own logo image.
          </p>
        </div>

        {/* Live Brand Preview */}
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
            className="px-4 py-2 rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: previewPalette.primary }}
          >
            Preview Button
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">Store Name</label>
            <input
              value={draft.storeName}
              onChange={(e) => onChange({ ...draft, storeName: e.target.value })}
              placeholder="e.g. Hawaa"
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
              placeholder="e.g. Homewear, Boutique, Skincare"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">
              Arabic / Secondary Name
            </label>
            <input
              dir="rtl"
              value={draft.arabicName}
              onChange={(e) => onChange({ ...draft, arabicName: e.target.value })}
              placeholder="حواء"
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

      {/* 3. Color Palette */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">Color Palette</h2>
          <p className="text-xs text-[#876C72]">
            Pick a curated palette preset or fine-tune any individual color below.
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

      {/* 4. Storefront Banner Images & About Text */}
      <section className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            Storefront Banners &amp; Story
          </h2>
          <p className="text-xs text-[#876C72]">
            Swap the hero photo, promo banner photo, and about page photo for any store niche.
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
                Change Photo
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
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || Boolean(uploadingField)}
          className="px-7 py-3 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
        >
          {saving ? 'Saving Theme...' : 'Save Appearance & Theme'}
        </button>
      </div>
    </form>
  );
}
