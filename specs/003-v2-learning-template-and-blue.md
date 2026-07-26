# 003: v2 学习模式样板 + 全站统一蓝

## 要什么
把 `lesson-hallucination-v2.html`（双栏"学习模式样板"）升级为**全站课程的唯一模板**，并统一全站主色为蓝。所有探索层课程逐步迁到此模板。

**A. v2 模板 4 条布局改进**（本轮全做）
1. 移动端**不藏 Copilot**：`.stage .ask` 改为手机浮动「问小博」按钮 + 底部弹层，绝不 `display:none`。
2. **充实开场面板**：step0 加「本节 3 拍你会…」预告 + 放大小博，消除 460px 留白。
3. **合并双进度 + 拍条标名**：去掉顶部冗余进度条，顶部只留面包屑 + 退出；工作区拍条加步名（开场/猜词/确定度/判断/收获）。
4. **语音标签明确化**：「语音开」歧义 → 换成带状态点的「语音·开/关」切换，图标随状态变。

**B. 全站统一蓝（设计系统）**
- canonical 蓝：`--blue-50:#eef2fd --blue-100:#dce3fb --blue-200:#bccbf6 --blue-500:#4a63dd --blue-600:#3b5bdb --blue-700:#2846b0`；`--brand=--blue-600`。
- 门户页（blueprint / content-matrix / topic-bank / course-rubric / overview 等）把 `--brand:#ff5f1f` 橙 → 蓝；gen1 紫色课（survey 等）主色也归蓝。
- 橙 `#ff5f1f` **降级为强调色**，仅用于 ⭐差异化尖刀 / 关键高亮，不再做主品牌色。

**C. 课程迁移/新建清单**（**范围已扩大**：原定 4 门，实际探索层 14 节全部完成，见下方状态）
- 迁 探6·偏心（认苹果训练器）→ v2 双栏 ✅
- 迁 探9·假信息（当小侦探）→ v2 双栏 ✅
- 新建 探3·训练分类器（懂原理核心·训练器）✅
- 新建 探4·学习循环（准确率爬升）✅
- 新建 探1/2/5/7/10/12/13/14（探索层其余 8 节）✅
- 每门课仍须过 spec 001 的 11 关 rubric。

**D. 追加决策（本 spec 原定范围之外，运行中确认）**
- `finish()` 增加三维素养计数契约：`h.lit={原,判,用}`，`account.html` 消费渲染素养环。已全站 14 节统一落地，写入 `templates/lesson-v2.template.html` 固定区。
- 桌面端 `.shell` 宽度 1000px→**1080px**（原 1000px 偏窄，工作区呼吸感不足），全站 14 节 + 模板统一调整。
- 产出 canonical 模板文件 `templates/lesson-v2.template.html` + 操作手册 `design/course-page-sop.md`，取代"复制任意已上线课程文件"的做法。

## 不做什么
- 不改后端（TTS 已用 `/api/tts`，本 spec 不动 server.js）。
- 不在本轮把全部 66 选题迁完——只做上列 4 门 + 模板。
- 不删 gen1 单栏课文件，迁移完成后再决定归档（避免误删）。
- 不引入前端框架/构建（保持零依赖）。

## 验收清单
**模板（探8 v2 参照物 → 已固化为 `templates/lesson-v2.template.html`）**
- [x] 手机（<900px）「问小博」可用（浮动按钮 + 弹层），非隐藏。
- [x] step0 开场有 3 拍预告，无大片留白。
- [x] 仅一套进度（拍条带步名）；顶部无冗余进度条。
- [x] 语音按钮状态一眼可辨（开/关 + 图标随变）。
- [x] node 语法校验通过（14 节全部逐一过）；桌面断点已扫（1080px）。手机视觉断点**仍待人眼核验**（Chrome 扩展本会话未连）。

**统一蓝**
- [x] 门户页（blueprint/content-matrix/topic-bank/course-rubric/architecture/stages/project-plan）无残留 `#ff5f1f` 作主色。
- [x] 全站主按钮/链接/hero 主色为蓝，观感一致。

**迁移/新建的每门课（14/14 已完成）**
- [x] 探1–探14 全部与探8 v2 同构（讲台/工作区/拍条/收获页）。
- [x] 过 spec 001 的 11 关（逐节建造时对照，未做交叉复核抽检）。
- [x] 全部接入 home.html / learn.html / topic-bank.html 三处入口。
- [x] 探索层 14 节反表进 `design/atoms/explore-atoms.json`。

## 实现约束
- 起手复制升级后的探8 v2 为模板，替换各课的可拨弄交互与文案。
- 组件只用白名单；纯静态零依赖。
- 蓝 token 收敛到各页 `:root`，跨页取值一致（暂无共享 CSS 文件，逐页对齐）。

## 状态
done（2026-07-23）— 范围从 4 门扩大到探索层全 14 节，全部完成并接入；canonical 模板 + SOP 文档已产出（`templates/lesson-v2.template.html` + `design/course-page-sop.md`）。遗留：手机视觉人眼核验、rubric 交叉复核抽检、共享 CSS 抽取评估（见 SOP 文档「已知遗留问题」）。
