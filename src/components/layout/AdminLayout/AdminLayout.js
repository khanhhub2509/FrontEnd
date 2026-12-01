const adminNavigation = [
  { page: 'admins', label: 'Quản lý Admin', icon: 'AM' },
  { page: 'customers', label: 'Quản lý khách hàng', icon: 'KH' },
  { page: 'payment-methods', label: 'Quản lý phương thức thanh toán', icon: 'TT' },
  { page: 'publishers', label: 'Quản lý nhà xuất bản', icon: 'NXB' },
  { page: 'authors', label: 'Quản lý tác giả', icon: 'TG' },
  { page: 'categories', label: 'Quản lý danh mục', icon: 'DM' },
  { page: 'books', label: 'Quản lý sách', icon: 'SK' },
  { page: 'orders', label: 'Quản lý đơn hàng', icon: 'ĐH' },
];

const pageTitles = {
  dashboard: 'Bảng điều khiển', admins: 'Quản lý Admin', customers: 'Quản lý khách hàng', 'payment-methods': 'Quản lý phương thức thanh toán', publishers: 'Quản lý nhà xuất bản', authors: 'Quản lý tác giả', categories: 'Quản lý danh mục', books: 'Quản lý sách', orders: 'Quản lý đơn hàng', 'add-admin': 'Thêm Admin', 'edit-admin': 'Chỉnh sửa Admin', 'edit-customer': 'Chỉnh sửa khách hàng', 'edit-payment-method': 'Chỉnh sửa phương thức thanh toán', 'edit-publisher': 'Chỉnh sửa nhà xuất bản', 'edit-author': 'Chỉnh sửa tác giả', 'edit-category': 'Chỉnh sửa danh mục', 'edit-book': 'Chỉnh sửa sách', 'edit-order': 'Chỉnh sửa đơn hàng', 'order-detail': 'Chi tiết đơn hàng',
};

function AdminLayout({ page, onNavigate, onLogout, children }) {
  const activePage = page.startsWith('edit-') ? page.replace('edit-', '') : page;
  const title = pageTitles[page] || 'Quản trị';
  return <div className="admin-shell">
    <aside className="admin-sidebar" aria-label="Admin navigation">
      <button className="admin-brand" type="button" onClick={() => onNavigate('home')} aria-label="Về trang chủ BookNest"><span>BN</span><strong>BookNest</strong></button>
      <nav className="admin-nav">
        <button className={`admin-nav-item ${page === 'dashboard' ? 'active' : ''}`} type="button" onClick={() => onNavigate('dashboard')}><span className="admin-nav-icon">BĐK</span>Bảng điều khiển</button>
        {adminNavigation.map((item) => <button key={item.page} className={`admin-nav-item ${activePage === item.page ? 'active' : ''}`} type="button" onClick={() => onNavigate(item.page)}><span className="admin-nav-icon">{item.icon}</span>{item.label}</button>)}
      </nav>
    </aside>
    <section className="admin-workspace">
      <header className="admin-header"><div className="admin-breadcrumb"><span>Quản trị</span><span>/</span><strong>{title}</strong></div><div className="admin-account"><span className="admin-account-avatar">A</span><span>Tài khoản Admin</span><button type="button" onClick={onLogout}>Đăng xuất</button></div></header>
      <main className="admin-main">{children}</main>
    </section>
  </div>;
}

export default AdminLayout;
