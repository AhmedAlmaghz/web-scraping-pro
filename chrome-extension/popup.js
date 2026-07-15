// ══════════════════════════════════════════════════
//  Web Scraper Pro v1.6 – Popup Controller
//  - Multiple stacked toasts
//  - Keyboard shortcuts (Esc, Ctrl+1-4)
//  - Loading state on buttons
//  - Page stats display
//  - Cancellable export
// ══════════════════════════════════════════════════

let selectedSelector = null;
let isPickerActive = false;
let exportAbortController = null;
let el = {};

document.addEventListener('DOMContentLoaded', () => {
  el = {
    pageTitle: document.getElementById('pageTitle'),
    pageStats: document.getElementById('pageStats'),
    ignoreHeader: document.getElementById('ignoreHeader'),
    ignoreNavbar: document.getElementById('ignoreNavbar'),
    ignoreSidebar: document.getElementById('ignoreSidebar'),
    ignoreFooter: document.getElementById('ignoreFooter'),
    includeFrontMatter: document.getElementById('includeFrontMatter'),
    autoScroll: document.getElementById('autoScroll'),
    pickElementBtn: document.getElementById('pickElementBtn'),
    pickerLabel: document.getElementById('pickerLabel'),
    selectedElement: document.getElementById('selectedElement'),
    selectedSelector: document.getElementById('selectedSelector'),
    clearSelection: document.getElementById('clearSelection'),
    exportMarkdown: document.getElementById('exportMarkdown'),
    captureScreenshot: document.getElementById('captureScreenshot'),
    exportPdfMulti: document.getElementById('exportPdfMulti'),
    exportPdfSingle: document.getElementById('exportPdfSingle'),
    progressContainer: document.getElementById('progressContainer'),
    progressLabel: document.getElementById('progressLabel'),
    progressPercent: document.getElementById('progressPercent'),
    progressFill: document.getElementById('progressFill'),
    cancelExport: document.getElementById('cancelExport'),
    status: document.getElementById('status'),
  };

  loadCurrentPageInfo();
  setupListeners();
  setupKeyboardShortcuts();
  loadSavedSettings();
  loadPageStats();
});

// ─── Tab Info ──────────────────────────────────────
async function loadCurrentPageInfo() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && el.pageTitle) {
      el.pageTitle.textContent = tab.title || 'صفحة بدون عنوان';
    }
  } catch { /* ignore */ }
}

// Load & display page stats (length, strips needed)
async function loadPageStats() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    await inject(tab.id);
    const info = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_INFO', options: { ignore: getIgnoreFromUI() } });
    if (info && !info.error && el.pageStats) {
      const px = Math.round(info.totalHeight);
      const strips = Math.max(1, Math.ceil(px / info.viewportHeight));
      const lenStr = px > 1000 ? (px / 1000).toFixed(1) + 'k' : px;
      el.pageStats.textContent = `${lenStr}px • ${strips} لقطة`;
    }
  } catch { /* silent fail */ }
}

function getIgnoreFromUI() {
  return {
    header: el.ignoreHeader?.checked, navbar: el.ignoreNavbar?.checked,
    sidebar: el.ignoreSidebar?.checked, footer: el.ignoreFooter?.checked,
  };
}

// ─── Listeners ─────────────────────────────────────
function setupListeners() {
  el.pickElementBtn.addEventListener('click', togglePicker);
  el.clearSelection.addEventListener('click', clearSelection);
  el.cancelExport.addEventListener('click', cancelCurrentExport);

  const buttons = {
    markdown: el.exportMarkdown,
    screenshot: el.captureScreenshot,
    'pdf-multi': el.exportPdfMulti,
    'pdf-single': el.exportPdfSingle,
  };
  Object.entries(buttons).forEach(([type, btn]) => {
    btn.addEventListener('click', () => runExport(type));
  });

  document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => { saveSettings(); loadPageStats(); });
  });

  chrome.runtime.onMessage.addListener(msg => {
    if (msg.type === 'ELEMENT_SELECTED') onElementSelected(msg.selector, msg.preview);
  });
}

// ─── Keyboard Shortcuts ────────────────────────────
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Esc: cancel picker or close any active toast
    if (e.key === 'Escape') {
      if (isPickerActive) {
        togglePicker();
        toast('info', 'تم إلغاء التحديد');
      }
    }
    // Ctrl/Cmd + 1-4: quick export
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
      const map = { '1': 'markdown', '2': 'screenshot', '3': 'pdf-multi', '4': 'pdf-single' };
      if (map[e.key]) {
        e.preventDefault();
        runExport(map[e.key]);
      }
    }
  });
}

async function inject(tabId) {
  try { await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] }); } catch {}
}

// ─── Picker ────────────────────────────────────────
async function togglePicker() {
  isPickerActive = !isPickerActive;
  el.pickElementBtn.classList.toggle('active', isPickerActive);
  el.pickerLabel.textContent = isPickerActive ? 'انقر على عنصر في الصفحة…' : 'تفعيل أداة التحديد';
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  await inject(tab.id);
  chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_PICKER', active: isPickerActive }).catch(() => {});
  if (isPickerActive) toast('info', 'انقر على عنصر في الصفحة');
}

function onElementSelected(selector, preview) {
  selectedSelector = selector;
  isPickerActive = false;
  el.pickElementBtn.classList.remove('active');
  el.pickerLabel.textContent = 'تفعيل أداة التحديد';
  el.selectedElement.hidden = false;
  el.selectedSelector.textContent = preview || selector;
  toast('success', 'تم تحديد العنصر');
}

async function clearSelection() {
  selectedSelector = null;
  el.selectedElement.hidden = true;
  el.selectedSelector.textContent = '';
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) chrome.tabs.sendMessage(tab.id, { type: 'CLEAR_SELECTION' }).catch(() => {});
}

// ─── Options ───────────────────────────────────────
function getOptions(tab) {
  return {
    ignore: {
      header: el.ignoreHeader.checked, navbar: el.ignoreNavbar.checked,
      sidebar: el.ignoreSidebar.checked, footer: el.ignoreFooter.checked,
    },
    selector: selectedSelector,
    includeFrontMatter: el.includeFrontMatter.checked,
    autoScroll: el.autoScroll.checked,
    pageTitle: tab.title, pageUrl: tab.url,
  };
}

// ─── Export ────────────────────────────────────────
async function runExport(type) {
  if (exportAbortController) {
    toast('error', 'هناك عملية جارية بالفعل');
    return;
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) { toast('error', 'تعذر الوصول للتبويب'); return; }

  const blocked = ['chrome://', 'chrome-extension://', 'edge://', 'about:', 'devtools://'];
  if (blocked.some(p => tab.url.startsWith(p))) {
    toast('error', 'لا يمكن كشط صفحات النظام');
    return;
  }

  exportAbortController = new AbortController();
  const allBtns = [el.exportMarkdown, el.captureScreenshot, el.exportPdfMulti, el.exportPdfSingle];
  const activeBtn = ({ markdown: el.exportMarkdown, screenshot: el.captureScreenshot, 'pdf-multi': el.exportPdfMulti, 'pdf-single': el.exportPdfSingle })[type];
  activeBtn.classList.add('loading');
  setButtons(true);

  showProgressBar(true);
  setProgress(2, 'جاري التحضير…');

  try {
    await inject(tab.id);
    const opts = getOptions(tab);
    if (type === 'markdown') await exportMarkdown(tab, opts);
    else await exportScreenshot(tab, opts, type);
  } catch (err) {
    if (err.name !== 'AbortError') {
      toast('error', err.message || 'حدث خطأ');
    }
  } finally {
    exportAbortController = null;
    allBtns.forEach(b => b.classList.remove('loading'));
    setButtons(false);
    showProgressBar(false);
  }
}

function cancelCurrentExport() {
  if (exportAbortController) exportAbortController.abort();
  setProgress(0, 'تم الإلغاء');
  showProgressBar(false);
  setButtons(false);
  exportAbortController = null;
  toast('info', 'تم إلغاء العملية');
}

async function exportMarkdown(tab, opts) {
  setProgress(10, 'جاري تمرير الصفحة وكشط المحتوى…');
  const result = await chrome.tabs.sendMessage(tab.id, { type: 'EXPORT_MARKDOWN', options: opts });
  if (exportAbortController?.signal.aborted) return;
  if (!result || !result.markdown) throw new Error('لم يتم العثور على محتوى');

  setProgress(92, 'جاري التحميل…');
  const b64 = btoa(unescape(encodeURIComponent(result.markdown)));
  const url = 'data:text/markdown;base64,' + b64;
  await chrome.downloads.download({ url, filename: result.filename, saveAs: true });
  toast('success', `تم حفظ ${result.filename}`);
}

async function exportScreenshot(tab, opts, type) {
  setProgress(5, 'جاري تمرير الصفحة وتحميل المحتوى…');
  const pageInfo = await chrome.tabs.sendMessage(tab.id, { type: 'AUTO_SCROLL_FULL', options: opts });
  if (exportAbortController?.signal.aborted) return;
  if (!pageInfo || pageInfo.error) throw new Error(pageInfo?.error || 'فشل تحليل الصفحة');

  const { totalHeight, viewportHeight } = pageInfo;
  const captureH = viewportHeight;
  const numCaptures = Math.max(1, Math.ceil(totalHeight / captureH));
  const strips = [];

  setProgress(15, `جاري التقاط ${numCaptures} لقطة…`);
  await sendMessage(tab.id, { type: 'SCROLL_TO', y: 0 });
  await sleep(400);

  for (let i = 0; i < numCaptures; i++) {
    if (exportAbortController?.signal.aborted) throw new DOMException('Aborted', 'AbortError');
    const scrollY = Math.min(i * captureH, Math.max(0, totalHeight - captureH));
    await sendMessage(tab.id, { type: 'SCROLL_TO', y: scrollY });
    await sleep(450);

    let success = false, attempt = 0;
    while (!success && attempt < 4) {
      try {
        const dataUrl = await chrome.tabs.captureVisibleTab(null, { format: 'png' });
        strips.push({ dataUrl, scrollY, index: i });
        success = true;
      } catch (e) {
        attempt++;
        if (attempt >= 4) throw new Error('تم تجاوز حد Chrome لالتقاط الشاشة');
        await sleep(800 * attempt);
      }
    }
    await sleep(600);
    setProgress(15 + Math.round(((i + 1) / numCaptures) * 60),
      `التقاط ${i + 1}/${numCaptures}…`);
  }

  await sendMessage(tab.id, { type: 'SCROLL_TO', y: 0 });
  await sleep(150);

  setProgress(82, 'جاري تجميع الصورة…');
  const stripImg = await loadImage(strips[0].dataUrl);
  const stripW = stripImg.width;
  const totalFinalH = Math.min(numCaptures === 1 ? stripImg.height : stripImg.height + (numCaptures - 1) * captureH, totalHeight);

  const canvas = document.createElement('canvas');
  canvas.width = stripW;
  canvas.height = totalFinalH;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < strips.length; i++) {
    const img = await loadImage(strips[i].dataUrl);
    const drawY = i * captureH;
    const drawH = Math.min(captureH, totalFinalH - drawY);
    if (drawH <= 0) break;
    ctx.drawImage(img, 0, 0, stripW, drawH, 0, drawY, stripW, drawH);
  }

  setProgress(94, 'إنهاء الملف…');
  const filename = makeFilename(opts.pageTitle);
  const ext = type === 'screenshot' ? 'png' : 'pdf';

  if (type === 'screenshot') {
    chrome.downloads.download({ url: canvas.toDataURL('image/png'), filename: filename + '.png', saveAs: true });
    toast('success', `تم حفظ ${filename}.png`);
  } else if (type === 'pdf-single') {
    const jpgUrl = canvas.toDataURL('image/jpeg', 0.92);
    const pdfBuf = buildPDF([{ dataUrl: jpgUrl, w: stripW, h: totalFinalH }], false);
    const blob = new Blob([pdfBuf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({ url, filename: filename + '.pdf', saveAs: true });
    toast('success', `تم حفظ ${filename}.pdf`);
  } else {
    const a4w = 595.28, a4h = 841.89;
    const scale = a4w / stripW;
    const pageHpx = Math.floor(a4h / scale);
    const pages = [];
    let y = 0;
    while (y < totalFinalH) {
      const sh = Math.min(pageHpx, totalFinalH - y);
      const sc = document.createElement('canvas');
      sc.width = stripW; sc.height = sh;
      sc.getContext('2d').drawImage(canvas, 0, y, stripW, sh, 0, 0, stripW, sh);
      pages.push({ dataUrl: sc.toDataURL('image/jpeg', 0.92), w: stripW, h: sh });
      y += sh;
    }
    const pdfBuf = buildPDF(pages, true);
    const blob = new Blob([pdfBuf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({ url, filename: filename + '.pdf', saveAs: true });
    toast('success', `تم حفظ ${filename}.pdf (${pages.length} صفحات)`);
  }
}

// ══════════════════════════════════════════════════
//  BUILT-IN PDF BUILDER
// ══════════════════════════════════════════════════
function buildPDF(pages, isMultiPage) {
  const a4w = 595.28, a4h = 841.89;
  const encoder = new TextEncoder();
  const chunks = [];
  let offset = 0;
  const xrefOffsets = [];

  function write(str) { const b = encoder.encode(str); chunks.push(b); offset += b.length; }
  function writeBytes(b) { chunks.push(b); offset += b.length; }
  function objStart(n) { xrefOffsets[n] = offset; write(n + ' 0 obj\n'); }
  function objEnd() { write('endobj\n'); }

  write('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const pageData = pages.map(p => {
    if (isMultiPage) {
      const s = a4w / p.w;
      return { pw: a4w, ph: Math.min(a4h, p.h * s), imgW: p.w, imgH: p.h };
    }
    const s = a4w / p.w;
    return { pw: a4w, ph: p.h * s, imgW: p.w, imgH: p.h };
  });

  const jpegBytesList = pages.map(p => {
    const raw = atob(p.dataUrl.split(',')[1]);
    const b = new Uint8Array(raw.length);
    for (let j = 0; j < raw.length; j++) b[j] = raw.charCodeAt(j);
    return b;
  });

  const numPages = pages.length;
  objStart(1);
  write('<< /Type /Catalog /Pages 2 0 R >>\n'); objEnd();
  objStart(2);
  const pageNums = []; for (let i = 0; i < numPages; i++) pageNums.push(3 + i * 3);
  write('<< /Type /Pages /Kids [' + pageNums.map(n => n + ' 0 R').join(' ') + '] /Count ' + numPages + ' >>\n'); objEnd();

  for (let i = 0; i < numPages; i++) {
    const pageObj = 3 + i * 3, streamObj = 4 + i * 3, imgObj = 5 + i * 3;
    const pd = pageData[i], jpgBytes = jpegBytesList[i];
    const scale = pd.pw / pd.imgW, drawH = pd.imgH * scale;
    const streamContent = 'q\n' + pd.pw.toFixed(2) + ' 0 0 ' + drawH.toFixed(2) + ' 0 0 cm\n/Img' + i + ' Do\nQ\n';
    const streamBytes = encoder.encode(streamContent);

    objStart(pageObj);
    write('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pd.pw.toFixed(2) + ' ' + drawH.toFixed(2) +
      '] /Contents ' + streamObj + ' 0 R /Resources << /XObject << /Img' + i + ' ' + imgObj + ' 0 R >> >> >>\n'); objEnd();
    objStart(streamObj);
    write('<< /Length ' + streamBytes.length + ' >>\nstream\n');
    writeBytes(streamBytes); write('\nendstream\n'); objEnd();
    objStart(imgObj);
    write('<< /Type /XObject /Subtype /Image /Width ' + pd.imgW + ' /Height ' + pd.imgH +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpgBytes.length + ' >>\nstream\n');
    writeBytes(jpgBytes); write('\nendstream\n'); objEnd();
  }

  const totalObjs = 2 + numPages * 3;
  const xrefOffset = offset;
  write('xref\n0 ' + (totalObjs + 1) + '\n');
  write('0000000000 65535 f \n');
  for (let i = 1; i <= totalObjs; i++) write(String(xrefOffsets[i]).padStart(10, '0') + ' 00000 n \n');
  write('trailer\n<< /Size ' + (totalObjs + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF\n');

  const totalLen = chunks.reduce((s, c) => s + c.length, 0);
  const result = new Uint8Array(totalLen);
  let pos = 0; for (const c of chunks) { result.set(c, pos); pos += c.length; }
  return result.buffer;
}

// ─── Utilities ─────────────────────────────────────
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
function sendMessage(tabId, msg) { return chrome.tabs.sendMessage(tabId, msg); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function makeFilename(title) {
  return (title || 'page').trim().toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/(^-|-$)/g, '').slice(0, 40) || 'page';
}

function setButtons(d) {
  el.exportMarkdown.disabled = el.captureScreenshot.disabled =
  el.exportPdfMulti.disabled = el.exportPdfSingle.disabled = d;
  el.pickElementBtn.disabled = d;
}

// ─── UI Helpers ────────────────────────────────────
function showProgressBar(s) { el.progressContainer.hidden = !s; }
function setProgress(p, l) {
  el.progressPercent.textContent = Math.max(0, Math.min(100, Math.round(p))) + '%';
  el.progressLabel.textContent = l;
  el.progressFill.style.width = Math.max(0, Math.min(100, p)) + '%';
}

// ─── Toast System (multiple, stackable) ────────────
function toast(type, message, duration = 4000) {
  const item = document.createElement('div');
  item.className = `toast-item ${type}`;
  const iconSvg = type === 'success'
    ? '<polyline points="20 6 9 17 4 12"></polyline>'
    : type === 'error'
    ? '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'
    : '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>';
  item.innerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${iconSvg}</svg><span>${message}</span>`;
  el.status.appendChild(item);
  setTimeout(() => {
    item.classList.add('out');
    setTimeout(() => item.remove(), 200);
  }, duration);
}

// ─── Settings persistence ──────────────────────────
function saveSettings() {
  chrome.storage.local.set({ scraperSettings: {
    ignoreHeader: el.ignoreHeader.checked, ignoreNavbar: el.ignoreNavbar.checked,
    ignoreSidebar: el.ignoreSidebar.checked, ignoreFooter: el.ignoreFooter.checked,
    includeFrontMatter: el.includeFrontMatter.checked, autoScroll: el.autoScroll.checked,
  }});
}
async function loadSavedSettings() {
  try {
    const { scraperSettings: s } = await chrome.storage.local.get('scraperSettings');
    if (!s) return;
    el.ignoreHeader.checked = !!s.ignoreHeader;
    el.ignoreNavbar.checked = !!s.ignoreNavbar;
    el.ignoreSidebar.checked = !!s.ignoreSidebar;
    el.ignoreFooter.checked = !!s.ignoreFooter;
    el.includeFrontMatter.checked = s.includeFrontMatter !== false;
    el.autoScroll.checked = s.autoScroll !== false;
  } catch {}
}
