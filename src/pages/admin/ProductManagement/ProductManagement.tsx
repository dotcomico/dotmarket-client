import { useEffect, useState, useMemo, useCallback } from 'react';
import './ProductManagement.css';
import {
  useProducts,
  ProductTable,
  ProductFormModal,
  DeleteProductModal,
  type Product
} from '../../../features/products';
import { AdminHeader } from '../../../components/admin/AdminHeader/AdminHeader';
import SearchBar from '../../../components/ui/SearchBar/SearchBar';
import RefreshButton from '../../../components/admin/RefreshButton/RefreshButton';

const ProductManagement = () => {
  const { fetchProducts, isLoading, error, filterProducts, getCategoryOptions, createProduct, updateProduct, deleteProduct } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Product | null>(null);

  /*
   * The product store is shared with the storefront, which can leave its own
   * `error` behind. Only trust `error` once this page has fetched: every
   * fetchProducts call (refresh or the refetch after a save) clears it first,
   * so from then on any error belongs to this page.
   */
  const [hasFetched, setHasFetched] = useState(false);
  const loadError = hasFetched ? error : null;

  const handleRefresh = useCallback(() => {
    setHasFetched(true);
    fetchProducts({ limit: 1000 });
  }, [fetchProducts]);

  useEffect(() => {
    handleRefresh();
  }, [handleRefresh]);

  const categories = useMemo(() => getCategoryOptions(), [getCategoryOptions]);

  const filteredProducts = useMemo(
    () => filterProducts(searchQuery, selectedCategory),
    [filterProducts, searchQuery, selectedCategory]
  );

  const getStockStatus = useCallback((stock: number) => {
    if (stock === 0) return { label: 'Out of Stock', class: 'stock-status--critical' };
    if (stock < 10) return { label: 'Low Stock', class: 'stock-status--warning' };
    return { label: 'In Stock', class: 'stock-status--success' };
  }, []);

  // Open modal for adding new product
  const handleOpenAddModal = useCallback(() => {
    setEditingProduct(null);
    setShowProductModal(true);
  }, []);

  // Open modal for editing existing product
  const handleEdit = useCallback((product: Product) => {
    setEditingProduct(product);
    setShowProductModal(true);
  }, []);

  // Close product modal
  const handleCloseModal = useCallback(() => {
    setShowProductModal(false);
    setEditingProduct(null);
  }, []);

  // Handle form submission (create or update)
  const handleProductSubmit = useCallback(async (formData: FormData): Promise<{ success: boolean; error?: string }> => {
    setIsSubmitting(true);

    try {
      const result = editingProduct
        ? await updateProduct(editingProduct.id, formData)
        : await createProduct(formData);

      if (result.success) {
        handleCloseModal();
      }

      return result;
    } finally {
      setIsSubmitting(false);
    }
  }, [editingProduct, createProduct, updateProduct, handleCloseModal]);

  // Open delete confirmation modal
  const handleDeleteClick = useCallback((product: Product) => {
    setDeleteConfirm(product);
  }, []);

  // Confirm and execute delete
  const handleConfirmDelete = useCallback(async () => {
    if (!deleteConfirm) return;

    setIsSubmitting(true);
    try {
      const result = await deleteProduct(deleteConfirm.id);
      if (result.success) {
        setDeleteConfirm(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [deleteConfirm, deleteProduct]);

  return (
    <>
      <AdminHeader title="Product Management" />

      <main className="admin-main">
        <div className="admin-card">
          {/* Header Section */}
          <div className="product-management-header">
            <div className="product-management-header__info">
              <h2>Product Catalog</h2>
              <p className="subtitle">{filteredProducts.length} products found</p>
            </div>
            <div className="product-management-header__actions">
              <RefreshButton onClick={handleRefresh} isLoading={isLoading} />
              <button
                className="btn-primary"
                onClick={handleOpenAddModal}
              >
                <span className="btn-icon">+</span>
                New Product
              </button>
            </div>
          </div>

          {/* Filters Section */}
          <div className="filters-section">
            {/* Global SearchBar Component - reusing from src/components/ui/SearchBar */}
            <div className="admin-search-wrapper">
              <SearchBar
                placeholder="Search products..."
                navigateOnEnter={false}
                value={searchQuery}
                onChange={setSearchQuery}
              />
            </div>

            {/* Category Filter */}
            <select
              className="category-filter"
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {loadError && (
            <div className="error-message">
              <span>⚠️ {loadError}</span>
              <button onClick={handleRefresh} className="btn-link">Retry</button>
            </div>
          )}

          {/* Products Table */}
          {isLoading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading products...</p>
            </div>
          ) : filteredProducts.length > 0 ? (
            <ProductTable
              products={filteredProducts}
              getStockStatus={getStockStatus}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          ) : !loadError ? (
            <div className="empty-state">
              <div className="empty-state__icon">📦</div>
              <h3>No products found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          ) : null /* Fetch failed with no rows: the error banner above is the whole story. */}
        </div>

        {/* Add/Edit Product Modal */}
        {showProductModal && (
          <ProductFormModal
            product={editingProduct}
            isSubmitting={isSubmitting}
            onSubmit={handleProductSubmit}
            onClose={handleCloseModal}
          />
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <DeleteProductModal
            product={deleteConfirm}
            isDeleting={isSubmitting}
            onConfirm={handleConfirmDelete}
            onClose={() => setDeleteConfirm(null)}
          />
        )}
      </main>
    </>
  );
};

export default ProductManagement;
