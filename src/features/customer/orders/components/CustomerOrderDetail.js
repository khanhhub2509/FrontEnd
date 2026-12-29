import { useCallback, useEffect, useState } from "react";
import {
  cancelMyOrder,
  getApiErrorMessage,
  getMyOrder,
} from "../../cart/services/checkoutApi";
import { getBookImageUrl } from "../../home/components/bookImage";
import { formatOrderDate } from "../utils/formatOrderDate";

const isPending = (status) => status === "Chờ xác nhận";
const statusClass = (status) =>
  ({
    "Chờ xác nhận": "pending",
    "Đã xác nhận": "confirmed",
    "Đang giao hàng": "shipping",
    "Đã giao hàng": "delivered",
    "Đã hủy": "cancelled",
  })[status] || "default";

function CustomerOrderDetail({ formatCurrency, onBack, orderId, token }) {
  const [order, setOrder] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [success, setSuccess] = useState("");

  const loadOrder = useCallback(async () => {
    if (!token || !orderId) {
      setState("error");
      setError("Không tìm thấy đơn hàng cần xem.");
      return;
    }
    setState("loading");
    setError("");
    try {
      const { data } = await getMyOrder(token, orderId);
      setOrder(data);
      setState("done");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setState("error");
    }
  }, [orderId, token]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancel = async () => {
    setIsCancelling(true);
    setError("");
    try {
      await cancelMyOrder(token, orderId);
      setConfirming(false);
      setSuccess("Đã hủy đơn hàng thành công!");
      await loadOrder();
    } catch (requestError) {
      setConfirming(false);
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsCancelling(false);
    }
  };

  if (state === "loading")
    return (
      <section className="customer-order-detail page-heading">
        <p>Đang tải chi tiết đơn hàng…</p>
      </section>
    );
  if (state === "error")
    return (
      <section className="customer-order-detail page-heading">
        <p className="checkout-status error" role="alert">
          {error}
        </p>
        <button
          className="btn continue-shopping"
          type="button"
          onClick={onBack}
        >
          Quay lại đơn hàng
        </button>
      </section>
    );

  return (
    <section className="customer-order-detail">
      <div className="order-detail-top">
        <button className="back-order-link" type="button" onClick={onBack}>
          ← Đơn hàng của tôi
        </button>
        <span className={`status-pill ${statusClass(order.status)}`}>
          {order.status}
        </span>
      </div>
      <div className="customer-order-card">
        <p className="eyebrow">Chi tiết đơn hàng</p>
        <h1>Đơn hàng #{order.id}</h1>
        {success && (
          <p className="checkout-status success" role="status">
            {success}
          </p>
        )}
        {error && (
          <p className="checkout-status error" role="alert">
            {error}
          </p>
        )}
        <div className="customer-order-summary">
          <div>
            <span>Ngày đặt</span>
            <strong>{formatOrderDate(order.orderDate)}</strong>
          </div>
          <div>
            <span>Tổng tiền</span>
            <strong>{formatCurrency(order.totalAmount)}</strong>
          </div>
          <div>
            <span>Thanh toán</span>
            <strong>{order.paymentMethod || "Chưa xác định"}</strong>
          </div>
        </div>
        <div className="customer-order-info">
          <section>
            <h2>Người nhận</h2>
            <dl>
              <div>
                <dt>Họ tên</dt>
                <dd>{order.customer?.fullName || "—"}</dd>
              </div>
              <div>
                <dt>Số điện thoại</dt>
                <dd>{order.shippingPhone || "—"}</dd>
              </div>
              <div>
                <dt>Địa chỉ</dt>
                <dd>{order.shippingAddress || "—"}</dd>
              </div>
            </dl>
          </section>
          <section>
            <h2>Thanh toán</h2>
            <dl>
              <div>
                <dt>Phương thức</dt>
                <dd>{order.paymentMethod || "—"}</dd>
              </div>
              <div>
                <dt>Tạm tính</dt>
                <dd>{formatCurrency(order.subtotal)}</dd>
              </div>
              <div>
                <dt>Tổng thanh toán</dt>
                <dd>{formatCurrency(order.totalAmount)}</dd>
              </div>
            </dl>
          </section>
        </div>
        <section className="customer-order-products">
          <h2>Sản phẩm đã đặt</h2>
          {order.items?.map((item) => (
            <article key={item.id} className="customer-order-product">
              <img src={getBookImageUrl(item.image)} alt={item.bookName} />
              <div>
                <strong>{item.bookName}</strong>
                <span>
                  {formatCurrency(item.unitPrice)} × {item.quantity}
                </span>
              </div>
              <b>{formatCurrency(item.lineTotal)}</b>
            </article>
          ))}
        </section>
        {isPending(order.status) && (
          <button
            className="cancel-order-button"
            type="button"
            onClick={() => setConfirming(true)}
          >
            Hủy đơn hàng
          </button>
        )}
      </div>
      {confirming && (
        <div
          className="confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-order-title"
        >
          <div className="confirm-dialog">
            <h2 id="cancel-order-title">Hủy đơn hàng?</h2>
            <p>Bạn có chắc chắn muốn hủy đơn hàng này không?</p>
            <div>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={isCancelling}
              >
                Quay lại
              </button>
              <button
                className="cancel-order-button"
                type="button"
                onClick={handleCancel}
                disabled={isCancelling}
              >
                {isCancelling ? "Đang hủy…" : "Xác nhận hủy"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default CustomerOrderDetail;
