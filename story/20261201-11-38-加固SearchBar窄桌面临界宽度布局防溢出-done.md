# 加固 SearchBar 窄桌面临界宽度布局防溢出

## 背景

`SearchBar` 在桌面端（`containerWidth >= 600`）计算内联筛选项预算时存在两处边界隐患：
1. `FILTER_BUTTON_RESERVE` 当前写死为 `84px`，但 `.ez-search-bar__left` 在内联宿主与「筛选」按钮之间存在 `8px` `gap`，且「筛选」按钮在展示数字徽标时实际宽度约 `90~94px`，合计约 `98~102px`，略超 `84px` 预留。
2. 当常规筛选项均放不下而循环结束（`inlineCount === 0`）时，兜底逻辑仅判断 `leftBudget >= MIN_INLINE_ONE_BUDGET (180)` 就强制保留 1 个内联项；但 `SearchBar.less` 中内联 pill 最小宽度至少为 `148px`（`date` 为 `168px`、`range` 为 `220px`），加上 `8px` `gap` 与「筛选」按钮（`~67~94px`），左侧最小实际占用为 `223~322px`，在右侧操作区较宽且容器处于 `600px` 附近时，可能把 `.ez-search-bar__right` 挤出容器右边界。

## 目标

- 调整 `FILTER_BUTTON_RESERVE` 以准确覆盖左侧 `gap` 与带徽标「筛选」按钮宽度。
- 按首项控件类型的真实最小宽度动态校验单内联项兜底条件，确保右侧按钮组在桌面临界宽度下不会被挤出容器。
- 补充对应单元测试并保证全量测试与构建通过。

## 范围

- `src/SearchBar/SearchBar.tsx`
- `src/SearchBar/SearchBar.test.tsx`

## 非目标

- 不改动 `SearchBar` 的外部 Props 契约、DOM 结构与移动端（`< 600px`）布局逻辑。
- 不改动其他组件及工作区已有未提交变更。

## 关键设计

- 将 `FILTER_BUTTON_RESERVE` 从 `84` 调整为 `104`（覆盖 `8px` 左侧 `gap` + `67px` 按钮主体 + `5px` 内部间距 + 最多 2 位数 `22px` 徽标 + `2px` 缓冲）。
- 移除写死的 `MIN_INLINE_ONE_BUDGET = 180`，新增与 `SearchBar.less` 同步的控件最小宽度映射 `INLINE_PILL_MIN_WIDTH`（`input: 148`、`select: 148`、`date: 168`、`range: 220`、`other: 148`）。
- 在 `computeLayout()` 中，当 `inlineCount === 0` 时，按首项最小宽度加上是否需要「筛选」按钮（`regularItems.length > 1 || hasMoreItems`）所需的 `FILTER_BUTTON_RESERVE` 计算最小预算 `minRequired`；仅当 `leftBudget >= minRequired` 时才兜底保留 1 个内联项，否则全部收入「筛选」浮层。

## 验收标准

- 桌面临界宽度（如 `600px` 且同时展示较宽新增/删除按钮，或首项为 `RangePicker`）预算不足时，自动将筛选项全部收进「筛选」浮层（`inlineCount === 0`），不强塞内联项。
- 单项或预算满足首项最小宽度 + 筛选按钮预留时，正常压缩保留 1 个内联项。
- `npx vitest run src/SearchBar/SearchBar.test.tsx` 与 `npm run build`（含 `lint`、`tsc`、`vite build`）全部通过。

## 任务清单

### 分析

- [x] 核查 `SearchBar.tsx` 布局预算公式与 `SearchBar.less` 各控件最小宽度、间距和徽标尺寸

### 实施

- [x] 更新 `src/SearchBar/SearchBar.tsx` 预留宽度常量与首项兜底预算判断
- [x] 在 `src/SearchBar/SearchBar.test.tsx` 补充 4 条窄桌面临界宽度边界用例

### 验证

- [x] 运行 `npx vitest run src/SearchBar/SearchBar.test.tsx` 验证 27 条用例全部通过
- [x] 运行 `npm run build` 验证 `eslint`、`tsc` 与 `vite build` 全部通过

### 收尾

- [x] 更新进度并归档需求记录

## 当前进度

已全部完成并验证通过：
- `npx vitest run src/SearchBar/SearchBar.test.tsx`：27/27 条用例全部通过（含新增 4 条桌面临界宽度边界用例）。
- `npm run build`（含 `eslint src example`、`tsc`、`vite build`）：全部通过（4.43s）。
- 改动文件保持 LF 换行。

## 风险与阻塞

- `voucher-bridge-fe` 当前通过 npm 依赖 `ez-react-antd@^0.4.0`，如需在业务项目中消费本次组件库边界加固，需后续对 `ez-react-antd` 发布新版本并升级依赖。
