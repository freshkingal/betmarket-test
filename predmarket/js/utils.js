// ── UI UTILITIES ──

function $(sel, ctx) { return (ctx || document).querySelector(sel); }
function $$(sel, ctx) { return [...(ctx || document).querySelectorAll(sel)]; }

function formatCredits(n) {
  return n.toLocaleString('en-US') + ' ¢';
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  return Math.floor(diff / 86400000) + 'd ago';
}

function timeUntil(ts) {
  const diff = ts - Date.now();
  if (diff < 0) return 'Ended';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h left';
  return Math.floor(diff / 86400000) + 'd left';
}

// Toast notifications
let toastWrap = null;
function showToast(msg, type = 'info') {
  if (!toastWrap) {
    toastWrap = document.createElement('div');
    toastWrap.className = 'toast-wrap';
    document.body.appendChild(toastWrap);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  toastWrap.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// Simple SVG sparkline
function renderSparkline(container, history, color = '#00e5a0') {
  if (!history || history.length < 2) {
    container.innerHTML = '';
    return;
  }
  const W = container.clientWidth || 320;
  const H = 80;
  const min = Math.min(...history) - 5;
  const max = Math.max(...history) + 5;
  const range = max - min || 1;
  const pts = history.map((v, i) => {
    const x = (i / (history.length - 1)) * W;
    const y = H - ((v - min) / range) * H;
    return `${x},${y}`;
  });
  const pathD = 'M ' + pts.join(' L ');
  const areaD = `M 0,${H} L ` + pts.join(' L ') + ` L ${W},${H} Z`;

  container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${areaD}" fill="url(#sg)"/>
    <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

// Confirm modal
function showConfirm(title, message, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <h2>${title}</h2>
      <p style="color:var(--text2);font-size:13px;">${message}</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" id="confirmCancel">Cancel</button>
        <button class="btn btn-danger" id="confirmOk">Confirm</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector('#confirmCancel').onclick = () => overlay.remove();
  overlay.querySelector('#confirmOk').onclick = () => { overlay.remove(); onConfirm(); };
}

// Category color map
const CATEGORY_COLORS = {
  'Crypto': '#f7931a',
  'Finance': '#00e5a0',
  'Politics': '#ff4e6a',
  'Sports': '#3b9eff',
  'Tech': '#7b61ff',
  'Entertainment': '#ff9f43',
  'AI': '#a29bfe',
  'Science': '#55efc4',
  'Other': '#8890a8',
};

function getCategoryColor(cat) {
  return CATEGORY_COLORS[cat] || '#8890a8';
}

// Nav highlighting
function setActiveNav(page) {
  $$('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });
}
