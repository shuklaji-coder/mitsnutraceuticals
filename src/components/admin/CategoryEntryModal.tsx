import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Image as ImageIcon, ShieldCheck, Sparkles, Upload, X } from 'lucide-react';
import { ProductCategory } from '../../data/mitsData';
import { useCatalog } from '../../context/CatalogContext';
import { EDITORIAL_EASE } from '../MotionPrimitives';

interface CategoryEntryModalProps {
  open: boolean;
  editingCategory: ProductCategory | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const IMAGE_PRESETS = [
  { label: 'Protein', url: '/images/cat-protein.jpg' },
  { label: 'Critical Care', url: '/images/cat-critical-care.jpg' },
  { label: 'Diabetes', url: '/images/cat-diabetes.jpg' },
  { label: 'Pregnancy', url: '/images/cat-pregnancy.jpg' },
  { label: 'Renal', url: '/images/cat-renal.jpg' },
  { label: 'Supplements', url: '/images/supplements.png' },
  { label: 'Wellness', url: '/images/elderly.jpg' },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const CategoryEntryModal: React.FC<CategoryEntryModalProps> = ({
  open,
  editingCategory,
  onClose,
  onSaved,
}) => {
  const { saveCategory, uploadProductImage } = useCatalog();

  const [name, setName] = useState('');
  const [slugId, setSlugId] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [needLabel, setNeedLabel] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [image, setImage] = useState('/images/cat-protein.jpg');
  const [isClinicalCategory, setIsClinicalCategory] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingCategory) {
      setName(editingCategory.name);
      setSlugId(editingCategory.id);
      setSlugEdited(true);
      setNeedLabel(editingCategory.needLabel);
      setShortDescription(editingCategory.shortDescription);
      setImage(editingCategory.image);
      setIsClinicalCategory(editingCategory.isClinicalCategory);
    } else {
      setName('');
      setSlugId('');
      setSlugEdited(false);
      setNeedLabel('');
      setShortDescription('');
      setImage('/images/cat-protein.jpg');
      setIsClinicalCategory(true);
    }
    setError(null);
  }, [open, editingCategory]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugEdited) {
      setSlugId(slugify(val));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const result = await uploadProductImage(file);
      setImage(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Category name is required.');
      return;
    }
    if (!shortDescription.trim()) {
      setError('Category description is required.');
      return;
    }

    const id = editingCategory?.id ?? (slugify(slugId || cleanName) || `cat-${Date.now()}`);
    setSaving(true);
    setError(null);

    const payload: ProductCategory = {
      id,
      name: cleanName,
      needLabel: needLabel.trim() || 'Targeted Nutrition',
      shortDescription: shortDescription.trim(),
      image: image.trim() || '/images/cat-protein.jpg',
      imageAlt: `${cleanName} nutrition category`,
      isConceptVisual: false,
      isClinicalCategory,
      bentoSpan: editingCategory?.bentoSpan ?? 'standard',
    };

    const { syncedToCloud } = await saveCategory(payload);
    setSaving(false);
    onSaved(
      `Category "${cleanName}" ${editingCategory ? 'updated' : 'added'}${
        syncedToCloud ? ' & synced to Firebase Firestore.' : ' (saved locally in browser).'
      }`,
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={editingCategory ? `Edit ${editingCategory.name}` : 'Add new category'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
          onClick={onClose}
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201B]/75 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border border-[#14201B]/15 bg-[#F7F4ED] shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#14201B]/10 bg-[#0F3D2E] px-5 py-4 text-[#F7F4ED] sm:px-7">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B8934A]">
                  Category Manager
                </p>
                <h2 className="mt-0.5 font-serif text-xl font-normal sm:text-2xl">
                  {editingCategory ? `Edit ${editingCategory.name}` : 'Add New Category'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close category modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F7F4ED]/20 text-[#F7F4ED] hover:bg-[#F7F4ED]/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              data-lenis-prevent
              className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto overscroll-contain lg:grid-cols-12"
            >
              <div className="space-y-4 p-5 sm:p-7 lg:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g., Immunity Care"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Category Slug ID
                    </label>
                    <input
                      type="text"
                      disabled={Boolean(editingCategory)}
                      value={slugId}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setSlugId(e.target.value);
                      }}
                      placeholder="immunity-care"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm disabled:bg-[#EFEAE0] focus:border-[#0F3D2E] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Tagline / Focus Label
                  </label>
                  <input
                    type="text"
                    value={needLabel}
                    onChange={(e) => setNeedLabel(e.target.value)}
                    placeholder="e.g., Daily Defence & Recovery"
                    className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Short Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Describe the therapeutic or wellness focus of this category..."
                    className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:outline-none"
                  />
                </div>

                {/* Image Picker */}
                <div className="rounded-[16px] border border-[#14201B]/10 bg-[#EFEAE0]/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      <ImageIcon className="h-3.5 w-3.5 text-[#0F3D2E]" />
                      Category Image
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F3D2E] px-3 py-1.5 text-xs font-medium text-[#F7F4ED] hover:opacity-90">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingImage ? 'Uploading...' : 'Upload File'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {IMAGE_PRESETS.map((preset) => {
                      const active = image === preset.url;
                      return (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setImage(preset.url)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                            active
                              ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#F7F4ED]'
                              : 'border-[#14201B]/12 bg-white text-[#14201B] hover:border-[#0F3D2E]'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="/images/cat-protein.jpg or https://..."
                    className="mt-3 w-full rounded-[10px] border border-[#14201B]/12 bg-white px-3 py-2 text-xs focus:border-[#0F3D2E] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-[14px] border border-[#14201B]/10 bg-white px-4 py-3">
                  <input
                    type="checkbox"
                    checked={isClinicalCategory}
                    onChange={(e) => setIsClinicalCategory(e.target.checked)}
                    className="h-4 w-4 accent-[#0F3D2E]"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#14201B]">Clinical Nutrition Category</p>
                    <p className="text-[11px] text-[#46544E]">
                      Marks category for medical supervision guidance
                    </p>
                  </div>
                </label>

                {error && (
                  <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 border-t border-[#14201B]/10 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-[#14201B]/18 px-5 py-2.5 text-xs font-medium text-[#14201B] hover:bg-[#EFEAE0]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingImage}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-2.5 text-xs font-semibold text-[#F7F4ED] shadow-sm hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#B8934A]" />
                    <span>{saving ? 'Saving...' : editingCategory ? 'Save Category' : 'Publish Category'}</span>
                  </button>
                </div>
              </div>

              {/* Live Category Preview */}
              <div className="border-t border-[#14201B]/10 bg-[#EFEAE0]/60 p-5 sm:p-7 lg:col-span-5 lg:border-t-0 lg:border-l">
                <div className="lg:sticky lg:top-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A5C22]">
                    Live Category Card Preview
                  </p>
                  <div className="mt-4 overflow-hidden rounded-[20px] border border-[#14201B]/12 bg-white shadow-md">
                    <div className="relative h-40 overflow-hidden bg-[#EFEAE0]">
                      <img
                        src={image || '/images/cat-protein.jpg'}
                        alt={name || 'Category preview'}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-[#0F3D2E]/90 px-3 py-1 text-[10px] font-semibold text-[#F7F4ED]">
                        {needLabel.trim() || 'Targeted Nutrition'}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-serif text-xl font-medium text-[#14201B]">
                        {name.trim() || 'New Category'}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#46544E]">
                        {shortDescription.trim() || 'Category summary will appear here.'}
                      </p>
                      {isClinicalCategory && (
                        <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#DCE5DC]/70 px-2.5 py-1 text-[10px] font-medium text-[#0F3D2E]">
                          <ShieldCheck className="h-3 w-3" />
                          <span>Clinical supervision category</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
