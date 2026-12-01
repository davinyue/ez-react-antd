# 新增 PortalLayout 门户布局组件

## 背景

`ez-portal-platform-fe` 中的 `MenuNav` 组件承载了多业务系统切换、多页签保活、Iframe 容错加载、页签悬浮操作、亮暗主题切换、移动端抽屉导航等门户外壳能力，但与业务数据流（Redux/`ez-saga`、`SysConfig`、`session`、`Welcome` 首页、安全中心）高度耦合，无法直接复用于其他门户项目。同时需要保持 `ez-react-antd` 现有 `AdminLayout`（单应用路由布局壳）不受影响。

## 目标

在 `ez-react-antd` 中独立新增 `PortalLayout` 组件，基于 `MenuNav` 重构为高内聚、去业务化、函数式 TypeScript 组件，通过完善的 Props、事件回调、插槽与 Ref 命令式 API 满足调用方的门户布局集成需求。

## 范围

- 在 `ez-react-antd/src/PortalLayout/` 下新建 `PortalLayout` 主组件及子组件：`HeaderMenu`、`SiderMenu`、`TopTabBar`、`IframeContainer`、`TabActionFloat`。
- 实现配套类型定义、常量及工具函数：`menuUtils`、`renderPortalIcon`、`tabPersistence`、`clipboard`。
- 使用独立 CSS 命名空间（`.portal_layout*` / `.portal_*`）编写 Less 样式，适配 Ant Design v6 DOM 结构并避免与 `AdminLayout` 冲突。
- 在 `ez-react-antd/src/index.ts` 导出 `PortalLayout`、配套子组件、核心工具函数及全部公共类型。
- 编写覆盖核心工具函数、各子组件及 `PortalLayout` 交互的单元测试，并通过 lint、type-check、test 与 build。

## 非目标

- 不修改 `ez-react-antd/src/AdminLayout/` 任何文件。
- 不修改 `ez-portal-platform-fe` 业务代码。
- 不引入新的第三方运行时依赖，不将业务数据请求、Redux、`Welcome` 面板或安全中心逻辑写入组件库。
- 按用户明确要求，不做 URL 协议安全白名单限制。

## 关键设计

- **独立命名空间与 AntD v6 适配**：组件目录与样式文件严格遵循同名文件夹与同名 Less 约定，所有类名以 `portal_layout*` / `portal_*` 为前缀，与 `AdminLayout` 零冲突；`.portal_layout_tabs` 与 `.portal_layout_system_select` 适配 `antd@6.7.2` 的 `.ant-tabs-body-holder > .ant-tabs-body > .ant-tabs-content` 高度链与 `variant="borderless"` / `.ant-select-content` / `.ant-select-suffix` 结构。
- **规范化菜单与页签模型**：定义 `PortalMenuItem` 与 `PortalTabItem`，支持 `children`、`visible`、`openType`（`iframe`/`window`/`custom`，大小写兼容）、`type`（`menu`/`group`/`business`，大小写兼容）、`menuParam`、`permission`/`role`，`icon` 支持 `ReactNode` 或 `IconShow` 字符串；树索引自动推导 `parentMap` 与 `topMenuMap`，空分组/业务模块自动隐藏。
- **完整可控与扩展能力**：
  - 受控/非受控：`theme`/`defaultTheme`/`onThemeChange`、`collapsed`/`defaultCollapsed`/`onCollapsedChange`（含响应式断点变化回调）、`activeSystemId`/`defaultActiveSystemId`/`onSystemChange`（动态 `menus` 失效时自动回退有效系统）。
  - 门户功能开关：`enableSystemSwitch`、`showThemeSwitch`、`showTopTabBar`、`showTabActionFloat`、`showHomeTab`、`persistTabs`/`persistenceKey`/`restorePersistedTabs`（空菜单不误清缓存）、`ready`（异步菜单就绪水合）。
  - 插槽与自定义钩子：`appName`、`appIcon`、`headerExtra`、`userMenuItems`、`siderExtra`、`siderFooter`、`headerLeftExtra`、`headerRightRender`、`homeTab`（支持 `closable`）、`renderHome`、`renderTabContent`、`resolveMenuUrl`、`getTabShareLink`、`checkMenuPermission`。
  - 事件：`onMenuClick`、`onTabChange`、`onTabOpen`、`onTabClose`、`onTabRefresh`、`onTabsChange`、`onIframeLoad`、`onCopyLink`、`onLogoClick`、`onLogout`、`onUserMenuClick`。
  - 命令式 `PortalLayoutRef`：`openMenu`、`openTab`、`activateTab`、`closeTab`、`closeOtherTabs`、`closeAllTabs`、`refreshTab`、`setActiveSystem`、`setCollapsed`、`setTheme`、`getTabs`、`getActiveTabKey`（通过 `useLayoutEffect` 同步最新引用，支持同 tick 连续调用）。

## 验收标准

- `AdminLayout` 目录零改动。
- `PortalLayout` 及其 5 个子组件均符合同名目录、同名主文件、同名 Less、统一 `index.ts` 导出规范，且文件换行符统一为 LF。
- `PortalLayout` 及相关子组件、工具函数、类型已从 `src/index.ts` 正确导出。
- 单元测试覆盖 `utils`、5 个子组件及 `PortalLayout` 主流程及回归边界，全部通过。
- `npx vitest run`、`npm run lint`、`npm run type-check`、`npm run build` 全部通过，且完成独立代码评审并修复实质问题。

## 任务清单

### 分析

- [x] 探索 `MenuNav` 源码、样式、测试及行为边界
- [x] 确认 `ez-react-antd` 构建、ESLint、TypeScript、测试及组件规范
- [x] 设计 `PortalLayout` 数据模型、Props/事件/插槽/Ref API 与样式隔离方案

### 实施

- [x] 实现 `types.ts`、`constants.ts` 与 `utils/` 工具函数
- [x] 实现 `HeaderMenu`、`SiderMenu`、`TopTabBar`、`IframeContainer`、`TabActionFloat` 子组件及样式
- [x] 实现 `PortalLayout` 主组件、样式与 `src/index.ts` 导出

### 验证

- [x] 编写并运行 `PortalLayout` 及其子组件/工具函数单元测试
- [x] 执行独立代码评审并修复实质性问题（含 AntD v6 样式兼容、动态菜单回退、Ref 同步、`#hash` URL 保留、拖拽窗体事件清理等）
- [x] 运行 `npx vitest run`、`npm run lint`、`npm run type-check`、`npm run build` 并检查 `git diff` 与 LF 换行符

### 收尾

- [x] 更新当前进度、风险与阻塞并归档需求记录

## 当前进度

- 已完成全部开发、独立代码评审修复、单元测试与构建验证：
  - `npx vitest run src/PortalLayout`：9 个测试文件、83 条用例全部通过。
  - `npx vitest run`：25 个测试文件、256 条用例全部通过（无回归）。
  - `npm run lint`：0 errors。
  - `npm run type-check`：0 errors。
  - `npm run build`：构建与类型声明生成通过。
  - `git status` 确认 `src/AdminLayout/` 零修改，所有新增/修改文件均为 LF 换行。

## 风险与阻塞

- 当前测试基于 jsdom 单元测试与 `antd@6.7.2` DOM/样式源码核查完成，建议后续接入实际页面后在真实浏览器中对桌面端深/浅主题、iframe 全高渲染、自定义首页滚动及移动端抽屉交互做一次视觉走查。
- 按用户要求未启用 URL 协议白名单校验，调用方若接入不可信菜单 URL 来源需自行在业务侧或 `resolveMenuUrl` 中过滤。
