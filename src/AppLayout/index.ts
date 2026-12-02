import AppLayout from './AppLayout';
import { MenuDef } from './SiderMenu';

export default AppLayout;
/**
 * 历史兼容导出别名
 * @deprecated 请使用 AppLayout
 */
export const AdminLayout = AppLayout;
export type { MenuDef };
export type { AppLayoutProps, AdminLayoutProp } from './AppLayout';
export type { HeaderUserMenuItem } from './HeaderMenu';
export type { MobileTabBarProp } from './MobileTabBar';
export type {
  LayoutTheme,
  LayoutThemeMode,
  LayoutThemeColorPreset,
  LayoutThemeConfig,
} from '../ThemeSwitcher';
