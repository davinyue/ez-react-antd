import type { FeaturePointPermissionMap, RoutePermissionMap } from 'ez-react-antd';

/** 示例用户数据模型 */
export interface DemoUser {
  id: string;
  name: string;
  account: string;
  department: string;
  departmentId: string;
  role: string;
  status: 'active' | 'disabled';
  email: string;
  phone: string;
  createdAt: string;
  avatar: string;
}

/** 示例商品数据模型 */
export interface DemoProduct {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'online' | 'offline';
}

/** 通用选项数据模型 */
export interface DemoOption {
  id: string;
  code: string;
  name: string;
  description?: string;
  departmentId?: string;
}

/** 级联/树形节点模型 */
export interface DemoTreeNode {
  id: string;
  parentId?: string;
  name: string;
  code: string;
  manager: string;
  memberCount: number;
  isLeaf: boolean;
}

/** 生成离线可用的 SVG Data URI 头像 */
export function createSvgAvatar(label: string, startColor: string, endColor: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${startColor}" />
        <stop offset="100%" stop-color="${endColor}" />
      </linearGradient>
    </defs>
    <rect width="160" height="160" rx="28" fill="url(#g)" />
    <circle cx="80" cy="60" r="24" fill="rgba(255,255,255,0.24)" />
    <text x="80" y="100" text-anchor="middle" font-family="sans-serif" font-size="44" font-weight="700" fill="#ffffff">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/** 生成离线可用的 SVG 示例海报图 */
export function createSvgBanner(title: string, subtitle: string, bgStart: string, bgEnd: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}" />
        <stop offset="100%" stop-color="${bgEnd}" />
      </linearGradient>
    </defs>
    <rect width="480" height="270" rx="16" fill="url(#bg)" />
    <circle cx="395" cy="60" r="68" fill="rgba(255,255,255,0.14)" />
    <circle cx="95" cy="225" r="84" fill="rgba(255,255,255,0.1)" />
    <text x="36" y="122" font-family="sans-serif" font-size="34" font-weight="700" fill="#ffffff">${title}</text>
    <text x="36" y="162" font-family="sans-serif" font-size="18" fill="rgba(255,255,255,0.88)">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const DEMO_AVATARS = {
  admin: createSvgAvatar('管', '#1677ff', '#0958d9'),
  designer: createSvgAvatar('设', '#722ed1', '#eb2f96'),
  engineer: createSvgAvatar('研', '#13c2c2', '#1677ff'),
  product: createSvgAvatar('产', '#fa8c16', '#f5222d'),
};

export const DEMO_BANNERS = {
  defaultCover: createSvgBanner('Ez-React-Antd', '企业级业务组件库示例图', '#1677ff', '#13c2c2'),
  disabledCover: createSvgBanner('只读预览图', 'ImageUpload 禁用状态演示', '#595959', '#262626'),
};

export const DEMO_DEPARTMENTS: DemoOption[] = [
  { id: 'dept-1', code: 'ENG', name: '研发中心', description: '核心平台与组件研发' },
  { id: 'dept-2', code: 'PRD', name: '产品设计部', description: '需求规划与交互体验' },
  { id: 'dept-3', code: 'OPS', name: '运维安全部', description: '稳定性与权限审计' },
  { id: 'dept-4', code: 'BIZ', name: '商业增长部', description: '渠道拓展与客户成功' },
];

export const DEMO_ROLES: DemoOption[] = [
  { id: 'role-admin', code: 'admin', name: '超级管理员', description: '拥有全部菜单与功能点权限' },
  { id: 'role-editor', code: 'editor', name: '运营编辑', description: '可查看、新增与修改业务数据' },
  { id: 'role-auditor', code: 'auditor', name: '安全审计员', description: '具备日志查看与权限审查能力' },
  { id: 'role-viewer', code: 'viewer', name: '只读访客', description: '仅允许浏览基础数据' },
];

export const DEMO_COUNTRIES: DemoOption[] = [
  { id: 'CN', code: 'CN', name: '中国', description: 'Asia / East' },
  { id: 'JP', code: 'JP', name: '日本', description: 'Asia / East' },
  { id: 'SG', code: 'SG', name: '新加坡', description: 'Asia / Southeast' },
  { id: 'DE', code: 'DE', name: '德国', description: 'Europe / Central' },
  { id: 'US', code: 'US', name: '美国', description: 'North America' },
];

export const DEMO_TEAMS_BY_DEPT: Record<string, DemoOption[]> = {
  'dept-1': [
    { id: 'team-fe', code: 'FE', name: '前端架构组', departmentId: 'dept-1' },
    { id: 'team-be', code: 'BE', name: '后端服务组', departmentId: 'dept-1' },
    { id: 'team-qa', code: 'QA', name: '质量保障组', departmentId: 'dept-1' },
  ],
  'dept-2': [
    { id: 'team-ux', code: 'UX', name: '交互设计组', departmentId: 'dept-2' },
    { id: 'team-pm', code: 'PM', name: '平台产品组', departmentId: 'dept-2' },
  ],
  'dept-3': [
    { id: 'team-sre', code: 'SRE', name: 'SRE 保障组', departmentId: 'dept-3' },
    { id: 'team-sec', code: 'SEC', name: '权限安全组', departmentId: 'dept-3' },
  ],
  'dept-4': [
    { id: 'team-cs', code: 'CS', name: '客户成功组', departmentId: 'dept-4' },
    { id: 'team-mk', code: 'MK', name: '市场合作组', departmentId: 'dept-4' },
  ],
};

const USER_NAMES = [
  '张明轩', '李思琪', '王嘉豪', '赵婉清', '陈宇航', '周芷若',
  '吴泽宇', '郑晓彤', '孙浩然', '林沐瑶', '何俊杰', '高雨欣',
  '郭子墨', '马诗涵', '罗天宇', '梁思思', '宋承泽', '谢知夏',
  '唐一鸣', '许佳宁', '韩叙白', '冯知微', '邓景行', '曹清欢',
];

const AVATAR_LIST = [
  DEMO_AVATARS.admin,
  DEMO_AVATARS.designer,
  DEMO_AVATARS.engineer,
  DEMO_AVATARS.product,
];

export const DEMO_USERS: DemoUser[] = USER_NAMES.map((name, index) => {
  const dept = DEMO_DEPARTMENTS[index % DEMO_DEPARTMENTS.length];
  const role = DEMO_ROLES[index % DEMO_ROLES.length];
  const num = String(index + 1).padStart(3, '0');
  const day = String((index % 28) + 1).padStart(2, '0');
  return {
    id: `user-${num}`,
    name,
    account: `user_${num}`,
    department: dept.name,
    departmentId: dept.id,
    role: role.name,
    status: index % 5 === 4 ? 'disabled' : 'active',
    email: `user_${num}@ez-antd.local`,
    phone: `1380013${String(8000 + index)}`,
    createdAt: `2026-10-${day}`,
    avatar: AVATAR_LIST[index % AVATAR_LIST.length],
  };
});

export const DEMO_PRODUCTS: DemoProduct[] = [
  { id: 'prod-01', code: 'EZ-101', name: '统一权限认证网关', category: '安全组件', price: 2999, stock: 120, status: 'online' },
  { id: 'prod-02', code: 'EZ-102', name: '低代码表格配置引擎', category: '研发效能', price: 1899, stock: 85, status: 'online' },
  { id: 'prod-03', code: 'EZ-103', name: '实时日志检索分析台', category: '可观测性', price: 3599, stock: 42, status: 'online' },
  { id: 'prod-04', code: 'EZ-104', name: '多端响应式管理模板', category: '前端方案', price: 999, stock: 260, status: 'online' },
  { id: 'prod-05', code: 'EZ-105', name: '自动化发布流水线', category: '研发效能', price: 2499, stock: 64, status: 'online' },
  { id: 'prod-06', code: 'EZ-106', name: '企业单点登录中心', category: '安全组件', price: 4299, stock: 30, status: 'online' },
  { id: 'prod-07', code: 'EZ-107', name: '智能审批工作流套件', category: '办公协同', price: 1699, stock: 95, status: 'offline' },
  { id: 'prod-08', code: 'EZ-108', name: '可视化大屏数据编排', category: '数据分析', price: 3199, stock: 51, status: 'online' },
  { id: 'prod-09', code: 'EZ-109', name: '多租户配置中心', category: '基础设施', price: 2199, stock: 77, status: 'online' },
  { id: 'prod-10', code: 'EZ-110', name: '消息通知聚合服务', category: '基础设施', price: 1299, stock: 140, status: 'online' },
  { id: 'prod-11', code: 'EZ-111', name: '移动端轻量筛选组件包', category: '前端方案', price: 799, stock: 310, status: 'online' },
  { id: 'prod-12', code: 'EZ-112', name: '审计合规报表中心', category: '安全组件', price: 2799, stock: 28, status: 'offline' },
];

export const REGION_TREE_MAP: Record<string, Array<{ id: string; name: string; isLeaf: boolean }>> = {
  root: [
    { id: 'zhejiang', name: '浙江省', isLeaf: false },
    { id: 'jiangsu', name: '江苏省', isLeaf: false },
    { id: 'guangdong', name: '广东省', isLeaf: false },
  ],
  zhejiang: [
    { id: 'hangzhou', name: '杭州市', isLeaf: false },
    { id: 'ningbo', name: '宁波市', isLeaf: false },
    { id: 'wenzhou', name: '温州市', isLeaf: true },
  ],
  hangzhou: [
    { id: 'xihu', name: '西湖区', isLeaf: true },
    { id: 'binjiang', name: '滨江区', isLeaf: true },
    { id: 'yuhang', name: '余杭区', isLeaf: true },
  ],
  ningbo: [
    { id: 'haishu', name: '海曙区', isLeaf: true },
    { id: 'yinzhou', name: '鄞州区', isLeaf: true },
  ],
  jiangsu: [
    { id: 'nanjing', name: '南京市', isLeaf: false },
    { id: 'suzhou', name: '苏州市', isLeaf: false },
  ],
  nanjing: [
    { id: 'xuanwu', name: '玄武区', isLeaf: true },
    { id: 'jianye', name: '建邺区', isLeaf: true },
  ],
  suzhou: [
    { id: 'gusu', name: '姑苏区', isLeaf: true },
    { id: 'sip', name: '工业园区', isLeaf: true },
  ],
  guangdong: [
    { id: 'shenzhen', name: '深圳市', isLeaf: false },
    { id: 'guangzhou', name: '广州市', isLeaf: false },
  ],
  shenzhen: [
    { id: 'nanshan', name: '南山区', isLeaf: true },
    { id: 'futian', name: '福田区', isLeaf: true },
  ],
  guangzhou: [
    { id: 'tianhe', name: '天河区', isLeaf: true },
    { id: 'yuexiu', name: '越秀区', isLeaf: true },
  ],
};

export const ORG_TREE_MAP: Record<string, DemoTreeNode[]> = {
  root: [
    { id: 'org-hq', name: '星云科技集团', code: 'HQ-001', manager: '张明轩', memberCount: 168, isLeaf: false },
    { id: 'org-lab', name: '前沿技术研究院', code: 'LAB-002', manager: '韩叙白', memberCount: 42, isLeaf: false },
  ],
  'org-hq': [
    { id: 'org-eng', parentId: 'org-hq', name: '平台研发中心', code: 'ENG-101', manager: '王嘉豪', memberCount: 86, isLeaf: false },
    { id: 'org-prd', parentId: 'org-hq', name: '产品体验中心', code: 'PRD-102', manager: '李思琪', memberCount: 38, isLeaf: false },
    { id: 'org-ops', parentId: 'org-hq', name: '安全运维中心', code: 'OPS-103', manager: '陈宇航', memberCount: 44, isLeaf: true },
  ],
  'org-eng': [
    { id: 'org-fe', parentId: 'org-eng', name: '前端组件架构组', code: 'FE-1011', manager: '周芷若', memberCount: 24, isLeaf: true },
    { id: 'org-be', parentId: 'org-eng', name: '基础中台服务组', code: 'BE-1012', manager: '吴泽宇', memberCount: 36, isLeaf: true },
    { id: 'org-qa', parentId: 'org-eng', name: '自动化测试组', code: 'QA-1013', manager: '郑晓彤', memberCount: 26, isLeaf: true },
  ],
  'org-prd': [
    { id: 'org-ux', parentId: 'org-prd', name: '交互设计组', code: 'UX-1021', manager: '林沐瑶', memberCount: 18, isLeaf: true },
    { id: 'org-pm', parentId: 'org-prd', name: '企业产品组', code: 'PM-1022', manager: '孙浩然', memberCount: 20, isLeaf: true },
  ],
  'org-lab': [
    { id: 'org-ai', parentId: 'org-lab', name: '智能交互实验室', code: 'AI-201', manager: '高雨欣', memberCount: 22, isLeaf: true },
    { id: 'org-vis', parentId: 'org-lab', name: '图形可视化组', code: 'VIS-202', manager: '郭子墨', memberCount: 20, isLeaf: true },
  ],
};

export const ALL_DEMO_PERMISSIONS = [
  'user:view',
  'user:create',
  'user:edit',
  'user:delete',
  'user:manage',
  'org:add',
  'org:edit',
  'org:delete',
  'admin:panel',
];

export const ALL_DEMO_ROLES = ['admin', 'editor', 'auditor', 'viewer'];

export const DEMO_ROUTE_PERMISSIONS: RoutePermissionMap = {
  '/hoc/sandbox/public': {
    requiresAuthentication: false,
  },
  '/hoc/sandbox/dashboard': {
    requiresAuthentication: true,
  },
  '/hoc/sandbox/admin': {
    requiresAuthentication: true,
    permissionIds: 'admin:panel',
  },
  '/hoc/sandbox/users': {
    requiresAuthentication: true,
    permissionIds: ['user:view', 'user:manage'],
  },
};

export const DEMO_FEATURE_POINT_PERMISSIONS: FeaturePointPermissionMap = {
  'public.notice': {
    requiresAuthentication: false,
  },
  'user.export': {
    requiresAuthentication: true,
  },
  'user.create': {
    requiresAuthentication: true,
    permissionIds: 'user:create',
  },
  'user.edit': {
    requiresAuthentication: true,
    permissionIds: 'user:edit',
  },
  'user.delete': {
    requiresAuthentication: true,
    permissionIds: ['user:delete', 'user:manage'],
  },
  'org.add': {
    requiresAuthentication: true,
    permissionIds: 'org:add',
  },
  'org.edit': {
    requiresAuthentication: true,
    permissionIds: 'org:edit',
  },
  'org.delete': {
    requiresAuthentication: true,
    permissionIds: 'org:delete',
  },
};
