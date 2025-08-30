// CSS (Vite/webpack 등 번들 환경 가정)
import './css/style.css';

// 모듈
import { booksApi } from './modules/api.js';
import { ui } from './modules/ui.js';
import { formatDate, toISODate, dom, stringUtils } from './utils/helpers.js';
import { validateBook } from './modules/validation.js';

// 상태
let editingBookId = null;

// DOM 캐시
let bookForm;
let bookTableBody;
let submitButton;
let cancelButton;
let formErrorSpan;

document.addEventListener('DOMContentLoaded', () => {
  // 요소 획득
  bookForm = dom.qs('#bookForm');
  bookTableBody = dom.qs('#bookTableBody');
  submitButton = dom.qs('button[type="submit"]');
  cancelButton = dom.qs('.cancel-btn');
  formErrorSpan = dom.qs('#formError');

  // UI 초기화
  ui.init({
    messageElement: formErrorSpan,
    submitButton,
    cancelButton,
  });

  // 이벤트
  setupEvents();

  // 초기 목록 로드
  loadBooks();
});

function setupEvents() {
  // 폼 제출
  bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleFormSubmit();
  });

  // 취소 -> 폼 리셋
  cancelButton.addEventListener('click', () => resetForm());

  // 테이블 이벤트 위임 (수정/삭제)
  bookTableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (!id) return;

    if (btn.dataset.action === 'edit') {
      onEdit(id);
    } else if (btn.dataset.action === 'delete') {
      onDelete(id, btn.dataset.title || '');
    }
  });
}

async function handleFormSubmit() {
  // 입력 수집
  const fd = new FormData(bookForm);

  const rawPrice = stringUtils.trim(fd.get('price'));
  const bookData = {
    title: stringUtils.trim(fd.get('title')),
    author: stringUtils.trim(fd.get('author')),
    isbn: stringUtils.trim(fd.get('isbn')),
    price: rawPrice === '' ? null : Number(rawPrice),
    publishDate: fd.get('publishDate') || null,
    detailRequest: {}, // 서버 요구: 항상 포함
  };

  // 검증
  const v = validateBook(bookData);
  if (!v.ok) {
    ui.showError(v.message);
    focusOnField(v.field);
    return;
  }

  try {
    if (editingBookId) {
      // 수정
      ui.setSubmitState(true, '수정 중...', '도서 수정');
      await booksApi.updateBook(editingBookId, bookData);
      ui.showSuccess('도서가 성공적으로 수정되었어!');
      resetForm();
    } else {
      // 등록
      ui.setSubmitState(true, '등록 중...', '도서 등록');
      await booksApi.createBook(bookData);
      ui.showSuccess('도서가 성공적으로 등록되었어!');
      bookForm.reset();
    }
    await loadBooks();
  } catch (e) {
    ui.showError(e.message);
  } finally {
    ui.setSubmitState(false, undefined, editingBookId ? '도서 수정' : '도서 등록');
  }
}

function focusOnField(name) {
  const el = dom.qs(`[name="${name}"]`);
  if (el) el.focus();
}

async function onEdit(bookId) {
  try {
    const book = await booksApi.getBook(bookId);
    fillFormWithBookData(book);
    setEditMode(bookId);
  } catch (e) {
    ui.showError(e.message);
  }
}

async function onDelete(bookId, title) {
  if (!confirm(`제목 = ${title} 도서를 정말로 삭제할래?`)) return;
  try {
    await booksApi.deleteBook(bookId);
    ui.showSuccess('도서를 삭제했어.');
    await loadBooks();
  } catch (e) {
    ui.showError(e.message);
  }
}

function fillFormWithBookData(book) {
  bookForm.title.value = book.title ?? '';
  bookForm.author.value = book.author ?? '';
  bookForm.isbn.value = book.isbn ?? '';
  bookForm.price.value = (book.price ?? '') === '' ? '' : String(book.price);
  bookForm.publishDate.value = toISODate(book.publishDate);
}

function setEditMode(bookId) {
  editingBookId = bookId;
  submitButton.textContent = '도서 수정';
  ui.showCancel(true);
  bookForm.title.focus();
}

function resetForm() {
  bookForm.reset();
  editingBookId = null;
  submitButton.textContent = '도서 등록';
  ui.showCancel(false);
  ui.hideMessage();
  bookForm.title.focus();
}

async function loadBooks() {
  try {
    const books = await booksApi.getBooks();
    renderBookTable(books ?? []);
  } catch (e) {
    ui.showError(e.message);
    renderErrorRow(e.message);
  }
}

function renderBookTable(books) {
  bookTableBody.innerHTML = ''; // 초기화

  if (!Array.isArray(books) || books.length === 0) {
    const tr = dom.ce('tr');
    const td = dom.ce('td');
    td.colSpan = 6;
    td.style.textAlign = 'center';
    td.style.color = '#666';
    td.style.padding = '20px';
    td.textContent = '등록된 도서가 없습니다.';
    tr.append(td);
    bookTableBody.append(tr);
    return;
  }

  for (const book of books) {
    bookTableBody.append(createBookRow(book));
  }
}

function createBookRow(book) {
  const tr = dom.ce('tr');

  const tdTitle = dom.ce('td');  tdTitle.textContent = book.title ?? '';
  const tdAuthor = dom.ce('td'); tdAuthor.textContent = book.author ?? '';
  const tdIsbn = dom.ce('td');   tdIsbn.textContent = book.isbn ?? '';
  const tdPrice = dom.ce('td');  tdPrice.textContent = (book.price ?? '-') + '';
  const tdDate = dom.ce('td');   tdDate.textContent = book.publishDate ? formatDate(book.publishDate) : '-';

  const tdAct = dom.ce('td', 'action-buttons');
  const editBtn = dom.ce('button', 'edit-btn');
  editBtn.textContent = '수정';
  editBtn.dataset.action = 'edit';
  editBtn.dataset.id = book.id;

  const delBtn = dom.ce('button', 'delete-btn');
  delBtn.textContent = '삭제';
  delBtn.dataset.action = 'delete';
  delBtn.dataset.id = book.id;
  delBtn.dataset.title = book.title ?? '';

  tdAct.append(editBtn, delBtn);
  tr.append(tdTitle, tdAuthor, tdIsbn, tdPrice, tdDate, tdAct);

  return tr;
}

function renderErrorRow(message) {
  bookTableBody.innerHTML = '';
  const tr = dom.ce('tr');
  const td = dom.ce('td');
  td.colSpan = 6;
  td.style.textAlign = 'center';
  td.style.color = '#dc3545';
  td.style.padding = '20px';
  td.innerHTML = `오류: 데이터를 불러올 수 없습니다.<br>${message}`;
  tr.append(td);
  bookTableBody.append(tr);
}
