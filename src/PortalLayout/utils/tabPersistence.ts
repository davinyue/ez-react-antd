import { PORTAL_LAYOUT_CONSTANTS } from '../constants';
import type {
  PortalMenuItem,
  PortalMenuPermissionChecker,
  PortalPersistedTab,
  PortalPersistedTabsState,
  PortalRestorableTab,
  PortalTabItem,
} from '../types';
import { buildMenuMap, isTabOpenableMenu } from './menuUtils';

/**
 * 将当前页签列表序列化为可持久化的轻量状态
 *
 * @param tabs 当前页签列表
 * @param activeTabKey 当前激活页签 key
 * @param homeTabKey 首页页签 key
 * @returns 可持久化的页签状态
 */
export function serializeTabs(
  tabs: PortalTabItem[],
  activeTabKey: string,
  homeTabKey: string = PORTAL_LAYOUT_CONSTANTS.DEFAULT_HOME_TAB_KEY
): PortalPersistedTabsState {
  const persistedTabs: PortalPersistedTab[] = tabs
    .filter((tab) => Boolean(tab.key) && !tab.isHome && tab.key !== homeTabKey)
    .map((tab) => ({
      key: String(tab.key),
      menuParam: tab.menuParam,
    }));

  const hasActiveTab = persistedTabs.some((tab) => tab.key === activeTabKey);
  return {
    activeTabKey: hasActiveTab ? activeTabKey : persistedTabs[0]?.key || homeTabKey,
    tabs: persistedTabs,
  };
}

/**
 * 从 localStorage 安全读取持久化的页签状态
 *
 * @param storageKey 存储键名
 * @param homeTabKey 默认回退的首页页签 key
 * @returns 持久化页签状态或 null
 */
export function readPersistedTabs(
  storageKey: string,
  homeTabKey: string = PORTAL_LAYOUT_CONSTANTS.DEFAULT_HOME_TAB_KEY
): PortalPersistedTabsState | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }

  try {
    const rawValue = window.localStorage.getItem(storageKey);
    if (!rawValue) {
      return null;
    }

    const parsed = JSON.parse(rawValue) as Partial<PortalPersistedTabsState> | null;
    if (!parsed || !Array.isArray(parsed.tabs)) {
      return null;
    }

    return {
      activeTabKey: typeof parsed.activeTabKey === 'string' ? parsed.activeTabKey : homeTabKey,
      tabs: parsed.tabs
        .filter((tab): tab is PortalPersistedTab => Boolean(tab) && typeof tab.key === 'string')
        .map((tab) => ({
          key: tab.key,
          menuParam: typeof tab.menuParam === 'string' ? tab.menuParam : undefined,
        })),
    };
  } catch {
    return null;
  }
}

/**
 * 将页签状态写入 localStorage
 *
 * @param storageKey 存储键名
 * @param persistedTabs 页签状态
 */
export function writePersistedTabs(
  storageKey: string,
  persistedTabs: PortalPersistedTabsState
): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(persistedTabs));
  } catch {
    // 忽略隐私模式或存储配额异常
  }
}

/**
 * 移除 localStorage 中保存的页签状态
 *
 * @param storageKey 存储键名
 */
export function removePersistedTabs(storageKey: string): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // 忽略存储访问异常
  }
}

/**
 * 根据最新菜单树和权限过滤可恢复的页签列表
 *
 * @param persistedTabs 持久化的页签元数据列表
 * @param menus 最新菜单树
 * @param checkPermission 菜单权限校验函数
 * @returns 可恢复的页签列表
 */
export function filterRestorableTabs(
  persistedTabs: PortalPersistedTab[],
  menus: PortalMenuItem[],
  checkPermission: PortalMenuPermissionChecker
): PortalRestorableTab[] {
  const menuMap = buildMenuMap(menus || []);
  const seenKeys = new Set<string>();

  return persistedTabs.reduce<PortalRestorableTab[]>((result, persistedTab) => {
    if (!persistedTab.key || seenKeys.has(persistedTab.key)) {
      return result;
    }
    const menu = menuMap.get(persistedTab.key);
    if (!isTabOpenableMenu(menu, checkPermission)) {
      return result;
    }
    seenKeys.add(persistedTab.key);
    result.push({
      menu,
      menuParam: persistedTab.menuParam,
    });
    return result;
  }, []);
}

/**
 * 解析恢复页签后应激活的页签 key
 *
 * @param restorableTabs 可恢复页签列表
 * @param persistedActiveKey 持久化记录中的激活页签 key
 * @param preferredActiveKey 外部或初始参数指定的优先激活页签 key
 * @param homeTabKey 默认首页页签 key
 * @returns 最终激活页签 key
 */
export function resolveRestoredActiveKey(
  restorableTabs: PortalRestorableTab[],
  persistedActiveKey?: string,
  preferredActiveKey?: string,
  homeTabKey: string = PORTAL_LAYOUT_CONSTANTS.DEFAULT_HOME_TAB_KEY
): string {
  if (preferredActiveKey && restorableTabs.some((item) => item.menu.id === preferredActiveKey)) {
    return preferredActiveKey;
  }
  if (persistedActiveKey && restorableTabs.some((item) => item.menu.id === persistedActiveKey)) {
    return persistedActiveKey;
  }
  return restorableTabs[0]?.menu.id || homeTabKey;
}
