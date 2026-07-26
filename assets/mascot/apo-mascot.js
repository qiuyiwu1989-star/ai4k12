/*! 小博吉祥物系统 apo-mascot.js
 * 一处定义、全站调用。页面按场景选动作，不各自写死路径。
 *
 * 用法一（HTML 声明式）：
 *   <span data-apo="wave" data-size="104"></span>
 *   <script src="assets/mascot/apo-mascot.js"></script>
 *   页面加载后自动替换成对应立绘；图未就位时优雅回退为 🦉。
 *
 * 用法二（JS 取路径）：
 *   Apo.src('teach')              -> 'assets/mascot/apo-teach.webp'
 *   Apo.forContext('welcome')     -> 'wave'（按场景推荐动作）
 *   el.innerHTML = Apo.img('present', {size:120, alt:'小博'})
 */
(function(g){
  var BASE = (function(){
    // 允许被 <script data-base="..."> 覆盖；默认相对站点根
    var s=document.currentScript; return (s&&s.getAttribute('data-base'))||'assets/mascot/';
  })();

  // —— 5 个动作立绘（对应设计给的 5 张图）——
  var POSES = {
    idle:    {file:'apo-idle.webp',    name:'默认站立', desc:'双手自然垂放的中性站姿',      use:'页脚 / 加载中 / 通用陪伴 / 浮动球默认'},
    wave:    {file:'apo-wave.webp',    name:'挥手欢迎', desc:'抬手打招呼',                   use:'首页 hero / 登录注册 / 每日首次进入 / 空状态问候'},
    ready:   {file:'apo-ready.webp',   name:'稳站待命', desc:'挺立、蓄势待发',              use:'课程地图待开始 / “准备好了吗” / 答对鼓励'},
    teach:   {file:'apo-teach.webp',   name:'拿书讲解', desc:'抱书、竖起食指讲要点',        use:'术语双段 / 提示卡 / 想一想 / 原理讲解 / 教师视图'},
    present: {file:'apo-present.webp', name:'侧身指引', desc:'侧身伸手、张嘴介绍',          use:'讲台开场 / 引导看右侧 / 指向“开始 / 下一步”'},
    // —— 2026-07-23 追加的 18 个场景化全身姿态（webp 主图 + png 兜底，同款 5 张原图）——
    note:      {file:'apo-note.webp',      name:'记笔记',   desc:'拿笔在本子上记录',           use:'课后总结 / 学习笔记 / 家长报告生成中'},
    read:      {file:'apo-read.webp',      name:'读书',     desc:'捧书阅读',                   use:'课程简介 / 延伸阅读 / 术语讲解开场'},
    listen:    {file:'apo-listen.webp',    name:'倾听',     desc:'手掌拢耳倾听',               use:'语音朗读中 / “仔细听”提示 / 语音互动课'},
    wink:      {file:'apo-wink.webp',      name:'眨眼',     desc:'眨眼、指向眼镜',             use:'小贴士 / 悄悄话 / 轻松调侃'},
    shrug:     {file:'apo-shrug.webp',     name:'耸肩',     desc:'摊手耸肩，不确定',           use:'“不一定哦” / 中立态度 / 待确认场景'},
    clap:      {file:'apo-clap.webp',      name:'鼓掌',     desc:'开心鼓掌',                   use:'完成一节课 / 小成就 / 温和庆祝'},
    thumbsup:  {file:'apo-thumbsup.webp',  name:'点赞',     desc:'竖大拇指',                   use:'答对 / 认可 / 徽章解锁'},
    sleepy:    {file:'apo-sleepy.webp',    name:'打哈欠',   desc:'困倦打哈欠',                 use:'长时间未操作 / 深夜提醒 / 休息一下'},
    hope:      {file:'apo-hope.webp',      name:'期待',     desc:'双手合十、满眼期待',         use:'等待结果 / 邀请尝试 / 投稿/测评前'},
    celebrate: {file:'apo-celebrate.webp', name:'欢呼庆祝', desc:'双拳举起大声欢呼',           use:'学段通关 / 大成就 / 里程碑徽章'},
    detective: {file:'apo-detective.webp', name:'侦探',     desc:'拿放大镜侦查',               use:'识别假信息 / 核查真相 / “小侦探”系列课'},
    diploma:   {file:'apo-diploma.webp',   name:'证书',     desc:'手持证书卷轴',               use:'学段通关证书 / 素养满格 / 未来证书页占位'},
    laptop:    {file:'apo-laptop.webp',    name:'用电脑',   desc:'打字/操作笔记本电脑',        use:'教师视图 / 内容生产 / 技术相关讲解'},
    shush:     {file:'apo-shush.webp',     name:'嘘',       desc:'食指抵嘴示意保密',           use:'隐私课 / “这个要保密” / 悄悄话提示'},
    welcome:   {file:'apo-welcome.webp',   name:'欢迎邀请', desc:'张开双臂邀请',               use:'首次访问 / 邀请贡献选题 / 引导注册'},
    heart:     {file:'apo-heart.webp',     name:'比心',     desc:'双手比心',                   use:'感谢 / 公益共建 / 温暖收尾'},
    confused:  {file:'apo-confused.webp',  name:'困惑',     desc:'挠头困惑、另一手摊开',       use:'“这个有点难” / 常见误解 / 待澄清概念'},
    idea:      {file:'apo-idea.webp',      name:'灵光一现', desc:'食指竖起，想到关键点',       use:'重点提示 / 小贴士 / 核心结论'}
  };

  // —— 半身表情头像（对话气泡用；跟着剧情变脸）——
  var FACES = {
    neutral:   {file:'apo-face-neutral.webp',   name:'平静',   use:'默认对话头像'},
    happy:     {file:'apo-face-happy.webp',      name:'开口笑', use:'讲话 / 开场 / 友好'},
    surprise:  {file:'apo-face-surprise.webp',   name:'惊讶',   use:'揭示反差 /「哇」/ 幻觉揭晓'},
    skeptical: {file:'apo-face-skeptical.webp',  name:'抱臂怀疑',use:'会判断 / 怀疑 /「真的吗」'},
    ponder:    {file:'apo-face-ponder.webp',     name:'托腮沉思',use:'想一想 / 思考题'},
    cheer:     {file:'apo-face-cheer.webp',      name:'开心大笑',use:'答对 / 庆祝 / 奖励结算'}
  };

  // —— 网站 logo（小博头像标记：戴博士帽的猫头鹰头）——
  var LOGO = 'apo-logo.webp';

  // —— 尺寸档（px）——
  var SIZES = {xs:32, sm:48, md:72, lg:104, xl:160};

  // —— 场景 → 动作 推荐映射（“根据网页情况选择使用”）——
  var CONTEXT = {
    welcome:'wave', hero:'wave', greet:'wave', signup:'wave', login:'wave',
    empty:'wave', daily:'wave',
    idle:'ready', standby:'ready', start:'ready', correct:'ready', encourage:'ready',
    intro:'present', guide:'present', point:'present', next:'present', lecture:'present', open:'present',
    term:'teach', tip:'teach', explain:'teach', think:'teach', principle:'teach', teacher:'teach',
    footer:'idle', loading:'idle', companion:'idle', float:'idle', 'default':'idle'
  };

  function poseKey(k){ return POSES[k] ? k : (CONTEXT[k] || 'idle'); }
  function src(pose){ return BASE + POSES[poseKey(pose)].file; }
  function forContext(ctx){ return CONTEXT[ctx] || 'idle'; }
  // 表情族
  function faceKey(k){ return FACES[k] ? k : 'neutral'; }
  function faceSrc(f){ return BASE + FACES[faceKey(f)].file; }
  function logoSrc(){ return BASE + LOGO; }

  // 通用 <img> 生成（带 onerror 回退，绝不出破图）
  function makeImg(url, name, size, alt, cls){
    // 三级回退：webp → png（老浏览器）→ 🦉（图缺失），绝不出破图
    var emoji = "<span class=\\'apo-fallback\\' title=\\'"+name+"\\' style=\\'display:inline-grid;place-items:center;width:"+size+"px;height:"+size+"px;font-size:"+Math.round(size*0.62)+"px;line-height:1;border-radius:50%;background:radial-gradient(circle at 40% 32%,#f3ead7,#e7d7b8);border:2px solid #241c2f\\'>🦉</span>";
    var fb = "if(this.src.slice(-4)===\\'webp\\'){this.src=this.src.slice(0,-4)+\\'png\\';return;}this.onerror=null;this.outerHTML='"+emoji+"';";
    return '<img src="'+url+'" width="'+size+'" height="'+size+'" alt="'+alt+'" loading="lazy"'+(cls?' class="'+cls+'"':'')+
           ' style="object-fit:contain;display:block" onerror="'+fb+'">';
  }
  function sizeOf(opts){ opts=opts||{}; return typeof opts.size==='number' ? opts.size : (SIZES[opts.size]||SIZES.md); }

  // 全身姿态
  function img(pose, opts){ opts=opts||{}; var k=poseKey(pose),p=POSES[k];
    return makeImg(src(k), p.name, sizeOf(opts), opts.alt||('小博·'+p.name), opts.className); }
  // 半身表情
  function faceImg(face, opts){ opts=opts||{}; var k=faceKey(face),f=FACES[k];
    return makeImg(faceSrc(k), f.name, sizeOf(opts), opts.alt||('小博·'+f.name), opts.className); }

  // 更新一个已挂载的表情头像（用于课程里跟着剧情变脸）
  function setFace(el, face){ if(!el)return; var img=el.querySelector('img');
    if(img){ img.src=faceSrc(face); } else { el.innerHTML=faceImg(face,{size:el.getAttribute('data-size')||48}); } }

  // 扫描 [data-apo] / [data-apo-face] 自动挂载
  function mount(root){
    (root||document).querySelectorAll('[data-apo]').forEach(function(el){
      if(el.dataset.apoMounted) return; el.dataset.apoMounted='1';
      el.innerHTML = img(el.getAttribute('data-apo'), {
        size: el.getAttribute('data-size')?parseInt(el.getAttribute('data-size'),10):(el.getAttribute('data-size-token')||'md'),
        alt: el.getAttribute('data-alt')||undefined});
    });
    (root||document).querySelectorAll('[data-apo-face]').forEach(function(el){
      if(el.dataset.apoMounted) return; el.dataset.apoMounted='1';
      el.innerHTML = faceImg(el.getAttribute('data-apo-face'), {
        size: el.getAttribute('data-size')?parseInt(el.getAttribute('data-size'),10):(el.getAttribute('data-size-token')||'sm'),
        alt: el.getAttribute('data-alt')||undefined});
    });
    (root||document).querySelectorAll('[data-apo-logo]').forEach(function(el){
      if(el.dataset.apoMounted) return; el.dataset.apoMounted='1';
      var size=el.getAttribute('data-size')?parseInt(el.getAttribute('data-size'),10):(SIZES[el.getAttribute('data-size-token')]||36);
      el.innerHTML = makeImg(logoSrc(), '小博的AI素养课', size, el.getAttribute('data-alt')||'小博的AI素养课 logo', null);
    });
  }

  g.Apo = {BASE:BASE, poses:POSES, faces:FACES, logo:LOGO, sizes:SIZES, context:CONTEXT,
           src:src, img:img, faceSrc:faceSrc, faceImg:faceImg, logoSrc:logoSrc, setFace:setFace,
           forContext:forContext, poseKey:poseKey, faceKey:faceKey, mount:mount};

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', function(){mount();});
  else mount();
})(window);
