import { ProductDTO } from '../types';
import { Formatter } from '../utils/Formatter';

export class Product {
  public readonly id: string;
  public readonly name: string;
  public readonly description: string;
  public readonly price: number;
  public readonly imageUrl: string | null;
  public readonly isActive: boolean;
  public readonly sortOrder: number;

  constructor(dto: ProductDTO) {
    this.id = dto.id;
    this.name = dto.name;
    this.description = dto.description?.trim() || 'Racikan spesial barista kami.';
    this.price = Number(dto.price || 0);
    this.imageUrl = dto.image_url || null;
    this.isActive = Boolean(dto.is_active);
    this.sortOrder = Number(dto.sort_order || 0);
  }

  public get formattedPrice(): string {
    return Formatter.rupiah(this.price);
  }

  public get isDemoProduct(): boolean {
    return this.id.startsWith('demo-');
  }

  public matchesQuery(keyword: string): boolean {
    const q = keyword.trim().toLowerCase();
    if (!q) return true;
    return `${this.name} ${this.description}`.toLowerCase().includes(q);
  }

  public toDTO(): ProductDTO {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      price: this.price,
      image_url: this.imageUrl,
      is_active: this.isActive,
      sort_order: this.sortOrder,
    };
  }

  public static getFallbackMenu(): Product[] {
    const defaults: ProductDTO[] = [
      {
        id: 'demo-1',
        name: 'Americano',
        description: 'Double shot espresso dengan air mineral panas/dingin.',
        price: 18000,
        image_url: null,
        is_active: true,
        sort_order: 1,
      },
      {
        id: 'demo-2',
        name: 'Cafe Latte',
        description: 'Espresso seimbang dengan steamed milk lembut dan silky microfoam.',
        price: 25000,
        image_url: null,
        is_active: true,
        sort_order: 2,
      },
      {
        id: 'demo-3',
        name: 'Cappuccino',
        description: 'Perpaduan klasik espresso kaya rasa dan foam susu tebal.',
        price: 24000,
        image_url: null,
        is_active: true,
        sort_order: 3,
      },
      {
        id: 'demo-4',
        name: 'Kopi Susu Gula Aren',
        description: 'Signature house blend espresso, susu segar, dan gula aren organik.',
        price: 22000,
        image_url: null,
        is_active: true,
        sort_order: 4,
      },
    ];
    return defaults.map((dto) => new Product(dto));
  }
}
