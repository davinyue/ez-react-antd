# SearchBar 轻量单行筛选条与移动端底部抽屉改造

## 背景

`ez-react-antd` 现有 `SearchBar` 采用 `flex-wrap` 与桌面端固定 `250px` 宽度的 `SearchBar.Item`，操作按钮与查询条件混排，且基于 `window.innerWidth` 做响应式判断。在中窄屏、半屏浏览器、抽屉或侧边栏容器中，按钮极易整块换行到第二行悬空，移动端平铺表单项也会占用大量首屏空间。

## 目标

将 `SearchBar` 升级为「桌面/中屏轻量单行筛选条（方案三）+ 窄屏/移动端精简搜索条与底部筛选抽屉（方案四）」，保留新增/删除按钮现有渐变配色方案，并保持对存量调用方（含 `moreItem`、`DrawerRemoteTableSelect` 间接包装子组件）的完全兼容。

## 范围

- 重构 `src/SearchBar/`：
  - 新增 `SearchBarContext.ts`（项注册、控件分类、`<Select.Option>`/`options` 文本归一化、值格式化与 `SearchOptionReporter`）。
  - 拆分 `ActiveFilterBar/`、`FilterPopoverPanel/`、`MobileFilterDrawer/` 三个独立子组件目录及各自 `.less` 样式。
  - 更新 `SearchBar.tsx`、`SearchBar.less` 与 `index.ts`（含新增按钮 `addMenuIcon` 自定义图标与 `showAddMenuIcon` 显隐配置），移除旧 `index.less`；并在 `src/index.ts` 导出 `SearchBarProps`、`SearchBarItemProps` 类型。
- 在 `src/RemoteSelect/RemoteSelect.tsx` 挂载 `SearchOptionReporter`，为已选条件标签提供可读选项名称。
- 新增 `src/SearchBar/SearchBar.test.tsx`（23 项单元测试）覆盖全部核心流程、回归场景及新增按钮图标配置。

## 非目标

- 不修改业务项目后端查询参数结构，每个 `SearchBar.Item` 保持原有 `name` 与值语义。
- 不改变 `SearchBar` 与 Redux store 的 `queryParam` / `dispatch` 同步协议。

## 关键设计

- **容器宽度驱动**：使用 `ResizeObserver` 监听 `.table_search_bar` 与右侧按钮区实时宽度，`>= 600px` 为桌面轻量单行模式，`< 600px` 为窄屏/移动端模式。
- **常驻 Portal 与不卸载重置**：`FilterPopoverPanel`（`position: fixed`）与 `MobileFilterDrawer` 均通过 `createPortal(..., document.body)` 常驻挂载、`z-index: 1020`（高于 Antd `Drawer` 1000，低于 `Select`/`DatePicker` 弹层 1050）；重置采用 `setFieldsValue({ [name]: undefined })` 替代 `resetFields()`，避免 `RemoteSelect` 反复卸载重拉接口。
- **按钮布局与配色**：桌面端右侧按「新增（蓝渐变）-> 删除（红渐变）-> 搜索（紫渐变）-> 重置（灰）」排列，视觉区分明确；新增按钮支持 `addMenuIcon` 自定义图标与 `showAddMenuIcon`（默认 `true`）控制显隐，关闭图标时 `< 420px` 窄屏保留文字不退化为空按钮。
- **Antd v6 垂直表单与控件对齐**：浮层与抽屉内 `<Form.Item layout="vertical">` 配合 `flex: 0 0 auto` 避免水平表单主轴高度压缩，修正 `.ant-input-affix-wrapper > .ant-input` 内层样式及 `.ant-select` 38px 对齐。
- **边界防护**：修复 `Escape` 冒泡误关外层 `Drawer`、`Input.Search` 回车双次触发、`disabled` 拦截、可变 `onSearch` 浅拷贝防护、以及 `currentPage: 1` 重置保障。

## 验收标准

- 桌面与中屏下搜索栏严格单行不换行，超出宽度的条件与 `moreItem` 自动收进「筛选」浮层，浮层内表单高度与留白正常无多余滚动条。
- 桌面端搜索按钮位于右侧新增按钮之后、重置按钮之前，并采用紫色渐变与重置按钮区分；新增/删除保留原有渐变配色。
- 容器宽度 `< 600px` 时切换为顶部快捷搜索 + 「筛选」角标按钮 + 底部圆角抽屉（等宽重置/确定按钮）。
- 被折叠或抽屉内存在生效条件时，顶部栏下方展示可读标签（支持 `RemoteSelect` 与 `<Select.Option>`）并支持单条移除与清空。
- `ez-react-antd` lint、type-check、vitest 单测、build 及 `easy-auth-fe` lint、单测、`build:dev` 全部通过。

## 任务清单

### 分析

- [x] 梳理 `ez-react-antd` 现有 `SearchBar` 与 `DrawerRemoteTableSelect` 实现
- [x] 核查 `easy-auth-fe` 全量 `SearchBar` 调用方式及样式覆盖点

### 实施

- [x] 委派 `worker` 实现 `SearchBarContext`、`ActiveFilterBar`、`FilterPopoverPanel`、`MobileFilterDrawer` 与新版 `SearchBar`
- [x] 在 `RemoteSelect` 接入选项名称上报以支持已选标签可读展示
- [x] 根据浏览器实测反馈与 `reviewer` 评审意见完成 8 项 P0/P1/P2 修复与视觉优化

### 验证

- [x] 委派 `tester` 编写 `SearchBar.test.tsx`（20 项用例）并执行 `ez-react-antd` 与 `easy-auth-fe` 全量检查
- [x] 记录验证结果与剩余风险

### 收尾

- [x] 更新当前进度并归档为 `-done`
- [x] 核查双仓 `git status` 与文件换行符

## 当前进度

已通过 `agy-orchestrator`（`worker` -> `tester` -> `reviewer` -> 针对性修复 -> 回归验证）完成全部开发与检查：

- `ez-react-antd`：`npm run lint`（0 errors）、`npm run type-check`（0 errors）、`npm test -- --run`（12 文件 / 100 用例全部通过，其中 `SearchBar.test.tsx` 23/23）、`npm run build` 通过。
- `easy-auth-fe`：`npm run lint`（0 errors）、`npm test`（10 文件 / 68 用例全部通过）、`npm run build:dev` 通过。

## 风险与阻塞

暂无阻塞项。`easy-auth-fe` 开发服务通过 Vite alias 直连 `ez-react-antd/src/index.ts`，刷新页面即可生效；建议在浏览器中复核窄屏抽屉、浮层锚点定位与搜索/新增/重置按钮配色最终视觉效果。
