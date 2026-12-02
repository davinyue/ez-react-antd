import React, { useEffect, useRef } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import type { PortalTabItem } from '../types';
import { useTopTabBarStyle } from './TopTabBar.styles';

/** 拖拽触发阈值（px） */
const DRAG_THRESHOLD_PX = 5;

/**
 * 门户顶部多页签栏属性
 */
export interface PortalTopTabBarProps {
  /** 页签列表 */
  tabs: PortalTabItem[];
  /** 当前激活页签 key */
  activeKey: string;
  /** 点击页签回调 */
  onClick: (key: string) => void;
  /** 关闭页签回调 */
  onClose: (key: string) => void;
}

/**
 * 门户顶部横向可拖拽滚动多页签栏组件
 */
const TopTabBar: React.FC<PortalTopTabBarProps> = ({
  tabs,
  activeKey,
  onClick,
  onClose,
}) => {
  const { hashId, cx } = useTopTabBarStyle();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    isMouseDown: false,
    isDragging: false,
    startX: 0,
    startScrollLeft: 0,
  });
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const cleanupWindowDragRef = useRef<(() => void) | null>(null);

  const clearSuppressTimer = () => {
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
      suppressTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cleanupWindowDragRef.current?.();
      cleanupWindowDragRef.current = null;
      clearSuppressTimer();
    };
  }, []);

  // 激活页签或页签列表变化时自动滚动到可视区域
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) {
      return undefined;
    }

    const frameId = requestAnimationFrame(() => {
      const currentContainer = scrollRef.current;
      if (!currentContainer) {
        return;
      }
      const activeTab = currentContainer.querySelector<HTMLElement>('.portal_top_tab_bar_item_active');
      if (!activeTab) {
        return;
      }

      const tabRect = activeTab.getBoundingClientRect();
      const containerRect = currentContainer.getBoundingClientRect();

      if (tabRect.right > containerRect.right) {
        const scrollAmount = tabRect.right - containerRect.right + 20;
        currentContainer.scrollTo({
          left: currentContainer.scrollLeft + scrollAmount,
          behavior: 'smooth',
        });
      } else if (tabRect.left < containerRect.left) {
        const scrollAmount = containerRect.left - tabRect.left + 20;
        currentContainer.scrollTo({
          left: currentContainer.scrollLeft - scrollAmount,
          behavior: 'smooth',
        });
      }
    });

    return () => cancelAnimationFrame(frameId);
  }, [activeKey, tabs]);

  if (!tabs || tabs.length === 0) {
    return null;
  }

  const finishDrag = () => {
    const wasDragging = dragStateRef.current.isDragging;
    dragStateRef.current.isMouseDown = false;
    dragStateRef.current.isDragging = false;
    cleanupWindowDragRef.current?.();
    cleanupWindowDragRef.current = null;
    if (wasDragging) {
      clearSuppressTimer();
      suppressTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        suppressTimerRef.current = null;
      }, 0);
    }
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    const container = scrollRef.current;
    if (!container || event.button !== 0) {
      return;
    }
    clearSuppressTimer();
    cleanupWindowDragRef.current?.();
    dragStateRef.current = {
      isMouseDown: true,
      isDragging: false,
      startX: event.pageX,
      startScrollLeft: container.scrollLeft,
    };
    suppressClickRef.current = false;

    const handleWindowMouseMove = (moveEvent: MouseEvent) => {
      const currentContainer = scrollRef.current;
      const state = dragStateRef.current;
      if (!state.isMouseDown || !currentContainer) {
        return;
      }
      const deltaX = moveEvent.pageX - state.startX;
      if (!state.isDragging && Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
        state.isDragging = true;
        suppressClickRef.current = true;
      }
      if (state.isDragging) {
        moveEvent.preventDefault();
        currentContainer.scrollLeft = state.startScrollLeft - deltaX * 1.5;
      }
    };

    const handleWindowFinish = () => {
      finishDrag();
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowFinish);
    window.addEventListener('blur', handleWindowFinish);

    cleanupWindowDragRef.current = () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowFinish);
      window.removeEventListener('blur', handleWindowFinish);
    };
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      event.stopPropagation();
      event.preventDefault();
      clearSuppressTimer();
      suppressClickRef.current = false;
    }
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const container = scrollRef.current;
    if (!container || container.scrollWidth <= container.clientWidth) {
      return;
    }
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      container.scrollLeft += event.deltaY;
    }
  };

  return (
    <div
      className={cx(hashId, 'portal_top_tab_bar')}
      ref={scrollRef}
      onMouseDown={handleMouseDown}
      onClickCapture={handleClickCapture}
      onWheel={handleWheel}
    >
      <div className="portal_top_tab_bar_inner">
        {tabs.map((tab, index) => {
          const isActive = tab.key === activeKey;
          const closable = tab.isHome ? tab.closable === true : tab.closable !== false;
          const titleText =
            tab.titleText ?? (typeof tab.label === 'string' ? tab.label : undefined);

          return (
            <React.Fragment key={tab.key}>
              {index > 0 && <div className="portal_top_tab_bar_divider" />}
              <div
                className={`portal_top_tab_bar_item${isActive ? ' portal_top_tab_bar_item_active' : ''}`}
                onClick={() => onClick(tab.key)}
                title={titleText}
              >
                {tab.icon && <span className="portal_top_tab_bar_icon">{tab.icon}</span>}
                <span className="portal_top_tab_bar_label">{tab.label}</span>
                {closable && (
                  <CloseOutlined
                    className="portal_top_tab_bar_close"
                    onClick={(event) => {
                      event.stopPropagation();
                      onClose(tab.key);
                    }}
                  />
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default TopTabBar;
