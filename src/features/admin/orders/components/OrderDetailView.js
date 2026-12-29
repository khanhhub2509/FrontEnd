import { useCallback, useEffect, useState } from "react";
import { formatOrderDate } from "../../../../utils/formatters/formatDate";
import { API_BASE_URL } from "../../../../services/api/apiConfig";
import { getBookImageUrl } from "../../../customer/home/components/bookImage";

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("vi-VN") + " ₫";

// The API may still return the old nested payment-method entity while the
// backend is being restarted. Never pass a Java/Hibernate object to React.
const displayValue = (value) => {
  if (value === null || value === undefined || value === "")
    return "Chưa có thông tin";
  if (typeof value === "object")
    return value.name || value.fullName || value.email || "Chưa có thông tin";
  return String(value);
};

const normalizeItem = (item) => ({
  id: item.id,
  bookId: item.bookId ?? item.book?.id,
  bookName: item.bookName ?? item.book?.bookName,
  image: item.image ?? item.book?.image,
  unitPrice: item.unitPrice ?? item.price ?? item.book?.price,
  quantity: item.quantity,
  lineTotal:
    item.lineTotal ??
    Number(item.price ?? item.unitPrice ?? item.book?.price ?? 0) *
      Number(item.quantity ?? 0),
});

function statusClass(status) {
  const normalized = (status || "").toLowerCase();
  if (normalized.includes("hủy")) return "cancelled";
  if (normalized.includes("hoàn thành")) return "completed";
  if (normalized.includes("giao")) return "shipping";
  if (normalized.includes("xác nhận")) return "confirmed";
  return "pending";
}

function OrderDetailView({ orderId, token, onBack }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) {
        const messages = {
          401: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          403: "Bạn không có quyền xem chi tiết đơn hàng này.",
          404: "Không tìm thấy đơn hàng cần xem.",
          500: "Máy chủ gặp sự cố. Vui lòng thử lại sau.",
        };
        throw new Error(
          messages[response.status] || "Không thể tải chi tiết đơn hàng.",
        );
      }
      const orderData = await response.json();
      setOrder(orderData);
    } catch (requestError) {
      setError(requestError.message || "Không thể kết nối tới máy chủ.");
    } finally {
      setLoading(false);
    }
  }, [orderId, token]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const performOrderAction = async (
    endpoint,
    successMessage,
    confirmationMessage,
  ) => {
    if (!order) return;
    if (confirmationMessage && !window.confirm(confirmationMessage)) return;
    setUpdatingStatus(true);
    setStatusError("");
    setStatusMessage("");
    try {
      const response = await fetch(
        `${API_BASE_URL}/orders/${order.id}${endpoint}`,
        {
          method: "PUT",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      );
      if (!response.ok) {
        const messages = {
          400: "Đơn hàng ở trạng thái hiện tại không thể thực hiện thao tác này.",
          401: "Phiên đăng nhập đã hết hạn.",
          403: "Bạn không có quyền quản lý đơn hàng.",
          404: "Không tìm thấy đơn hàng.",
          500: "Máy chủ gặp sự cố. Vui lòng thử lại sau.",
        };
        throw new Error(
          messages[response.status] ||
            "Không thể cập nhật trạng thái đơn hàng.",
        );
      }
      setOrder(await response.json());
      setStatusMessage(successMessage);
    } catch (requestError) {
      setStatusError(
        requestError.message || "Không thể cập nhật trạng thái đơn hàng.",
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading)
    return (
      <p className="admin-loading" role="status">
        Đang tải chi tiết đơn hàng…
      </p>
    );
  if (error)
    return (
      <section className="order-detail-card order-detail-feedback">
        <p className="admin-list-error" role="alert">
          {error}
        </p>
        <div>
          <button className="secondary-button" type="button" onClick={onBack}>
            Quay lại danh sách
          </button>
          <button className="primary-button" type="button" onClick={loadDetail}>
            Thử lại
          </button>
        </div>
      </section>
    );
  if (!order) return null;

  const customer = order.customer || {};
  // `items` is the DTO field; `orderDetails` keeps the page usable with the
  // currently running legacy backend until it is rebuilt and restarted.
  const items = (
    Array.isArray(order.items)
      ? order.items
      : Array.isArray(order.orderDetails)
        ? order.orderDetails
        : []
  ).map(normalizeItem);
  const subtotal =
    order.subtotal ??
    items.reduce((total, item) => total + Number(item.lineTotal || 0), 0);
  const isLocked = order.status === "Hoàn thành" || order.status === "Đã hủy";
  const canCancel = order.status === "Chờ xác nhận";

  return (
    <section className="order-detail-card">
      <div className="order-detail-heading">
        <div>
          <p className="eyebrow">Đơn hàng #{order.id}</p>
          <h2>Chi tiết đơn hàng</h2>
          <span className={`order-status ${statusClass(order.status)}`}>
            {displayValue(order.status)}
          </span>
        </div>
        <button className="secondary-button" type="button" onClick={onBack}>
          ← Quay lại danh sách
        </button>
      </div>

      <section
        className="order-status-actions"
        aria-label="Cập nhật trạng thái đơn hàng"
      >
        <div>
          <h3>Thao tác đơn hàng</h3>
          <p>
            Hệ thống sẽ tự chuyển đơn hàng sang trạng thái kế tiếp theo đúng quy
            trình.
          </p>
        </div>
        <div className="order-status-controls">
          <button
            className="primary-button"
            type="button"
            onClick={() =>
              performOrderAction(
                "/status/next",
                "Cập nhật trạng thái thành công.",
              )
            }
            disabled={updatingStatus || isLocked}
          >
            {updatingStatus
              ? "Đang cập nhật…"
              : isLocked
                ? "Không thể cập nhật"
                : "Cập nhật trạng thái"}
          </button>
          {canCancel && (
            <button
              className="table-action delete"
              type="button"
              onClick={() =>
                performOrderAction(
                  "/cancel",
                  "Hủy đơn hàng thành công.",
                  "Bạn có chắc chắn muốn hủy đơn hàng này không?",
                )
              }
              disabled={updatingStatus}
            >
              {updatingStatus ? "Đang xử lý…" : "Hủy đơn hàng"}
            </button>
          )}
        </div>
        {statusError && (
          <p className="admin-list-error" role="alert">
            {statusError}
          </p>
        )}
        {statusMessage && (
          <p className="order-status-success" role="status">
            {statusMessage}
          </p>
        )}
      </section>

      <div className="order-detail-overview">
        <section>
          <h3>Thông tin đơn hàng</h3>
          <dl>
            <div>
              <dt>Mã đơn hàng</dt>
              <dd>#{order.id}</dd>
            </div>
            <div>
              <dt>Ngày đặt</dt>
              <dd>{formatOrderDate(order.orderDate)}</dd>
            </div>
            <div>
              <dt>Phương thức thanh toán</dt>
              <dd>{displayValue(order.paymentMethod)}</dd>
            </div>
          </dl>
        </section>
        <section>
          <h3>Thông tin khách hàng</h3>
          <dl>
            <div>
              <dt>Họ và tên</dt>
              <dd>{displayValue(customer.fullName)}</dd>
            </div>
            <div>
              <dt>Số điện thoại</dt>
              <dd>{displayValue(customer.phone)}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{displayValue(customer.email)}</dd>
            </div>
            <div>
              <dt>Địa chỉ giao hàng</dt>
              <dd>{displayValue(customer.address)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="order-detail-products">
        <h3>
          Sản phẩm trong đơn hàng <span>{items.length} sản phẩm</span>
        </h3>
        <div className="customer-table-wrap">
          <table className="customer-table order-detail-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Mã SP</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="order-detail-book">
                      {item.image ? (
                        <img
                          src={getBookImageUrl(item.image)}
                          alt={`Bìa sách ${item.bookName || ""}`}
                        />
                      ) : (
                        <span className="order-detail-book-placeholder">
                          Sách
                        </span>
                      )}
                      <strong>{item.bookName || "Sách không xác định"}</strong>
                    </div>
                  </td>
                  <td>#{item.bookId ?? "—"}</td>
                  <td>{formatCurrency(item.unitPrice)}</td>
                  <td>{item.quantity ?? 0}</td>
                  <td>
                    <strong>{formatCurrency(item.lineTotal)}</strong>
                  </td>
                </tr>
              ))}
              {!items.length && (
                <tr>
                  <td colSpan="5" className="admin-empty">
                    Đơn hàng này chưa có sản phẩm.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="order-payment-summary">
        <h3>Thông tin thanh toán</h3>
        <dl>
          <div>
            <dt>Tổng tiền hàng</dt>
            <dd>{formatCurrency(subtotal)}</dd>
          </div>
          <div className="grand-total">
            <dt>Tổng thanh toán</dt>
            <dd>{formatCurrency(order.totalAmount)}</dd>
          </div>
        </dl>
      </section>
    </section>
  );
}

export default OrderDetailView;
