import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import DrawerRemoteTableSelect from './DrawerRemoteTableSelect';

let drawerProps: Record<string, any> | undefined;
let searchBarProps: Record<string, any> | undefined;
let remoteTableProps: Record<string, any> | undefined;
let gridOnChange: ((type: string) => void) | undefined;

vi.mock('../Drawer', () => ({
  default: (props: any) => {
    drawerProps = props;
    if (!props.open) {
      return null;
    }
    return (
      <div data-testid="mock-drawer">
        <div>{props.children}</div>
        <div data-testid="mock-drawer-footer">{props.footer}</div>
      </div>
    );
  },
}));

vi.mock('../SearchBar', () => ({
  default: (props: any) => {
    searchBarProps = props;
    return <div data-testid="mock-search-bar">{props.children}</div>;
  },
}));

vi.mock('../RemoteTable', () => ({
  default: (props: any) => {
    remoteTableProps = props;
    return <div data-testid="mock-remote-table" />;
  },
}));

vi.mock('../Grid', () => ({
  default: ({ onChange }: { onChange?: (type: string) => void }) => {
    gridOnChange = onChange;
    return null;
  },
}));

describe('DrawerRemoteTableSelect', () => {
  beforeEach(() => {
    drawerProps = undefined;
    searchBarProps = undefined;
    remoteTableProps = undefined;
    gridOnChange = undefined;
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1024,
    });
  });

  it('uses 100% drawer width on mobile, keeps top close button, and puts confirm in footer without duplicate cancel', () => {
    render(
      <DrawerRemoteTableSelect
        open
        title="新增角色权限"
        width="76%"
        modelName="rolePermission"
        columns={[]}
      />
    );

    expect(drawerProps?.width).toBe('76%');
    expect(drawerProps?.showCloseButton).toBeUndefined();
    expect(searchBarProps?.showAddMenu).toBeUndefined();
    expect(screen.queryByRole('button', { name: /取\s*消/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /确\s*认/ })).toBeInTheDocument();

    act(() => {
      gridOnChange?.('xs');
    });

    expect(drawerProps?.width).toBe('100%');
    expect(drawerProps?.className).toContain('drawer-remote-table-select--mobile');
  });

  it('updates selected count in footer, supports clearing, and resets stale selection on reopen when value is omitted', () => {
    const onChange = vi.fn();
    const onClose = vi.fn();
    const row1 = { id: 'p1', name: '权限1' };
    const row2 = { id: 'p2', name: '权限2' };

    const { rerender } = render(
      <DrawerRemoteTableSelect
        open
        title="新增角色权限"
        modelName="rolePermission"
        columns={[]}
        returnSourceData
        onChange={onChange}
        onClose={onClose}
      />
    );

    act(() => {
      remoteTableProps?.rowSelection?.onSelect(row1, true);
      remoteTableProps?.rowSelection?.onSelect(row2, true);
    });

    expect(screen.getByRole('button', { name: '确认 (2)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /清\s*空/ })).toBeInTheDocument();

    // 清空临时已选
    fireEvent.click(screen.getByRole('button', { name: /清\s*空/ }));
    expect(remoteTableProps?.rowSelection?.selectedRowKeys).toEqual([]);
    expect(screen.getByRole('button', { name: /确\s*认/ })).toBeInTheDocument();

    // 重新选中 1 项并确认
    act(() => {
      remoteTableProps?.rowSelection?.onSelect(row1, true);
    });
    fireEvent.click(screen.getByRole('button', { name: '确认 (1)' }));
    expect(onChange).toHaveBeenCalledWith([row1]);
    expect(onClose).toHaveBeenCalledTimes(1);

    // 关闭后再次打开（未传 value），不应残留上次选中的 row1
    rerender(
      <DrawerRemoteTableSelect
        open={false}
        title="新增角色权限"
        modelName="rolePermission"
        columns={[]}
        returnSourceData
        onChange={onChange}
        onClose={onClose}
      />
    );
    rerender(
      <DrawerRemoteTableSelect
        open
        title="新增角色权限"
        modelName="rolePermission"
        columns={[]}
        returnSourceData
        onChange={onChange}
        onClose={onClose}
      />
    );

    expect(remoteTableProps?.rowSelection?.selectedRowKeys).toEqual([]);
  });

  it('replaces previous selection when switching radio item with limit=1', () => {
    const onChange = vi.fn();
    const onClose = vi.fn();
    const row1 = { id: 'r1', name: '角色1' };
    const row2 = { id: 'r2', name: '角色2' };

    render(
      <DrawerRemoteTableSelect
        open
        limit={1}
        modelName="role"
        columns={[]}
        onChange={onChange}
        onClose={onClose}
      />
    );

    expect(remoteTableProps?.rowSelection?.type).toBe('radio');

    act(() => {
      remoteTableProps?.rowSelection?.onSelect(row1, true);
    });
    expect(remoteTableProps?.rowSelection?.selectedRowKeys).toEqual(['r1']);

    act(() => {
      remoteTableProps?.rowSelection?.onSelect(row2, true);
    });
    expect(remoteTableProps?.rowSelection?.selectedRowKeys).toEqual(['r2']);

    fireEvent.click(screen.getByRole('button', { name: '确认 (1)' }));
    expect(onChange).toHaveBeenCalledWith(['r2']);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
