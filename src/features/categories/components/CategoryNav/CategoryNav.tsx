import { Link } from 'react-router-dom';
import { useCategoryStore } from '../../categoryStore';
import { buildPath } from '../../../../routes/paths';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';
import './CategoryNav.css';

export const CategoryNav = () => {
  const { categories } = useCategoryStore();

  return (
    <nav className="category-nav">
      {categories.map(category => (
        <Link
          key={category.id}
          // to={`/categories/${category.slug}/products`}
          to={buildPath.categoryDetail(category.slug)}
        >
          <CategoryIcon
            image={category.image}
            icon={category.icon}
            imageClassName="category-nav__image"
            emojiClassName="category-nav__icon"
          />
          {category.name}
        </Link>
      ))}
    </nav>
  );
};