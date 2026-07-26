# 插图流水线 · 配图能力设计

> 目的：把"课程里需要一张插图"这件事，从"AI 临时用 emoji/SVG 凑合"变成一条正规流水线——**AI 留占位槽 + 规划提示词 → 用户配图 → 后台上传 → 页面自动显示真图**。
> 状态：v1（2026-07-24 立）。前端占位约定 + manifest 数据契约本文件定义；后台图片管理 UI 属服务端改动（红线），待用户批准后端工作后再建。

## 一、三段式流程

1. **AI 侧**：碰到插图需求时 →（a）在页面留好一个**占位槽**（图没传时显示带说明的占位态，不破坏离线可玩）；（b）把这个需求登记进 `design/image-manifest.json`，写清位置、用途、尺寸、**生成提示词**。
2. **用户侧**：拿 manifest 里的提示词去文生图工具配图，得到 PNG。
3. **后台侧**：图片管理页读 manifest、列出所有 `status:"needed"` 的槽，用户上传到该槽的 `path`，页面下次加载就自动显示真图（占位态自动消失）。

一句话：**manifest 是这条流水线的中枢**——既是 AI 交给用户的"配图需求清单+提示词"，也是后台管理页的数据源，还是前端判断"这张图传了没"的依据。

## 二、前端占位槽约定（零依赖，复用徽章 `<img onerror>` 兜底）

和 `assets/badges.js` 里"图片不存在时 onerror 回退 SVG"是同一套思路，离线/404 时不塌页。

```html
<figure class="imgslot" data-img="启9-edited-b">
  <img src="assets/course-img/启9-edited-b.png" alt="被 AI 改过的公园照片（少了一个垃圾桶）"
       loading="lazy" onerror="this.closest('.imgslot').classList.add('pending')">
  <figcaption class="ph">🖼️ 配图待上传<small>被改过的公园照片</small></figcaption>
</figure>
```

配套 CSS（放进课程页 `<style>`，或未来抽到共享文件）：
```css
.imgslot{position:relative;border-radius:var(--r-md);overflow:hidden;background:var(--subtle)}
.imgslot img{display:block;width:100%;height:auto}
.imgslot .ph{display:none}
.imgslot.pending img{display:none}
.imgslot.pending{aspect-ratio:4/3;display:grid;place-items:center;border:1.5px dashed var(--line)}
.imgslot.pending .ph{display:grid;place-items:center;gap:4px;font-size:13px;font-weight:700;color:var(--ink-dim);text-align:center}
.imgslot.pending .ph small{font-size:11px;font-weight:600;color:var(--mute)}
```

要点：
- 图**没传**时：`img` 触发 `onerror` → 加 `.pending` → 显示占位说明（带 `alt`/`caption` 让人知道这里该是什么图），页面结构不塌。
- 图**传了**时：`img` 正常加载，占位态永不触发，学生看到真图。
- `data-img` = manifest 里的 `id`，是这个槽的唯一键；`src` 路径 = manifest 里的 `path`（约定放 `assets/course-img/<id>.png`）。
- **占位态本身也可以叠一层 SVG/emoji 兜底图**（打磨阶段 agent 已经画的可区分 SVG/emoji 就放这儿），这样"图没传"时不是干巴巴一行字，而是有个能用的简版，真图传了再升级——渐进增强，不返工。

## 三、manifest 数据契约（`design/image-manifest.json`）

一个数组，每个配图需求一条。既给 AI/用户看提示词，也给后台管理页当列表源。

```json
[
  {
    "id": "启9-edited-b",
    "lesson": "启9",
    "impl": "lesson-editedphoto-v2.html",
    "slot": "step1 找不同·被改过的那张",
    "purpose": "让学生真的能看出'被 AI 改过'的细微痕迹，而不是盲猜。与原图 启9-edited-a 成对，只差一个可发现的细节。",
    "kind": "instructional",
    "aspect": "4:3",
    "size": "800x600",
    "path": "assets/course-img/启9-edited-b.png",
    "prompt": "<按第四节模板生成的完整提示词>",
    "status": "needed"
  }
]
```

字段说明：
- `id`：唯一键，格式 `<课程id>-<语义短名>`，同时是 `data-img` 和文件名。
- `kind`：`instructional`（教学示意图）/ `character`（小博/角色）/ `scene`（情境场景）—— 决定用哪个提示词模板。
- `aspect`/`size`：目标宽高比与像素，前端占位态 `aspect-ratio` 要和它一致，避免上传后跳版。
- `path`：上传目标路径，约定 `assets/course-img/<id>.png`。
- `status`：`needed`（待配）/ `done`（已上传）/ `optional`（锦上添花，不阻塞上线）。后台管理页据此过滤。
- **不写死具体真实人物/机构/新闻**（守"只搬运不发明"+敏感议题中立），提示词里也不得出现真实政客/在世艺术家/真实军事项目等。

## 四、提示词风格模板（保证全站配图是一套视觉体系）

### 模板 A · 教学示意图（`kind:"instructional"`，最常用）
> 扁平矢量插画风格，儿童教育科普用图，主色调品牌蓝(#3b5bdb)搭配少量琥珀(#f5a623)点缀，干净留白、柔和高光、轻微圆角，无文字无水印，[主体内容的具体描述]，构图清晰主体居中，浅色背景，风格统一简洁如现代教育App配图，[宽高比]

方括号内容按需替换。示例（启9 被改过的公园照片）：
> ...，一张阳光下的城市公园照片风格插画，长椅、树木、步道，画面里**没有**垃圾桶（与原图差别仅在此），扁平写实之间，4:3

### 模板 B · 小博/角色图（`kind:"character"`，复用徽章体系已定模板）
见 `assets/badges/README.md` 的固定提示词模板（猫头鹰造型小博、青蓝圆框眼镜、琥珀眼、Q版、异形勋章轮廓…）。角色出镜的课程插图沿用该模板，只换场景/动作方括号。

### 模板 D · 课程卡缩略图（`kind:"card"`，learn.html 课程地图每张课程卡）
每节课在课程地图上有一张卡，卡左上角是一个 **56×56 正方形缩略图槽**（`assets/course-img/card-<课程id>.png`，如 `card-探6.png`）。图没传时露出该课的自绘图标。要求所有卡缩略图是**同一套视觉体系**（像一组App图标），一眼扫过去统一又能区分主题。
> 正方形图标式扁平插画，1:1 构图主体居中占满，儿童教育科普风，主色调品牌蓝(#3b5bdb)为主、少量琥珀(#f5a623)点缀，干净简洁、轻微圆角、柔和高光，**无文字无水印**，[本课主题的一个核心意象]，浅色或该学段色的淡色底，风格统一如一组成套App图标，256×256

- 方括号=本课最核心的一个具象意象（一课一物，别堆砌）。例：探6偏见=一红一绿两个苹果、探9假信息=放大镜照出破绽、进7大语言模型=一叠书+对话气泡、思1工作替代=机器人与人握手/并肩、启3会看=一只眼睛+像素格。
- 学段色淡底可选：启蒙绿/探索琥珀/进阶蓝/思辨紫，让四个学段的卡在视觉上分族，但主体意象仍是品牌蓝。
- 尺寸 256×256（卡里按 56px 显示，够缩不糊）；透明或纯色底均可（槽有该学段淡色兜底）。
- 敏感议题课（思4/6/17/20/21）的卡图走**中立抽象意象**，不出现真实人物/机构/武器/事件。

### 模板 C · 情境场景图（`kind:"scene"`，思辨层议题场景等）
> 扁平矢量插画，中立客观的概念示意，主色品牌蓝，无文字，[抽象化的场景描述]，**不出现任何真实人物肖像、真实品牌标志、真实地标或可辨识的真实事件**，构图简洁，浅背景，教育科普风格，[宽高比]

敏感议题（监控/自主武器/历史/艺术）必须走模板 C，且方括号描述保持抽象。

## 五、后台图片管理（服务端，待批准后建）

> ⚠️ 触碰后端红线（改 `server.js`），**须用户先批准后端改动 + 审查 server.js 后再建**。此处只记设计，不落地。

设想：
- 一个管理页读 `design/image-manifest.json`，表格列出所有 `status:"needed"` 的槽（缩略 slot 说明 + 提示词一键复制 + 上传按钮）。
- 上传：把 PNG 存到该槽的 `path`（`assets/course-img/<id>.png`），并把 manifest 里该条 `status` 改成 `done`。
- 前端无需改动：下次加载该课，`img` 命中真图、占位态自动消失。
- 可选：上传时校验宽高比与 `aspect` 一致，防跳版。

在后台没上线前，**流水线的前三步（留槽→登记manifest→给提示词）依然完全可用**，用户手动把配好的图放进 `assets/course-img/` 同样生效——后台只是把"手动放文件"升级成"网页点上传"。

## 关联
| 文件 | 负责 |
|---|---|
| `design/image-manifest.json` | 所有配图需求的单一清单（AI登记、用户取提示词、后台读列表） |
| `assets/course-img/` | 上传的课程插图落地目录（约定 `<id>.png`） |
| `assets/badges/README.md` | 角色/徽章类提示词模板（本文件模板B复用它） |
| `design/course-page-sop.md` | 课程页标准（占位槽约定应在下一轮并入其契约清单） |
| `server.js` | 后台图片管理 API（未建，红线待批准） |
