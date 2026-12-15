import { Link } from 'react-router-dom';
import { useCategoryStore } from '../../categoryStore';
import { buildPath } from '../../../../routes/paths';
import { assetUrl } from '../../../../utils/assetUrl';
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
          {category.image ? (
            <img className="category-nav__image" src={assetUrl(category.image)} alt="" />
          ) : (
            category.icon && <span className="category-nav__icon">{category.icon}</span>
          )}
          {category.name}
        </Link>
      ))}
    </nav>
  );
};