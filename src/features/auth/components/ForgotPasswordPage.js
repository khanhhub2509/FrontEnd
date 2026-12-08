function ForgotPasswordPage({ onNavigate }) {
  return <section className="customer-auth customer-auth-simple" aria-labelledby="forgot-password-title"><div className="customer-auth-card"><button className="auth-brand" type="button" onClick={() => onNavigate('home')}><span className="brand-mark">B</span><strong>BookNest</strong></button><p className="eyebrow">Hỗ trợ tài khoản</p><h1 id="forgot-password-title">Quên mật khẩu?</h1><p className="customer-auth-intro">Tính năng đặt lại mật khẩu chưa được backend hiện tại cung cấp. Vui lòng liên hệ BookNest để được hỗ trợ bảo mật tài khoản.</p><button className="customer-login-submit" type="button" onClick={() => onNavigate('login')}>Quay lại đăng nhập</button></div></section>;
}
export default ForgotPasswordPage;
