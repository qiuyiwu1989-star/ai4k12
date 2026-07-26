# 课程页 SOP · 从选题到上线

> 用途：把"建一节新课"从"照哪个文件抄"的随缘操作，变成固定流程。任何人（人类或 AI）照此走完，产出的课程页与已上线 14 节结构一致、不漂移。
> 承接：`specs/003-v2-learning-template-and-blue.md`（模板决策）、`specs/001-course-polish-rubric.md`（11 关打磨标准）、`design/lesson-plans-explore.md`（选题教案库）。状态：v1（2026-07）。

---

## 一、单一真源

**`templates/lesson-v2.template.html`** 是唯一起点。不要从任意一个已上线课程文件复制——每个已上线文件都可能带着该课的专属交互代码，容易把无关逻辑带进新课，也是漂移的来源（探索层已发生过两次：探11、探8 被不同会话各自重写过一次布局）。

---

## 二、建一节新课的步骤

1. **选题**：从 `design/lesson-plans-explore.md`（或对应学段教案库）取一条已有教案，含目标/心智桩/核心活动/判定/术语/出处——**只搬运不发明**，教案没有的不要自己编。
2. **复制模板**：`cp templates/lesson-v2.template.html lesson-<英文slug>-v2.html`。文件名用课程核心概念的英文/拼音 slug（如 `lesson-classifier-v2.html`），不要用"探N"编号（编号会变，概念名不变）。
3. **替换占位符**：搜索 `{{...}}`，逐个填。占位符列表见模板顶部注释；不确定填什么就回头看第 1 步的教案字段——占位符与教案字段基本一一对应。**`{{TOPIC_ID}}` 和 `{{TOPIC_DISPLAY}}` 别填反**：前者是内部数据键（"探15"，只出现在 `finish()` 的 `h.done`，要和 `LINK` 映射/`explore-atoms.json`/`STAR_LESSONS` 对得上）；后者是给学生看的展示文案（"第15课"，只出现在 `<title>` 和顶部 `.crumb`）——2026-07-23 起展示文案统一用"第N课"，不再用"探N"（缩写编号不够正式，语音转写也容易读岔成同音字）。
4. **写交互主体**（`data-step="1"` 那块 `<!-- TODO -->`）：从白名单组件里挑一个隐喻改造，不要发明新组件：

   | 组件 | 适合的交互 | 已用案例 |
   |---|---|---|
   | `labTrainer` | 喂例子→训练→测试 | 探3 训练分类器、探6 会偏心 |
   | `labSlider` | 拖动看数值/确定度变化 | 探8 幻觉确定度滑块 |
   | `labChoice` | 三选一判断、多选分类、拼装选项 | 判定题（每节都用）、探10 提示词拼装 |
   | `labSort` | 卡片分两堆/排顺序 | 探1/探11/探12 是非分类、探9 核查步骤排序 |
   | `labReveal` | 先猜后揭示 | 探8 猜下一个词、探2 特征扫描揭示 |
   | `labFlow` | 多步骤流程可视化 | 探11 数据足迹追踪 |
   | `labSteps` | 多轮迭代、误差收敛 | 探4 学习循环旋钮、探13 推荐流演变 |
   | `labMatch` | 配对 | （探索层暂未用到，储备） |

5. **过 rubric 自查**：对照 `specs/001-course-polish-rubric.md` 的 11 关（A–K），逐条勾。`course-rubric.html` 有可视化对照表可参考已上线课的达标示例。
6. **接入三处入口**（缺一不可，否则学生进不来）：
   - `home.html` 的 `LESSONS` 数组
   - `learn.html` 的 `LINK` 映射
   - `topic-bank.html` 的 `LINK` 映射 + 该选题行的 `done` 位改 `1`
7. **原子化回填**（可选但推荐）：把该课反表进 `design/atoms/explore-atoms.json`（或对应学段的 atoms 文件），验证一压千面可行性。
8. **跑自动化校验（必做，不可跳过）**：
   ```bash
   node scripts/verify-lessons.js
   ```
   一次性替代第 6 步"语法校验"及散落各处的人工核对——见下方「六、自动化校验」，退出码非 0 就不能提交。
9. **提交**：commit message 引用选题编号（如"探15"）和一句话说明交互。

---

## 三、契约清单（不可违反）

这些是"改了就破坏全站一致性"的红线，模板里已用注释标出「固定不改」：

- **CSS token**：`--brand` 系必须是蓝（`--blue-600:#3b5bdb`），橙 `--orange:#ff5f1f` 只做⭐/强调，不做主色。
- **三栏骨架（v4 · 2026-07-24 起）**：`.shell{max-width:1440px...grid-template-columns:292px minmax(0,1fr) 272px}`——`讲台292px | 工作区弹性≈780px | 右侧上下文栏272px`，宽度和列宽全站一致，不要单独课程自己改。≤1200px 自动降级为两栏（右栏落到工作区下方横排），≤900px 单栏。演进史：v2（1080px/322px）→ v3（1220px/292px 1fr，双栏，工作区放宽到≈850px 但右侧长期留白）→ v4 把这块留白做成右侧「学习仪表盘」（进度/目标/能力/徽章），彻底消化 SOP 遗留问题「讲台字幕短时纵向留白」。全部 66 节 `lesson-*-v2.html` + 模板已迁完，`verify-lessons.js` 对 1440px 页强制校验 rail 结构。
- **右侧上下文栏 `.rail`（v4）**：4 张卡 + 底部提示，`renderRail()` 驱动：①本课进度（进度条随 `cur`/步数更新）；②学习目标（3 条随推进打勾，内容取教案目标或复用完成页 criteria 三条，**不发明**）；③能力成长（读 `h.lit` 三维素养，口径与 badges.js 阈值同源：原5/判4/用2，本课重点维度高亮「本课 +1」）；④最近获得（`Badges.compute` 已解锁徽章，空态兜底）。能力图标用专用 id `i-lit-u/j/w`，避免与各课自绘场景图标撞名。**契约**：`renderRail()` 顶部 `ACTIVE_LITS` 必须与 `finish()` 的 `h.lit.<维度>++` 一致；`assets/badges.js` 必须在内联脚本**之前**加载（右栏首次 render 就要读 `window.Badges`）。
- **移动端 Copilot**：永远不用 `display:none` 藏问答区，用 `.fab` 悬浮按钮 + 底部弹层（`.stage .ask` 的 `@media(max-width:900px)` 规则）。
- **`finish()` 契约**：
  ```js
  h.xp+=XP; h.done.push(TOPIC_ID);
  h.lit=h.lit||{原:0,判:0,用:0}; h.lit[LIT_KEY]++;
  Auth.sync();  // 已登录时同步账号
  ```
  `account.html` 靠 `h.lit` 渲染三维素养环，字段名和写入时机不能改。
- **TTS 链路**：`/api/tts` 优先，`speechSynthesis` 兜底；离线也要能玩（这是项目"离线优先"红线的延伸）。**必须预加载**：`STEPS` 数组定义好后立即 `STEPS.forEach(function(s){ prefetch(s.line); })`，把每拍台词提前后台抓进 `cache`，切拍时零延迟播放，不要等 `stageLine()` 调用时才现抓（会有明显卡顿）。`prefetch()` 只写 `cache`，不碰 `loading` 状态/`audio.src`，不与正在播放的请求抢占。
- **拍条（beats · v4 两行）**：每个 panel 对应一个 `BEAT_LABELS` 短名（主标题），不能有"哑"进度点。副标题 `BEAT_SUBS` 由位置通用生成学习阶段（引入→探究→求证→收获，`i===0`引入 / 末步收获 / 倒二步求证 / 其余探究），适配任意步数、不逐课发明；两行结构见模板 `.beat .bl b`（主）/`.beat .bl i`（副）。
- **完成页四件套**：心智桩 `.stake` + 术语双段 `.term` + 深入折叠 `.deep` + 奖励 `.reward`，四个都要有，对应 rubric C/E/H。
- **`.deep` 深入折叠固定 2 个（2026-07-23 起）**：不止 1 条"深入一点"，同一 `<div class="pbody">` 里紧挨着放两个独立的 `<details class="deep">`，各配一条不重复的真实知识点（历史沿革/著名研究/真实案例，例如"这个说法是哪来的""现实里出过什么真实事故"），仍然只搬运不发明——需要能在通识范围内找到出处（如达特茅斯会议1956、ImageNet 2012、Stanford lateral reading、ELIZA 1966、对抗样本熊猫实验等），不要为了凑数编造具体统计数字或虚构研究。全部 26 节 `lesson-*-v2.html` 已按此补齐，模板 `{{DEEP_QUESTION_2}}`/`{{DEEP_ANSWER_2}}` 同步固化。
- **TTS 台词必须在"最终状态确定之后"才调用 `stageLine()`，不能在分支判断前先念一句"通用引导"**（2026-07-23 从 loop 课真实bug里发现）：任何多轮/可重复触发的交互（滑杆、多次答题、反复训练），如果一次函数调用里既可能是"还没到底、请继续"又可能是"已经结束、公布结果"，两种情况的台词必须写在 if/else 两个分支各自独立调用 `stageLine()`，绝不能在判断收敛/结束条件之前统一先调用一次"再试一次"这类台词——否则最后一轮时，面板上的文字已经切成"猜中啦/公布答案"，但左侧小博的语音还在念"再试一次"，学生会听到一句对不上眼前画面的台词。反面案例见 `lesson-loop-v2.html`(探4) 修复前的 `doGuess()`。
- **一个分支里如果有 3 种以上互斥结果（不只是对/错两种），`stageLine()` 必须逐个结果分别配台词，不能只覆盖其中 1-2 种再用同一句话兜底其余情况**（2026-07-23 全站 26 节 TTS/交互匹配性抽查发现，同一类 bug 的 3 个变体）：①判定题若同一个"错"的判分里其实有多个选项、且每个选项的 `o.fb` 内容主题不同（如 `lesson-hallucination-v2.html` 探8 两个错误选项分别讲"自信不等于对"和"简单题也会错"两件不同事），`stageLine()` 绝不能只写一句写死的"错误"台词，必须直接播 `o.fb` 本身（和 `$('jt').textContent=o.fb` 保持同一份文案）；②找一找/二选一这类"对/错各一张卡片"的题，揭晓卡片文案已经按 `p.ans` 分好对/错两种，`stageLine()` 也必须放进同一个 `if(p.ans){...}else{...}` 分支里各自调用，不能写在分支外面统一念一句"正确答案是……"（如 `lesson-editedphoto-v2.html` 启9 修复前，选错图仍会听到"确认"式台词）；③连续点击类交互（推荐信息茧房、逐步收窄）如果存在"还在变化中/刚收敛/已收敛后还能点"三种状态，台词覆盖不能只写前两种，第三种要单独补一句说明"已经到头了，试试别的按钮"（如 `lesson-recommend-v2.html` 探13 修复前，猫窝已收敛后继续点猫视频还在念"继续点点看会怎么变"）。**通用检查法**：凡是判定/选择类交互，`stageLine()` 优先直接复用同一处已经按选项/结果分好类的 `.fb`/`.line` 字段，而不是另写一句独立的硬编码台词——两处文案分开维护是错位的根源。
- **判定题反馈必须内联可见**：选错时的反馈文字（`o.fb`）**不能只靠 `stageLine()` 写进左侧小博气泡**——手机端讲台在选项上方，选完还得往上翻才能看到，很容易被当成"没反应"。判定题的 `#opts` 下方必须有 `<div class="verdict" id="jv">`，选择后立刻 `$('jt').textContent=o.fb` 并切换 `good`/`warm` 配色，和语音播报并存（这条是 2026-07-23 从真实反馈中发现的 bug，14 节课全部修过，模板已固化）。
- **学生端返回目标统一是 `learn.html`（课程地图），不是 `topic-bank.html`（选题总库）**：顶部「退出」和完成页「下一步」两个导航点必须指向同一个地方，否则同一节课里出现两个不同的"回去"目的地，体验割裂。`topic-bank.html` 是选题调研数据视图（维度/来源/是否空白等标签），面向团队/家长看全局，不是学生日常用来"选下一课"的界面；`learn.html` 才是学生的课程路径/进度视图。若某课有明确的下一节，`href` 直接指向下一课文件，不经过 `learn.html` 中转。
- **`h.lit` 三维素养计数契约必须写**（`account.html` 靠它渲染三维素养环）：`finish()` 里 `h.done.push(TOPIC_ID)` 的同时要 `h.lit=h.lit||{原:0,判:0,用:0}` 再对该课涉及的维度 `++`（一节课可能同时点亮多维，如探6 `h.lit.原++;h.lit.判++`）；`LIT_KEY` 只能是 `原`/`判`/`用` 三选一或多个组合，不要发明新字段名。
- **徽章体系必须接入 `assets/badges.js`（唯一真源，不要自己写徽章数组）**：`learn.html`/`account.html` 曾各写一套徽章判定，同名徽章条件互相打架——现在两处页面的徽章墙都改成调用 `Badges.compute(h,{stage})` + `Badges.render(el,list)`。课程页只需要在 `finish()` 里、写 `localStorage.setItem` 之前调用一次 `if(window.Badges)Badges.touch(h);`（更新「连续天数」徽章依赖的 `h.streak`/`h.lastActive`），并引入 `<script src="assets/badges.js"></script>`（模板已固化，放在 `assets/auth.js` 之前）。完整设计见 `design/badge-system.md`。
- **`<title>`/`.crumb` 的课程编号必须是"第N课"，不能是内部数据键"探N"**：`探N` 是给代码用的（`h.done`/`LINK` 映射/`explore-atoms.json`/`STAR_LESSONS`），学生看到的只应该是`{{TOPIC_DISPLAY}}`（"第15课"）。2026-07-23 从"探N"统一改成"第N课"——缩写编号读起来不够正式，语音转写也容易读岔成同音字（如"探"→"碳"）。
- **"问小博"建议配一份离线兜底 `FALLBACK`（非强制，但强烈建议）**：`SEEDS` 里的 3 个常见追问，断网/接口失败时不该只显示"网络开小差了"——参照模板里 `var FALLBACK=[{k:[...],a:'...'},...]` + `offlineAnswer(q)` 的写法，给每个 seed 问题配一句关键词匹配的现成答案，`k` 数组填从 seed 原句里摘出来的独特词组（保证点 seed chip 时必命中）。缺失时 `verify-lessons.js` 只给警告（J条），不阻断提交。

## 四、自动化校验（怎么确保交付是对的）

这份 SOP 写得再细，人工核对也会漏——本轮就手动挖出过 3 处真实 bug（导航目标分裂、`h.lit` 展示与写入错位 2 处），全都是**不报错、不过语法检查**的类型，只有对着标准逐条肉眼核对才能发现。这类问题不能靠"记得住多少条就查多少条"，必须固化成脚本。

```bash
node scripts/verify-lessons.js
```

零依赖 Node 脚本，扫描全部 `lesson-*-v2.html`，一次性检查：
- **语法**：`<script>` 内容能否被解析
- **CSS token**：`.shell` 宽度（1080/1220/1440 三者之一，迁移期兼容）/ `--brand` 是否仍是蓝色系
- **v4 三栏 rail 契约**：凡 `.shell` 是 1440px 的课程页，必须带 `<aside class="rail">` + `function renderRail(` + 能力图标 `i-lit-u/j/w`，否则右侧仪表盘是死的
- **判定题反馈**：`#opts` 下方必须有 `<div class="verdict" id="jv">`，且 `$('jt').textContent=o.fb` 必须被调用
- **TTS 预加载**：`prefetch()` 函数 + `STEPS.forEach(...prefetch...)` 调用是否都在
- **导航目标**：顶部退出 + 完成页 CTA 是否都指向 `learn.html` 或存在的下一课文件（不能是 `topic-bank.html`）
- **`h.lit` 三方核对**：完成页展示文案 / `finish()` 实际写入 / `design/atoms/explore-atoms.json` 官方 `literacy` 字段，三者维度必须逐字一致
- **入口覆盖**：每个课程文件必须同时出现在 `home.html`/`learn.html`/`topic-bank.html` 三处链接表里，否则是孤儿课程
- **徽章体系接入**：`finish()` 存在的课程页必须引入 `assets/badges.js` 且调用 `Badges.touch(h)`，否则「连续天数」徽章的 `streak` 字段不会更新
- **展示文案**：`<title>`/`.crumb` 里不能残留内部键"探N"，必须是"第N课"
- **离线兜底（警告级，不阻断）**：有 `SEEDS` 却没有 `FALLBACK` 会被提醒，问小博断网时这几个常见问题不该只显示通用道歉语
- **配图占位槽（有插图需求时用，否则不用）**：课程需要真实插图时，**不要硬等图或伪造图**，按 `design/image-pipeline.md` 的约定做——先用可区分的自绘 SVG/emoji 让交互立刻成立，再把真图需求登记进 `design/image-manifest.json`（含提示词），并在页面留一个"图没传时优雅兜底、传了自动显示"的槽。两种成熟接法：①**覆盖式**（交互图，如"找不同"）：真图 `<img class="realimg" onerror="this.remove()">` 叠在自绘 SVG 上，图没传 SVG 兜底，可点热点用 `z-index` 保持在最上层（见 `lesson-editedphoto-v2.html`）；②**英雄式**（开场纯装饰图）：`<figure class="herofig"><img onerror="this.closest('.herofig').remove()"></figure>`，图没传整块消失、页面与无图现状一致，传了才出现（见 `lesson-bias-v2.html`/`lesson-teachit-v2.html`）。图片落地路径统一 `assets/course-img/<manifest-id>.png`。**红线**：占位/兜底图一律自绘 SVG 或 emoji，不伪造照片；敏感议题配图走 image-pipeline 模板 C 保持中立抽象。

退出码 0 = 全部通过，非 0 = 有失败项（可接入 CI）。**新课/改课后必做，不可跳过**——这条已经写进第二节「建一节新课的步骤」第 8 步。

> 这个脚本本身也是"标准"的一部分：SOP 契约清单每加一条新规则，`verify-lessons.js` 就要跟着加一条对应断言，否则新规则形同虚设（只存在于文档里，没人会一直记得手动查）。

## 五、命名与站点归属（crumb 面包屑）

`{{CRUMB_STATION}}` 按素养维填：
- 懂原理为主 → 「懂原理站」
- 会判断为主 → 「会判断站」
- 善使用为主 → 「善使用站」
- 序幕课（如探1）→ 「序幕」

## 六、已知遗留问题（下次打磨可继续）

- `.stage` 讲台在字幕短、Copilot 未展开时仍有一定纵向留白，可考虑加"小博正在看你操作"的陪伴态动效。
- 14 节课目前各自独立文件、共享 CSS 通过复制而非引用——如果后续课程数量继续增长（进阶/思辨层），可评估抽出共享 `assets/lesson-shared.css`，但需先确认不违反"零依赖"红线（纯 CSS 文件引用不算引入框架，可行）。

### 2026-07-23 全量审计已修复（记录，避免复发）
- **返回目标不统一**：14 节课顶部「退出」已统一指向 `learn.html`，但完成页「下一步」6 节仍留在旧的 `topic-bank.html`——同一页面两个导航点各去一边。已全部改为 `learn.html`（文案同步为"回课程地图"），模板同步更新。
- **`h.lit` 展示与写入错位**：探6/探9 完成页文案只写"会判断"，但 `finish()` 按官方设计（`design/atoms/explore-atoms.json` 的 `literacy` 字段）其实是双维，已把文案补成"懂原理+会判断"；探8 官方设计是单维"会判断"，但 `finish()` 误写了双维，已删掉多余的 `h.lit.原++`。**教训**：新课/改课后，`finish()` 里 `h.lit` 的维度必须回查 `explore-atoms.json`（或对应教案）的 `literacy` 字段核对，不能凭手感写，完成页展示文案与实际写入必须逐字对得上——这类错位不会报错、不会被语法校验发现，只能靠人工核对数据。

## 关联
| 文件 | 负责 |
|---|---|
| `templates/lesson-v2.template.html` | 唯一真源模板 |
| `specs/003-v2-learning-template-and-blue.md` | 模板与统一蓝的决策记录 |
| `specs/001-course-polish-rubric.md` | 11 关打磨标准 |
| `course-rubric.html` | 标准可视化对照页 |
| `design/lesson-plans-explore.md` | 探索层 14 节教案库（反向抽取源头） |
| `design/atoms/explore-atoms.json` | 原子化 JSON（一压千面） |
| `design/badge-system.md` | 徽章体系权威设计（9枚徽章 + 证书分层） |
| `assets/badges.js` | 徽章体系唯一真源实现，`learn.html`/`account.html`/课程页共用 |
| `scripts/verify-lessons.js` | 交付校验脚本——把契约清单变成可执行断言，新课/改课后必跑 |
| `design/image-pipeline.md` | 配图流水线（占位槽约定 + 提示词模板 + 后台设计） |
| `design/image-manifest.json` | 配图需求单一清单（AI登记提示词 / 后台列表源 / 前端判断图传没传） |
| `assets/course-img/` | 课程插图落地目录（`<manifest-id>.png`） |
