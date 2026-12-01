import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import type { MenuProps } from 'antd';
import type { PortalMenuItem } from '../types';
import SiderMenu from './SiderMenu';

let capturedMenuProps: MenuProps | undefined;

vi.mock('antd', () => ({
  Menu: (props: MenuProps) => {
    capturedMenuProps = props;
    return <div data-testid="portal-sider-menu" />;
  },
}));

describe('PortalLayout SiderMenu', () => {
  beforeEach(() => {
    capturedMenuProps = undefined;
  });

  it('applies dark and light theme class names', () => {
    const { rerender } = render(<SiderMenu menus={[]} theme="dark" />);
    expect(capturedMenuProps?.className).toBe('portal_sider_menu portal_sider_menu_dark');
    expect(capturedMenuProps?.theme).toBe('dark');

    rerender(<SiderMenu menus={[]} theme="light" />);
    expect(capturedMenuProps?.className).toBe('portal_sider_menu portal_sider_menu_light');
    expect(capturedMenuProps?.theme).toBe('light');
  });

  it('hides visible: false menus and empty parent groups whose children fail permission check', () => {
    const menus: PortalMenuItem[] = [
      { id: 'home', title: '工作台', path: '/home' },
      { id: 'hidden-leaf', title: '隐藏菜单', path: '/hidden', visible: false },
      {
        id: 'empty-group',
        title: '无权限分组',
        children: [
          { id: 'secret-1', title: '机密一', path: '/s1', permission: 'secret' },
          { id: 'hidden-child', title: '隐藏子项', path: '/hc', visible: false },
        ],
      },
      {
        id: 'visible-group',
        title: '业务分组',
        children: [
          { id: 'allowed-child', title: '允许子项', path: '/ok', permission: 'read' },
          { id: 'denied-child', title: '拒绝子项', path: '/no', permission: 'secret' },
        ],
      },
    ];

    render(
      <SiderMenu
        menus={menus}
        checkMenuPermission={(menu) => menu.permission !== 'secret'}
      />
    );

    expect(capturedMenuProps?.items).toEqual([
      expect.objectContaining({ key: 'home', label: '工作台' }),
      expect.objectContaining({
        key: 'visible-group',
        label: '业务分组',
        children: [expect.objectContaining({ key: 'allowed-child', label: '允许子项' })],
      }),
    ]);
  });

  it('renders string icon via IconShow and ReactNode icon directly', () => {
    const menus: PortalMenuItem[] = [
      { id: 'str-icon', title: '字符串图标', path: '/s', icon: 'antd$HomeOutlined' },
      {
        id: 'node-icon',
        title: '节点图标',
        path: '/n',
        icon: <span data-testid="custom-react-icon">★</span>,
      },
    ];

    render(<SiderMenu menus={menus} />);

    const items = capturedMenuProps?.items as Array<{ key: string; icon?: React.ReactNode }>;
    expect(items).toHaveLength(2);

    const { container } = render(
      <>
        {items[0].icon}
        {items[1].icon}
      </>
    );

    expect(container.querySelector('.anticon-home')).not.toBeNull();
    expect(screen.getByTestId('custom-react-icon')).toHaveTextContent('★');
  });

  it('invokes onClickMenu with menu object and menuParam when an item is clicked', () => {
    const onClickMenu = vi.fn();
    const targetMenu: PortalMenuItem = {
      id: 'orders',
      title: '订单管理',
      path: '/orders',
      menuParam: 'status=pending',
    };

    render(<SiderMenu menus={[targetMenu]} onClickMenu={onClickMenu} />);

    capturedMenuProps?.onClick?.({
      key: 'orders',
    } as Parameters<NonNullable<MenuProps['onClick']>>[0]);

    expect(onClickMenu).toHaveBeenCalledWith(targetMenu, 'status=pending');

    capturedMenuProps?.onClick?.({
      key: 'unknown',
    } as Parameters<NonNullable<MenuProps['onClick']>>[0]);
    expect(onClickMenu).toHaveBeenCalledTimes(1);
  });

  it('auto-expands parent keys when currentMenuId changes and clears openKeys when collapsed', () => {
    const menus: PortalMenuItem[] = [
      {
        id: 'g1',
        title: '分组一',
        children: [
          {
            id: 'g1-sub',
            title: '子分组',
            children: [{ id: 'm1', title: '菜单一', path: '/m1' }],
          },
        ],
      },
      {
        id: 'g2',
        title: '分组二',
        children: [{ id: 'm2', title: '菜单二', path: '/m2' }],
      },
    ];

    const { rerender } = render(<SiderMenu menus={menus} currentMenuId="m1" />);
    expect(capturedMenuProps?.selectedKeys).toEqual(['m1']);
    expect(capturedMenuProps?.openKeys).toEqual(['g1-sub', 'g1']);

    // 用户手动折叠/展开后，切换 currentMenuId 应重置手动展开并自动展开新父链
    act(() => {
      capturedMenuProps?.onOpenChange?.(['g1']);
    });
    expect(capturedMenuProps?.openKeys).toEqual(['g1']);

    rerender(<SiderMenu menus={menus} currentMenuId="m2" />);
    expect(capturedMenuProps?.selectedKeys).toEqual(['m2']);
    expect(capturedMenuProps?.openKeys).toEqual(['g2']);

    rerender(<SiderMenu menus={menus} currentMenuId="m2" collapsed />);
    expect(capturedMenuProps?.openKeys).toBeUndefined();
  });

  it('does not render empty group or business nodes as clickable leaf items and resets userOpenKeys when menus prop changes', () => {
    const menusA: PortalMenuItem[] = [
      { id: 'empty-group', title: '空分组', type: 'group', children: [] },
      { id: 'empty-biz', title: '空业务', type: 'business' },
      {
        id: 'g1',
        title: '分组A',
        children: [{ id: 'm1', title: '页面A', path: '/a' }],
      },
    ];
    const menusB: PortalMenuItem[] = [
      {
        id: 'g2',
        title: '分组B',
        children: [{ id: 'm1', title: '页面A2', path: '/a2' }],
      },
    ];

    const { rerender } = render(<SiderMenu menus={menusA} currentMenuId="m1" />);
    expect(capturedMenuProps?.items).toEqual([
      expect.objectContaining({
        key: 'g1',
        label: '分组A',
      }),
    ]);

    act(() => {
      capturedMenuProps?.onOpenChange?.(['g1', 'stale-key']);
    });
    expect(capturedMenuProps?.openKeys).toEqual(['g1', 'stale-key']);

    rerender(<SiderMenu menus={menusB} currentMenuId="m1" />);
    expect(capturedMenuProps?.openKeys).toEqual(['g2']);
  });
});
