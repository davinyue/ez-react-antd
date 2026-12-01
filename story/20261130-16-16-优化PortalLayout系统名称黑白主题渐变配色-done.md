# 优化 PortalLayout 系统名称黑白主题渐变配色

## 背景

`PortalLayout` 的系统名称 `.portal_layout_logo_txt` 原先在暗色与亮色主题下仅使用纯色 `#ffffff` / `#111827`，缺少层次感，且与已优化为黑白双主题渐变的 `AdminLayout` 系统名称视觉风格不统一。

## 目标

- 按「方案 2（银白冰蓝 / 深海靛蓝）」适配 `PortalLayout` 暗色与亮色侧边栏系统名称渐变配色，与 `AdminLayout` 视觉体系统一。
- 通过 CSS 变量 `--portal-logo-gradient` 维护双主题渐变，兼顾外部自定义能力。
- 保持 `PortalLayout` 组件逻辑、Props、`AdminLayout` 文件不变，测试与构建全部通过。

## 范围

- 修改 `ez-react-antd/src/PortalLayout/PortalLayout.less` 中 `--portal-logo-gradient`、`.portal_layout_logo_txt` 与 `.portal_layout_theme_light` 相关样式。

## 非目标

- 不修改 `PortalLayout` 组件逻辑与 Props。
- 不修改 `AdminLayout` 或其他组件样式。

## 关键设计

- 暗色侧边栏（`.portal_layout_box` 默认）设置 `--portal-logo-gradient: linear-gradient(90deg, #ffffff 0%, #dbeafe 55%, #7dd3fc 100%)`。
- 亮色侧边栏（`.portal_layout_theme_light`）覆盖 `--portal-logo-gradient: linear-gradient(90deg, #0f172a 0%, #1d4ed8 100%)`，移除原有 `.portal_layout_logo_txt { color: #111827; }` 避免覆盖 `color: transparent`。
- `.portal_layout_logo_txt` 使用 `display: inline-block`、`max-width: 100%`、`background-image: var(--portal-logo-gradient)`、`background-clip: text`、`-webkit-background-clip: text` 与 `color: transparent`，确保短标题完整展现整段渐变且不因 `background` 简写重置裁切属性。

## 验收标准

- `src/PortalLayout/PortalLayout.less` 修改精准且为 LF 换行。
- `npx vitest run src/PortalLayout` 与 `npm run build` 全部通过。

## 任务清单

### 分析

- [x] 确认 `PortalLayout.less` 暗色与亮色系统名称选择器及 `AdminLayout` 同款配色方案

### 实施

- [x] 更新 `src/PortalLayout/PortalLayout.less` 亮暗双主题渐变样式

### 验证

- [x] 执行 `npx vitest run src/PortalLayout`、`npm run build` 与 LF 换行检查

### 收尾

- [x] 更新进度并归档需求记录

## 当前进度

已全部完成并验证通过：
- `npx vitest run src/PortalLayout`：9 个测试文件、83 条用例全部通过。
- `npm run build`（含 `eslint src example`、`tsc`、`vite build`）：通过（3.22s），且确认 `dist/index.css` 中已正确编译亮暗两套 `--portal-logo-gradient`。
- 已确认 `src/PortalLayout/PortalLayout.less` 与需求记录均为 LF 换行。

## 风险与阻塞

- 无。
