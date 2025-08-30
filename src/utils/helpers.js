export function formatDate(dateString) {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('ko-KR');
  } catch {
    return '-';
  }
}

export function toISODate(dateString) {
  if (!dateString) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export const stringUtils = {
  trim(v) { return (v ?? '').toString().trim(); },
  isEmpty(v) { return stringUtils.trim(v) === ''; },
};

export const dom = {
  qs(sel, root = document) { return root.querySelector(sel); },
  ce(tag, cls) { const el = document.createElement(tag); if (cls) el.className = cls; return el; },
};
