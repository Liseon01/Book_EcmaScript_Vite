// CSS 파일 불러오기
import './css/style.css'

// 전역 변수들
const API_BASE_URL = 'http://localhost:8080'
let editingBookId = null

// DOM 요소들
let bookForm
let bookTableBody
let submitButton
let cancelButton
let formErrorSpan

// 페이지가 로드되면 실행되는 함수
document.addEventListener('DOMContentLoaded', function() {
    console.log('페이지가 로드되었습니다.')

    // DOM 요소들 찾기
    bookForm = document.getElementById('bookForm')
    bookTableBody = document.getElementById('bookTableBody')
    submitButton = document.querySelector('button[type="submit"]')
    cancelButton = document.querySelector('.cancel-btn')
    formErrorSpan = document.getElementById('formError')

    // 이벤트 설정
    setupEvents()

    // 도서 목록 불러오기
    loadBooks()
})

// 이벤트 설정하는 함수
function setupEvents() {
    // 폼 제출 이벤트
    bookForm.addEventListener('submit', function(event) {
        event.preventDefault()
        handleFormSubmit()
    })

    // 취소 버튼 이벤트
    cancelButton.addEventListener('click', function() {
        resetForm()
    })
}

// 폼 제출 처리하는 함수
function handleFormSubmit() {
    console.log('폼이 제출되었습니다.')

    // 폼 데이터 가져오기
    const formData = new FormData(bookForm)

    // 도서 데이터 객체 만들기 (detailRequest는 비어 있어도 항상 포함)
    const rawPrice = (formData.get('price') || '').trim()
    const bookData = {
        title: (formData.get('title') || '').trim(),
        author: (formData.get('author') || '').trim(),
        isbn: (formData.get('isbn') || '').trim(),
        price: rawPrice === '' ? null : Number(rawPrice),
        publishDate: formData.get('publishDate') || null,
        detailRequest: {} // 서버 요구: 항상 포함
    }

    // 입력값 검증
    if (!checkBookData(bookData)) {
        return
    }

    console.log('검증 완료된 데이터:', bookData)

    // 수정 모드인지 확인
    if (editingBookId) {
        updateBook(editingBookId, bookData)
    } else {
        createBook(bookData)
    }
}

// 도서 데이터 검증하는 함수
function checkBookData(book) {
    // 제목 확인
    if (!book.title) {
        showErrorMessage('제목을 입력해주세요.')
        focusOnField('title')
        return false
    }

    // 저자 확인
    if (!book.author) {
        showErrorMessage('저자를 입력해주세요.')
        focusOnField('author')
        return false
    }

    // ISBN 확인
    if (!book.isbn) {
        showErrorMessage('ISBN을 입력해주세요.')
        focusOnField('isbn')
        return false
    }

    // ISBN 형식 확인 (숫자와 하이픈만 허용)
    if (!isValidIsbn(book.isbn)) {
        showErrorMessage('올바른 ISBN 형식이 아닙니다. 숫자와 하이픈(-)만 허용됩니다.')
        focusOnField('isbn')
        return false
    }

    // 가격 확인 (정수, 0보다 큼)
    if (!isValidPrice(book.price)) {
        showErrorMessage('가격은 0보다 큰 정수로 입력해주세요. 예: 15000')
        focusOnField('price')
        return false
    }

    // 출판일 확인 (YYYY-MM-DD)
    if (!isValidDate(book.publishDate)) {
        showErrorMessage('출판일을 입력해주세요. 형식: YYYY-MM-DD')
        focusOnField('publishDate')
        return false
    }

    return true
}

// ISBN 형식 검사 함수 (숫자/하이픈)
function isValidIsbn(isbn) {
    const pattern = /^[0-9-]+$/
    return pattern.test(isbn)
}

// 가격 형식 검사 함수 (양의 정수)
function isValidPrice(price) {
    if (price === null || Number.isNaN(price)) return false
    if (!Number.isInteger(price)) return false
    return price > 0
}

// 날짜 형식 검사 함수 (YYYY-MM-DD)
function isValidDate(yyyyMMdd) {
    if (!yyyyMMdd) return false
    if (!/^\d{4}-\d{2}-\d{2}$/.test(yyyyMMdd)) return false
    // 날짜 유효성 간단 체크
    const d = new Date(yyyyMMdd)
    return !isNaN(d.getTime())
}

// 특정 필드에 포커스 주는 함수
function focusOnField(fieldName) {
    const field = document.querySelector(`[name="${fieldName}"]`)
    if (field) {
        field.focus()
    }
}

// 새 도서 등록 함수
function createBook(bookData) {
    console.log('도서 등록 시작')

    // 버튼 비활성화
    setButtonState(true, '등록 중...')

    // 서버에 데이터 보내기
    fetch(`${API_BASE_URL}/api/books`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookData)
    })
    .then(function(response) {
        if (!response.ok) {
            return response.text().then(function(text) {
                let msg = '도서 등록에 실패했습니다.'
                try {
                    const obj = JSON.parse(text || '{}')
                    msg = obj.message || msg
                } catch {}
                throw new Error(msg)
            })
        }
        return response.json()
    })
    .then(function(result) {
        console.log('등록 성공:', result)
        showSuccessMessage('도서가 성공적으로 등록되었습니다!')
        bookForm.reset()
        loadBooks()
    })
    .catch(function(error) {
        console.error('등록 오류:', error)
        showErrorMessage(error.message)
    })
    .finally(function() {
        setButtonState(false, '도서 등록')
    })
}

// 도서 정보 수정 함수
function updateBook(bookId, bookData) {
    console.log('도서 수정 시작:', bookId)

    // 버튼 비활성화
    setButtonState(true, '수정 중...')

    // 서버에 데이터 보내기 (detailRequest는 항상 포함)
    if (!('detailRequest' in bookData)) bookData.detailRequest = {}

    fetch(`${API_BASE_URL}/api/books/${bookId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookData)
    })
    .then(function(response) {
        if (!response.ok) {
            return response.text().then(function(text) {
                let msg = '도서 수정에 실패했습니다.'
                try {
                    const obj = JSON.parse(text || '{}')
                    msg = obj.message || msg
                } catch {}
                throw new Error(msg)
            })
        }
        return response.json()
    })
    .then(function(result) {
        console.log('수정 성공:', result)
        showSuccessMessage('도서가 성공적으로 수정되었습니다!')
        resetForm()
        loadBooks()
    })
    .catch(function(error) {
        console.error('수정 오류:', error)
        showErrorMessage(error.message)
    })
    .finally(function() {
        setButtonState(false, '도서 등록')
    })
}

// 도서 삭제 함수 (전역 함수로 만들어야 HTML onclick에서 호출 가능)
window.deleteBook = function(bookId, bookTitle) {
    if (!confirm(`제목 = ${bookTitle} 도서를 정말로 삭제하시겠습니까?`)) {
        return
    }

    console.log('도서 삭제 시작:', bookId)

    // 서버에서 삭제하기
    fetch(`${API_BASE_URL}/api/books/${bookId}`, {
        method: 'DELETE'
    })
    .then(function(response) {
        if (!response.ok) {
            return response.text().then(function(text) {
                let msg = '도서 삭제에 실패했습니다.'
                try {
                    const obj = JSON.parse(text || '{}')
                    msg = obj.message || msg
                } catch {}
                throw new Error(msg)
            })
        }
        console.log('삭제 성공')
        showSuccessMessage('도서가 성공적으로 삭제되었습니다!')
        loadBooks()
    })
    .catch(function(error) {
        console.error('삭제 오류:', error)
        showErrorMessage(error.message)
    })
}

// 도서 편집 모드로 전환 함수 (전역 함수)
window.editBook = function(bookId) {
    console.log('도서 편집 시작:', bookId)

    // 서버에서 도서 정보 가져오기
    fetch(`${API_BASE_URL}/api/books/${bookId}`)
    .then(function(response) {
        if (!response.ok) {
            return response.text().then(function(text) {
                let msg = '도서 정보를 가져올 수 없습니다.'
                try {
                    const obj = JSON.parse(text || '{}')
                    msg = obj.message || msg
                } catch {}
                throw new Error(msg)
            })
        }
        return response.json()
    })
    .then(function(book) {
        console.log('도서 정보:', book)
        fillFormWithBookData(book)
        setEditMode(bookId)
    })
    .catch(function(error) {
        console.error('편집 오류:', error)
        showErrorMessage(error.message)
    })
}

// 폼에 도서 데이터 채우는 함수
function fillFormWithBookData(book) {
    bookForm.title.value = book.title || ''
    bookForm.author.value = book.author || ''
    bookForm.isbn.value = book.isbn || ''
    bookForm.price.value = (book.price ?? '') // 0일 수도 있으니 null/undefined만 빈칸
    bookForm.publishDate.value = book.publishDate || ''
}

// 편집 모드로 설정하는 함수
function setEditMode(bookId) {
    editingBookId = bookId
    submitButton.textContent = '도서 수정'
    cancelButton.style.display = 'inline-block'
    bookForm.title.focus()
}

// 폼 초기화 함수
function resetForm() {
    bookForm.reset()
    editingBookId = null
    submitButton.textContent = '도서 등록'
    cancelButton.style.display = 'none'
    hideMessage()
    bookForm.title.focus()
}

// 도서 목록 불러오는 함수
function loadBooks() {
    console.log('도서 목록 불러오는 중...')

    fetch(`${API_BASE_URL}/api/books`)
    .then(function(response) {
        if (!response.ok) {
            return response.text().then(function(text) {
                let msg = '도서 목록을 불러올 수 없습니다.'
                try {
                    const obj = JSON.parse(text || '{}')
                    msg = obj.message || msg
                } catch {}
                throw new Error(msg)
            })
        }
        return response.json()
    })
    .then(function(books) {
        console.log(`${books.length}권의 도서 데이터를 받았습니다.`)
        showBookTable(books)
    })
    .catch(function(error) {
        console.error('목록 로드 오류:', error)
        showErrorMessage(error.message)
        showErrorTable(error.message)
    })
}

// 도서 목록 테이블에 표시하는 함수
function showBookTable(books) {
    // 테이블 내용 초기화
    bookTableBody.innerHTML = ''

    // 도서가 없는 경우
    if (books.length === 0) {
        bookTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: #666; padding: 20px;">
                    등록된 도서가 없습니다.
                </td>
            </tr>
        `
        return
    }

    // 각 도서 데이터로 테이블 행 만들기
    for (let i = 0; i < books.length; i++) {
        const book = books[i]
        const row = createBookRow(book)
        bookTableBody.appendChild(row)
    }
}

// 도서 한 권의 테이블 행을 만드는 함수
function createBookRow(book) {
    const row = document.createElement('tr')

    // 안전한 값 추출
    const title = book.title || ''
    const author = book.author || ''
    const isbn = book.isbn || ''
    const price = (book.price ?? '-') // 0 가능
    const publishDate = book.publishDate ? formatDate(book.publishDate) : '-'

    row.innerHTML = `
        <td>${title}</td>
        <td>${author}</td>
        <td>${isbn}</td>
        <td>${price}</td>
        <td>${publishDate}</td>
        <td class="action-buttons">
            <button class="edit-btn" onclick="editBook(${book.id})">수정</button>
            <button class="delete-btn" onclick="deleteBook(${book.id}, '${title.replace(/'/g, "\\'")}')">삭제</button>
        </td>
    `

    return row
}

// 날짜를 보기 좋은 형식으로 변환하는 함수
function formatDate(dateString) {
    if (!dateString) return '-'

    try {
        const date = new Date(dateString)
        return date.toLocaleDateString('ko-KR')
    } catch (error) {
        console.error('날짜 형식 오류:', error)
        return dateString
    }
}

// 오류 테이블 표시하는 함수
function showErrorTable(errorMessage) {
    bookTableBody.innerHTML = `
        <tr>
            <td colspan="6" style="text-align: center; color: #dc3545; padding: 20px;">
                오류: 데이터를 불러올 수 없습니다.<br>
                ${errorMessage}
            </td>
        </tr>
    `
}

// 버튼 상태 설정하는 함수
function setButtonState(isDisabled, text) {
    submitButton.disabled = isDisabled
    submitButton.textContent = text
}

// 성공 메시지 표시 함수
function showSuccessMessage(message) {
    formErrorSpan.textContent = message
    formErrorSpan.style.display = 'block'
    formErrorSpan.style.color = '#28a745'
    formErrorSpan.style.backgroundColor = '#d4edda'
    formErrorSpan.style.borderColor = '#c3e6cb'

    // 3초 후 메시지 숨기기
    setTimeout(function() {
        hideMessage()
    }, 3000)
}

// 오류 메시지 표시 함수
function showErrorMessage(message) {
    formErrorSpan.textContent = message
    formErrorSpan.style.display = 'block'
    formErrorSpan.style.color = '#dc3545'
    formErrorSpan.style.backgroundColor = '#f8d7da'
    formErrorSpan.style.borderColor = '#f5c6cb'

    // 5초 후 메시지 숨기기
    setTimeout(function() {
        hideMessage()
    }, 5000)
}

// 메시지 숨기는 함수
function hideMessage() {
    formErrorSpan.style.display = 'none'
    formErrorSpan.style.backgroundColor = ''
    formErrorSpan.style.borderColor = ''
}
