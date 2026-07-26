# 课程插图落地目录

配图流水线的图片资源目录，配套 `design/image-pipeline.md`（机制）+ `design/image-manifest.json`（需求清单）。

- 文件名严格用 manifest 里的 `id`：`<id>.png`（如 `启9-edited-b.png`）。
- 前端占位槽 `<img src="assets/course-img/<id>.png" onerror=...>`：图没传时优雅显示占位说明，传了自动显示，不破坏离线。
- 上传（手动或后台）：把配好的 PNG 放进本目录、文件名对上 id 即生效，并把 manifest 里该条 `status` 改成 `done`。
- 尺寸对齐 manifest 的 `aspect`/`size`，避免上传后跳版。
