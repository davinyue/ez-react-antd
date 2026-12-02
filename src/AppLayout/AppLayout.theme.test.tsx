import { useEffect, useState } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ConfigProvider as AntdConfigProvider, theme as antdTheme } from 'antd';
import { StyleProvider, createCache, extractStyle } from '@ant-design/cssinjs';
import { ConfigProvider } from '../ConfigProvider';
import * as rootExports from '../index';
import { getLayoutPalette } from '../ThemeSwitcher';
import AppLayout from './AppLayout';
import MobileTabBar from './MobileTabBar';
import type { MenuDef } from './SiderMenu';

function findEzHashClass(element: Element | null): string | undefined {
  if (!element) {
    return undefined;
  }
  return Array.from(element.classList).find((cls) => cls.startsWith('ez-css-'));
}

function expectScopedSelector(cssText: string, hashId: string | undefined, className: string) {
  expect(hashId).toMatch(/^ez-css-/);
  const pattern = new RegExp(`(?::where\\()?\\.${hashId}\\)?\\.${className}`);
  expect(cssText).toMatch(pattern);
}

const sampleMenus: MenuDef[] = [
  {
    id: 'dashboard',
    path: '/dashboard',
    title: '工作台',
  },
  {
    id: 'system',
    path: '/system',
    title: '系统管理',
    childrens: [
      {
        id: 'users',
        path: '/system/users',
        title: '用户管理',
      },
    ],
  },
];

describe('AppLayout CSS-in-JS 主题适配', () => {
  const originalMatchMedia = window.matchMedia;
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1440,
    });
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: originalInnerWidth,
    });
    vi.restoreAllMocks();
  });

  it('在自定义品牌色下注入作用域样式并移除无效动画引用', () => {
    const cache = createCache();
    const { container } = render(
      <StyleProvider cache={cache}>
        <AntdConfigProvider
          theme={{
            token: {
              colorPrimary: '#722ed1',
              borderRadius: 12,
            },
          }}
        >
          <ConfigProvider value={{}}>
            <MemoryRouter initialEntries={['/dashboard']}>
              <AppLayout
                menus={sampleMenus}
                appName="主题验证平台"
                userInfo={{ userName: 'tester' }}
              >
                <div>内容</div>
              </AppLayout>
            </MemoryRouter>
          </ConfigProvider>
        </AntdConfigProvider>
      </StyleProvider>,
    );

    const layoutBox = container.querySelector('.app_layout_box');
    const headerBox = container.querySelector('.app_layout_header_box');
    const siderMenu = container.querySelector('.app_sider_menu');

    const layoutHash = findEzHashClass(layoutBox);
    const headerHash = findEzHashClass(headerBox);
    const siderHash = findEzHashClass(siderMenu);

    expect(layoutHash).toMatch(/^ez-css-/);
    expect(headerHash).toBe(layoutHash);
    expect(siderHash).toBe(layoutHash);

    const cssText = extractStyle(cache, true);
    expectScopedSelector(cssText, layoutHash, 'app_layout_box');
    expectScopedSelector(cssText, headerHash, 'app_layout_header_box');
    expectScopedSelector(cssText, siderHash, 'app_sider_menu');
    expect(cssText).toContain('#722ed1');
    expect(cssText).toContain('rgba(114, 46, 209');
    expect(cssText).not.toContain('fadeRightIn___2_LaH');
  });

  it('支持亮暗算法切换、嵌套多主题隔离以及 ThemeSwitcher 侧栏明暗同步', () => {
    const cache = createCache();
    const { container } = render(
      <StyleProvider cache={cache}>
        <ConfigProvider value={{}}>
          <MemoryRouter initialEntries={['/dashboard']}>
            <div data-testid="light-root">
              <AntdConfigProvider
                theme={{
                  algorithm: antdTheme.defaultAlgorithm,
                  token: { colorPrimary: '#1677ff' },
                }}
              >
                <AppLayout
                  menus={sampleMenus}
                  appName="浅色实例"
                  userInfo={{ userName: 'lightUser' }}
                />
              </AntdConfigProvider>
            </div>
            <div data-testid="dark-root">
              <AntdConfigProvider
                theme={{
                  algorithm: antdTheme.darkAlgorithm,
                  token: { colorPrimary: '#13c2c2' },
                }}
              >
                <AppLayout
                  menus={sampleMenus}
                  appName="暗色实例"
                  userInfo={{ userName: 'darkUser' }}
                />
              </AntdConfigProvider>
            </div>
          </MemoryRouter>
        </ConfigProvider>
      </StyleProvider>,
    );

    const lightRoot = container.querySelector('[data-testid="light-root"]') as HTMLElement;
    const darkRoot = container.querySelector('[data-testid="dark-root"]') as HTMLElement;
    const lightBox = lightRoot.querySelector('.app_layout_box');
    const darkBox = darkRoot.querySelector('.app_layout_box');

    const lightHash = findEzHashClass(lightBox);
    const darkHash = findEzHashClass(darkBox);

    expect(lightHash).toMatch(/^ez-css-/);
    expect(darkHash).toMatch(/^ez-css-/);
    expect(darkHash).not.toBe(lightHash);

    expect(lightRoot.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(lightRoot.querySelector('.app_light_sider_menu')).not.toBeNull();
    expect(lightRoot.querySelector('.ez_theme_switcher.portal_theme_switcher')).not.toBeNull();
    expect(lightRoot.querySelector('.portal_theme_switcher--dark')).toBeNull();

    expect(darkRoot.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    expect(darkRoot.querySelector('.app_dark_sider_menu')).not.toBeNull();
    expect(darkRoot.querySelector('.portal_theme_switcher--dark')).not.toBeNull();

    const cssText = extractStyle(cache, true);
    const darkDesignTokens = antdTheme.getDesignToken({
      algorithm: antdTheme.darkAlgorithm,
      token: { colorPrimary: '#13c2c2' },
    });
    const darkPalette = getLayoutPalette(darkDesignTokens, true);

    expectScopedSelector(cssText, lightHash, 'app_layout_box');
    expectScopedSelector(cssText, darkHash, 'app_layout_box');
    expect(cssText).toContain(`background:${darkPalette.darkSidebarBg}!important`);
    expect(cssText).toContain(`--ez-theme-switcher-bar-bg:${darkPalette.darkSidebarPanel}`);
    expect(cssText).toContain(`--ez-theme-switcher-border:${darkPalette.darkSidebarPanelBorder}`);
    expect(cssText).toContain('background:transparent!important');
    expect(cssText).toContain('app_sider_menu_popup_dark');
    expect(cssText).toContain('app_sider_menu_popup_light');
    expect(cssText).toContain('#13a8a8');
    expect(cssText).toContain('#141414');
  });

  it('支持动态 antPrefixCls 与 compactAlgorithm', () => {
    const cache = createCache();
    render(
      <StyleProvider cache={cache}>
        <AntdConfigProvider
          prefixCls="custom-ant"
          iconPrefixCls="custom-icon"
          theme={{
            algorithm: antdTheme.compactAlgorithm,
            token: { colorPrimary: '#eb2f96', borderRadius: 4 },
          }}
        >
          <ConfigProvider value={{}}>
            <MemoryRouter initialEntries={['/dashboard']}>
              <AppLayout menus={sampleMenus} appName="紧凑前缀主题" />
            </MemoryRouter>
          </ConfigProvider>
        </AntdConfigProvider>
      </StyleProvider>,
    );

    const cssText = extractStyle(cache, true);
    expect(cssText).toContain('.custom-ant-layout');
    expect(cssText).toContain('.custom-ant-layout-content');
    expect(cssText).toContain('.custom-ant-menu-item-selected');
    expect(cssText).not.toContain('.ant-layout');
    expect(cssText).not.toContain('.ant-menu-item-selected');
  });

  it('MobileTabBar 与 MobileSubMenuSheet 在暗色品牌主题下正确挂载作用域并生成 Keyframes', () => {
    const cache = createCache();
    const { container } = render(
      <StyleProvider cache={cache}>
        <AntdConfigProvider
          theme={{
            algorithm: antdTheme.darkAlgorithm,
            token: { colorPrimary: '#13c2c2', borderRadius: 10 },
          }}
        >
          <ConfigProvider value={{}}>
            <MemoryRouter initialEntries={['/system/users']}>
              <MobileTabBar menus={sampleMenus} />
            </MemoryRouter>
          </ConfigProvider>
        </AntdConfigProvider>
      </StyleProvider>,
    );

    const tabBar = container.querySelector('.app_mobile_tab_bar');
    const tabBarHash = findEzHashClass(tabBar);
    expect(tabBarHash).toMatch(/^ez-css-/);

    fireEvent.click(screen.getByRole('button', { name: '系统管理' }));

    const sheet = container.querySelector('.app_mobile_submenu_sheet');
    const sheetHash = findEzHashClass(sheet);
    expect(sheetHash).toBe(tabBarHash);

    const cssText = extractStyle(cache, true);
    expectScopedSelector(cssText, tabBarHash, 'app_mobile_tab_bar');
    expectScopedSelector(cssText, sheetHash, 'app_mobile_submenu_sheet');
    expect(cssText).toContain('appMobileSubMenuMaskFadeIn');
    expect(cssText).toContain('appMobileSubMenuSheetSlideUp');
    expect(cssText).toContain('#13a8a8');
    expect(cssText).toContain('rgba(31, 31, 31, 0.92)');
  });

  it('点击 ThemeSwitcher 明暗快切按钮时同步联动全局主题 CSS 与左侧菜单栏明暗', () => {
    const cache = createCache();
    const expectedDarkTokens = antdTheme.getDesignToken({
      algorithm: antdTheme.darkAlgorithm,
    });
    const expectedLightTokens = antdTheme.getDesignToken({
      algorithm: antdTheme.defaultAlgorithm,
    });

    const { container } = render(
      <StyleProvider cache={cache}>
        <ConfigProvider value={{}}>
          <MemoryRouter initialEntries={['/dashboard']}>
            <AppLayout menus={sampleMenus} appName="明暗联动" />
          </MemoryRouter>
        </ConfigProvider>
      </StyleProvider>,
    );

    // 初始为浅色外观与浅色左侧菜单栏
    expect(container.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(container.querySelector('.app_light_sider_menu')).not.toBeNull();
    expect(container.querySelector('.ant-menu-light')).not.toBeNull();
    expect(container.querySelector('.portal_theme_switcher--dark')).toBeNull();

    // 切换为暗黑外观
    fireEvent.click(screen.getByRole('button', { name: '切换为暗黑外观' }));

    expect(container.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    expect(container.querySelector('.app_dark_sider_menu')).not.toBeNull();
    expect(container.querySelector('.ant-menu-dark')).not.toBeNull();
    expect(container.querySelector('.portal_theme_switcher--dark')).not.toBeNull();

    const darkHash = findEzHashClass(container.querySelector('.app_layout_box'));
    expect(darkHash).toMatch(/^ez-css-/);
    const darkScopedCss = Array.from(document.head.querySelectorAll('style'))
      .map((el) => el.textContent || '')
      .filter((text) => text.includes(darkHash as string))
      .join('\n');
    expect(darkScopedCss).toContain(expectedDarkTokens.colorBgLayout);
    expect(darkScopedCss).toContain(expectedDarkTokens.colorBgContainer);

    // 切回浅色外观
    fireEvent.click(screen.getByRole('button', { name: '切换为浅色外观' }));

    expect(container.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(container.querySelector('.app_light_sider_menu')).not.toBeNull();
    expect(container.querySelector('.ant-menu-light')).not.toBeNull();
    expect(container.querySelector('.portal_theme_switcher--dark')).toBeNull();

    const lightHash = findEzHashClass(container.querySelector('.app_layout_box'));
    expect(lightHash).toMatch(/^ez-css-/);
    expect(lightHash).not.toBe(darkHash);
    const lightScopedCss = Array.from(document.head.querySelectorAll('style'))
      .map((el) => el.textContent || '')
      .filter((text) => text.includes(lightHash as string))
      .join('\n');
    expect(lightScopedCss).toContain(expectedLightTokens.colorBgLayout);
    expect(lightScopedCss).toContain(expectedLightTokens.colorBgContainer);
  });

  it('切换主色、暗黑模式、紧凑密度、圆角与重置时保持子组件树稳定不卸载重建', () => {
    const onMount = vi.fn();
    const onUnmount = vi.fn();

    const StatefulCounter = () => {
      const [count, setCount] = useState(0);
      useEffect(() => {
        onMount();
        return () => onUnmount();
      }, []);

      return (
        <div>
          <span data-testid="admin-counter-value">{count}</span>
          <button type="button" onClick={() => setCount((prev) => prev + 1)}>
            增加计数
          </button>
        </div>
      );
    };

    const { container } = render(
      <ConfigProvider value={{}}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppLayout menus={sampleMenus} appName="树稳定性验证">
            <StatefulCounter />
          </AppLayout>
        </MemoryRouter>
      </ConfigProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: '增加计数' }));
    fireEvent.click(screen.getByRole('button', { name: '增加计数' }));
    expect(screen.getByTestId('admin-counter-value')).toHaveTextContent('2');
    expect(onMount).toHaveBeenCalledTimes(1);
    expect(onUnmount).not.toHaveBeenCalled();

    // 1. 切换全局主色
    fireEvent.click(screen.getByRole('button', { name: '切换全局主色为翡翠绿' }));
    expect(screen.getByTestId('admin-counter-value')).toHaveTextContent('2');
    expect(onMount).toHaveBeenCalledTimes(1);
    expect(onUnmount).not.toHaveBeenCalled();

    // 2. 切换暗黑外观
    fireEvent.click(screen.getByRole('button', { name: '切换为暗黑外观' }));
    expect(container.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    expect(screen.getByTestId('admin-counter-value')).toHaveTextContent('2');
    expect(onMount).toHaveBeenCalledTimes(1);
    expect(onUnmount).not.toHaveBeenCalled();

    // 3. 展开高级面板切换紧凑模式、圆角与重置
    fireEvent.click(screen.getByRole('button', { name: '展开更多主题设置' }));
    fireEvent.click(screen.getByRole('button', { name: '紧凑' }));
    fireEvent.click(screen.getByRole('button', { name: '10' }));
    expect(screen.getByTestId('admin-counter-value')).toHaveTextContent('2');
    expect(onMount).toHaveBeenCalledTimes(1);
    expect(onUnmount).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '恢复默认主题' }));
    expect(container.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(screen.getByRole('button', { name: '切换全局主色为拂晓蓝' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('admin-counter-value')).toHaveTextContent('2');
    expect(onMount).toHaveBeenCalledTimes(1);
    expect(onUnmount).not.toHaveBeenCalled();
  });

  it('侧栏收起至 80px 后展示紧凑徽章并弹出带同款 hashId 的 Popover 支持切色、紧凑密度与重置', () => {
    const cache = createCache();
    const { container } = render(
      <StyleProvider cache={cache}>
        <ConfigProvider value={{}}>
          <MemoryRouter initialEntries={['/dashboard']}>
            <AppLayout menus={sampleMenus} appName="收起态测试" />
          </MemoryRouter>
        </ConfigProvider>
      </StyleProvider>,
    );

    const trigger = container.querySelector('.app_layout_sider_switch_button .trigger') as HTMLElement;
    expect(trigger).not.toBeNull();
    fireEvent.click(trigger);

    expect(container.querySelector('.portal_theme_switcher__bar')).toBeNull();
    const compactBtn = container.querySelector('.portal_theme_switcher__compact_btn') as HTMLElement;
    expect(compactBtn).not.toBeNull();

    const switcherRoot = container.querySelector('.portal_theme_switcher') as HTMLElement;
    const initialHashId = findEzHashClass(switcherRoot);
    expect(initialHashId).toMatch(/^ez-css-/);

    fireEvent.click(compactBtn);

    const popover = document.querySelector('.portal_theme_switcher_popover') as HTMLElement;
    expect(popover).not.toBeNull();
    expect(popover).toHaveClass(initialHashId as string);

    // 从 Popover 中切换主色、紧凑密度并重置
    fireEvent.click(screen.getByRole('button', { name: '切换全局主色为极客靛' }));
    expect(popover.querySelector('.portal_theme_switcher__hex')).toHaveTextContent('#4C6FFF');
    expect(screen.getByRole('button', { name: '切换全局主色为极客靛' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: '紧凑' }));
    expect(screen.getByRole('button', { name: '紧凑' })).toHaveAttribute('aria-pressed', 'true');

    const updatedCss = extractStyle(cache, true);
    expect(updatedCss).toContain('#4c6fff');

    fireEvent.click(screen.getByRole('button', { name: '恢复默认主题' }));
    expect(popover.querySelector('.portal_theme_switcher__hex')).toHaveTextContent('#1677FF');
    expect(screen.getByRole('button', { name: '标准' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '切换全局主色为拂晓蓝' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('支持受控 themeConfig 拦截、旧版 defaultTheme/theme/onThemeChange、mode=system 监听以及外层暗黑态下 #1677FF 不漂移', () => {
    // 1. 受控 themeConfig + onThemeConfigChange（外部不更新时内部不篡改状态）
    const onThemeConfigChange = vi.fn();
    const { container: controlledContainer, unmount: unmountControlled } = render(
      <ConfigProvider value={{}}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppLayout
            menus={sampleMenus}
            themeConfig={{
              mode: 'light',
              siderTheme: 'light',
              colorPrimary: '#1677ff',
              compact: false,
              borderRadius: 6,
            }}
            onThemeConfigChange={onThemeConfigChange}
          />
        </MemoryRouter>
      </ConfigProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: '切换全局主色为火山橙' }));
    expect(onThemeConfigChange).toHaveBeenCalledWith({
      mode: 'light',
      siderTheme: 'light',
      colorPrimary: '#fa541c',
      compact: false,
      borderRadius: 6,
    });
    expect(screen.getByRole('button', { name: '切换全局主色为拂晓蓝' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: '切换为暗黑外观' }));
    expect(onThemeConfigChange).toHaveBeenLastCalledWith({
      mode: 'dark',
      siderTheme: 'dark',
      colorPrimary: '#1677ff',
      compact: false,
      borderRadius: 6,
    });
    expect(controlledContainer.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(controlledContainer.querySelector('.app_light_sider_menu')).not.toBeNull();
    unmountControlled();

    // 2. 旧版非受控 defaultTheme + onThemeChange 与受控 theme + onThemeChange
    const onLegacyChange = vi.fn();
    const { container: legacyContainer, rerender: rerenderLegacy, unmount: unmountLegacy } = render(
      <ConfigProvider value={{}}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppLayout menus={sampleMenus} defaultTheme="dark" onThemeChange={onLegacyChange} />
        </MemoryRouter>
      </ConfigProvider>,
    );

    expect(legacyContainer.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    expect(legacyContainer.querySelector('.app_dark_sider_menu')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '切换为浅色外观' }));
    expect(onLegacyChange).toHaveBeenCalledWith('light');
    expect(legacyContainer.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(legacyContainer.querySelector('.app_light_sider_menu')).not.toBeNull();

    onLegacyChange.mockClear();
    rerenderLegacy(
      <ConfigProvider value={{}}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppLayout menus={sampleMenus} theme="dark" onThemeChange={onLegacyChange} />
        </MemoryRouter>
      </ConfigProvider>,
    );

    expect(legacyContainer.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '切换为浅色外观' }));
    expect(onLegacyChange).toHaveBeenCalledWith('light');
    expect(legacyContainer.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    expect(legacyContainer.querySelector('.app_dark_sider_menu')).not.toBeNull();
    unmountLegacy();

    // 3. mode='system' 响应 matchMedia('(prefers-color-scheme: dark)') 动态变化
    let systemMatches = false;
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      get matches() {
        return query === '(prefers-color-scheme: dark)' ? systemMatches : false;
      },
      media: query,
      onchange: null,
      addListener: vi.fn((cb: (event: MediaQueryListEvent) => void) => listeners.add(cb)),
      removeListener: vi.fn((cb: (event: MediaQueryListEvent) => void) => listeners.delete(cb)),
      addEventListener: vi.fn((_type: string, cb: (event: MediaQueryListEvent) => void) =>
        listeners.add(cb)
      ),
      removeEventListener: vi.fn((_type: string, cb: (event: MediaQueryListEvent) => void) =>
        listeners.delete(cb)
      ),
      dispatchEvent: vi.fn(),
    }));

    const { container: systemContainer, unmount: unmountSystem } = render(
      <ConfigProvider value={{}}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppLayout menus={sampleMenus} defaultThemeConfig={{ mode: 'system' }} />
        </MemoryRouter>
      </ConfigProvider>,
    );

    expect(systemContainer.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(systemContainer.querySelector('.app_light_sider_menu')).not.toBeNull();

    act(() => {
      systemMatches = true;
      listeners.forEach((cb) =>
        cb({ matches: true, media: '(prefers-color-scheme: dark)' } as MediaQueryListEvent)
      );
    });
    expect(systemContainer.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    expect(systemContainer.querySelector('.app_dark_sider_menu')).not.toBeNull();
    expect(systemContainer.querySelector('.portal_theme_switcher--dark')).not.toBeNull();

    act(() => {
      systemMatches = false;
      listeners.forEach((cb) =>
        cb({ matches: false, media: '(prefers-color-scheme: dark)' } as MediaQueryListEvent)
      );
    });
    expect(systemContainer.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(systemContainer.querySelector('.app_light_sider_menu')).not.toBeNull();
    unmountSystem();

    // 4. 外层 darkAlgorithm 未显式传 colorPrimary 时，面板仍回显 #1677FF（不发生二次暗化漂移至 #1668DC）
    const { container: outerDarkContainer } = render(
      <AntdConfigProvider theme={{ algorithm: antdTheme.darkAlgorithm }}>
        <ConfigProvider value={{}}>
          <MemoryRouter initialEntries={['/dashboard']}>
            <AppLayout menus={sampleMenus} />
          </MemoryRouter>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    expect(outerDarkContainer.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '展开更多主题设置' }));
    expect(outerDarkContainer.querySelector('.portal_theme_switcher__hex')).toHaveTextContent('#1677FF');
    expect(outerDarkContainer.querySelector('.portal_theme_switcher__hex')).not.toHaveTextContent('#1668DC');
    expect((screen.getByLabelText('自定义全局主色') as HTMLInputElement).value).toBe('#1677ff');

    fireEvent.click(screen.getByRole('button', { name: '紧凑' }));
    expect(outerDarkContainer.querySelector('.portal_theme_switcher__hex')).toHaveTextContent('#1677FF');
    fireEvent.click(screen.getByRole('button', { name: '切换为浅色外观' }));
    expect(outerDarkContainer.querySelector('.portal_theme_switcher__hex')).toHaveTextContent('#1677FF');
  });

  it('src/index.ts 同时导出 AppLayout 与向后兼容别名 AdminLayout，且不对外暴露内部模块 ThemeSwitcher、useLayoutTheme 与 PortalThemeSwitcher', () => {
    expect(rootExports.AppLayout).toBe(AppLayout);
    expect(rootExports.AdminLayout).toBe(AppLayout);
    expect('ThemeSwitcher' in rootExports).toBe(false);
    expect('useLayoutTheme' in rootExports).toBe(false);
    expect('PortalThemeSwitcher' in rootExports).toBe(false);

    const LegacyAdminLayout = rootExports.AdminLayout;
    const { container } = render(
      <ConfigProvider value={{}}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <LegacyAdminLayout menus={sampleMenus} appName="历史别名兼容" />
        </MemoryRouter>
      </ConfigProvider>,
    );

    expect(container.querySelector('.app_layout_box')).not.toBeNull();
    expect(container.querySelector('.app_layout_logo_txt')).toHaveTextContent('历史别名兼容');
    expect(container.querySelector('.ez_theme_switcher')).not.toBeNull();
  });

  it('applyThemeToProvider=false 在外层暗黑+浅色侧栏与外层浅色+暗色侧栏下保持高对比度且不覆盖外层主题', () => {
    const darkOuterTokens = antdTheme.getDesignToken({
      algorithm: antdTheme.darkAlgorithm,
    });
    const darkOuterPalette = getLayoutPalette(darkOuterTokens, true);
    const lightOuterTokens = antdTheme.getDesignToken({
      algorithm: antdTheme.defaultAlgorithm,
    });
    const lightOuterPalette = getLayoutPalette(lightOuterTokens, false);

    // 1. 外层暗黑 + theme="light" + applyThemeToProvider=false
    const darkOuterCache = createCache();
    const { container: darkOuterContainer, unmount: unmountDarkOuter } = render(
      <StyleProvider cache={darkOuterCache}>
        <AntdConfigProvider theme={{ algorithm: antdTheme.darkAlgorithm }}>
          <ConfigProvider value={{}}>
            <MemoryRouter initialEntries={['/dashboard']}>
              <AppLayout
                menus={sampleMenus}
                theme="light"
                applyThemeToProvider={false}
                appName="外暗内浅"
              />
            </MemoryRouter>
          </ConfigProvider>
        </AntdConfigProvider>
      </StyleProvider>,
    );

    expect(darkOuterContainer.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(darkOuterContainer.querySelector('.app_light_sider_menu')).not.toBeNull();
    expect(darkOuterContainer.querySelector('.portal_theme_switcher--dark')).toBeNull();

    const darkOuterCss = extractStyle(darkOuterCache, true);
    expect(darkOuterCss).toContain(`background-color:${darkOuterTokens.colorBgLayout}`);
    expect(darkOuterCss).toContain(`--ez-theme-switcher-text:${darkOuterPalette.lightSidebarText}`);
    expect(darkOuterCss).toContain(`--pts-floating-bg:var(--ez-theme-switcher-panel-bg, ${darkOuterTokens.colorBgElevated})`);
    expect(darkOuterCss).not.toContain(`background-color:${lightOuterTokens.colorBgLayout}`);
    unmountDarkOuter();

    // 2. 外层浅色 + theme="dark" + applyThemeToProvider=false
    const lightOuterCache = createCache();
    const { container: lightOuterContainer } = render(
      <StyleProvider cache={lightOuterCache}>
        <AntdConfigProvider theme={{ algorithm: antdTheme.defaultAlgorithm }}>
          <ConfigProvider value={{}}>
            <MemoryRouter initialEntries={['/dashboard']}>
              <AppLayout
                menus={sampleMenus}
                theme="dark"
                applyThemeToProvider={false}
                appName="外浅内暗"
              />
            </MemoryRouter>
          </ConfigProvider>
        </AntdConfigProvider>
      </StyleProvider>,
    );

    expect(lightOuterContainer.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    expect(lightOuterContainer.querySelector('.app_dark_sider_menu')).not.toBeNull();
    expect(lightOuterContainer.querySelector('.portal_theme_switcher--dark')).not.toBeNull();

    const lightOuterCss = extractStyle(lightOuterCache, true);
    expect(lightOuterCss).toContain(`background-color:${lightOuterTokens.colorBgLayout}`);
    expect(lightOuterCss).toContain(`background:${lightOuterPalette.darkSidebarBg}!important`);
    expect(lightOuterCss).toContain(`--ez-theme-switcher-bar-bg:${lightOuterPalette.darkSidebarPanel}`);
    expect(lightOuterCss).toContain(`--ez-theme-switcher-text:${lightOuterPalette.darkSidebarText}`);
    expect(lightOuterCss).not.toContain(`background-color:${darkOuterTokens.colorBgLayout}`);
  });

  it('非受控 AppLayout 仅修改 colorPrimary 后仍能动态跟随外层 ConfigProvider 切换暗黑算法', () => {
    const cache = createCache();
    const { container, rerender } = render(
      <StyleProvider cache={cache}>
        <AntdConfigProvider theme={{ algorithm: antdTheme.defaultAlgorithm }}>
          <ConfigProvider value={{}}>
            <MemoryRouter initialEntries={['/dashboard']}>
              <AppLayout menus={sampleMenus} appName="外层跟随" />
            </MemoryRouter>
          </ConfigProvider>
        </AntdConfigProvider>
      </StyleProvider>,
    );

    // 用户仅切换主色为翡翠绿，未手动锁定明暗模式
    fireEvent.click(screen.getByRole('button', { name: '切换全局主色为翡翠绿' }));
    expect(container.querySelector('.ant-layout-sider-light')).not.toBeNull();
    expect(screen.getByRole('button', { name: '切换全局主色为翡翠绿' })).toHaveAttribute('aria-pressed', 'true');

    // 外层 ConfigProvider 从 defaultAlgorithm 切换为 darkAlgorithm
    rerender(
      <StyleProvider cache={cache}>
        <AntdConfigProvider theme={{ algorithm: antdTheme.darkAlgorithm }}>
          <ConfigProvider value={{}}>
            <MemoryRouter initialEntries={['/dashboard']}>
              <AppLayout menus={sampleMenus} appName="外层跟随" />
            </MemoryRouter>
          </ConfigProvider>
        </AntdConfigProvider>
      </StyleProvider>,
    );

    expect(container.querySelector('.ant-layout-sider-dark')).not.toBeNull();
    expect(container.querySelector('.app_dark_sider_menu')).not.toBeNull();
    expect(container.querySelector('.portal_theme_switcher--dark')).not.toBeNull();
    expect(screen.getByRole('button', { name: '切换全局主色为翡翠绿' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: '展开更多主题设置' }));
    expect(container.querySelector('.portal_theme_switcher__hex')).toHaveTextContent('#00B96B');
  });

  it('在 iframe 中挂载 AppLayout 时即使传入 defaultTheme="dark" 也仅渲染 children 且不覆盖外层主题 Token', () => {
    const originalParentDescriptor = Object.getOwnPropertyDescriptor(window, 'parent');
    const lightTokens = antdTheme.getDesignToken({
      algorithm: antdTheme.defaultAlgorithm,
    });
    const darkTokens = antdTheme.getDesignToken({
      algorithm: antdTheme.darkAlgorithm,
    });

    const IframeChildProbe = () => {
      const { token } = antdTheme.useToken();
      return (
        <div data-testid="iframe-child" data-bg-layout={token.colorBgLayout}>
          嵌入子页面
        </div>
      );
    };

    try {
      Object.defineProperty(window, 'parent', {
        configurable: true,
        value: { isMockParentWindow: true },
      });

      const { container } = render(
        <AntdConfigProvider theme={{ algorithm: antdTheme.defaultAlgorithm }}>
          <ConfigProvider value={{}}>
            <MemoryRouter initialEntries={['/dashboard']}>
              <AppLayout menus={sampleMenus} defaultTheme="dark">
                <IframeChildProbe />
              </AppLayout>
            </MemoryRouter>
          </ConfigProvider>
        </AntdConfigProvider>,
      );

      expect(container.querySelector('.app_layout_box')).toBeNull();
      expect(container.querySelector('.ant-layout-sider')).toBeNull();
      expect(container.querySelector('.portal_theme_switcher')).toBeNull();

      const child = screen.getByTestId('iframe-child');
      expect(child).toHaveTextContent('嵌入子页面');
      expect(child).toHaveAttribute('data-bg-layout', lightTokens.colorBgLayout);
      expect(child.getAttribute('data-bg-layout')).not.toBe(darkTokens.colorBgLayout);
    } finally {
      if (originalParentDescriptor) {
        Object.defineProperty(window, 'parent', originalParentDescriptor);
      } else {
        Object.defineProperty(window, 'parent', {
          configurable: true,
          value: window,
        });
      }
    }
  });
});
