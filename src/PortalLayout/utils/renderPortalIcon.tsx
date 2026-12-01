import React from 'react';
import IconShow from '../../IconSelect/IconShow';

/**
 * 渲染门户菜单或页签图标
 *
 * 当传入非空字符串时使用 IconShow 解析展示，否则直接返回 ReactNode。
 *
 * @param icon 图标节点或字符串标识
 * @returns 渲染后的图标节点
 */
export function renderPortalIcon(icon?: React.ReactNode | string): React.ReactNode {
  if (typeof icon === 'string') {
    const trimmed = icon.trim();
    return trimmed ? <IconShow iconValue={trimmed} /> : null;
  }
  return icon ?? null;
}
