import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { buildPath } from '../../../../routes/paths';
import type { Product } from '../../types/product.types';
import { useCart } from '../../../cart/hooks/useCart';
import './ProductCard.css';
import { QuantitySelector } from '../../../../components/ui/QuantitySelector/QuantitySelector';
import { assetUrl } from '../../../../utils/assetUrl';
import { useCategoryStore } from '../../../categories';
import type { Category } from '../../../categories';

/** Image or emoji icon of the product's category, falling back to its parent's. */
const findCategoryVisual = (categories: Category[], categoryId: number) => {
  for (const parent of categories) {
    const match = parent.id === categoryId ? parent : parent.children?.find((c) => c.id === categoryId);
    if (match) {
      return {
        image: match.image ?? parent.image,
        icon: match.icon ?? parent.icon,
      };
    }
  }
  return null;
};

/** Designed stand-in for products without a photo: category icon on a soft tint. */
const ProductImagePlaceholder = ({ categoryId }: { categoryId: number }) => {
  const categories = useCategoryStore((state) => state.categories);
  const visual = findCategoryVisual(categories, categoryId);

  return (
    <div className="product-card__placeholder" aria-hidden="true">
      {visual?.image ? (
        <img className="product-card__placeholder-image" src={assetUrl(visual.image)} alt="" />
      ) : visual?.icon ? (
        <span className="product-card__placeholder-icon">{visual.icon}</span>
      ) : (
        <Package className="product-card__placeholder-fallback" strokeWidth={1.5} />
      )}
    </div>
  );
};

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'compact';
  /** Size of the floating quantity selector; 'small' for tight cards (e.g. chat). */
  selectorSize?: 'default' | 'small';
}

export const ProductCard = ({ product, variant = 'default', selectorSize = 'default' }: ProductCardProps) => {
  const { getProductQuantity, addToCart, changeQuantity } = useCart();
  const quantity = getProductQuantity(product.id);
  const isOutOfStock = product.stock === 0;
  const isCompact = variant === 'compact';
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className={`product-card product-card--${variant}`}>
      <Link to={buildPath.productDetail(product.id)} className="product-card__link">
        <div className="product-card__image">
          {product.image && !imageFailed ? (
            <img src={assetUrl(product.image)} alt={product.name} onError={() => setImageFailed(true)} />
          ) : (
            <ProductImagePlaceholder categoryId={product.categoryId} />
          )}

          {!isOutOfStock && (
            <QuantitySelector
              variant="floating"
              size={selectorSize}
              quantity={quantity}
              stock={product.stock}
              onUpdate={(newVal) => quantity === 0 ? addToCart(product, 1) : changeQuantity(product.id, newVal)}
            />
          )}

          {isOutOfStock && (
            <div className="product-card__badge product-card__badge--out-of-stock">
              Out of Stock
            </div>
          )}
        </div>

        <div className="product-card__content">
          <h3 className="product-card__title">{product.name}</h3>

          {!isCompact && product.description && (
            <p className="product-card__description">{product.description}</p>
          )}

          {!isCompact && product.category && (
            <span className="product-card__category">{product.category.name}</span>
          )}

          <div className="product-card__footer">
            <span className="product-card__price">${product.price.toFixed(2)}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};