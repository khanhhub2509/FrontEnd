import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn((url) => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(url.includes('/books')
      ? [{ id: 1, bookName: 'Nhà giả kim', image: 'cover.jpg', price: 99000, quantity: 4, category: { name: 'Văn học' }, author: { name: 'Paulo Coelho' } }]
      : [{ id: 1, name: 'Văn học' }]),
  }));
});

afterEach(() => jest.restoreAllMocks());

test('renders bookstore customer interface', async () => {
  render(<App />);

  expect(
    screen.getByRole('heading', {
      name: /Tìm cuốn sách tiếp theo cho kệ sách của bạn/i,
    }),
  ).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Sách nổi bật/i })).toBeInTheDocument();
  expect(await screen.findByRole('button', { name: /Thêm vào giỏ/i })).toBeInTheDocument();
});
