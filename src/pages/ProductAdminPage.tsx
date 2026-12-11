import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coffee,
  Edit3,
  ImagePlus,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AppError } from '../core/errors/AppError';
import { AppRouter } from '../core/router/AppRouter';
import { Product } from '../models/Product';
import { authService } from '../services/AuthService';
import { productRepository } from '../services/ProductRepository';
import { useToast } from '../hooks/useToast';
import { ToastBanner } from '../components/ui/ToastBanner';
import { PinGate } from '../components/ui/PinGate';
import { MobileHeader } from '../components/layout/MobileHeader';

interface ProductFormState {
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: string;
}

const initialForm: ProductFormState = {
  name: '',
  description: '',
  price: '',
  imageUrl: '',
  isActive: true,
  sortOrder: '0',
};

export function ProductAdminPage() {
  const [authenticated, setAuthenticated] = useState(() => authService.isAuthenticated());
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(initialForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [keyword, setKeyword] = useState('');

  const { toast, showToast, dismissToast } = useToast();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const list = await productRepository.getAllProducts();
      setProducts(list);
    } catch (err) {
      showToast(AppError.fromUnknown(err).userMessage, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authenticated) loadProducts();
  }, [authenticated, loadProducts]);

  const filteredProducts = useMemo(
    () => products.filter((p) => p.matchesQuery(keyword)),
    [products, keyword],
  );

  function openCreateForm() {
    setEditingProduct(null);
    setForm(initialForm);
    setImageFile(null);
    setImagePreview('');
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      imageUrl: product.imageUrl || '',
      isActive: product.isActive,
      sortOrder: String(product.sortOrder),
    });
    setImageFile(null);
    setImagePreview(product.imageUrl || '');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeForm() {
    setShowForm(false);
    setEditingProduct(null);
    setForm(initialForm);
    setImageFile(null);
    setImagePreview('');
  }

  function handleFileChange(file?: File) {
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await productRepository.saveProduct(
        {
          name: form.name,
          description: form.description,
          price: Number(form.price || 0),
          imageUrl: form.imageUrl || null,
          isActive: form.isActive,
          sortOrder: Number(form.sortOrder || 0),
          imageFile,
        },
        editingProduct?.id,
      );
      showToast(editingProduct ? 'Menu diperbarui!' : 'Menu baru ditambahkan!', 'success');
      closeForm();
      await loadProducts();
    } catch (err) {
      showToast(AppError.fromUnknown(err).userMessage, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(product: Product) {
    try {
      await productRepository.toggleProductActive(product.id, !product.isActive);
      await loadProducts();
    } catch (err) {
      showToast(AppError.fromUnknown(err).userMessage, 'error');
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Hapus menu "${product.name}"?`)) return;
    try {
      await productRepository.deleteProduct(product.id);
      showToast('Menu dihapus.', 'info');
      await loadProducts();
    } catch (err) {
      showToast(AppError.fromUnknown(err).userMessage, 'error');
    }
  }

  if (!authenticated) {
    return (
      <PinGate
        title="Kelola Menu Produk"
        subtitle="Masukkan PIN admin untuk menambah atau mengubah menu."
        onAuthenticated={() => setAuthenticated(true)}
      />
    );
  }

  return (
    <div className="min-h-screen pb-12">
      <ToastBanner toast={toast} onDismiss={dismissToast} />

      <MobileHeader
        title="Manajemen Menu"
        subtitle={`${products.length} total produk`}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => AppRouter.navigate('/barista')}
              className="text-xs font-bold bg-coffee-100 text-coffee-900 px-3 py-2 rounded-xl inline-flex items-center gap-1 tap-scale"
            >
              <ArrowLeft size={14} /> Antrean
            </button>
            {!showForm && (
              <button
                type="button"
                onClick={openCreateForm}
                className="text-xs font-bold bg-coffee-800 text-white px-3 py-2 rounded-xl inline-flex items-center gap-1 tap-scale"
              >
                <Plus size={15} /> Baru
              </button>
            )}
          </div>
        }
      />

      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {/* Form Card */}
        {showForm && (
          <section className="bg-white border border-coffee-200 rounded-3xl p-5 shadow-soft animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold">
                {editingProduct ? 'Edit Menu' : 'Tambah Menu Baru'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="p-1.5 rounded-xl bg-coffee-100 text-coffee-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-coffee-800 mb-1">
                    Nama Menu *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Kopi Susu Aren"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-coffee-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-coffee-800 mb-1">
                    Harga (IDR) *
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    required
                    placeholder="22000"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full border border-coffee-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-coffee-800 mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  placeholder="Komposisi atau rasa minuman..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-coffee-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-coffee-800 mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    className="w-full border border-coffee-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-coffee-800 mb-1">
                    Foto Menu (Maks 2MB)
                  </label>
                  <label className="w-full border border-dashed border-coffee-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-coffee-700 flex items-center gap-2 cursor-pointer hover:bg-coffee-50">
                    <ImagePlus size={16} />
                    <span>{imageFile ? imageFile.name : 'Pilih dari galeri/kamera'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              {imagePreview && (
                <div className="h-36 rounded-2xl overflow-hidden bg-coffee-100 border border-coffee-200">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <label className="flex items-center gap-2.5 text-xs font-bold text-coffee-900 pt-1">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 rounded accent-coffee-800"
                />
                Tampilkan menu ini ke pelanggan
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 bg-coffee-100 text-coffee-900 text-xs font-bold py-3 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-coffee-800 text-white text-xs font-bold py-3 rounded-xl inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Save size={15} />
                  {saving ? 'Menyimpan...' : 'Simpan Menu'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-coffee-400"
          />
          <input
            type="search"
            placeholder="Cari menu..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full bg-white border border-coffee-200 rounded-2xl pl-10 pr-4 py-3 text-sm"
          />
        </div>

        {/* Product List */}
        {loading ? (
          <p className="text-sm text-center py-6 text-coffee-600">Memuat daftar produk...</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3.5">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-coffee-200 rounded-2xl p-3.5 shadow-soft flex gap-3"
              >
                <div className="w-20 h-20 rounded-xl bg-coffee-100 overflow-hidden flex items-center justify-center shrink-0">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Coffee size={26} className="text-coffee-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-sm text-coffee-950 truncate">
                      {product.name}
                    </h3>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                        product.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {product.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <p className="text-xs font-bold text-coffee-700 mt-0.5">
                    {product.formattedPrice}
                  </p>

                  <div className="mt-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditForm(product)}
                      className="bg-coffee-100 text-coffee-900 text-[11px] font-bold px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1"
                    >
                      <Edit3 size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(product)}
                      className="bg-coffee-50 border border-coffee-200 text-coffee-800 text-[11px] font-bold px-2.5 py-1.5 rounded-lg"
                    >
                      {product.isActive ? 'Matikan' : 'Aktifkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      className="bg-rose-50 text-rose-700 text-[11px] font-bold p-1.5 rounded-lg ml-auto"
                      aria-label="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
