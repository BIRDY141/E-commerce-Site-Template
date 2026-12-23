import { useEffect, useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import type { Category } from '../../types';
import { api } from '../../lib/api';

interface CategoryFormModalProps {
  open: boolean;
  editingCategory: Category | null;
  onClose: () => void;
  onSaved: () => void;
}

export function CategoryFormModal({
  open,
  editingCategory,
  onClose,
  onSaved,
}: CategoryFormModalProps) {
  const [name, setName] = useState('');
  const [arabicName, setArabicName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingCategory) {
      setName(editingCategory.name);
      setArabicName(editingCategory.arabicName || '');
      setDescription(editingCategory.description || '');
      setImage(editingCategory.image || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg');
    } else {
      setName('');
      setArabicName('');
      setDescription('');
      setImage('https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-bows.jpg');
    }
  }, [open, editingCategory]);

  if (!open) return null;

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await api.uploadImage(file);
      setImage(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        name: name.trim(),
        arabicName: arabicName.trim(),
        description: description.trim(),
        image: image.trim() || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg',
      };
      if (editingCategory) {
        await api.updateCategory(editingCategory.id, payload);
      } else {
        await api.createCategory(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1E21]/45 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#FFFCFA] border border-[#EEDCE0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFE0E4] bg-white flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            {editingCategory ? 'Edit Category' : 'New Category'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[#FCEEEF] flex items-center justify-center text-[#6E5459] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-xl overflow-hidden border border-[#E8D5DA] bg-[#F9F3F0] shrink-0">
              <img src={image} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 space-y-2">
              <label className="block text-xs font-medium text-[#664D52]">Cover Image</label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#FCEEEF] hover:bg-[#F7DFE5] border border-[#EBCAD2] text-xs font-medium text-[#8F4D5C] cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                {uploading ? 'Uploading...' : 'Choose Photo'}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Category Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Summer Satin"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Arabic Name (Optional)
              </label>
              <input
                dir="rtl"
                value={arabicName}
                onChange={(e) => setArabicName(e.target.value)}
                placeholder="ستان صيفي"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm font-arabic focus:outline-none focus:border-[#A65E6E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional short note..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
            />
          </div>

          <div className="pt-3 border-t border-[#EFE0E4] flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#7A5E64] hover:bg-[#FCEEEF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : editingCategory ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
