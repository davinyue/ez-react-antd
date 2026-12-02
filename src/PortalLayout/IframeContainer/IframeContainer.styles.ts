import { createEzStyle, withAlpha } from '../../theme';

/**
 * 门户 iframe 容器组件样式 Hook
 */
export const useIframeContainerStyle = createEzStyle(
  'PortalIframeContainer',
  ({ token, isDark }) => ({
    '.portal_iframe_container': {
      position: 'relative',
      display: 'flex',
      flex: '1 1 auto',
      flexDirection: 'column',
      width: '100%',
      height: '100%',
      minHeight: 0,
      overflow: 'hidden',

      '.portal_iframe_container_frame': {
        flex: '1 1 auto',
        width: '100%',
        height: '100%',
        minHeight: 0,
        border: 'none',
        display: 'block',
        overflow: 'hidden',
      },

      '.portal_iframe_container_loading': {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      },

      '.portal_iframe_container_loading_content': {
        display: 'inline-flex',
        alignItems: 'center',
        gap: token.marginXS,
        padding: `${token.paddingXS}px ${token.paddingSM}px`,
        borderRadius: token.borderRadius,
        background: withAlpha(token.colorBgElevated, 0.92),
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: isDark
          ? `0 8px 20px ${withAlpha('#000000', 0.45)}`
          : `0 8px 20px ${withAlpha('#0f172a', 0.08)}`,
        color: token.colorTextSecondary,
        fontSize: Math.max(token.fontSize - 1, 12),
      },
    },

    '.portal_iframe_container_state': {
      flex: '1 1 auto',
      minHeight: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      color: token.colorTextSecondary,

      '.portal_iframe_container_title': {
        fontSize: Number(token.fontSizeHeading5) + 2,
        fontWeight: 600,
        color: token.colorText,
      },

      '.portal_iframe_container_desc': {
        fontSize: token.fontSize,
        color: token.colorTextTertiary,
      },

      '&.portal_iframe_container_timeout': {
        position: 'absolute',
        inset: 0,
        zIndex: 2,
        background: withAlpha(token.colorBgLayout, 0.94),
      },

      '&.portal_iframe_container_error': {
        background: token.colorBgContainer,
        borderRadius: token.borderRadiusLG,
      },
    },
  })
);
