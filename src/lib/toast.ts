export const toast = {
  success: (msg: string) => {
    if (typeof window !== 'undefined') {
      console.log('✅ [SUCCESS]:', msg);
      showVisualToast(msg, 'success');
    }
  },
  error: (msg: string) => {
    if (typeof window !== 'undefined') {
      console.error('❌ [ERROR]:', msg);
      showVisualToast(msg, 'error');
    }
  },
  info: (msg: string) => {
    if (typeof window !== 'undefined') {
      console.log('ℹ️ [INFO]:', msg);
      showVisualToast(msg, 'info');
    }
  },
};

function showVisualToast(message: string, type: 'success' | 'error' | 'info') {
  if (typeof document === 'undefined') return;
  let container = document.getElementById('voidpdf-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'voidpdf-toast-container';
    container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:999999;display:flex;flex-direction:column;gap:8px;pointer-events:none;';
    document.body.appendChild(container);
  }

  const el = document.createElement('div');
  el.style.cssText = `
    pointer-events: auto;
    padding: 12px 20px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
    font-family: system-ui, -apple-system, sans-serif;
    color: #fff;
    backdrop-filter: blur(20px);
    border: 1px solid ${type === 'success' ? 'rgba(34,197,94,0.4)' : type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(168,85,247,0.4)'};
    background: ${type === 'success' ? 'rgba(20,83,45,0.85)' : type === 'error' ? 'rgba(127,29,29,0.85)' : 'rgba(88,28,135,0.85)'};
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.5);
    animation: toastIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    transition: all 0.3s ease;
  `;
  el.textContent = message;
  container.appendChild(el);

  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

export default toast;