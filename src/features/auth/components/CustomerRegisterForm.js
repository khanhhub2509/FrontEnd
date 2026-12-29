import { useState } from "react";
import { API_BASE_URL } from "../../../services/api/apiConfig";

const emailPattern = /^\S+@\S+\.\S+$/;
const phonePattern = /^[0-9+()\s-]{8,20}$/;

function CustomerRegisterForm({ onNavigate }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();
    if (
      !form.fullName.trim() ||
      !emailPattern.test(email) ||
      form.password.length < 6
    ) {
      setSuccess("");
      setError("Nhập họ tên, email hợp lệ và mật khẩu có ít nhất 6 ký tự.");
      return;
    }
    if (phone && !phonePattern.test(phone)) {
      setSuccess("");
      setError("Số điện thoại chưa đúng định dạng.");
      return;
    }
    setError("");
    setSuccess("");
    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/customer/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            fullName: form.fullName.trim(),
            email,
            phone,
            address: form.address.trim(),
          }),
        },
      );
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setError(
          typeof payload === "string"
            ? payload
            : payload?.message || "Không thể tạo tài khoản.",
        );
        return;
      }
      setSuccess("Đăng ký thành công. Bạn có thể đăng nhập ngay bây giờ.");
    } catch {
      setError("Không thể kết nối tới máy chủ. Hãy thử lại sau.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="customer-auth customer-auth-simple"
      aria-labelledby="register-title"
    >
      <div className="customer-auth-card">
        <button
          className="auth-brand"
          type="button"
          onClick={() => onNavigate("home")}
        >
          <span className="brand-mark">B</span>
          <strong>BookNest</strong>
        </button>
        <p className="eyebrow">Tài khoản mới</p>
        <h1 id="register-title">Đăng ký tài khoản</h1>
        <p className="customer-auth-intro">
          Tạo tài khoản để bắt đầu hành trình đọc sách cùng BookNest.
        </p>
        <form className="customer-auth-form" onSubmit={handleSubmit} noValidate>
          <div className="customer-register-fields">
            <div className="auth-field">
              <label htmlFor="register-name">Họ và tên</label>
              <input
                id="register-name"
                value={form.fullName}
                onChange={update("fullName")}
                autoComplete="name"
                placeholder="Nguyễn Văn A"
                disabled={isSubmitting}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                value={form.email}
                onChange={update("email")}
                autoComplete="email"
                placeholder="name@example.com"
                disabled={isSubmitting}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="register-phone">Số điện thoại</label>
              <input
                id="register-phone"
                type="tel"
                value={form.phone}
                onChange={update("phone")}
                autoComplete="tel"
                inputMode="tel"
                placeholder="0901 234 567"
                disabled={isSubmitting}
              />
            </div>
            <div className="auth-field auth-field-wide">
              <label htmlFor="register-address">Địa chỉ</label>
              <input
                id="register-address"
                value={form.address}
                onChange={update("address")}
                autoComplete="street-address"
                placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
                disabled={isSubmitting}
              />
            </div>
            <div className="auth-field auth-field-wide">
              <label htmlFor="register-password">Mật khẩu</label>
              <input
                id="register-password"
                type="password"
                value={form.password}
                onChange={update("password")}
                autoComplete="new-password"
                placeholder="Tối thiểu 6 ký tự"
                disabled={isSubmitting}
                required
              />
            </div>
          </div>
          {error && (
            <p className="customer-login-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="customer-login-success" role="status">
              {success}
            </p>
          )}
          <button
            className="customer-login-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Đang tạo tài khoản…" : "Đăng ký"}
          </button>
        </form>
        <p className="auth-switch">
          Đã có tài khoản?{" "}
          <button type="button" onClick={() => onNavigate("login")}>
            Đăng nhập
          </button>
        </p>
      </div>
    </section>
  );
}

export default CustomerRegisterForm;
