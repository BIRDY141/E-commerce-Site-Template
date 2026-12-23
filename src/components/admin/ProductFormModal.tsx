import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import type { Category, Product, ProductColor } from '../../types';
import { api } from '../../lib/api';

const FABRIC_PRESETS = [
  'قطيفة مبطنة · Double-Lined Plush',
  'هايدي وشين · Double-Faced Heidi Fleece',
  'قطيفة شتوي · Winter Velvet',
  'قطن شعيرات ليكرا · Cotton Lycra',
  'ستان ناعم · Satin',
];

const SIZE_PRESETS = [
  'Free Size (50–80 kg)',
  'Free Size (55–85 kg)',
  'S / M',
  'L / XL',
  'Plus Size (85–120 kg)',
  'One Size',
];

const BADGE_PRESETS = ['', 'New', 'Best Seller', '3 Pieces', '85–120 kg'];

const COLOR_PRESETS: ProductColor[] = [
  { name: 'Baby Pink', hex: '#F3C6D1' },
  { name: 'Cream', hex: '#F6ECE4' },
  { name: 'Dusty Rose', hex: '#C68B96' },
  { name: 'Burgundy', hex: '#7D3545' },
  { name: 'Lilac', hex: '#D8CBE3' },
  { name: 'Navy', hex: '#2D384F' },
  { name: 'Sage', hex: '#9FB3A2' },
  { name: 'Black', hex: '#2C2628' },
];

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  categories: Category[];
  currency: string;
  onClose: () => void;
  onSaved: () => void;
}

export function ProductFormModal({
  open,
  editingProduct,
  categories,
  currency,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const [name, setName] = useState('');
  const [arabicName, setArabicName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [fabric, setFabric] = useState(FABRIC_PRESETS[0]);
  const [badge, setBadge] = useState('');
  const [description, setDescription] = useState('');
  const [sizes, setSizes] = useState<string[]>(['Free Size (50–80 kg)']);
  const [customSize, setCustomSize] = useState('');
  const [colors, setColors] = useState<ProductColor[]>([{ name: 'Baby Pink', hex: '#F3C6D1' }]);
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#E8B4BE');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [inStock, setInStock] = useState(true);
  const [featured, setFeatured] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingProduct) {
      setName(editingProduct.name);
      setArabicName(editingProduct.arabicName || '');
      setCategoryId(editingProduct.categoryId || categories[0]?.id || '');
      setPrice(String(editingProduct.price));
      setCompareAtPrice(editingProduct.compareAtPrice ? String(editingProduct.compareAtPrice) : '');
      setFabric(editingProduct.fabric || '');
      setBadge(editingProduct.badge || '');
      setDescription(editingProduct.description || '');
      setSizes(editingProduct.sizes.length ? editingProduct.sizes : ['Free Size (50–80 kg)']);
      setColors(
        editingProduct.colors.length
          ? editingProduct.colors
          : [{ name: 'Baby Pink', hex: '#F3C6D1' }],
      );
      setImages(editingProduct.images || []);
      setInStock(editingProduct.inStock);
      setFeatured(editingProduct.featured);
    } else {
      setName('');
      setArabicName('');
      setCategoryId(categories[0]?.id || '');
      setPrice('');
      setCompareAtPrice('');
      setFabric(FABRIC_PRESETS[0]);
      setBadge('New');
      setDescription('');
      setSizes(['Free Size (50–80 kg)']);
      setColors([{ name: 'Baby Pink', hex: '#F3C6D1' }]);
      setImages([]);
      setInStock(true);
      setFeatured(false);
    }
  }, [open, editingProduct, categories]);

  if (!open) return null;

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await api.uploadImage(file);
        uploaded.push(url);
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const toggleSize = (size: string) => {
    setSizes((prev) => (prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]));
  };

  const addCustomSize = () => {
    const trimmed = customSize.trim();
    if (!trimmed) return;
    if (!sizes.includes(trimmed)) setSizes((prev) => [...prev, trimmed]);
    setCustomSize('');
  };

  const toggleColor = (color: ProductColor) => {
    setColors((prev) =>
      prev.some((c) => c.name === color.name)
        ? prev.filter((c) => c.name !== color.name)
        : [...prev, color],
    );
  };

  const addCustomColor = () => {
    const trimmed = customColorName.trim();
    if (!trimmed) return;
    setColors((prev) => [...prev, { name: trimmed, hex: customColorHex }]);
    setCustomColorName('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!categoryId) {
      setError('Please select a category.');
      return;
    }
    setSaving(true);
    try {
      const payload: Partial<Product> = {
        name: name.trim(),
        arabicName: arabicName.trim(),
        categoryId,
        price: Number(price) || 0,
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        fabric: fabric.trim(),
        badge: badge.trim(),
        description: description.trim(),
        sizes: sizes.length > 0 ? sizes : ['Free Size'],
        colors: colors.length > 0 ? colors : [{ name: 'Baby Pink', hex: '#F3C6D1' }],
        images: images.length > 0 ? images : ['https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg'],
        inStock,
        featured,
      };

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1E21]/45 backdrop-blur-[2px] p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#FFFCFA] border border-[#EEDCE0] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFE0E4] bg-white flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            {editingProduct ? 'Edit Product' : 'Add Product'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[#FCEEEF] flex items-center justify-center text-[#6E5459] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-[#664D52]">Photos</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {images.map((img, i) => (
                <div
                  key={img + i}
                  className="relative aspect-[3/4] rounded-xl overflow-hidden border border-[#EAD8DC] bg-[#F9F3F0]"
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  {i === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-white/95 text-[10px] font-semibold text-[#8F4F5D]">
                      Main
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md bg-white/90 hover:bg-red-50 text-[#6E5459] hover:text-red-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="aspect-[3/4] rounded-xl border border-dashed border-[#DFB9C3] hover:border-[#A65E6E] bg-[#FDF5F6] hover:bg-[#FCEEEF] flex flex-col items-center justify-center gap-2 text-[#8F4F5D] transition p-3 text-center cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
                <span className="text-xs font-medium">
                  {uploading ? 'Uploading...' : 'Upload Photo'}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
              />
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <ImagePlus className="w-4 h-4 text-[#B5929A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste image link..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E8D5DA] bg-white text-xs focus:outline-none focus:border-[#A65E6E]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3.5 py-2 rounded-lg bg-[#FCEEEF] hover:bg-[#F7DFE5] border border-[#EBCAD2] text-xs font-medium text-[#8F4D5C] cursor-pointer"
              >
                Add Link
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Product Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Pink Bow Velvet Pajama"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Arabic Subtitle (Optional)
              </label>
              <input
                dir="rtl"
                value={arabicName}
                onChange={(e) => setArabicName(e.target.value)}
                placeholder="بيجامة قطيفة فيونكات"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm font-arabic focus:outline-none focus:border-[#A65E6E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">Category *</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Price ({currency}) *
              </label>
              <input
                required
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="485"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Compare-at Price (Optional)
              </label>
              <input
                type="number"
                min="0"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="550"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#664D52]">Fabric</label>
            <input
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              placeholder="Fabric details"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
            />
            <div className="flex flex-wrap gap-1.5">
              {FABRIC_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setFabric(preset)}
                  className="px-2.5 py-1 rounded-md bg-[#FCEEEF] hover:bg-[#F7DFE5] text-[11px] font-medium text-[#844B58] cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#664D52]">Sizes</label>
            <div className="flex flex-wrap gap-2">
              {SIZE_PRESETS.map((size) => {
                const active = sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-[#A65E6E] border-[#A65E6E] text-white'
                        : 'bg-white border-[#E8D5DA] text-[#664D52] hover:border-[#CFA0AC]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 pt-1">
              <input
                value={customSize}
                onChange={(e) => setCustomSize(e.target.value)}
                placeholder="Add custom size (e.g. XL)..."
                className="flex-1 px-3 py-2 rounded-lg border border-[#E8D5DA] bg-white text-xs focus:outline-none focus:border-[#A65E6E]"
              />
              <button
                type="button"
                onClick={addCustomSize}
                className="px-3 py-2 rounded-lg bg-white border border-[#E8D5DA] hover:border-[#A65E6E] text-xs font-medium text-[#664D52] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#664D52]">Colors</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((c) => {
                const active = colors.some((x) => x.name === c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => toggleColor(c)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'border-[#A65E6E] bg-[#FCEEEF] text-[#3F2B2F]'
                        : 'border-[#E8D5DA] bg-white text-[#7A5E64]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 pt-1 items-center">
              <input
                type="color"
                value={customColorHex}
                onChange={(e) => setCustomColorHex(e.target.value)}
                className="w-9 h-9 rounded-lg border border-[#E8D5DA] p-0.5 bg-white cursor-pointer"
              />
              <input
                value={customColorName}
                onChange={(e) => setCustomColorName(e.target.value)}
                placeholder="Custom color name..."
                className="flex-1 px-3 py-2 rounded-lg border border-[#E8D5DA] bg-white text-xs focus:outline-none focus:border-[#A65E6E]"
              />
              <button
                type="button"
                onClick={addCustomColor}
                className="px-3 py-2 rounded-lg bg-white border border-[#E8D5DA] hover:border-[#A65E6E] text-xs font-medium text-[#664D52] cursor-pointer"
              >
                Add Color
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Label (Optional)
              </label>
              <select
                value={BADGE_PRESETS.includes(badge) ? badge : ''}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              >
                <option value="">None</option>
                {BADGE_PRESETS.filter(Boolean).map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-5 pb-1.5">
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-[#3F2B2F]">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="w-4 h-4 accent-[#A65E6E]"
                />
                In Stock
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-[#3F2B2F]">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#A65E6E]"
                />
                Featured
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fit, fabric feel, and garment details..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
            />
          </div>

          <div className="pt-4 border-t border-[#EFE0E4] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-[#7A5E64] hover:bg-[#FCEEEF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
            >
              {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
