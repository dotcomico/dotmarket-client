import { useEffect } from 'react';
import { useCategoryStore } from '../../categoryStore';
import { CategoryCard } from '../CategoryCard/CategoryCard';
import { CategoryCardSkeleton } from '../CategoryCard/CategoryCardSkeleton';
import './CategoryList.css';

const MAX_SKELETONS = 8;

interface CategoryListProps {
  variant?: 'grid' | 'list';
  showChildren?: boolean;
  limit?: number;
}

export const CategoryList = ({ 
  variant = 'grid', 
  showChildren = false,
  limit 
}: CategoryListProps) => {
  const { categories, isLoading, error, fetchCategories } = useCategoryStore();

  useEffect(() => {
    // Skip when a fetch is already in flight (e.g. Home's Try again re-mounts
    // this list mid-request), so it doesn't fire a duplicate request.
    if (categories.length === 0 && !useCategoryStore.getState().isLoading) {
      fetchCategories();
    }
  }, [categories.length, fetchCategories]);

  if (isLoading) {
    return (
      <section className="category-list">
        <p className="visually-hidden" role="status">Loading categories...</p>
        <div className={`category-list__container category-list__container--${variant}`} aria-busy="true">
          {Array.from({ length: Math.min(limit ?? MAX_SKELETONS, MAX_SKELETONS) }, (_, index) => (
            <div key={index} className="category-list__item">
              <CategoryCardSkeleton />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <div className="category-list__error">
        <p>{error}</p>
        <button onClick={fetchCategories}>Try again</button>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="category-list__empty">
        <p>No categories available</p>
      </div>
    );
  }

  const displayCategories = limit ? categories.slice(0, limit) : categories;

  return (
    <section className="category-list">  
      <div className={`category-list__container category-list__container--${variant}`}>
        {displayCategories.map(category => (
          <div key={category.id} className="category-list__item">
            <CategoryCard 
              category={category} 
              variant={variant === 'list' ? 'horizontal' : 'grid'} 
            />
            
          {/* Subcategories (if any) */}
            {showChildren && category.children && category.children.length > 0 && (
              <div className="category-list__children">
                {category.children.map(child => (
                  <CategoryCard 
                    key={child.id} 
                    category={child} 
                    variant="compact" 
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};