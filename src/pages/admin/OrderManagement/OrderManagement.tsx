import { useState, useEffect, useMemo, useCallback } from 'react';
import { AdminHeader } from '../../../components/admin/AdminHeader/AdminHeader';
import SearchBar from '../../../components/ui/SearchBar/SearchBar';
import { useOrders } from '../../../features/orders/hooks/useOrders';
import { formatDate } from '../../../utils/formatters';
import {
  getStatusClass,
  getOrderItemCount,
  ORDER_STATUS_OPTIONS
} from '../../../features/orders/utils/orderUtils';
import type { Order, OrderStatus } from '../../../features/orders/types/order.types';
import './OrderManagement.css';
import OrderDetailsModal from '../../../features/orders/components/OrderDetailsModal/OrderDetailsModal';
import RefreshButton from '../../../components/admin/RefreshButton/RefreshButton';
import { StatTile, StatTileGrid } from '../../../components/ui/StatTile/StatTile';

const OrderManagement = () => {
  // Hook (wraps useOrderStore)
  const { orders, isLoading, error, ordersLoaded, fetchOrders, updateOrderStatus, filterOrders, getOrderStats } = useOrders();

  // Local State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Derived Data: Filtering
  const filteredOrders = useMemo(
    () => filterOrders(searchQuery, statusFilter),
    [filterOrders, searchQuery, statusFilter]
  );

  // Derived Data: Statistics
  const stats = useMemo(() => getOrderStats(), [getOrderStats]);

  /*
   * Which of loading / empty / table to show.
   * A failed fetch leaves `ordersLoaded` false, so `showEmpty` needs no
   * `!error` guard: that would also hide the empty state after a failed
   * status update (which sets the same error but keeps the orders loaded).
   * `showLoading` keeps the guard so a failed fetch doesn't spin forever.
   * The error banner stays a sibling above this block either way.
   */
  const hasRows = filteredOrders.length > 0;
  const showLoading = !hasRows && (!ordersLoaded || isLoading) && !error;
  const showEmpty = !hasRows && ordersLoaded && !isLoading;

  // Handlers
  const handleStatusChange = useCallback(async (orderId: number, newStatus: OrderStatus) => {
    const result = await updateOrderStatus(orderId, newStatus);
    if (!result.success) {
      console.error('Failed to update order status:', result.error);
    }
  }, [updateOrderStatus]);

  const handleRefresh = useCallback(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <>
      <AdminHeader title="Order Management" />

      <main className="admin-main">
        {/* Stats Summary Cards */}
        <StatTileGrid cols={4}>
          <StatTile
            value={stats.total}
            label="Total Orders"
            className="order-stat-card"
            onClick={() => setStatusFilter('all')}
          />
          <StatTile
            value={stats.pending}
            label="Pending"
            className="order-stat-card order-stat-card--pending"
            onClick={() => setStatusFilter('pending')}
          />
          <StatTile
            value={stats.processing}
            label="Shipped"
            className="order-stat-card order-stat-card--processing"
            onClick={() => setStatusFilter('shipped')}
          />
          <StatTile
            value={stats.completed}
            label="Completed"
            className="order-stat-card order-stat-card--completed"
            onClick={() => setStatusFilter('paid')}
          />
        </StatTileGrid>

        <div className="admin-card">
          <div className="order-management-header">
            <div className="order-management-header__info">
              <h2>Orders</h2>
              <p className="subtitle">{filteredOrders.length} orders found</p>
            </div>

           <RefreshButton onClick={handleRefresh} isLoading={isLoading} />
          </div>

          <div className="filters-section">
            <div className="admin-search-wrapper">
              <SearchBar
                placeholder="Search by ID, customer or email..."
                navigateOnEnter={false}
                value={searchQuery}
                onChange={setSearchQuery}
              />
            </div>

            <select
              className="status-filter"
              aria-label="Filter by order status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
            >
              <option value="all">All Status</option>
              {ORDER_STATUS_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="error-message">
              <span>⚠️ {error}</span>
              <button onClick={handleRefresh} className="btn-link">Retry</button>
            </div>
          )}

          {showLoading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading orders...</p>
            </div>
          ) : showEmpty ? (
            <div className="empty-state">
              <div className="empty-state__icon">📋</div>
              <h3>No orders found</h3>
              <p>{orders.length === 0 ? 'No orders placed yet' : 'Try adjusting your filters'}</p>
            </div>
          ) : hasRows ? (
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => (
                    <tr key={order.id}>
                      <td className="order-id">#{order.id}</td>
                      <td>
                        <div className="customer-cell">
                          <div className="customer-name">{order.User?.username || 'Unknown'}</div>
                          <div className="customer-email">{order.User?.email || '—'}</div>
                        </div>
                      </td>
                      <td className="items-cell">{getOrderItemCount(order)} items</td>
                      <td className="amount-cell">${order.totalAmount.toFixed(2)}</td>
                      <td className="date-cell">{formatDate(order.createdAt)}</td>
                      <td>
                        <select
                          className={`status-select ${getStatusClass(order.status)}`}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                          aria-label={`Change status for order #${order.id}`}
                        >
                          {ORDER_STATUS_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn action-btn--view"
                            onClick={() => setSelectedOrder(order)}
                            title="View Details"
                            aria-label={`View details for order #${order.id}`}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null /* Fetch failed with no rows: the error banner above is the whole story. */}
        </div>
      </main>

      {/* Modal Component */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          variant="admin"
        />
      )}
    </>
  );
};

export default OrderManagement;