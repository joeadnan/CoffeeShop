export type OrderStatus = 'new' | 'processing' | 'ready' | 'done' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'waiting_verification' | 'paid' | 'rejected';
export type PaymentMethod = 'qris' | 'cash';
export type PaymentProvider = 'midtrans' | 'manual' | null;

export interface ProductDTO {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
}

export interface OrderItemDTO {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  qty: number;
  price: number;
  subtotal: number;
  created_at?: string;
}

export interface OrderDTO {
  id: string;
  order_number: string;
  customer_name: string;
  area_name: string;
  note: string | null;
  total_amount: number;
  status: OrderStatus;
  distance_meter: number | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  payment_provider: PaymentProvider;
  payment_provider_order_id: string | null;
  payment_provider_transaction_id: string | null;
  payment_qr_image_url: string | null;
  payment_qr_string: string | null;
  payment_response: unknown | null;
  paid_at: string | null;
  created_at: string;
  order_items?: OrderItemDTO[];
}

export interface CreateOrderPayload {
  customerName: string;
  areaName: string;
  note?: string;
  distanceMeter: number | null;
  items: Array<{
    productId: string | null;
    productName: string;
    qty: number;
    price: number;
  }>;
}

export interface CreateQrisResponse {
  success: boolean;
  qr_string?: string | null;
  qr_image_url?: string | null;
  transaction_id?: string | null;
  transaction_status?: string | null;
  message?: string;
}

export type LocationCheckState = 'idle' | 'checking' | 'allowed' | 'denied';

export interface LocationValidationResult {
  status: LocationCheckState;
  distanceMeter: number | null;
  message: string;
}
