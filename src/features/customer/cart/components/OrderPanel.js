import { useEffect, useMemo, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { checkout, getApiErrorMessage, getPaymentMethods } from '../services/checkoutApi';

const phonePattern = /^[0-9+()\s-]{8,20}$/;

function OrderPanel({ customerUser, formatCurrency, items, onClearCart, onContinueShopping, onCheckoutSuccess, onRemoveItem, onUpdateQuantity, onRequireLogin, token }) {
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    paymentMethodId: '',
  });
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentError, setPaymentError] = useState('');
  const [checkoutStatus, setCheckoutStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setCustomer((current) => ({ ...current, name: current.name || customerUser?.fullName || '', phone: current.phone || customerUser?.phone || '', address: current.address || customerUser?.address || '' }));
  }, [customerUser]);

  useEffect(() => {
    let active = true;
    getPaymentMethods().then(({ data }) => {
      if (!active) return;
      const methods = Array.isArray(data) ? data : [];
      setPaymentMethods(methods);
      setCustomer((current) => ({ ...current, paymentMethodId: current.paymentMethodId || String(methods[0]?.id || '') }));
    }).catch(() => active && setPaymentError('Không thể tải phương thức thanh toán. Vui lòng thử lại sau.'));
    return () => { active = false; };
  }, []);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items],
  );

  const handleCustomerChange = (field, value) => {
    setCustomer((currentCustomer) => ({
      ...currentCustomer,
      [field]: value,
    }));
  };

  const handleCheckout = async (event) => {
    event.preventDefault();
    setCheckoutStatus('');
    if (!items.length) { setCheckoutStatus('Giỏ hàng đang trống. Vui lòng thêm sách trước khi đặt hàng.'); return; }
    if (!token) { setCheckoutStatus('Vui lòng đăng nhập trước khi đặt hàng.'); onRequireLogin(); return; }
    if (!customer.name.trim() || !customer.address.trim() || !phonePattern.test(customer.phone.trim())) { setCheckoutStatus('Vui lòng nhập họ tên, địa chỉ và số điện thoại hợp lệ.'); return; }
    if (!customer.paymentMethodId) { setCheckoutStatus('Vui lòng chọn phương thức thanh toán.'); return; }
    if (items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)) { setCheckoutStatus('Số lượng sách trong giỏ hàng không hợp lệ.'); return; }
    setIsSubmitting(true);
    try {
      const { data } = await checkout(token, { shippingAddress: customer.address.trim(), phone: customer.phone.trim(), paymentMethodId: Number(customer.paymentMethodId), items: items.map((item) => ({ productId: item.id, quantity: item.quantity })) });
      onCheckoutSuccess(data);
    } catch (error) {
      setCheckoutStatus(getApiErrorMessage(error));
    } finally { setIsSubmitting(false); }
  };

  return (
    <aside className="order-panel">
      <div className="cart-panel-heading"><h2>Đơn hàng của bạn</h2>{items.length > 0 && <Button variant="link" type="button" onClick={onClearCart}>Xóa tất cả</Button>}</div>

      <div className="cart-list">
        {items.length > 0 ? (
          items.map((item) => (
            <article className="order-item" key={item.id}>
              <img src={item.image} alt={item.title} className="cart-item-image" />
              <div>
                <strong>{item.title}</strong>
                <span>{formatCurrency(item.price)} × {item.quantity}</span>
                <b>{formatCurrency(item.price * item.quantity)}</b>
              </div>

              <div className="quantity-control">
                <Button
                  type="button"
                  aria-label={`Giảm số lượng ${item.title}`}
                  onClick={() => onUpdateQuantity(item.id, -1)} disabled={isSubmitting}
                >
                  -
                </Button>
                <span>{item.quantity}</span>
                <Button
                  type="button"
                  aria-label={`Tăng số lượng ${item.title}`}
                  onClick={() => onUpdateQuantity(item.id, 1)} disabled={isSubmitting}
                >
                  +
                </Button>
                <Button
                  className="remove-button"
                  type="button"
                  aria-label={`Xóa ${item.title}`}
                  onClick={() => onRemoveItem(item.id)} disabled={isSubmitting}
                >
                  Xóa
                </Button>
              </div>
            </article>
          ))
        ) : (
          <p className="empty-message">Giỏ hàng đang trống.</p>
        )}
      </div>

      <Button variant="outline-secondary" type="button" className="continue-shopping" onClick={onContinueShopping}>← Tiếp tục mua sắm</Button>
      <Form className="checkout-form" onSubmit={handleCheckout}>
        <div className="bill-summary">
          <div>
            <span>Tạm tính</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <div className="total">
            <span>Tổng tiền</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
        </div>

        <Form.Group controlId="customer-name">
          <Form.Label>Họ tên</Form.Label>
          <Form.Control
            type="text"
            value={customer.name}
            onChange={(event) => handleCustomerChange('name', event.target.value)}
            placeholder="Nguyễn Minh Anh" disabled={isSubmitting} required
          />
        </Form.Group>

        <Form.Group controlId="customer-phone">
          <Form.Label>Số điện thoại</Form.Label>
          <Form.Control
            type="tel"
            value={customer.phone}
            onChange={(event) => handleCustomerChange('phone', event.target.value)}
            placeholder="090..." disabled={isSubmitting} required
          />
        </Form.Group>

        <Form.Group controlId="customer-address">
          <Form.Label>Địa chỉ nhận hàng</Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            value={customer.address}
            onChange={(event) => handleCustomerChange('address', event.target.value)}
            placeholder="Số nhà, đường, phường/xã, quận/huyện" disabled={isSubmitting} required
          />
        </Form.Group>

        <Form.Group controlId="payment-method">
          <Form.Label>Phương thức thanh toán</Form.Label>
          <Form.Select
            value={customer.paymentMethodId}
            onChange={(event) => handleCustomerChange('paymentMethodId', event.target.value)}
            disabled={isSubmitting || !paymentMethods.length} required
          >
            <option value="">Chọn phương thức thanh toán</option>
            {paymentMethods.map((method) => <option key={method.id} value={method.id}>{method.name}</option>)}
          </Form.Select>
        </Form.Group>

        {paymentError ? <p className="checkout-status error" role="alert">{paymentError}</p> : null}
        {checkoutStatus ? <p className="checkout-status error" role="alert">{checkoutStatus}</p> : null}

        <Button type="submit" className="checkout-button" disabled={isSubmitting || !items.length || Boolean(paymentError)}>
          {isSubmitting ? 'Đang đặt hàng…' : 'Tiến hành đặt hàng'}
        </Button>
      </Form>
    </aside>
  );
}

export default OrderPanel;
