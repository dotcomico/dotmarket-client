import { Link } from 'react-router-dom';
import type { Category } from '../../types/category.types';
import './CategoryCard.css';
import { buildPath } from '../../../../routes/paths';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';

interface CategoryCardProps {
  category: Category;
  variant?: 'horizontal' | 'grid' | 'compact';
}

export const CategoryCard = ({ category, variant = 'horizontal' }: CategoryCardProps) => {

  return (
    <Link
      to={buildPath.categoryDetail(category.slug)}
      className={`category-card category-card--${variant}`}
    >
      <div className='category-card__image-container'>
        <CategoryIcon
          image={category.image}
          icon={category.icon}
          alt={category.name}
          emojiClassName="category-card__placeholder"
          defaultEmoji="📦"
        />
      </div>
      <h3>{category.name}</h3>
    </Link>
  );
};