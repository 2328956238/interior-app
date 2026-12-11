/*
 * 靜態版 API：在 GitHub Pages 這類純靜態環境裡，用與 Node 服務端相同的 REST 路徑模擬後端。
 * 目的：前端代碼與接口完全不用改，WhatsApp 仍然是隊列 + 模擬發送，隨時可以換回真服務。
 *
 * 注意：靜態版的數據隨網頁一起下載，價格是對“接口返回”做角色過濾，屬於演示級隔離；
 * 真正防止師傅看到價格，要靠 server/index.js 的服務端脫敏（本倉庫保留）。
 */
(() => {
  'use strict';
  if (!window.__APP_DATA__) return;

  const nativeFetch = window.fetch.bind(window);
  const SEED = window.__APP_DATA__;
  const POINTS = window.__APP_POINTS__ || { points: [], segments: [], checks: [] };
  const PIN = { admin: '8888', worker: '6666' };
  const LANG_TAG = location.pathname.indexOf('/hant/') !== -1 ? 'hant' : 'simp';
  const DB_KEY = 'idapp_static_db_v1_' + LANG_TAG;
  const SESSION_KEY = 'idapp_static_sessions_v1_' + LANG_TAG;
  const clone = (v) => JSON.parse(JSON.stringify(v));

  let db = loadDb();
  let sessions = loadSessions();

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.cards) && parsed.cards.length) return parsed;
      }
    } catch (e) { /* ignore */ }
    return clone(SEED);
  }

  function saveDb() {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); return true; } catch (e) { return false; }
  }

  function loadSessions() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || '{}'); } catch (e) { return {}; }
  }

  function saveSessions() {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(sessions)); } catch (e) { /* ignore */ }
  }

  // 文件（單據 / 圖紙）放 IndexedDB，避免 localStorage 5MB 限制
  let fileDbPromise = null;
  function fileDb() {
    if (!fileDbPromise) {
      fileDbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open('idapp_files', 1);
        req.onupgradeneeded = () => { req.result.createObjectStore('files'); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    return fileDbPromise;
  }
  function putFile(key, blob) {
    return fileDb().then((database) => new Promise((resolve, reject) => {
      const tx = database.transaction('files', 'readwrite');
      tx.objectStore('files').put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    }));
  }
  function getFile(key) {
    return fileDb().then((database) => new Promise((resolve, reject) => {
      const tx = database.transaction('files', 'readonly');
      const req = tx.objectStore('files').get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    }));
  }
  window.IDAPP_FILES = { get: getFile };

  const json = (status, body) => new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
  const ok = (body = {}) => json(200, { ok: true, ...body });
  const fail = (status, error) => json(status, { ok: false, error });

  const trim = (v) => String(v == null ? '' : v).trim();
  const today = () => new Date().toISOString().slice(0, 10);
  const uid = () => Math.random().toString(16).slice(2, 10).toUpperCase();
  const fmt = (n) => 'HK$ ' + Number(n || 0).toLocaleString('en-US');

  function taskProgress(tasks) {
    if (!tasks || !tasks.length) return 0;
    return Math.round((tasks.filter((t) => t.state === 'done').length / tasks.length) * 100);
  }

  function projectDTO(p, user) {
    const base = {
      id: p.id, name: p.name, shortName: p.shortName, address: p.address, clientName: p.clientName,
      managerName: p.managerName, managerPhone: p.managerPhone, startDate: p.startDate,
      targetDate: p.targetDate, area: p.area, serviceMode: p.serviceMode, status: p.status,
      progress: p.progress, canSeePrice: user.role === 'admin',
    };
    if (user.role === 'admin') {
      base.contractAmount = p.contractAmount;
      base.receivedAmount = p.receivedAmount;
      base.clientPhone = p.clientPhone;
      base.clientWhatsApp = p.clientWhatsApp;
    }
    return base;
  }

  function publicLog(log, admin) {
    if (admin) return log;
    return log.filter((l) => {
      if (l.type === 'edit') return false;
      const t = String(l.text || '');
      if (/報價|報價|價格|價格|金額|金額|HK\$/i.test(t)) return false;
      if (/單據|單據/.test(t)) return false;
      return true;
    });
  }

  /* ---------------------------------------------------------------- points（QR 點位） */
  const POINT_LISTS = () => [POINTS.points || [], POINTS.segments || [], POINTS.checks || []];
  function findPoint(code) {
    for (const list of POINT_LISTS()) {
      const hit = list.find((x) => x.code === code);
      if (hit) return hit;
    }
    return null;
  }
  function pointRecord(code) {
    if (!db.pointRecords) db.pointRecords = {};
    if (!db.pointRecords[code]) db.pointRecords[code] = { checks: {}, photos: [], arrivals: [] };
    const rec = db.pointRecords[code];
    if (!rec.checks) rec.checks = {};
    if (!rec.photos) rec.photos = [];
    if (!rec.arrivals) rec.arrivals = [];
    return rec;
  }
  function pointIsComplete(p, rec) {
    const names = p.checks || [];
    if (!names.length) return false;
    return names.every((n) => rec && rec.checks && rec.checks[n] && rec.checks[n].done);
  }
  function pointDTO(p) {
    const rec = pointRecord(p.code);
    const checks = (p.checks || []).map((name) => ({
      name,
      done: !!(rec.checks[name] && rec.checks[name].done),
      at: rec.checks[name] ? rec.checks[name].at : null,
      by: rec.checks[name] ? rec.checks[name].by : '',
    }));
    const done = checks.filter((c) => c.done).length;
    return {
      code: p.code, kind: p.kind, type: p.type, room: p.room, position: p.position,
      label: p.label, unit: p.unit, card: p.card, cardCode: String(p.card || '').split(' ')[0],
      note: p.note, w21: p.w21 || [], checks,
      doneCount: done, totalChecks: checks.length,
      complete: checks.length > 0 && done === checks.length,
      photos: rec.photos, arrivals: rec.arrivals,
    };
  }
  function pointSummary() {
    const out = {};
    for (const list of POINT_LISTS()) {
      for (const p of list) {
        if (p.stick === '否') continue;
        const code = String(p.card || '').split(' ')[0];
        if (!code) continue;
        if (!out[code]) out[code] = { total: 0, done: 0 };
        out[code].total++;
        if (db.pointRecords && pointIsComplete(p, db.pointRecords[p.code])) out[code].done++;
      }
    }
    return out;
  }

  function lockInfo(c) {
    if (c.forceUnlocked) return { locked: false, lockReason: '', forceUnlocked: true };
    if (c.status !== '未開始') return { locked: false, lockReason: '', forceUnlocked: false };
    const earlierStage = db.cards
      .filter((x) => x.stage < c.stage && x.status !== '已完成')
      .sort((a, b) => a.seq - b.seq)[0];
    if (earlierStage) {
      return { locked: true, lockReason: '上一階段「' + earlierStage.code + ' ' + earlierStage.category + '」未完成', forceUnlocked: false };
    }
    return { locked: false, lockReason: '', forceUnlocked: false };
  }

  function cardDTO(c, user) {
    const admin = user.role === 'admin';
    const lk = lockInfo(c);
    const base = {
      id: c.id, code: c.code, seq: c.seq, categoryKey: c.categoryKey, category: c.category,
      trade: c.trade, stage: c.stage, title: c.title, note: c.note, acceptance: c.acceptance,
      workerId: c.workerId, workerName: c.workerName, workerPhone: c.workerPhone,
      startDate: c.startDate, dueDate: c.dueDate, actualStart: c.actualStart, actualEnd: c.actualEnd,
      status: c.status, tasks: c.tasks, photos: c.photos, log: publicLog(c.log, admin), docCount: c.docs.length,
      progress: taskProgress(c.tasks), canSeePrice: admin,
      locked: lk.locked, lockReason: lk.lockReason, forceUnlocked: lk.forceUnlocked,
    };
    base.docs = admin
      ? c.docs
      : c.docs.filter((d) => d.kind !== '單據').map((d) => ({ ...d, note: '單據含價格，僅管理員可見' }));
    if (admin) base.price = c.price;
    return base;
  }

  function visibleMessages(user) {
    if (user.role === 'admin') return db.messages;
    if (user.isManager) return db.messages.filter((m) => m.audience === 'worker');
    return db.messages.filter((m) => m.audience === 'worker' && m.toPhone === user.phone);
  }

  function statsFor(user) {
    const cards = db.cards;
    const done = cards.filter((c) => c.status === '已完成').length;
    const active = cards.filter((c) => c.status === '進行中').length;
    const overdue = cards.filter((c) => c.status !== '已完成' && c.dueDate < today()).length;
    const mine = user.role === 'worker' ? cards.filter((c) => c.workerId === user.workerId) : cards;
    const stats = {
      total: cards.length, done, active, overdue,
      progress: Math.round((done / cards.length) * 100),
      mine: mine.length, mineDone: mine.filter((c) => c.status === '已完成').length,
      pendingClient: db.messages.filter((m) => m.audience === 'client' && m.status === 'pending').length,
      pendingWorker: db.messages.filter((m) => m.audience === 'worker' && m.status === 'pending').length,
    };
    if (user.role === 'admin') {
      const cost = cards.reduce((n, c) => n + c.price.cost, 0);
      const quote = cards.reduce((n, c) => n + c.price.quote, 0);
      stats.money = {
        contract: db.project.contractAmount, received: db.project.receivedAmount,
        cost, quote, margin: quote - cost,
        outstanding: db.project.contractAmount - db.project.receivedAmount,
      };
    }
    return stats;
  }

  function queueMessage({ audience, kind, card, text }) {
    const m = {
      id: 'MSG-' + uid(),
      audience, kind,
      cardCode: card ? card.code : '',
      toName: audience === 'client' ? db.project.clientName : card.workerName,
      toPhone: audience === 'client' ? db.project.clientWhatsApp : card.workerPhone,
      text: `【${db.project.shortName}】${text}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      sentAt: null,
      simulated: false,
    };
    db.messages.unshift(m);
    return m;
  }

  function waLink(m) {
    return 'https://wa.me/' + String(m.toPhone || '').replace(/[^\d]/g, '') + '?text=' + encodeURIComponent(m.text);
  }

  function auth(init) {
    const h = (init && init.headers) || {};
    let raw = '';
    if (h instanceof Headers) raw = h.get('Authorization') || '';
    else if (Array.isArray(h)) raw = (h.find((x) => String(x[0]).toLowerCase() === 'authorization') || [])[1] || '';
    else raw = h.Authorization || h.authorization || '';
    const token = String(raw).replace(/^Bearer\s+/i, '');
    const s = token && sessions[token];
    if (!s || s.expiresAt < Date.now()) return null;
    return s;
  }

  async function route(path, method, body, init, query) {
    const p = path.replace(/\/+$/, '') || '/';

    if (p === '/api/health') {
      return ok({ time: new Date().toISOString(), cards: db.cards.length, project: db.project.name, mode: 'static' });
    }

    if (p === '/api/login' && method === 'POST') {
      const role = body.role === 'admin' ? 'admin' : (body.role === 'worker' || body.role === 'manager') ? 'worker' : '';
      if (!role) return fail(400, '請選擇身份');
      if (trim(body.pin) !== PIN[role]) return fail(401, 'PIN 不正確');
      let user;
      if (role === 'admin') {
        user = { role: 'admin', name: '管理員', workerId: 'ADMIN', phone: '', isManager: true, title: '項目管理員' };
      } else {
        const w = db.workers.find((x) => x.id === (trim(body.workerId) || 'W-01')) || db.workers[0];
        user = {
          role: 'worker', name: w.name, workerId: w.id, phone: w.phone,
          isManager: w.id === db.project.managerId,
          title: w.id === db.project.managerId ? '總負責人' : '施工師傅',
        };
      }
      const token = uid() + uid() + uid();
      sessions[token] = { ...user, createdAt: Date.now(), expiresAt: Date.now() + 30 * 86400000 };
      saveSessions();
      return ok({ token, user, project: projectDTO(db.project, user) });
    }

    const user = auth(init);
    if (!user) return fail(401, '登錄已過期，請重新登錄');

    if (p === '/api/me' && method === 'GET') return ok({ user });

    if (p === '/api/logout' && method === 'POST') return ok({});

    if (p === '/api/state' && method === 'GET') {
      return ok({
        project: projectDTO(db.project, user),
        workers: db.workers.map((w) => ({
          id: w.id, name: w.name, phone: user.role === 'admin' ? w.phone : '',
          trades: w.trades, role: w.role, color: w.color,
        })),
        cards: db.cards.map((c) => cardDTO(c, user)),
        messages: visibleMessages(user),
        stats: statsFor(user),
        meta: db.meta,
        pointSummary: pointSummary(),
        user,
        serverTime: new Date().toISOString(),
        staticMode: true,
      });
    }

    let m;
    if (p === '/api/points' && method === 'GET') {
      const card = trim(query ? query.get('card') : '');
      const list = [];
      for (const group of POINT_LISTS()) {
        for (const pt of group) {
          if (pt.stick === '否') continue;
          if (card && !String(pt.card || '').startsWith(card)) continue;
          const d = pointDTO(pt);
          list.push({
            code: pt.code, kind: pt.kind, label: pt.label, card: pt.card,
            room: pt.room, position: pt.position,
            doneCount: d.doneCount, totalChecks: d.totalChecks, complete: d.complete,
          });
        }
      }
      return ok({ points: list });
    }

    if (p === '/api/points/dashboard' && method === 'GET') {
      const rows = {};
      for (const group of POINT_LISTS()) {
        for (const pt of group) {
          if (pt.stick === '否') continue;
          const rec = db.pointRecords && db.pointRecords[pt.code];
          const done = pointIsComplete(pt, rec);
          for (const w of (pt.w21 || [])) {
            const key = String(w.doc || '') + '|' + String(w.rowNo || '');
            if (!rows[key]) rows[key] = {
              doc: w.doc, rowNo: w.rowNo, code: w.code,
              desc: w.descShort || w.descFull || w.desc, unit: w.unit,
              planQty: Number(w.qty) || 0, totalPoints: 0, doneQty: 0,
            };
            rows[key].totalPoints++;
            if (done) rows[key].doneQty++;
          }
        }
      }
      const list = Object.values(rows)
        .map((r) => ({ ...r, remaining: Math.max(0, r.planQty - r.doneQty) }))
        .sort((a, b) => String(a.doc).localeCompare(String(b.doc)) || (a.rowNo || 0) - (b.rowNo || 0));
      return ok({ rows: list });
    }

    m = p.match(/^\/api\/points\/([^/]+)$/);
    if (m && method === 'GET') {
      const pt = findPoint(decodeURIComponent(m[1]));
      return pt ? ok({ point: pointDTO(pt) }) : fail(404, '點位不存在');
    }

    m = p.match(/^\/api\/points\/([^/]+)\/check$/);
    if (m && method === 'POST') {
      const pt = findPoint(decodeURIComponent(m[1]));
      if (!pt) return fail(404, '點位不存在');
      const item = trim(body.item);
      if (!(pt.checks || []).includes(item)) return fail(400, '檢查點不存在');
      const rec = pointRecord(pt.code);
      rec.checks[item] = { done: !!body.done, at: new Date().toISOString(), by: user.name };
      if (!saveDb()) return fail(507, '這臺設備存儲空間已滿，請先重置演示數據');
      return ok({ point: pointDTO(pt) });
    }

    m = p.match(/^\/api\/points\/([^/]+)\/arrive$/);
    if (m && method === 'POST') {
      const pt = findPoint(decodeURIComponent(m[1]));
      if (!pt) return fail(404, '點位不存在');
      const rec = pointRecord(pt.code);
      rec.arrivals.unshift({ at: new Date().toISOString(), by: user.name });
      if (!saveDb()) return fail(507, '這臺設備存儲空間已滿，請先重置演示數據');
      return ok({ point: pointDTO(pt) });
    }

    m = p.match(/^\/api\/points\/([^/]+)\/photo$/);
    if (m && method === 'POST') {
      const pt = findPoint(decodeURIComponent(m[1]));
      if (!pt) return fail(404, '點位不存在');
      const dataUrl = typeof body.dataUrl === 'string' && body.dataUrl.indexOf('data:image/') === 0 ? body.dataUrl : '';
      if (!dataUrl) return fail(400, '圖片為空');
      if (Math.round(dataUrl.length * 0.75) > 4 * 1024 * 1024) return fail(413, '圖片太大，上限 4MB');
      const rec = pointRecord(pt.code);
      if (rec.photos.length >= 6) rec.photos.pop();
      const photo = {
        id: 'QPH-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(),
        url: dataUrl,
        caption: trim(body.caption) || (pt.label || pt.code),
        at: new Date().toISOString(),
        by: user.name,
      };
      rec.photos.unshift(photo);
      if (!saveDb()) {
        rec.photos.shift();
        return fail(507, '這臺設備的存儲空間已滿，請先重置演示數據或刪掉舊照片');
      }
      return ok({ point: pointDTO(pt) });
    }

    m = p.match(/^\/api\/cards\/([^/]+)$/);
    if (m && method === 'GET') {
      const card = db.cards.find((c) => c.id === decodeURIComponent(m[1]));
      return card ? ok({ card: cardDTO(card, user) }) : fail(404, '工作卡不存在');
    }

    m = p.match(/^\/api\/cards\/([^/]+)\/tasks\/([^/]+)$/);
    if (m && method === 'POST') {
      const card = db.cards.find((c) => c.id === decodeURIComponent(m[1]));
      if (!card) return fail(404, '工作卡不存在');
      if (user.role === 'worker' && card.workerId !== user.workerId && !user.isManager) return fail(403, '這張卡不是你的工作卡');
      const task = card.tasks.find((t) => t.id === decodeURIComponent(m[2]));
      if (!task) return fail(404, '工序不存在');
      task.state = task.state === 'done' ? 'todo' : 'done';
      task.doneAt = task.state === 'done' ? new Date().toISOString() : null;
      const doneCount = card.tasks.filter((t) => t.state === 'done').length;
      card.log.unshift({ at: new Date().toISOString(), type: 'task', text: `${task.state === 'done' ? '完成' : '取消完成'}工序「${task.title}」`, by: user.name });
      if (task.state === 'done' && card.status === '未開始') {
        card.status = '進行中';
        card.actualStart = card.actualStart || today();
        card.log.unshift({ at: new Date().toISOString(), type: 'status', text: `狀態：未開始 → 進行中（${doneCount}/${card.tasks.length} 工序）`, by: user.name });
      }
      if (doneCount === card.tasks.length && card.status !== '已完成') {
        card.status = '已完成';
        card.actualEnd = today();
        card.log.unshift({ at: new Date().toISOString(), type: 'status', text: '全部工序完成，等待驗收', by: user.name });
        queueMessage({ audience: 'client', kind: '完工通知', card, text: `【${card.code} ${card.category}】已完工，${card.workerName} 完成全部 ${card.tasks.length} 項工序。現場照片已存檔，稍後發送驗收安排。` });
      }
      card.updatedAt = new Date().toISOString();
      saveDb();
      return ok({ card: cardDTO(card, user) });
    }

    m = p.match(/^\/api\/cards\/([^/]+)\/status$/);
    if (m && method === 'POST') {
      const next = trim(body.status);
      if (!['未開始', '進行中', '已完成'].includes(next)) return fail(400, '狀態不合法');
      const card = db.cards.find((c) => c.id === decodeURIComponent(m[1]));
      if (!card) return fail(404, '工作卡不存在');
      if (user.role === 'worker' && card.workerId !== user.workerId && !user.isManager) return fail(403, '這張卡不是你的工作卡');
      if (lockInfo(card).locked && user.role !== 'admin') return fail(403, '這張卡還沒解鎖');
      if (next === '已完成') {
        const missing = (card.tasks || []).filter((t) => !(card.photos || []).some((p) => p.taskId === t.id));
        if (missing.length) return fail(400, `還有 ${missing.length} 個工序沒有照片，先逐項拍照`);
      }
      const prev = card.status;
      card.status = next;
      if (next === '進行中' && !card.actualStart) card.actualStart = today();
      if (next === '已完成') {
        card.actualEnd = today();
        card.tasks.forEach((t) => { if (t.state !== 'done') { t.state = 'done'; t.doneAt = new Date().toISOString(); } });
        queueMessage({ audience: 'client', kind: '完工通知', card, text: `【${card.code} ${card.category}】已完工，${card.workerName} 完成全部工序。驗收安排會另行通知。` });
      }
      card.log.unshift({ at: new Date().toISOString(), type: 'status', text: `狀態：${prev} → ${next}`, by: user.name });
      card.updatedAt = new Date().toISOString();
      saveDb();
      return ok({ card: cardDTO(card, user) });
    }

    m = p.match(/^\/api\/cards\/([^/]+)\/photos$/);
    if (m && method === 'POST') {
      const card = db.cards.find((c) => c.id === decodeURIComponent(m[1]));
      if (!card) return fail(404, '工作卡不存在');
      if (user.role === 'worker' && card.workerId !== user.workerId && !user.isManager) return fail(403, '這張卡不是你的工作卡');
      if (lockInfo(card).locked && user.role !== 'admin') return fail(403, '這張卡還沒解鎖');
      const pool = ['./media/site-1.jpg', './media/site-2.jpg', './media/site-3.jpg'];
      const dataUrl = typeof body.dataUrl === 'string' && body.dataUrl.indexOf('data:image/') === 0 ? body.dataUrl : '';
      if (dataUrl) {
        const mine = card.photos.filter((p) => !p.demo);
        if (mine.length >= 6) {
          const oldest = mine[mine.length - 1];
          card.photos = card.photos.filter((p) => p !== oldest);
        }
      }
      const photo = {
        id: 'PH-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(),
        url: dataUrl || pool[card.photos.length % pool.length],
        caption: trim(body.caption) || (dataUrl ? '現場拍照' : '現場照片'),
        at: new Date().toISOString(), by: user.name, demo: !dataUrl,
        taskId: trim(body.taskId) || '', taskTitle: trim(body.taskTitle) || '',
      };
      card.photos.unshift(photo);
      card.log.unshift({ at: new Date().toISOString(), type: 'photo', text: `${dataUrl ? '拍照' : '上傳'}現場照片：${photo.caption}`, by: user.name });
      card.updatedAt = new Date().toISOString();
      if (!saveDb()) {
        card.photos.shift();
        card.log.shift();
        return fail(507, '這臺設備的存儲空間已滿，請先重置演示數據，或刪掉舊照片');
      }
      return ok({ card: cardDTO(card, user), photo });
    }

    m = p.match(/^\/api\/cards\/([^/]+)\/photos\/([^/]+)$/);
    if (m && method === 'PATCH') {
      const card = db.cards.find((c) => c.id === decodeURIComponent(m[1]));
      if (!card) return fail(404, '工作卡不存在');
      if (user.role === 'worker' && card.workerId !== user.workerId && !user.isManager) return fail(403, '這張卡不是你的工作卡');
      const key = decodeURIComponent(m[2]);
      const photo = (card.photos || []).find((x) => x.id === key || x.url === key);
      if (!photo) return fail(404, '照片不存在');
      const targetId = trim(body.targetCardId);
      const target = targetId && targetId !== card.id ? db.cards.find((c) => c.id === targetId) : card;
      if (!target) return fail(404, '目標工作卡不存在');
      if (target.id !== card.id && user.role === 'worker' && target.workerId !== user.workerId && !user.isManager) return fail(403, '目標工作卡不是你的');
      const task = target.tasks.find((t) => t.id === trim(body.taskId));
      if (!task) return fail(400, '請選擇具體節點');
      photo.taskId = task.id;
      photo.taskTitle = task.title;
      photo.caption = task.title;
      if (target.id !== card.id) {
        card.photos = (card.photos || []).filter((x) => x !== photo);
        target.photos = target.photos || [];
        target.photos.unshift(photo);
        card.log.unshift({ at: new Date().toISOString(), type: 'photo', text: `照片移到 ${target.code} ${target.category}：${task.title}`, by: user.name });
        target.log.unshift({ at: new Date().toISOString(), type: 'photo', text: `照片從 ${card.code} ${card.category} 移入：${task.title}`, by: user.name });
        card.updatedAt = target.updatedAt = new Date().toISOString();
        saveDb();
        return ok({ card: cardDTO(card, user), target: cardDTO(target, user), photo });
      }
      card.log.unshift({ at: new Date().toISOString(), type: 'photo', text: `照片改分配到：${task.title}`, by: user.name });
      card.updatedAt = new Date().toISOString();
      saveDb();
      return ok({ card: cardDTO(card, user), photo });
    }

    if (m && method === 'DELETE') {
      const card = db.cards.find((c) => c.id === decodeURIComponent(m[1]));
      if (!card) return fail(404, '工作卡不存在');
      if (user.role === 'worker' && card.workerId !== user.workerId && !user.isManager) return fail(403, '這張卡不是你的工作卡');
      const key = decodeURIComponent(m[2]);
      const idx = (card.photos || []).findIndex((x) => x.id === key || x.url === key);
      if (idx < 0) return fail(404, '照片不存在');
      const [photo] = card.photos.splice(idx, 1);
      const missing = (card.tasks || []).some((t) => !(card.photos || []).some((p) => p.taskId === t.id));
      if (card.status === '已完成' && missing) { card.status = '進行中'; card.actualEnd = null; }
      card.log.unshift({ at: new Date().toISOString(), type: 'photo', text: `刪除照片：${photo.taskTitle || photo.caption || '現場照片'}`, by: user.name });
      card.updatedAt = new Date().toISOString();
      saveDb();
      return ok({ card: cardDTO(card, user) });
    }

    m = p.match(/^\/api\/cards\/([^/]+)\/docs$/);
    if (m && method === 'POST') {
      const card = db.cards.find((c) => c.id === decodeURIComponent(m[1]));
      if (!card) return fail(404, '工作卡不存在');
      if (user.role === 'worker' && card.workerId !== user.workerId && !user.isManager) return fail(403, '這張卡不是你的工作卡');
      const kind = body.kind === '單據' ? '單據' : '圖紙';
      if (kind === '單據' && user.role !== 'admin') return fail(403, '只有管理員可以上傳含價格的單據');
      const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
      if (dataUrl.indexOf('data:') !== 0) return fail(400, '文件為空');
      if (Math.round(dataUrl.length * 0.75) > 4 * 1024 * 1024) return fail(413, '文件太大，上限 4MB');
      let blob;
      try {
        blob = await (await fetch(dataUrl)).blob();
      } catch (e) {
        return fail(400, '文件讀取失敗');
      }
      const fileId = 'F-' + uid();
      try {
        await putFile(fileId, blob);
      } catch (e) {
        return fail(507, '本機文件存儲不可用（瀏覽器隱私模式？）');
      }
      const doc = {
        id: 'D-' + uid(),
        name: trim(body.name) || (kind === '圖紙' ? '施工圖' : '單據'),
        kind,
        url: '',
        fileId,
        size: Math.max(1, Math.round(blob.size / 1024)) + ' KB',
        by: user.name,
        at: today(),
      };
      card.docs.push(doc);
      card.log.unshift({ at: new Date().toISOString(), type: 'doc', text: `上傳${kind}：${doc.name}`, by: user.name });
      if (!saveDb()) {
        card.docs.pop();
        card.log.shift();
        return fail(507, '存儲空間不足，請先重置演示數據');
      }
      return ok({ card: cardDTO(card, user) });
    }

    m = p.match(/^\/api\/cards\/([^/]+)$/);
    if (m && method === 'PATCH') {
      if (user.role !== 'admin') return fail(403, '只有管理員可以修改工作卡');
      const card = db.cards.find((c) => c.id === decodeURIComponent(m[1]));
      if (!card) return fail(404, '工作卡不存在');
      if (body.code != null) {
        const code = trim(body.code).toUpperCase();
        if (!code) return fail(400, '工作卡編號不能為空');
        if (db.cards.some((c) => c.code === code && c.id !== card.id)) return fail(409, '編號已被佔用');
        card.log.unshift({ at: new Date().toISOString(), type: 'edit', text: `編號：${card.code} → ${code}`, by: user.name });
        card.code = code;
      }
      if (body.workerId != null) {
        const w = db.workers.find((x) => x.id === body.workerId);
        if (!w) return fail(400, '師傅不存在');
        card.log.unshift({ at: new Date().toISOString(), type: 'edit', text: `施工師傅：${card.workerName} → ${w.name}`, by: user.name });
        card.workerId = w.id;
        card.workerName = w.name;
        card.workerPhone = w.phone;
      }
      if (body.startDate) card.startDate = trim(body.startDate);
      if (body.dueDate) card.dueDate = trim(body.dueDate);
      if (body.priceQuote != null) {
        const q = Math.max(0, Math.round(Number(body.priceQuote)));
        if (!Number.isFinite(q)) return fail(400, '金額不合法');
        card.log.unshift({ at: new Date().toISOString(), type: 'edit', text: `報價：${fmt(card.price.quote)} → ${fmt(q)}`, by: user.name });
        card.price.quote = q;
      }
      if (body.forceUnlocked != null) {
        card.forceUnlocked = !!body.forceUnlocked;
        card.log.unshift({ at: new Date().toISOString(), type: 'edit', text: card.forceUnlocked ? '管理員解鎖工作卡' : '管理員重新鎖定工作卡', by: user.name });
      }
      card.updatedAt = new Date().toISOString();
      saveDb();
      return ok({ card: cardDTO(card, user) });
    }

    if (p === '/api/messages' && method === 'POST') {
      if (user.role !== 'admin') return fail(403, '只有管理員可以發送通知');
      const audience = body.audience === 'worker' ? 'worker' : 'client';
      const text = trim(body.text);
      if (!text) return fail(400, '內容不能為空');
      const w = db.workers.find((x) => x.id === body.workerId) || db.workers[0];
      const msg = {
        id: 'MSG-' + uid(),
        audience,
        kind: trim(body.kind) || (audience === 'client' ? '客戶通知' : '師傅通知'),
        toName: audience === 'client' ? db.project.clientName : w.name,
        toPhone: audience === 'client' ? db.project.clientWhatsApp : w.phone,
        cardCode: '', text, status: 'pending',
        createdAt: new Date().toISOString(), sentAt: null, simulated: false,
      };
      db.messages.unshift(msg);
      saveDb();
      return ok({ message: msg });
    }

    m = p.match(/^\/api\/messages\/([^/]+)\/send$/);
    if (m && method === 'POST') {
      if (user.role !== 'admin') return fail(403, '只有管理員可以發送通知');
      const msg = db.messages.find((x) => x.id === decodeURIComponent(m[1]));
      if (!msg) return fail(404, '消息不存在');
      if (msg.status === 'sent') return fail(409, '這條消息已經發送');
      msg.status = 'sent';
      msg.sentAt = new Date().toISOString();
      msg.simulated = true;
      msg.externalId = 'SIM-' + uid().slice(0, 6);
      msg.error = '演示發送：未連接 WhatsApp Gateway';
      saveDb();
      return ok({ message: msg, waLink: waLink(msg) });
    }

    m = p.match(/^\/api\/messages\/([^/]+)\/reset$/);
    if (m && method === 'POST') {
      if (user.role !== 'admin') return fail(403, '只有管理員可以操作');
      const msg = db.messages.find((x) => x.id === decodeURIComponent(m[1]));
      if (!msg) return fail(404, '消息不存在');
      msg.status = 'pending';
      msg.sentAt = null;
      msg.simulated = false;
      msg.externalId = null;
      msg.error = null;
      saveDb();
      return ok({ message: msg });
    }

    if (p === '/api/reset' && method === 'POST') {
      if (user.role !== 'admin') return fail(403, '只有管理員可以重置演示數據');
      db = clone(SEED);
      sessions = {};
      localStorage.removeItem(DB_KEY);
      localStorage.removeItem(SESSION_KEY);
      return ok({ reset: true });
    }

    return fail(404, '接口不存在');
  }

  window.fetch = async (input, init = {}) => {
    let url;
    try {
      url = typeof input === 'string' ? input : (input.url || String(input));
    } catch (e) { return nativeFetch(input, init); }
    const path = url.startsWith('http') ? new URL(url).pathname : url.split('?')[0];
    if (!path.startsWith('/api/')) return nativeFetch(input, init);

    let body = init.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) { body = {}; }
    } else if (body == null) {
      body = {};
    }
    const method = (init.method || 'GET').toUpperCase();
    const qsIndex = url.indexOf('?');
    const query = new URLSearchParams(qsIndex >= 0 ? url.slice(qsIndex + 1) : '');

    try {
      return await route(path, method, body, init, query);
    } catch (err) {
      console.error('[static-api]', err);
      return fail(500, err.message || '服務器錯誤');
    }
  };

  window.__STATIC_API__ = true;
})();
