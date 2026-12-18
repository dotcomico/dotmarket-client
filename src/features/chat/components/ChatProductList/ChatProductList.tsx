import { ProductCard, type Product } from '../../../products';
import './ChatProductList.css';

interface ChatProductListProps {
  products: Product[];
}

export const ChatProductList = ({ products }: ChatProductListProps) => (
  <ul className="chat-product-list">
    {products.map((product) => (
      <li key={product.id} className="chat-product-list__item">
        <ProductCard product={product} variant="compact" selectorSize="small" />
      </li>
    ))}
  </ul>
);
