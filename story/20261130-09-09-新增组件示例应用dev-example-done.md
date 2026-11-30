# 新增组件示例应用（dev:example）

## 背景

`ez-react-antd` 现已包含 20 余个业务组件、响应式 Hook、权限控制工具及高阶组件，但目前仅具备少量 Storybook Story（3 个组件），缺少类似 `ez-saga` 的轻量独立 `example/` 演示工程，无法通过单条命令快速启动并集中体验全部组件。

## 目标

- 在 `ez-react-antd/package.json` 中新增 `"dev:example": "cd example && vite"`。
- 在 `ez-react-antd/example/` 下搭建基于 Vite + React + TypeScript 的交互式组件示例应用，直接别名引用 `../src/index.ts`，修改源码即可热更新。
- 完整展示 `src/index.ts` 导出的全部组件、Hook 与高阶组件，内置本地 Mock 请求、上传与 Redux 分页状态，开箱即用、无需外部后端或外网图片。
- 保持原有组件库构建（`npm run build`）、类型检查（`npm run type-check`）与单元测试（`npm test -- --run`）不受影响。

## 范围

- 修改 `ez-react-antd/package.json`：新增 `dev:example` 脚本，将 `example` 纳入 `lint` 检查范围。
- 新增 `ez-react-antd/example/` 工程文件：
  - 配置与入口：`vite.config.ts`、`tsconfig.json`、`index.html`、`main.tsx`。
  - 模拟数据与状态：`mock/datasets.ts`、`mock/mockRequest.ts`、`store/index.ts`、`context/ExampleDemoContext.tsx`。
  - 公共展示组件与壳层：`components/DemoSection/`、`components/PageHeader/`、`App/`。
  - 12 个分类示例页面：覆盖 `AdminLayout`、`Grid`、`useResponsive`、`Loading`、`Drawer`、`ErrorNotification`、`ModalAvatar`、`RemoteSelect`、`RemoteCascader`、`IconSelect`、`IconShow`、`ImageUpload`、`SearchBar`、`RemoteTable`、`TableActions`、`RemoteTree`、`RemoteTableSelect`、`RemoteModalSelect`、`DrawerRemoteTableSelect`、`ConfigProvider`、`Auth`、`FeaturePoint`、`Link`、`Redirect`、`ErrorPage`、`NoFoundPage`、`NotAuthorizedPage`、`withRoute`、`withAuth`、`withRouteAuth`、`withRedux`、`withEzAntdConfig`。

## 非目标

- 不修改 `ez-react-antd/src/` 下的组件业务逻辑与对外 API。
- 不新增额外第三方 npm 依赖。
- 不将 `example/` 打入 npm 发布产物 `dist/`。

## 关键设计

- `example/vite.config.ts` 使用 `resolve(import.meta.dirname, '../src/index.ts')` 将 `ez-react-antd` 映射至源码入口，并配置 `server.fs.allow: ['..']`，同时使用独立的 `example/tsconfig.json`（引入 `../src/env.d.ts`）避免影响根目录 `vite-plugin-dts` 生成的 `dist` 类型文件。
- 以 `AdminLayout` 自身作为示例应用壳层，侧边栏按分类导航到各组件示例页；`AdminLayout` 示例页支持实时调整壳层属性，并兼容移动端底部导航展示。
- 借助已安装的 `redux` 与 `react-redux`，编写轻量异步分页中间件支持 `RemoteTable`、`SearchBar`、`RemoteTableSelect`、`RemoteModalSelect`、`DrawerRemoteTableSelect` 的真实分页、检索与多选交互，各演示模块使用独立 `modelName` 避免状态串扰。
- 通过 `ExampleDemoContext` 配合 `useUpdateConfig()` 实现全局登录态、权限与角色的实时切换，驱动 `Auth`、`FeaturePoint`、`TableActions`、`SiderMenu`、`withAuth`、`withRouteAuth` 同步响应。
- `Redirect`、`withAuth`、`withRouteAuth` 演示复用外层 `BrowserRouter` 的子路由（`/routing/*`、`/hoc/*`），既避免 React Router 嵌套 `<Router>` 报错，又保证跳转时停留在对应示例页内。

## 验收标准

- `npm run dev:example` 可正常启动 Vite 开发服务且首页及各组件示例页渲染正常、无控制台错误。
- `src/index.ts` 导出的全部组件、Hook 与 HOC 均有可交互示例。
- `npm run lint`、`npm run type-check`、`npx tsc -p example/tsconfig.json --noEmit`、`npm test -- --run`、`npm run build` 全部通过。
- `cd example && npx vite build` 生产构建通过，且未影响根目录 `dist/` 产物结构。

## 任务清单

### 分析

- [x] 核查 `ez-saga` 的 `dev:example` 与 `example/` 目录结构
- [x] 盘点 `ez-react-antd/src/index.ts` 全部导出组件、Hook、HOC 及其依赖协议

### 实施

- [x] 更新 `package.json` 并创建 `example/` Vite/TS 配置与入口文件
- [x] 实现本地 Mock 数据、上传、Redux 异步分页 Store 与全局演示上下文
- [x] 实现公共展示组件、`AdminLayout` 壳层与全部 12 个分类示例页面

### 验证

- [x] 运行 `npm run lint`、`npm run type-check`、`tsc -p example/tsconfig.json --noEmit`
- [x] 运行 `npm test -- --run`、`npm run build` 及 `example` 生产构建
- [x] 启动 `npm run dev:example` 实测页面渲染与核心组件交互

### 收尾

- [x] 检查 `git status`、`git diff` 与 LF 换行格式
- [x] 验收通过后更新进度并将需求文件重命名为 `-done.md`

## 当前进度

已全部完成并验收通过：

- `npm run lint`（`eslint src example`）：通过，0 错误 0 警告。
- `npm run type-check` 与 `npx tsc -p example/tsconfig.json --noEmit`：均通过，0 错误。
- `npm test -- --run`：16 个测试文件、173 个测试用例全部通过。
- `npm run build`：通过（2.92s），`dist/` 产物与类型声明保持纯净。
- `cd example && npx vite build`：通过（781ms）。
- 浏览器实测 `npm run dev:example`（`http://localhost:5173`）：全部 12 个示例页面及核心交互（`Drawer`、`RemoteSelect`/`RemoteCascader`、`RemoteTable` 分页、`RemoteTree`、`DrawerRemoteTableSelect`、权限实时切换、`Redirect` 参数与 state 保留、`withRedux` 计数、`withAuth`/`withRouteAuth` 鉴权拦截）均验证通过，0 控制台/页面报错。
- 所有新增与修改文件均已确认 LF 换行格式。

## 风险与阻塞

- 无。
