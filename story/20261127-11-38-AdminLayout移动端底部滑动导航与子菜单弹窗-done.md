# AdminLayout 移动端底部滑动导航与子菜单弹窗改造

## 背景

原有 `AdminLayout` 在手机屏幕模式（`isMobile`，`< 768px`）下沿用 PC 端左侧 `Sider` 硬改为 `fixed` 深色抽屉，存在以下体验问题：
1. 汉堡触发按钮位于左上角单手操作死角，切换菜单需多次跨屏点击；
2. 菜单项较少时下半屏大面积留白，视觉割裂；
3. 菜单项较多或存在多级子菜单时，容器受 `overflow: hidden` 限制无法滚动；
4. 移动端需同时支持一级菜单横向滑动扩展，以及“父菜单仅展开、点击叶子子菜单才跳转”的多级导航体验。

## 目标

将 `AdminLayout` 的移动端导航改造为**底部标签栏（Bottom Tab Bar）+ 上拉多级子菜单面板**模式，满足：
1. 移动端隐藏 PC 侧边栏与顶栏汉堡按钮，顶栏左侧完整展示系统 Logo 与系统名称；
2. 底部一级菜单在项数较多时支持流畅左右滑动与边缘渐隐提示；
3. 页面刷新、路由变更、菜单异步加载或窗口尺寸变化后，当前激活的一级菜单自动滚动至可视范围内；
4. 点击无子菜单的一级项直接打开页面；点击有子菜单的一级父菜单不跳转路由，在底栏上方弹出子菜单面板（支持 2~N 级嵌套折叠），用户点击叶子子菜单后才打开对应页面并收起面板；
5. PC 与 Tablet 端布局和交互保持完全不变。

## 范围

- 新增 `src/AdminLayout/menuUtils.ts` 与 `menuUtils.test.ts`：共享菜单过滤、路由匹配与无 `parentId` 树形祖先链计算；
- 新增 `src/AdminLayout/MobileTabBar/` 与子组件 `MobileSubMenuSheet/` 及 `MobileTabBar.test.tsx`；
- 改造 `src/AdminLayout/AdminLayout.tsx`、`src/AdminLayout/index.less`、`src/AdminLayout/constants.ts`、`src/AdminLayout/index.ts` 与 `AdminLayout.test.tsx`；
- 复用 `menuUtils.ts` 优化 `src/AdminLayout/SiderMenu/SiderMenu.tsx` 与 `SiderMenu.test.tsx`；
- 执行 `vitest`、`eslint`、`tsc --noEmit`、`vite build` 与独立代码评审。

## 非目标

- 不改动 PC / Tablet 端原有侧边栏折叠、主题切换与视觉样式；
- 不新增第三方依赖库；
- 不破坏 `AdminLayoutProp` 与 `MenuDef` 既有对外 API 兼容性。

## 关键设计

1. **菜单树处理（`menuUtils.ts`）**：
   - 不可变递归过滤 `show === false`、`permission`、`role` 及过滤后子菜单为空的父节点；
   - 通过树形 DFS 收集叶子链路 `[topLevel, ..., leaf]`（不依赖手写 `parentId`）；
   - 路由匹配依次采用：精确叶子匹配 → 最长路径段前缀匹配（显式排除根路径 `'/'`）→ `/list` 列表路由基路径段前缀兜底，避免非段边界误匹配。
2. **高度链与顶栏/底栏防遮挡**：
   - 使用 `100vh` + `100dvh` 渐进增强，移动端 `<MobileTabBar>` 作为 `.admin_layout_container` 纵向 flex 容器末端的 `flex: 0 0 auto` 真实占位，确保业务页 `height: 100%` 内部滚动容器与 `position: sticky; bottom` 栏不被遮挡；
   - 移动端顶栏右侧 `.admin_layout_header_box` 覆写为 `width: auto; flex: 0 1 auto;`，左侧品牌区 `flex: 1 1 auto; min-width: 0;`，确保系统名完整展示不被挤压；
   - 将 iOS 底部安全区 `padding-bottom: env(safe-area-inset-bottom)` 与底栏背景置于 `z-index: 3` 的 `.admin_mobile_tab_bar__nav` 上，避免打开子菜单面板时安全区被遮罩盖暗或误触。
3. **横向滑动与可视区保证**：
   - `<= 5` 项均分铺满，`> 5` 项自动横向滑动并展示左右边缘渐隐提示；
   - `.admin_mobile_tab_bar__scroll` 设置 `position: relative` 统一 `offsetLeft` 与 `scrollLeft` 坐标系；
   - 通过稳定顶层菜单签名 `visibleTopMenuSignature`、`activeTopKeyRef`、`openParentKeyRef` 与 `lastMetricsRef` 解耦渲染与 `ResizeObserver` 回调，防止父重渲染回拉滚动或打断平滑动画；首次定位用 `'auto'`（含 rAF 校准），后续路由变化用 `'smooth'`。
4. **多级子菜单弹出与点击语义**：
   - 点击有子菜单的一级父菜单仅切换 `openParentKey`，不触发 `navigate`；路由变更时渲染期同步清零 `openParentKey`，避免跳出后返回原页幽灵复现；
   - 条件渲染 `{openParentMenu && openParentKey && <MobileSubMenuSheet key={openParentKey} ... />}`，关闭或切换父项时彻底重置内部折叠态；
   - 树节点 Key 携带层级与序号前缀，并优先按对象引用匹配 `activeLeafMenu` / `activeAncestors`，避免跨分支重复 `id` 串台。

## 验收标准

- [x] 手机模式下不再显示左侧抽屉和顶栏汉堡按钮，顶栏左侧完整显示 Logo 和系统名称，底部显示一级菜单栏；
- [x] 一级菜单多于一屏时可左右滑动，刷新页面或直接访问靠后的一级菜单/子菜单路由后，激活的一级菜单自动处于可视范围内；
- [x] 一级菜单有子菜单时，点击仅弹出子菜单面板而不跳转路由，点击叶子子菜单后才跳转对应页面并收起面板；
- [x] 支持 2 级及 3 级以上嵌套子菜单的展开选择与当前路由高亮；
- [x] PC / Tablet 模式保持原有行为不受影响；
- [x] `npm run lint`、`npm run type-check`、单元测试（40/40）及 `npm run build` 全部通过。

## 任务清单

### 分析

- [x] 明确需求目标、范围和非目标
- [x] 确认影响文件、接口、配置与高度链约束

### 实施

- [x] 实现共享菜单树工具并改造 `SiderMenu` 复用
- [x] 实现 `MobileTabBar` 与 `MobileSubMenuSheet` 子组件
- [x] 改造 `AdminLayout` 移动端分支布局与顶栏品牌样式

### 验证

- [x] 补充单元测试覆盖横向滑动、刷新滚入可视区、多级子菜单展开与跳转语义
- [x] 执行 `lint`、`type-check`、单测（40/40）与构建，并完成独立代码评审及全部 4 项 Major / 2 项 Minor 修复

### 收尾

- [x] 更新当前进度并记录剩余风险
- [x] 验收全部完成后重命名需求记录为 `-done.md`

## 当前进度

- 已全部完成实现、独立代码评审修复、单元测试补充（5 个测试文件 40/40 用例通过）以及 `npm run lint`、`npm run type-check`、`npm run build` 全量验证。

## 风险与阻塞

- 滚动几何尺寸与 `ResizeObserver` 回调在单元测试中通过 jsdom mock 验证；真实移动设备（特别是 iOS Safari 动态地址栏与 Home Indicator 机型）的触摸滑动手感与安全区贴合效果建议在真机上做一次目视复核。
- 下游业务项目中若存在直接硬编码 `height: calc(100vh - 74px)` 的个别老页面（如 `easy-auth-fe` 中的 `org/TreeListView` 与 `Route` 面板），叠加底部栏后可能需要按需微调其容器高度。
