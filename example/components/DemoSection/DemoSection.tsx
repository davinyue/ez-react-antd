import React from 'react';
import { Card, Typography } from 'antd';
import './DemoSection.less';

const { Paragraph } = Typography;

export interface DemoSectionProps {
  /** 演示块标题 */
  title: string;
  /** 简要说明 */
  description?: React.ReactNode;
  /** 右上角附加操作 */
  extra?: React.ReactNode;
  /** 演示内容 */
  children: React.ReactNode;
}

/**
 * 示例区块卡片组件
 * 统一规范各组件示例的标题、说明与内容间距
 */
const DemoSection: React.FC<DemoSectionProps> = ({
  title,
  description,
  extra,
  children,
}) => {
  return (
    <Card
      className="demo-section"
      title={title}
      extra={extra}
      size="small"
    >
      {description && (
        <Paragraph type="secondary" className="demo-section__description">
          {description}
        </Paragraph>
      )}
      <div className="demo-section__body">{children}</div>
    </Card>
  );
};

export default DemoSection;
