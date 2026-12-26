import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Sparkles, ShieldCheck, Check, Image as ImageIcon } from 'lucide-react';
import { Product, ProductCategoryId } from '../../data/mitsData';
import { getCategoryName, useCatalog } from '../../context/CatalogContext';
import { EDITORIAL_EASE } from '../MotionPrimitives';

interface ProductEntryModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const IMAGE_PRESETS = [
  { label: 'Powder Tin', url: '/images/product.png' },
  { label: 'Supplement Bottle', url: '/images/supplements.png' },
  { label: 'Protein Jar', url: '/images/cat-protein.jpg' },
  { label: 'Critical Care', url: '/images/cat-critical-care.jpg' },
  { label: 'Diabetes Jar', url: '/images/cat-diabetes.jpg' },
  { label: 'Renal Jar', url: '/images/cat-renal.jpg' },
  { label: 'Maternal Jar', url: '/images/cat-pregnancy.jpg' },
];

const FORMAT_OPTIONS: Product['format'][] = [
  'Powder Tin',
  'Tablet / Capsule',
  'Oral Liquid / Oil',
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const ProductEntryModal: React.FC<ProductEntryModalProps> = ({
  open,
  editingProduct,
  onClose,
  onSaved,
}) => {
  const { categories, saveProduct, uploadProductImage } = useCatalog();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [categoryId, setCategoryId] = useState<ProductCategoryId>('protein');
  const [format, setFormat] = useState<Product['format']>('Powder Tin');
  const [descriptor, setDescriptor] = useState('');
  const [compositionSummary, setCompositionSummary] = useState('');
  const [flavourOrVariant, setFlavourOrVariant] = useState('');
  const [packSize, setPackSize] = useState('');
  const [price, setPrice] = useState('650');
  const [mrp, setMrp] = useState('750');
  const [image, setImage] = useState('/images/product.png');
  const [imageAlt, setImageAlt] = useState('');
  const [clinicalSupervision, setClinicalSupervision] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setSlug(editingProduct.slug);
      setSlugEdited(true);
      setCategoryId(editingProduct.categoryId);
      setFormat(editingProduct.format);
      setDescriptor(editingProduct.descriptor);
      setCompositionSummary(editingProduct.compositionSummary);
      setFlavourOrVariant(editingProduct.flavourOrVariant);
      setPackSize(editingProduct.packSize);
      setPrice(String(editingProduct.price || 650));
      setMrp(editingProduct.mrp ? String(editingProduct.mrp) : '');
      setImage(editingProduct.image);
      setImageAlt(editingProduct.imageAlt);
      setClinicalSupervision(editingProduct.clinicalSupervision);
      setFeatured(editingProduct.featured);
    } else {
      setName('');
      setSlug('');
      setSlugEdited(false);
      setCategoryId('protein');
      setFormat('Powder Tin');
      setDescriptor('');
      setCompositionSummary('');
      setFlavourOrVariant('Vanilla Cream');
      setPackSize('400g Tin');
      setPrice('650');
      setMrp('750');
      setImage('/images/product.png');
      setImageAlt('');
      setClinicalSupervision(true);
      setFeatured(true);
    }
    setError(null);
  }, [open, editingProduct]);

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
      setSlug(slugify(val));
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
      setError('Product name is required.');
      return;
    }
    if (!descriptor.trim()) {
      setError('Short descriptor is required.');
      return;
    }

    const cleanSlug = slugify(slug || cleanName) || `product-${Date.now()}`;
    const id = editingProduct?.id ?? `${cleanSlug}-${Date.now().toString(36).slice(-4)}`;

    setSaving(true);
    setError(null);

    const numericPrice = Math.max(0, Number(price) || 0);
    const numericMrp = Number(mrp) > numericPrice ? Number(mrp) : undefined;

    const payload: Product = {
      id,
      slug: cleanSlug,
      name: cleanName,
      categoryId,
      categoryName: getCategoryName(categoryId, categories),
      descriptor: descriptor.trim(),
      format,
      image: image.trim() || '/images/product.png',
      imageAlt: imageAlt.trim() || `${cleanName} nutrition formulation`,
      clinicalSupervision,
      flavourOrVariant: flavourOrVariant.trim() || 'Standard',
      compositionSummary: compositionSummary.trim() || descriptor.trim(),
      packSize: packSize.trim() || '400g Tin',
      price: numericPrice,
      mrp: numericMrp,
      featured,
    };

    const { syncedToCloud } = await saveProduct(payload);
    setSaving(false);
    onSaved(
      `${cleanName} ${editingProduct ? 'updated' : 'added'}${
        syncedToCloud ? ' & synced to Firebase Firestore.' : ' (saved locally in browser).'
      }`,
    );
    onClose();
  };

  const previewCategoryName = getCategoryName(categoryId, categories);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? `Edit ${editingProduct.name}` : 'Add new product'}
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
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] border border-[#14201B]/15 bg-[#F7F4ED] shadow-2xl"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#14201B]/10 bg-[#0F3D2E] px-5 py-4 text-[#F7F4ED] sm:px-7">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B8934A]">
                  Product Entry Studio
                </p>
                <h2 className="mt-0.5 font-serif text-xl font-normal sm:text-2xl">
                  {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Formulation'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F7F4ED]/20 text-[#F7F4ED] transition-colors hover:bg-[#F7F4ED]/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <form
              onSubmit={handleSubmit}
              data-lenis-prevent
              className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto overscroll-contain lg:grid-cols-12"
            >
              <div className="space-y-4 p-5 sm:p-7 lg:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g., MITSPRO GOLD"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setSlug(e.target.value);
                      }}
                      placeholder="mitspro-gold"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Clinical Category *
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value as ProductCategoryId)}
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} ({cat.needLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Dosage Format *
                    </label>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value as Product['format'])}
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                    >
                      {FORMAT_OPTIONS.map((fmt) => (
                        <option key={fmt} value={fmt}>
                          {fmt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Short Clinical Descriptor *
                  </label>
                  <input
                    type="text"
                    required
                    value={descriptor}
                    onChange={(e) => setDescriptor(e.target.value)}
                    placeholder="e.g., High protein whey & colostrum recovery formula"
                    className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Composition Summary
                  </label>
                  <textarea
                    rows={2}
                    value={compositionSummary}
                    onChange={(e) => setCompositionSummary(e.target.value)}
                    placeholder="Key active nutrients, protein profile, vitamins & minerals"
                    className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Flavour / Variant
                    </label>
                    <input
                      type="text"
                      value={flavourOrVariant}
                      onChange={(e) => setFlavourOrVariant(e.target.value)}
                      placeholder="e.g., Vanilla, Saffron & Cookies"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Pack Size
                    </label>
                    <input
                      type="text"
                      value={packSize}
                      onChange={(e) => setPackSize(e.target.value)}
                      placeholder="e.g., 400g Tin, 30 Tablets"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="650"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      MRP (₹, optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={mrp}
                      onChange={(e) => setMrp(e.target.value)}
                      placeholder="750"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-3.5 py-2.5 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Image Picker & Upload */}
                <div className="rounded-[16px] border border-[#14201B]/10 bg-[#EFEAE0]/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      <ImageIcon className="h-3.5 w-3.5 text-[#0F3D2E]" />
                      Product Image
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F3D2E] px-3 py-1.5 text-xs font-medium text-[#F7F4ED] transition-opacity hover:opacity-90">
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
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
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
                    placeholder="/images/product.png or https://..."
                    className="mt-3 w-full rounded-[10px] border border-[#14201B]/12 bg-white px-3 py-2 text-xs text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
                  />
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center gap-3 rounded-[14px] border border-[#14201B]/10 bg-white px-4 py-3">
                    <input
                      type="checkbox"
                      checked={clinicalSupervision}
                      onChange={(e) => setClinicalSupervision(e.target.checked)}
                      className="h-4 w-4 accent-[#0F3D2E]"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#14201B]">Clinical Supervision</p>
                      <p className="text-[11px] text-[#46544E]">Show medical supervision badge</p>
                    </div>
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-[14px] border border-[#14201B]/10 bg-white px-4 py-3">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="h-4 w-4 accent-[#B8934A]"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#14201B]">Featured Formulation</p>
                      <p className="text-[11px] text-[#46544E]">Highlight on Home & top lists</p>
                    </div>
                  </label>
                </div>

                {error && (
                  <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#14201B]/10 pt-4">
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
                    className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-2.5 text-xs font-semibold text-[#F7F4ED] shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#B8934A]" />
                    <span>{saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Publish Product'}</span>
                  </button>
                </div>
              </div>

              {/* Live Card Preview */}
              <div className="border-t border-[#14201B]/10 bg-[#EFEAE0]/60 p-5 sm:p-7 lg:col-span-5 lg:border-t-0 lg:border-l">
                <div className="lg:sticky lg:top-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A5C22]">
                  Live Storefront Preview
                </p>
                <p className="mt-1 text-xs text-[#46544E]">
                  Updates instantaneously on Home Carousel, Portfolio Strip & Catalogue.
                </p>

                <div className="mx-auto mt-5 max-w-[310px] overflow-hidden rounded-[20px] border border-[#14201B]/12 bg-[#F7F4ED] shadow-[0_14px_34px_-12px_rgba(15,61,46,0.16)]">
                  <div className="relative aspect-square overflow-hidden bg-[#EFEAE0]">
                    <img
                      src={image || '/images/product.png'}
                      alt={imageAlt || name || 'Product preview'}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-[#0F3D2E]/90 px-2.5 py-1 text-[10px] font-medium text-[#F7F4ED]">
                      {previewCategoryName}
                    </span>
                    {featured && (
                      <span className="absolute top-3 right-3 rounded-full bg-[#B8934A] px-2.5 py-1 text-[10px] font-semibold text-[#14201B]">
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-xl font-medium text-[#14201B]">
                        {name.trim() || 'MITSPRO NEW'}
                      </h3>
                      <span className="rounded-full bg-[#EFEAE0] px-2 py-0.5 text-[10px] font-medium text-[#46544E]">
                        {format}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#46544E]">
                      {descriptor.trim() || 'Clinical formulation description appears here.'}
                    </p>

                    <div className="mt-3 flex flex-wrap items-baseline gap-2 rounded-[12px] border border-[#0F3D2E]/10 bg-white px-3 py-2">
                      <span className="font-serif text-xl font-semibold text-[#0F3D2E]">
                        ₹{(Number(price) || 0).toLocaleString('en-IN')}
                      </span>
                      {Number(mrp) > (Number(price) || 0) && (
                        <>
                          <span className="text-xs text-[#46544E] line-through">
                            ₹{Number(mrp).toLocaleString('en-IN')}
                          </span>
                          <span className="ml-auto rounded-full bg-[#DCE5DC] px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                            {Math.round(((Number(mrp) - (Number(price) || 0)) / Number(mrp)) * 100)}% OFF
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-3 space-y-1 border-t border-[#14201B]/8 pt-3 text-xs text-[#46544E]">
                      <div className="flex justify-between gap-2">
                        <span>Pack size</span>
                        <span className="font-medium text-[#14201B]">
                          {packSize.trim() || '400g Tin'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Profile</span>
                        <span className="truncate font-medium text-[#14201B]">
                          {flavourOrVariant.trim() || 'Standard'}
                        </span>
                      </div>
                    </div>

                    {clinicalSupervision && (
                      <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#DCE5DC]/70 px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E]">
                        <ShieldCheck className="h-3 w-3" />
                        <span>Use under medical supervision</span>
                      </p>
                    )}

                    <div className="mt-4 rounded-full bg-[#0F3D2E] py-2 text-center text-xs font-semibold text-[#F7F4ED]">
                      Add to Cart
                    </div>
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
