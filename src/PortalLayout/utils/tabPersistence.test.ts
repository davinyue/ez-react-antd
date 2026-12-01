import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PortalMenuItem, PortalTabItem } from '../types';
import {
  filterRestorableTabs,
  readPersistedTabs,
  removePersistedTabs,
  resolveRestoredActiveKey,
  serializeTabs,
  writePersistedTabs,
} from './tabPersistence';

describe('PortalLayout tabPersistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('serializeTabs', () => {
    it('excludes home tab by isHome flag or matching homeTabKey and preserves valid activeTabKey', () => {
      const tabs: PortalTabItem[] = [
        { key: 'index', label: '首页', isHome: true },
        { key: 'custom-home-alias', label: '自定义首页' },
        { key: 'users', label: '用户管理', menuParam: 'page=1' },
        { key: 'roles', label: '角色管理' },
      ];

      const serialized = serializeTabs(tabs, 'roles', 'custom-home-alias');
      expect(serialized).toEqual({
        activeTabKey: 'roles',
        tabs: [
          { key: 'users', menuParam: 'page=1' },
          { key: 'roles', menuParam: undefined },
        ],
      });
    });

    it('falls back activeTabKey to first persisted tab or homeTabKey when active tab is excluded', () => {
      const onlyHome: PortalTabItem[] = [{ key: 'index', label: '首页', isHome: true }];
      expect(serializeTabs(onlyHome, 'index', 'index')).toEqual({
        activeTabKey: 'index',
        tabs: [],
      });

      const withOtherTabs: PortalTabItem[] = [
        { key: 'index', label: '首页', isHome: true },
        { key: 'orders', label: '订单', menuParam: 'status=open' },
      ];
      expect(serializeTabs(withOtherTabs, 'index', 'index')).toEqual({
        activeTabKey: 'orders',
        tabs: [{ key: 'orders', menuParam: 'status=open' }],
      });
    });
  });

  describe('readPersistedTabs, writePersistedTabs, removePersistedTabs', () => {
    it('writes, reads, and removes persisted tab state in localStorage', () => {
      const storageKey = 'test_portal_tabs';
      const state = {
        activeTabKey: 'users',
        tabs: [
          { key: 'users', menuParam: 'tab=base' },
          { key: 'roles' },
        ],
      };

      writePersistedTabs(storageKey, state);
      expect(readPersistedTabs(storageKey)).toEqual({
        activeTabKey: 'users',
        tabs: [
          { key: 'users', menuParam: 'tab=base' },
          { key: 'roles', menuParam: undefined },
        ],
      });

      removePersistedTabs(storageKey);
      expect(readPersistedTabs(storageKey)).toBeNull();
    });

    it('returns null for missing, invalid JSON, or malformed payload', () => {
      expect(readPersistedTabs('non_existent')).toBeNull();

      window.localStorage.setItem('bad_json', '{not-json');
      expect(readPersistedTabs('bad_json')).toBeNull();

      window.localStorage.setItem('not_array', JSON.stringify({ activeTabKey: 'a', tabs: 'bad' }));
      expect(readPersistedTabs('not_array')).toBeNull();

      window.localStorage.setItem(
        'partial_valid',
        JSON.stringify({
          activeTabKey: 123,
          tabs: [null, { key: 99 }, { key: 'valid', menuParam: 42 }],
        })
      );
      expect(readPersistedTabs('partial_valid', 'home')).toEqual({
        activeTabKey: 'home',
        tabs: [{ key: 'valid', menuParam: undefined }],
      });
    });

    it('handles localStorage errors safely without throwing', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceeded');
      });
      vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });

      expect(() =>
        writePersistedTabs('k', { activeTabKey: 'a', tabs: [] })
      ).not.toThrow();
      expect(() => removePersistedTabs('k')).not.toThrow();
    });
  });

  describe('filterRestorableTabs', () => {
    it('keeps hidden openable menus while filtering unpermitted, missing, group, and duplicate tabs', () => {
      const menus: PortalMenuItem[] = [
        {
          id: 'sys',
          title: '系统',
          type: 'business',
          children: [
            { id: 'users', title: '用户', path: '/users', permission: 'user:view' },
            { id: 'hidden-detail', title: '隐藏页', path: '/hidden', visible: false },
            { id: 'secret', title: '受限页', path: '/secret', permission: 'secret:view' },
            { id: 'grp', title: '分组', type: 'group', path: '/grp' },
          ],
        },
      ];

      const checkPermission = (menu: PortalMenuItem) => menu.permission !== 'secret:view';

      const restorable = filterRestorableTabs(
        [
          { key: 'users', menuParam: 'p=1' },
          { key: 'users', menuParam: 'p=2' },
          { key: 'hidden-detail', menuParam: 'id=8' },
          { key: 'secret' },
          { key: 'missing' },
          { key: 'grp' },
        ],
        menus,
        checkPermission
      );

      expect(restorable).toEqual([
        { menu: menus[0].children![0], menuParam: 'p=1' },
        { menu: menus[0].children![1], menuParam: 'id=8' },
      ]);
    });
  });

  describe('resolveRestoredActiveKey', () => {
    const restorable = [
      { menu: { id: 'users', title: '用户', path: '/users' } },
      { menu: { id: 'roles', title: '角色', path: '/roles' } },
    ];

    it('resolves active key by priority: preferred > persisted > first restorable > home fallback', () => {
      expect(resolveRestoredActiveKey(restorable, 'users', 'roles', 'index')).toBe('roles');
      expect(resolveRestoredActiveKey(restorable, 'roles', 'non-existent', 'index')).toBe('roles');
      expect(resolveRestoredActiveKey(restorable, 'missing', 'missing', 'index')).toBe('users');
      expect(resolveRestoredActiveKey([], 'users', 'roles', 'home')).toBe('home');
    });
  });
});
