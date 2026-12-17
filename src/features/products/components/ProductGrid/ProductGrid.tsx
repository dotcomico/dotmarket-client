import { useState, useMemo } from 'react';
import type { Product } from '../../types/product.types';
import { ProductCard } from '../ProductCard/ProductCard';
import { ProductCardSkeleton } from '../ProductCard/ProductCardSkeleton';
import './ProductGrid.css';

const MAX_SKELETONS = 8;

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  emptyMessage?: string;
  limit?: number;
  showMoreEnabled?: boolean;
  showMoreLabel?: string;
}

export const ProductGrid = ({
  products,
  isLoading = false,
  emptyMessage = "No products found",
  limit,
  showMoreEnabled = false,
  showMoreLabel = "Show More",
}: ProductGridProps) => {

  const [offset, setOffset] = useState(0);
  const initialLimit = limit ?? products.length;
  const totalVisibleCount = Math.min(initialLimit + offset, products.length);
  const visibleProducts = useMemo(() => {
    return products.slice(0, totalVisibleCount);
  }, [products, totalVisibleCount]);
  const hasMore = showMoreEnabled && totalVisibleCount < products.length;
  const remainingCount = products.length - totalVisibleCount;

  const handleShowMore = () => {
    if (limit) {
      setOffset((prev) => prev + limit);
    }
  };

  if (isLoading) {
    return (
      <div className="product-grid-container">
        <p className="visually-hidden" role="status">Loading products...</p>
        <div className="product-grid" aria-busy="true">
          {Array.from({ length: Math.min(limit ?? MAX_SKELETONS, MAX_SKELETONS) }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="product-grid__empty">
        <div className="empty-icon">🛒</div>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="product-grid-container">
      <div className="product-grid">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {hasMore && (
        <div className="product-grid__show-more">
          <button
            className="product-grid__show-more-btn"
            onClick={handleShowMore}
          >
            {showMoreLabel} ({remainingCount} more)
          </button>
        </div>
      )}
    </div>
  );
};