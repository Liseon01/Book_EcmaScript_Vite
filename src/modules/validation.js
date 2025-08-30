import { stringUtils } from '../utils/helpers.js';

export function isValidIsbn(isbn) {
  return /^[0-9-]+$/.test(isbn);
}
export function isValidPrice(price) {
  if (price === null || Number.isNaN(price)) return false;
  if (!Number.isInteger(price)) return false;
  return price > 0;
}
export function isValidDate(yyyyMMdd) {
  if (!yyyyMMdd) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(yyyyMMdd)) return false;
  const d = new Date(yyyyMMdd);
  return !Number.isNaN(d.getTime());
}

export function validateBook(book) {
  const title = stringUtils.trim(book.title);
  const author = stringUtils.trim(book.author);
  const isbn = stringUtils.trim(book.isbn);

  if (title === '') return { ok: false, field: 'title', message: '제목을 입력해줘.' };
  if (author === '') return { ok: false, field: 'author', message: '저자를 입력해줘.' };
  if (isbn === '') return { ok: false, field: 'isbn', message: 'ISBN을 입력해줘.' };
  if (!isValidIsbn(isbn)) return { ok: false, field: 'isbn', message: 'ISBN은 숫자와 하이픈(-)만 허용.' };
  if (!isValidPrice(book.price)) return { ok: false, field: 'price', message: '가격은 0보다 큰 정수.' };
  if (!isValidDate(book.publishDate)) return { ok: false, field: 'publishDate', message: '출판일 형식은 YYYY-MM-DD.' };
  return { ok: true };
}

export function validateField(name, value) {
  switch (name) {
    case 'title': return { valid: !stringUtils.isEmpty(value), message: '제목을 입력해줘.' };
    case 'author': return { valid: !stringUtils.isEmpty(value), message: '저자를 입력해줘.' };
    case 'isbn': return { valid: isValidIsbn(value), message: '숫자/하이픈만 허용.' };
    case 'price': {
      const n = Number(value);
      return { valid: isValidPrice(Number.isNaN(n) ? null : n), message: '0보다 큰 정수.' };
    }
    case 'publishDate': return { valid: isValidDate(value), message: 'YYYY-MM-DD 형식.' };
    default: return { valid: true, message: '' };
  }
}
