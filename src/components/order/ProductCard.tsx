import { Coffee, Minus, Plus } from 'lucide-react';
import { Product } from '../../models/Product';

interface ProductCardProps {
  product: Product;
  qtyInCart: number;
  disabled: boolean;
  onAdd: (product: Product) => void;
  onRemove: (productId: string) => void;
}

export function ProductCard({
  product,
  qtyInCart,
  disabled,
  onAdd,
  onRemove,
}: ProductCardProps) {
  return (
    <article className="bg-white border border-coffee-200/80 rounded-2xl p-3 shadow-soft flex gap-3.5 sm:flex-col sm:p-4 transition-all">
      {/* Thumbnail */}
      <div className="w-24 h-24 sm:w-full sm:h-36 rounded-xl bg-coffee-100 overflow-hidden flex items-center justify-center shrink-0 relative">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <Coffee size={32} className="text-coffee-400" />
        )}
        {qtyInCart > 0 && (
          <span className="absolute top-1.5 right-1.5 bg-coffee-900 text-white text-xs font-extrabold w-6 h-6 rounded-full flex items-center justify-center shadow">
            {qtyInCart}
          </span>
        )}
      </div>

      {/* Info & Stepper */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          <h3 className="font-extrabold text-coffee-950 text-base leading-snug line-clamp-1">
            {product.name}
          </h3>
          <p className="text-xs text-coffee-600 mt-0.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-extrabold text-coffee-900 text-sm sm:text-base">
            {product.formattedPrice}
          </span>

          {qtyInCart === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(product)}
              disabled={disabled}
              className="bg-coffee-800 hover:bg-coffee-900 disabled:opacity-40 text-white text-xs font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 tap-scale"
            >
              <Plus size={15} />
              Tambah
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-coffee-100 rounded-xl p-1">
              <button
                type="button"
                onClick={() => onRemove(product.id)}
                className="w-7 h-7 rounded-lg bg-white text-coffee-900 flex items-center justify-center shadow-sm tap-scale"
                aria-label="Kurangi jumlah"
              >
                <Minus size={14} />
              </button>
              <span className="text-xs font-extrabold min-w-[1.25rem] text-center">
                {qtyInCart}
              </span>
              <button
                type="button"
                onClick={() => onAdd(product)}
                disabled={disabled}
                className="w-7 h-7 rounded-lg bg-coffee-800 text-white flex items-center justify-center shadow-sm tap-scale"
                aria-label="Tambah jumlah"
              >
                <Plus size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
