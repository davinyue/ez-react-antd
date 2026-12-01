/**
 * 门户布局默认常量配置
 */
export const PORTAL_LAYOUT_CONSTANTS = {
  /** PC 端侧边栏收起宽度 */
  COLLAPSED_WIDTH_PC: 80,
  /** 移动端侧边栏收起宽度 */
  COLLAPSED_WIDTH_MOBILE: 0,
  /** 侧边栏自动收起响应式断点宽度 */
  BREAKPOINT_WIDTH: 1300,
  /** 移动端判定断点宽度 */
  MOBILE_BREAKPOINT_WIDTH: 768,
  /** 默认首页页签 key */
  DEFAULT_HOME_TAB_KEY: 'index',
  /** 默认首页页签名称 */
  DEFAULT_HOME_TAB_LABEL: '欢迎',
  /** 默认页签本地持久化存储 key */
  DEFAULT_PERSISTENCE_KEY: 'ezPortalLayoutTabs',
  /** 默认 iframe 加载超时时间（毫秒） */
  DEFAULT_IFRAME_TIMEOUT_MS: 15000,
  /** 顶级菜单父级 ID 标识 */
  TOP_MENU_PARENT_ID: '$',
  /** 默认应用名称 */
  DEFAULT_APP_NAME: 'Portal',
  /** 默认退出菜单文案 */
  DEFAULT_LOGOUT_TEXT: '退出',
} as const;

/**
 * 门户布局主题常量
 */
export const PORTAL_THEME = {
  /** 浅色主题 */
  LIGHT: 'light',
  /** 深色主题 */
  DARK: 'dark',
} as const;
