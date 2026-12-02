import { createEzStyle, withAlpha } from '../../theme';

/**
 * 门户右侧悬浮页签快捷操作样式 Hook
 */
export const useTabActionFloatStyle = createEzStyle(
  'PortalTabActionFloat',
  ({ token, antPrefixCls, isDark }) => ({
    '.portal_tab_action_float': {
      position: 'fixed',
      right: 18,
      top: '50%',
      transform: 'translateY(-50%)',
      zIndex: 20,
      display: 'flex',
      alignItems: 'center',
      gap: 10,

      '.portal_tab_action_float_menu': {
        position: 'absolute',
        right: 42,
        display: 'flex',
        flexDirection: 'column',
        gap: token.marginXS,
        padding: 10,
        borderRadius: token.borderRadiusLG,
        background: withAlpha(token.colorBgElevated, 0.96),
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: isDark
          ? `0 14px 34px ${withAlpha('#000000', 0.52)}`
          : `0 14px 34px ${withAlpha('#0f172a', 0.14)}`,
        minWidth: 128,

        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          right: -16,
          width: 16,
          height: '100%',
        },

        [`.${antPrefixCls}-btn`]: {
          justifyContent: 'flex-start',
        },
      },

      '@media (max-width: 768px)': {
        top: 'auto',
        right: 14,
        bottom: 22,
        transform: 'none',

        '.portal_tab_action_float_menu': {
          right: 0,
          bottom: 48,
        },
      },
    },
  })
);
