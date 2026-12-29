import { useState } from "react";
import { API_BASE_URL } from "../../../services/api/apiConfig";

function getErrorMessage(payload, fallback) {
  return typeof payload === "string" ? payload : payload?.message || fallback;
}

function CustomerLoginForm({ onLogin, onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }
    if (!password) {
      setError("Vui lòng nhập mật khẩu.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/customer/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.token || payload.role !== "USER") {
        setError(
          getErrorMessage(payload, "Không thể đăng nhập tài khoản khách hàng."),
        );
        return;
      }

      onLogin(payload.token, payload.user, rememberMe);
    } catch (requestError) {
      console.error("Không thể đăng nhập khách hàng:", requestError);
      setError(
        "Không thể kết nối tới máy chủ. Hãy kiểm tra backend đang chạy.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="customer-auth" aria-labelledby="customer-login-title">
      <div className="customer-auth-panel" aria-hidden="true">
        <span className="customer-auth-panel-mark">B</span>
        <p>BookNest</p>
        <h2>Mỗi cuốn sách, một hành trình mới.</h2>
        <span>Khám phá những tựa sách được chọn lọc dành cho bạn.</span>
      </div>
      <div className="customer-auth-card">
        <button
          className="auth-brand"
          type="button"
          onClick={() => onNavigate("home")}
          aria-label="Về trang chủ BookNest"
        >
          <span className="brand-mark">B</span>
          <strong>BookNest</strong>
        </button>
        <p className="eyebrow">Chào mừng trở lại</p>
        <h1 id="customer-login-title">Đăng nhập tài khoản</h1>
        <p className="customer-auth-intro">
          Đăng nhập để tiếp tục mua sắm và quản lý trải nghiệm đọc của bạn.
        </p>

        <form className="customer-auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="customer-email">Email</label>
          <input
            id="customer-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="name@example.com"
            disabled={isSubmitting}
          />

          <div className="auth-label-row">
            <label htmlFor="customer-password">Mật khẩu</label>
          </div>
          <div className="password-field">
            <input
              id="customer-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              disabled={isSubmitting}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPassword ? "Ẩn" : "Hiện"}
            </button>
          </div>

          <label className="remember-checkbox">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              disabled={isSubmitting}
            />
            <span>Ghi nhớ đăng nhập</span>
          </label>
          {error && (
            <p className="customer-login-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="customer-login-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
        <p className="auth-switch">
          Chưa có tài khoản?{" "}
          <button type="button" onClick={() => onNavigate("register")}>
            Đăng ký ngay
          </button>
        </p>
        <button
          className="back-home-link"
          type="button"
          onClick={() => onNavigate("home")}
        >
          ← Quay lại trang chủ
        </button>
      </div>
    </section>
  );
}

export default CustomerLoginForm;
