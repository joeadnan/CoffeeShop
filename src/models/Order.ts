import { OrderDTO, OrderItemDTO, OrderStatus, PaymentMethod, PaymentStatus } from '../types';
import { Formatter } from '../utils/Formatter';

export class Order {
  public readonly id: string;
  public readonly orderNumber: string;
  public readonly customerName: string;
  public readonly areaName: string;
  public readonly note: string | null;
  public readonly totalAmount: number;
  public readonly status: OrderStatus;
  public readonly distanceMeter: number | null;
  public readonly paymentMethod: PaymentMethod;
  public readonly paymentStatus: PaymentStatus;
  public readonly paymentReference: string | null;
  public readonly paymentQrImageUrl: string | null;
  public readonly paymentQrString: string | null;
  public readonly createdAt: string;
  public readonly items: OrderItemDTO[];

  public static readonly STATUS_FLOW: OrderStatus[] = [
    'new',
    'processing',
    'ready',
    'done',
    'cancelled',
  ];

  public static readonly STATUS_LABELS: Record<OrderStatus, string> = {
    new: 'Baru',
    processing: 'Diproses',
    ready: 'Siap Ambil',
    done: 'Selesai',
    cancelled: 'Dibatalkan',
  };

  public static readonly PAYMENT_LABELS: Record<PaymentStatus, string> = {
    unpaid: 'Menunggu Bayar',
    waiting_verification: 'Verifikasi',
    paid: 'Lunas',
    rejected: 'Gagal / Expired',
  };

  constructor(dto: OrderDTO) {
    this.id = dto.id;
    this.orderNumber = dto.order_number;
    this.customerName = dto.customer_name;
    this.areaName = dto.area_name;
    this.note = dto.note;
    this.totalAmount = Number(dto.total_amount || 0);
    this.status = dto.status || 'new';
    this.distanceMeter = dto.distance_meter;
    this.paymentMethod = dto.payment_method || 'qris';
    this.paymentStatus = dto.payment_status || 'unpaid';
    this.paymentReference = dto.payment_reference;
    this.paymentQrImageUrl = dto.payment_qr_image_url;
    this.paymentQrString = dto.payment_qr_string;
    this.createdAt = dto.created_at;
    this.items = dto.order_items || [];
  }

  public get formattedTotal(): string {
    return Formatter.rupiah(this.totalAmount);
  }

  public get formattedCreatedTime(): string {
    return Formatter.shortTime(this.createdAt);
  }

  public get statusLabel(): string {
    return Order.STATUS_LABELS[this.status];
  }

  public get paymentStatusLabel(): string {
    return Order.PAYMENT_LABELS[this.paymentStatus];
  }

  public get isPaid(): boolean {
    return this.paymentStatus === 'paid';
  }

  public get hasQrPayload(): boolean {
    return Boolean(this.paymentQrImageUrl || this.paymentQrString);
  }

  public get nextActionStatus(): { status: OrderStatus; label: string } | null {
    switch (this.status) {
      case 'new':
        return { status: 'processing', label: 'Mulai Racik' };
      case 'processing':
        return { status: 'ready', label: 'Tandai Siap' };
      case 'ready':
        return { status: 'done', label: 'Selesaikan Order' };
      default:
        return null;
    }
  }
}
