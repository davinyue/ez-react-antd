# 补充 PortalLayout 示例应用页面

## 背景

`ez-react-antd` 已新增 `PortalLayout` 门户布局组件，但 `example/`（`npm run dev:example`）中尚未补充对应的演示样例与全屏体验入口，不便于直接交互体验多系统切换、多页签、iframe 脱壳协同、移动端抽屉、受控属性及命令式 `PortalLayoutRef` 能力。

## 目标

在 `ez-react-antd/example/` 中补充完整的 `PortalLayout` 交互式示例页和全屏门户预览页，并接入示例中心菜单、路由与组件概览索引。

## 范围

- 新增 `example/pages/PortalPreviewPage/`（`PortalPreviewPage.tsx`、`PortalPreviewPage.less`、`index.ts`），在独立路由 `/portal-preview` 渲染完整 `100dvh` 的 `PortalLayout`。
- 新增 `example/pages/PortalLayoutPage/`（`PortalLayoutPage.tsx`、`PortalLayoutPage.less`、`index.ts`），在路由 `/layout/portal-layout` 提供能力概览、桌面/平板/移动端视口内嵌预览及全屏体验入口。
- 更新 `example/App/App.tsx` 注册 `/portal-preview` 独立顶层路由与 `/layout/portal-layout` 子路由及菜单项。
- 更新 `example/pages/OverviewPage/OverviewPage.tsx` 补充 `PortalLayout` 概览卡片。

## 非目标

- 不修改 `src/AdminLayout/`、`src/PortalLayout/` 或 `src/index.ts` 组件库源码。
- 不修改 `ez-portal-platform` 仓库文件。

## 关键设计

- **独立全屏路由隔离**：`/portal-preview` 位于 `ExampleShell`（`AdminLayout`）外层，避免 `PortalLayout` 的 `position: fixed` 头部与 `AdminLayout` 冲突；在 `PortalLayoutPage` 中使用可切换宽度的 `<iframe src="/portal-preview" />` 实现桌面/平板/移动端实时预览。
- **真实子应用协同演示**：门户菜单中的 iframe 页签直接加载示例应用的同源业务页（如 `/data/table`、`/form/remote-select`、`/data/remote-tree`、`/feedback`），自然演示子应用 `AdminLayout` 在 iframe 内自动隐藏壳层的效果。
- **全功能覆盖**：在 `renderHome` 首页与头部配置抽屉中集成 Props 实时控制、`PortalLayoutRef` 命令式调用按钮组、权限预设联动及事件回调日志。

## 验收标准

- `example/pages/PortalLayoutPage/` 与 `example/pages/PortalPreviewPage/` 严格遵循同名目录、同名 `.tsx`/`.less` 与 `index.ts` 导出规范，全部为 LF 换行。
- `npm run lint`（`eslint src example`）0 errors。
- `npx tsc -p example/tsconfig.json --noEmit` 0 errors。
- `npx vitest run` 与 `npm run build` 无回归且全部通过。

## 任务清单

### 分析

- [x] 检查 `example/` 目录规范、`App.tsx` 路由、`OverviewPage.tsx` 索引与 `example/tsconfig.json`

### 实施

- [x] 新增 `PortalPreviewPage` 全屏门户交互示例页
- [x] 新增 `PortalLayoutPage` 示例中心展示与多端视口预览页
- [x] 接入 `example/App/App.tsx` 与 `example/pages/OverviewPage/OverviewPage.tsx`

### 验证

- [x] 执行 `npm run lint`、`npx tsc -p example/tsconfig.json --noEmit`、`npx vitest run` 与 `npm run build`
- [x] 检查 `git diff` 与 LF 换行符

### 收尾

- [x] 更新进度并归档需求记录

## 当前进度

- 已完成 `PortalPreviewPage`、`PortalLayoutPage` 编写及 `App.tsx` / `OverviewPage.tsx` 接入：
  - `npx tsc -p example/tsconfig.json --noEmit`：0 errors。
  - `npm run lint`：0 errors。
  - `npx vitest run`：25 个测试文件、256 条用例全部通过。
  - `npm run build`：通过。
  - 所有新增/修改文件均为 LF 换行，未改动 `src/`。

## 风险与阻塞

- 未在实时浏览器进程中手工点验 `npm run dev:example` 页面，执行 `npm run dev:example` 后即可访问 `/layout/portal-layout` 或 `/portal-preview` 进行视觉与交互验收。
