import { useEffect, useState } from "react";
import {
  getApiErrorMessage,
  getMyOrders,
} from "../../cart/services/checkoutApi";
import { formatOrderDate } from "../utils/formatOrderDate";

const statusClass = (status) =>
  ({
    "Chờ xác nhận": "pending",
    "Đã xác nhận": "confirmed",
    "Đang giao hàng": "shipping",
    "Đã giao hàng": "delivered",
    "Đã hủy": "cancelled",
  })[status] || "default";
const newestFirst = (orders) =>
  [...orders].sort((first, second) => Number(second.id) - Number(first.id));

function OrderHistory({
  formatCurrency,
  onContinueShopping,
  onViewOrder,
  token,
}) {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setError("Vui lòng đăng nhập để xem lịch sử đơn hàng.");
      return undefined;
    }
    let active = true;
    getMyOrders(token)
      .then(({ data }) => {
        if (active) {
          setOrders(newestFirst(Array.isArray(data) ? data : []));
          setStatus("done");
        }
      })
      .catch(
        (requestError) =>
          active &&
          (setError(getApiErrorMessage(requestError)), setStatus("error")),
      );
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <section className="order-history page-heading">
      <p className="eyebrow">Tài khoản</p>
      <h1>Đơn hàng của tôi</h1>
      {status === "loading" && <p>Đang tải đơn hàng…</p>}
      {status === "error" && (
        <p className="checkout-status error" role="alert">
          {error}
        </p>
      )}
      {status === "done" &&
        (orders.length ? (
          <div className="order-history-list">
            {orders.map((order) => (
              <article key={order.id} className="history-item">
                <div>
                  <strong>Đơn hàng #{order.id}</strong>
                  <span>Ngày đặt: {formatOrderDate(order.orderDate)}</span>
                  <span>
                    {order.paymentMethod || "Chưa xác định"} ·{" "}
                    {order.shippingAddress}
                  </span>
                </div>
                <div className="history-actions">
                  <span className={`status-pill ${statusClass(order.status)}`}>
                    {order.status}
                  </span>
                  <b>{formatCurrency(order.totalAmount)}</b>
                  <button type="button" onClick={() => onViewOrder(order.id)}>
                    Xem chi tiết
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p>Bạn chưa có đơn hàng nào.</p>
        ))}
      <button
        className="btn checkout-button history-back"
        type="button"
        onClick={onContinueShopping}
      >
        Tiếp tục mua sắm
      </button>
    </section>
  );
}

export default OrderHistory;
