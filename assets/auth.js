/*! 小博的AI素养课 · 最简账号（id + 密码，无验证）· auth.js
 * localStorage: ai4k12_auth {token,id} · 进度 ai4k12_home {nick,xp,done[]}
 * 登录/注册后把本地进度与云端合并；页面加载若已登录自动 sync。 */
(function (g) {
  var AK = 'ai4k12_auth', HK = 'ai4k12_home';
  function get() { try { return JSON.parse(localStorage.getItem(AK) || 'null'); } catch (e) { return null; } }
  function set(a) { localStorage.setItem(AK, JSON.stringify(a)); }
  function clear() { localStorage.removeItem(AK); }
  function home() { try { return JSON.parse(localStorage.getItem(HK) || '{}'); } catch (e) { return {}; } }
  function saveHome(h) { localStorage.setItem(HK, JSON.stringify(h)); }
  function api(path, body) {
    var a = get(), headers = { 'Content-Type': 'application/json' };
    if (a && a.token) headers['Authorization'] = 'Bearer ' + a.token;
    return fetch(path, { method: 'POST', headers: headers, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, json: j }; }); });
  }
  function applyProgress(p) {
    if (!p) return; var h = home();
    h.xp = Math.max(h.xp || 0, p.xp || 0);
    h.done = Array.from(new Set([].concat(h.done || [], p.done || [])));
    var hl = h.lit || {}, pl = p.lit || {};
    h.lit = { 原: Math.max(hl.原 || 0, pl.原 || 0), 判: Math.max(hl.判 || 0, pl.判 || 0), 用: Math.max(hl.用 || 0, pl.用 || 0) };
    if (p.nick && !h.nick) h.nick = p.nick;
    saveHome(h);
  }
  g.Auth = {
    user: function () { var a = get(); return a ? a.id : null; },
    isIn: function () { return !!get(); },
    register: function (id, pw) {
      return api('/api/auth/register', { id: id, password: pw }).then(function (r) {
        if (r.status === 200 && r.json.token) { set({ token: r.json.token, id: r.json.id }); applyProgress(r.json.progress); }
        return r;
      });
    },
    login: function (id, pw) {
      return api('/api/auth/login', { id: id, password: pw }).then(function (r) {
        if (r.status === 200 && r.json.token) { set({ token: r.json.token, id: r.json.id }); applyProgress(r.json.progress); }
        return r;
      });
    },
    logout: function () { clear(); },
    sync: function () {
      if (!get()) return Promise.resolve(null);
      return api('/api/progress', { progress: home() }).then(function (r) {
        if (r.status === 200) applyProgress(r.json.progress);
        else if (r.status === 401) clear();
        return r;
      }).catch(function () { });
    }
  };
  // 已登录则加载时静默同步一次
  if (g.Auth.isIn()) { try { g.Auth.sync(); } catch (e) { } }
})(window);
