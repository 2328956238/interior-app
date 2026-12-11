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
  const langHref = () => (isHant() ? '../' : './hant/') + (location.hash || '');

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
        <a class="lang-link" data-lang-switch href="${langHref()}">${isHant() ? '簡體' : '繁體'}</a>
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
        ${navBtn('schedule', '時間表', I.cal)}
        ${navBtn('messages', '通知', I.chat, pendingCount())}
        ${navBtn('me', '我的', I.user)}
      </nav>`;
  }

  function navBtn(page, label, icon, badge) {
    const on = S.page === page || (S.page === 'card' && page === 'cards');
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
          <span class="tag"><i></i>${esc(p.status)}</span>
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
          <span class="pill ${STATUS_CLASS[c.status] || ''}" style="height:22px;font-size:10.5px">${c.status}</span>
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
    const late = c.status !== '已完成' && c.dueDate < today();
    const w = S.data.workers.find((x) => x.id === c.workerId) || { color: '#999' };
    const canAct = admin || c.workerId === S.user.workerId || S.user.isManager;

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
      <div class="tiny muted" style="margin-top:2px">${doneTasks} / ${c.tasks.length} 項工序完成</div>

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

      ${canAct ? `
      <div class="actions">
        ${c.status === '未開始' ? `<button class="btn primary" data-act="status" data-id="${c.id}" data-status="進行中">${I.play} 開始施工</button>` : ''}
        ${c.status === '進行中' ? `<button class="btn accent" data-act="status" data-id="${c.id}" data-status="已完成">${I.check} 完工提交</button>` : ''}
        ${c.status === '已完成' ? `<button class="btn" disabled>${I.check} 已完工</button>` : ''}
        <button class="btn" data-act="photo" data-id="${c.id}">${I.camera} 拍照上傳</button>
      </div>` : `<div class="notice" style="margin-top:14px">${I.warn}<span>這張卡由 ${esc(c.workerName)} 負責，你可以查看，但不能代他打勾。</span></div>`}

      ${admin ? `<button class="btn ghost small" style="margin-top:8px;width:100%" data-act="edit-card" data-id="${c.id}">${I.edit} 編輯編號 / 師傅 / 報價</button>` : ''}

      <section class="section">
        <div class="section-head"><h2>施工說明</h2></div>
        <div class="card pad" style="font-size:12.8px;line-height:1.65;color:var(--ink-2)">${esc(c.note)}</div>
      </section>

      <section class="section">
        <div class="section-head"><h2>工序清單</h2><span class="tiny muted">點一下打勾</span></div>
        <div class="card pad" style="padding:4px 16px">
          ${c.tasks.map((t) => `
            <div class="task ${t.state === 'done' ? 'done' : ''}">
              <button class="check" data-act="task" data-id="${c.id}" data-task="${t.id}" ${canAct ? '' : 'disabled'} aria-label="完成工序">${I.check}</button>
              <div style="flex:1">
                <div class="t">${esc(t.title)}</div>
                <div class="meta">
                  ${t.photoRequired ? '<span class="photo-req">需拍照</span>' : ''}
                  ${t.doneAt ? `<span class="who">${timeAgo(t.doneAt)}完成</span>` : ''}
                </div>
              </div>
              <button class="btn ghost small" data-act="photo" data-id="${c.id}" style="flex:none;color:var(--muted)">${I.camera}</button>
            </div>`).join('')}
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
          ${!admin && c.docCount > c.docs.length ? `<div class="tiny muted" style="padding:0 0 12px">另有 ${c.docCount - c.docs.length} 份含價格的單據，僅管理員可見。</div>` : ''}
          ${canAct ? `<div class="row" style="gap:8px;padding:10px 0 14px;border-top:1px solid var(--line-2)">
            <button class="btn small" data-act="upload-doc" data-id="${c.id}" data-kind="圖紙">${I.doc} 上傳圖紙</button>
            ${admin ? `<button class="btn small" data-act="upload-doc" data-id="${c.id}" data-kind="單據">${I.doc} 上傳單據</button>` : ''}
          </div>` : ''}
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>現場照片</h2><span class="tiny muted">${c.photos.length} 張</span></div>
        <div class="photo-grid">
          ${c.photos.map((ph) => `<figure><img src="${esc(ph.url)}" alt="${esc(ph.caption)}" loading="lazy"/><figcaption>${esc(ph.caption)}</figcaption></figure>`).join('')}
          <button class="photo-add" data-act="photo" data-id="${c.id}">${I.camera}<span>拍照</span></button>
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

      <section class="section">
        <div class="section-head"><h2>App</h2></div>
        <div class="card pad" style="padding:6px 16px">
          <a class="rowline" data-lang-switch href="${langHref()}"><span class="l">${I.grid}<span>語言</span></span><span class="r">${isHant() ? '簡體' : '繁體'} ›</span></a>
          <button class="rowline" data-act="install" style="background:none"><span class="l">${I.install}<span>安裝到手機桌面</span></span><span class="r">PWA ›</span></button>
          ${window.__STATIC_API__ ? `<a class="rowline" href="./interior-design-v0.3.apk" download><span class="l">${I.install}<span>下載安卓 APK</span></span><span class="r">v0.3 · 46 KB</span></a>` : ''}
          <button class="rowline" data-act="compose-invite"><span class="l">${I.wa}<span>邀請客戶接收通知</span></span><span class="r">WhatsApp ›</span></button>
          <div class="rowline"><span class="l">${I.doc}<span>版本</span></span><span class="r">v0.3 · 示範數據</span></div>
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
      if (act === 'filter') {
        S.filter = el.dataset.key;
        return renderCards();
      }
      if (act === 'schedule-view') {
        S.scheduleView = el.dataset.view;
        return renderSchedule();
      }
      if (act === 'task') {
        const data = await call(`/cards/${el.dataset.id}/tasks/${el.dataset.task}`, { method: 'POST' });
        replaceCard(data.card);
        render();
        return;
      }
      if (act === 'status') {
        const id = el.dataset.id;
        const status = el.dataset.status;
        if (status === '已完成' && !confirm('確認完工？所有工序會標記完成，並生成一條客戶完工通知。')) return;
        const data = await call(`/cards/${id}/status`, { method: 'POST', body: { status } });
        replaceCard(data.card);
        toast(status === '已完成' ? '已提交完工，客戶通知已排隊' : '已開工');
        render();
        return;
      }
      if (act === 'photo') {
        pickPhoto(el.dataset.id);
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
    if (page === 'home') renderHome();
    else if (page === 'cards') renderCards();
    else if (page === 'card' && arg) renderCard(arg);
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

    if (as && pin && !S.token) {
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
