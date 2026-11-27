import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import type { CSSProperties, ReactNode } from 'react';
import type { ThemeType } from './constants';
import type { HeaderMenuProp } from './HeaderMenu';
import type { MobileTabBarProp } from './MobileTabBar';
import type { MenuDef } from './SiderMenu';
import AdminLayout from './AdminLayout';

interface SiderMockProps {
  children?: ReactNode;
  collapsed?: boolean;
  breakpoint?: string;
  className?: string;
  theme?: ThemeType;
  collapsedWidth?: number;
  onBreakpoint?: (broken: boolean) => void;
}

interface LayoutMockProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

let siderProps: SiderMockProps | undefined;
let headerMenuProps: HeaderMenuProp | undefined;
let mobileTabBarProps: MobileTabBarProp | undefined;

const responsiveState = vi.hoisted(() => ({
  value: {
    isMobile: false,
    isTablet: false,
  },
}));

vi.mock('antd', () => {
  function Layout(props: LayoutMockProps) {
    return <div>{props.children}</div>;
  }

  function Sider(props: SiderMockProps) {
    siderProps = props;
    return <aside>{props.children}</aside>;
  }

  function Header(props: LayoutMockProps) {
    return <header>{props.children}</header>;
  }

  function Content(props: LayoutMockProps) {
    return <main>{props.children}</main>;
  }

  function Switch() {
    return <button type="button">Switch</button>;
  }

  Layout.Sider = Sider;
  Layout.Header = Header;
  Layout.Content = Content;

  return {
    Layout,
    Switch,
  };
});

vi.mock('@ant-design/icons', () => ({
  MenuUnfoldOutlined: () => <span />,
  MenuFoldOutlined: () => <span />,
  BulbOutlined: () => <span />,
}));

vi.mock('./HeaderMenu', () => ({
  default: (props: HeaderMenuProp) => {
    headerMenuProps = props;
    return <div />;
  },
}));

vi.mock('./SiderMenu', () => ({
  default: () => <div />,
}));

vi.mock('./MobileTabBar', () => ({
  default: (props: MobileTabBarProp) => {
    mobileTabBarProps = props;
    return <div data-testid="mobile-tab-bar" />;
  },
}));

vi.mock('../Grid', () => ({
  useResponsive: () => responsiveState.value,
}));

describe('AdminLayout', () => {
  beforeEach(() => {
    siderProps = undefined;
    headerMenuProps = undefined;
    mobileTabBarProps = undefined;
    responsiveState.value = {
      isMobile: false,
      isTablet: false,
    };
  });

  it('collapses sider by default on tablet layout', () => {
    responsiveState.value = {
      isMobile: false,
      isTablet: true,
    };

    render(<AdminLayout menus={[]} />);

    expect(siderProps?.collapsed).toBe(true);
    expect(siderProps?.breakpoint).toBe('lg');
    expect(siderProps?.collapsedWidth).toBe(80);
  });

  it('keeps sider expanded by default on desktop layout', () => {
    render(<AdminLayout menus={[]} />);

    expect(siderProps?.collapsed).toBe(false);
    expect(siderProps?.breakpoint).toBe('lg');
  });

  it('forwards custom header content to HeaderMenu', () => {
    const headerExtra = <div>工作范围</div>;

    render(<AdminLayout menus={[]} headerExtra={headerExtra} />);

    expect(headerMenuProps?.headerExtra).toBe(headerExtra);
  });

  it('renders mobile brand header and bottom MobileTabBar without sider or toggle button on mobile layout', () => {
    responsiveState.value = {
      isMobile: true,
      isTablet: false,
    };
    const menus: MenuDef[] = [
      { id: 'home', path: '/home', title: '首页' },
    ];

    const { container, getByTestId } = render(
      <AdminLayout menus={menus} appName="统一认证中心" />,
    );

    expect(siderProps).toBeUndefined();
    expect(container.querySelector('aside')).toBeNull();
    expect(container.querySelector('.admin_layout_sider_switch_button')).toBeNull();
    expect(container.querySelector('.admin_layout_mobile_brand_txt')).toHaveTextContent('统一认证中心');
    expect(getByTestId('mobile-tab-bar')).toBeInTheDocument();
    expect(mobileTabBarProps?.menus).toBe(menus);
  });

  it('switches between Sider and MobileTabBar when isMobile toggles dynamically', () => {
    const menus: MenuDef[] = [
      { id: 'home', path: '/home', title: '首页' },
    ];

    responsiveState.value = {
      isMobile: false,
      isTablet: false,
    };

    const { container, queryByTestId, rerender } = render(
      <AdminLayout menus={menus} appName="统一认证中心" />,
    );

    expect(container.querySelector('aside')).not.toBeNull();
    expect(container.querySelector('.admin_layout_sider_switch_button')).not.toBeNull();
    expect(queryByTestId('mobile-tab-bar')).toBeNull();

    // 切换为移动端
    responsiveState.value = {
      isMobile: true,
      isTablet: false,
    };
    rerender(<AdminLayout menus={menus} appName="统一认证中心" />);

    expect(container.querySelector('aside')).toBeNull();
    expect(container.querySelector('.admin_layout_sider_switch_button')).toBeNull();
    expect(queryByTestId('mobile-tab-bar')).not.toBeNull();

    // 切换回桌面端
    responsiveState.value = {
      isMobile: false,
      isTablet: false,
    };
    rerender(<AdminLayout menus={menus} appName="统一认证中心" />);

    expect(container.querySelector('aside')).not.toBeNull();
    expect(container.querySelector('.admin_layout_sider_switch_button')).not.toBeNull();
    expect(queryByTestId('mobile-tab-bar')).toBeNull();
  });
});
