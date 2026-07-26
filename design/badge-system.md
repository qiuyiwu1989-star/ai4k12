# 徽章体系 · 单一权威设计

> 用途：把散落在 `lesson-interaction-standard.md`（里程碑勋章六种）、`course-content-system.md`（三维徽章）、`product-master-plan.md`（分层→证书）、`product-architecture-v2.md`（`badges` 表）里的碎片设想，收拢成一份可直接实现、两处页面共用的权威定义。
> 触发背景：`learn.html`（5个徽章）与 `account.html`（4个徽章）此前各写一套硬编码数组，同名徽章（"看穿AI"）判定条件却不同，"满站"在 account.html 里被写死成 `done.length>=4`（一个和"学段通关"语义混淆的魔法数字）；`account.html` 的"连续天数"更是从未真正实现——`learn.html` 里 `$('pStreak')` 只判断"有没有做过任意一节"，永远显示 0/1。
> 状态：v1（2026-07-23）。落地文件：`assets/badges.js`（单一真源实现）。

---

## 一、设计原则

1. **一处定义，两处消费**——徽章的 key / 名称 / 图标 / 解锁条件只写在 `assets/badges.js` 一处，`learn.html`/`account.html`（以及未来任何展示进度的页面）都调用它，不再各自维护数组。
2. **全部可从 `ai4k12_home` 派生**——不新增需要用户操作的状态，只读 `done[]`/`lit{原,判,用}`，新增的 `streak`/`lastActive` 字段由 `finish()` 在完成课程时自动更新，用户无感知。
3. **不发明和文档冲突的新命名**——尽量直接采用 `lesson-interaction-standard.md` 已经写死的六个里程碑名字（启程/尖刀站/满站/学段通关/连续天数/素养满格）+ `course-content-system.md` 的三维徽章概念（观察/明辨/共处 → 对应懂原理/会判断/善使用），只是把两套此前从未真正对齐实现过的命名，落到一套统一代码里。
4. **阈值必须和真实内容量匹配**——不能拍脑袋定数字。当前探索层 14 节课的 `h.lit` 真实累计上限是 **原(懂原理)≤10 / 判(会判断)≤7 / 用(善使用)≤2**（`design/atoms/explore-atoms.json` 的 `literacy` 字段统计所得）。这意味着"善使用"维度的徽章阈值最多只能设到 2——这也是为什么"共处高手"和"素养满格"里的"用"分量会同时达成（探索层内容量决定的，不是 bug；进阶/思辨层上线、善使用维度节数变多后，这个阈值会自然拉开差距，不需要现在改代码）。

---

## 二、徽章总清单（9 枚 + 1 份证书）

| key | 图标 | 名称 | 解锁条件 | 对应文档出处 |
|---|---|---|---|---|
| `start` | `i-hand` | 启程 | 完成任意 1 节 | 里程碑勋章①「启程（首节）」 |
| `star_hunter` | `i-spark` | 尖刀猎人 | 完成任意 1 节 ⭐ 尖刀课 | 里程碑勋章②「尖刀站」 |
| `station_full` | `i-shield` | 满站 | 当前学段内任意 1 个站的全部小节完成 | 里程碑勋章③「满站（一站全通）」 |
| `stage_clear` | `i-star` | 学段通关 | 当前学段全部小节完成 | 里程碑勋章④「学段通关」 |
| `streak` | `i-flame` | 连续三天 | 连续 3 天各完成 ≥1 节 | 里程碑勋章⑤「连续天数🔥」 |
| `lit_u` | `i-eye` | 观察家 | `h.lit.原` ≥ 5 | 三维徽章「观察（懂原理）」 |
| `lit_j` | `i-scale` | 明辨者 | `h.lit.判` ≥ 4 | 三维徽章「明辨（会判断）」 |
| `lit_w` | `i-robot` | 共处高手 | `h.lit.用` ≥ 2（探索层上限） | 三维徽章「共处（善使用）」 |
| `lit_full` | `i-medal` | 素养满格 | 原≥10 且 判≥7 且 用≥2（当前学段三维全满） | 里程碑勋章⑥「素养满格」 |

**证书（不是徽章，是徽章之上的分层产物）**：`lit_full` 点亮时视为「AI 素养小达人」候选态。当前阶段（G2·本地进度）只做本地文案提示"三维素养已点满，向 AI 素养小达人证书出发！"，**不生成编号、不可验证**——`product-master-plan.md` 要求证书"唯一编号、可验证、可打印分享"，这必须依赖账号系统服务端签发（`product-architecture-v2.md` 的 `badges`/`profiles` 表上线后），是 G3 档要做的事，此处先占位，不假装实现。

「满站」展示口径：探索层当前有 3 个站（懂原理/会判断/善使用），只要任意一个站满即点亮，hint 文案显示"X/3 站已满"，不做成 3 个独立徽章位——保持徽章墙数量稳定（9 个），避免每新增一个站就要加一个徽章格子。

---

## 三、数据契约（新增字段）

`localStorage.ai4k12_home` 新增两个字段（`assets/badges.js` 的 `touch()` 维护，不需要每节课手写）：

```js
h.streak      // number，连续学习天数，≥1
h.lastActive  // string 'YYYY-M-D'，最近一次完成课程的日期
```

规则（`Badges.touch(h)`）：
- 今天已经 touch 过 → 不变
- 昨天 touch 过 → `streak++`
- 否则（断签或首次）→ `streak=1`

调用时机：**每节课 `finish()` 里，和 `h.xp`/`h.done`/`h.lit` 同一批写入**，语义是"完成一节课=今天有效学习一次"，不是"打开页面就算"（避免刷网页凑连续天数）。

---

## 四、`assets/badges.js` 对外接口

```js
Badges.touch(h)              // finish() 里调用一次，更新 streak/lastActive，返回同一个 h
Badges.compute(h, ctx)        // ctx = {stage:'探索'}，返回 9 个徽章的 {key,ic,t,on,hint} 数组
Badges.render(el, list)       // 把 compute() 的结果渲染进 el（两页共用的 .bdg/.disc 结构）
Badges.STAR_LESSONS           // 尖刀课 id 列表，新增尖刀课时要同步这里 + explore-atoms.json 的 star 字段
```

图标用 SVG `<symbol>`（不是 emoji）——`Badges.render()` 内部的 `ensureIcons()` 会在调用页面自动注入一份 `<defs>`（若已存在则跳过），两处页面不需要各自维护图标 svg 标记，这也是这次顺手修的一处不一致：`account.html` 原本是纯 emoji 图标、`learn.html` 是 SVG symbol，两套视觉体系并存；统一后两页视觉风格一致。

`CURRICULUM` 是 `badges.js` 内置的学段结构（当前只有 `探索` 一项，含 3 个站的 id 分组），用于计算"满站"/"学段通关"。**进阶/思辨/启蒙学段上线时，在这里加一项即可**，不需要改 `learn.html`/`account.html` 的徽章逻辑。

---

## 五、插画图层（v1.1，2026-07-23 新增）

每枚徽章在 `compute()` 里新增 `img` 字段（`assets/badges/<key>.png`），`render()` 优先渲染 `<img>`，`onerror` 时调用 `Badges._fallback(img, ic)` 换回原来的 SVG 图标——**图片不存在时视觉不受影响**，两页不用改代码。插画由邱懿武后续配（GitHub Achievements 风格：每枚徽章是独立插画，不是"图标+纯色底"）。规格与 9 张图清单见 `assets/badges/README.md`。

## 六、已知遗留问题

- ~~`account.html` 目前没有"当前查看哪个学段"的概念…~~ **已修复（2026-07-23）**：启蒙层上线后新增 `Badges.bestStage(h)`（挑 `done[]` 里进度占比最高、且已经动过的学段，全新用户默认从 `STAGE_ORDER[0]='启蒙'` 看起），`account.html` 改成 `Badges.compute(h,{stage:Badges.bestStage(h)})`，不再写死 `'探索'`。`learn.html` 本身是分学段的课程地图，继续传当前查看的 `stageKey`，不受影响。新学段上线只需把 key 加进 `STAGE_ORDER` 数组。
- `streak` 用自然日（本地时区）判断"是否连续"，没有处理跨时区/换设备场景（预期用户群体是同一设备本地小朋友，暂不处理，账号云同步上线后可能需要把 `lastActive` 换成服务器时间校准）。
- 证书编号生成/校验机制完全没有设计（`product-master-plan.md` 只写了"唯一编号、可验证"这句话，没有给出算法或 API 形态），留到账号系统正式立项时再设计。

## 关联
| 文件 | 负责 |
|---|---|
| `assets/badges.js` | 徽章体系唯一真源实现 |
| `design/lesson-interaction-standard.md` | 里程碑勋章六种命名出处 |
| `design/course-content-system.md` | 三维徽章（观察/明辨/共处）出处 |
| `design/product-master-plan.md` | 徽章分层→证书、服务端权威发放的产品设想 |
| `design/product-architecture-v2.md` | 未来 `badges`/`profiles` 表结构（服务端化时对接） |
| `design/atoms/explore-atoms.json` | `star` 字段 = 尖刀课清单的权威依据 |
| `scripts/verify-lessons.js` | 校验课程页是否正确接入 `badges.js` |
