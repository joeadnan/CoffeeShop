import { Product } from './Product';
import { Formatter } from '../utils/Formatter';

export class CartItem {
  public readonly product: Product;
  public readonly qty: number;

  constructor(product: Product, qty: number) {
    this.product = product;
    this.qty = Math.max(1, Math.floor(qty));
  }

  public get subtotal(): number {
    return this.product.price * this.qty;
  }

  public get formattedSubtotal(): string {
    return Formatter.rupiah(this.subtotal);
  }

  public increment(amount = 1): CartItem {
    return new CartItem(this.product, this.qty + amount);
  }

  public decrement(amount = 1): CartItem | null {
    const nextQty = this.qty - amount;
    return nextQty <= 0 ? null : new CartItem(this.product, nextQty);
  }
}

export class Cart {
  private readonly itemsMap: Map<string, CartItem>;

  constructor(items: CartItem[] = []) {
    this.itemsMap = new Map(items.map((item) => [item.product.id, item]));
  }

  public get items(): CartItem[] {
    return Array.from(this.itemsMap.values());
  }

  public get isEmpty(): boolean {
    return this.itemsMap.size === 0;
  }

  public get totalItems(): number {
    let count = 0;
    this.itemsMap.forEach((item) => {
      count += item.qty;
    });
    return count;
  }

  public get totalAmount(): number {
    let total = 0;
    this.itemsMap.forEach((item) => {
      total += item.subtotal;
    });
    return total;
  }

  public get formattedTotal(): string {
    return Formatter.rupiah(this.totalAmount);
  }

  public getProductQty(productId: string): number {
    return this.itemsMap.get(productId)?.qty ?? 0;
  }

  public addProduct(product: Product, qty = 1): Cart {
    const nextMap = new Map(this.itemsMap);
    const existing = nextMap.get(product.id);
    if (existing) {
      nextMap.set(product.id, existing.increment(qty));
    } else {
      nextMap.set(product.id, new CartItem(product, qty));
    }
    return new Cart(Array.from(nextMap.values()));
  }

  public removeOne(productId: string): Cart {
    const nextMap = new Map(this.itemsMap);
    const existing = nextMap.get(productId);
    if (!existing) return this;

    const updated = existing.decrement(1);
    if (updated) {
      nextMap.set(productId, updated);
    } else {
      nextMap.delete(productId);
    }
    return new Cart(Array.from(nextMap.values()));
  }

  public clear(): Cart {
    return new Cart([]);
  }
}
