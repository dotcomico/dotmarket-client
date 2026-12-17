import './CategoryCard.css';

export const CategoryCardSkeleton = () => (
  <div className="category-card category-card--grid category-card--skeleton skeleton-card" aria-hidden="true">
    <div className="category-card__image-container skeleton" />
    <h3 className="skeleton skeleton--text" />
  </div>
);
