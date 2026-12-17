import { useEffect, useState } from "react";
import { useSearchParams, useParams, Link } from "react-router-dom";
import { PATHS } from "../../routes/paths";
import { ProductGrid, useProductStore } from "../../features/products";
import { categoryApi } from "../../features/categories/api/categoryApi";
import { CategoryCard } from "../../features/categories";
import type { CategoryProductsResponse, CategoryDetail } from "../../features/categories/api/categoryApi";
import "./Products.css";
import { getErrorMessage, logError } from "../../utils/errorHandler";
import { assetUrl } from "../../utils/assetUrl";

const Products = () => {
  const { products, isLoading, fetchProducts, error } = useProductStore();
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();

  const [categoryInfo, setCategoryInfo] = useState<CategoryProductsResponse['category'] | null>(null);
  const [categoryDetail, setCategoryDetail] = useState<CategoryDetail | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const searchTerm = searchParams.get('search') || "";
  const categoryId = searchParams.get('categoryId');

  // Fetch category details (including children)
  useEffect(() => {
    // Ignore a late response for a previous slug, so a quick switch can't leave
    // the old category's breadcrumb and subcategories on screen.
    let cancelled = false;

    const loadCategoryDetails = async () => {
      if (slug) {
        // Drop the previous category's details while the new ones load
        setCategoryDetail(null);
        try {
          const response = await categoryApi.getBySlug(slug);
          if (cancelled) return;
          setCategoryDetail(response.data);
          setCategoryError(null); // Clear any previous errors
        } catch (error) {
          if (cancelled) return;
          logError(error, 'Products.loadCategoryDetails');
          setCategoryDetail(null);
          setCategoryError(getErrorMessage(error, 'Failed to load category details'));
        }
      }
    };

    loadCategoryDetails();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Fetch products based on whether we're in a category view or general products view
  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      if (slug) {
        try {
          setCategoryError(null);
          // Count as the newest product request, so a late Home catalogue can't replace these
          useProductStore.setState(state => ({ productsRequestId: state.productsRequestId + 1, isLoading: true, error: null }));
          const response = await categoryApi.getProducts(slug, {
            search: searchTerm || undefined,
            page: 1,
            limit: 100
          });
          if (cancelled) return;

          useProductStore.setState({
            products: response.data.products,
            pagination: response.data.pagination,
            isLoading: false,
            error: null
          });

          setCategoryInfo(response.data.category);
        } catch (error) {
          if (cancelled) return;

          const errorMessage = getErrorMessage(error, 'Category not found');
          logError(error, 'Products.loadProducts');

          setCategoryError(errorMessage);
          useProductStore.setState({
            products: [],
            isLoading: false,
            error: errorMessage
          });
        }
      } else {
        setCategoryInfo(null);
        setCategoryDetail(null);
        fetchProducts({
          search: searchTerm, limit:30, page: 1,
          categoryId: categoryId ? parseInt(categoryId) : undefined
        });
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [slug, searchTerm, categoryId, fetchProducts]);

  // Build page title
  const getPageTitle = () => {
    if (searchTerm && categoryInfo) {
      return `"${searchTerm}" in ${categoryInfo.name}`;
    }
    if (searchTerm) {
      return `Search Results for "${searchTerm}"`;
    }
    if (categoryInfo) {
      return categoryInfo.name;
    }
    return "All Products";
  };

  // Build empty message
  const getEmptyMessage = () => {
    if (searchTerm && categoryInfo) {
      return `No products found for "${searchTerm}" in ${categoryInfo.name}`;
    }
    if (searchTerm) {
      return `No products found for "${searchTerm}"`;
    }
    if (categoryInfo) {
      return `No products available in ${categoryInfo.name}`;
    }
    return "No products available";
  };

  // Check if category has children
  const hasChildren = categoryDetail?.children && categoryDetail.children.length > 0;

  return (
    <div className="products-page">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to={PATHS.HOME}>Home</Link>
        <span> / </span>

        {categoryDetail?.breadcrumbs && categoryDetail.breadcrumbs.length > 0 ? (
          <>
            {/* Show full category hierarchy */}
            {categoryDetail.breadcrumbs.map((crumb, index) => {
              const isLast = index === categoryDetail.breadcrumbs.length - 1;
              return (
                <span key={crumb.id}>
                  {isLast ? (
                    <span className="breadcrumb-current">{crumb.name}</span>
                  ) : (
                    <Link to={`/categories/${crumb.slug}/products`}>
                      {crumb.name}
                    </Link>
                  )}
                  {!isLast && <span> / </span>}
                </span>
              );
            })}
            {searchTerm && (
              <>
                <span> / </span>
                <span>Search: {searchTerm}</span>
              </>
            )}
          </>
        ) : (
          <>
            {/* Fallback for non-category pages */}
            <span>Products</span>
            {searchTerm && (
              <>
                <span> / </span>
                <span>Search: {searchTerm}</span>
              </>
            )}
          </>
        )}
      </nav>

      {/* Header with Category Icon */}
      <div className="category-header">
        {categoryInfo?.image ? (
          <img className="category-icon category-icon--image" src={assetUrl(categoryInfo.image)} alt="" />
        ) : (
          categoryInfo?.icon && <span className="category-icon">{categoryInfo.icon}</span>
        )}
        <h1>{getPageTitle()}</h1>
      </div>

      {/* Error Handling */}
      {(error || categoryError) && (
        <div className="error-message">
          Error: {error || categoryError}
        </div>
      )}

      {/* Subcategories Section */}
      {hasChildren && !searchTerm && (
        <section className="subcategories-section">
          <h2>Shop by Category</h2>
          <div className="subcategories-grid">
            {categoryDetail.children!.map(subcategory => (
              <CategoryCard
                key={subcategory.id}
                category={subcategory}
                variant="compact"
              />
            ))}
          </div>
        </section>
      )}

      {/* Product Grid: hidden after a failed load so it can't claim the store is empty */}
      {!error && (
        <ProductGrid
          products={products}
          isLoading={isLoading}
          emptyMessage={getEmptyMessage()}
          limit={20}
          showMoreEnabled={true}
          showMoreLabel="Load More Products"
        />
      )}
    </div>
  );
};

export default Products;