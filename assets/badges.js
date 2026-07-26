/*! 徽章体系 · 单一真源 · badges.js
 * 定义/计算/渲染 全站共用的徽章墙——此前 learn.html / account.html 各写一套硬编码数组，
 * 同名徽章判定条件互相打架（如"看穿AI"）、"连续天数"从未真正实现。现在两处页面都只消费这一份。
 * 设计依据：design/badge-system.md（权威文档，改判定条件先改那份文档再改这里）。
 * 依赖：localStorage ai4k12_home 的 done[]/lit{原,判,用}/streak/lastActive 字段。
 */
(function (g) {
  // 尖刀（⭐）课程 id 列表——与 design/atoms/explore-atoms.json 的 star 字段保持一致，
  // 新增尖刀课时两处都要同步改。
  var STAR_LESSONS = ['探2', '探3', '探4', '探6', '探8', '探9', '探11', '探13', '启5', '启8', '进2', '进6', '进7', '进8', '进9', '进10', '进11', '进12', '进13',
    '思1', '思2', '思3', '思4', '思5', '思7', '思9', '思10', '思12', '思14', '思19', '思20', '思21', '思22'];

  var TITLES = {
    探1: 'AI 到底是什么', 探2: 'AI 会看：从像素到认出', 探3: '训练一个分类器', 探4: '训练=猜→对答案→调整',
    探5: '看准确率：新图对不对', 探6: 'AI 会偏心', 探7: 'AI 会说：它在猜词', 探8: '一本正经胡说',
    探9: '识别 AI 假信息', 探10: 'AI 会画：给提示它生成', 探11: '我的数据去哪了', 探12: 'AI 能做什么、不能做什么',
    探13: '推荐怎么猜你喜欢', 探14: 'AI 是帮手不是主人',
    启1: '身边的 AI', 启2: '人做的 vs 天生的', 启3: 'AI 会"看"', 启4: 'AI 会"听"', 启5: 'AI 是教出来的',
    启6: 'AI 也会认错', 启7: 'AI 会分类', 启8: '它不是真人', 启9: '照片会被"改"', 启10: '跟 AI 说话要小心',
    进1: '像素就是数字', 进2: '神经网络在算什么', 进3: '决策边界与分类', 进4: '表格数据训练+评估',
    进5: '训练会「过拟合」', 进6: '数据不平衡→分类器偏见', 进7: '大语言模型是什么', 进8: '注意力直觉',
    进9: '训练三部曲', 进10: 'AI 怎么「画画」', 进11: '深度伪造是怎么做出来的', 进12: '横向核查：事实核查方法',
    进13: '社媒算法审计（信息茧房）', 进14: '人脸识别与我被认出来了', 进15: '我的数据被拿去训练吗',
    进16: '经典机器学习：KNN/聚类', 进17: '搜索与推理：AI怎么想下一步', 进18: '搭一个能调工具的小Agent',
    进19: '提示工程入门',
    思1: 'AI会取代哪些工作', 思2: '创作与版权', 思3: 'ChatGPT算抄袭吗', 思4: 'AI假信息与民主',
    思5: '深度伪造与同意', 思6: '监控社会', 思7: '算法偏见与全球南方', 思8: '缓解偏见的补救',
    思9: '谁负责问责与透明', 思10: '认知负债', 思11: 'AI时代的生涯选择', 思12: '负责任地使用AI',
    思13: '提示工程进阶协作', 思14: 'AI的环境与能源成本', 思15: 'AGI与对齐', 思16: '苦涩的教训与规模定律',
    思17: 'AI与战争·自主武器', 思18: '数据正义', 思19: 'AI+语文', 思20: 'AI+历史', 思21: 'AI+艺术',
    思22: 'AI+科学', 思23: '全流程做一个负责任的AI应用'
  };

  // 学段结构——满站/学段通关靠这个算，进阶/思辨上线时加一项即可
  var CURRICULUM = {
    启蒙: {
      stations: [
        { key: '懂原理', ids: ['启1', '启2', '启3', '启4', '启5', '启7'] },
        { key: '会判断', ids: ['启6', '启8', '启9', '启10'] }
      ],
      all: ['启1', '启2', '启3', '启4', '启5', '启6', '启7', '启8', '启9', '启10']
    },
    探索: {
      stations: [
        { key: '懂原理', ids: ['探2', '探3', '探4', '探5', '探7', '探10'] },
        { key: '会判断', ids: ['探6', '探8', '探9', '探11', '探12', '探13'] },
        { key: '善使用', ids: ['探14'] }
      ],
      all: ['探1', '探2', '探3', '探4', '探5', '探6', '探7', '探8', '探9', '探10', '探11', '探12', '探13', '探14']
    },
    进阶: {
      stations: [
        { key: '架构探秘', ids: ['进1', '进2', '进3', '进4', '进5', '进6', '进7', '进8', '进9', '进10'] },
        { key: '深化「信」', ids: ['进11', '进12', '进13', '进14', '进15'] },
        { key: '经典机器学习', ids: ['进16', '进17'] },
        { key: '选修动手', ids: ['进18', '进19'] }
      ],
      all: ['进1', '进2', '进3', '进4', '进5', '进6', '进7', '进8', '进9', '进10', '进11', '进12', '进13', '进14', '进15', '进16', '进17', '进18', '进19']
    },
    思辨: {
      stations: [
        { key: 'AI与社会', ids: ['思1', '思2', '思3', '思4', '思5', '思6'] },
        { key: 'AI与公平伦理', ids: ['思7', '思8', '思9'] },
        { key: 'AI与我', ids: ['思10', '思11', '思12', '思13'] },
        { key: 'AI前沿思辨', ids: ['思14', '思15', '思16', '思17', '思18'] },
        { key: '跨学科融入', ids: ['思19', '思20', '思21', '思22'] },
        { key: '综合实践', ids: ['思23'] }
      ],
      all: ['思1', '思2', '思3', '思4', '思5', '思6', '思7', '思8', '思9', '思10', '思11', '思12', '思13', '思14', '思15', '思16', '思17', '思18', '思19', '思20', '思21', '思22', '思23']
    }
  };

  var ICONS = {
    'i-hand': '<symbol id="i-hand" viewBox="0 0 24 24"><path d="M12 20.3c-.4 0-.8-.1-1.1-.4l-6.1-5.7C2.6 12.2 2.4 8.9 4.4 6.9a4.5 4.5 0 0 1 6.3 0l1.3 1.3 1.3-1.3a4.5 4.5 0 0 1 6.3 6.3l-6.4 6a1.6 1.6 0 0 1-1.1.4Z"/></symbol>',
    'i-spark': '<symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3.2c.4 0 .8.3.9.7l1.4 4 4 1.4c.9.3.9 1.5 0 1.8l-4 1.4-1.4 4c-.3.9-1.5.9-1.8 0l-1.4-4-4-1.4c-.9-.3-.9-1.5 0-1.8l4-1.4 1.4-4c.1-.4.5-.7.9-.7Z"/></symbol>',
    'i-shield': '<symbol id="i-shield" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.3 3.2 5.3 5.6A1.8 1.8 0 0 0 4.2 7.3v4.4c0 4.2 2.9 7.6 7.2 9.1.4.1.8.1 1.2 0 4.3-1.5 7.2-4.9 7.2-9.1V7.3a1.8 1.8 0 0 0-1.1-1.7l-6-2.4a1.8 1.8 0 0 0-1.4 0Zm4 6.1a1.2 1.2 0 0 1 0 1.7l-4 4a1.2 1.2 0 0 1-1.7 0l-1.9-1.9a1.2 1.2 0 0 1 1.7-1.7l1 1 3.2-3.1a1.2 1.2 0 0 1 1.7 0Z"/></symbol>',
    'i-star': '<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 3.4c.6 0 1.2.4 1.5 1l1.9 3.9 4.3.6c1.4.2 1.9 1.9.9 2.9l-3.1 3 .7 4.3c.2 1.4-1.2 2.4-2.5 1.8L12 18l-3.9 2c-1.3.6-2.7-.4-2.5-1.8l.7-4.3-3.1-3c-1-1-.5-2.7.9-2.9l4.3-.6 1.9-3.9c.3-.6.9-1 1.5-1Z"/></symbol>',
    'i-flame': '<symbol id="i-flame" viewBox="0 0 24 24"><path d="M12.5 2.5c1.5 3 .3 4.4-.5 5.5-1 1.3-1.5 2.6-.5 4 .4-1.2 1.2-1.6 1.9-2.1.3 1 .1 2-.5 2.8 2.6-.6 4.1-2.7 4.1-5.2 0-1.8-.9-3.3-2-4.4.3 1-.1 1.9-.8 2.4-.2-1.4-.7-2.2-1.7-3Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M12 9.5c2 1 5 3.3 5 6.7a5 5 0 0 1-10 0c0-1.1.4-2 1-2.8.2 1 .9 1.7 1.8 1.9-.4-1.7.2-2.9 1-4 .3.9.7 1.5 1.2 2.2.6-1.3.5-2.7 0-4Z"/></symbol>',
    'i-eye': '<symbol id="i-eye" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 5.5C7.6 5.5 4 8.4 2.5 11.5a1.2 1.2 0 0 0 0 1C4 15.6 7.6 18.5 12 18.5s8-2.9 9.5-6a1.2 1.2 0 0 0 0-1C20 8.4 16.4 5.5 12 5.5Zm0 3.3a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></symbol>',
    'i-scale': '<symbol id="i-scale" viewBox="0 0 24 24"><path d="M12 4.4v15.2M6.5 19.6h11M4 8h16"/><path d="M4 8 2 12.6a2.2 2.2 0 0 0 4 0Z"/><path d="M20 8l-2 4.6a2.2 2.2 0 0 0 4 0Z"/></symbol>',
    'i-robot': '<symbol id="i-robot" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M11 3.1a1 1 0 1 1 2 0V5h2.5A3.5 3.5 0 0 1 19 8.5v6A3.5 3.5 0 0 1 15.5 18h-7A3.5 3.5 0 0 1 5 14.5v-6A3.5 3.5 0 0 1 8.5 5H11V3.1ZM9.3 10.4a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Zm5.4 0a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Z"/><path d="M3.4 10.4a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1Zm17.2 0a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1ZM12 1.7a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z"/></symbol>',
    'i-medal': '<symbol id="i-medal" viewBox="0 0 24 24"><path d="M9.2 3H6l3 5.6a6.9 6.9 0 0 1 6 0L18 3h-3.2l-1.4 2.6a6.9 6.9 0 0 0-2.8 0L9.2 3Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M12 8.2a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm.9 3.1.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2.7-1.5Z"/></symbol>'
  };

  function ensureIcons() {
    if (document.getElementById('badge-icons')) return;
    var box = document.createElement('div');
    box.id = 'badge-icons'; box.style.display = 'none'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<svg width="0" height="0"><defs>' + Object.keys(ICONS).map(function (k) { return ICONS[k]; }).join('') + '</defs></svg>';
    document.body.appendChild(box);
  }

  function ymd(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function today() { return ymd(new Date()); }
  function yesterday() { var d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); }

  // finish() 里调用一次：完成一节课=今天有效学习一次，不是打开页面就算，避免刷网页凑连续天数
  function touch(h) {
    h = h || {};
    var t = today();
    if (h.lastActive === t) { /* 今天已经记过，不重复加 */ }
    else if (h.lastActive === yesterday()) { h.streak = (h.streak || 0) + 1; h.lastActive = t; }
    else { h.streak = 1; h.lastActive = t; }
    return h;
  }

  // 跨学段汇总："当前查看哪个学段"——挑进度占比最高、且已经动过的那个学段；
  // 全新用户（done为空）默认从最早开放的学段看起。新学段上线只需把 key 加进这个数组即可。
  var STAGE_ORDER = ['启蒙', '探索', '进阶', '思辨'];
  function bestStage(h) {
    h = h || {};
    var done = h.done || [];
    var best = null, bestFrac = -1, bestDone = -1;
    STAGE_ORDER.forEach(function (k) {
      var cur = CURRICULUM[k];
      if (!cur || !cur.all.length) return;
      var dn = cur.all.filter(function (id) { return done.indexOf(id) >= 0; }).length;
      if (dn <= 0) return;
      var frac = dn / cur.all.length;
      if (frac > bestFrac || (frac === bestFrac && dn > bestDone)) { bestFrac = frac; bestDone = dn; best = k; }
    });
    return best || STAGE_ORDER[0];
  }

  function compute(h, ctx) {
    h = h || {}; ctx = ctx || {};
    var cur = CURRICULUM[ctx.stage] || CURRICULUM.探索;
    var done = h.done || [], lit = h.lit || {};
    var 原 = lit.原 || 0, 判 = lit.判 || 0, 用 = lit.用 || 0;
    var stageTotal = cur.all.length;
    var stageDone = cur.all.filter(function (id) { return done.indexOf(id) >= 0; }).length;
    var stations = cur.stations.map(function (s) {
      return { name: s.key, total: s.ids.length, done: s.ids.filter(function (id) { return done.indexOf(id) >= 0; }).length };
    });
    var fullStations = stations.filter(function (s) { return s.total > 0 && s.done >= s.total; });
    var starDone = done.filter(function (id) { return STAR_LESSONS.indexOf(id) >= 0; });
    var lastStar = starDone[starDone.length - 1];
    var litFull = 原 >= 10 && 判 >= 7 && 用 >= 2;

    return [
      { key: 'start', ic: 'i-hand', img: 'assets/badges/start.png', t: '启程', on: done.length >= 1, hint: '完成第 1 节解锁' },
      { key: 'star_hunter', ic: 'i-spark', img: 'assets/badges/star_hunter.png', t: '尖刀猎人', on: starDone.length >= 1,
        hint: lastStar ? ('已解锁：《' + (TITLES[lastStar] || lastStar) + '》') : '完成任意一节 ⭐ 尖刀课解锁' },
      { key: 'station_full', ic: 'i-shield', img: 'assets/badges/station_full.png', t: '满站', on: fullStations.length >= 1,
        hint: stations.length ? (fullStations.length + '/' + stations.length + ' 站已满') : '某一站全部完成解锁' },
      { key: 'stage_clear', ic: 'i-star', img: 'assets/badges/stage_clear.png', t: '学段通关', on: !!(stageTotal && stageDone >= stageTotal),
        hint: stageTotal ? (stageDone + '/' + stageTotal + ' 节') : '本学段全部完成解锁' },
      { key: 'streak', ic: 'i-flame', img: 'assets/badges/streak.png', t: '连续三天', on: (h.streak || 0) >= 3,
        hint: '连续 ' + (h.streak || 0) + ' 天，坚持到 3 天解锁' },
      { key: 'lit_u', ic: 'i-eye', img: 'assets/badges/lit_u.png', t: '观察家', on: 原 >= 5, hint: '懂原理 ' + 原 + '/5' },
      { key: 'lit_j', ic: 'i-scale', img: 'assets/badges/lit_j.png', t: '明辨者', on: 判 >= 4, hint: '会判断 ' + 判 + '/4' },
      { key: 'lit_w', ic: 'i-robot', img: 'assets/badges/lit_w.png', t: '共处高手', on: 用 >= 2, hint: '善使用 ' + 用 + '/2' },
      { key: 'lit_full', ic: 'i-medal', img: 'assets/badges/lit_full.png', t: '素养满格', on: litFull,
        hint: litFull ? '三维素养已点满，向「AI素养小达人」证书出发！' : '三维素养都点满解锁' }
    ];
  }

  // 徽章插画占位：assets/badges/<key>.png 尚未画出时，img 404 → onerror 把 .disc 换回原来的 SVG 图标，
  // 页面视觉不受影响；插画画好放进 assets/badges/ 后自动切换，不用改任何页面代码。规格见 assets/badges/README.md。
  function fallback(img, ic) {
    var d = img.parentNode;
    if (d) d.innerHTML = '<svg class="ico" viewBox="0 0 24 24"><use href="#' + ic + '"/></svg>';
  }

  function esc(s) { return String(s).replace(/"/g, '&quot;'); }
  function render(el, list) {
    if (!el) return;
    ensureIcons();
    el.innerHTML = list.map(function (b) {
      var disc = b.img
        ? '<img src="' + b.img + '" alt="" loading="lazy" onerror="Badges._fallback(this,\'' + b.ic + '\')">'
        : '<svg class="ico" viewBox="0 0 24 24"><use href="#' + b.ic + '"/></svg>';
      return '<div class="bdg' + (b.on ? ' on' : ' off') + '" title="' + esc(b.hint) + '">' +
        '<div class="disc">' + disc + '</div>' +
        '<b>' + b.t + '</b>' + (b.on ? '' : '<small>' + b.hint + '</small>') +
        '</div>';
    }).join('');
  }

  g.Badges = { touch: touch, compute: compute, render: render, bestStage: bestStage, STAR_LESSONS: STAR_LESSONS, CURRICULUM: CURRICULUM, _fallback: fallback };
})(window);
