import { API_BASE_URL } from '../../../../services/api/apiConfig';

export const getBookImageUrl = (image) => {
  if (!image) return '';
  if (/^(https?:|blob:|data:)/i.test(image)) return image;
  return `${API_BASE_URL}/uploads/${encodeURIComponent(image)}`;
};
