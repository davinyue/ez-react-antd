# 移除 PortalLayout 侧栏英文标题并采用方案四布局

## 背景

`PortalLayout` 侧边栏原有的 `CURRENT SYSTEM` 与 `PLATFORM` 两处英文标题信息价值低、在中文界面中产生语种割裂；直接移除后需补足系统切换器视觉锚点与菜单树顶部层级节奏。

## 目标

- 彻底移除 `CURRENT SYSTEM`、`PLATFORM` 渲染节点、默认常量以及 `systemSectionLabel`、`menuSectionLabel` 参数（不允许通过参数重新开启）。
- 按方案 4 优化侧边栏视觉：展开态系统切换器采用「发光蓝点 + 单行切换条」（与收起态蓝点统一），菜单区采用紧凑留白并增强一级分组标题字重与对比度。
- 保持 `AdminLayout` 零改动，所有单测、lint、type-check 与构建通过。

## 范围

- `src/PortalLayout/constants.ts`
- `src/PortalLayout/types.ts`
- `src/PortalLayout/PortalLayout.tsx`
- `src/PortalLayout/PortalLayout.less`
- `src/PortalLayout/SiderMenu/SiderMenu.less`
- `src/PortalLayout/PortalLayout.test.tsx`

## 非目标

- 不修改 `src/AdminLayout/` 任何文件。
- 不新增额外菜单搜索或多余配置项。

## 关键设计

- 展开态 `.portal_layout_system` 内增加 `.portal_layout_system_row`（Flex 横排：`.portal_layout_system_dot` + `flex: 1; min-width: 0` 的 `Select` 或 `.portal_layout_system_title`），收紧为单行卡片（`padding: 8px 12px; border-radius: 12px`）。
- 菜单容器 `.portal_layout_menu_container` 顶部保留 `4px` 留白（配合切换器底部 `12px` 留白共 `16px` 呼吸间距）。
- 一级菜单与分组标题（`.portal_sider_menu_* > .ant-menu-submenu > .ant-menu-submenu-title`、`.portal_sider_menu_* > .ant-menu-item`）提升至 `font-weight: 600` 并微调明度对比，使一级分组自然成为导航层级起点。

## 验收标准

- `PortalLayoutProps` 不再包含 `systemSectionLabel` / `menuSectionLabel`，DOM 不再渲染 `CURRENT SYSTEM` / `PLATFORM`。
- 展开态与收起态系统切换器均展示 `.portal_layout_system_dot`，单系统与多系统切换正常。
- `npx vitest run src/PortalLayout`、`npx tsc -p example/tsconfig.json --noEmit`、`npm run build` 全部通过，且文件均为 LF 换行。

## 任务清单

### 分析

- [x] 核查仓库中所有 `systemSectionLabel`、`menuSectionLabel` 及对应常量与样式引用

### 实施

- [x] 移除常量、类型定义、DOM 渲染及废弃 Less 规则
- [x] 实现方案 4 单行光点系统切换条与一级分组字重增强

### 验证

- [x] 更新单元测试并执行 `vitest`、`tsc`（含 example）、`lint` 与 `build`
- [x] 检查 LF 换行符与 `git diff`

### 收尾

- [x] 更新进度并归档需求记录

## 当前进度

已全部完成并验证通过：
- `npx vitest run src/PortalLayout`：9 个测试文件、84 条用例全部通过。
- `npx tsc -p example/tsconfig.json --noEmit`：0 errors。
- `npm run build`（含 `eslint src example`、`tsc`、`vite build`）：通过（3.41s）。
- 确认生产代码与示例代码中已无 `systemSectionLabel` / `menuSectionLabel` / `CURRENT SYSTEM` / `PLATFORM` 残留，全部改动文件均为 LF 换行。

## 风险与阻塞

- 无。
