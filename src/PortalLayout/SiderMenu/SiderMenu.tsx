import React, { useMemo, useState } from 'react';
import { Menu } from 'antd';
import type { MenuProps } from 'antd';
import type { PortalMenuItem, PortalMenuPermissionChecker, PortalTheme } from '../types';
import {
  buildMenuIndex,
  getParentMenuIds,
  isMenuVisibleInNav,
  normalizeMenuType,
  renderPortalIcon,
} from '../utils';
import './SiderMenu.less';

/**
 * 门户侧边栏导航菜单属性
 */
export interface PortalSiderMenuProps {
  /** 菜单树数据 */
  menus: PortalMenuItem[];
  /** 当前选中菜单 ID */
  currentMenuId?: string;
  /** 菜单主题，默认 'dark' */
  theme?: PortalTheme;
  /** 点击菜单回调 */
  onClickMenu?: (menu: PortalMenuItem, menuParam?: string) => void;
  /** 侧边栏是否处于收起状态 */
  collapsed?: boolean;
  /** 自定义菜单权限校验函数 */
  checkMenuPermission?: PortalMenuPermissionChecker;
}

type AntdMenuItem = NonNullable<MenuProps['items']>[number];

/**
 * 递归构建 Ant Design Menu items
 */
function constructMenuItems(
  menuList: PortalMenuItem[],
  checkPermission?: PortalMenuPermissionChecker
): MenuProps['items'] {
  if (!menuList || menuList.length === 0) {
    return [];
  }

  const items: AntdMenuItem[] = [];

  for (const menu of menuList) {
    if (!menu || !menu.id) {
      continue;
    }
    if (checkPermission && !checkPermission(menu)) {
      continue;
    }
    if (!isMenuVisibleInNav(menu)) {
      continue;
    }

    const iconNode = renderPortalIcon(menu.icon);

    if (menu.children && menu.children.length > 0) {
      const childItems = constructMenuItems(menu.children, checkPermission);
      if (!childItems || childItems.length === 0) {
        continue;
      }
      items.push({
        key: menu.id,
        label: menu.title,
        icon: iconNode,
        children: childItems,
      });
      continue;
    }

    const normalizedType = normalizeMenuType(menu.type);
    if (normalizedType === 'group' || normalizedType === 'business') {
      continue;
    }

    items.push({
      key: menu.id,
      label: menu.title,
      icon: iconNode,
    });
  }

  return items;
}

/**
 * 门户侧边栏导航菜单组件
 */
const SiderMenu: React.FC<PortalSiderMenuProps> = ({
  menus,
  currentMenuId,
  theme = 'dark',
  onClickMenu,
  collapsed = false,
  checkMenuPermission,
}) => {
  const [prevMenus, setPrevMenus] = useState<PortalMenuItem[]>(menus);
  const [prevCurrentMenuId, setPrevCurrentMenuId] = useState<string | undefined>(currentMenuId);
  const [userOpenKeys, setUserOpenKeys] = useState<string[] | undefined>(undefined);

  // 菜单树或当前激活菜单变化时重置手动展开记录，自动展开新激活菜单的父级链
  if (prevMenus !== menus || prevCurrentMenuId !== currentMenuId) {
    if (prevMenus !== menus) {
      setPrevMenus(menus);
    }
    if (prevCurrentMenuId !== currentMenuId) {
      setPrevCurrentMenuId(currentMenuId);
    }
    if (userOpenKeys !== undefined) {
      setUserOpenKeys(undefined);
    }
  }

  const menuIndex = useMemo(() => buildMenuIndex(menus), [menus]);

  const menuItems = useMemo(
    () => constructMenuItems(menus, checkMenuPermission),
    [menus, checkMenuPermission]
  );

  const autoOpenKeys = useMemo(
    () => (currentMenuId ? getParentMenuIds(currentMenuId, menuIndex) : []),
    [currentMenuId, menuIndex]
  );

  const selectedKeys = useMemo(
    () => (currentMenuId ? [currentMenuId] : []),
    [currentMenuId]
  );

  const handleMenuClick: MenuProps['onClick'] = (info) => {
    const menu = menuIndex.menuMap.get(info.key);
    if (!menu) {
      return;
    }
    onClickMenu?.(menu, menu.menuParam);
  };

  const handleOpenChange: MenuProps['onOpenChange'] = (keys) => {
    setUserOpenKeys(keys);
  };

  const menuClassName =
    theme === 'dark'
      ? 'portal_sider_menu portal_sider_menu_dark'
      : 'portal_sider_menu portal_sider_menu_light';

  return (
    <Menu
      theme={theme}
      className={menuClassName}
      mode="inline"
      inlineIndent={12}
      onClick={handleMenuClick}
      onOpenChange={handleOpenChange}
      selectedKeys={selectedKeys}
      openKeys={collapsed ? undefined : (userOpenKeys ?? autoOpenKeys)}
      items={menuItems}
    />
  );
};

export default SiderMenu;
