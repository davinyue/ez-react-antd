# 优化 PortalLayout 侧栏菜单缩进与左右对齐

## 背景

`PortalLayout` 侧边栏一级菜单图标左侧总距达到 `42px`（容器 `10px` + 菜单项 `margin: 8px` + AntD `Menu` 默认 `inlineIndent: 24px`），显著大于上方品牌区（`18px`）与系统切换卡片蓝点（`33px`），视觉偏右且浪费菜单宽度；同时 `margin: 4px 8px` 与 AntD `width: calc(100% - 8px)` 存在左右不对称。

## 目标

- 调整菜单容器内边距、菜单项水平外边距与 `inlineIndent`，使菜单外框与系统切换卡片（`18px`）左右齐平，一级菜单图标（`32px`）与上方发光蓝点（`33px`）垂直对齐，二级菜单缩进更紧凑（`46px`）。
- 保持收起态侧边栏与 `AdminLayout` 不受影响。

## 范围

- `src/PortalLayout/SiderMenu/SiderMenu.tsx`
- `src/PortalLayout/SiderMenu/SiderMenu.less`
- `src/PortalLayout/PortalLayout.less`

## 非目标

- 不修改 `AdminLayout` 与其他组件。

## 关键设计

- `SiderMenu.tsx` 为 `<Menu>` 增加 `inlineIndent={14}`。
- `SiderMenu.less` 中暗/亮色主题菜单项 `margin` 统一改为 `4px`，与 AntD `width: calc(100% - 8px)` 一致。
- `PortalLayout.less` 中 `.portal_layout_menu_container` 调整为 `padding: 4px 14px 10px`（收起态 `.ant-layout-sider-collapsed` 仍保留 `padding: 0 10px 10px`）。

## 验收标准

- 一级菜单外框距左右边缘均为 `18px`，图标距左边缘 `32px`，二级菜单缩进合理且收起态正常。
- `npx vitest run src/PortalLayout`、`npm run build` 通过，改动文件均为 LF 换行。

## 任务清单

### 分析

- [x] 核查侧栏菜单左侧 `42px` 边距组成与 AntD v6 `Menu` `itemWidth` / `inlineIndent` 计算规则

### 实施

- [x] 调整 `SiderMenu.tsx`、`SiderMenu.less` 与 `PortalLayout.less` 缩进与边距

### 验证

- [x] 运行 `npx vitest run src/PortalLayout`、`npm run build` 与 LF 检查

### 收尾

- [x] 更新进度并归档需求记录

## 当前进度

已全部完成并验证通过：
- `npx vitest run src/PortalLayout`：9 个测试文件、84 条用例全部通过。
- `npm run build`（含 `eslint src example`、`tsc`、`vite build`）：通过（3.54s）。
- 改动文件均为 LF 换行。

## 风险与阻塞

- 无。
