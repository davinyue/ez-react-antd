# 优化 PortalLayout 系统切换下拉间距与聚焦样式

## 背景

在方案 4 落地后的实际预览中，系统切换器下拉弹层存在选项过于紧凑、下拉框因位于蓝点右侧而宽度偏窄且未与卡片左对齐、聚焦时出现嵌套蓝色内框、展开时选中文字因 AntD v6 默认 `opacity: 0.25` 发灰等问题。

## 目标

- 增大系统切换下拉弹层与选项内边距及行间留白（同时覆盖暗色与亮色主题）。
- 使用 AntD v6 `Select` 的 `prefix` 承载发光蓝点，使触发区铺满整张切换卡片、弹层与卡片等宽对齐，并消除内层聚焦蓝框。
- 修正展开态选中文字过暗的问题。

## 范围

- `src/PortalLayout/PortalLayout.tsx`
- `src/PortalLayout/PortalLayout.less`

## 非目标

- 不修改 `AdminLayout` 与其他组件。

## 关键设计

- 多系统 `<Select>` 使用 `prefix={<span className="portal_layout_system_dot" aria-hidden="true" />}`、设置 `listItemHeight={44}`，并始终附加 `portal_layout_select_dropdown`（暗色模式叠加 `portal_layout_select_dropdown_dark`）。
- 切换卡片 `.portal_layout_system` 在展开态由内部 `.portal_layout_system_select` / `.portal_layout_system_static` 统一承载 `10px 14px` 内边距；移除 `.ant-select` 自身聚焦 outline，改为 `.portal_layout_system:focus-within` 柔和边框高亮。
- `.portal_layout_select_dropdown` 统一设置 `padding: 8px`、`border-radius: 12px` 与选项 `padding: 10px 14px`、`min-height: 40px`、`margin: 2px 0`、`border-radius: 8px`。

## 验收标准

- 系统切换下拉弹层与卡片等宽对齐、选项舒展清晰，暗/亮色主题下均无内层蓝框与文字发灰。
- `npx vitest run src/PortalLayout`、`npm run build` 全部通过，改动文件均为 LF 换行。

## 任务清单

### 分析

- [x] 核查 AntD v6 `Select` `prefix` 属性及 `dropdown.js` / `select-input.js` 默认样式规则

### 实施

- [x] 调整 `PortalLayout.tsx` 中系统切换器 `Select` 的 `prefix`、`classNames.popup.root` 与 `listItemHeight`
- [x] 更新 `PortalLayout.less` 切换卡片聚焦态、展开态透明度及亮/暗下拉弹层留白样式

### 验证

- [x] 运行 `npx vitest run src/PortalLayout`、`npm run build` 与 LF 检查

### 收尾

- [x] 更新进度并归档需求记录

## 当前进度

已全部完成并验证通过：
- `npx vitest run src/PortalLayout`：9 个测试文件、84 条用例全部通过。
- `npm run build`（含 `eslint src example`、`tsc`、`vite build`）：通过（3.05s）。
- 改动文件均为 LF 换行。

## 风险与阻塞

- 无。
