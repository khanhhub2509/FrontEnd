import axios from 'axios';
import { API_BASE_URL } from '../../../../services/api/apiConfig';

const client = axios.create({ baseURL: API_BASE_URL });

export const getPaymentMethods = () => client.get('/payment-methods');

export const checkout = (token, payload) => client.post('/api/customer/orders/checkout', payload, {
  headers: { Authorization: `Bearer ${token}` },
});

export const getMyOrders = (token) => client.get('/api/customer/orders', {
  headers: { Authorization: `Bearer ${token}` },
});

export const getMyOrder = (token, orderId) => client.get(`/api/customer/orders/${orderId}`, {
  headers: { Authorization: `Bearer ${token}` },
});

export const cancelMyOrder = (token, orderId) => client.put(`/api/customer/orders/${orderId}/cancel`, null, {
  headers: { Authorization: `Bearer ${token}` },
});

export const getApiErrorMessage = (error) => {
  const data = error.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  if (!error.response) return 'Không thể kết nối tới máy chủ. Vui lòng thử lại sau.';
  if (error.response.status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  if (error.response.status === 403) return 'Tài khoản này không có quyền thực hiện thao tác này.';
  if (error.response.status === 404) return 'Không tìm thấy dữ liệu được yêu cầu.';
  return 'Không thể hoàn tất thao tác lúc này. Vui lòng thử lại.';
};
