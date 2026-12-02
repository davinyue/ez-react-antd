# Ez-React-Antd

基于 **Ant Design 6.x** 与 **React 18/19** 的业务组件库（当前版本 `0.4.0`），提供开箱即用的企业级中后台组件、权限控制能力与高阶组件。

## ✨ 特性

- 🎨 **基于 Ant Design 6.x** - 适配 Ant Design 6.x 与 `@ant-design/icons` 6.x
- 📦 **开箱即用** - 26+ 业务组件、Hooks 与 HOC，覆盖中后台高频场景
- 🔥 **TypeScript** - 完整的类型定义（TypeScript 6.x）和 JSDoc 注释
- 🎯 **零依赖打包** - ES Module + Peer Dependencies 模式，避免重复打包与多实例冲突
- 🌈 **自动样式注入** - 构建产物自动注入 CSS（同时保留 `ez-react-antd/style.css` 入口）
- 📱 **响应式设计** - 自动适配桌面端、平板端与移动端（表格卡片化、底部导航栏、移动筛选抽屉与操作面板）
- 🔗 **Redux 与权限集成** - 与 Redux / React Router 深度协同，内置路由与功能点权限控制

## 📋 版本与依赖兼容性

### Peer Dependencies 兼容范围（与 `package.json` 一致）

| 依赖包 | 版本要求 | 说明 |
|---|---|---|
| `react` / `react-dom` | `>=18 <20` | 必需（支持 React 18 / 19） |
| `antd` | `>=6 <7` | 必需 |
| `@ant-design/icons` | `>=6 <7` | 必需 |
| `react-router` | `>=7 <9` | 必需（支持 React Router 7 / 8） |
| `react-redux` | `>=9 <10` | 必需 |
| `redux` | `>=5 <6` | 必需 |
| `@fortawesome/fontawesome-svg-core` | `>=6 <8` | 可选（`IconSelect` / `IconShow`） |
| `@fortawesome/free-solid-svg-icons` | `>=6 <8` | 可选（`IconSelect` / `IconShow`） |
| `@fortawesome/free-regular-svg-icons` | `>=6 <8` | 可选（`IconSelect` / `IconShow`） |
| `@fortawesome/react-fontawesome` | `>=3 <4` | 可选（`IconSelect` / `IconShow`） |
| `react-select` | `>=5 <6` | 可选（`IconSelect`） |
| `react-window` | `>=2 <3` | 可选（`IconSelect`） |
| `antd-img-crop` | `>=4 <5` | 可选（`ImageUpload` 裁剪功能） |

### 当前开发环境基准版本

- **React**：`^19.3.1`
- **Ant Design**：`^6.7.2`（`@ant-design/icons` `^6.3.4`）
- **React Router**：`^8.5.3`
- **Redux / React-Redux**：`^5.0.1` / `^9.3.1`
- **TypeScript**：`^6.0.3`
- **Vite / Vitest**：`^8.4.0` / `^5.1.2`
- **ESLint**：`^10.16.0`（原生 Flat Config）
- **Storybook**：`^10.6.9`

## 📦 安装

### 基础安装

```bash
npm install ez-react-antd
```

### 必需的 Peer Dependencies

```bash
npm install react react-dom antd @ant-design/icons react-redux react-router redux
```

### 可选依赖（按需安装）

**IconSelect / IconShow 组件**

```bash
npm install @fortawesome/fontawesome-svg-core @fortawesome/free-regular-svg-icons @fortawesome/free-solid-svg-icons @fortawesome/react-fontawesome react-select react-window
```

**ImageUpload 组件**

```bash
npm install antd-img-crop
```

## 🚀 快速开始

### 1. 配置全局 Provider

在应用入口配置 `ConfigProvider`：

```tsx
import { ConfigProvider } from 'ez-react-antd';
import request from './utils/request'; // 你的请求工具

function App() {
  return (
    <ConfigProvider value={{
      request: {
        getRequest: (url, params) => request.get(url, { params }),
        postRequest: (url, data) => request.post(url, data),
        putRequest: (url, data) => request.put(url, data),
        deleteRequest: (url, params) => request.delete(url, { params }),
      },
      responseIsSuccess: (res) => res.status === 200 && res.data.code === 0,
      upload: (url, formData) => request.post(url, formData),
      isAuthenticated: () => true,
      hasPermission: (permission) => checkPermission(permission),
      hasRole: (role) => checkRole(role),
      loginPath: '/login',
      forbiddenPath: '/403',
    }}>
      <YourApp />
    </ConfigProvider>
  );
}
```

### 2. 使用组件

```tsx
import { HomeOutlined, UserOutlined } from '@ant-design/icons';
import { RemoteTable, RemoteSelect, AppLayout } from 'ez-react-antd';

// 远程表格
<RemoteTable
  modelName="user"
  columns={columns}
  queryParam={{ status: 'active' }}
/>

// 远程下拉选择
<RemoteSelect
  api="/api/users"
  labelKey="name"
  valueKey="id"
  onChange={(value) => console.log(value)}
/>

// 应用布局
<AppLayout
  appName="管理系统"
  menus={[
    { id: 'home', title: '首页', path: '/', icon: <HomeOutlined />, show: true },
    { id: 'users', title: '用户管理', path: '/users', icon: <UserOutlined />, show: true },
  ]}
  userInfo={{ userName: '张三', avatar: '/avatar.jpg' }}
  onLogout={handleLogout}
>
  <YourContent />
</AppLayout>
```

## 📚 组件文档

### 核心与权限组件

#### ConfigProvider

全局配置提供者，为所有组件提供统一的请求、上传、登录态与权限校验能力，支持通过 `useConfig()` 读取并通过 `useUpdateConfig()` 动态更新。

**`value` 配置项（`EzAntdConfig`）：**
- `request` - 请求方法对象（`getRequest`, `postRequest`, `putRequest`, `deleteRequest`）
- `responseIsSuccess` - 判断响应是否成功的函数
- `upload` - 文件上传方法
- `isAuthenticated` - 判断用户是否已登录的函数
- `hasPermission` - 权限校验函数（支持 `string | string[] | undefined | null`）
- `hasRole` - 角色校验函数（支持 `string | string[] | undefined | null`）
- `getRoutePermissions` - 动态获取路由权限映射表（`RoutePermissionMap`）
- `getFeaturePointPermissions` - 动态获取功能点权限映射表（`FeaturePointPermissionMap`）
- `loginPath` - 未登录跳转路径（默认 `'/login'`）
- `forbiddenPath` - 无权限跳转路径（默认 `'/403'`）

同时导出权限工具函数：`getFirstAccessibleRoute`、`getRoutePermission`、`getFeaturePointPermission`、`hasRoutePermission`、`hasFeaturePointPermission`、`hasAuthPermission`。

**示例:**

```tsx
<ConfigProvider value={{
  request: requestInstance,
  responseIsSuccess: (res) => res.status === 200,
  upload: (url, formData) => axios.post(url, formData),
  isAuthenticated: () => Boolean(sessionStorage.getItem('token')),
  hasPermission: (perm) => checkPermission(perm),
}}>
  <App />
</ConfigProvider>
```

#### Auth

权限/角色控制组件，依据 `ConfigProvider` 中的认证与权限方法控制子元素渲染。

**Props:**
- `permission` - 所需权限标识（`string | string[]`）
- `role` - 所需角色标识（`string | string[]`）
- `requireAuth` - 是否要求已登录（默认 `true`）
- `children` - 子组件

**示例:**

```tsx
<Auth permission="user:edit" role={['admin', 'editor']}>
  <Button>编辑用户</Button>
</Auth>
```

#### FeaturePoint

功能点权限控制组件，按功能点编码 `code` 从 `getFeaturePointPermissions()` 查询规则并控制子元素显隐。

**Props:**
- `code` - 功能点编码（必需）
- `children` - 子组件

**示例:**

```tsx
<FeaturePoint code="user.create">
  <Button type="primary">新增用户</Button>
</FeaturePoint>
```

#### AppLayout

应用布局组件（原 `AdminLayout`，根导出仍保留 `AdminLayout` 与 `AdminLayoutProp` 作为向后兼容的 `@deprecated` 别名），与 `PortalLayout` 保持视觉一致并内置全功能 Plan-C 主题切换器（支持主色快切、亮色/暗色/跟随系统模式、自定义主色、紧凑密度与圆角定制，浅色模式下侧边栏同步切换为浅色，以及桌面端可折叠侧边栏、菜单权限过滤、自定义用户下拉菜单和移动端底部横向滑动导航 `MobileTabBar`）。

**Props（`AppLayoutProps`）：**
- `menus` - 菜单配置数组（`MenuDef[]`，字段包含 `id`、`title`、`path`、`icon`、`show`、`permission`、`role`、`childrens`、`parentId`）
- `appName` - 系统名称（默认 `'System'`）
- `appIcon` - 系统图标 URL（默认使用内置图标）
- `userInfo` - 用户信息对象（`{ userName?: string; avatar?: string }`）
- `onLogout` - 退出登录回调
- `onModifyPassword` - 修改密码回调
- `fileDownloadUrl` - 头像文件下载前缀 URL
- `userMenuItems` - 自定义用户下拉菜单项（显示在退出项之前）
- `onUserMenuClick` - 自定义用户下拉菜单点击回调
- `headerExtra` - 顶部用户信息左侧的自定义扩展内容

**示例:**

```tsx
import { HomeOutlined, UserOutlined } from '@ant-design/icons';
import { AppLayout } from 'ez-react-antd';

<AppLayout
  appName="ERP系统"
  appIcon="/logo.png"
  menus={[
    { id: 'home', title: '首页', path: '/', icon: <HomeOutlined />, show: true },
    { id: 'users', title: '用户管理', path: '/users', icon: <UserOutlined />, show: true },
  ]}
  userInfo={{ userName: '张三', avatar: '/avatar.jpg' }}
  onLogout={() => logout()}
>
  <Routes />
</AppLayout>
```

---

### 数据展示组件

#### RemoteTable

从远程 API 加载分页数据的表格组件，与 Redux 集成，桌面端渲染 Ant Design 表格，移动端自动切换为卡片列表与移动端勾选工具条。

**Props:**
- `modelName` - Redux 模块名称（必需）
- `columns` - 表格列配置（必需）
- `queryParam` - 查询参数对象
- `primaryKey` - 行主键字段名（默认 `'id'`）
- `queryMethod` - 查询方法名（默认 `'getPageInfo'`）
- `paramName` - 查询参数在 store 中的字段名（默认 `'queryParam'`）
- `dataStore` - 分页数据在 store 中的字段名（默认 `'pageData'`）
- `title` - 表格标题
- `rowSelection` - 行选择配置（支持 `checkbox` / `radio` 及移动端同步勾选）
- `expandable` - 展开配置
- `showHeader` - 是否显示表头（默认 `true`）
- `scrollSub` - 横向滚动条宽度补偿（默认 `0`）
- `notShowLoading` - 不显示 loading（默认 `false`）
- `locale` - 表格文案配置

**示例:**

```tsx
<RemoteTable
  modelName="user"
  columns={[
    { title: '姓名', dataIndex: 'name' },
    { title: '邮箱', dataIndex: 'email' },
    { title: '操作', key: 'action', render: (_, record) => <TableActions record={record} actions={actions} /> },
  ]}
  queryParam={{ status: 'active' }}
  rowSelection={{
    type: 'checkbox',
    onChange: (keys, rows) => console.log(keys, rows),
  }}
/>
```

#### TableActions

表格操作列组件，内置常用操作预设（`view`、`edit`、`delete`、`permission`、`authorisation`、`session`、`reset`、`setting`、`custom`），支持二次确认弹窗、权限/功能点过滤，以及移动端轻量胶囊按钮与底部操作面板（`MobileActionSheet`）自适应折叠。

**Props:**
- `actions` - 操作配置数组（`ActionConfig[]`）
- `record` - 当前行记录
- `className` - 自定义样式类名
- `mobileMaxInline` - 移动端最大内联按钮数（未传时按容器宽度 Priority+ 自适应）
- `mobileMode` - 展示模式（`'auto' | 'desktop' | 'mobile'`，默认 `'auto'`）
- `mobileSheetTitle` - 移动端底部操作面板标题（默认 `'更多操作'`）

**示例:**

```tsx
<TableActions
  record={record}
  actions={[
    { type: 'view', onClick: (row) => openDetail(row) },
    { type: 'edit', featurePointCode: 'user.edit', onClick: (row) => openEdit(row) },
    {
      type: 'delete',
      featurePointCode: 'user.delete',
      confirm: { title: '确认删除该记录？', okType: 'danger' },
      onClick: (row) => removeRecord(row),
    },
  ]}
/>
```

#### RemoteTree

远程数据树形控件，支持异步懒加载子节点、关键字搜索、外部刷新与节点增删改回调（可配合 `FeaturePoint` 控制操作按钮权限）。

**Props:**
- `api` - 数据请求接口 URL（必需）
- `needQueryParam` - 是否需要查询参数才请求（默认 `false`）
- `queryParam` - 查询参数
- `defaultParam` - 默认参数（会合并到每次请求）
- `labelKey` - 显示字段名（默认 `'name'`）
- `valueKey` - 值字段名（默认 `'id'`）
- `showSearch` - 是否显示顶部搜索框（默认 `false`）
- `showAddSon` / `showEdit` / `showDelete` - 节点添加子级 / 编辑 / 删除按钮开关
- `addSonMenuCode` / `editMenuCode` / `deleteMenuCode` - 对应的 `FeaturePoint` 权限编码
- `onReady` - 组件挂载后回调，传出 `refresh()` 刷新方法
- `onLoadSonData` - 加载子节点时的参数构造器
- `onSelect` / `onSearch` - 选中节点 / 搜索回调
- `onClickAddSon` / `onClickEdit` / `onClickDelete` - 节点增删改交互回调
- `returnSourceData` - `onSelect` 是否返回原始数据对象（默认 `false`）
- `titleRender` - 自定义节点标题渲染函数

**示例:**

```tsx
<RemoteTree
  api="/api/departments"
  showSearch
  showAddSon
  showEdit
  showDelete
  returnSourceData
  onSelect={(node) => console.log(node)}
/>
```

#### IconSelect 与 IconShow

图标选择器与展示组件，支持 Ant Design Icons、FontAwesome Solid（`fs$`）和 FontAwesome Regular（`fr$`），内置虚拟滚动与关键词检索，并支持继承 Ant Design `Form` 禁用状态。

**IconSelect Props:**
- `value` - 当前选中的图标编码（如 `'antd$RocketOutlined'`、`'fs$faBolt'`）
- `onChange` - 选中变化回调
- `disabled` - 是否禁用（未设置时继承表单禁用态）

**IconShow Props:**
- `iconValue` - 图标编码
- `style` - 自定义样式

**示例:**

```tsx
<IconSelect value={iconValue} onChange={setIconValue} />
<IconShow iconValue={iconValue} style={{ fontSize: 20 }} />
```

---

### 表单组件

#### RemoteSelect

从远程 API 加载选项的下拉选择框，支持继承表单禁用态与 `SearchBar` 已选标签回显上报。

**Props:**
- `api` - 数据请求接口 URL（必需）
- `labelKey` - 显示字段名（默认 `'name'`）
- `valueKey` - 值字段名（默认 `'id'`）
- `queryParam` - 查询参数对象
- `needQueryParam` - 是否需要参数才请求（默认 `false`）
- `placeholder` - 占位提示（默认 `'请选择'`）
- `allowClear` - 允许清除（默认 `true`）
- `showSearch` - 显示搜索（默认 `true`）
- `selectedFirst` - 默认选中第一个（默认 `false`）
- `metaDataInValue` - 返回原始数据（默认 `false`）
- `labelBuilder` - 自定义选项标签渲染函数
- `mode` - 选择模式（`'multiple' | 'tags'`）
- `disabled` - 是否禁用
- `onChange` - 选中变化回调
- `onLoadingChange` - 加载状态变化回调

**示例:**

```tsx
<RemoteSelect
  api="/api/users"
  labelKey="name"
  valueKey="id"
  queryParam={{ department: 'IT' }}
  onChange={(value) => console.log(value)}
  showSearch
  allowClear
/>
```

#### RemoteCascader

远程级联选择器，支持异步懒加载子节点与 `initValue` 逐级自动回显。

**Props:**
- `api` - 数据请求接口 URL（必需）
- `labelKey` - 显示字段名（默认 `'name'`）
- `valueKey` - 值字段名（默认 `'id'`）
- `queryParam` - 查询参数
- `defaultParam` - 默认参数（会合并到每次请求）
- `disabledValue` - 需要禁用的选项值
- `initValue` - 初始路径值
- `value` - 当前值
- `placeholder` - 占位提示
- `allowClear` - 允许清除
- `disabled` - 是否禁用
- `onChange` - 选中变化回调
- `onLoadSonData` - 加载子节点参数构造函数

**示例:**

```tsx
<RemoteCascader
  api="/api/regions"
  labelKey="name"
  valueKey="code"
  initValue={['110000', '110100']}
  onChange={(values) => console.log(values)}
  onLoadSonData={(option) => ({ parentId: option.value })}
/>
```

#### SearchBar

自适应搜索栏组件，与 Redux 集成；桌面/中屏（容器宽度 `>= 600px`）自动呈现单行 LightFilter + 更多筛选浮层与已生效条件 `ActiveFilterBar`，窄屏/移动端（`< 600px`）自动切换为紧凑快捷搜索条 + 底部筛选抽屉。

**Props:**
- `modelName` - Redux 模块名称（必需）
- `moreItem` - **即将废弃（`@deprecated`）**：请直接将所有 `SearchBar.Item` 按优先级写在 `children` 中，组件会根据容器宽度自动折叠到筛选浮层或移动端抽屉
- `addMenuIcon` - 自定义新增按钮图标（默认 `<PlusOutlined />`）
- `showAddMenuIcon` - 是否展示新增按钮图标（默认 `true`）
- `disabled` - 禁用所有按钮
- `paramName` - 查询参数字段名（默认 `'queryParam'`）
- `dataStore` - 数据存储字段名（默认 `'pageData'`）
- `queryMethod` - 查询方法名（默认 `'getPageInfo'`）
- `onValuesChange` - 表单值变化回调
- `onSearch` - 搜索前数据处理函数
- `showAddMenu` / `addMenuCode` / `addMenuName` / `onClickAdd` - 新增按钮控制与权限编码
- `showDeleteMenu` / `deleteMenuCode` / `deleteMenuName` / `onClickDelete` - 删除按钮控制与权限编码

**示例:**

```tsx
<SearchBar modelName="user" showAddMenu addMenuCode="user.create" onClickAdd={handleAdd}>
  <SearchBar.Item label="用户名" name="username">
    <Input placeholder="请输入用户名" />
  </SearchBar.Item>
  <SearchBar.Item label="状态" name="status">
    <Select options={statusOptions} />
  </SearchBar.Item>
</SearchBar>
```

#### ImageUpload

图片上传组件，支持裁切、旋转、自定义上传和 Base64 模式，支持继承 Ant Design 表单禁用状态。

**Props:**
- `limit` - 张数限制（默认 `1`）
- `aspect` - 裁切宽高比（默认 `1`）
- `showGrid` - 显示裁切网格（默认 `true`）
- `quality` - 图片质量 0-1（默认 `1`）
- `rotationSlider` - 启用旋转
- `cropShape` - 裁切形状（`'rect' | 'round'`，默认 `'rect'`）
- `value` - 图片地址
- `onChange` - 变化回调
- `enabledUpload` - 启用上传到服务器（默认 `true`）
- `disabled` - 是否禁用
- `needCrop` - 是否需要裁剪（默认 `true`）
- `uploadUrl` - 上传接口地址

**示例:**

```tsx
<ImageUpload
  value={imageUrl}
  onChange={(url) => setImageUrl(url)}
  uploadUrl="/api/upload"
  cropShape="round"
  aspect={1}
/>
```

#### RemoteTableSelect

表格选择器，在模态框中展示远程表格进行选择，已选项支持彩色标签展示、上下排序与删除。

**Props:**
- 继承 `RemoteTable` 的所有属性
- `placeholder` - 占位提示
- `limit` - 最大可选数量（`1` 时自动切换单选 Radio，默认无限制）
- `labelKey` - 显示字段名（默认 `'name'`）
- `labelRender` - 自定义标签渲染函数
- `showSort` - 显示排序按钮（默认 `false`）
- `disabled` - 是否禁用
- `value` - 当前值
- `onChange` - 变化回调

**示例:**

```tsx
<RemoteTableSelect
  modelName="product"
  columns={columns}
  labelKey="name"
  limit={5}
  showSort
  onChange={(selected) => console.log(selected)}
/>
```

#### DrawerRemoteTableSelect

抽屉式表格选择器，内置 `Drawer` + `SearchBar` + `RemoteTable` 与底部已选汇总栏，移动端自动全宽铺满。

**Props:**
- 继承 `RemoteTable` 的所有属性
- `limit` - 最大可选数量（`1` 时切换单选）
- `open` - 是否打开抽屉
- `onClose` - 关闭回调
- `width` - 抽屉宽度
- `title` - 抽屉标题
- `onSearch` - 搜索回调
- `returnSourceData` - 返回原始数据（默认 `false`）
- `disabled` - 是否禁用
- `value` - 当前值
- `onChange` - 变化回调

**示例:**

```tsx
<DrawerRemoteTableSelect
  modelName="user"
  columns={columns}
  open={visible}
  onClose={() => setVisible(false)}
  title="选择用户"
  limit={10}
  onChange={(selected) => console.log(selected)}
/>
```

#### RemoteModalSelect

轻量模态框表格选择器，仅渲染触发按钮与弹窗表格，已选结果由业务侧自定义渲染。

**Props:**
- `primaryKey` - 主键字段（默认 `'id'`）
- `limit` - 最大可选数量
- `disabled` - 是否禁用
- `onSubmit` - 提交回调
- `value` - 当前值
- `tableProp` - 表格属性配置（`RemoteTableProp`）

**示例:**

```tsx
<RemoteModalSelect
  tableProp={{
    modelName: 'product',
    columns: columns,
  }}
  limit={5}
  onSubmit={(selected) => console.log(selected)}
/>
```

---

### UI 与响应式组件

#### Link

行内链接组件，基于 `react-router` 的 `Link` 封装。

**Props:**
- `to` - 跳转路径（必需）
- `children` - 子元素

**示例:**

```tsx
<Link to="/dashboard">前往控制台</Link>
```

#### Loading

局部加载组件，在内容上方叠加加载动画。

**Props:**
- `loading` - 是否显示加载状态（默认 `false`）
- `children` - 子组件内容

**示例:**

```tsx
<Loading loading={isLoading}>
  <YourContent />
</Loading>
```

#### ModalAvatar

模态框头像组件，悬停提示并支持点击弹窗预览大图。

**Props:**
- `src` - 图片地址（必需）

**示例:**

```tsx
<ModalAvatar src="/avatar.jpg" />
```

#### Drawer

抽屉组件，基于 Ant Design `Drawer` 封装，提供头部返回式关闭按钮，并在设置 `footer` 时启用弹性内容高度。

**Props:**
- 继承 Ant Design `DrawerProps`
- `closeTxt` - 关闭按钮文本（默认 `'关闭'`）
- `showCloseButton` - 是否显示头部关闭按钮（默认 `true`）
- `title` - 抽屉标题
- `footer` - 底部栏内容
- `onClose` - 关闭回调

**示例:**

```tsx
<Drawer
  open={visible}
  title="详情"
  onClose={handleClose}
  closeTxt="返回"
>
  <YourContent />
</Drawer>
```

#### Grid 与 useResponsive

响应式断点组件与 Hook，基于 Ant Design 标准断点（`xs` / `sm` / `md` / `lg` / `xl` / `xxl`）监听窗口变化。

**Grid Props:**
- `onChange` - 窗口尺寸变化回调 `(type, width) => void`
- `responsive` - 仅在指定断点（或断点数组）下渲染子组件
- `style` - 自定义样式
- `debounceDelay` - 防抖延迟（默认 `150`ms）

**useResponsive 返回值：**
- `{ type, width, isMobile, isTablet, isDesktop, breakpoints }`

**示例:**

```tsx
const { isMobile, type } = useResponsive();

<Grid
  onChange={(bp, width) => console.log(bp, width)}
  responsive={['lg', 'xl', 'xxl']}
>
  <DesktopContent />
</Grid>
```

---

### 页面与路由组件

#### ErrorPage / NoFoundPage / NotAuthorizedPage

开箱即用的 500 / 404 / 403 结果页组件（已内置 `withRoute`，默认点击返回首页跳转 `'/'`）。

**Props:**
- `status` - 状态码（默认分别为 `'500'` / `'404'` / `'403'`）
- `title` - 标题
- `subTitle` - 副标题
- `onBackHome` - 自定义返回首页回调

**示例:**

```tsx
<ErrorPage onBackHome={() => navigate('/')} />
<NoFoundPage onBackHome={() => navigate('/')} />
<NotAuthorizedPage onBackHome={() => navigate('/')} />
```

#### Redirect

路由重定向组件，支持条件重定向并自动保留查询参数与路由状态。

**Props:**
- `from` - 源路径（可选，不提供则无条件重定向）
- `to` - 目标路径（必需）
- `state` - 传递的状态

**示例:**

```tsx
<Redirect from="/old-path" to="/new-path" />
<Redirect to="/home" />
```

---

### 通知组件

#### ErrorNotification

错误通知内容组件，用于在 Ant Design `notification` 的 `description` 中显示格式化的错误信息。

**Props:**
- `data` - 错误数据对象（包含 `msg` 和可选 `code`）
- `message` - 直接传递错误消息（优先级低于 `data.msg`）
- `title` - 标题（默认 `'错误信息:'`）
- `titleStyle` / `contentStyle` / `containerStyle` - 自定义样式

**示例:**

```tsx
import { notification } from 'antd';
import { ErrorNotification } from 'ez-react-antd';

notification.error({
  title: '错误代码: 500',
  description: <ErrorNotification data={{ code: 500, msg: '服务器错误' }} />,
  duration: 10,
});
```

---

### 高阶组件（HOC）

- `withRoute` - 为类组件注入 `navigate`、`location`、`params`、`searchParams`、`setSearchParams`
- `withRedux` - 将 Redux state 与 `dispatch` 映射到组件 props
- `withEzAntdConfig` - 为类组件注入 `ezAntdConfig` 与 `updateEzAntdConfig`
- `withAuth` - 按 `permission` / `role` 及登录态自动鉴权，未通过时重定向至 `loginPath` 或 `forbiddenPath`
- `withRouteAuth` - 基于当前路由路径与 `getRoutePermissions()` 配置自动鉴权拦截

## 🔧 开发与示例

```bash
# 安装依赖
npm install

# 启动全组件交互示例（Vite 实时热更新源码）
npm run dev:example

# 监听模式构建组件库
npm run watch

# 完整构建（Lint + 类型检查 + Vite 打包）
npm run build

# 类型检查
npm run type-check

# 代码检查（ESLint 10 Flat Config）
npm run lint

# 运行单元测试 / 覆盖率报告
npm test -- --run
npm run test:coverage

# 启动 / 构建 Storybook
npm run storybook
npm run build-storybook
```

## 📝 TypeScript

所有组件、Hook 与 HOC 均提供完整的 TypeScript 类型定义和 JSDoc 注释：

```tsx
import { RemoteSelect, type RemoteSelectProp } from 'ez-react-antd';

const props: RemoteSelectProp = {
  api: '/api/users',
  labelKey: 'name',
  valueKey: 'id',
  onChange: (value) => console.log(value),
};
```

## 🌐 浏览器支持

- Chrome >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

## 📄 License

MIT

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！
