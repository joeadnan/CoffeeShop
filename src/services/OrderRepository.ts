import { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { RepositoryError, ValidationError } from '../core/errors/AppError';
import { Order } from '../models/Order';
import { CreateOrderPayload, OrderDTO, OrderStatus } from '../types';
import { supabaseClient } from './SupabaseClientProvider';

export class OrderRepository {
  constructor(private readonly db: SupabaseClient) {}

  public async createOrder(payload: CreateOrderPayload): Promise<Order> {
    const customerName = payload.customerName.trim();
    const areaName = payload.areaName.trim();

    if (!customerName || !areaName) {
      throw new ValidationError('Nama pemesan dan nomor meja/area wajib diisi.');
    }

    if (payload.items.length === 0) {
      throw new ValidationError('Keranjang pesanan masih kosong.');
    }

    const totalAmount = payload.items.reduce(
      (sum, item) => sum + item.price * item.qty,
      0,
    );
    const orderNumber = `CF-${Date.now().toString().slice(-8)}`;

    const { data: orderData, error: orderError } = await this.db
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_name: customerName,
        area_name: areaName,
        note: payload.note?.trim() || null,
        total_amount: totalAmount,
        status: 'new',
        distance_meter: payload.distanceMeter,
        payment_method: 'qris',
        payment_status: 'unpaid',
        payment_provider: 'midtrans',
        payment_reference: orderNumber,
      })
      .select('*, order_items(*)')
      .single();

    if (orderError || !orderData) {
      throw new RepositoryError(
        'Gagal membuat pesanan baru.',
        orderError?.message,
        orderError,
      );
    }

    const itemRows = payload.items.map((item) => ({
      order_id: orderData.id,
      product_id: item.productId && !item.productId.startsWith('demo-') ? item.productId : null,
      product_name: item.productName,
      qty: item.qty,
      price: item.price,
      subtotal: item.qty * item.price,
    }));

    const { error: itemsError } = await this.db.from('order_items').insert(itemRows);
    if (itemsError) {
      throw new RepositoryError(
        'Pesanan tercatat namun gagal menyimpan rincian menu.',
        itemsError.message,
        itemsError,
      );
    }

    return new Order(orderData as OrderDTO);
  }

  public async getOrderById(orderId: string): Promise<Order> {
    const { data, error } = await this.db
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', orderId)
      .single();

    if (error || !data) {
      throw new RepositoryError('Data pesanan tidak ditemukan.', error?.message, error);
    }

    return new Order(data as OrderDTO);
  }

  public async getRecentOrders(limit = 100): Promise<Order[]> {
    const { data, error } = await this.db
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new RepositoryError('Gagal memuat daftar pesanan.', error.message, error);
    }

    return ((data as OrderDTO[]) || []).map((dto) => new Order(dto));
  }

  public async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const { error } = await this.db
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) {
      throw new RepositoryError('Gagal memperbarui status pesanan.', error.message, error);
    }
  }

  public subscribeToOrder(orderId: string, onChange: () => void): () => void {
    const channel: RealtimeChannel = this.db
      .channel(`order-detail-${orderId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        onChange,
      )
      .subscribe();

    return () => {
      this.db.removeChannel(channel);
    };
  }

  public subscribeToAllOrders(onChange: () => void): () => void {
    const channel: RealtimeChannel = this.db
      .channel('orders-realtime-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'order_items' }, onChange)
      .subscribe();

    return () => {
      this.db.removeChannel(channel);
    };
  }
}

export const orderRepository = new OrderRepository(supabaseClient);
