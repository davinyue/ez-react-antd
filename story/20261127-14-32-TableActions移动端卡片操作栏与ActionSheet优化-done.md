# TableActions 移动端卡片操作栏与 ActionSheet 优化

## 背景

PC 端列表操作列通过紧凑纯图标 + `Tooltip` 悬停提示展示操作，但在移动端没有 `hover` 态：卡片底部一排纯图标难以辨识具体功能（如用户列表多达 7 项操作、服务应用 8 项操作、角色列表 5 项操作），且触控区域小、高危删除按钮紧邻高频按钮易误触。同时，移动端不同屏幕与卡片容器宽度差异很大，固定只外露 2 个按钮在中宽屏下会留下大量空白。

## 目标

在 `ez-react-antd` 的 `TableActions` 中实现移动端自适应交互：
1. PC 端保持现有紧凑纯图标 + `Tooltip` 体验不变；
2. 移动端改为**轻底胶囊按钮（图标 + 中文文案）**；
3. 按**当前用户真实可见权限**先过滤，再基于 **Priority+ 容器真实可用宽度自适应折叠**（未传 `mobileMaxInline` 时单行能完整放下多少按钮就展示多少，全部放得下时不出现「更多」，放不下再将溢出项折叠进「更多」；显式传入 `mobileMaxInline` 时作为上限约束）；
4. 点击「更多」从底部弹出 ActionSheet，展示剩余操作（图标 + 完整名称），危险操作自动独立分组标红，点击带 `confirm` 的操作时先同步关闭 ActionSheet 再弹二次确认框。

## 范围

- `ez-react-antd/src/ConfigProvider/utils.ts`、`src/ConfigProvider/index.ts`、`src/Auth/Auth.tsx`、`src/index.ts`
- `ez-react-antd/src/TableActions/actionUtils.ts`、`TableActions.tsx`、`TableActions.less`、`TableActions.test.tsx`
- `ez-react-antd/src/TableActions/ActionButton/ActionButton.tsx`
- `ez-react-antd/src/TableActions/MobileActionSheet/index.ts`、`MobileActionSheet.tsx`、`MobileActionSheet.less`
- `ez-react-antd/src/RemoteTable/index.less`

## 非目标

- 不改变 PC 端 `TableActions` / `ActionButton` 的展示与交互（`ActionButton.less` 零改动）；
- 不需要业务页面逐个改造，老业务零改动自动生效。

## 关键设计

1. **统一权限判定纯函数（消除 `Auth` / `FeaturePoint` / `TableActions` 漂移）**：
   - 在 `src/ConfigProvider/utils.ts` 新增并导出 `hasAuthPermission(options, config)`，`src/Auth/Auth.tsx` 直接复用，并在 `src/index.ts` 同步导出；
   - 在 `src/TableActions/actionUtils.ts` 新增 `isTableActionVisible` 与 `resolveTableActions`，严格对齐 `ActionButton` 优先级（`isShow !== undefined && !isShow` -> `featurePointCode` -> `permission`/`role`/`requireAuth !== true` -> 默认显示），且不在组件中用 `useMemo` 缓存权限结果，确保动态权限仓库实时生效；
   - 抽出共享 `executeTableAction(action, record)` 统一承载 `Modal.confirm` 与异常提示。
2. **Priority+ 容器宽度自适应折叠与轻底胶囊样式**：
   - 新增纯函数 `calculateAdaptiveInlineCount(containerWidth, itemWidths, moreWidth, gap, mobileMaxInline?)`，支持全量单行直出、贪心预留「更多」宽度、显式上限约束及无真实布局宽度（jsdom/SSR）下的稳定回退；
   - 在 `TableActions.tsx` 移动端多操作场景下挂载脱流隐藏测量轨 `.table-actions__mobile-measure`（非交互 `span[aria-hidden="true"]`），通过 `useIsomorphicLayoutEffect` + `ResizeObserver` 在首帧前实测容器与按钮真实像素宽度并动态切换内联数量，单操作场景不渲染测量轨；
   - `TableActions.less` 中移动端容器保持 `width: auto; max-width: 100%; flex-shrink: 0;`（避免在 `MobilePermissionList` 横向 Flex 头部挤压标题），仅在 `RemoteTable/index.less` 中限定卡片底部 `.action-wrapper > .table-actions.table-actions--mobile { width: 100%; }`；
   - 提升移动胶囊主题、危险态与图标尺寸选择器权重，避免被 `easy-auth-fe` 桌面端 `.admin-role-action-box`、`.user-session-action-box`、`.app-system-card-footer` 等样式覆盖，并将 `.action-see-secret` 归入青色系。
3. **底部 `MobileActionSheet` 子组件**：
   - 新建独立子组件目录 `src/TableActions/MobileActionSheet/`，通过 `createPortal(..., document.body)`（`z-index: 1020`）脱离滚动容器；
   - 采用模块级引用计数 + `useIsomorphicLayoutEffect` 同步管理 `body` 滚动锁，确保在 `Modal.confirm` 挂载前正确恢复；
   - 捕获阶段监听 `Escape` 并阻止事件继续冒泡至外层 `Drawer`/`Modal`，同时管理面板焦点移入与关闭恢复；
   - 危险操作（`danger` / `type === 'delete'` / `confirm.okType === 'danger'` / `action-high-risk`）独立标红分组，仅当普通与危险项同时存在时渲染 8px 分割条。

## 验收标准

- [x] 移动端根据卡片容器真实宽度自动决定内联展示数量：单行全放得下时不出现「更多」，放不下时最大化填满单行并将剩余项收进「更多」；
- [x] 权限过滤先于折叠计数，不出现点开为空的「更多」按钮，且 `isShow: null/0` 与桌面端完全一致；
- [x] 移动端胶囊样式与 `MobilePermissionList`、`AppSystemCardList`、角色/用户/登录记录列表样式无冲突；
- [x] ActionSheet 中危险操作独立分组标红，触发 `confirm` 操作先同步关闭面板并恢复滚动锁再弹确认框，`Escape` 不穿透关闭外层抽屉；
- [x] 桌面端保持原有纯图标 + `Tooltip` 行为不变；
- [x] 独立代码评审 11 项发现全部闭环修复，双仓库单测、`lint`、`type-check` 与 `build` 全部通过。

## 任务清单

### 分析

- [x] 并行探索 `ez-react-antd` 权限判定/弹层规范与 `easy-auth-fe` 全部 23 处调用点及样式覆盖
- [x] 确认组件拆分、权限共享函数与 Priority+ 自适应宽度算法设计

### 实施

- [x] 实现移动端 `TableActions` 轻底胶囊、权限预过滤与底部 `MobileActionSheet` 子组件
- [x] 修复独立评审全部 11 项问题（含 Flex 挤压 Blocker、样式权重、显隐一致性、滚动锁竞态与 Escape 穿透）
- [x] 升级 Priority+ 隐藏测量轨 + `ResizeObserver` 容器宽度自适应折叠

### 验证

- [x] 编写 25 个 `TableActions` / `MobileActionSheet` / Priority+ 自适应宽度单元测试
- [x] `ez-react-antd` 全量 `vitest`（16 文件 173/173）、`lint`、`type-check`、`build` 全部通过
- [x] `easy-auth-fe` 全量 `lint`、`tsc --noEmit`、`vitest`（10 文件 69/69）全部通过

### 收尾

- [x] 更新当前进度并重命名为 `-done.md`

## 当前进度

- 已通过 `/agy-orchestrator` 完成双路探索、实现、独立评审修复、Priority+ 自适应宽度升级及双仓库全量验证。

## 风险与阻塞

- `easy-auth-fe` 当前本地映射 `ez-react-antd/src/index.ts`，刷新浏览器即可实测真机/窄屏缩放下的动态胶囊排版；后续生产发版前需同步发布 `ez-react-antd` 新版本并更新 `easy-auth-fe/package.json`。
