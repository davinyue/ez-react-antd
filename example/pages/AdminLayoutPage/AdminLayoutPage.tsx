import React from 'react';
import { Alert, Button, Col, Descriptions, Input, Radio, Row, Space, Switch, Tag } from 'antd';
import { useResponsive } from 'ez-react-antd';
import DemoSection from '../../components/DemoSection';
import PageHeader from '../../components/PageHeader';
import { useExampleDemo } from '../../context/ExampleDemoContext';
import { DEMO_AVATARS } from '../../mock/datasets';
import './AdminLayoutPage.less';

/**
 * AdminLayout 布局组件实时配置演示页
 */
const AdminLayoutPage: React.FC = () => {
  const responsive = useResponsive();
  const { layoutSettings, updateLayoutSettings, auth, applyRolePreset } = useExampleDemo();

  return (
    <div className="admin-layout-page">
      <PageHeader
        title="AdminLayout 后台布局"
        subtitle="当前整个示例中心即运行在真实的 AdminLayout 壳层中。修改下方配置会立即作用于外层侧边栏、顶部栏、用户菜单与移动端底部导航栏。"
        components={['AdminLayout', 'SiderMenu', 'HeaderMenu', 'MobileTabBar']}
      />

      <Alert
        type="info"
        showIcon
        className="admin-layout-page__alert"
        title="实时壳层提示"
        description="点击左侧底部 Switch Theme 可切换暗色/亮色侧边栏；点击左上角折叠图标可收起侧边栏；将浏览器窗口宽度缩小至 768px 以下可体验 MobileTabBar 底部滑动导航与多级子菜单上拉面板。"
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <DemoSection
            title="实时属性控制面板"
            description="动态调整 AdminLayout 的品牌名称、头像、顶部扩展区与用户下拉菜单配置。"
          >
            <div className="admin-layout-page__form">
              <div className="admin-layout-page__row">
                <span className="admin-layout-page__label">系统名称（appName）</span>
                <Input
                  value={layoutSettings.appName}
                  onChange={(e) => updateLayoutSettings({ appName: e.target.value })}
                  placeholder="输入系统名称"
                  style={{ maxWidth: 280 }}
                />
              </div>

              <div className="admin-layout-page__row">
                <span className="admin-layout-page__label">当前用户名（userInfo.userName）</span>
                <Input
                  value={layoutSettings.userName}
                  onChange={(e) => updateLayoutSettings({ userName: e.target.value })}
                  placeholder="输入用户名"
                  style={{ maxWidth: 280 }}
                />
              </div>

              <div className="admin-layout-page__row">
                <span className="admin-layout-page__label">头像预设（userInfo.avatar）</span>
                <Radio.Group
                  value={layoutSettings.avatar}
                  onChange={(e) => updateLayoutSettings({ avatar: e.target.value })}
                  optionType="button"
                  options={[
                    { label: '管理员蓝', value: DEMO_AVATARS.admin },
                    { label: '设计紫', value: DEMO_AVATARS.designer },
                    { label: '研发青', value: DEMO_AVATARS.engineer },
                    { label: '产品橙', value: DEMO_AVATARS.product },
                  ]}
                />
              </div>

              <div className="admin-layout-page__row">
                <span className="admin-layout-page__label">顶部扩展内容（headerExtra）</span>
                <Switch
                  checked={layoutSettings.showHeaderExtra}
                  onChange={(checked) => updateLayoutSettings({ showHeaderExtra: checked })}
                  checkedChildren="显示"
                  unCheckedChildren="隐藏"
                />
              </div>

              <div className="admin-layout-page__row">
                <span className="admin-layout-page__label">自定义用户下拉项（userMenuItems）</span>
                <Switch
                  checked={layoutSettings.showCustomUserMenu}
                  onChange={(checked) => updateLayoutSettings({ showCustomUserMenu: checked })}
                  checkedChildren="开启"
                  unCheckedChildren="仅退出"
                />
              </div>

              <div className="admin-layout-page__row">
                <span className="admin-layout-page__label">演示权限菜单过滤</span>
                <Space wrap>
                  <Switch
                    checked={layoutSettings.showPermissionMenu}
                    onChange={(checked) => updateLayoutSettings({ showPermissionMenu: checked })}
                    checkedChildren="启用菜单权限演示项"
                    unCheckedChildren="关闭"
                  />
                  <Button
                    size="small"
                    onClick={() => applyRolePreset(auth.roles.includes('admin') ? 'viewer' : 'admin')}
                  >
                    切换为{auth.roles.includes('admin') ? '只读访客（隐藏需权限菜单）' : '管理员（显示全部菜单）'}
                  </Button>
                </Space>
              </div>
            </div>
          </DemoSection>
        </Col>

        <Col xs={24} lg={10}>
          <DemoSection
            title="当前布局运行态"
            description="AdminLayout 内部基于 useResponsive 自动切换桌面侧边栏与移动端底部导航。"
          >
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="视口尺寸">
                {responsive.width}px（断点：{responsive.type.toUpperCase()}）
              </Descriptions.Item>
              <Descriptions.Item label="当前模式">
                {responsive.isMobile ? (
                  <Tag color="magenta">移动端（底部 MobileTabBar 模式）</Tag>
                ) : responsive.isTablet ? (
                  <Tag color="orange">平板端（默认收起侧边栏）</Tag>
                ) : (
                  <Tag color="blue">桌面端（展开侧边栏）</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="iframe 兼容">
                当处于 iframe 内时自动隐藏外层壳层，仅渲染 children
              </Descriptions.Item>
              <Descriptions.Item label="登录与权限态">
                {auth.isAuthenticated ? `已登录（角色：${auth.roles.join(', ') || '无'}）` : '未登录'}
              </Descriptions.Item>
            </Descriptions>
          </DemoSection>
        </Col>
      </Row>
    </div>
  );
};

export default AdminLayoutPage;
