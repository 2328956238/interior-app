/* 室內設計 App · 前端 */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const app = $('#app');
  const sheetRoot = $('#sheet-root');
  const toastEl = $('#toast');

  const safeGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } };
  const safeDel = (k) => { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } };

  const S = {
    token: safeGet('idapp_token') || '',
    user: null,
    data: null,
    page: 'home',
    cardId: null,
    filter: 'all',
    q: '',
    msgTab: 'pending',
    msgAudience: 'all',
    scheduleView: 'gantt',
    loginRole: 'admin',
    loginWorker: 'W-01',
    pin: '',
    pinError: '',
    installPrompt: null,
    batch: null,
    point: null,
    scan: { stream: null, raf: 0, detector: null, busy: false, starting: false, error: '' },
    loading: true,
  };

  /* ---------------------------------------------------------------- icons */
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M7.5 14h2M12 14h2M16.5 14h.5M7.5 17h2M12 17h2"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5c0 4.2-3.8 7.6-8.5 7.6-1 0-2-.15-2.9-.42L4 20.5l1.2-3.6C3.9 15.6 3 13.7 3 11.6 3 7.4 6.8 4 11.5 4s9 3.4 9 7.5Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.7-3.6 3.6-5.6 7.2-5.6s6.5 2 7.2 5.6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 5-7 7 7 7"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.4"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h3l1.4-2h7.2l1.4 2h3v11H4Z"/><circle cx="12" cy="13.5" r="3.4"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h8l4 4v13H6Z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 4.5-4.5 3 3 3-3L20 17"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13.5 6 9.5Z"/><path d="M10 18.5a2.2 2.2 0 0 0 4 0"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.9c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.6.1a6.5 6.5 0 0 1-1.9-1.2 7.2 7.2 0 0 1-1.3-1.7c-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5v-.5c0-.1-.6-1.4-.8-1.9s-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3A2.9 2.9 0 0 0 7 9.4a5 5 0 0 0 1.1 2.7 11.4 11.4 0 0 0 4.4 3.9 15 15 0 0 0 1.5.5 3.5 3.5 0 0 0 1.6.1 2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"/></svg>',
    money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.4"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 21 20H3Z"/><path d="M12 9v5M12 17h.01"/></svg>',
    install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11M8 10.5l4 4 4-4"/><path d="M4.5 17.5v2h15v-2"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4.5H6v15h8M10 12h10M17 9l3 3-3 3"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m4 20 4.5-1 10-10-3.5-3.5-10 10Z"/><path d="m13.5 6.5 3.5 3.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5Z"/></svg>',
    scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5.7A1.7 1.7 0 0 1 5.7 4H9"/><path d="M15 4h3.3A1.7 1.7 0 0 1 20 5.7V9"/><path d="M20 15v3.3a1.7 1.7 0 0 1-1.7 1.7H15"/><path d="M9 20H5.7A1.7 1.7 0 0 1 4 18.3V15"/><path d="M4 12h16"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.1"/><path d="M13.5 13.5h3.2v3.2h-3.2zM18.2 18.2h2.3v2.3h-2.3zM13.5 19.2h2M19 13.5h1.5"/></svg>',
  };

  const STAGE = {
    1: '開工準備', 2: '保護與報批', 3: '清拆與結構', 4: '水電與泥水',
    5: '門窗與木器', 6: '安裝與油漆', 7: '驗收與交付',
  };
  const STATUS_CLASS = { '已完成': 'green', '進行中': 'amber', '未開始': 'ghost' };

  /* ---------------------------------------------------------------- utils */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => 'HK$ ' + Number(n || 0).toLocaleString('en-US');
  const moneyShort = (n) => 'HK$ ' + (Number(n || 0) / 1000).toFixed(1) + 'k';
  const today = () => new Date().toISOString().slice(0, 10);
  const d2 = (s) => (s ? s.slice(5).replace('-', '.') : '—');
  const fullDate = (s) => (s ? s.replace(/-/g, '.') : '—');
  const timeAgo = (iso) => {
    if (!iso) return '';
    const diff = (Date.now() - Date.parse(iso)) / 60000;
    if (diff < 1) return '剛剛';
    if (diff < 60) return Math.floor(diff) + ' 分鐘前';
    if (diff < 60 * 24) return Math.floor(diff / 60) + ' 小時前';
    if (diff < 60 * 24 * 7) return Math.floor(diff / 1440) + ' 天前';
    return fullDate(iso.slice(0, 10));
  };
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  function nowText(d) {
    d = d || new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return mm + '.' + dd + ' 周' + WEEK[d.getDay()] + ' ' + hh + ':' + mi;
  }
  function timeLeft(dueDate) {
    const end = new Date(dueDate + 'T23:59:59');
    const diff = end.getTime() - Date.now();
    if (diff <= 0) {
      const d = Math.max(1, Math.ceil(-diff / 86400000));
      return { text: '已逾期 ' + d + ' 天', cls: 'late' };
    }
    if (diff < 86400000) {
      const h = Math.max(1, Math.ceil(diff / 3600000));
      return { text: '還有 ' + h + ' 小時', cls: 'soon' };
    }
    const d = Math.ceil(diff / 86400000);
    return { text: '還有 ' + d + ' 天', cls: d <= 3 ? 'soon' : 'ok' };
  }
  function elapsedText(start) {
    if (!start) return '未開工';
    const d = Math.max(0, Math.ceil((Date.now() - new Date(start + 'T00:00:00').getTime()) / 86400000));
    return '已 ' + d + ' 天';
  }
  function tickClock() {
    $$('[data-clock="today"]').forEach((el) => { el.textContent = nowText(); });
    $$('[data-due]').forEach((el) => {
      const t = timeLeft(el.dataset.due);
      el.textContent = t.text;
      el.classList.remove('late', 'soon', 'ok');
      el.classList.add(t.cls);
    });
  }
  setInterval(tickClock, 30000);

  const daysLeft = (s) => Math.ceil((Date.parse(s) - Date.parse(today())) / 86400000);

  const isHant = () => location.pathname.indexOf('/hant/') !== -1;
  const isLan = () => ['192.168.7.126', '127.0.0.1', 'localhost'].indexOf(location.hostname) !== -1;
  const langHref = () => (isHant() ? '../' : './hant/') + (location.hash || '');
  // 靜態資源相對路徑：放在 /hant/ 子目錄時要回上一級
  const assetPath = (p) => (isHant() ? '../' : '') + p;

  /* ---------------------------------------------------------------- qr utils */
  // App 根地址：去掉 hash 與 index.html，掃碼後直接進首頁 / 指定點位
  function appBaseUrl() {
    const path = location.pathname.replace(/index\.html$/, '');
    return location.origin + (path.endsWith('/') ? path : path + '/');
  }
  function pointUrl(code) {
    return appBaseUrl() + '#/q/' + encodeURIComponent(code);
  }

  // 用 qrcode-generator 生成 SVG（不聯網、任何主機都能用）
  function qrMarkup(text, px) {
    if (typeof qrcode !== 'function' || !text) return '';
    try {
      const qr = qrcode(0, 'M');
      qr.addData(String(text));
      qr.make();
      const modules = qr.getModuleCount();
      const cell = Math.max(2, Math.round((px || 220) / (modules + 8)));
      return qr.createSvgTag({ cellSize: cell, margin: cell * 2, scalable: true, alt: String(text) });
    } catch (err) {
      console.warn('[qr]', err);
      return '';
    }
  }

  function qrPngDataUrl(text, px = 720) {
    return new Promise((resolve) => {
      const svg = qrMarkup(text, 240);
      if (!svg) return resolve('');
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = px;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, px, px);
        ctx.drawImage(img, 0, 0, px, px);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => resolve('');
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  async function downloadQr(text, filename) {
    const url = await qrPngDataUrl(text);
    if (!url) return toast('二維碼生成失敗');
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'qrcode.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast('已複製：' + text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('已複製鏈接'); } catch (e2) { toast('複製失敗，請長按選擇'); }
      ta.remove();
    }
  }

  /* ---------------------------------------------------------------- scan */
  function scanLog() {
    try { return JSON.parse(safeGet('idapp_scan_log') || '[]'); } catch (e) { return []; }
  }
  function pushScanLog(entry) {
    const list = scanLog().filter((x) => x.hash !== entry.hash);
    list.unshift(entry);
    safeSet('idapp_scan_log', JSON.stringify(list.slice(0, 8)));
  }

  async function ensureDetector() {
    if (S.scan.detector !== null) return S.scan.detector;
    let detector = false;
    try {
      if ('BarcodeDetector' in window) {
        const formats = await window.BarcodeDetector.getSupportedFormats();
        if (formats && formats.indexOf('qr_code') !== -1) detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      }
    } catch (e) { /* 用 jsQR 兜底 */ }
    S.scan.detector = detector;
    return detector;
  }

  function stopScanCamera() {
    const st = S.scan;
    if (st.raf) { clearTimeout(st.raf); st.raf = 0; }
    if (st.stream) {
      st.stream.getTracks().forEach((t) => t.stop());
      st.stream = null;
    }
    st.busy = false;
    const stage = $('#scan-stage');
    if (stage) stage.classList.remove('live');
    document.body.classList.remove('scanning');
  }

  async function startScanCamera() {
    const st = S.scan;
    if (st.stream) return;
    if (st.starting) return;
    const stage = $('#scan-stage');
    const video = $('#scan-video');
    if (!stage || !video) return;

    if (!window.isSecureContext) {
      toast('HTTP 頁面不能直接開相機，請用「拍照掃描」');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('這個瀏覽器不支持相機，請用「拍照掃描」');
      return;
    }

    st.starting = true;
    st.error = '';
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      if (S.page !== 'scan') {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      st.stream = stream;
      st.detector = await ensureDetector();
      video.srcObject = stream;
      await video.play();
      stage.classList.add('live');
      st.raf = setTimeout(scanTick, 300);
    } catch (err) {
      console.warn('[scan]', err);
      const name = err && err.name;
      st.error = name === 'NotAllowedError' ? '相機權限被拒絕' : name === 'NotFoundError' ? '沒有找到相機' : (err.message || '相機打不開');
      const errBox = $('#scan-error');
      if (errBox) {
        errBox.textContent = st.error + '：可以在瀏覽器地址欄的權限設置裡允許相機，或改用「拍照掃描」。';
        errBox.classList.remove('hidden');
      }
      toast(st.error);
    } finally {
      st.starting = false;
    }
  }

  async function scanTick() {
    const st = S.scan;
    st.raf = 0;
    if (!st.stream) return;
    const video = $('#scan-video');
    if (!video || video.readyState < 2 || !video.videoWidth) {
      st.raf = setTimeout(scanTick, 250);
      return;
    }
    if (st.busy) return;
    st.busy = true;
    try {
      let text = '';
      if (st.detector) {
        const codes = await st.detector.detect(video);
        if (codes && codes.length) text = codes[0].rawValue || '';
      }
      if (!text && typeof jsQR === 'function') {
        const canvas = $('#scan-canvas');
        const w = Math.min(720, video.videoWidth);
        const h = Math.round((video.videoHeight / video.videoWidth) * w);
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(video, 0, 0, w, h);
        const img = ctx.getImageData(0, 0, w, h);
        const found = jsQR(img.data, w, h, { inversionAttempts: 'attemptBoth' });
        if (found && found.data) text = found.data;
      }
      st.busy = false;
      if (text) return handleScan(text);
    } catch (err) {
      st.busy = false;
      console.warn('[scan frame]', err);
    }
    if (st.stream) st.raf = setTimeout(scanTick, 180);
  }

  async function decodeQrFromImage(file) {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = objectUrl;
      });
      const max = 1000;
      const scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      const detector = await ensureDetector();
      if (detector) {
        try {
          const codes = await detector.detect(canvas);
          if (codes && codes.length) return codes[0].rawValue || '';
        } catch (e) { /* 繼續用 jsQR */ }
      }
      if (typeof jsQR === 'function') {
        const data = ctx.getImageData(0, 0, w, h);
        const found = jsQR(data.data, w, h, { inversionAttempts: 'attemptBoth' });
        if (found && found.data) return found.data;
      }
      return '';
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  function scanFromPhoto() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.addEventListener('change', async () => {
      const file = (input.files || [])[0];
      input.remove();
      if (!file) return;
      toast('正在識別圖片…');
      try {
        const text = await decodeQrFromImage(file);
        if (text) await handleScan(text);
        else showScanFail('', '這張圖裡沒找到二維碼。讓二維碼佔滿畫面、對焦清楚再拍一次，或直接輸入編碼。');
      } catch (err) {
        console.warn(err);
        showScanFail('', '圖片讀取失敗，換一張試試。');
      }
    }, { once: true });
    input.click();
  }

  // 把掃到的內容解析成 App 內路由：支持完整網址、#/q/xxx、點位編碼、工作卡編碼
  async function resolveScan(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;

    const byHash = text.match(/#\/(q|card)\/([A-Za-z0-9._-]+)/);
    if (byHash) {
      if (byHash[1] === 'card') return { hash: '#/card/' + byHash[2], code: byHash[2], title: '', kind: 'card' };
      return pointScanTarget(byHash[2]);
    }

    if (/^https?:\/\//i.test(text) || /^www\./i.test(text)) {
      let url = null;
      try { url = new URL(/^www\./i.test(text) ? 'http://' + text : text); } catch (e) { return null; }
      const m = url.pathname.match(/\/(?:q|point)\/([A-Za-z0-9._-]+)/i);
      if (m) return pointScanTarget(m[1]);
      if (url.hash && url.hash.indexOf('#/card/') === 0) return { hash: url.hash, code: url.hash.split('/').pop(), title: '', kind: 'card' };
      if (S.data && /(^|\/)interior-app\/?$/i.test(url.pathname)) return { hash: '#/home', code: '', title: 'App 首頁', kind: 'home' };
      return null;
    }

    const code = text.toUpperCase().replace(/\s+/g, '');
    if (S.data) {
      const card = S.data.cards.find((c) => String(c.code).toUpperCase() === code);
      if (card) return { hash: '#/card/' + card.id, code: card.code, title: card.category, kind: 'card' };
    }
    if (/^(P|R|S|C)-\d{1,3}[A-Z]?(-[AB])?$/.test(code)) return pointScanTarget(code);
    return null;
  }

  async function pointScanTarget(code) {
    const clean = String(code || '').toUpperCase();
    if (!/^(P|R|S|C)-\d{1,3}[A-Z]?(-[AB])?$/.test(clean)) return null;
    try {
      const data = await call('/points/' + encodeURIComponent(clean));
      const p = data.point || {};
      return { hash: '#/q/' + clean, code: clean, title: p.label || '', kind: 'point' };
    } catch (err) {
      return { hash: '', code: clean, error: err.message || '點位不存在' };
    }
  }

  async function handleScan(raw) {
    const target = await resolveScan(raw);
    stopScanCamera();
    const stage = $('#scan-stage');
    if (stage) stage.classList.remove('live');

    if (!target) return showScanFail(String(raw || ''), '認不出這個二維碼。它可能是舊標籤、別的系統，或者只是一段普通文字。');
    if (target.error) return showScanFail(String(raw || ''), target.error);

    pushScanLog({ hash: target.hash, code: target.code || '', title: target.title || '', at: new Date().toISOString() });
    if (target.kind === 'home') {
      toast('這是 App 首頁二維碼');
      closeSheet();
      location.hash = '#/home';
      return;
    }
    if (navigator.vibrate) { try { navigator.vibrate(55); } catch (e) { /* ignore */ } }
    toast('已識別 ' + (target.code || '二維碼'));
    setTimeout(() => {
      closeSheet();
      location.hash = target.hash;
      window.scrollTo({ top: 0 });
    }, 450);
  }

  function showScanFail(raw, message) {
    openSheet(`
      <h3>沒有認出來</h3>
      <p class="sheet-sub">${esc(message || '')}</p>
      ${raw ? `<div class="note-box mono" style="word-break:break-all;margin-bottom:12px">${esc(raw)}</div>` : ''}
      <div class="form-field"><label>手動輸入編碼</label><input id="scan-fail-input" placeholder="P-001 / S-01-A / ID-08" /></div>
      <div class="row" style="gap:8px">
        <button class="btn" style="flex:1" data-act="close-sheet">關閉</button>
        <button class="btn primary" style="flex:1" data-act="scan-open">打開</button>
      </div>`);
    const input = $('#scan-fail-input');
    if (input) setTimeout(() => input.focus(), 120);
  }

  function renderScan() {
    stopScanCamera();
    S.scan.detector = null;
    ensureDetector();
    const logged = scanLog();
    const secure = window.isSecureContext;
    const content = `
      <div class="scan-stage" id="scan-stage">
        <video id="scan-video" playsinline muted autoplay></video>
        <canvas id="scan-canvas" class="hidden"></canvas>
        <div class="scan-placeholder">
          ${I.scan}
          <b>對準點位標籤上的二維碼</b>
          <span>識別後自動打開「到達 · 檢查點 · 拍照」頁面</span>
        </div>
        <div class="scan-frame"><i></i><i></i><i></i><i></i></div>
      </div>
      <p id="scan-error" class="scan-error hidden"></p>
      <div class="row" style="gap:8px;margin-top:10px">
        <button class="btn primary" style="flex:1" data-act="scan-start">${I.scan} 開啟相機</button>
        <button class="btn" style="flex:1" data-act="scan-photo">${I.camera} 拍照掃描</button>
      </div>
      <button class="btn ghost small" style="width:100%;margin-top:8px" data-act="scan-stop">停止相機</button>
      <p class="tiny muted" style="margin:10px 0 0;line-height:1.55">${secure ? '相機權限只用於掃碼，不會保存畫面。' : '現在是 HTTP 局域網地址，瀏覽器不允許直接開相機；點「拍照掃描」拍一張標籤即可，或用 HTTPS 地址打開。'}</p>

      <div class="form-field" style="margin-top:18px">
        <label>手動輸入編碼</label>
        <div class="row" style="gap:8px">
          <input id="scan-input" placeholder="P-001 / S-01-A / C-01 / ID-08" enterkeyhint="go" />
          <button class="btn" data-act="scan-open" style="flex:none">打開</button>
        </div>
      </div>

      <section class="section">
        <div class="section-head"><h2>最近掃碼</h2><span class="tiny muted">${logged.length} 條</span></div>
        <div class="card pad" style="padding:4px 16px">
          ${logged.length ? logged.map((x) => `
            <button class="rowline" data-act="scan-recent" data-hash="${esc(x.hash)}">
              <span class="l">${I.qr}<span>${esc(x.code || 'App 首頁')}<br><span class="tiny muted">${esc(x.title || '')}</span></span></span>
              <span class="r" style="white-space:nowrap">${timeAgo(x.at)} ›</span>
            </button>`).join('') : `<div class="empty" style="padding:24px">${I.qr}<div>掃過的點位會出現在這裡</div></div>`}
        </div>
      </section>

      <section class="section">
        <div class="note-box">
          <b>現場用法：</b>貼好點位標籤 → 手機掃碼 → 確認到達 → 勾 5 個檢查點 → 拍照上傳。工作卡的「QR 點位」會實時顯示完成數。<br><br>
          <b>標籤：</b>「我的 → 下載 QR 標籤」有 111 張 A4 標籤；單個點位也可以在點位頁裡放大二維碼補印。
        </div>
      </section>
      <div style="height:16px"></div>`;
    shell(content, { title: '掃碼', sub: '點位二維碼 · 到達與檢查點' });
  }


  function updatePinUI() {
    $$('.pin-dots span').forEach((el, i) => el.classList.toggle('on', S.pin.length > i));
    const btn = $('[data-act="do-login"]');
    if (btn) {
      btn.disabled = S.pin.length !== 4;
      btn.textContent = '進入 App';
    }
    const err = $('.pin-error');
    if (err) err.textContent = S.pinError;
  }

  function fatal(msg) {
    if (!msg) return;
    let el = document.getElementById('fatal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'fatal';
      document.body.appendChild(el);
    }
    el.textContent = '腳本錯誤：' + msg + '（截圖發我即可定位）';
  }
  window.addEventListener('error', (e) => fatal(e.message));
  window.addEventListener('unhandledrejection', (e) => fatal(e.reason && e.reason.message ? e.reason.message : String(e.reason)));

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* ---------------------------------------------------------------- api */
  async function call(path, opts = {}) {
    const res = await fetch('/api' + path, {
      method: opts.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let data = {};
    try { data = await res.json(); } catch { /* noop */ }
    if (res.status === 401 && S.token) {
      logout(true);
      throw new Error(data.error || '登錄已過期');
    }
    if (!res.ok || data.ok === false) throw new Error(data.error || '請求失敗');
    return data;
  }

  async function login(role, pin, workerId) {
    const data = await call('/login', { method: 'POST', body: { role, pin, workerId } });
    S.token = data.token;
    S.user = data.user;
    safeSet('idapp_token', data.token);
    await loadState();
  }

  async function loadState() {
    const data = await call('/state');
    S.data = data;
    S.user = data.user;
  }

  function logout(silent) {
    S.token = '';
    S.user = null;
    S.data = null;
    safeDel('idapp_token');
    if (!silent) toast('已退出登錄');
    location.hash = '';
    render();
  }

  /* ---------------------------------------------------------------- router */
  function parseHash() {
    const raw = (location.hash || '#/home').replace(/^#\/?/, '');
    const [page, arg] = raw.split('/');
    return { page: page || 'home', arg: arg || null };
  }

  async function refresh() {
    try { await loadState(); } catch (e) { console.error(e); }
    render();
  }

  /* ---------------------------------------------------------------- login view */
  function renderLogin() {
    const role = S.loginRole;
    app.style.paddingBottom = '0';
    app.innerHTML = `
      <div class="login">
        ${isLan() ? '' : `<a class="lang-link" data-lang-switch href="${langHref()}">${isHant() ? '簡體' : '繁體'}</a>`}
        <div class="brand">
          <div class="brand-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3.5 20V9.2L12 3.5l8.5 5.7V20"/><path d="M3.5 20h17"/><path d="M9 20v-5.2h6V20"/><path d="M7 10.5h2M15 10.5h2"/>
            </svg>
          </div>
          <div>
            <div class="brand-name">室內設計</div>
            <div class="brand-en">INTERIOR · SITE CONTROL</div>
          </div>
        </div>

        <h2>把工地裝進<br/>手機裡。</h2>
        <p class="lead">計劃、工作卡、現場照片與 <b>WhatsApp 客戶通知</b>，一個 App 管完。</p>

        <div class="role-switch">
          <button data-act="role" data-role="admin" class="${role === 'admin' ? 'on' : ''}">
            <span class="t">管理員</span><span class="d">看全部 · 含價格</span>
          </button>
          <button data-act="role" data-role="worker" class="${role === 'worker' ? 'on' : ''}">
            <span class="t">師傅 / 總負責人</span><span class="d">看工序 · 不含價格</span>
          </button>
        </div>

        ${role === 'worker' ? `
        <div class="form-field">
          <label>選擇身份</label>
          <select id="worker-select">
            ${['W-01', 'W-02', 'W-03', 'W-04', 'W-05', 'W-06'].map((id) => {
              const w = { 'W-01': ['立先生', '總負責人'], 'W-02': ['雄師傅', '泥水'], 'W-03': ['麥揮濠', '木器 / 傢俬'], 'W-04': ['陳水電', '水電'], 'W-05': ['黃師傅', '油漆'], 'W-06': ['李師傅', '清拆 / 雜項'] }[id];
              return `<option value="${id}" ${S.loginWorker === id ? 'selected' : ''}>${w[0]} · ${w[1]}</option>`;
            }).join('')}
          </select>
        </div>` : ''}

        <div class="pin-label">輸入 4 位 PIN</div>
        <div class="pin-dots">${[0, 1, 2, 3].map((i) => `<span class="${S.pin.length > i ? 'on' : ''}"></span>`).join('')}</div>
        <div class="pin-error">${esc(S.pinError)}</div>

        <div class="keypad">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-act="pin" data-k="${n}">${n}</button>`).join('')}
          <button class="action" data-act="pin" data-k="clear">清除</button>
          <button data-act="pin" data-k="0">0</button>
          <button class="action" data-act="pin" data-k="del">⌫</button>
        </div>
        <button class="keypad-enter btn primary" style="margin-top:10px;height:50px" data-act="do-login" ${S.pin.length === 4 ? '' : 'disabled'}>進入 App</button>
        <p class="hint">演示 PIN：管理員 8888 · 師傅 6666</p>

        <div class="client-note">
          <span class="ic">${I.wa}</span>
          <span>客戶不需要登錄 App。開工、進度、驗收與完工通知，都會由管理員通過 <b>WhatsApp</b> 發送給客戶。</span>
        </div>
      </div>`;
    app.style.paddingBottom = '0';
  }

  /* ---------------------------------------------------------------- shell */
  function shell(content, opts = {}) {
    const p = S.data.project;
    const title = opts.title || '';
    const sub = opts.sub || '';
    const admin = S.user.role === 'admin';
    app.style.paddingBottom = '';
    app.innerHTML = `
      <header class="topbar">
        <div>
          <div class="eyebrow">${esc(p.shortName)}</div>
          <h1>${title}</h1>
          ${sub ? `<p class="sub">${sub}</p>` : ''}
        </div>
        <button class="avatar" data-act="me" aria-label="我的">${esc(S.user.name.slice(0, 1))}</button>
      </header>
      <main class="view">${content}</main>
      <nav class="tabbar">
        ${navBtn('home', '概覽', I.home)}
        ${navBtn('cards', '工作卡', I.grid)}
        ${navBtn('scan', '掃碼', I.scan)}
        ${navBtn('schedule', '時間表', I.cal)}
        ${navBtn('messages', '通知', I.chat, pendingCount())}
        ${navBtn('me', '我的', I.user)}
      </nav>`;
  }

  function navBtn(page, label, icon, badge) {
    const on = S.page === page || (S.page === 'card' && page === 'cards') || (S.page === 'q' && page === 'scan');
    return `<button data-act="nav" data-page="${page}" class="${on ? 'on' : ''}">
      ${icon}<span>${label}</span>
      ${badge ? `<span class="dot" style="opacity:1;background:var(--accent)"></span>` : ''}
    </button>`;
  }

  /* ---------------------------------------------------------------- home */
  function renderHome() {
    const p = S.data.project;
    const st = S.data.stats;
    const admin = S.user.role === 'admin';
    const mine = S.data.cards.filter((c) => c.workerId === S.user.workerId);
    const activeCards = S.data.cards.filter((c) => c.status === '進行中');
    const upcoming = S.data.cards
      .filter((c) => c.status === '未開始')
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 3);
    const todayList = [...activeCards, ...upcoming].slice(0, 3);
    const feed = [];
    for (const c of S.data.cards) {
      for (const l of c.log) feed.push({ ...l, code: c.code, cat: c.category });
    }
    feed.sort((a, b) => String(b.at).localeCompare(String(a.at)));

    const content = `
      <section class="hero">
        <div class="top">
          ${Array.isArray(S.data.projects) ? `<button class="tag" data-act="projects" style="border:0;cursor:pointer"><i></i>${esc(p.status)} · 項目 ›</button>` : `<span class="tag"><i></i>${esc(p.status)}</span>`}
          <span class="date">${fullDate(p.startDate)} — ${fullDate(p.targetDate)}</span>
        </div>
        <h2>${esc(p.shortName)}</h2>
        <p class="addr">${esc(p.address)}</p>
        <p class="hero-now">現在 <b data-clock="today">${nowText()}</b></p>
        <div class="bottom">
          <div class="ring">
            <svg width="78" height="78" viewBox="0 0 78 78">
              <circle class="bg" cx="39" cy="39" r="33" fill="none" stroke-width="5"/>
              <circle class="fg" cx="39" cy="39" r="33" fill="none" stroke-width="5"
                stroke-dasharray="${2 * Math.PI * 33}" stroke-dashoffset="${2 * Math.PI * 33 * (1 - p.progress / 100)}"/>
            </svg>
            <div class="val">${p.progress}%<small>總體進度</small></div>
          </div>
          <div class="figs">
            <div class="fig"><span>工作卡</span><b>${st.done}<em>/ ${st.total}</em></b></div>
            <div class="fig"><span>進行中</span><b>${st.active}</b></div>
            <div class="fig"><span>工期剩餘</span><b>${Math.max(0, daysLeft(p.targetDate))}<em>天</em></b></div>
          </div>
        </div>
      </section>

      <div class="stat-grid">
        <div class="stat"><b>${st.progress}%</b><span>完成率</span></div>
        <div class="stat"><b>${st.active}</b><span>進行中</span></div>
        <div class="stat ${st.overdue ? 'warn' : ''}"><b>${st.overdue}</b><span>已逾期</span></div>
        <div class="stat"><b>${pendingCount()}</b><span>待發通知</span></div>
      </div>

      ${admin ? moneyCard(st.money) : workerNote()}

      <section class="section">
        <div class="section-head">
          <h2>近期工序</h2>
          <a class="link" href="#/cards" data-act="nav" data-page="cards">全部 ${S.data.cards.length} 張</a>
        </div>
        <div class="card pad" style="padding:4px 16px">
          ${todayList.map((c) => `
            <button class="today-item" data-act="card" data-id="${c.id}" style="width:100%;text-align:left">
              <span class="bar" style="background:${c.status === '進行中' ? 'var(--accent)' : 'var(--line-2)'}"></span>
              <span class="b">
                <span class="t">${esc(c.category)}</span>
                <span class="m"><span class="mono">${c.code}</span><span>·</span><span>${esc(c.workerName)}</span><span>·</span><span>${c.status === '進行中' ? '施工中' : d2(c.startDate) + ' 進場'}</span></span>
              </span>
              <span class="pill ${c.status !== '已完成' && c.dueDate < today() ? 'red' : STATUS_CLASS[c.status] || ''}" style="align-self:center">${c.status !== '已完成' && c.dueDate < today() ? '逾期' : c.status}</span>
            </button>`).join('')}
        </div>
      </section>

      ${!admin ? `
      <section class="section">
        <div class="section-head"><h2>我的工作卡</h2><a class="link" href="#/cards" data-act="nav" data-page="cards">${mine.length} 張</a></div>
        <div class="list">
          ${mine.slice(0, 3).map(cardRow).join('') || '<div class="empty">暫無分派給你的工作卡</div>'}
        </div>
      </section>` : ''}

      <section class="section">
        <div class="section-head">
          <h2>客戶通知</h2>
          <span class="pill green"><i></i>WhatsApp</span>
        </div>
        <div class="card pad" style="display:flex;gap:12px;align-items:center">
          <div style="width:42px;height:42px;border-radius:13px;background:var(--green-soft);color:var(--green);display:grid;place-items:center;flex:none">${I.wa}</div>
          <div style="flex:1">
            <div style="font-size:13px;font-weight:600">客戶只收 WhatsApp，不登錄 App</div>
            <div class="tiny muted" style="margin-top:1px">待發 ${st.pendingClient} 條 · 已發 ${S.data.messages.filter((m) => m.audience === 'client' && m.status === 'sent').length} 條</div>
          </div>
          <a class="link-btn" href="#/messages" data-act="nav" data-page="messages">查看</a>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>最近動態</h2><span class="tiny muted">${feed.length} 條記錄</span></div>
        <div class="card pad" style="padding:6px 16px">
          ${feed.slice(0, 5).map((f) => `
            <div class="log">
              <span class="dotcol"><i style="background:${f.type === 'status' ? 'var(--accent)' : f.type === 'photo' ? 'var(--green)' : '#c9bfae'}"></i><s></s></span>
              <span class="b">
                <span class="t">${esc(f.text)}</span>
                <span class="m">${esc(f.code)} · ${esc(f.by)} · ${timeAgo(f.at)}</span>
              </span>
            </div>`).join('')}
        </div>
      </section>
    `;
    shell(content, { title: greeting(), sub: `${S.user.title} · ${p.name}` });
  }

  function compressImage(file, max, quality) {
    max = max || 1280;
    quality = quality || 0.72;
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (e) {
          URL.revokeObjectURL(url);
          reject(e);
        }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('圖片讀取失敗')); };
      img.src = url;
    });
  }

  function pickPhoto(cardId) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      input.remove();
      if (!file) return;
      try {
        toast('正在壓縮照片…');
        const dataUrl = await compressImage(file);
        const data = await call('/cards/' + cardId + '/photos', { method: 'POST', body: { caption: '現場拍照', dataUrl } });
        replaceCard(data.card);
        render();
        toast('照片已保存到本機');
      } catch (err) {
        console.error(err);
        toast(err.message || '照片上傳失敗');
      }
    });
    input.click();
  }
  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('文件讀取失敗'));
      reader.readAsDataURL(file);
    });
  }

  function openPhotoViewer(url, caption, cardId, photoId) {
    const old = document.getElementById('photo-viewer');
    if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'photo-viewer';
    el.className = 'photo-viewer';
    el.innerHTML = `
      <button class="pv-close" data-act="close-viewer" aria-label="關閉">×</button>
      <img src="${esc(url)}" alt="${esc(caption || '')}"/>
      <div class="pv-bar">
        <span class="pv-cap">${esc(caption || '')}</span>
        <span class="pv-actions">
          ${cardId && photoId ? `<button class="btn small" data-act="reassign-photo" data-card="${cardId}" data-photo="${esc(photoId)}">重新分配節點</button>
          <button class="btn small" data-act="move-photo" data-card="${cardId}" data-photo="${esc(photoId)}">換到另一張卡</button>
          <button class="btn small" data-act="delete-photo" data-card="${cardId}" data-photo="${esc(photoId)}" style="color:var(--red)">刪除照片</button>` : ''}
        </span>
      </div>`;
    el.addEventListener('click', (e) => { if (e.target === el) el.remove(); });
    document.body.appendChild(el);
  }

  function openTaskPicker(cardId) {
    const card = S.data.cards.find((c) => c.id === cardId);
    if (!card) return;
    openSheet(`
      <h3>選擇節點再拍照</h3>
      <p class="sheet-sub">照片會歸到選中的工序節點；可以一次選多張。</p>
      <div class="card pad" style="padding:2px 0">
        ${card.tasks.map((t) => {
          const n = card.photos.filter((p) => p.taskId === t.id).length;
          return `<button class="rowline" data-act="task-photo" data-id="${card.id}" data-task="${t.id}">
            <span class="l">${I.camera}<span>${esc(t.title)}</span></span>
            <span class="r">${n ? n + ' 張' : '未拍照'} ›</span>
          </button>`;
        }).join('')}
      </div>`);
  }

  function pickTaskPhotos(cardId, taskId) {
    const card = S.data.cards.find((c) => c.id === cardId);
    const task = card && card.tasks.find((t) => t.id === taskId);
    if (!card || !task) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.addEventListener('change', async () => {
      const files = Array.from(input.files || []);
      input.remove();
      if (!files.length) return;
      let ok = 0;
      for (let i = 0; i < files.length; i++) {
        try {
          toast(`正在上傳 ${i + 1}/${files.length}…`);
          const dataUrl = await compressImage(files[i]);
          await call('/cards/' + cardId + '/photos', {
            method: 'POST',
            body: { caption: task.title, taskId, taskTitle: task.title, dataUrl },
          });
          ok++;
        } catch (err) {
          console.error(err);
        }
      }
      await loadState();
      render();
      toast(`已上傳 ${ok}/${files.length} 張到「${task.title}」`);
    });
    input.click();
  }

  function openReassignPhoto(cardId, photoId) {
    const card = S.data.cards.find((c) => c.id === cardId);
    const photo = card && card.photos.find((p) => p.id === photoId);
    if (!card || !photo) { toast('找不到這張照片'); return; }
    openSheet(`
      <h3>重新分配節點</h3>
      <p class="sheet-sub">這張照片現在屬於「${esc(photo.taskTitle || photo.caption || '未分配')}」，改到：</p>
      <div class="card pad">
        <select id="reassign-task" style="width:100%;padding:11px;border:1px solid var(--line);border-radius:9px;font-size:13px">
          ${card.tasks.map((t) => `<option value="${t.id}" ${t.id === photo.taskId ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}
        </select>
      </div>
      <button class="btn primary" data-act="save-photo-task" data-card="${card.id}" data-photo="${esc(photo.id)}" style="width:100%;margin-top:10px">保存分配</button>
    `);
  }

  function openMovePhoto(cardId, photoId) {
    const card = S.data.cards.find((c) => c.id === cardId);
    const photo = card && card.photos.find((p) => p.id === photoId);
    if (!card || !photo) { toast('找不到這張照片'); return; }
    const cards = S.data.cards.filter((c) => c.id !== cardId && (admin() || S.user.isManager || c.workerId === S.user.workerId));
    if (!cards.length) { toast('沒有可移入的其他工作卡'); return; }
    openSheet(`
      <h3>換到另一張工作卡</h3>
      <p class="sheet-sub">照片現在屬於「${esc(card.code)} ${esc(card.category)}」的「${esc(photo.taskTitle || photo.caption || '未分配')}」。</p>
      <div class="card pad" style="display:flex;flex-direction:column;gap:8px">
        <label class="tiny muted">目標工作卡
          <select id="move-card" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px">
            ${cards.map((c) => `<option value="${c.id}">${esc(c.code)} ${esc(c.category)}</option>`).join('')}
          </select>
        </label>
        <label class="tiny muted">目標節點
          <select id="move-task" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></select>
        </label>
      </div>
      <button class="btn primary" data-act="save-move-photo" data-card="${card.id}" data-photo="${esc(photo.id)}" style="width:100%;margin-top:10px">保存並移動</button>
    `);
    const cardSel = $('#move-card');
    const taskSel = $('#move-task');
    const fill = () => {
      const target = cards.find((c) => c.id === cardSel.value) || cards[0];
      taskSel.innerHTML = target.tasks.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('');
    };
    cardSel.addEventListener('change', fill);
    fill();
  }

  function batchEligibleCards() {
    return S.data.cards.filter((c) => !c.locked && (admin() || S.user.isManager || c.workerId === S.user.workerId));
  }

  function firstTaskId(card) {
    const t = card.tasks.find((x) => x.state !== 'done') || card.tasks[0] || {};
    return t.id || '';
  }

  function openBatchPhotos(fixedCardId, autoPick) {
    const fixed = fixedCardId ? S.data.cards.find((c) => c.id === fixedCardId) : null;
    const cards = fixed ? [fixed] : batchEligibleCards();
    if (!cards.length) { toast('沒有可上傳的工作卡'); return; }
    S.batch = { files: [], urls: [], assign: [], cards, fixedCardId: fixed ? fixed.id : '' };
    openSheet(`
      <h3>${fixed ? '選多張照片，再分配節點' : '批量上傳照片'}</h3>
      <p class="sheet-sub">${fixed ? `${esc(fixed.code)} ${esc(fixed.category)}：先選照片，再逐張選節點；可以先劃好工序，也可以邊做邊拍。` : '一次可以選多張；每張都要指定工作卡和具體節點，才能上傳。'}</p>
      <label class="btn" style="display:block;text-align:center;margin:10px 0;cursor:pointer">
        選擇照片<input id="batch-input" type="file" accept="image/*" multiple style="display:none">
      </label>
      <div class="card pad" style="margin:6px 0;padding:10px 12px">
        <div class="tiny muted">快速套用（可選）：先給全部照片選同一卡同一節點，再逐張改</div>
        <div style="display:flex;gap:6px;margin-top:6px">
          <select id="batch-all-card" style="flex:1;padding:8px;border:1px solid var(--line);border-radius:8px;font-size:12px">
            <option value="">請選擇工作卡</option>
            ${cards.map((c) => `<option value="${c.id}">${esc(c.code)} ${esc(c.category)}</option>`).join('')}
          </select>
          <select id="batch-all-task" style="flex:1;padding:8px;border:1px solid var(--line);border-radius:8px;font-size:12px" disabled>
            <option value="">先選工作卡</option>
          </select>
        </div>
        <button class="btn small" id="batch-apply-all" style="width:100%;margin-top:6px">套用到全部照片</button>
      </div>
      <div id="batch-list" style="max-height:34vh;overflow:auto"></div>
      <div id="batch-progress" class="tiny muted" style="margin:8px 0"></div>
      <button class="btn primary" id="batch-submit" style="width:100%;margin-top:8px">上傳全部</button>
    `);
    const input = document.getElementById('batch-input');
    input.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      S.batch.files = files;
      S.batch.urls = files.map((f) => URL.createObjectURL(f));
      S.batch.assign = files.map(() => ({ cardId: S.batch.fixedCardId || '', taskId: '' }));
      renderBatchRows();
    });
    const allCard = document.getElementById('batch-all-card');
    const allTask = document.getElementById('batch-all-task');
    allCard.addEventListener('change', () => {
      const card = cards.find((c) => c.id === allCard.value);
      allTask.disabled = !card;
      allTask.innerHTML = card
        ? `<option value="">請選擇節點</option>${card.tasks.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('')}`
        : '<option value="">先選工作卡</option>';
    });
    if (fixed) {
      allCard.value = fixed.id;
      allTask.disabled = false;
      allTask.innerHTML = `<option value="">請選擇節點</option>` + fixed.tasks.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('');
    }
    document.getElementById('batch-apply-all').addEventListener('click', () => {
      if (!S.batch.files.length) return toast('先選擇照片');
      if (!allCard.value || !allTask.value) return toast('先選工作卡和節點');
      S.batch.assign = S.batch.files.map(() => ({ cardId: allCard.value, taskId: allTask.value }));
      renderBatchRows();
      toast('已套用到全部照片');
    });
    document.getElementById('batch-list').addEventListener('change', (e) => {
      const ci = e.target.getAttribute('data-batch-card');
      if (ci != null) {
        const i = Number(ci);
        S.batch.assign[i].cardId = e.target.value;
        S.batch.assign[i].taskId = '';
        renderBatchRows();
        return;
      }
      const ti = e.target.getAttribute('data-batch-task');
      if (ti != null) S.batch.assign[Number(ti)].taskId = e.target.value;
    });
    document.getElementById('batch-submit').addEventListener('click', submitBatch);
    if (autoPick) input.click();
  }

  function renderBatchRows() {
    const list = document.getElementById('batch-list');
    if (!list || !S.batch) return;
    const cards = (S.batch && S.batch.cards) || batchEligibleCards();
    list.innerHTML = S.batch.files.map((f, i) => {
      const a = S.batch.assign[i] || {};
      const card = cards.find((c) => c.id === a.cardId);
      const task = card && card.tasks.find((t) => t.id === a.taskId);
      return `
        <div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--line-2)">
          <img src="${S.batch.urls[i]}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none"/>
          <div style="flex:1;min-width:0">
            <div class="tiny muted" style="margin-bottom:4px">${i + 1}. ${esc(f.name)}</div>
            <select data-batch-card="${i}" style="width:100%;padding:7px 8px;border:1px solid var(--line);border-radius:8px;background:var(--surface);font-size:12px">
              <option value="">請選擇工作卡</option>
              ${cards.map((c) => `<option value="${c.id}" ${c.id === (card && card.id) ? 'selected' : ''}>${esc(c.code)} ${esc(c.category)}</option>`).join('')}
            </select>
            <select data-batch-task="${i}" ${card ? '' : 'disabled'} style="width:100%;margin-top:5px;padding:7px 8px;border:1px solid var(--line);border-radius:8px;background:var(--surface);font-size:12px">
              ${card
                ? `<option value="">請選擇節點</option>${card.tasks.map((t) => `<option value="${t.id}" ${t.id === (task && task.id) ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}`
                : '<option value="">先選工作卡</option>'}
            </select>
          </div>
        </div>`;
    }).join('');
  }

  async function submitBatch() {
    if (!S.batch || !S.batch.files.length) { toast('先選擇照片'); return; }
    const bad = S.batch.files.findIndex((_, i) => !S.batch.assign[i] || !S.batch.assign[i].cardId || !S.batch.assign[i].taskId);
    if (bad >= 0) { toast(`第 ${bad + 1} 張還沒選工作卡或節點`); return; }
    const btn = document.getElementById('batch-submit');
    const prog = document.getElementById('batch-progress');
    if (btn) { btn.disabled = true; btn.textContent = '上傳中…'; }
    let ok = 0;
    for (let i = 0; i < S.batch.files.length; i++) {
      const a = S.batch.assign[i];
      const card = S.data.cards.find((c) => c.id === a.cardId);
      const task = card && card.tasks.find((t) => t.id === a.taskId);
      if (prog) prog.textContent = `正在上傳 ${i + 1} / ${S.batch.files.length}…`;
      try {
        const dataUrl = await compressImage(S.batch.files[i]);
        await call(`/cards/${a.cardId}/photos`, {
          method: 'POST',
          body: { caption: task ? task.title : '現場照片', taskId: a.taskId, taskTitle: task ? task.title : '', dataUrl },
        });
        ok++;
      } catch (err) {
        console.error(err);
      }
    }
    await loadState();
    closeSheet();
    toast(`已上傳 ${ok} / ${S.batch.files.length} 張`);
    render();
  }

  function openProjects() {
    const list = Array.isArray(S.data.projects) ? S.data.projects : [];
    const activeId = S.data.activeProjectId;
    openSheet(`
      <h3>項目</h3>
      <p class="sheet-sub">當前：${esc(S.data.project.shortName)} · 共 ${list.length} 個項目</p>
      <div class="card pad" style="padding:2px 0;margin-bottom:12px">
        ${list.map((p) => `
          <button class="rowline" data-act="switch-project" data-id="${p.id}">
            <span class="l">${I.grid}<span>${esc(p.shortName)}<br><span class="tiny muted">${esc(p.address || '')} · ${p.cardCount} 張 · ${p.progress}%</span></span></span>
            <span class="r">${p.id === activeId ? '當前' : '切換'} ›</span>
          </button>`).join('')}
      </div>
      ${admin() ? `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn primary" data-act="new-project">${I.grid} 新建項目</button>
        <button class="btn" data-act="edit-project">${I.edit} 編輯當前</button>
        <button class="btn" data-act="restart-project">${I.play} 項目重啟</button>
        <button class="btn" data-act="delete-project" style="color:var(--red)">✕ 刪除當前</button>
      </div>
      <p class="tiny muted" style="margin:10px 2px 0">項目重啟會清空當前項目的進度、照片、單據和記錄，保留項目資料與日期。</p>` : ''}
    `);
  }

  function openProjectForm(mode) {
    const cur = S.data.project;
    const editing = mode === 'edit';
    const v = (k) => (editing ? esc(cur[k] || '') : '');
    openSheet(`
      <h3>${editing ? '編輯項目' : '新建項目'}</h3>
      <p class="sheet-sub">${editing ? '修改當前項目資料，不影響進度與照片。' : '新建後會複製 26 張標準工作卡（進度清零），並自動切換過去。'}</p>
      <div class="card pad" style="display:flex;flex-direction:column;gap:9px">
        <label class="tiny muted">項目名稱<input id="pj-name" value="${v('name')}" placeholder="如：火炭駿景園 2 座 19 樓 E 室" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
        <label class="tiny muted">簡稱<input id="pj-short" value="${v('shortName')}" placeholder="如：駿景園 19E" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
        <label class="tiny muted">地址<input id="pj-address" value="${v('address')}" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
        <label class="tiny muted">客戶稱呼<input id="pj-client" value="${v('clientName')}" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
        <label class="tiny muted">客戶 WhatsApp<input id="pj-wa" value="${v('clientWhatsApp')}" placeholder="+852 ..." style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <label class="tiny muted">開工日期<input id="pj-start" type="date" value="${esc(cur.startDate || '')}" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
          <label class="tiny muted">完工日期<input id="pj-target" type="date" value="${esc(cur.targetDate || '')}" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <label class="tiny muted">面積<input id="pj-area" value="${v('area')}" placeholder="約 680 平方呎" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
          <label class="tiny muted">合同金額（HK$）<input id="pj-amount" type="number" value="${editing ? Number(cur.contractAmount) || 0 : 0}" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;margin-top:4px"></label>
        </div>
      </div>
      <button class="btn primary" data-act="save-project" data-id="${editing ? cur.id : ''}" style="width:100%;margin-top:10px">${editing ? '保存項目資料' : '新建並切換'}</button>
    `);
  }

  function pickDoc(cardId, kind) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf,image/*';
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      input.remove();
      if (!file) return;
      if (file.size > 4 * 1024 * 1024) { toast('文件太大，上限 4MB'); return; }
      try {
        toast('正在保存文件…');
        const dataUrl = await readFileAsDataUrl(file);
        const data = await call('/cards/' + cardId + '/docs', { method: 'POST', body: { name: file.name, kind, dataUrl } });
        replaceCard(data.card);
        render();
        toast(kind + '已保存到本機');
      } catch (err) {
        console.error(err);
        toast(err.message || '上傳失敗');
      }
    });
    input.click();
  }

  async function openDoc(fileId, url, name) {
    try {
      if (fileId && window.IDAPP_FILES) {
        const blob = await window.IDAPP_FILES.get(fileId);
        if (!blob) { toast('文件不存在或已被清理'); return; }
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.target = '_blank';
        a.rel = 'noopener';
        a.download = name || '';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
        return;
      }
      if (url) window.open(url, '_blank', 'noopener');
    } catch (e) {
      toast(e.message || '打不開文件');
    }
  }
  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return '夜深了';
    if (h < 11) return '早上好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  function moneyCard(m) {
    const pct = Math.round((m.received / m.contract) * 100);
    return `
      <section class="section">
        <div class="card money">
          <div class="head">
            <h3>項目賬目</h3>
            <span class="lock">${I.lock} 僅管理員可見</span>
          </div>
          <div class="grid">
            <div class="cell"><span>合約金額</span><b>${money(m.contract)}</b></div>
            <div class="cell"><span>已收款</span><b>${money(m.received)}</b></div>
            <div class="cell"><span>施工成本</span><b>${money(m.cost)}</b></div>
            <div class="cell"><span>預計毛利</span><b class="accent">${money(m.margin)}</b></div>
          </div>
          <div class="bar">
            <div class="between" style="margin-bottom:6px">
              <span class="tiny muted">收款進度 ${pct}%</span>
              <span class="tiny muted">未收 ${money(m.outstanding)}</span>
            </div>
            <div class="bar-track"><i style="width:${pct}%"></i></div>
          </div>
        </div>
      </section>`;
  }

  function workerNote() {
    return `
      <section class="section">
        <div class="notice">
          ${I.lock}
          <span><b>價格不可見</b>：工作卡報價、成本、合約金額與客戶聯繫方式已對師傅／總負責人隱藏；需要報價請找管理員。</span>
        </div>
      </section>`;
  }

  /* ---------------------------------------------------------------- cards */
  function cardRow(c) {
    const admin = S.user.role === 'admin';
    const late = c.status !== '已完成' && c.dueDate < today();
    const w = S.data.workers.find((x) => x.id === c.workerId) || { color: '#999' };
    return `
      <button class="item" data-act="card" data-id="${c.id}">
        <span class="code">${esc(c.code)}</span>
        <span class="body">
          <span class="t">${esc(c.category)}</span>
          <span class="m">
            <span class="worker" style="background:${w.color}">${esc(c.workerName.slice(0, 1))}</span>
            <span>${esc(c.workerName)}</span>
            <span class="dot"></span>
            <span class="mono">${d2(c.dueDate)}</span>
            ${late ? '<span class="pill red" style="height:18px;font-size:9.5px;padding:0 6px">逾期</span>' : ''}
          </span>
        </span>
        <span class="right">
          ${admin ? `<span class="price mono">${moneyShort(c.price ? c.price.quote : 0)}</span>` : ''}
          ${c.locked ? `<span class="pill" style="height:22px;font-size:10.5px;background:#efe7db;color:#8a7d6b">未解鎖</span>` : `<span class="pill ${STATUS_CLASS[c.status] || ''}" style="height:22px;font-size:10.5px">${c.status}</span>`}
        </span>
      </button>`;
  }

  function renderCards() {
    const q = S.q.trim().toLowerCase();
    let list = S.data.cards.filter((c) => {
      if (S.filter === 'mine') { if (c.workerId !== S.user.workerId) return false; }
      else if (S.filter === 'late') { if (!(c.status !== '已完成' && c.dueDate < today())) return false; }
      else if (S.filter !== 'all' && c.status !== S.filter) return false;
      if (!q) return true;
      return (c.code + c.category + c.title + c.workerName).toLowerCase().includes(q);
    });
    const groups = {};
    for (const c of list) (groups[c.stage] = groups[c.stage] || []).push(c);
    const stages = Object.keys(groups).sort((a, b) => a - b);
    const counts = {
      all: S.data.cards.length,
      mine: S.data.cards.filter((c) => c.workerId === S.user.workerId).length,
      late: S.data.cards.filter((c) => c.status !== '已完成' && c.dueDate < today()).length,
    };
    const content = `
      <div class="search">${I.search}<input id="card-search" placeholder="搜索編號、工種、師傅" value="${esc(S.q)}" /></div>
      <div class="chips" style="margin-left:-16px;margin-right:-16px;padding-left:16px;padding-right:16px">
        ${chip('all', '全部', counts.all)}
        ${!admin() ? chip('mine', '我的', counts.mine) : ''}
        ${chip('進行中', '進行中', S.data.cards.filter((c) => c.status === '進行中').length)}
        ${chip('未開始', '未開始', S.data.cards.filter((c) => c.status === '未開始').length)}
        ${chip('已完成', '已完成', S.data.cards.filter((c) => c.status === '已完成').length)}
        ${chip('late', '逾期', counts.late)}
      </div>
      ${stages.length ? stages.map((st) => `
        <div class="group-head">
          <span class="idx">${String(st).padStart(2, '0')}</span>
          <h3>${STAGE[st]}</h3>
          <span class="count">${groups[st].length} 張</span>
        </div>
        <div class="list">${groups[st].map(cardRow).join('')}</div>
      `).join('') : `<div class="empty">${I.search}<div>沒有符合條件的工作卡</div></div>`}
      <div style="height:16px"></div>
    `;
    shell(content, { title: '工作卡', sub: `${S.data.cards.length} 張 · 7 個階段` });
  }

  function admin() { return S.user.role === 'admin'; }

  function pendingCount() {
    return S.data.messages.filter((m) => m.status === 'pending').length;
  }

  function chip(key, label, n) {
    return `<button class="chip ${S.filter === key ? 'on' : ''}" data-act="filter" data-key="${key}">${label}<span class="n">${n}</span></button>`;
  }

  /* ---------------------------------------------------------------- card detail */
  function renderCard(id) {
    const c = S.data.cards.find((x) => x.id === id);
    if (!c) { location.hash = '#/cards'; return; }
    S.cardId = id;
    const admin = S.user.role === 'admin';
    const doneTasks = c.tasks.filter((t) => t.state === 'done').length;
    const photoNodes = new Set(c.photos.map((p) => p.taskId).filter(Boolean)).size;
    const late = c.status !== '已完成' && c.dueDate < today();
    const w = S.data.workers.find((x) => x.id === c.workerId) || { color: '#999' };
    const canAct = admin || c.workerId === S.user.workerId || S.user.isManager;
    const ps = S.data.pointSummary ? S.data.pointSummary[c.code] : null;

    if (c.locked) {
      const lockContent = `
        <button class="back" data-act="nav" data-page="cards">${I.back} 返回</button>
        <div class="detail-head">
          <div>
            <div class="code">${esc(c.code)} · 第 ${c.seq} 張</div>
            <h2>${esc(c.category)}</h2>
          </div>
          <span class="pill" style="margin-top:4px;background:#efe7db;color:#8a7d6b">未解鎖</span>
        </div>
        <div class="card pad" style="margin-top:14px;text-align:center;padding:28px 20px">
          <div style="width:54px;height:54px;border-radius:50%;background:#efe7db;display:grid;place-items:center;margin:0 auto 14px;color:#8a7d6b">${I.lock}</div>
          <h3 style="margin:0 0 8px">按順序解鎖</h3>
          <p style="margin:0 0 6px;font-size:13px;color:var(--ink-2)">${esc(c.lockReason)}</p>
          <p class="tiny muted" style="margin:0 0 18px">這張卡屬於「${esc(STAGE[c.stage] || '')}」；前面的卡完成後會自動解鎖，管理員也可以臨時解鎖。</p>
          ${admin ? `<button class="btn primary" data-act="unlock-card" data-id="${c.id}" style="width:100%">${I.lock} 管理員解鎖這張卡</button>` : `<div class="tiny muted">需要管理員解鎖；施工師傅不能跳過順序。</div>`}
        </div>
        <div style="height:20px"></div>`;
      shell(lockContent, { title: '工作卡', sub: `${c.code} · 未解鎖` });
      return;
    }

    const content = `
      <button class="back" data-act="nav" data-page="cards">${I.back} 返回</button>
      <div class="detail-head">
        <div>
          <div class="code">${esc(c.code)} · ${esc(c.trade || '施工')}</div>
          <h2>${esc(c.category)}</h2>
        </div>
        <span class="pill ${late ? 'red' : STATUS_CLASS[c.status] || ''}" style="margin-top:4px">${late ? '已逾期' : c.status}</span>
      </div>

      <div class="progress-row">
        <div class="bar-track"><i style="width:${c.progress}%;background:${c.status === '已完成' ? 'var(--green)' : 'linear-gradient(90deg,#c97c50,var(--accent))'}"></i></div>
        <b>${c.progress}%</b>
      </div>
      <div class="tiny muted" style="margin-top:2px">${doneTasks} / ${c.tasks.length} 項工序完成 · 照片節點 ${photoNodes} / ${c.tasks.length}</div>

      ${doneTasks === c.tasks.length && c.status !== '已完成' && photoNodes < c.tasks.length ? `<div class="notice" style="margin-top:12px;display:flex;gap:10px;align-items:center"><span style="flex:1">工序已全部劃完，還差 ${c.tasks.length - photoNodes} 個節點照片</span><button class="btn small" data-act="batch-photos" data-id="${c.id}">統一上傳</button></div>` : ''}

      <div class="meta-grid">
        <div class="cell"><span>施工師傅</span><b>${esc(c.workerName)}</b></div>
        <div class="cell"><span>計劃工期</span><b class="mono">${d2(c.startDate)} — ${d2(c.dueDate)}</b></div>
        <div class="cell"><span>實際開工</span><b class="mono">${c.actualStart ? fullDate(c.actualStart) : '未開工'}</b></div>
        <div class="cell"><span>驗收日期</span><b class="mono">${c.actualEnd ? fullDate(c.actualEnd) : d2(c.dueDate)}</b></div>
      </div>

      <div class="time-strip">
        <div><span>現在</span><b data-clock="today">${nowText()}</b></div>
        <div><span>距結束</span><b class="${timeLeft(c.dueDate).cls}" data-due="${c.dueDate}">${timeLeft(c.dueDate).text}</b></div>
        <div><span>已施工</span><b>${elapsedText(c.actualStart)}</b></div>
      </div>

      ${ps ? `<section class="section">
        <div class="section-head"><h2>QR 點位</h2><span class="tiny muted">${ps.done} / ${ps.total} 完成</span></div>
        <div class="card pad" style="padding:6px 16px">
          <button class="rowline" data-act="point-list" data-code="${esc(c.code)}"><span class="l">${I.grid}<span>查看點位列表（${ps.total} 個）</span></span><span class="r">${ps.done} 已完成 ›</span></button>
        </div>
      </section>` : ''}

      ${canAct ? `
      <div class="actions">
        ${c.status === '未開始' ? `<button class="btn primary" data-act="status" data-id="${c.id}" data-status="進行中">${I.play} 開始施工</button>` : ''}
        ${c.status === '進行中' ? `<button class="btn accent" data-act="status" data-id="${c.id}" data-status="已完成">${I.check} 完工提交</button>` : ''}
        ${c.status === '已完成' ? `<button class="btn" disabled>${I.check} 已完工</button>` : ''}
        <button class="btn" data-act="batch-photos" data-id="${c.id}">${I.image} 選多張照片</button>
      </div>` : `<div class="notice" style="margin-top:14px">${I.warn}<span>這張卡由 ${esc(c.workerName)} 負責，你可以查看，但不能代他打勾。</span></div>`}

      ${admin ? `<button class="btn ghost small" style="margin-top:8px;width:100%" data-act="edit-card" data-id="${c.id}">${I.edit} 編輯編號 / 師傅 / 報價</button>` : ''}

      <section class="section">
        <div class="section-head"><h2>施工說明</h2></div>
        <div class="card pad" style="font-size:12.8px;line-height:1.65;color:var(--ink-2)">${esc(c.note)}</div>
      </section>

      <section class="section">
        <div class="section-head"><h2>工序清單</h2><span class="tiny muted">可以先打勾，最後統一上傳</span></div>
        <div class="card pad" style="padding:4px 16px">
          ${c.tasks.map((t) => {
            const tphotos = c.photos.filter((p) => p.taskId === t.id);
            return `
            <div class="task ${t.state === 'done' ? 'done' : ''}">
              <button class="check" data-act="task" data-id="${c.id}" data-task="${t.id}" ${canAct ? '' : 'disabled'} aria-label="完成工序">${I.check}</button>
              <div class="task-body">
                <div class="t">${esc(t.title)}</div>
                <div class="meta">
                  ${t.photoRequired ? '<span class="photo-req">需拍照</span>' : ''}
                  ${tphotos.length ? `<span class="who">${tphotos.length} 張照片</span>` : '<span class="who" style="color:#a9967e">未拍照</span>'}
                  ${t.doneAt ? `<span class="who">${timeAgo(t.doneAt)}完成</span>` : ''}
                </div>
                ${tphotos.length ? `<div class="task-photos">${tphotos.map((p) => `<button class="task-photo" data-act="photo-view" data-url="${esc(p.url)}" data-caption="${esc(p.caption || '')}" data-card="${c.id}" data-photo="${esc(p.id || '')}"><img src="${esc(p.url)}" alt="" loading="lazy"/></button>`).join('')}</div>` : ''}
              </div>
              <button class="btn ghost small" data-act="task-photo" data-id="${c.id}" data-task="${t.id}" style="flex:none;color:var(--muted)">${I.camera}</button>
            </div>`;
          }).join('')}
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>驗收標準</h2></div>
        <div class="card pad" style="display:flex;gap:10px;align-items:flex-start">
          <span style="color:var(--green);flex:none;margin-top:1px">${I.check}</span>
          <span style="font-size:12.8px;line-height:1.65;color:var(--ink-2)">${esc(c.acceptance)}</span>
        </div>
      </section>

      ${admin ? priceBlock(c) : lockedPriceBlock()}

      <section class="section">
        <div class="section-head">
          <h2>圖紙與單據</h2>
          <span class="tiny muted">${c.docs.length} 個文件</span>
        </div>
        <div class="card pad" style="padding:2px 16px">
          ${c.docs.length ? c.docs.map((d) => `
            <button class="doc" data-act="doc" data-url="${esc(d.url || '')}" data-file="${esc(d.fileId || '')}" data-name="${esc(d.name)}">
              <span class="ic ${(d.url || '').endsWith('.pdf') ? 'pdf' : 'img'}">${I.doc}</span>
              <span class="b"><span class="n">${esc(d.name)}</span><span class="m">${esc(d.kind)} · ${esc(d.size)} · ${esc(d.by)} ${esc(d.at)}</span></span>
              <span class="go">›</span>
            </button>`).join('') : `<div class="empty" style="padding:20px">${I.doc}<div>暫無圖紙或單據</div></div>`}
          ${!admin && c.docCount > c.docs.length ? `<div class="tiny muted" style="padding:0 0 12px">另有含價格的單據，僅管理員可見。</div>` : ''}
          ${canAct ? `<div class="row" style="gap:8px;padding:10px 0 14px;border-top:1px solid var(--line-2)">
            <button class="btn small" data-act="upload-doc" data-id="${c.id}" data-kind="圖紙">${I.doc} 上傳圖紙</button>
            ${admin ? `<button class="btn small" data-act="upload-doc" data-id="${c.id}" data-kind="單據">${I.doc} 上傳單據</button>` : ''}
          </div>` : ''}
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>現場照片</h2><span class="tiny muted">${c.photos.length} 張</span></div>
        <div class="photo-grid">
          ${c.photos.map((ph) => `<figure><button class="photo-open" data-act="photo-view" data-url="${esc(ph.url)}" data-caption="${esc(ph.caption || '')}" data-card="${c.id}" data-photo="${esc(ph.id || '')}"><img src="${esc(ph.url)}" alt="${esc(ph.caption)}" loading="lazy"/></button><figcaption>${ph.taskTitle ? '節點：' + esc(ph.taskTitle) : esc(ph.caption)}</figcaption></figure>`).join('')}
          <button class="photo-add" data-act="batch-photos" data-id="${c.id}">${I.image}<span>選多張</span></button>
        </div>
        ${window.__STATIC_API__ ? '<p class="tiny muted" style="margin:8px 0 0">※ 照片只保存在這臺設備（瀏覽器 / App 本機）；正式版會上傳到服務器。</p>' : ''}
      </section>

      <section class="section">
        <div class="section-head"><h2>記錄</h2><span class="tiny muted">${c.log.length} 條</span></div>
        <div class="card pad" style="padding:4px 16px">
          ${c.log.slice(0, 8).map((l) => `
            <div class="log">
              <span class="dotcol"><i style="background:${l.type === 'status' ? 'var(--accent)' : l.type === 'photo' ? 'var(--green)' : '#c9bfae'}"></i><s></s></span>
              <span class="b"><span class="t">${esc(l.text)}</span><span class="m">${esc(l.by)} · ${timeAgo(l.at)}</span></span>
            </div>`).join('')}
        </div>
      </section>
      <div style="height:20px"></div>
    `;
    shell(content, { title: '工作卡', sub: `${c.code} · ${c.workerName}` });
  }

  /* ---------------------------------------------------------------- QR point */
  async function openW21Dashboard() {
    try {
      const data = await call('/points/dashboard');
      const rows = data.rows || [];
      openSheet(`
        <h3>W2.1 生產數量</h3>
        <p class="sheet-sub">按 W2.1 行彙總：計劃多少、點位完成多少、還差多少。只算正式點位，不含參考 30 位。</p>
        <div style="max-height:56vh;overflow:auto">
          ${rows.map((r) => {
            const plan = r.planQty || r.totalPoints || 0;
            const pct = plan ? Math.min(100, Math.round((r.doneQty / plan) * 100)) : 0;
            return `<div class="card pad" style="margin-bottom:8px;padding:12px 14px">
              <div class="tiny muted">${esc(r.doc || '')} / 第 ${esc(String(r.rowNo || ''))} 行 · ${esc(r.code || '')}</div>
              <div style="font-size:13px;font-weight:600;margin:3px 0 6px">${esc(r.desc || '')}</div>
              <div class="bar-track" style="height:6px"><i style="width:${pct}%;background:var(--green)"></i></div>
              <div class="between" style="margin-top:5px"><span class="tiny muted">計劃 ${plan} ${esc(r.unit || '')}</span><span class="tiny">完成 ${r.doneQty} · 剩餘 ${r.remaining}</span></div>
              <div class="tiny muted" style="margin-top:2px">覆蓋點位 ${r.totalPoints} 個 · ${pct}%</div>
            </div>`;
          }).join('') || '<div class="empty">還沒有 W2.1 數據</div>'}
        </div>`);
    } catch (err) {
      toast(err.message || '讀取看板失敗');
    }
  }

  async function openPointList(cardCode) {
    try {
      const data = await call('/points?card=' + encodeURIComponent(cardCode));
      const list = data.points || [];
      openSheet(`
        <h3>QR 點位 · ${esc(cardCode)}</h3>
        <p class="sheet-sub">${list.length} 個點位／線段；點一個打開掃碼頁。</p>
        <div class="card pad" style="padding:2px 16px;max-height:55vh;overflow:auto">
          ${list.map((p) => `<button class="rowline" data-act="open-point" data-code="${esc(p.code)}">
            <span class="l">${I.grid}<span>${esc(p.code)} · ${esc(p.label || '')}<br><span class="tiny muted">${p.doneCount}/${p.totalChecks} 檢查點</span></span></span>
            <span class="r" style="white-space:nowrap">${p.complete ? '已完成' : '打開'} ›</span>
          </button>`).join('')}
        </div>`);
    } catch (err) {
      toast(err.message || '讀取點位失敗');
    }
  }

  function openPointQr(code) {
    const p = S.point && S.point.code === code ? S.point : null;
    const url = pointUrl(code);
    openSheet(`
      <h3>點位二維碼 · ${esc(code)}</h3>
      <p class="sheet-sub">${esc(p ? (p.label || '') : '')}</p>
      <div class="qr-preview"><div class="qr-svg">${qrMarkup(url, 260)}</div></div>
      <div class="tiny muted" style="text-align:center;word-break:break-all;margin-bottom:12px">${esc(url)}</div>
      <div class="row" style="gap:8px">
        <button class="btn" style="flex:1" data-act="point-qr-copy" data-code="${esc(code)}">複製鏈接</button>
        <button class="btn primary" style="flex:1" data-act="point-qr-download" data-code="${esc(code)}">下載 PNG</button>
      </div>`);
  }

  async function renderQrPoint(code) {
    S.page = 'q';
    shell(`<div class="empty"><div>正在讀取點位…</div></div>`, { title: 'QR 點位', sub: code });
    try {
      const data = await call('/points/' + encodeURIComponent(code));
      S.point = data.point;
      paintQrPoint();
    } catch (err) {
      shell(`<button class="back" data-act="nav" data-page="cards">${I.back} 返回</button><div class="empty">${I.warn}<div>${esc(err.message || '點位讀取失敗')}</div></div>`, { title: 'QR 點位', sub: code });
    }
  }

  function cleanW21Desc(s) {
    return String(s || '').split('。')[0].replace(/\s+\d+(\.\d+)?\s*(位|平方呎|直呎|單).*$/, '').trim();
  }

  function paintQrPoint() {
    const p = S.point;
    if (!p) return;
    const card = S.data.cards.find((c) => c.code === p.cardCode);
    const arrived = (p.arrivals || [])[0];
    const content = `
      <button class="back" data-act="open-card" data-id="${card ? card.id : ''}">${I.back} 返回工作卡</button>
      <div class="detail-head">
        <div>
          <div class="code">${esc(p.code)} · ${esc(p.kind === 'segment' ? '線段' : p.kind === 'check' ? '檢查點' : '點位')}</div>
          <h2>${esc(p.label || p.code)}</h2>
        </div>
        <span class="pill ${p.complete ? 'green' : ''}" style="margin-top:4px">${p.complete ? '已完成' : p.doneCount + '/' + p.totalChecks}</span>
      </div>

      <div class="meta-grid">
        <div class="cell"><span>房間／位置</span><b>${esc(p.room || '')} · ${esc(p.position || '')}</b></div>
        <div class="cell"><span>所屬工作卡</span><b>${esc(p.card || '')}</b></div>
        <div class="cell"><span>檢查點</span><b>${p.doneCount} / ${p.totalChecks}</b></div>
        <div class="cell"><span>現場照片</span><b>${(p.photos || []).length} 張</b></div>
      </div>

      <section class="section">
        <div class="section-head"><h2>到達</h2></div>
        <div class="card pad" style="display:flex;align-items:center;gap:10px">
          <span style="flex:1;font-size:12.8px;color:var(--ink-2)">
            ${arrived ? `已到達 ${p.arrivals.length} 次 · 最近 ${timeAgo(arrived.at)} · ${esc(arrived.by || '')}` : '還沒記錄到達；到現場後點右邊按鈕'}
          </span>
          <button class="btn small ${arrived ? '' : 'primary'}" data-act="point-arrive" data-code="${esc(p.code)}">${arrived ? '再打卡' : '確認到達'}</button>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>W2.1 收費項目</h2><span class="tiny muted">${(p.w21 || []).length} 行</span></div>
        <div class="card pad" style="padding:4px 16px">
          ${(p.w21 || []).map((w) => `
            <div style="padding:10px 0;border-bottom:1px solid var(--line-2)">
              <div class="tiny muted">${esc(w.doc || '')} / 第 ${esc(String(w.rowNo || ''))} 行 / ${esc(w.code || '')}</div>
              <div style="font-size:13px;font-weight:600;margin:2px 0">${esc(w.descFull || cleanW21Desc(w.desc))}</div>
              <div class="tiny muted">${esc(w.qty || '')} ${esc(w.unit || '')} · ${esc(w.date || '')}</div>
            </div>`).join('')}
          <div class="tiny muted" style="padding:8px 0">只顯示項目與數量，不含價格。</div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>點位二維碼</h2><span class="tiny muted">補印 / 分享</span></div>
        <div class="card pad" style="display:flex;gap:14px;align-items:center">
          <div class="qr-thumb">${qrMarkup(pointUrl(p.code), 120)}</div>
          <div style="flex:1;min-width:0">
            <div style="font-size:13px;font-weight:600">${esc(p.code)}</div>
            <div class="tiny muted" style="margin:3px 0 9px">手機掃這個碼直接打開本點位</div>
            <div class="row" style="gap:8px">
              <button class="btn small" data-act="point-qr" data-code="${esc(p.code)}">放大</button>
              <button class="btn small" data-act="point-qr-download" data-code="${esc(p.code)}">存 PNG</button>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>檢查點</h2><span class="tiny muted">點一下完成/取消</span></div>
        <div class="card pad" style="padding:2px 16px">
          ${(p.checks || []).map((c) => `
            <button class="rowline" data-act="point-check" data-code="${esc(p.code)}" data-item="${esc(c.name)}" data-done="${c.done ? '1' : '0'}">
              <span class="l">${c.done ? '<b style="color:var(--green)">✓</b>' : '<span style="color:var(--muted)">○</span>'} <span>${esc(c.name)}</span></span>
              <span class="r">${c.done ? '已完成' : '待檢查'}</span>
            </button>`).join('')}
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>現場照片</h2><span class="tiny muted">${(p.photos || []).length} 張</span></div>
        <div class="photo-grid">
          ${(p.photos || []).map((ph) => `<figure><button class="photo-open" data-act="point-photo-view" data-url="${esc(ph.url)}" data-caption="${esc(ph.caption || '')}"><img src="${esc(ph.url)}" alt="" loading="lazy"/></button><figcaption>${esc(ph.caption || '')}</figcaption></figure>`).join('')}
          <button class="photo-add" data-act="point-upload" data-code="${esc(p.code)}">${I.camera}<span>拍照</span></button>
        </div>
      </section>
      <div style="height:20px"></div>`;
    shell(content, { title: 'QR 點位', sub: `${p.code} · ${p.card || ''}` });
  }

  function pointPhotoPicker(code) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.addEventListener('change', async () => {
      const files = Array.from(input.files || []);
      input.remove();
      if (!files.length) return;
      let ok = 0;
      for (let i = 0; i < files.length; i++) {
        try {
          toast(`正在上傳 ${i + 1}/${files.length}…`);
          const dataUrl = await compressImage(files[i]);
          const data = await call('/points/' + encodeURIComponent(code) + '/photo', {
            method: 'POST',
            body: { dataUrl, caption: S.point ? S.point.label : '' },
          });
          S.point = data.point;
          ok++;
        } catch (err) {
          console.error(err);
        }
      }
      await loadState();
      paintQrPoint();
      toast(`已上傳 ${ok}/${files.length} 張`);
    });
    input.click();
  }

  function priceBlock(c) {
    const pr = c.price;
    const margin = pr.quote - pr.cost;
    return `
      <section class="section">
        <div class="section-head"><h2>報價與成本</h2><span class="lock-chip">${I.lock} 僅管理員</span></div>
        <div class="card">
          <div class="grid" style="display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--line-2)">
            <div style="background:var(--surface);padding:12px 16px"><span class="tiny muted">報價</span><div style="font-size:18px;font-weight:650" class="mono">${money(pr.quote)}</div></div>
            <div style="background:var(--surface);padding:12px 16px"><span class="tiny muted">成本</span><div style="font-size:18px;font-weight:650" class="mono">${money(pr.cost)}</div></div>
          </div>
          <div style="padding:10px 16px 2px" class="between">
            <span class="tiny muted">毛利 ${money(margin)} · ${pr.grade}</span>
            <span class="tiny muted">${pr.lines.length} 個明細項</span>
          </div>
          <div style="padding:8px 16px 14px">
            ${pr.lines.map((l) => `<div class="between" style="padding:5px 0;border-bottom:1px solid var(--line-2)"><span class="tiny">${esc(l.name)} × ${l.qty}</span><span class="tiny mono">${money(l.qty * l.unit)}</span></div>`).join('')}
            ${pr.note ? `<div class="tiny muted" style="margin-top:8px">${esc(pr.note)}</div>` : ''}
          </div>
        </div>
      </section>`;
  }

  function lockedPriceBlock() {
    return `
      <section class="section">
        <div class="card pad" style="display:flex;gap:11px;align-items:flex-start;background:var(--surface-2)">
          <span style="color:var(--muted);flex:none;margin-top:1px">${I.lock}</span>
          <span style="font-size:12px;line-height:1.55;color:var(--ink-2)"><b>報價、成本與含價格單據</b><br/><span class="muted">按權限對師傅／總負責人隱藏，只顯示施工所需的工序、圖紙與驗收標準。</span></span>
        </div>
      </section>`;
  }

  /* ---------------------------------------------------------------- schedule */
  function renderScheduleChips(view) {
    return `<div class="chips" style="margin-left:-16px;margin-right:-16px;padding-left:16px;padding-right:16px">
      <button class="chip ${view === 'gantt' ? 'on' : ''}" data-act="schedule-view" data-view="gantt">甘特圖</button>
      <button class="chip ${view === 'table' ? 'on' : ''}" data-act="schedule-view" data-view="table">表格</button>
    </div>`;
  }

  function renderSchedule() {
    if (S.scheduleView === 'table') return renderScheduleTable();
    const p = S.data.project;
    const start = Date.parse(p.startDate);
    const end = Date.parse(p.targetDate);
    const totalDays = Math.max(1, Math.round((end - start) / 86400000));
    const weeks = Math.ceil(totalDays / 7);
    const DAY = 86400000;
    const weekStart = (ms) => {
      const d = new Date(ms);
      const day = (d.getDay() + 6) % 7;
      d.setDate(d.getDate() - day);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    };
    const firstWeek = weekStart(start);
    const todayPct = Math.min(100, Math.max(0, ((Date.now() - firstWeek) / (weeks * 7 * DAY)) * 100));
    const cards = S.data.cards.slice().sort((a, b) => a.seq - b.seq);
    const groups = {};
    for (const c of cards) (groups[c.stage] = groups[c.stage] || []).push(c);
    const stages = Object.keys(groups).sort((a, b) => a - b);

    let monthCells = '';
    let cursor = 0;
    while (cursor < weeks) {
      const d = new Date(firstWeek + cursor * 7 * DAY);
      const key = d.getFullYear() + '-' + d.getMonth();
      let span = 1;
      while (cursor + span < weeks) {
        const nd = new Date(firstWeek + (cursor + span) * 7 * DAY);
        if (nd.getFullYear() + '-' + nd.getMonth() !== key) break;
        span += 1;
      }
      monthCells += `<div class="month-cell" style="width:${span * 42}px">${d.getFullYear()} 年 ${d.getMonth() + 1} 月</div>`;
      cursor += span;
    }
    let weekCells = '';
    for (let w = 0; w < weeks; w++) {
      const ws = firstWeek + w * 7 * DAY;
      const d = new Date(ws);
      weekCells += `<div class="week-cell"><b>${d.getMonth() + 1}/${d.getDate()}</b></div>`;
    }

    const content = `
      ${renderScheduleChips('gantt')}
      <div class="notice" style="margin-bottom:12px">
        ${I.cal}
        <span><b>${fullDate(p.startDate)} — ${fullDate(p.targetDate)}</b><br/>按工作卡計劃排程；紅條為進行中，綠條為已完成。</span>
      </div>
      <div class="gantt-wrap">
        <div class="gantt">
          <div class="month-row"><div class="labels"></div><div class="weeks">${monthCells}</div></div>
          <div class="week-row"><div class="labels"></div><div class="weeks">${weekCells}</div></div>
          ${stages.map((st) => `
            <div class="stage-row">${String(st).padStart(2, '0')} · ${STAGE[st]}</div>
            ${groups[st].map((c) => {
              const s = Math.max(0, (Date.parse(c.startDate) - firstWeek) / (weeks * 7 * DAY)) * 100;
              const e = Math.min(100, (Date.parse(c.dueDate) + DAY - firstWeek) / (weeks * 7 * DAY)) * 100;
              const late = c.status !== '已完成' && c.dueDate < today();
              return `<div class="grow">
                <div class="lab"><b>${esc(c.code)}</b><span>${esc(c.category.slice(0, 6))}</span></div>
                <div class="track">
                  <div class="today-line" style="left:${todayPct}%"></div>
                  <div class="barx ${late ? 'late' : c.status === '已完成' ? 'done' : c.status === '進行中' ? 'active' : ''}"
                    style="left:${s}%;width:${Math.max(1.6, e - s)}%" title="${esc(c.category)} ${c.startDate} ~ ${c.dueDate}"></div>
                </div>
              </div>`;
            }).join('')}`).join('')}
          <div class="legend">
            <span><i style="background:#d9cfbc"></i>未開始</span>
            <span><i style="background:var(--accent)"></i>進行中</span>
            <span><i style="background:var(--green)"></i>已完成</span>
            <span><i style="background:var(--red)"></i>逾期</span>
          </div>
        </div>
      </div>
      <p class="tiny muted" style="margin:10px 2px 0">橫向滑動查看完整工期；豎線為今天。</p>
      <div style="height:14px"></div>
    `;
    shell(content, { title: '時間表', sub: `${weeks} 周 · ${S.data.cards.length} 張工作卡` });
  }

  function renderScheduleTable() {
    const cards = S.data.cards.slice().sort((a, b) => a.seq - b.seq);
    const groups = {};
    for (const c of cards) (groups[c.stage] = groups[c.stage] || []).push(c);
    const stages = Object.keys(groups).sort((a, b) => a - b);
    const days = (c) => Math.max(1, Math.round((Date.parse(c.dueDate) - Date.parse(c.startDate)) / 86400000) + 1);
    const missing = cards.filter((c) => !c.docs.length).length;
    const content = `
      ${renderScheduleChips('table')}
      <div class="stat-grid" style="grid-template-columns:repeat(4,1fr);margin-top:4px">
        <div class="stat"><b>${cards.length}</b><span>工作卡</span></div>
        <div class="stat"><b>${S.data.stats.done}</b><span>已完成</span></div>
        <div class="stat ${S.data.stats.overdue ? 'warn' : ''}"><b>${S.data.stats.overdue}</b><span>逾期</span></div>
        <div class="stat ${missing ? 'warn' : ''}"><b>${missing}</b><span>缺單據</span></div>
      </div>
      ${stages.map((st) => `
        <div class="group-head">
          <span class="idx">${String(st).padStart(2, '0')}</span>
          <h3>${STAGE[st]}</h3>
          <span class="count">${groups[st].length} 張</span>
        </div>
        <div class="card sched">
          <div class="sched-row sched-head">
            <span>工作卡</span><span>計劃工期</span><span>天數</span><span>狀態</span><span>單據</span>
          </div>
          ${groups[st].map((c) => `
            <button class="sched-row" data-act="card" data-id="${c.id}">
              <span class="c1"><b>${esc(c.code)} · ${esc(c.category)}</b><i>${esc(c.workerName)}</i></span>
              <span class="c2 mono">${d2(c.startDate)}–${d2(c.dueDate)}${c.actualStart ? `<i>實 ${d2(c.actualStart)}${c.actualEnd ? "–" + d2(c.actualEnd) : ""}</i>` : ""}</span>
              <span class="c3">${days(c)} 天</span>
              <span class="c4"><span class="pill ${STATUS_CLASS[c.status] || ''}" style="height:20px;font-size:9.5px">${c.status}</span></span>
              <span class="c5">${c.docs.length ? c.docs.length + ' 份' : '<em>缺</em>'}</span>
            </button>`).join('')}
        </div>
      `).join('')}
      <p class="tiny muted" style="margin:10px 2px 0">按計劃書「工種 × 起止 × 工期」輸出；點一行進工作卡上傳圖紙或單據。<br/>「缺單據」= 還沒有上傳圖紙/單據的卡；演示數據只帶了 3 張，可逐張補齊。</p>
      <div style="height:14px"></div>
    `;
    shell(content, { title: '時間表', sub: `${cards.length} 張 · 表格` });
  }

  /* ---------------------------------------------------------------- messages */
  function renderMessages() {
    const admin = S.user.role === 'admin';
    const all = S.data.messages;
    const pClient = all.filter((m) => m.audience === 'client' && m.status === 'pending').length;
    const pWorker = all.filter((m) => m.audience === 'worker' && m.status === 'pending').length;
    const sent = all.filter((m) => m.status === 'sent').length;
    const list = all.filter((m) => {
      if (S.msgAudience !== 'all' && m.audience !== S.msgAudience) return false;
      return S.msgTab === 'pending' ? m.status === 'pending' : m.status === 'sent';
    }).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

    const content = `
      <div class="stat-grid" style="grid-template-columns:repeat(3,1fr)">
        ${admin
          ? `<div class="stat"><b>${pClient}</b><span>待發客戶</span></div>
             <div class="stat"><b>${pWorker}</b><span>待發師傅</span></div>
             <div class="stat"><b>${sent}</b><span>已發送</span></div>`
          : `<div class="stat"><b>${pWorker}</b><span>待發給我</span></div>
             <div class="stat"><b>${sent}</b><span>已發送</span></div>
             <div class="stat"><b>${all.length}</b><span>全部通知</span></div>`}
      </div>

      <div class="chips" style="margin-top:12px;margin-left:-16px;margin-right:-16px;padding-left:16px;padding-right:16px">
        <button class="chip ${S.msgTab === 'pending' ? 'on' : ''}" data-act="msg-tab" data-tab="pending">待發送</button>
        <button class="chip ${S.msgTab === 'sent' ? 'on' : ''}" data-act="msg-tab" data-tab="sent">已發送</button>
        <span style="width:4px"></span>
        <button class="chip ${S.msgAudience === 'all' ? 'on' : ''}" data-act="msg-aud" data-aud="all">全部</button>
        ${admin ? `<button class="chip ${S.msgAudience === 'client' ? 'on' : ''}" data-act="msg-aud" data-aud="client">客戶</button>` : ''}
        <button class="chip ${S.msgAudience === 'worker' ? 'on' : ''}" data-act="msg-aud" data-aud="worker">師傅</button>
      </div>

      <div class="list" style="margin-top:10px">
        ${list.length ? list.map(messageRow).join('') : `<div class="empty">${I.chat}<div>沒有${S.msgTab === 'pending' ? '待發送' : '已發送'}的消息</div></div>`}
      </div>

      ${admin ? `<button class="btn primary" style="margin-top:14px;width:100%" data-act="compose">${I.edit} 新建 WhatsApp 通知</button>` : ''}
      <div class="note-box" style="margin-top:14px">
        ${admin
          ? '<b>客戶只收 WhatsApp。</b>客戶沒有 App 賬號，也不會看到工作卡或價格；所有進度、驗收、完工通知都由管理員在這裡排隊，確認後經 WhatsApp 發出。'
          : '<b>這裡只顯示與你的工作卡有關的通知。</b>客戶通知由管理員統一經 WhatsApp 發送，師傅不會直接聯繫客戶。'}
      </div>
      <div style="height:14px"></div>
    `;
    shell(content, { title: '通知', sub: 'WhatsApp 隊列 · 發送前可預覽' });
  }

  function messageRow(m) {
    const isClient = m.audience === 'client';
    const color = isClient ? 'var(--green)' : 'var(--blue)';
    const bg = isClient ? 'var(--green-soft)' : 'var(--blue-soft)';
    return `
      <button class="msg ${m.status === 'sent' ? 'sent' : ''}" data-act="msg" data-id="${m.id}">
        <span class="av" style="background:${bg};color:${color}">${isClient ? '客' : '師'}</span>
        <span class="b">
          <span class="top">
            <span class="n">${esc(m.toName)}</span>
            <span class="kind">${esc(m.kind)}</span>
            <span style="margin-left:auto" class="pill ${m.status === 'sent' ? 'green' : 'amber'}" >${m.status === 'sent' ? '已發送' : '待發送'}</span>
          </span>
          <span class="x">${esc(m.text.replace(/\n/g, ' '))}</span>
          <span class="time">${isClient ? '客戶' : '師傅'} · ${esc(m.toPhone)} · ${timeAgo(m.createdAt)}</span>
        </span>
      </button>`;
  }

  function openMessage(id) {
    const m = S.data.messages.find((x) => x.id === id);
    if (!m) return;
    const isClient = m.audience === 'client';
    const color = isClient ? 'var(--green)' : 'var(--blue)';
    const wa = 'https://wa.me/' + String(m.toPhone).replace(/[^\d]/g, '') + '?text=' + encodeURIComponent(m.text);
    openSheet(`
      <h3>${esc(m.kind)}</h3>
      <p class="sheet-sub">${isClient ? '客戶' : '師傅'} · ${esc(m.toName)} · ${esc(m.toPhone)}</p>
      <div class="wa">
        <div class="wa-head">
          <span class="av" style="background:${color}">${isClient ? '客' : '師'}</span>
          <span><span class="n">${esc(m.toName)}</span><br/><span class="p">${esc(m.toPhone)}</span></span>
        </div>
        <div class="bubble">${esc(m.text)}<span class="t">${m.status === 'sent' ? '已發送 · ' + timeAgo(m.sentAt) : '待發送'}</span></div>
        <p class="wa-note">${m.status === 'sent' ? '演示發送，未連接 WhatsApp Gateway' : '發送前可先在這裡預覽內容'}</p>
      </div>
      <div class="wa-actions">
        ${m.status === 'pending'
          ? `<button class="btn primary" data-act="send" data-id="${m.id}">${I.wa} 發送（模擬）</button>
             <a class="btn" href="${wa}" target="_blank" rel="noopener">打開 WhatsApp</a>`
          : `<button class="btn" data-act="reset-msg" data-id="${m.id}">重置為待發送</button>
             <a class="btn" href="${wa}" target="_blank" rel="noopener">${I.wa} 再發一次</a>`}
      </div>
      ${m.status === 'sent' ? `<p class="tiny muted" style="margin-top:10px">發送記錄：${esc(m.externalId || '')} · ${fullDate((m.sentAt || '').slice(0, 10))}</p>` : ''}
    `);
  }

  /* ---------------------------------------------------------------- me */
  function renderMe() {
    const p = S.data.project;
    const admin = S.user.role === 'admin';
    const content = `
      <div class="card profile">
        <span class="big">${esc(S.user.name.slice(0, 1))}</span>
        <div style="flex:1">
          <h2>${esc(S.user.name)}</h2>
          <p>${esc(S.user.title)} · ${admin ? '全部權限' : '施工權限（無價格）'}</p>
          <div class="pill-row" style="margin-top:6px">
            <span class="pill ${admin ? 'green' : 'blue'}"><i></i>${admin ? '管理員' : '師傅'}</span>
            ${S.user.isManager && !admin ? '<span class="pill"><i></i>總負責人</span>' : ''}
          </div>
        </div>
      </div>

      <section class="section">
        <div class="card pad" style="padding:6px 16px">
          <div class="rowline"><span class="l">${I.home}<span>項目</span></span><span class="r">${esc(p.shortName)}</span></div>
          <div class="rowline"><span class="l">${I.user}<span>總負責人</span></span><span class="r">${esc(p.managerName)}</span></div>
          <div class="rowline"><span class="l">${I.clock}<span>工期</span></span><span class="r mono">${fullDate(p.startDate)} — ${fullDate(p.targetDate)}</span></div>
          ${admin ? `<div class="rowline"><span class="l">${I.money}<span>合約金額</span></span><span class="r mono">${money(p.contractAmount)}</span></div>` : ''}
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>App 二維碼</h2><span class="tiny muted">手機掃一掃打開</span></div>
        <div class="card pad qr-card">
          <div class="qr-svg">${qrMarkup(appBaseUrl(), 200)}</div>
          <div style="text-align:center">
            <div style="font-size:13.5px;font-weight:650">室內設計 · 工程計劃</div>
            <div class="tiny muted" style="margin-top:3px;word-break:break-all">${esc(appBaseUrl())}</div>
          </div>
          <div class="row" style="gap:8px;width:100%">
            <button class="btn small" style="flex:1" data-act="qr-copy-app">${I.doc} 複製鏈接</button>
            <button class="btn small" style="flex:1" data-act="qr-download-app">${I.qr} 下載二維碼</button>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>權限對照</h2></div>
        <div class="card pad">
          <table class="perm">
            <thead><tr><th>功能</th><th>管理員</th><th>師傅 / 總負責人</th></tr></thead>
            <tbody>
              <tr><td>項目金額、收款與毛利</td><td class="yes">✓</td><td class="no">—</td></tr>
              <tr><td>工作卡報價與成本</td><td class="yes">✓</td><td class="no">—</td></tr>
              <tr><td>含價格的單據（報價單）</td><td class="yes">✓</td><td class="no">—</td></tr>
              <tr><td>施工圖與驗收標準</td><td class="yes">✓</td><td class="yes">✓</td></tr>
              <tr><td>工序打勾、拍照上傳</td><td class="yes">✓</td><td class="yes">✓</td></tr>
              <tr><td>發送客戶 WhatsApp</td><td class="yes">✓</td><td class="no">—</td></tr>
              <tr><td>編輯編號 / 分派師傅</td><td class="yes">✓</td><td class="no">—</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      ${Array.isArray(S.data.projects) ? `
      <section class="section">
        <div class="section-head"><h2>項目</h2><span class="tiny muted">${S.data.projects.length} 個</span></div>
        <div class="card pad" style="padding:6px 16px">
          <button class="rowline" data-act="projects"><span class="l">${I.grid}<span>項目管理 / 切換</span></span><span class="r">${esc(S.data.project.shortName)} ›</span></button>
        </div>
      </section>` : ''}

      <section class="section">
        <div class="section-head"><h2>App</h2></div>
        <div class="card pad" style="padding:6px 16px">
          ${isLan() ? '' : `<a class="rowline" data-lang-switch href="${langHref()}"><span class="l">${I.grid}<span>語言</span></span><span class="r">${isHant() ? '簡體' : '繁體'} ›</span></a>`}
          <button class="rowline" data-act="install" style="background:none"><span class="l">${I.install}<span>安裝到手機桌面</span></span><span class="r">PWA ›</span></button>
          ${isLan() ? `
          <a class="rowline" href="/apk/interior-design-v0.5-lan.apk"><span class="l">${I.install}<span>下載 LAN 測試 APK</span></span><span class="r">v0.5 ›</span></a>
          <a class="rowline" href="#/q/P-001"><span class="l">${I.grid}<span>QR 點位（P-001 示例）</span></span><span class="r">打開 ›</span></a>
          <button class="rowline" data-act="w21-dashboard"><span class="l">${I.money}<span>W2.1 生產數量</span></span><span class="r">看板 ›</span></button>` : ''}
          <a class="rowline" href="${assetPath('qr/labels-111-a4.pdf')}" target="_blank"><span class="l">${I.doc}<span>下載 QR 標籤（111 張）</span></span><span class="r">PDF ›</span></a>
          <a class="rowline" href="${assetPath('qr/points-v2.csv')}" download="點位表v2_駿景園19E.csv"><span class="l">${I.doc}<span>點位表 v2（95+30）</span></span><span class="r">CSV ›</span></a>
          ${window.__STATIC_API__ ? `<a class="rowline" href="./interior-design-v0.3.apk" download><span class="l">${I.install}<span>下載安卓 APK</span></span><span class="r">v0.3 · 46 KB</span></a>` : ''}
          <button class="rowline" data-act="compose-invite"><span class="l">${I.wa}<span>邀請客戶接收通知</span></span><span class="r">WhatsApp ›</span></button>
          <div class="rowline"><span class="l">${I.doc}<span>版本</span></span><span class="r">${isLan() ? 'v0.5 · LAN 測試' : 'v0.3 · 示範數據'}</span></div>
        </div>
      </section>

      <section class="section">
        <div class="note-box">
          這一版是功能樣機：26 張工作卡、7 個階段、報價與權限、WhatsApp 隊列都已跑通；WhatsApp 發送為示範；照片已可拍照，保存在本機；安卓 APK 已提供。
          ${window.__STATIC_API__ ? '<br/><br/><b>GitHub Pages 靜態演示版：</b>數據存在這臺設備的瀏覽器裡，價格由前端接口層按角色過濾，僅用於演示；正式版由 Node 服務端脫敏。' : ''}
        </div>
      </section>

      ${admin ? `<button class="btn ghost" style="width:100%;margin-top:14px;color:var(--red)" data-act="reset">重置演示數據</button>` : ''}
      <button class="btn" style="width:100%;margin-top:8px" data-act="logout">${I.out} 退出登錄</button>
      <div style="height:16px"></div>
    `;
    shell(content, { title: '我的', sub: `${S.user.name} · ${S.user.title}` });
  }

  /* ---------------------------------------------------------------- sheet */
  function openSheet(html) {
    sheetRoot.innerHTML = `<div class="sheet-backdrop" data-act="close-sheet"><div class="sheet" data-stop="1"><div class="handle"></div>${html}</div></div>`;
    document.body.style.overflow = 'hidden';
  }

  function closeSheet() {
    sheetRoot.innerHTML = '';
    document.body.style.overflow = '';
  }

  function openEditCard(id) {
    const c = S.data.cards.find((x) => x.id === id);
    if (!c) return;
    openSheet(`
      <h3>編輯 ${esc(c.code)}</h3>
      <p class="sheet-sub">編號可改；改價隻影響報價，成本不變。</p>
      <div class="form-field"><label>工作卡編號</label><input id="e-code" value="${esc(c.code)}" maxlength="12" /></div>
      <div class="form-field"><label>施工師傅</label>
        <select id="e-worker">${S.data.workers.filter((w) => w.id !== 'W-01').map((w) => `<option value="${w.id}" ${w.id === c.workerId ? 'selected' : ''}>${esc(w.name)} · ${esc((w.trades || []).join(' / '))}</option>`).join('')}</select>
      </div>
      <div class="form-field"><label>報價（HK$）</label><input id="e-quote" type="number" inputmode="numeric" value="${c.price ? c.price.quote : 0}" /></div>
      <button class="btn primary" style="width:100%" data-act="save-card" data-id="${c.id}">保存</button>
    `);
  }

  function openCompose() {
    openSheet(`
      <h3>新建 WhatsApp 通知</h3>
      <p class="sheet-sub">客戶只通過 WhatsApp 收取通知，不會進入 App。</p>
      <div class="seg" id="c-aud">
        <button class="on" data-act="compose-aud" data-aud="client">發給客戶</button>
        <button data-act="compose-aud" data-aud="worker">發給師傅</button>
      </div>
      <div class="form-field" style="margin-top:12px"><label>標題</label><input id="c-kind" value="進度通知" /></div>
      <div class="form-field" id="c-worker-wrap" style="display:none"><label>師傅</label>
        <select id="c-worker">${S.data.workers.map((w) => `<option value="${w.id}">${esc(w.name)} · ${esc(w.phone)}</option>`).join('')}</select>
      </div>
      <div class="form-field"><label>內容</label><textarea id="c-text" placeholder="【駿景園 19E】...">【${esc(S.data.project.shortName)}】</textarea></div>
      <button class="btn primary" style="width:100%" data-act="save-msg">加入發送隊列</button>
    `);
    S.composeAud = 'client';
  }

  /* ---------------------------------------------------------------- actions */
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    try {
      if (act === 'close-sheet') {
        if (e.target.closest('[data-stop]')) return;
        return closeSheet();
      }
      if (act === 'nav') {
        e.preventDefault();
        const page = el.dataset.page;
        S.filter = page === 'cards' ? S.filter : S.filter;
        location.hash = '#/' + page;
        window.scrollTo({ top: 0 });
        return;
      }
      if (act === 'me') { location.hash = '#/me'; return; }
      if (act === 'role') {
        S.loginRole = el.dataset.role;
        S.pin = '';
        S.pinError = '';
        renderLogin();
        return;
      }
      if (act === 'pin') {
        const k = el.dataset.k;
        if (k === 'clear') S.pin = '';
        else if (k === 'del') S.pin = S.pin.slice(0, -1);
        else if (S.pin.length < 4) S.pin += k;
        S.pinError = '';
        updatePinUI();
        return;
      }
      if (act === 'do-login') {
        if (S.pin.length !== 4) return;
        el.disabled = true;
        el.textContent = '登錄中…';
        try {
          await login(S.loginRole, S.pin, S.loginWorker);
          if (location.hash === '' || location.hash === '#/') location.hash = '#/home';
          render();
          toast('歡迎回來，' + S.user.name);
        } catch (err) {
          S.pinError = err.message;
          S.pin = '';
          updatePinUI();
        }
        return;
      }
      if (act === 'card') {
        location.hash = '#/card/' + el.dataset.id;
        return;
      }
      if (act === 'open-card') {
        if (el.dataset.id) location.hash = '#/card/' + el.dataset.id;
        else location.hash = '#/cards';
        return;
      }
      if (act === 'point-list') {
        openPointList(el.dataset.code);
        return;
      }
      if (act === 'point-qr') {
        openPointQr(el.dataset.code);
        return;
      }
      if (act === 'point-qr-copy') {
        copyText(pointUrl(el.dataset.code));
        return;
      }
      if (act === 'point-qr-download') {
        downloadQr(pointUrl(el.dataset.code), '點位_' + el.dataset.code + '.png');
        return;
      }
      if (act === 'scan-start') {
        startScanCamera();
        return;
      }
      if (act === 'scan-stop') {
        stopScanCamera();
        toast('相機已關閉');
        return;
      }
      if (act === 'scan-photo') {
        scanFromPhoto();
        return;
      }
      if (act === 'scan-open') {
        const input = $('#scan-input') || $('#scan-fail-input');
        const value = input ? input.value.trim() : '';
        if (!value) return toast('先輸入編碼，例如 P-001');
        await handleScan(value);
        return;
      }
      if (act === 'scan-recent') {
        closeSheet();
        location.hash = el.dataset.hash;
        return;
      }
      if (act === 'qr-copy-app') {
        copyText(appBaseUrl());
        return;
      }
      if (act === 'qr-download-app') {
        downloadQr(appBaseUrl(), '室內設計App二維碼.png');
        return;
      }
      if (act === 'w21-dashboard') {
        openW21Dashboard();
        return;
      }
      if (act === 'open-point') {
        closeSheet();
        location.hash = '#/q/' + el.dataset.code;
        return;
      }
      if (act === 'point-check') {
        try {
          const data = await call('/points/' + encodeURIComponent(el.dataset.code) + '/check', {
            method: 'POST',
            body: { item: el.dataset.item, done: el.dataset.done !== '1' },
          });
          S.point = data.point;
          await loadState();
          paintQrPoint();
        } catch (err) {
          toast(err.message || '操作失敗');
        }
        return;
      }
      if (act === 'point-arrive') {
        try {
          const data = await call('/points/' + encodeURIComponent(el.dataset.code) + '/arrive', { method: 'POST' });
          S.point = data.point;
          await loadState();
          paintQrPoint();
          toast('已記錄到達');
        } catch (err) {
          toast(err.message || '操作失敗');
        }
        return;
      }
      if (act === 'point-upload') {
        pointPhotoPicker(el.dataset.code);
        return;
      }
      if (act === 'point-photo-view') {
        openPhotoViewer(el.dataset.url, el.dataset.caption, '', '');
        return;
      }
      if (act === 'filter') {
        S.filter = el.dataset.key;
        return renderCards();
      }
      if (act === 'schedule-view') {
        S.scheduleView = el.dataset.view;
        return renderSchedule();
      }
      if (act === 'task') {
        try {
          await call(`/cards/${el.dataset.id}/tasks/${el.dataset.task}`, { method: 'POST' });
          await loadState();
          render();
        } catch (err) {
          toast(err.message || '操作失敗');
        }
        return;
      }
      if (act === 'status') {
        const id = el.dataset.id;
        const status = el.dataset.status;
        if (status === '已完成' && !confirm('確認完工？所有工序會標記完成，並生成一條客戶完工通知。')) return;
        if (status === '已完成') {
          const card = S.data.cards.find((c) => c.id === id);
          const missing = card ? card.tasks.filter((t) => !card.photos.some((p) => p.taskId === t.id)) : [];
          if (missing.length) {
            toast(`還有 ${missing.length} 個節點沒照片，先統一上傳`);
            openBatchPhotos(id);
            return;
          }
        }
        try {
          await call(`/cards/${id}/status`, { method: 'POST', body: { status } });
          await loadState();
          toast(status === '已完成' ? '已提交完工，客戶通知已排隊' : '已開工');
          render();
        } catch (err) {
          toast(err.message || '操作失敗');
        }
        return;
      }
      if (act === 'photo') {
        pickPhoto(el.dataset.id);
        return;
      }
      if (act === 'photo-view') {
        openPhotoViewer(el.dataset.url, el.dataset.caption, el.dataset.card, el.dataset.photo);
        return;
      }
      if (act === 'close-viewer') {
        const v = document.getElementById('photo-viewer');
        if (v) v.remove();
        return;
      }
      if (act === 'reassign-photo') {
        const v = document.getElementById('photo-viewer');
        if (v) v.remove();
        openReassignPhoto(el.dataset.card, el.dataset.photo);
        return;
      }
      if (act === 'move-photo') {
        const v = document.getElementById('photo-viewer');
        if (v) v.remove();
        openMovePhoto(el.dataset.card, el.dataset.photo);
        return;
      }
      if (act === 'delete-photo') {
        if (!confirm('確認刪除這張照片？刪除後不能恢復。')) return;
        try {
          await call(`/cards/${el.dataset.card}/photos/${el.dataset.photo}`, { method: 'DELETE' });
          const v = document.getElementById('photo-viewer');
          if (v) v.remove();
          await loadState();
          render();
          toast('照片已刪除');
        } catch (err) {
          toast(err.message || '刪除失敗');
        }
        return;
      }
      if (act === 'task-picker') {
        openTaskPicker(el.dataset.id);
        return;
      }
      if (act === 'task-photo') {
        closeSheet();
        pickTaskPhotos(el.dataset.id, el.dataset.task);
        return;
      }
      if (act === 'save-photo-task') {
        const taskId = $('#reassign-task').value;
        if (!taskId) return toast('請選擇節點');
        await call(`/cards/${el.dataset.card}/photos/${el.dataset.photo}`, { method: 'PATCH', body: { taskId } });
        await loadState();
        closeSheet();
        render();
        toast('已重新分配節點');
        return;
      }
      if (act === 'save-move-photo') {
        const targetCardId = $('#move-card').value;
        const taskId = $('#move-task').value;
        if (!targetCardId || !taskId) return toast('請選擇目標卡和節點');
        await call(`/cards/${el.dataset.card}/photos/${el.dataset.photo}`, { method: 'PATCH', body: { targetCardId, taskId } });
        await loadState();
        closeSheet();
        render();
        toast('照片已移到另一張工作卡');
        return;
      }
      if (act === 'batch-photos') {
        openBatchPhotos(el.dataset.id || null, true);
        return;
      }
      if (act === 'unlock-card') {
        if (!confirm('確認臨時解鎖這張卡？解鎖後可施工、上傳照片。')) return;
        const data = await call('/cards/' + el.dataset.id, { method: 'PATCH', body: { forceUnlocked: true } });
        replaceCard(data.card);
        toast('已解鎖這張卡');
        render();
        return;
      }
      if (act === 'msg') return openMessage(el.dataset.id);
      if (act === 'msg-tab') { S.msgTab = el.dataset.tab; return renderMessages(); }
      if (act === 'msg-aud') { S.msgAudience = el.dataset.aud; return renderMessages(); }
      if (act === 'send') {
        const data = await call(`/messages/${el.dataset.id}/send`, { method: 'POST' });
        await loadState();
        closeSheet();
        toast('已標記發送（模擬），未接真實 WhatsApp');
        render();
        return;
      }
      if (act === 'reset-msg') {
        await call(`/messages/${el.dataset.id}/reset`, { method: 'POST' });
        await loadState();
        closeSheet();
        toast('已重置為待發送');
        render();
        return;
      }
      if (act === 'compose') return openCompose();
      if (act === 'compose-aud') {
        S.composeAud = el.dataset.aud;
        $$('#c-aud button').forEach((b) => b.classList.toggle('on', b.dataset.aud === S.composeAud));
        $('#c-worker-wrap').style.display = S.composeAud === 'worker' ? '' : 'none';
        return;
      }
      if (act === 'save-msg') {
        const text = $('#c-text').value.trim();
        if (!text) return toast('請輸入內容');
        await call('/messages', {
          method: 'POST',
          body: { audience: S.composeAud || 'client', kind: $('#c-kind').value.trim(), text, workerId: $('#c-worker') ? $('#c-worker').value : undefined },
        });
        await loadState();
        closeSheet();
        S.msgTab = 'pending';
        toast('已加入發送隊列');
        render();
        return;
      }
      if (act === 'projects') return openProjects();
      if (act === 'new-project') { closeSheet(); return openProjectForm('new'); }
      if (act === 'edit-project') { closeSheet(); return openProjectForm('edit'); }
      if (act === 'switch-project') {
        await call('/projects/' + el.dataset.id + '/activate', { method: 'POST' });
        await loadState();
        closeSheet();
        render();
        toast('已切換項目');
        return;
      }
      if (act === 'restart-project') {
        if (!confirm('確認重啟當前項目？會清空所有工作卡的進度、照片、單據和記錄，保留項目資料與日期。')) return;
        await call('/projects/' + S.data.activeProjectId + '/restart', { method: 'POST' });
        await loadState();
        closeSheet();
        render();
        toast('項目已重啟，進度已清零');
        return;
      }
      if (act === 'delete-project') {
        if (!confirm('確認刪除當前項目？項目資料、工作卡、照片、記錄都會刪除，不能恢復。')) return;
        try {
          await call('/projects/' + S.data.activeProjectId, { method: 'DELETE' });
          await loadState();
          closeSheet();
          render();
          toast('已刪除，並切換到其他項目');
        } catch (err) {
          toast(err.message || '刪除失敗');
        }
        return;
      }
      if (act === 'save-project') {
        const body = {
          name: $('#pj-name').value.trim(),
          shortName: $('#pj-short').value.trim(),
          address: $('#pj-address').value.trim(),
          clientName: $('#pj-client').value.trim(),
          clientWhatsApp: $('#pj-wa').value.trim(),
          startDate: $('#pj-start').value,
          targetDate: $('#pj-target').value,
          area: $('#pj-area').value.trim(),
          contractAmount: Number($('#pj-amount').value) || 0,
        };
        if (!body.name) return toast('請輸入項目名稱');
        if (!body.startDate || !body.targetDate || body.targetDate < body.startDate) return toast('日期不對：完工不能早於開工');
        const id = el.dataset.id;
        if (id) await call('/projects/' + id, { method: 'PATCH', body });
        else await call('/projects', { method: 'POST', body });
        await loadState();
        closeSheet();
        render();
        toast(id ? '項目資料已保存' : '已新建並切換');
        return;
      }
      if (act === 'edit-card') return openEditCard(el.dataset.id);
      if (act === 'save-card') {
        const id = el.dataset.id;
        await call('/cards/' + id, {
          method: 'PATCH',
          body: { code: $('#e-code').value, workerId: $('#e-worker').value, priceQuote: Number($('#e-quote').value) },
        });
        await loadState();
        closeSheet();
        toast('已保存');
        render();
        return;
      }
      if (act === 'doc') {
        openDoc(el.dataset.file, el.dataset.url, el.dataset.name);
        return;
      }
      if (act === 'upload-doc') {
        pickDoc(el.dataset.id, el.dataset.kind);
        return;
      }
      if (act === 'install') {
        if (S.installPrompt) {
          S.installPrompt.prompt();
          S.installPrompt = null;
        } else {
          openSheet(`<h3>安裝到手機</h3><p class="sheet-sub">安卓 Chrome 菜單 →「添加到主屏幕」即可像 App 一樣打開；iPhone 用 Safari 分享 →「添加到主屏幕」。</p>
            <div class="note-box">已經提供 APK：在「我的 → 下載安卓 APK」下載 <b>interior-design-v0.3.apk</b>，手機允許「安裝未知應用」後安裝即可。APK 是一個約 45 KB 的 WebView 殼，頁面仍從 GitHub 加載，更新不用重裝；v0.2 已支持拍照/相冊選擇。</div>
            <button class="btn" style="width:100%;margin-top:12px" data-act="close-sheet">知道了</button>`);
        }
        return;
      }
      if (act === 'compose-invite') {
        const p = S.data.project;
        const text = `【${p.shortName}】${p.clientName}您好，我是總負責人${p.managerName}。後續工程進度、驗收與完工通知，我都會通過 WhatsApp 發給您。`;
        window.open('https://wa.me/' + String(p.clientPhone || '').replace(/[^\d]/g, '') + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
        return;
      }
      if (act === 'reset') {
        if (!confirm('重置後所有演示數據與照片記錄都會恢復初始狀態，確定？')) return;
        await call('/reset', { method: 'POST' });
        toast('已重置，請重新登錄');
        setTimeout(() => logout(true), 600);
        return;
      }
      if (act === 'logout') { logout(); return; }
    } catch (err) {
      console.error(err);
      toast(err.message || '操作失敗');
    }
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-lang-switch]');
    if (a) safeSet('idapp_lang', isHant() ? 'simp' : 'hant');
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'worker-select') S.loginWorker = e.target.value;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    if (e.target.id !== 'scan-input' && e.target.id !== 'scan-fail-input') return;
    e.preventDefault();
    const value = e.target.value.trim();
    if (value) handleScan(value);
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'card-search') {
      S.q = e.target.value;
      const pos = e.target.selectionStart;
      renderCards();
      const input = $('#card-search');
      if (input) { input.focus(); input.setSelectionRange(pos, pos); }
    }
  });

  window.addEventListener('hashchange', () => {
    const { page, arg } = parseHash();
    S.page = page;
    if (S.data) {
      if (page === 'card' && arg) renderCard(arg);
      else render();
    }
  });

  function replaceCard(card) {
    const i = S.data.cards.findIndex((c) => c.id === card.id);
    if (i >= 0) S.data.cards[i] = card;
    S.data.stats = computeStats();
    S.data.project.progress = S.data.stats.progress;
  }

  function computeStats() {
    const cards = S.data.cards;
    const done = cards.filter((c) => c.status === '已完成').length;
    const active = cards.filter((c) => c.status === '進行中').length;
    const overdue = cards.filter((c) => c.status !== '已完成' && c.dueDate < today()).length;
    const stats = { ...S.data.stats, done, active, overdue, progress: Math.round((done / cards.length) * 100) };
    if (S.user.role === 'admin') {
      const cost = cards.reduce((n, c) => n + (c.price ? c.price.cost : 0), 0);
      const quote = cards.reduce((n, c) => n + (c.price ? c.price.quote : 0), 0);
      stats.money = { ...S.data.stats.money, cost, quote, margin: quote - cost };
    }
    return stats;
  }

  /* ---------------------------------------------------------------- render */
  function render() {
    if (!S.token || !S.data) return renderLogin();
    const { page, arg } = parseHash();
    S.page = page;
    if (page !== 'scan') stopScanCamera();
    if (page === 'home') renderHome();
    else if (page === 'cards') renderCards();
    else if (page === 'card' && arg) renderCard(arg);
    else if (page === 'q' && arg) renderQrPoint(arg);
    else if (page === 'scan') renderScan();
    else if (page === 'schedule') renderSchedule();
    else if (page === 'messages') renderMessages();
    else if (page === 'me') renderMe();
    else { location.hash = '#/home'; }
  }

  /* ---------------------------------------------------------------- boot */
  async function boot() {
    const params = new URLSearchParams(location.search);
    const as = params.get('as');
    const pin = params.get('pin');

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(new URL('sw.js', document.baseURI).href).catch(() => {});
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      S.installPrompt = e;
    });

    if (as && pin) {
      try {
        await login(as === 'admin' ? 'admin' : 'worker', pin, params.get('wid') || 'W-01');
        history.replaceState(null, '', location.pathname + location.hash);
        if (!location.hash) location.hash = '#/home';
        render();
        window.__APP_BOOTED__ = true;
        return;
      } catch (err) {
        console.warn('auto login failed', err.message);
      }
    }

    if (S.token) {
      try {
        await loadState();
        if (!location.hash) location.hash = '#/home';
        render();
        window.__APP_BOOTED__ = true;
        return;
      } catch (err) {
        console.warn(err);
      }
    }
    renderLogin();
    window.__APP_BOOTED__ = true;
  }

  boot();
})();
