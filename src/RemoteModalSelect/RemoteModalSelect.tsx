import React from 'react';
import { Button, ConfigProvider as AntdConfigProvider, Modal } from 'antd';
import RemoteTable, { RemoteTableProp } from '../RemoteTable';
import compare from '../utils/compare';
import { joinClassNames, useEzAppFeedback, type EzAppFeedback } from '../theme';
import { useRemoteModalSelectStyle } from './RemoteModalSelect.styles';

export interface RemoteModalSelectProp {
  /** 行标识 */
  primaryKey?: string;
  limit?: number;
  /** 是否禁用，未设置时继承 Ant Design 表单禁用状态 */
  disabled?: boolean;
  /** 选中变更时 */
  onSubmit?: (value: Array<any>) => void;
  /** @deprecated use onSubmit instead */
  onSubment?: (value: Array<any>) => void;
  /** 选中值 */
  value?: any;
  /** 下级 */
  children?: any;
  /** 表格参数 */
  tableProp: RemoteTableProp;
}

/** 内部弹窗选择组件属性（含样式作用域与反馈 API） */
interface RemoteModalSelectInnerProps extends RemoteModalSelectProp {
  /** 主题样式作用域类名 */
  styleHashId?: string;
  /** 动态主题反馈实例 */
  feedback: EzAppFeedback;
}

interface RemoteModalSelectState {
  /** 临时选中key */
  selectedRowTempKeys: Array<string>;
  /** 确认选中key */
  selectedRowKeys: Array<string>;
  /** 是否展示表 */
  showTable: boolean;
}

class RemoteModalSelectInner extends React.Component<
  RemoteModalSelectInnerProps,
  RemoteModalSelectState
> {
  static defaultProps = {
    primaryKey: 'id',
    limit: Number.MAX_VALUE,
    queryParam: {},
    paramName: 'queryParam',
    dataStore: 'pageData',
  };

  /** 选项key和原始数据映射 */
  keyMapRow: {
    [key: string]: any;
  };

  constructor(props: RemoteModalSelectInnerProps) {
    super(props);
    this.state = {
      showTable: false,
      /** 临时变更 */
      selectedRowTempKeys: [],
      /** 确认变更 */
      selectedRowKeys: [],
    };
    this.handleSelectChangeOk = this.handleSelectChangeOk.bind(this);
    this.handleSelectChange = this.handleSelectChange.bind(this);
    this.handleSelectAllChange = this.handleSelectAllChange.bind(this);
    this.handleDelete = this.handleDelete.bind(this);
    this.keyMapRow = {};
  }

  _handleChange(selected: boolean, changeRows: any[]) {
    if (this.props.disabled) {
      return;
    }
    if (this.props.limit === 1 && selected && changeRows.length > 0) {
      const latestRow = changeRows[changeRows.length - 1];
      const key = latestRow[this.props.primaryKey!];
      this.keyMapRow[key] = latestRow;
      this.setState({ selectedRowTempKeys: [key] });
      return;
    }
    if (selected) {
      for (let i = 0; i < changeRows.length; i++) {
        const changeRow = changeRows[i];
        const key = changeRow[this.props.primaryKey!];
        this.keyMapRow[key] = changeRow;
      }
    }
    this.setState((prevState) => {
      const selectedRowTempKeys = [...prevState.selectedRowTempKeys];
      for (let i = 0; i < changeRows.length; i++) {
        const changeRow = changeRows[i];
        const key = changeRow[this.props.primaryKey!];
        if (selected) {
          if (!selectedRowTempKeys.includes(key)) {
            selectedRowTempKeys.push(key);
          }
        } else {
          const index = selectedRowTempKeys.indexOf(key);
          if (index >= 0) {
            selectedRowTempKeys.splice(index, 1);
          }
        }
      }
      return { selectedRowTempKeys };
    });
  }

  handleSelectChange(record: any, selected: boolean) {
    this._handleChange(selected, [record]);
  }

  handleSelectAllChange(selected: boolean, _selectedRows: any[], changeRows: any[]) {
    this._handleChange(selected, changeRows);
  }

  /** 通知选择项改变 */
  noticeSelectChange(selectedRowKeys: Array<string>) {
    const selected: Array<any> = [];

    selectedRowKeys.forEach((selectedRowKey) => {
      selected.push(this.keyMapRow[selectedRowKey]);
    });
    if (this.props.onSubmit instanceof Function) {
      this.props.onSubmit(selected);
    } else if (this.props.onSubment instanceof Function) {
      this.props.onSubment(selected);
    }
  }

  handleSelectChangeOk() {
    if (this.props.disabled) {
      return;
    }
    if (this.state.selectedRowTempKeys.length > this.props.limit!) {
      this.props.feedback.message.error(`最多只能选择${this.props.limit}条`);
      return;
    }
    this.setState({
      selectedRowTempKeys: this.state.selectedRowTempKeys,
    });
    this.noticeSelectChange(this.state.selectedRowTempKeys);
    this.setState({
      showTable: false,
    });
  }

  handleDelete(e: any) {
    if (this.props.disabled) {
      return;
    }
    const id = e.target.getAttribute('id');
    const selectedRowKeys = this.state.selectedRowKeys;
    for (let i = 0; i < selectedRowKeys.length; i++) {
      if (selectedRowKeys[i] === id) {
        selectedRowKeys.splice(i, 1);
        break;
      }
    }
    delete this.keyMapRow[id];
    this.setState({
      selectedRowKeys: selectedRowKeys,
      selectedRowTempKeys: selectedRowKeys,
    });
    this.noticeSelectChange(selectedRowKeys);
  }

  /** 处理默认值 */
  handleDefafultValue() {
    let value = this.props.value;
    if (!value || value instanceof Function) {
      value = [];
    } else if (!(value instanceof Array)) {
      value = [value];
    }
    const selectedRowKeys: Array<any> = [];
    const keyMapRow: any = {};
    for (let i = 0; i < value.length; i++) {
      const item = value[i];
      if (!item) {
        continue;
      }
      const primaryKey = item[this.props.primaryKey!];
      selectedRowKeys.push(primaryKey);
      keyMapRow[primaryKey] = item;
    }
    this.keyMapRow = keyMapRow;
    this.setState({
      selectedRowKeys: selectedRowKeys,
      selectedRowTempKeys: selectedRowKeys,
    });
  }

  componentDidMount() {
    this.handleDefafultValue();
  }

  componentDidUpdate(prevProps: RemoteModalSelectInnerProps) {
    const value = this.props.value;
    if (!compare(prevProps.value, value)) {
      this.handleDefafultValue();
    }
  }

  render() {
    const selectedRowKeys = this.state.selectedRowKeys;
    const selectedRowTempKeys = this.state.selectedRowTempKeys;
    const { disabled, limit, styleHashId } = this.props;
    return (
      <>
        <div className={joinClassNames('davinyu_RemoteTableSelect_box', styleHashId)}>
          <Modal
            title="添加选项"
            centered
            cancelText="取消"
            destroyOnHidden
            okText="确定"
            rootClassName={styleHashId || undefined}
            className="davinyu_RemoteTableSelect_add_modal"
            open={this.state.showTable}
            width="100%"
            style={{ height: '100%' }}
            okButtonProps={{ disabled }}
            onOk={this.handleSelectChangeOk}
            onCancel={() =>
              this.setState({ showTable: false, selectedRowTempKeys: selectedRowKeys })
            }
          >
            {this.props.children}
            <RemoteTable
              {...{
                ...this.props.tableProp,
                rowSelection: {
                  fixed: true,
                  type: limit === 1 ? 'radio' : 'checkbox',
                  selectedRowKeys: selectedRowTempKeys,
                  getCheckboxProps: () => ({ disabled }),
                  onSelect: this.handleSelectChange,
                  onSelectAll: this.handleSelectAllChange,
                },
              }}
            />
          </Modal>
        </div>
        {!disabled && selectedRowKeys.length < this.props.limit! && (
          <Button
            disabled={disabled}
            type="primary"
            onClick={() => this.setState({ showTable: true })}
          >
            添加
          </Button>
        )}
      </>
    );
  }
}

/**
 * 远程弹窗选择组件入口，合并组件属性与 Ant Design 表单禁用状态并接入主题样式与反馈能力
 * @param props 远程弹窗选择组件属性
 * @returns 远程弹窗选择组件
 */
function RemoteModalSelect(props: RemoteModalSelectProp) {
  const { componentDisabled } = AntdConfigProvider.useConfig();
  const disabled = props.disabled ?? componentDisabled;
  const { hashId } = useRemoteModalSelectStyle();
  const feedback = useEzAppFeedback();

  return (
    <AntdConfigProvider componentDisabled={disabled}>
      <RemoteModalSelectInner
        {...props}
        disabled={disabled}
        styleHashId={hashId}
        feedback={feedback}
      />
    </AntdConfigProvider>
  );
}

export default RemoteModalSelect;
