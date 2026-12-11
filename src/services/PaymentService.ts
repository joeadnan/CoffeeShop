import { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../core/errors/AppError';
import { CreateQrisResponse } from '../types';
import { supabaseClient } from './SupabaseClientProvider';

export class PaymentService {
  constructor(private readonly db: SupabaseClient) {}

  public async createDynamicQris(orderId: string): Promise<CreateQrisResponse> {
    const { data, error } = await this.db.functions.invoke<CreateQrisResponse>(
      'midtrans-create-qris',
      {
        body: { order_id: orderId },
      },
    );

    if (error) {
      throw new AppError(
        'PAYMENT_GATEWAY_ERROR',
        error.message || 'Gagal menghubungi layanan pembayaran QRIS.',
        error.message,
        error,
      );
    }

    if (!data?.success) {
      throw new AppError(
        'QRIS_GENERATION_FAILED',
        data?.message || 'Gagal membuat kode QRIS Midtrans.',
      );
    }

    return data;
  }
}

export const paymentService = new PaymentService(supabaseClient);
