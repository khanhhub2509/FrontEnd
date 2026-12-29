import { useEffect, useMemo, useState } from 'react';
import './App.css';
import CategoryStrip from './features/customer/home/components/CategoryStrip';
import FeaturedBooks from './features/customer/home/components/FeaturedBooks';
import Header from './features/customer/home/components/Header';
import Hero from './features/customer/home/components/Hero';
import OrderPanel from './features/customer/cart/components/OrderPanel';
import OrderHistory from './features/customer/orders/components/OrderHistory';
import CustomerOrderDetail from './features/customer/orders/components/CustomerOrderDetail';
import AdminList from './features/admin/admins/components/AdminList';
import AddAdminForm from './features/admin/admins/components/AddAdminForm';
import AdminLoginForm from './features/auth/components/AdminLoginForm';
import CustomerLoginForm from './features/auth/components/CustomerLoginForm';
import CustomerRegisterForm from './features/auth/components/CustomerRegisterForm';
import ForgotPasswordPage from './features/auth/components/ForgotPasswordPage';
import CustomerManagement from './features/admin/customers/components/CustomerManagement';
import EditAdminForm from './features/admin/admins/components/EditAdminForm';
import EditCustomerForm from './features/admin/customers/components/EditCustomerForm';
import PaymentMethodManagement from './features/admin/payment-methods/components/PaymentMethodManagement';
import EditPaymentMethodForm from './features/admin/payment-methods/components/EditPaymentMethodForm';
import PublisherManagement from './features/admin/publishers/components/PublisherManagement';
import EditPublisherForm from './features/admin/publishers/components/EditPublisherForm';
import AuthorManagement from './features/admin/authors/components/AuthorManagement';
import EditAuthorForm from './features/admin/authors/components/EditAuthorForm';
import CategoryManagement from './features/admin/categories/components/CategoryManagement';
import EditCategoryForm from './features/admin/categories/components/EditCategoryForm';
import BookManagement from './features/admin/books/components/BookManagement';
import EditBookForm from './features/admin/books/components/EditBookForm';
import OrderManagement from './features/admin/orders/components/OrderManagement';
import EditOrderForm from './features/admin/orders/components/EditOrderForm';
import OrderDetailView from './features/admin/orders/components/OrderDetailView';
import AdminLayout from './components/layout/AdminLayout/AdminLayout';
import {
  formatCurrency,
} from './features/customer/home/components/bookData';
import { getBookImageUrl } from './features/customer/home/components/bookImage';
import { API_BASE_URL } from './services/api/apiConfig';

const ALL_CATEGORIES = 'Tất cả';
const CART_STORAGE_KEY = 'booknest.cart';
const PAGE_PATHS = {
  home: '/', cart: '/cart', success: '/success', 'my-orders': '/orders', 'my-order-detail': '/orders/detail', login: '/login', register: '/register', 'forgot-password': '/forgot-password', 'admin-login': '/admin/login', dashboard: '/admin/dashboard', admins: '/admin/admins', 'add-admin': '/admin/admins/new', 'edit-admin': '/admin/admins/edit', customers: '/admin/customers', 'edit-customer': '/admin/customers/edit', 'payment-methods': '/admin/payment-methods', 'edit-payment-method': '/admin/payment-methods/edit', publishers: '/admin/publishers', 'edit-publisher': '/admin/publishers/edit', authors: '/admin/authors', 'edit-author': '/admin/authors/edit', categories: '/admin/categories', 'edit-category': '/admin/categories/edit', books: '/admin/books', 'edit-book': '/admin/books/edit', orders: '/admin/orders', 'edit-order': '/admin/orders/edit', 'order-detail': '/admin/orders/detail',
};
const getPageFromPath = (pathname) => Object.entries(PAGE_PATHS).find(([, path]) => path === pathname)?.[0] || (pathname.startsWith('/admin') ? 'dashboard' : 'home');
const getCustomerOrderIdFromUrl = () => {
  const value = Number(new URLSearchParams(window.location.search).get('id'));
  return Number.isInteger(value) && value > 0 ? value : null;
};

const loadCart = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    return Array.isArray(stored) ? stored.filter((item) => Number.isInteger(item?.id) && item.quantity > 0 && Number.isFinite(item.price)) : [];
  } catch { return []; }
};

const toHomeBook = (book) => ({
  id: book.id,
  title: book.bookName || 'Chưa đặt tên',
  author: book.author?.name || 'Chưa có tác giả',
  category: book.category?.name || 'Chưa phân loại',
  price: Number(book.price) || 0,
  originalPrice: Number(book.price) || 0,
  tag: book.publishYear ? `XB ${book.publishYear}` : 'Sách hay',
  color: '#315f72',
  image: getBookImageUrl(book.image),
  rating: null,
  sold: null,
  stock: Number(book.quantity) || 0,
  publishYear: book.publishYear,
  description: book.publisher?.name ? `Nhà xuất bản: ${book.publisher.name}` : 'Khám phá tựa sách đang có tại BookNest.',
});

const sortBooks = (bookList, sortBy) =>
  [...bookList].sort((firstBook, secondBook) => {
    if (sortBy === 'price-asc') {
      return firstBook.price - secondBook.price;
    }

    if (sortBy === 'rating') {
      return secondBook.rating - firstBook.rating;
    }

    if (sortBy === 'sold') {
      return secondBook.sold - firstBook.sold;
    }

    return firstBook.id - secondBook.id;
  });

function App() {
  const [page, setPage] = useState(() => getPageFromPath(window.location.pathname));
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [sortBy, setSortBy] = useState('featured');
  const [cartItems, setCartItems] = useState(loadCart);
  const [cartNotice, setCartNotice] = useState('');
  const [homeBooks, setHomeBooks] = useState([]);
  const [homeCategories, setHomeCategories] = useState([]);
  const [isHomeLoading, setIsHomeLoading] = useState(true);
  const [homeError, setHomeError] = useState('');
  const [lastOrderTotal, setLastOrderTotal] = useState(0);
  const [lastOrderId, setLastOrderId] = useState(null);
  const [adminListVersion, setAdminListVersion] = useState(0);
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('adminToken'));
  const [customerToken, setCustomerToken] = useState(() => localStorage.getItem('customerToken') || sessionStorage.getItem('customerToken'));
  const [customerUser, setCustomerUser] = useState(() => {
    const storedUser = localStorage.getItem('customerUser') || sessionStorage.getItem('customerUser');
    try { return storedUser ? JSON.parse(storedUser) : null; } catch { return null; }
  });
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [selectedPublisher, setSelectedPublisher] = useState(null);
  const [selectedAuthor, setSelectedAuthor] = useState(null);
  const [selectedCategoryForEdit, setSelectedCategoryForEdit] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCustomerOrderId, setSelectedCustomerOrderId] = useState(getCustomerOrderIdFromUrl);

  const loadHomeData = async () => {
    setIsHomeLoading(true);
    setHomeError('');

    try {
      const [booksResponse, categoriesResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/books`),
        fetch(`${API_BASE_URL}/categories`),
      ]);

      if (!booksResponse.ok || !categoriesResponse.ok) {
        throw new Error('Không thể tải sách và thể loại từ máy chủ.');
      }

      const [bookData, categoryData] = await Promise.all([
        booksResponse.json(),
        categoriesResponse.json(),
      ]);
      setHomeBooks(Array.isArray(bookData) ? bookData.map(toHomeBook) : []);
      setHomeCategories(Array.isArray(categoryData) ? categoryData : []);
    } catch (requestError) {
      setHomeError(requestError.message || 'Không thể kết nối tới máy chủ.');
      setHomeBooks([]);
      setHomeCategories([]);
    } finally {
      setIsHomeLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (!cartNotice) return undefined;
    const timeoutId = window.setTimeout(() => setCartNotice(''), 2500);
    return () => window.clearTimeout(timeoutId);
  }, [cartNotice]);

  useEffect(() => {
    if (!customerToken) return undefined;
    let isActive = true;
    const verifyCustomerSession = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/customer/auth/me`, { headers: { Authorization: `Bearer ${customerToken}` } });
        if (!response.ok) throw new Error('Phiên đăng nhập không còn hợp lệ.');
        const user = await response.json();
        if (isActive) {
          setCustomerUser(user);
          const storage = localStorage.getItem('customerToken') ? localStorage : sessionStorage;
          storage.setItem('customerUser', JSON.stringify(user));
        }
      } catch {
        if (isActive) {
          localStorage.removeItem('customerToken');
          localStorage.removeItem('customerUser');
          sessionStorage.removeItem('customerToken');
          sessionStorage.removeItem('customerUser');
          setCustomerToken(null);
          setCustomerUser(null);
        }
      }
    };
    verifyCustomerSession();
    return () => { isActive = false; };
  }, [customerToken]);

  useEffect(() => {
    const handlePopState = () => {
      setPage(getPageFromPath(window.location.pathname));
      setSelectedCustomerOrderId(getCustomerOrderIdFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const categoryNames = useMemo(
    () => [ALL_CATEGORIES, ...homeCategories.map((category) => category.name).filter(Boolean)],
    [homeCategories],
  );

  // Cộng toàn bộ số lượng từng dòng hàng để hiển thị tổng sách trong giỏ.
  const cartCount = cartItems.length;

  const visibleBooks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    // Lọc sách theo thể loại và từ khóa, sau đó sắp xếp theo lựa chọn của người dùng.
    const filteredBooks = homeBooks.filter((book) => {
      const matchesCategory =
        selectedCategory === ALL_CATEGORIES || book.category === selectedCategory;
      const matchesQuery =
        !normalizedQuery ||
        [book.title, book.author, book.category].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        );

      return matchesCategory && matchesQuery;
    });

    return sortBooks(filteredBooks, sortBy);
  }, [homeBooks, query, selectedCategory, sortBy]);

  const handleAddToCart = (book) => {
    if (book.stock < 1) return;
    setCartNotice(`Đã thêm “${book.title}” vào giỏ hàng thành công.`);
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === book.id);

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === book.id
            ? { ...item, quantity: Math.min(item.quantity + 1, book.stock) }
            : item,
        );
      }

      return [...currentItems, { id: book.id, title: book.title, image: book.image, price: book.price, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (bookId, change) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) => {
          if (item.id !== bookId) {
            return item;
          }

          const book = homeBooks.find((currentBook) => currentBook.id === bookId);
          const nextQuantity = item.quantity + change;
          return {
            ...item,
            quantity: Math.max(0, Math.min(nextQuantity, book?.stock ?? item.quantity)),
          };
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (bookId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== bookId),
    );
  };

  const handleClearCart = () => setCartItems([]);

  const handleNavigate = (nextPage) => {
    const nextPath = PAGE_PATHS[nextPage] || PAGE_PATHS.home;
    if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewCustomerOrder = (orderId) => {
    const normalizedId = Number(orderId);
    if (!Number.isInteger(normalizedId) || normalizedId < 1) return;
    const nextPath = `${PAGE_PATHS['my-order-detail']}?id=${normalizedId}`;
    window.history.pushState({}, '', nextPath);
    setSelectedCustomerOrderId(normalizedId);
    setPage('my-order-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLogin = (token) => {
    setAdminToken(token);
    handleNavigate('dashboard');
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    setAdminToken(null);
    handleNavigate('home');
  };

  const handleCustomerLogin = (token, user, rememberMe) => {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('customerToken', token);
    storage.setItem('customerUser', JSON.stringify(user));
    setCustomerToken(token);
    setCustomerUser(user);
    handleNavigate('home');
  };

  const handleCustomerLogout = () => {
    localStorage.removeItem('customerToken');
    localStorage.removeItem('customerUser');
    sessionStorage.removeItem('customerToken');
    sessionStorage.removeItem('customerUser');
    setCustomerToken(null);
    setCustomerUser(null);
    if (page !== 'home') handleNavigate('home');
  };

  const handleCheckoutSuccess = (order) => {
    setLastOrderTotal(order.totalAmount || 0);
    setLastOrderId(order.orderId || null);
    setCartItems([]);
    localStorage.removeItem(CART_STORAGE_KEY);
    handleNavigate('success');
  };

  const renderHomePage = () => (
    <>
      <Hero query={query} onQueryChange={setQuery} />

      <CategoryStrip
        categories={categoryNames}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <section className="content-grid">
        <FeaturedBooks
          books={visibleBooks}
          formatCurrency={formatCurrency}
          onAddToCart={handleAddToCart}
          query={query}
          selectedCategory={selectedCategory}
          sortBy={sortBy}
          onQueryChange={setQuery}
          onSortChange={setSortBy}
          isLoading={isHomeLoading}
          error={homeError}
          onRetry={loadHomeData}
        />
      </section>

      <section className="support-section" id="support">
        <div>
          <p className="eyebrow">Tư vấn chọn sách</p>
          <h2>Gợi ý theo nhu cầu đọc</h2>
          <p>
            BookNest gom các đầu sách theo mục tiêu học tập, làm việc và thư
            giãn để bạn chọn nhanh hơn thay vì lướt quá nhiều lựa chọn.
          </p>
        </div>

        <div className="support-grid">
          <article>
            <span>01</span>
            <strong>Bắt đầu thói quen đọc</strong>
            <p>Ưu tiên sách ngắn, chương rõ, dễ đọc 15 phút mỗi ngày.</p>
          </article>
          <article>
            <span>02</span>
            <strong>Nâng cấp công việc</strong>
            <p>Chọn sách kỹ năng, kinh tế và tư duy hệ thống có ví dụ thực tế.</p>
          </article>
          <article>
            <span>03</span>
            <strong>Quà tặng ý nghĩa</strong>
            <p>Lọc theo độ tuổi, chủ đề và thông điệp để tặng đúng người.</p>
          </article>
        </div>
      </section>
    </>
  );

  const renderCartPage = () => (
    <section className="cart-page">
      <div className="page-heading">
        <p className="eyebrow">Giỏ hàng</p>
        <h1>Kiểm tra đơn hàng của bạn</h1>
        <p>
          Cập nhật số lượng, nhập thông tin nhận hàng và hoàn tất đặt sách tại đây.
        </p>
      </div>

      <OrderPanel
        items={cartItems}
        formatCurrency={formatCurrency}
        token={customerToken}
        customerUser={customerUser}
        onClearCart={handleClearCart}
        onContinueShopping={() => handleNavigate('home')}
        onRemoveItem={handleRemoveItem}
        onUpdateQuantity={handleUpdateQuantity}
        onCheckoutSuccess={handleCheckoutSuccess}
        onRequireLogin={() => handleNavigate('login')}
      />
    </section>
  );

  const renderSuccessPage = () => (
    <section className="success-page">
      <div className="success-card">
        <span className="success-icon">✓</span>
        <p className="eyebrow">Thanh toán thành công</p>
        <h1>Cảm ơn bạn đã đặt sách tại BookNest</h1>
        <p>
          Đơn hàng trị giá {formatCurrency(lastOrderTotal)} đã được ghi nhận.
          {lastOrderId ? ` Mã đơn hàng: #${lastOrderId}.` : ''}
          BookNest sẽ liên hệ xác nhận và giao sách trong thời gian sớm nhất.
        </p>
        <button
          className="btn checkout-button"
          type="button"
          onClick={() => handleNavigate('home')}
        >
          Tiếp tục mua sách
        </button>
        <button className="btn continue-shopping" type="button" onClick={() => handleNavigate('my-orders')}>Xem lịch sử đơn hàng</button>
      </div>
    </section>
  );

  const renderAdminPage = () => (
    <section className="page-heading">
      <p className="eyebrow">Quản trị</p>
      <h1>Danh sách Admin</h1>
      <button
        className="admin-add-button"
        type="button"
        onClick={() => handleNavigate('add-admin')}
      >
        Thêm Admin
      </button>
      <AdminList
        key={adminListVersion}
        token={adminToken}
        onEdit={(admin) => {
          setSelectedAdmin(admin);
          handleNavigate('edit-admin');
        }}
      />
    </section>
  );

  const renderAddAdminPage = () => (
    <section className="page-heading">
      <p className="eyebrow">Quản trị</p>
      <h1>Thêm Admin</h1>
      <AddAdminForm
        token={adminToken}
        onAdded={() => {
          setAdminListVersion((version) => version + 1);
          handleNavigate('admins');
        }}
      />
      <button
        className="admin-back-button"
        type="button"
        onClick={() => handleNavigate('admins')}
      >
        Quay lại danh sách Admin
      </button>
    </section>
  );

  const renderCustomerPage = () => (
    <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p>
      <h1>Quản lý khách hàng</h1>
      <p>Theo dõi, thêm mới và cập nhật thông tin khách hàng.</p>
      <CustomerManagement
        token={adminToken}
        onEdit={(customer) => {
          setSelectedCustomer(customer);
          handleNavigate('edit-customer');
        }}
      />
    </section>
  );

  const renderEditAdminPage = () => {
    if (!selectedAdmin) {
      handleNavigate('admins');
      return null;
    }

    return (
      <section className="page-heading">
        <p className="eyebrow">Quản trị</p>
        <h1>Sửa Admin</h1>
        <EditAdminForm
          admin={selectedAdmin}
          token={adminToken}
          onSaved={() => {
            setAdminListVersion((version) => version + 1);
            handleNavigate('admins');
          }}
          onCancel={() => handleNavigate('admins')}
        />
      </section>
    );
  };

  const renderEditCustomerPage = () => {
    if (!selectedCustomer) {
      handleNavigate('customers');
      return null;
    }

    return (
      <section className="page-heading customer-page">
        <p className="eyebrow">Quản trị</p>
        <h1>Sửa khách hàng</h1>
        <EditCustomerForm
          customer={selectedCustomer}
          token={adminToken}
          onSaved={() => handleNavigate('customers')}
          onCancel={() => handleNavigate('customers')}
        />
      </section>
    );
  };

  const renderPaymentMethodsPage = () => (
    <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p>
      <h1>Quản lý phương thức thanh toán</h1>
      <p>Thêm, cập nhật hoặc xóa các phương thức thanh toán sử dụng khi tạo đơn hàng.</p>
      <PaymentMethodManagement
        token={adminToken}
        onEdit={(paymentMethod) => {
          setSelectedPaymentMethod(paymentMethod);
          handleNavigate('edit-payment-method');
        }}
      />
    </section>
  );

  const renderEditPaymentMethodPage = () => {
    if (!selectedPaymentMethod) {
      handleNavigate('payment-methods');
      return null;
    }

    return (
      <section className="page-heading customer-page">
        <p className="eyebrow">Quản trị</p>
        <h1>Sửa phương thức thanh toán</h1>
        <EditPaymentMethodForm
          paymentMethod={selectedPaymentMethod}
          token={adminToken}
          onSaved={() => handleNavigate('payment-methods')}
          onCancel={() => handleNavigate('payment-methods')}
        />
      </section>
    );
  };

  const renderPublishersPage = () => (
    <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p>
      <h1>Quản lý nhà xuất bản</h1>
      <p>Theo dõi và cập nhật thông tin các nhà xuất bản sách.</p>
      <PublisherManagement token={adminToken} onEdit={(publisher) => { setSelectedPublisher(publisher); handleNavigate('edit-publisher'); }} />
    </section>
  );

  const renderEditPublisherPage = () => {
    if (!selectedPublisher) {
      handleNavigate('publishers');
      return null;
    }
    return <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p><h1>Sửa nhà xuất bản</h1>
      <EditPublisherForm publisher={selectedPublisher} token={adminToken} onSaved={() => handleNavigate('publishers')} onCancel={() => handleNavigate('publishers')} />
    </section>;
  };

  const renderAuthorsPage = () => (
    <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p>
      <h1>Quản lý tác giả</h1>
      <p>Thêm, cập nhật hoặc xóa các tác giả hiển thị cùng sách.</p>
      <AuthorManagement token={adminToken} onEdit={(author) => { setSelectedAuthor(author); handleNavigate('edit-author'); }} />
    </section>
  );

  const renderEditAuthorPage = () => {
    if (!selectedAuthor) {
      handleNavigate('authors');
      return null;
    }
    return <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p><h1>Sửa tác giả</h1>
      <EditAuthorForm author={selectedAuthor} token={adminToken} onSaved={() => handleNavigate('authors')} onCancel={() => handleNavigate('authors')} />
    </section>;
  };

  const renderCategoriesPage = () => (
    <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p>
      <h1>Quản lý thể loại</h1>
      <p>Thêm, cập nhật hoặc xóa các thể loại dùng để phân loại sách.</p>
      <CategoryManagement token={adminToken} onEdit={(category) => { setSelectedCategoryForEdit(category); handleNavigate('edit-category'); }} />
    </section>
  );

  const renderEditCategoryPage = () => {
    if (!selectedCategoryForEdit) {
      handleNavigate('categories');
      return null;
    }
    return <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p><h1>Sửa thể loại</h1>
      <EditCategoryForm category={selectedCategoryForEdit} token={adminToken} onSaved={() => handleNavigate('categories')} onCancel={() => handleNavigate('categories')} />
    </section>;
  };

  const renderBooksPage = () => (
    <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p>
      <h1>Quản lý sách</h1>
      <p>Quản lý thông tin sách, tồn kho, giá bán và các đơn vị liên quan.</p>
      <BookManagement token={adminToken} onEdit={(book) => { setSelectedBook(book); handleNavigate('edit-book'); }} />
    </section>
  );

  const renderEditBookPage = () => {
    if (!selectedBook) {
      handleNavigate('books');
      return null;
    }
    return <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p><h1>Sửa sách</h1>
      <EditBookForm book={selectedBook} token={adminToken} onSaved={() => handleNavigate('books')} onCancel={() => handleNavigate('books')} />
    </section>;
  };

  const renderOrdersPage = () => (
    <section className="page-heading customer-page">
      <p className="eyebrow">Quản trị</p>
      <h1>Quản lý đơn hàng</h1>
      <p>Theo dõi, tạo mới, cập nhật và xem chi tiết từng đơn hàng.</p>
      <OrderManagement
        token={adminToken}
        onEdit={(order) => { setSelectedOrder(order); handleNavigate('edit-order'); }}
        onViewDetail={(order) => { setSelectedOrder(order); handleNavigate('order-detail'); }}
      />
    </section>
  );

  const renderEditOrderPage = () => {
    if (!selectedOrder) { handleNavigate('orders'); return null; }
    return <section className="page-heading customer-page"><p className="eyebrow">Quản trị</p><h1>Sửa đơn hàng</h1><EditOrderForm order={selectedOrder} token={adminToken} onSaved={() => handleNavigate('orders')} onCancel={() => handleNavigate('orders')} /></section>;
  };

  const renderOrderDetailPage = () => {
    if (!selectedOrder) { handleNavigate('orders'); return null; }
    return <section className="page-heading customer-page"><p className="eyebrow">Quản trị</p><h1>Chi tiết đơn hàng</h1><OrderDetailView orderId={selectedOrder.id} token={adminToken} onBack={() => handleNavigate('orders')} /></section>;
  };

  const renderDashboardPage = () => (
    <section className="admin-dashboard">
      <p className="eyebrow">Quản trị hệ thống</p>
      <h1>Chào mừng đến với trang quản trị BookNest</h1>
      <p>Sử dụng menu bên trái để quản lý tài khoản, khách hàng, dữ liệu sách, phương thức thanh toán và đơn hàng.</p>
      <div className="admin-dashboard-actions">
        <button type="button" onClick={() => handleNavigate('books')}>Quản lý sách</button>
        <button type="button" onClick={() => handleNavigate('orders')}>Quản lý đơn hàng</button>
      </div>
    </section>
  );

  const renderAdminArea = () => {
    if (!adminToken) {
      return <AdminLoginForm onLogin={handleAdminLogin} />;
    }

    if (page === 'dashboard') return renderDashboardPage();
    if (page === 'add-admin') return renderAddAdminPage();
    if (page === 'customers') return renderCustomerPage();
    if (page === 'edit-admin') return renderEditAdminPage();
    if (page === 'edit-customer') return renderEditCustomerPage();
    if (page === 'payment-methods') return renderPaymentMethodsPage();
    if (page === 'edit-payment-method') return renderEditPaymentMethodPage();
    if (page === 'publishers') return renderPublishersPage();
    if (page === 'edit-publisher') return renderEditPublisherPage();
    if (page === 'authors') return renderAuthorsPage();
    if (page === 'edit-author') return renderEditAuthorPage();
    if (page === 'categories') return renderCategoriesPage();
    if (page === 'edit-category') return renderEditCategoryPage();
    if (page === 'books') return renderBooksPage();
    if (page === 'edit-book') return renderEditBookPage();
    if (page === 'orders') return renderOrdersPage();
    if (page === 'edit-order') return renderEditOrderPage();
    if (page === 'order-detail') return renderOrderDetailPage();
    return renderAdminPage();
  };

  const isAdminPage = page === 'admin-login' || window.location.pathname.startsWith('/admin');
  const adminContent = renderAdminArea();

  return (
    <div className="bookstore">
      {cartNotice && <div className="cart-toast" role="status" aria-live="polite">{cartNotice}</div>}
      {!isAdminPage && <Header
        cartCount={cartCount}
        currentPage={page}
        onNavigate={handleNavigate}
        customerUser={customerUser}
        onCustomerLogout={handleCustomerLogout}
      />}

      {isAdminPage && (adminToken ? <AdminLayout page={page} onNavigate={handleNavigate} onLogout={handleAdminLogout}>{adminContent}</AdminLayout> : <main>{adminContent}</main>)}
      {!isAdminPage && <main>
        {page === 'cart' && renderCartPage()}
        {page === 'success' && renderSuccessPage()}
        {page === 'my-orders' && <OrderHistory formatCurrency={formatCurrency} token={customerToken} onContinueShopping={() => handleNavigate('home')} onViewOrder={handleViewCustomerOrder} />}
        {page === 'my-order-detail' && <CustomerOrderDetail formatCurrency={formatCurrency} token={customerToken} orderId={selectedCustomerOrderId} onBack={() => handleNavigate('my-orders')} />}
        {page === 'login' && <CustomerLoginForm onLogin={handleCustomerLogin} onNavigate={handleNavigate} />}
        {page === 'register' && <CustomerRegisterForm onNavigate={handleNavigate} />}
        {page === 'forgot-password' && <ForgotPasswordPage onNavigate={handleNavigate} />}
        {page === 'home' && renderHomePage()}
      </main>}
    </div>
  );
}



export default App;
