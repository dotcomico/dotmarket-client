import './ProductCard.css';

export const ProductCardSkeleton = () => (
  <div className="product-card product-card--skeleton skeleton-card" aria-hidden="true">
    <div className="product-card__image skeleton" />
    <div className="product-card__content">
      <div className="product-card__title skeleton skeleton--text" />
      <div className="product-card__description">
        <div className="skeleton skeleton--text" />
        <div className="skeleton skeleton--text" />
      </div>
      <div className="product-card__category skeleton skeleton--text" />
      <div className="product-card__footer">
        <div className="product-card__price skeleton skeleton--text" />
      </div>
    </div>
  </div>
);
