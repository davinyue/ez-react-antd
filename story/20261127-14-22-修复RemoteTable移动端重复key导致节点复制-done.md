# 修复 RemoteTable 移动端重复 key 导致节点复制

## 背景

在角色权限管理页缩小浏览器窗口至移动端卡片宽度（`< 768px`）时，每张权限卡片底部出现多个重复的「已授权」标签。

根因分析：
1. `RolePermissionTable` 的「授权状态」列与「操作」列均未设置 `dataIndex` 和 `key`；
2. `RemoteTable.renderMobileCard` 将所有 `!col.dataIndex` 的列都归入 `.card-actions`，且在 `columns.map` 返回前置 `null` 的同时，为每个无 `key` 的列都写死了 `key={col.key || 'action'}`；
3. 拖动缩小窗口时 `ResizeObserver` 连续触发 `setState({ clientWidth })` 重渲染，React 协调带前置 `null` 且兄弟 `key` 重复的数组时，后一个 `key="action"` 在 Map 中覆盖前一个旧 Fiber，导致旧 `<Tag>已授权</Tag>` DOM 节点无法卸载、每次重渲染都会多复制出一个。

## 目标

1. 精准识别移动端操作列，确保未配置 `dataIndex` 的展示列（如「授权状态」「路由类型」「所属关系」）正常按字段行展示，不再误塞入操作区；
2. 为移动端字段行与操作列生成唯一稳定的 `key`，并先过滤再映射，彻底杜绝重复 `key` 引发的 DOM 节点残留/复制；
3. 补充多次 `ResizeObserver` 重渲染的回归单测。

## 范围

- `ez-react-antd/src/RemoteTable/RemoteTable.tsx`
- `ez-react-antd/src/RemoteTable/RemoteTable.test.tsx`
- `easy-auth-project/easy-auth-fe/src/views/admin/role/ListView/Action/RolePermission/RolePermissionTable/RolePermissionTable.tsx`

## 非目标

- 不修改桌面端 `<Table>` 渲染逻辑；
- 不调整 `RolePermission` 现有的 620px 移动端切换断点。

## 关键设计

1. 新增 `isMobileActionColumn(col)`：仅当 `col.dataIndex === 'action'`、`col.key === 'action'`、或无 `dataIndex` 且无标题/标题匹配 `操作` / `action(s)` 时视为操作列；其余有标题的自定义渲染列归为普通展示行。
2. 新增 `getMobileColumnKey(col, colIndex)`：优先使用显式 `col.key`，否则拼接 `dataIndex` 与 `colIndex`（或 `col-${colIndex}`），保证同级兄弟节点 `key` 绝对唯一。
3. 在 `renderMobileCard` 中先过滤拆分 `displayColumns` 与 `actionColumns` 再渲染，避免向 React 传递大量前置 `null`。

## 验收标准

- [x] 移动端卡片中「授权状态」正常作为字段行渲染且仅显示 1 个「已授权」，「操作」删除图标独立显示在底部操作区；
- [x] 连续触发多次 `ResizeObserver` 宽度变化重渲染后，卡片内节点数量严格保持一致，不再出现重复标签；
- [x] `ez-react-antd` 与 `easy-auth-fe` 的单测、lint、类型检查与构建全部通过。

## 任务清单

### 分析

- [x] 复现并定位 `RemoteTable` 重复 `key="action"` 与操作列误判根因

### 实施

- [x] 在 `RemoteTable.tsx` 修复操作列判定、列唯一 key 生成及先过滤再映射
- [x] 为 `RolePermissionTable.tsx` 中无 `dataIndex` 列补充显式 `key`

### 验证

- [x] 在 `RemoteTable.test.tsx` 补充连续 `ResizeObserver` 重渲染防重复节点单测（7/7 通过）
- [x] 运行 `ez-react-antd` 与 `easy-auth-fe` 测试、lint、类型检查与构建全部通过

### 收尾

- [x] 更新当前进度并重命名为 `-done.md`

## 当前进度

- 已全部完成修复、回归测试与双仓库验证。

## 风险与阻塞

- 无。
