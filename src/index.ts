// 导出所有组件
import type { TableProps as AntdTableProps } from 'antd';

export { default as Grid, useResponsive } from './Grid';
export { default as Loading } from './Loading';
export { default as Drawer } from './Drawer';
export { default as RemoteSelect } from './RemoteSelect';
export { default as RemoteTable } from './RemoteTable';
export { default as SearchBar } from './SearchBar';
export { default as Link } from './Link';
export { default as RemoteCascader } from './RemoteCascader';
export { default as RemoteTree } from './RemoteTree';
export { default as ImageUpload } from './ImageUpload';
export { default as RemoteTableSelect } from './RemoteTableSelect';
export { default as RemoteModalSelect } from './RemoteModalSelect';
export { default as ErrorNotification } from './ErrorNotification';
export { default as IconSelect } from './IconSelect';
export { default as IconShow } from './IconSelect/IconShow';
// eslint-disable-next-line @typescript-eslint/no-deprecated -- 保留历史兼容别名 AdminLayout 的对外导出
export { default as AppLayout, AdminLayout } from './AppLayout';
export {
    default as PortalLayout,
    PORTAL_LAYOUT_CONSTANTS,
    PORTAL_THEME,
    PortalHeaderMenu,
    PortalSiderMenu,
    PortalTopTabBar,
    PortalIframeContainer,
    PortalTabActionFloat,
    buildMenuIndex,
    buildMenuPath,
    normalizeMenuPathToCurrentOrigin,
} from './PortalLayout';
export { default as ErrorPage } from './ErrorPage';
export { default as NoFoundPage } from './NoFoundPage';
export { default as NotAuthorizedPage } from './NotAuthorizedPage';
export { default as Redirect } from './Redirect';
export { default as withRoute } from './hoc/withRoute';
export { default as withAuth } from './hoc/withAuth';
export { default as withRouteAuth } from './hoc/withRouteAuth';
export { default as withRedux } from './hoc/withRedux';
export { default as withEzAntdConfig } from './hoc/withEzAntdConfig';
export {
    ConfigProvider,
    useConfig,
    useUpdateConfig,
    ConfigContext,
    getFirstAccessibleRoute,
    getRoutePermission,
    getFeaturePointPermission,
    hasFeaturePointPermission,
    hasRoutePermission,
    hasAuthPermission
} from './ConfigProvider';
export { default as DrawerRemoteTableSelect } from './DrawerRemoteTableSelect';
export { default as ModalAvatar } from './ModalAvatar';
export { default as TableActions } from './TableActions';
export { default as Auth } from './Auth';
export { default as FeaturePoint } from './FeaturePoint';
export {
    createEzStyle,
    useEzToken,
    useEzAppFeedback,
    joinClassNames,
    withAlpha,
    mixColors,
    isDarkThemeToken,
    isDarkColor,
} from './theme';
export {
    EZ_THEME_SYNC_STORAGE_KEY,
    EZ_THEME_SYNC_MESSAGE_TYPE,
    EZ_THEME_SYNC_REQUEST_TYPE,
    readSyncedLayoutTheme,
    writeSyncedLayoutTheme,
    buildAntdThemeFromLayoutConfig,
    broadcastThemeToIframe,
    useSyncedLayoutTheme,
} from './ThemeSwitcher';

// 类型导出
export type { WidthType, GridProp, UseResponsiveResult } from './Grid';
export type { LoadingProp } from './Loading';
export type { DrawerClassProps } from './Drawer';
export type { RemoteSelectProp } from './RemoteSelect';
export type { RemoteTableProp } from './RemoteTable';
export type {
    SearchBarProps,
    SearchBarItemProps,
    SearchBarExtraAction,
    SearchBarExtraActionTone,
} from './SearchBar';
export type { LinkProp } from './Link';
export type { RemoteCascaderProp } from './RemoteCascader';
export type { RemoteTreeProp } from './RemoteTree';
export type { ImageUploadProp } from './ImageUpload';
export type { RemoteTableSelectProp } from './RemoteTableSelect';
export type { RemoteModalSelectProp } from './RemoteModalSelect';
export type { IconSelectProps } from './IconSelect';
export type { IconShowProps } from './IconSelect/IconShow';
export type {
    AppLayoutProps,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- 保留历史兼容类型别名 AdminLayoutProp 的对外导出
    AdminLayoutProp,
    MenuDef,
    HeaderUserMenuItem,
    LayoutTheme,
    LayoutThemeMode,
    LayoutThemeColorPreset,
    LayoutThemeConfig,
} from './AppLayout';
export type {
    PortalTheme,
    PortalThemeMode,
    PortalThemeColorPreset,
    PortalThemeConfig,
    PortalMenuOpenType,
    PortalMenuType,
    PortalMenuItem,
    PortalTabItem,
    PortalUserInfo,
    PortalHeaderUserMenuItem,
    PortalHeaderMenuProps,
    PortalHomeTabConfig,
    PortalOpenTabOptions,
    PortalHomeRenderContext,
    PortalTabRenderHelpers,
    PortalTabActionItem,
    PortalMenuPermissionChecker,
    PortalPersistedTab,
    PortalPersistedTabsState,
    PortalRestorableTab,
    PortalLayoutRef,
    PortalLayoutProps,
    PortalSiderMenuProps,
    PortalTopTabBarProps,
    PortalIframeContainerProps,
    PortalTabActionFloatProps,
    PortalMenuIndex,
} from './PortalLayout';
export type { EzAntdConfig, RoutePermissionMap, FeaturePointPermissionMap, AuthPermissionOptions } from './ConfigProvider';
export type { ActionConfig, ActionType, TableActionsProps } from './TableActions';
export type { AuthProps } from './Auth';
export type { FeaturePointProps } from './FeaturePoint';
export type { WithRouteProps } from './hoc/withRoute';
export type { WithAuthProps } from './hoc/withAuth';
export type { WithReduxProps } from './hoc/withRedux';
export type { WithEzAntdConfigProps } from './hoc/withEzAntdConfig';
export type {
    EzStyleContext,
    CreateEzStyleOptions,
    UseEzStyleResult,
    EzAppFeedback,
} from './theme';
export type {
    LayoutThemeSyncPayload,
    LayoutThemeSyncMessage,
    LayoutThemeSyncRequestMessage,
    UseSyncedLayoutThemeOptions,
    UseSyncedLayoutThemeResult,
} from './ThemeSwitcher';

// 重新导出 antd 常用类型,确保类型一致性
export type { TableColumnsType as ColumnsType, TableColumnType as ColumnType, TableProps } from 'antd';
export type TableRowSelection<T = any> = NonNullable<AntdTableProps<T>['rowSelection']>;
