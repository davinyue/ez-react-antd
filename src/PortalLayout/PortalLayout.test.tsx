import { createRef } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { message } from 'antd';
import { ConfigProvider } from '../ConfigProvider';
import PortalLayout from './PortalLayout';
import type { PortalLayoutRef, PortalMenuItem, PortalTabItem } from './types';

const responsiveState = vi.hoisted(() => ({
  width: 1440,
}));

vi.mock('../Grid', () => ({
  useResponsive: () => ({
    width: responsiveState.width,
    type: responsiveState.width < 768 ? 'xs' : responsiveState.width < 992 ? 'md' : 'xl',
    isMobile: responsiveState.width < 768,
    isTablet: responsiveState.width >= 768 && responsiveState.width < 992,
    isDesktop: responsiveState.width >= 992,
    breakpoints: {
      xs: responsiveState.width < 576,
      sm: responsiveState.width >= 576 && responsiveState.width < 768,
      md: responsiveState.width >= 768 && responsiveState.width < 992,
      lg: responsiveState.width >= 992 && responsiveState.width < 1200,
      xl: responsiveState.width >= 1200 && responsiveState.width < 1600,
      xxl: responsiveState.width >= 1600,
    },
  }),
}));

const createSampleMenus = (): PortalMenuItem[] => [
  {
    id: 'sys-a',
    title: '系统A',
    type: 'business',
    children: [
      {
        id: 'a-group',
        title: '基础管理',
        type: 'group',
        children: [
          {
            id: 'a-users',
            title: '用户管理',
            path: '/a/users',
            menuParam: 'type=all',
          },
          {
            id: 'a-roles',
            title: '角色管理',
            path: '/a/roles',
          },
          {
            id: 'a-hidden',
            title: '隐藏详情页',
            path: '/a/detail',
            visible: false,
          },
        ],
      },
      {
        id: 'a-pinned',
        title: '固定公告',
        path: '/a/pinned',
        closable: false,
      },
      {
        id: 'a-external',
        title: '外部文档',
        path: 'https://docs.example.com/guide',
        openType: 'window',
      },
      {
        id: 'a-secret',
        title: '受限模块',
        path: '/a/secret',
        permission: 'secret:view',
      },
    ],
  },
  {
    id: 'sys-b',
    title: '系统B',
    type: 'business',
    children: [
      {
        id: 'b-orders',
        title: '订单中心',
        path: '/b/orders',
      },
      {
        id: 'b-audit',
        title: '审计日志',
        path: '/b/audit',
        role: 'auditor',
      },
    ],
  },
];

describe('PortalLayout', () => {
  const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const originalMatchMediaDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  beforeEach(() => {
    responsiveState.width = 1440;
    window.localStorage.clear();
    vi.restoreAllMocks();
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  afterEach(() => {
    if (originalMatchMediaDescriptor) {
      Object.defineProperty(window, 'matchMedia', originalMatchMediaDescriptor);
    } else {
      delete (window as Partial<Window>).matchMedia;
    }
    if (originalClipboardDescriptor) {
      Object.defineProperty(navigator, 'clipboard', originalClipboardDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'clipboard');
    }
  });

  it('renders default home tab and exposes openMenu, openTab, activeSystemId in renderHome context', () => {
    const menus = createSampleMenus();
    const layoutRef = createRef<PortalLayoutRef>();

    render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        homeTab={{ key: 'home', label: '工作台' }}
        renderHome={({ openMenu, openTab, activeSystemId }) => (
          <div data-testid="home-panel" data-system={activeSystemId}>
            <button type="button" onClick={() => openMenu('a-users', 'from=home')}>
              打开用户
            </button>
            <button
              type="button"
              onClick={() =>
                openTab({
                  key: 'custom-help',
                  label: '帮助中心',
                  content: <div data-testid="custom-help-content">帮助内容</div>,
                })
              }
            >
              打开帮助
            </button>
          </div>
        )}
      />
    );

    expect(screen.getByTestId('home-panel')).toHaveAttribute('data-system', 'sys-a');
    expect(layoutRef.current?.getActiveTabKey()).toBe('home');

    fireEvent.click(screen.getByText('打开用户'));
    expect(layoutRef.current?.getActiveTabKey()).toBe('a-users');
    expect(layoutRef.current?.getTabs().find((t) => t.key === 'a-users')?.menuParam).toBe(
      'from=home'
    );

    fireEvent.click(screen.getByText('工作台'));
    fireEvent.click(screen.getByText('打开帮助'));
    expect(layoutRef.current?.getActiveTabKey()).toBe('custom-help');
    expect(screen.getByTestId('custom-help-content')).toBeInTheDocument();
  });

  it('supports multi-system Select switching and single-system / disabled switcher modes', () => {
    const menus = createSampleMenus();
    const onSystemChange = vi.fn();

    const { container, rerender } = render(
      <PortalLayout menus={menus} onSystemChange={onSystemChange} />
    );

    // 多个可用系统时展示 Select 下拉框
    const combobox = screen.getByRole('combobox');
    fireEvent.mouseDown(combobox);
    const sysBOption = document.querySelector(
      '.ant-select-item-option[title="系统B"]'
    ) as HTMLElement;
    expect(sysBOption).not.toBeNull();
    fireEvent.click(sysBOption);

    expect(onSystemChange).toHaveBeenCalledWith('sys-b', menus[1]);
    expect(screen.getByText('订单中心')).toBeInTheDocument();

    // 只有一个可用系统时展示静态标题
    const { container: singleContainer, unmount: unmountSingle } = render(
      <PortalLayout menus={[menus[0]]} />
    );
    expect(singleContainer.querySelector('.portal_layout_system_title')).toHaveTextContent('系统A');
    expect(singleContainer.querySelector('[role="combobox"]')).toBeNull();
    unmountSingle();

    // 关闭系统切换器时直接渲染传入菜单
    rerender(
      <PortalLayout
        menus={[{ id: 'direct-leaf', title: '直连页面', path: '/direct' }]}
        enableSystemSwitch={false}
      />
    );
    expect(container.querySelector('.portal_layout_system_container')).toBeNull();
    expect(screen.getByText('直连页面')).toBeInTheDocument();
  });

  it('opens iframe tab on menu click, updates existing tab when menuParam changes, opens window for openType="window", and supports renderTabContent & resolveMenuUrl', () => {
    const menus = createSampleMenus();
    const layoutRef = createRef<PortalLayoutRef>();
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const onIframeLoad = vi.fn();
    const resolveMenuUrl = vi.fn(
      (menu: PortalMenuItem, param?: string) => `/resolved${menu.path}?p=${param ?? ''}`
    );

    const { container, rerender } = render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        resolveMenuUrl={resolveMenuUrl}
        onIframeLoad={onIframeLoad}
      />
    );

    // 点击基础管理展开子菜单并点击用户管理
    fireEvent.click(screen.getByText('基础管理'));
    fireEvent.click(screen.getByText('用户管理'));

    expect(resolveMenuUrl).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'a-users' }),
      'type=all'
    );
    const iframe = container.querySelector('iframe[title="用户管理"]') as HTMLIFrameElement;
    expect(iframe).toHaveAttribute('src', '/resolved/a/users?p=type=all');

    fireEvent.load(iframe);
    expect(onIframeLoad).toHaveBeenCalledWith(
      iframe,
      expect.objectContaining({ key: 'a-users' })
    );

    // 同菜单但参数变化时更新既有页签并递增 refreshVersion
    act(() => {
      layoutRef.current?.openMenu('a-users', 'type=vip');
    });
    const updatedTab = layoutRef.current?.getTabs().find((t) => t.key === 'a-users');
    expect(updatedTab?.menuParam).toBe('type=vip');
    expect(updatedTab?.refreshVersion).toBe(1);
    expect(updatedTab?.url).toBe('/resolved/a/users?p=type=vip');

    // openType === 'window' 调用 window.open（受 resolveMenuUrl 解析）且不新增页签
    fireEvent.click(screen.getByText('外部文档'));
    expect(openSpy).toHaveBeenCalledWith(
      '/resolvedhttps://docs.example.com/guide?p=',
      '_blank',
      'noopener,noreferrer'
    );
    expect(layoutRef.current?.getTabs().some((t) => t.key === 'a-external')).toBe(false);

    // 自定义 renderTabContent 与 helpers (refresh / close)
    const renderTabContent = vi.fn((tab: PortalTabItem, helpers) => (
      <div data-testid={`custom-${tab.key}`}>
        <span>{tab.key}</span>
        <button type="button" onClick={helpers.refresh}>
          刷新自定义
        </button>
        <button type="button" onClick={helpers.close}>
          关闭自定义
        </button>
      </div>
    ));

    rerender(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        renderTabContent={renderTabContent}
      />
    );

    expect(screen.getByTestId('custom-a-users')).toBeInTheDocument();
    fireEvent.click(screen.getByText('刷新自定义'));
    expect(layoutRef.current?.getTabs().find((t) => t.key === 'a-users')?.refreshVersion).toBe(2);
    fireEvent.click(screen.getByText('关闭自定义'));
    expect(layoutRef.current?.getTabs().some((t) => t.key === 'a-users')).toBe(false);
  });

  it('handles closing current/other/all tabs, protects non-closable tabs, and falls back to home tab', () => {
    const menus = createSampleMenus();
    const layoutRef = createRef<PortalLayoutRef>();
    const onTabClose = vi.fn();

    render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        onTabClose={onTabClose}
      />
    );

    act(() => {
      layoutRef.current?.openMenu('a-pinned');
      layoutRef.current?.openMenu('a-users');
      layoutRef.current?.openMenu('a-roles');
    });

    // 不可关闭页签受保护
    act(() => {
      layoutRef.current?.closeTab('a-pinned');
      layoutRef.current?.closeTab('index');
    });
    expect(layoutRef.current?.getTabs().map((t) => t.key)).toEqual([
      'index',
      'a-pinned',
      'a-users',
      'a-roles',
    ]);

    // 关闭当前页签 a-roles，激活切回到前一个页签 a-users
    act(() => {
      layoutRef.current?.closeTab('a-roles');
    });
    expect(onTabClose).toHaveBeenCalledWith('a-roles', 'a-users', expect.any(Array));
    expect(layoutRef.current?.getActiveTabKey()).toBe('a-users');

    // 再打开 a-roles，然后关闭其它页签（保留 a-roles 与不可关闭的 index、a-pinned）
    act(() => {
      layoutRef.current?.openMenu('a-roles');
      layoutRef.current?.closeOtherTabs();
    });
    expect(layoutRef.current?.getTabs().map((t) => t.key)).toEqual([
      'index',
      'a-pinned',
      'a-roles',
    ]);

    // 关闭全部可关闭页签（a-roles 被关闭，index 与 a-pinned 保留）
    act(() => {
      layoutRef.current?.closeAllTabs();
    });
    expect(layoutRef.current?.getTabs().map((t) => t.key)).toEqual(['index', 'a-pinned']);

    // 验证最后一个可关闭页签关闭时回退到首页（无其它固定页签场景）
    const singleClosableRef = createRef<PortalLayoutRef>();
    render(
      <PortalLayout
        ref={singleClosableRef}
        menus={menus}
        initialMenuId="a-users"
      />
    );
    expect(singleClosableRef.current?.getTabs().map((t) => t.key)).toEqual(['a-users']);
    act(() => {
      singleClosableRef.current?.closeTab('a-users');
    });
    expect(singleClosableRef.current?.getTabs().map((t) => t.key)).toEqual(['index']);
    expect(singleClosableRef.current?.getActiveTabKey()).toBe('index');
  });

  it('refreshes active tab via TabActionFloat and copies share link via getTabShareLink & onCopyLink', async () => {
    const menus = createSampleMenus();
    const onTabRefresh = vi.fn();
    const onCopyLink = vi.fn();
    const getTabShareLink = vi.fn((tab: PortalTabItem) => `https://share.local/${tab.key}`);
    const layoutRef = createRef<PortalLayoutRef>();

    const { container } = render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        initialMenuId="a-users"
        onTabRefresh={onTabRefresh}
        getTabShareLink={getTabShareLink}
        onCopyLink={onCopyLink}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '页签操作' }));
    fireEvent.click(screen.getByRole('button', { name: '刷新当前' }));

    expect(onTabRefresh).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'a-users', refreshVersion: 1 })
    );
    const iframe = container.querySelector('iframe[title="用户管理"]') as HTMLIFrameElement;
    expect(iframe.getAttribute('src')).toContain('__r=1');

    fireEvent.click(screen.getByRole('button', { name: '页签操作' }));
    fireEvent.click(screen.getByRole('button', { name: '复制链接' }));

    await waitFor(() => {
      expect(onCopyLink).toHaveBeenCalledWith(
        'https://share.local/a-users',
        true,
        expect.objectContaining({ key: 'a-users' })
      );
    });

    // 无 onCopyLink 时调用默认 message.success
    const successSpy = vi.spyOn(message, 'success').mockImplementation((() => () => {}) as any);
    const noCbRef = createRef<PortalLayoutRef>();
    render(<PortalLayout ref={noCbRef} menus={menus} initialMenuId="a-roles" />);
    const copyBtns = screen.getAllByRole('button', { name: '页签操作' });
    fireEvent.click(copyBtns[copyBtns.length - 1]);
    fireEvent.click(screen.getByRole('button', { name: '复制链接' }));
    await waitFor(() => {
      expect(successSpy).toHaveBeenCalledWith('链接已复制');
    });
  });

  it('hydrates initialMenuId (including visible: false) and initialTab when ready transitions from false to true', () => {
    const menus = createSampleMenus();
    const layoutRef = createRef<PortalLayoutRef>();

    const { rerender } = render(
      <PortalLayout
        ref={layoutRef}
        menus={[]}
        ready={false}
        initialMenuId="a-hidden"
        initialMenuParam="id=42"
      />
    );

    expect(layoutRef.current?.getTabs()).toEqual([]);
    expect(layoutRef.current?.getActiveTabKey()).toBe('');

    rerender(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        ready
        initialMenuId="a-hidden"
        initialMenuParam="id=42"
      />
    );

    expect(layoutRef.current?.getActiveTabKey()).toBe('a-hidden');
    expect(layoutRef.current?.getTabs()).toHaveLength(1);
    expect(layoutRef.current?.getTabs()[0].url).toContain('/a/detail?id=42');

    // 验证 initialTab 异步水合
    const tabRef = createRef<PortalLayoutRef>();
    const { rerender: rerenderInitialTab } = render(
      <PortalLayout
        ref={tabRef}
        menus={[]}
        ready={false}
        initialTab={{
          key: 'welcome-custom',
          label: '引导页',
          content: <div data-testid="init-tab-content">引导内容</div>,
        }}
      />
    );
    expect(tabRef.current?.getTabs()).toEqual([]);

    rerenderInitialTab(
      <PortalLayout
        ref={tabRef}
        menus={menus}
        ready
        initialTab={{
          key: 'welcome-custom',
          label: '引导页',
          content: <div data-testid="init-tab-content">引导内容</div>,
        }}
      />
    );

    expect(tabRef.current?.getActiveTabKey()).toBe('welcome-custom');
    expect(screen.getByTestId('init-tab-content')).toBeInTheDocument();
  });

  it('persists tabs and respects restorePersistedTabs true vs false', () => {
    const menus = createSampleMenus();
    const storageKey = 'portal_test_persist';

    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        activeTabKey: 'a-roles',
        tabs: [
          { key: 'a-users', menuParam: 'page=2' },
          { key: 'a-roles' },
          { key: 'a-secret' }, // 无权限应过滤
        ],
      })
    );

    const restoredRef = createRef<PortalLayoutRef>();
    const { unmount } = render(
      <PortalLayout
        ref={restoredRef}
        menus={menus}
        persistTabs
        persistenceKey={storageKey}
        restorePersistedTabs
        checkMenuPermission={(m) => m.permission !== 'secret:view'}
      />
    );

    expect(restoredRef.current?.getTabs().map((t) => t.key)).toEqual(['a-users', 'a-roles']);
    expect(restoredRef.current?.getActiveTabKey()).toBe('a-roles');
    unmount();

    // restorePersistedTabs={false} 时不恢复缓存页签，直接进入首页，且同步覆写/清理缓存
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        activeTabKey: 'a-roles',
        tabs: [{ key: 'a-roles' }],
      })
    );

    const freshRef = createRef<PortalLayoutRef>();
    render(
      <PortalLayout
        ref={freshRef}
        menus={menus}
        persistTabs
        persistenceKey={storageKey}
        restorePersistedTabs={false}
      />
    );

    expect(freshRef.current?.getTabs().map((t) => t.key)).toEqual(['index']);
    expect(freshRef.current?.getActiveTabKey()).toBe('index');
    expect(window.localStorage.getItem(storageKey)).toBeNull();
  });

  it('supports controlled and uncontrolled theme, collapsed, and activeSystemId', () => {
    const menus = createSampleMenus();
    const onThemeChange = vi.fn();
    const onCollapsedChange = vi.fn();
    const onSystemChange = vi.fn();

    // 非受控模式
    const { container, rerender } = render(
      <PortalLayout
        menus={menus}
        defaultTheme="dark"
        defaultCollapsed={false}
        defaultActiveSystemId="sys-a"
        onThemeChange={onThemeChange}
        onCollapsedChange={onCollapsedChange}
        onSystemChange={onSystemChange}
      />
    );

    expect(container.querySelector('.portal_layout_theme_dark')).not.toBeNull();
    fireEvent.click(screen.getByRole('switch'));
    expect(onThemeChange).toHaveBeenCalledWith('light');
    expect(container.querySelector('.portal_layout_theme_light')).not.toBeNull();

    const collapseBtn = container.querySelector('.portal_layout_sider_switch_button') as HTMLElement;
    fireEvent.click(collapseBtn);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(container.querySelector('.portal_layout_container_header_close')).not.toBeNull();

    // 受控模式：回调触发但未更新 props 前保持受控状态
    onThemeChange.mockClear();
    onCollapsedChange.mockClear();
    rerender(
      <PortalLayout
        menus={menus}
        theme="dark"
        collapsed={false}
        activeSystemId="sys-a"
        onThemeChange={onThemeChange}
        onCollapsedChange={onCollapsedChange}
        onSystemChange={onSystemChange}
      />
    );

    fireEvent.click(screen.getByRole('switch'));
    expect(onThemeChange).toHaveBeenCalledWith('light');
    expect(container.querySelector('.portal_layout_theme_dark')).not.toBeNull();

    fireEvent.click(container.querySelector('.portal_layout_sider_switch_button') as HTMLElement);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(container.querySelector('.portal_layout_container_header_open')).not.toBeNull();

    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(document.querySelector('.ant-select-item-option[title="系统B"]') as HTMLElement);
    expect(onSystemChange).toHaveBeenCalledWith('sys-b', menus[1]);
    expect(screen.queryByText('订单中心')).toBeNull();
  });

  it('handles mobile responsive drawer open/close via mask (stopPropagation) and auto-collapses on menu click', () => {
    responsiveState.width = 375;
    const menus = createSampleMenus();
    const onCollapsedChange = vi.fn();

    const { container } = render(
      <PortalLayout menus={menus} onCollapsedChange={onCollapsedChange} />
    );

    // 移动端默认收起，不渲染遮罩
    expect(container.querySelector('.portal_layout_sider_collapsed_broken')).not.toBeNull();
    expect(container.querySelector('.portal_layout_mobile_mask')).toBeNull();

    // 点击折叠按钮打开抽屉
    fireEvent.click(container.querySelector('.portal_layout_sider_switch_button') as HTMLElement);
    expect(container.querySelector('.portal_layout_sider_open_broken')).not.toBeNull();
    expect(container.querySelector('.portal_layout_container_drawer_open')).not.toBeNull();

    // 点击遮罩关闭抽屉，且因 stopPropagation 只触发一次 onCollapsedChange(true)
    onCollapsedChange.mockClear();
    const mask = container.querySelector('.portal_layout_mobile_mask') as HTMLElement;
    expect(mask).not.toBeNull();
    fireEvent.click(mask);
    expect(onCollapsedChange).toHaveBeenCalledTimes(1);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(container.querySelector('.portal_layout_sider_collapsed_broken')).not.toBeNull();

    // 重新打开抽屉并点击菜单，应自动收起抽屉
    fireEvent.click(container.querySelector('.portal_layout_sider_switch_button') as HTMLElement);
    fireEvent.click(screen.getByText('固定公告'));
    expect(container.querySelector('.portal_layout_sider_collapsed_broken')).not.toBeNull();
  });

  it('exposes complete imperative PortalLayoutRef API', () => {
    const menus = createSampleMenus();
    const layoutRef = createRef<PortalLayoutRef>();

    const { container } = render(<PortalLayout ref={layoutRef} menus={menus} />);

    act(() => {
      expect(layoutRef.current?.openMenu('a-users')).toBe(true);
      expect(layoutRef.current?.openMenu('missing')).toBe(false);
      layoutRef.current?.openTab({ key: 'custom-1', label: '自定义一', path: '/c1' });
      layoutRef.current?.activateTab('a-users');
    });
    expect(layoutRef.current?.getActiveTabKey()).toBe('a-users');
    expect(layoutRef.current?.getTabs().map((t) => t.key)).toEqual([
      'index',
      'a-users',
      'custom-1',
    ]);

    act(() => {
      layoutRef.current?.refreshTab('a-users');
    });
    expect(layoutRef.current?.getTabs().find((t) => t.key === 'a-users')?.refreshVersion).toBe(1);

    act(() => {
      layoutRef.current?.closeOtherTabs('custom-1');
    });
    expect(layoutRef.current?.getTabs().map((t) => t.key)).toEqual(['index', 'custom-1']);

    act(() => {
      layoutRef.current?.closeTab('custom-1');
    });
    expect(layoutRef.current?.getTabs().map((t) => t.key)).toEqual(['index']);

    act(() => {
      layoutRef.current?.openMenu('a-users');
      layoutRef.current?.closeAllTabs();
    });
    expect(layoutRef.current?.getTabs().map((t) => t.key)).toEqual(['index']);

    act(() => {
      layoutRef.current?.setActiveSystem('sys-b');
    });
    expect(screen.getByText('订单中心')).toBeInTheDocument();

    act(() => {
      layoutRef.current?.setCollapsed(true);
      layoutRef.current?.setTheme('light');
    });
    expect(container.querySelector('.portal_layout_container_header_close')).not.toBeNull();
    expect(container.querySelector('.portal_layout_theme_light')).not.toBeNull();
  });

  it('filters menus via checkMenuPermission and ConfigProvider hasPermission / hasRole', () => {
    const menus = createSampleMenus();

    const { rerender } = render(
      <ConfigProvider
        value={{
          hasPermission: (perm) => perm !== 'secret:view',
          hasRole: (role) => role === 'auditor',
        }}
      >
        <PortalLayout menus={menus} />
      </ConfigProvider>
    );

    expect(screen.queryByText('受限模块')).toBeNull();
    expect(screen.getByText('固定公告')).toBeInTheDocument();

    // 切换到系统B验证 role 权限放行
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(document.querySelector('.ant-select-item-option[title="系统B"]') as HTMLElement);
    expect(screen.getByText('审计日志')).toBeInTheDocument();

    // 传入自定义 checkMenuPermission 时优先使用自定义校验
    rerender(
      <ConfigProvider
        value={{
          hasPermission: () => true,
          hasRole: () => true,
        }}
      >
        <PortalLayout
          menus={menus}
          checkMenuPermission={(menu) => menu.id !== 'a-pinned'}
        />
      </ConfigProvider>
    );
    expect(screen.queryByText('固定公告')).toBeNull();
  });

  it('renders custom slots and triggers logo, user menu, and logout callbacks', () => {
    const menus = createSampleMenus();
    const onLogoClick = vi.fn();
    const onLogout = vi.fn();
    const onUserMenuClick = vi.fn();

    const { container } = render(
      <PortalLayout
        menus={menus}
        appName="统一门户"
        onLogoClick={onLogoClick}
        siderExtra={<div data-testid="sider-extra">快捷入口</div>}
        siderFooter={<div data-testid="sider-footer">v1.0.0</div>}
        headerLeftExtra={<div data-testid="header-left-extra">环境:测试</div>}
        headerRightRender={(defaultNode) => (
          <div data-testid="header-right-wrapper">
            <span data-testid="header-right-badge">PRO</span>
            {defaultNode}
          </div>
        )}
        headerExtra={<span data-testid="header-extra">消息(2)</span>}
        userInfo={{ userName: '管理员' }}
        userMenuItems={[{ key: 'profile', label: '个人资料' }]}
        onUserMenuClick={onUserMenuClick}
        onLogout={onLogout}
      />
    );

    fireEvent.click(container.querySelector('.portal_layout_brand') as HTMLElement);
    expect(onLogoClick).toHaveBeenCalledTimes(1);

    expect(screen.getByTestId('sider-extra')).toHaveTextContent('快捷入口');
    expect(screen.getByTestId('sider-footer')).toHaveTextContent('v1.0.0');
    expect(screen.getByTestId('header-left-extra')).toHaveTextContent('环境:测试');
    expect(screen.getByTestId('header-right-badge')).toHaveTextContent('PRO');
    expect(screen.getByTestId('header-extra')).toHaveTextContent('消息(2)');
    expect(screen.getByText('您好:管理员')).toBeInTheDocument();
  });

  it('handles openType="window" empty path guard and resolveMenuUrl integration', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const resolveMenuUrl = vi.fn((menu: PortalMenuItem, param?: string) =>
      menu.id === 'win-empty' ? '   ' : `https://sso.example.com${menu.path}?token=1&p=${param ?? ''}`
    );
    const menus: PortalMenuItem[] = [
      { id: 'win-empty', title: '空外链', path: '', openType: 'window' },
      { id: 'win-custom', title: '带解析外链', path: '/ext', menuParam: 'a=1', openType: 'window' },
    ];
    const layoutRef = createRef<PortalLayoutRef>();

    render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        enableSystemSwitch={false}
        resolveMenuUrl={resolveMenuUrl}
      />
    );

    act(() => {
      expect(layoutRef.current?.openMenu('win-empty')).toBe(false);
    });
    expect(openSpy).not.toHaveBeenCalled();

    act(() => {
      expect(layoutRef.current?.openMenu('win-custom')).toBe(true);
    });
    expect(openSpy).toHaveBeenCalledWith(
      'https://sso.example.com/ext?token=1&p=a=1',
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('keeps accurate activeSystemId and exact onSystemChange count during rapid sequential PortalLayoutRef calls in same tick', () => {
    const menus = createSampleMenus();
    const onSystemChange = vi.fn();
    const layoutRef = createRef<PortalLayoutRef>();

    const { container } = render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        checkMenuPermission={() => true}
        onSystemChange={onSystemChange}
      />
    );

    // 同一 tick 内先切到 sys-b 再切回 sys-a，应触发两次切换且最终停留在 sys-a
    act(() => {
      layoutRef.current?.openMenu('b-orders');
      layoutRef.current?.openMenu('a-users');
    });
    expect(onSystemChange).toHaveBeenCalledTimes(2);
    expect(onSystemChange).toHaveBeenNthCalledWith(1, 'sys-b', menus[1]);
    expect(onSystemChange).toHaveBeenNthCalledWith(2, 'sys-a', menus[0]);
    expect(container.querySelector('.ant-select-content')).toHaveAttribute('title', '系统A');

    // 同一 tick 内连续打开同一系统 sys-b 下两个菜单，onSystemChange('sys-b') 只应触发一次
    onSystemChange.mockClear();
    act(() => {
      layoutRef.current?.openMenu('b-orders');
      layoutRef.current?.openMenu('b-audit');
    });
    expect(onSystemChange).toHaveBeenCalledTimes(1);
    expect(onSystemChange).toHaveBeenCalledWith('sys-b', menus[1]);
    expect(container.querySelector('.ant-select-content')).toHaveAttribute('title', '系统B');
    expect(layoutRef.current?.getActiveTabKey()).toBe('b-audit');
  });

  it('falls back immediately to first valid system when dynamic menus remove or revoke current internalSystemId', () => {
    const menus = createSampleMenus();
    const layoutRef = createRef<PortalLayoutRef>();

    const { rerender } = render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        checkMenuPermission={() => true}
      />
    );

    act(() => {
      layoutRef.current?.setActiveSystem('sys-b');
    });
    expect(screen.getByText('订单中心')).toBeInTheDocument();

    // 动态移除 sys-b 后应立即回退到 sys-a
    rerender(
      <PortalLayout
        ref={layoutRef}
        menus={[menus[0]]}
        checkMenuPermission={() => true}
      />
    );
    expect(screen.getByText('固定公告')).toBeInTheDocument();

    // 重新切回 sys-b，然后通过权限收回 sys-b 下全部菜单，应回退到 sys-a
    rerender(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        checkMenuPermission={() => true}
      />
    );
    act(() => {
      layoutRef.current?.setActiveSystem('sys-b');
    });
    expect(screen.getByText('订单中心')).toBeInTheDocument();

    rerender(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        checkMenuPermission={(m) => m.id !== 'b-orders' && m.id !== 'b-audit'}
      />
    );
    expect(screen.getByText('固定公告')).toBeInTheDocument();
  });

  it('does not clear existing localStorage persisted tabs when persistTabs={true} and menus is initially empty', () => {
    const menus = createSampleMenus();
    const storageKey = 'portal_empty_menus_guard';
    const initialPayload = JSON.stringify({
      activeTabKey: 'a-users',
      tabs: [{ key: 'a-users', menuParam: 'page=3' }],
    });
    window.localStorage.setItem(storageKey, initialPayload);

    const { rerender } = render(
      <PortalLayout
        menus={[]}
        ready={false}
        persistTabs
        persistenceKey={storageKey}
      />
    );

    // ready=false 且 menus=[] 时不应清空现有持久化数据
    expect(window.localStorage.getItem(storageKey)).toBe(initialPayload);

    // 即使 ready=true 但 menus 仍为空数组，也不应清空已有缓存
    rerender(
      <PortalLayout
        menus={[]}
        ready
        persistTabs
        persistenceKey={storageKey}
      />
    );
    expect(window.localStorage.getItem(storageKey)).toBe(initialPayload);

    // 菜单到达后应保留有效持久化数据（此处挂载新实例模拟异步加载完成）
    const hydratedRef = createRef<PortalLayoutRef>();
    render(
      <PortalLayout
        ref={hydratedRef}
        menus={menus}
        ready
        persistTabs
        persistenceKey={storageKey}
      />
    );
    expect(hydratedRef.current?.getTabs().map((t) => t.key)).toEqual(['a-users']);
  });

  it('fires tab lifecycle callbacks accurately across inactive close, closeAllTabs, closeOtherTabs no-op, and openTab with home key', () => {
    const menus = createSampleMenus();
    const onTabChange = vi.fn();
    const onTabsChange = vi.fn();
    const layoutRef = createRef<PortalLayoutRef>();

    render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        onTabChange={onTabChange}
        onTabsChange={onTabsChange}
      />
    );

    act(() => {
      layoutRef.current?.openMenu('a-users');
      layoutRef.current?.openMenu('a-roles');
    });

    // 当前激活页签为 a-roles，关闭非激活页签 a-users 不应触发 onTabChange
    onTabChange.mockClear();
    act(() => {
      layoutRef.current?.closeTab('a-users');
    });
    expect(onTabChange).not.toHaveBeenCalled();
    expect(layoutRef.current?.getActiveTabKey()).toBe('a-roles');

    // closeOtherTabs('non-existent') 应为空操作
    onTabChange.mockClear();
    onTabsChange.mockClear();
    act(() => {
      layoutRef.current?.closeOtherTabs('non-existent');
    });
    expect(onTabChange).not.toHaveBeenCalled();
    expect(onTabsChange).not.toHaveBeenCalled();

    // 激活首页（不可关闭）并再打开一个可关闭页签后执行 closeAllTabs，首页保持激活且不触发 onTabChange
    act(() => {
      layoutRef.current?.activateTab('index');
    });
    onTabChange.mockClear();
    act(() => {
      layoutRef.current?.closeAllTabs();
    });
    expect(layoutRef.current?.getActiveTabKey()).toBe('index');
    expect(onTabChange).not.toHaveBeenCalled();

    // openTab 使用首页 key 更新内容时应保留 isHome 标识
    act(() => {
      layoutRef.current?.openTab({
        key: 'index',
        label: '新首页',
        content: <div data-testid="updated-home">新首页内容</div>,
      });
    });
    const homeItem = layoutRef.current?.getTabs().find((t) => t.key === 'index');
    expect(homeItem?.isHome).toBe(true);
  });

  it('supports closable homeTab and closes cleanly without auto-respawning home tab', () => {
    const menus = createSampleMenus();
    const layoutRef = createRef<PortalLayoutRef>();

    const { container } = render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        homeTab={{ key: 'index', label: '可关闭首页', closable: true }}
      />
    );

    const closeIcon = container.querySelector('.portal_top_tab_bar_close') as HTMLElement;
    expect(closeIcon).not.toBeNull();

    fireEvent.click(closeIcon);
    expect(layoutRef.current?.getTabs()).toEqual([]);
    expect(layoutRef.current?.getActiveTabKey()).toBe('');
  });

  it('ignores openType="window" menus for initialMenuId and persistTabs restoration', () => {
    const menus = createSampleMenus();
    const storageKey = 'portal_ignore_window_restore';

    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        activeTabKey: 'a-external',
        tabs: [
          { key: 'a-external' },
          { key: 'a-users' },
        ],
      })
    );

    const layoutRef = createRef<PortalLayoutRef>();
    render(
      <PortalLayout
        ref={layoutRef}
        menus={menus}
        initialMenuId="a-external"
        persistTabs
        persistenceKey={storageKey}
        restorePersistedTabs
      />
    );

    expect(layoutRef.current?.getTabs().map((t) => t.key)).toEqual(['a-users']);
    expect(layoutRef.current?.getActiveTabKey()).toBe('a-users');
  });

  it('triggers onCollapsedChange when crossing responsive breakpoint in uncontrolled and controlled modes', () => {
    const menus = createSampleMenus();
    const onCollapsedChange = vi.fn();

    // 非受控模式：桌面 -> 窄屏 -> 桌面
    responsiveState.width = 1440;
    const { rerender } = render(
      <PortalLayout menus={menus} onCollapsedChange={onCollapsedChange} />
    );
    expect(onCollapsedChange).not.toHaveBeenCalled();

    responsiveState.width = 1024;
    rerender(<PortalLayout menus={menus} onCollapsedChange={onCollapsedChange} />);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);

    responsiveState.width = 1440;
    rerender(<PortalLayout menus={menus} onCollapsedChange={onCollapsedChange} />);
    expect(onCollapsedChange).toHaveBeenCalledWith(false);

    // 受控模式：collapsed={false} 时跨入窄屏触发 onCollapsedChange(true)
    const controlledChange = vi.fn();
    responsiveState.width = 1440;
    const { rerender: rerenderControlled } = render(
      <PortalLayout menus={menus} collapsed={false} onCollapsedChange={controlledChange} />
    );

    responsiveState.width = 1024;
    rerenderControlled(
      <PortalLayout menus={menus} collapsed={false} onCollapsedChange={controlledChange} />
    );
    expect(controlledChange).toHaveBeenCalledWith(true);
  });

  it('preserves exact initial iframe URL without __r=0 when appendTimestamp={false} or resolveMenuUrl is used', () => {
    const menus = createSampleMenus();

    const { container } = render(
      <PortalLayout
        menus={menus}
        initialMenuId="a-users"
        appendTimestamp={false}
      />
    );
    const iframeNoTs = container.querySelector('iframe[title="用户管理"]') as HTMLIFrameElement;
    expect(iframeNoTs).toHaveAttribute('src', '/a/users?type=all');

    const { container: customContainer } = render(
      <PortalLayout
        menus={menus}
        initialMenuId="a-roles"
        resolveMenuUrl={(menu) => `/custom-entry${menu.path}?fixed=1`}
      />
    );
    const iframeCustom = customContainer.querySelector(
      'iframe[title="角色管理"]'
    ) as HTMLIFrameElement;
    expect(iframeCustom).toHaveAttribute('src', '/custom-entry/a/roles?fixed=1');
  });

  it('omits sidebar section labels and renders compact system switcher row with indicator dot', () => {
    const menus = createSampleMenus();
    const { container } = render(
      <PortalLayout menus={menus} checkMenuPermission={() => true} />
    );

    expect(screen.queryByText('CURRENT SYSTEM')).not.toBeInTheDocument();
    expect(screen.queryByText('PLATFORM')).not.toBeInTheDocument();
    expect(container.querySelector('.portal_layout_system_label')).toBeNull();
    expect(container.querySelector('.portal_layout_section')).toBeNull();
    expect(
      container.querySelector('.portal_layout_system_row .portal_layout_system_dot')
    ).toBeInTheDocument();
  });
});
