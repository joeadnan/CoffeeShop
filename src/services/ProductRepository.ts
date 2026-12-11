import { SupabaseClient } from '@supabase/supabase-js';
import { appConfig } from '../core/config/AppConfig';
import { RepositoryError, ValidationError } from '../core/errors/AppError';
import { Product } from '../models/Product';
import { ProductDTO } from '../types';
import { Formatter } from '../utils/Formatter';
import { supabaseClient } from './SupabaseClientProvider';

export interface SaveProductInput {
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  imageFile?: File | null;
}

export class ProductRepository {
  constructor(private readonly db: SupabaseClient) {}

  public async getActiveProducts(): Promise<Product[]> {
    const { data, error } = await this.db
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return Product.getFallbackMenu();
    }

    return (data as ProductDTO[]).map((dto) => new Product(dto));
  }

  public async getAllProducts(): Promise<Product[]> {
    const { data, error } = await this.db
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      throw new RepositoryError('Gagal memuat daftar produk.', error.message, error);
    }

    return ((data as ProductDTO[]) || []).map((dto) => new Product(dto));
  }

  public async uploadImage(file: File): Promise<string> {
    if (!file.type.startsWith('image/')) {
      throw new ValidationError('File yang dipilih harus berupa gambar.');
    }

    const maxBytes = 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new ValidationError('Ukuran gambar maksimal 2MB.');
    }

    const safeName = Formatter.sanitizeFileName(file.name);
    const filePath = `products/${Date.now()}-${safeName}`;

    const { error: uploadError } = await this.db.storage
      .from(appConfig.productImageBucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      throw new RepositoryError('Gagal mengunggah gambar produk.', uploadError.message, uploadError);
    }

    const { data } = this.db.storage
      .from(appConfig.productImageBucket)
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  public async saveProduct(input: SaveProductInput, existingId?: string): Promise<void> {
    const trimmedName = input.name.trim();
    if (!trimmedName) {
      throw new ValidationError('Nama produk wajib diisi.');
    }

    if (!Number.isFinite(input.price) || input.price < 0) {
      throw new ValidationError('Harga produk tidak valid.');
    }

    let finalImageUrl = input.imageUrl?.trim() || null;
    if (input.imageFile) {
      finalImageUrl = await this.uploadImage(input.imageFile);
    }

    const payload = {
      name: trimmedName,
      description: input.description.trim() || null,
      price: Math.round(input.price),
      image_url: finalImageUrl,
      is_active: input.isActive,
      sort_order: Number.isFinite(input.sortOrder) ? Math.round(input.sortOrder) : 0,
    };

    const query = existingId
      ? this.db.from('products').update(payload).eq('id', existingId)
      : this.db.from('products').insert(payload);

    const { error } = await query;
    if (error) {
      throw new RepositoryError('Gagal menyimpan data produk.', error.message, error);
    }
  }

  public async toggleProductActive(id: string, nextState: boolean): Promise<void> {
    const { error } = await this.db
      .from('products')
      .update({ is_active: nextState })
      .eq('id', id);

    if (error) {
      throw new RepositoryError('Gagal memperbarui status produk.', error.message, error);
    }
  }

  public async deleteProduct(id: string): Promise<void> {
    const { error } = await this.db.from('products').delete().eq('id', id);
    if (error) {
      throw new RepositoryError('Gagal menghapus produk.', error.message, error);
    }
  }
}

export const productRepository = new ProductRepository(supabaseClient);
