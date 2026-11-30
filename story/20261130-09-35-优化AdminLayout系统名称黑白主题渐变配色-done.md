# 优化 AdminLayout 系统名称黑白主题渐变配色

## 背景

`AdminLayout` 的系统名称 `.admin_layout_logo_txt` 与移动端 `.admin_layout_mobile_brand_txt` 原先使用单一固定渐变 `linear-gradient(to right, #06bed8, #f305a4)`，在暗色侧边栏 `#001d39` 下中段发灰对比度低、与默认橙红图标色温冲突，且未针对亮/暗主题区分明度。

## 目标

- 按「方案 1（极简银白冰蓝 / 深海靛蓝）」适配 `AdminLayout` 黑白模式切换与移动端白底顶栏。
- 补充 `letter-spacing: 0.5px` 改善英文标题字距观感。
- 保持组件行为、测试与构建产物正常通过。

## 范围

- 修改 `src/AdminLayout/index.less` 中 `.admin_layout_logo_txt`、`.ant-layout-sider-dark .admin_layout_logo_txt` 与 `.admin_layout_mobile_brand_txt` 样式。

## 非目标

- 不修改 `AdminLayout` 组件逻辑、Props 接口及其他组件样式。

## 关键设计

- 亮色侧边栏与移动端白底顶栏使用深色渐变 `linear-gradient(90deg, #0f172a 0%, #1d4ed8 100%)`。
- 暗色侧边栏（`.ant-layout-sider-dark`）覆盖为高明度冷白冰蓝渐变 `linear-gradient(90deg, #ffffff 0%, #dbeafe 55%, #7dd3fc 100%)`，使用 `background-image` 并显式声明 `background-clip: text` / `-webkit-background-clip: text`，防止 `background` 简写重置裁切属性。

## 验收标准

- `src/AdminLayout/index.less` 变更精准且为 LF 换行。
- `AdminLayout` 相关单元测试及 `npm run build` 全部通过。

## 任务清单

### 分析

- [x] 确认 `AdminLayout` 亮色、暗色及移动端标题样式选择器

### 实施

- [x] 更新 `src/AdminLayout/index.less` 双主题渐变与字距

### 验证

- [x] 运行 `AdminLayout` 单测、`npm run build` 与 LF 检查

### 收尾

- [x] 更新进度并重命名需求记录为 `-done.md`

## 当前进度

已全部完成并验收通过：

- `npm test -- --run src/AdminLayout`：5 个测试文件、53 个测试用例全部通过。
- `npm run build`（含 `eslint src example`、`tsc`、`vite build`）：通过（3.14s）。
- 已确认 `src/AdminLayout/index.less` 与需求记录均为 LF 换行。

## 风险与阻塞

- 无。
