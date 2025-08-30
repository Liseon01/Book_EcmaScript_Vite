let messageEl;
let submitBtn;
let cancelBtn;

const COLORS = {
  success: { color: '#28a745', bg: '#d4edda', border: '#c3e6cb' },
  error:   { color: '#dc3545', bg: '#f8d7da', border: '#f5c6cb' },
};

export const ui = {
  init({ messageElement, submitButton, cancelButton }) {
    messageEl = messageElement;
    submitBtn = submitButton;
    cancelBtn = cancelButton;
  },

  showSuccess(msg, timeout = 3000) {
    showMessage(msg, 'success', timeout);
  },

  showError(msg, timeout = 5000) {
    showMessage(msg, 'error', timeout);
  },

  hideMessage() {
    if (!messageEl) return;
    messageEl.style.display = 'none';
    messageEl.style.backgroundColor = '';
    messageEl.style.borderColor = '';
  },

  setSubmitState(disabled, textWhenDisabled, textWhenIdle) {
    if (!submitBtn) return;
    submitBtn.disabled = disabled;
    submitBtn.textContent = disabled ? textWhenDisabled : (textWhenIdle ?? '도서 등록');
  },

  showCancel(show = true) {
    if (!cancelBtn) return;
    cancelBtn.style.display = show ? 'inline-block' : 'none';
  },
};

function showMessage(message, type, timeout) {
  if (!messageEl) return;
  const theme = COLORS[type] ?? COLORS.success;
  messageEl.textContent = message;
  messageEl.style.display = 'block';
  messageEl.style.color = theme.color;
  messageEl.style.backgroundColor = theme.bg;
  messageEl.style.borderColor = theme.border;

  if (timeout > 0) {
    window.clearTimeout(showMessage._timer);
    showMessage._timer = window.setTimeout(() => {
      if (messageEl) messageEl.style.display = 'none';
    }, timeout);
  }
}
