import { describe, it, expect, vi } from 'vitest';
import type { PortalMenuItem } from '../types';
import {
  addTimestampToPath,
  appendMenuParamToPath,
  buildMenuIndex,
  buildMenuMap,
  buildMenuPath,
  createPortalPermissionChecker,
  findMenu,
  findTopMenu,
  getParentMenuIds,
  hasAccessibleNavigationMenu,
  isMenuOpenable,
  isMenuVisibleInNav,
  isTabOpenableMenu,
  normalizeMenuPathToCurrentOrigin,
  normalizeMenuType,
  normalizeOpenType,
} from './menuUtils';

describe('PortalLayout menuUtils', () => {
  describe('buildMenuIndex, findTopMenu, getParentMenuIds', () => {
    it('builds menuMap, parentMap, and topMenuMap for nested trees without parentId', () => {
      const leaf: PortalMenuItem = {
        id: 'user-list',
        title: '用户列表',
        path: '/users',
      };
      const group: PortalMenuItem = {
        id: 'iam-group',
        title: '权限中心',
        type: 'group',
        children: [leaf],
      };
      const sys: PortalMenuItem = {
        id: 'sys-core',
        title: '基础平台',
        type: 'business',
        parentId: '$',
        children: [group],
      };

      const index = buildMenuIndex([sys]);

      expect(index.menuMap.get('user-list')).toBe(leaf);
      expect(index.parentMap.has('sys-core')).toBe(false);
      expect(index.parentMap.get('iam-group')).toBe('sys-core');
      expect(index.parentMap.get('user-list')).toBe('iam-group');
      expect(index.topMenuMap.get('sys-core')).toBe(sys);
      expect(index.topMenuMap.get('iam-group')).toBe(sys);
      expect(index.topMenuMap.get('user-list')).toBe(sys);

      expect(findTopMenu('user-list', index)).toBe(sys);
      expect(findTopMenu('missing', index)).toBeUndefined();
      expect(getParentMenuIds('user-list', index)).toEqual(['iam-group', 'sys-core']);
      expect(getParentMenuIds('sys-core', index)).toEqual([]);
    });

    it('resolves topMenu and parent chain for flat menus using explicit parentId', () => {
      const sys: PortalMenuItem = { id: 'sys-1', title: '系统一', parentId: '$' };
      const group: PortalMenuItem = { id: 'grp-1', title: '分组一', parentId: 'sys-1' };
      const leaf: PortalMenuItem = { id: 'leaf-1', title: '页面一', parentId: 'grp-1', path: '/p1' };

      // 子节点排在父节点之前传入，验证二次遍历修复 topMenuMap
      const index = buildMenuIndex([leaf, group, sys]);

      expect(index.parentMap.get('leaf-1')).toBe('grp-1');
      expect(index.parentMap.get('grp-1')).toBe('sys-1');
      expect(index.parentMap.has('sys-1')).toBe(false);
      expect(findTopMenu('leaf-1', index)).toBe(sys);
      expect(getParentMenuIds('leaf-1', index)).toEqual(['grp-1', 'sys-1']);

      // 也兼容直接传 Map<string, PortalMenuItem>
      const map = buildMenuMap([leaf, group, sys]);
      expect(findMenu('leaf-1', map)).toBe(leaf);
      expect(findTopMenu('leaf-1', map)).toBe(sys);
      expect(findTopMenu('missing', map)).toBeUndefined();
      expect(getParentMenuIds('leaf-1', map)).toEqual(['grp-1', 'sys-1']);
    });

    it('guards against circular parentId references without infinite recursion', () => {
      const nodeA: PortalMenuItem = { id: 'a', title: 'A', parentId: 'b' };
      const nodeB: PortalMenuItem = { id: 'b', title: 'B', parentId: 'a' };

      const index = buildMenuIndex([nodeA, nodeB]);
      expect(findTopMenu('a', index)).toBeDefined();
      expect(getParentMenuIds('a', index)).toEqual(['b']);

      const map = new Map<string, PortalMenuItem>([
        ['a', nodeA],
        ['b', nodeB],
      ]);
      expect(findTopMenu('a', map)).toBe(nodeB);
      expect(getParentMenuIds('a', map)).toEqual(['b']);
    });

    it('handles empty or malformed menu inputs safely', () => {
      const emptyIndex = buildMenuIndex([]);
      expect(emptyIndex.menuMap.size).toBe(0);

      const partialIndex = buildMenuIndex([{ id: '', title: '无效' } as PortalMenuItem]);
      expect(partialIndex.menuMap.size).toBe(0);
    });
  });

  describe('normalizeOpenType & normalizeMenuType & isMenuVisibleInNav', () => {
    it('normalizes openType case-insensitively and defaults to iframe', () => {
      expect(normalizeOpenType('window')).toBe('window');
      expect(normalizeOpenType('WINDOW')).toBe('window');
      expect(normalizeOpenType('custom')).toBe('custom');
      expect(normalizeOpenType('CUSTOM')).toBe('custom');
      expect(normalizeOpenType('iframe')).toBe('iframe');
      expect(normalizeOpenType('IFRAME')).toBe('iframe');
      expect(normalizeOpenType(undefined)).toBe('iframe');
    });

    it('normalizes menuType case-insensitively', () => {
      expect(normalizeMenuType('menu')).toBe('menu');
      expect(normalizeMenuType('MENU')).toBe('menu');
      expect(normalizeMenuType('group')).toBe('group');
      expect(normalizeMenuType('GROUP')).toBe('group');
      expect(normalizeMenuType('business')).toBe('business');
      expect(normalizeMenuType('BUSINESS')).toBe('business');
      expect(normalizeMenuType(undefined)).toBeUndefined();
    });

    it('checks nav visibility based on visible !== false', () => {
      expect(isMenuVisibleInNav({ id: '1', title: '默认可见' })).toBe(true);
      expect(isMenuVisibleInNav({ id: '2', title: '显式可见', visible: true })).toBe(true);
      expect(isMenuVisibleInNav({ id: '3', title: '隐藏菜单', visible: false })).toBe(false);
    });
  });

  describe('createPortalPermissionChecker', () => {
    it('prefers custom checkMenuPermission when provided', () => {
      const custom = vi.fn(() => false);
      const hasPermission = vi.fn(() => true);
      const checker = createPortalPermissionChecker({
        checkMenuPermission: custom,
        hasPermission,
      });

      const menu: PortalMenuItem = { id: 'm1', title: 'M1', permission: 'sys:view' };
      expect(checker(menu)).toBe(false);
      expect(custom).toHaveBeenCalledWith(menu);
      expect(hasPermission).not.toHaveBeenCalled();
    });

    it('treats empty array or blank permission/role values as unrestricted', () => {
      const hasPermission = vi.fn(() => false);
      const hasRole = vi.fn(() => false);
      const checker = createPortalPermissionChecker({ hasPermission, hasRole });

      expect(checker({ id: 'm1', title: 'M1', permission: [], role: [] })).toBe(true);
      expect(checker({ id: 'm2', title: 'M2', permission: '   ', role: '' })).toBe(true);
      expect(checker({ id: 'm3', title: 'M3' })).toBe(true);
      expect(hasPermission).not.toHaveBeenCalled();
      expect(hasRole).not.toHaveBeenCalled();
    });

    it('validates both hasPermission and hasRole from ConfigProvider', () => {
      const checker = createPortalPermissionChecker({
        hasPermission: (perm) => perm === 'user:read',
        hasRole: (role) => role === 'admin',
      });

      expect(
        checker({ id: 'ok', title: 'OK', permission: 'user:read', role: 'admin' })
      ).toBe(true);
      expect(
        checker({ id: 'no-perm', title: 'NoPerm', permission: 'user:write', role: 'admin' })
      ).toBe(false);
      expect(
        checker({ id: 'no-role', title: 'NoRole', permission: 'user:read', role: 'guest' })
      ).toBe(false);
    });
  });

  describe('isMenuOpenable & hasAccessibleNavigationMenu', () => {
    it('allows hidden menus to be opened while blocking group and business nodes', () => {
      const hiddenLeaf: PortalMenuItem = {
        id: 'hidden-detail',
        title: '隐藏详情页',
        path: '/detail',
        visible: false,
      };
      const groupNode: PortalMenuItem = {
        id: 'group-node',
        title: '分组节点',
        type: 'GROUP',
        path: '/group',
      };
      const businessNode: PortalMenuItem = {
        id: 'biz-node',
        title: '业务系统',
        type: 'business',
        path: '/biz',
      };
      const explicitMenu: PortalMenuItem = {
        id: 'explicit-menu',
        title: '显式菜单',
        type: 'MENU',
      };
      const implicitCustomLeaf: PortalMenuItem = {
        id: 'custom-leaf',
        title: '自定义页签',
        openType: 'custom',
      };
      const emptyLeaf: PortalMenuItem = {
        id: 'empty-leaf',
        title: '空叶子',
      };
      const parentWithChildren: PortalMenuItem = {
        id: 'parent',
        title: '父节点',
        path: '/parent',
        children: [hiddenLeaf],
      };

      expect(isMenuOpenable(undefined)).toBe(false);
      expect(isMenuOpenable(hiddenLeaf)).toBe(true);
      expect(isMenuOpenable(groupNode)).toBe(false);
      expect(isMenuOpenable(businessNode)).toBe(false);
      expect(isMenuOpenable(explicitMenu)).toBe(true);
      expect(isMenuOpenable(implicitCustomLeaf)).toBe(true);
      expect(isMenuOpenable(emptyLeaf)).toBe(false);
      expect(isMenuOpenable(parentWithChildren)).toBe(false);
      expect(isMenuOpenable(hiddenLeaf, () => false)).toBe(false);
    });

    it('checks whether a navigation menu or subtree is accessible', () => {
      const allowAll = createPortalPermissionChecker();
      const denySecret = createPortalPermissionChecker({
        hasPermission: (p) => p !== 'secret',
      });

      const hiddenMenu: PortalMenuItem = { id: 'h', title: '隐藏', visible: false, path: '/h' };
      const leafMenu: PortalMenuItem = { id: 'l', title: '叶子', path: '/l' };
      const parentWithOnlyHidden: PortalMenuItem = {
        id: 'p1',
        title: '空父级',
        children: [hiddenMenu, { id: 's', title: '无权限', permission: 'secret', path: '/s' }],
      };
      const parentWithValidChild: PortalMenuItem = {
        id: 'p2',
        title: '有效父级',
        children: [hiddenMenu, leafMenu],
      };

      expect(hasAccessibleNavigationMenu(hiddenMenu, allowAll)).toBe(false);
      expect(hasAccessibleNavigationMenu(leafMenu, allowAll, false)).toBe(true);
      expect(hasAccessibleNavigationMenu(leafMenu, allowAll, true)).toBe(false);
      expect(hasAccessibleNavigationMenu(parentWithOnlyHidden, denySecret, true)).toBe(false);
      expect(hasAccessibleNavigationMenu(parentWithValidChild, denySecret, true)).toBe(true);

      // 空 group / business 节点即使 children 为空或未传也应返回 false
      expect(hasAccessibleNavigationMenu({ id: 'g1', title: '空分组', type: 'group' }, allowAll)).toBe(
        false
      );
      expect(
        hasAccessibleNavigationMenu(
          { id: 'g2', title: '空分组2', type: 'GROUP', children: [] },
          allowAll
        )
      ).toBe(false);
      expect(
        hasAccessibleNavigationMenu(
          { id: 'b1', title: '空系统', type: 'business', children: [] },
          allowAll
        )
      ).toBe(false);
    });

    it('checks isTabOpenableMenu excluding window openType', () => {
      const iframeMenu: PortalMenuItem = {
        id: 'm-iframe',
        title: 'Iframe页',
        path: '/iframe',
        openType: 'iframe',
      };
      const customMenu: PortalMenuItem = {
        id: 'm-custom',
        title: 'Custom页',
        openType: 'custom',
      };
      const windowMenu: PortalMenuItem = {
        id: 'm-window',
        title: '外链页',
        path: 'https://example.com',
        openType: 'window',
      };

      expect(isTabOpenableMenu(iframeMenu)).toBe(true);
      expect(isTabOpenableMenu(customMenu)).toBe(true);
      expect(isTabOpenableMenu(windowMenu)).toBe(false);
      expect(isTabOpenableMenu(undefined)).toBe(false);
      expect(isTabOpenableMenu(iframeMenu, () => false)).toBe(false);
    });
  });

  describe('appendMenuParamToPath, addTimestampToPath, normalizeMenuPathToCurrentOrigin, buildMenuPath', () => {
    it('appends menuParam after stripping leading ? or & and preserving #hash fragments', () => {
      expect(appendMenuParamToPath('/users', undefined)).toBe('/users');
      expect(appendMenuParamToPath('/users', '  ?&  ')).toBe('/users');
      expect(appendMenuParamToPath('/users', '?tab=profile&role=admin')).toBe(
        '/users?tab=profile&role=admin'
      );
      expect(appendMenuParamToPath('/users', '&page=2')).toBe('/users?page=2');
      expect(appendMenuParamToPath('/users?active=1', '?&page=2')).toBe('/users?active=1&page=2');
      expect(appendMenuParamToPath('/docs#sec', 'lang=zh')).toBe('/docs?lang=zh#sec');
      expect(appendMenuParamToPath('/docs?a=1#sec', 'b=2')).toBe('/docs?a=1&b=2#sec');
    });

    it('adds __t timestamp query param cleanly while preserving #hash fragments', () => {
      expect(addTimestampToPath('/app', 12345)).toBe('/app?__t=12345');
      expect(addTimestampToPath('/app?a=1', 12345)).toBe('/app?a=1&__t=12345');
      expect(addTimestampToPath('/docs#sec', 12345)).toBe('/docs?__t=12345#sec');
      expect(addTimestampToPath('/docs?a=1#sec', 12345)).toBe('/docs?a=1&__t=12345#sec');
    });

    it('normalizes same-origin and proxied URLs to current origin relative path', () => {
      const origin = 'https://portal.example.com';
      expect(
        normalizeMenuPathToCurrentOrigin('https://portal.example.com/sub/page?x=1#top', origin)
      ).toBe('/sub/page?x=1#top');

      expect(
        normalizeMenuPathToCurrentOrigin(
          'http://backend.internal:8080/legacy/home?id=9',
          origin,
          ['http://backend.internal:8080/legacy/']
        )
      ).toBe('/legacy/home?id=9');

      // 前缀相似但非子路径不应误命中代理
      expect(
        normalizeMenuPathToCurrentOrigin(
          'http://backend.internal:8080/legacy-v2/home',
          origin,
          ['http://backend.internal:8080/legacy']
        )
      ).toBe('http://backend.internal:8080/legacy-v2/home');

      // 未匹配的白名单外域保持原样
      expect(
        normalizeMenuPathToCurrentOrigin('https://other.example.com/doc', origin, [])
      ).toBe('https://other.example.com/doc');

      // currentOrigin 为空直接返回原路径
      expect(normalizeMenuPathToCurrentOrigin('https://portal.example.com/a', '')).toBe(
        'https://portal.example.com/a'
      );
    });

    it('builds final menu path with normalization, menuParam, and optional timestamp', () => {
      expect(
        buildMenuPath('https://portal.example.com/app/list', '?status=1', {
          currentOrigin: 'https://portal.example.com',
          timestamp: 999,
        })
      ).toBe('/app/list?status=1&__t=999');

      expect(
        buildMenuPath('/app/list', 'status=1', {
          appendTimestamp: false,
          currentOrigin: 'https://portal.example.com',
        })
      ).toBe('/app/list?status=1');
    });
  });
});
