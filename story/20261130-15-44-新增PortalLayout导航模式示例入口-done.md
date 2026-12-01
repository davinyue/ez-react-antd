# 新增 PortalLayout 导航模式示例入口

## 背景

`ez-react-antd` 的 `npm run dev:example` 当前默认使用 `AdminLayout` 作为示例中心的主菜单导航壳，虽然已有 `/portal-preview` 预览页，但仅包含部分演示菜单，无法直接以 `PortalLayout` 作为整个示例中心的主导航壳来浏览全部组件示例页。

## 目标

在不破坏现有 `npm run dev:example`（默认 `AdminLayout` 导航壳）的前提下，支持在示例中心内直接切换为 `PortalLayout` 全量主菜单导航壳（含 `?shell=portal|admin` 与按钮一键切换），覆盖示例中心全部组件页面。

## 范围

- 升级 `example/pages/PortalPreviewPage/` 为完整的 `PortalLayout` 示例主导航壳，纳入全部 12+ 个组件示例页面（分 3 个业务系统），并支持 URL `menuId`/`menuParam` 同步、首页工作台直达、实时配置与事件日志，以及切换到 `AdminLayout` 外壳入口。
- 更新 `example/App/App.tsx`，支持依据 URL 参数 `?shell=portal|admin`、`sessionStorage` 与运行时切换状态选择 `PortalLayout` 或 `AdminLayout` 主导航壳，并严格防 iframe 递归套壳。
- 更新 `example/pages/PortalLayoutPage/PortalLayoutPage.tsx`，补充一键切换外壳入口，并在已处于 iframe 内部时优化嵌套提示。

## 非目标

- 不新增独立的 `dev:example:portal` npm 脚本（统一使用 `npm run dev:example` 并通过运行时切换）。
- 不修改 `src/AdminLayout/`、`src/PortalLayout/` 或 `src/index.ts` 组件库源码。
- 不修改 `ez-portal-platform` 仓库文件。

## 关键设计

- **双模式零重复维护**：`PortalPreviewPage` 同时承担全量 `PortalLayout` 主导航壳与 `/portal-preview` 预览页职责（通过 `mode: 'shell' | 'preview'` 区分顶部操作、默认持久化策略与 URL 同步行为）。
- **防 iframe 递归套壳**：当 `window.parent !== window` 且访问普通业务示例页路由（非 `/portal-preview`）时，`App.tsx` 强制走 `ExampleShell`（其内部 `AdminLayout` 自动脱壳仅渲染子页内容），确保在 `PortalLayout` 导航壳下通过 iframe 打开任意示例页都不会发生递归嵌套。
- **双壳一键切换**：两套导航外壳均在顶部/用户菜单提供切换入口（写入 `sessionStorage` 与路由状态），并支持 `/?shell=portal` / `/?shell=admin` 直达。

## 验收标准

- `npm run dev:example` 默认以 `AdminLayout` 启动，可一键切换为覆盖全部示例页面的 `PortalLayout` 主导航壳并可随时切回。
- 在 `PortalLayout` 导航壳下打开任意示例页面不出现嵌套壳层。
- `npx tsc -p example/tsconfig.json --noEmit`、`npm run lint` 全部通过。
- 所有改动文件统一为 LF 换行，`package.json` 与 `src/` 零多余改动。

## 任务清单

### 分析

- [x] 梳理 `example/App/App.tsx`、`PortalPreviewPage`、`PortalLayoutPage` 路由与状态配置

### 实施

- [x] 升级 `PortalPreviewPage` 覆盖全部示例页面并支持 `shell` / `preview` 双模式与 URL 同步
- [x] 更新 `App.tsx` 实现 `AdminLayout` / `PortalLayout` 双导航壳路由切换与防 iframe 递归脱壳
- [x] 更新 `PortalLayoutPage.tsx` 补充切换主外壳入口与防嵌套提示
- [x] 按用户要求移除独立的 `dev:example:portal` 脚本与 `VITE_EXAMPLE_SHELL` 分支
- [x] 在首屏默认系统与首页工作台补充 `openType: 'window'` 新标签打开菜单示例

### 验证

- [x] 执行 `npx tsc -p example/tsconfig.json --noEmit` 与 `npm run lint`
- [x] 核查 `git status`、`package.json` 还原与 LF 换行符

### 收尾

- [x] 更新当前进度并归档需求记录

## 当前进度

- 已完成 `PortalLayout` 全量导航壳与双壳一键切换改造，并移除 `dev:example:portal` 独立脚本：
  - `npx tsc -p example/tsconfig.json --noEmit`：0 errors。
  - `npm run lint`：0 errors。
  - `package.json` 保持无改动，所有改动文件均为 LF 换行。

## 风险与阻塞

- 未在实时浏览器中手工点验 `npm run dev:example` 运行态交互，可直接启动后点击右上角按钮或访问 `/?shell=portal` 验证双壳切换体验。
