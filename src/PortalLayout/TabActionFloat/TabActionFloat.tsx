import React, { useState } from 'react';
import { Button } from 'antd';
import {
  CloseCircleOutlined,
  CloseOutlined,
  CopyOutlined,
  MoreOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { PortalTabActionItem } from '../types';
import { useTabActionFloatStyle } from './TabActionFloat.styles';

/**
 * 门户右侧悬浮页签操作菜单属性
 */
export interface PortalTabActionFloatProps {
  /** 是否存在当前激活页签 */
  hasActiveTab: boolean;
  /** 是否允许刷新当前页签 */
  canRefreshCurrent?: boolean;
  /** 是否允许关闭当前页签 */
  canCloseCurrent: boolean;
  /** 是否允许关闭其它页签 */
  canCloseOthers?: boolean;
  /** 是否允许关闭全部可关闭页签 */
  canCloseAll?: boolean;
  /** 是否允许复制当前页签链接 */
  canCopyLink?: boolean;
  /** 刷新当前页签回调 */
  onRefresh: () => void;
  /** 关闭当前页签回调 */
  onCloseCurrent: () => void;
  /** 关闭其它页签回调 */
  onCloseOthers: () => void;
  /** 关闭全部可关闭页签回调 */
  onCloseAll: () => void;
  /** 复制当前页签链接回调 */
  onCopyLink: () => void;
  /** 扩展自定义操作项 */
  extraActions?: PortalTabActionItem[];
}

/**
 * 门户右侧悬浮页签快捷操作组件
 */
const TabActionFloat: React.FC<PortalTabActionFloatProps> = ({
  hasActiveTab,
  canRefreshCurrent = true,
  canCloseCurrent,
  canCloseOthers = true,
  canCloseAll = true,
  canCopyLink = true,
  onRefresh,
  onCloseCurrent,
  onCloseOthers,
  onCloseAll,
  onCopyLink,
  extraActions,
}) => {
  const { hashId, cx } = useTabActionFloatStyle();
  const [open, setOpen] = useState(false);
  const disableCommonActions = !hasActiveTab;

  const baseActions: PortalTabActionItem[] = [
    {
      key: 'refresh',
      label: '刷新当前',
      ariaLabel: '刷新当前',
      icon: <ReloadOutlined />,
      disabled: disableCommonActions || !canRefreshCurrent,
      onClick: onRefresh,
    },
    {
      key: 'closeCurrent',
      label: '关闭当前',
      ariaLabel: '关闭当前',
      icon: <CloseOutlined />,
      disabled: disableCommonActions || !canCloseCurrent,
      onClick: onCloseCurrent,
    },
    {
      key: 'closeOthers',
      label: '关闭其他',
      ariaLabel: '关闭其他',
      icon: <CloseCircleOutlined />,
      disabled: disableCommonActions || !canCloseOthers,
      onClick: onCloseOthers,
    },
    {
      key: 'closeAll',
      label: '关闭全部',
      ariaLabel: '关闭全部',
      icon: <CloseCircleOutlined />,
      disabled: disableCommonActions || !canCloseAll,
      onClick: onCloseAll,
    },
    {
      key: 'copy',
      label: '复制链接',
      ariaLabel: '复制链接',
      icon: <CopyOutlined />,
      disabled: disableCommonActions || !canCopyLink,
      onClick: onCopyLink,
    },
  ];

  const actions = extraActions && extraActions.length > 0
    ? [...baseActions, ...extraActions]
    : baseActions;

  return (
    <div
      className={cx(hashId, 'portal_tab_action_float', open && 'portal_tab_action_float_open')}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <Button
        type="primary"
        shape="circle"
        aria-label="页签操作"
        icon={<MoreOutlined />}
        onClick={() => setOpen((prevOpen) => !prevOpen)}
      />
      {open && (
        <div className="portal_tab_action_float_menu">
          {actions.map((action) => (
            <Button
              key={action.key}
              aria-label={
                action.ariaLabel
                ?? (typeof action.label === 'string' ? action.label : action.key)
              }
              icon={action.icon}
              disabled={action.disabled}
              onClick={() => {
                setOpen(false);
                action.onClick();
              }}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TabActionFloat;
