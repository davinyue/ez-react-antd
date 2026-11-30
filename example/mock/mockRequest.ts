import type { EzAntdConfig } from 'ez-react-antd';
import {
  DEMO_COUNTRIES,
  DEMO_DEPARTMENTS,
  DEMO_ROLES,
  DEMO_TEAMS_BY_DEPT,
  DEMO_USERS,
  ORG_TREE_MAP,
  REGION_TREE_MAP,
  createSvgBanner,
} from './datasets';

type MockResponse<T = unknown> = {
  status: number;
  statusText: string;
  data: {
    code: number;
    success: boolean;
    message: string;
    data: T;
  };
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ok<T>(data: T): MockResponse<T> {
  return {
    status: 200,
    statusText: 'OK',
    data: {
      code: 0,
      success: true,
      message: 'success',
      data,
    },
  };
}

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/** 模拟 HTTP 请求器，为 RemoteSelect / RemoteCascader / RemoteTree 提供本地数据 */
export const mockRequest: NonNullable<EzAntdConfig['request']> = {
  getRequest: async (url, params) => {
    await sleep(180);

    if (url === '/api/users') {
      const status = params?.status as string | undefined;
      const list = status
        ? DEMO_USERS.filter((u) => u.status === status)
        : DEMO_USERS;
      return ok(list.slice(0, 12));
    }

    if (url === '/api/departments') {
      return ok(DEMO_DEPARTMENTS);
    }

    if (url === '/api/roles') {
      return ok(DEMO_ROLES);
    }

    if (url === '/api/countries') {
      return ok(DEMO_COUNTRIES);
    }

    if (url === '/api/teams') {
      const departmentId = params?.departmentId as string | undefined;
      return ok(departmentId ? DEMO_TEAMS_BY_DEPT[departmentId] || [] : []);
    }

    if (url === '/api/regions') {
      const parentId = (params?.parentId as string | undefined) || 'root';
      return ok(REGION_TREE_MAP[parentId] || []);
    }

    if (url === '/api/org-tree') {
      const keyword = (params?.keyword as string | undefined)?.trim();
      const parentId = params?.parentId as string | undefined;

      if (parentId) {
        return ok(ORG_TREE_MAP[parentId] || []);
      }

      if (keyword) {
        const allNodes = Object.values(ORG_TREE_MAP).flat();
        const matched = allNodes
          .filter(
            (node) =>
              node.name.includes(keyword) ||
              node.code.toLowerCase().includes(keyword.toLowerCase()) ||
              node.manager.includes(keyword)
          )
          .map((node) => ({ ...node, isLeaf: true }));
        return ok(matched);
      }

      return ok(ORG_TREE_MAP.root);
    }

    return ok([]);
  },
  postRequest: async (_url, data) => {
    await sleep(150);
    return ok(data ?? {});
  },
  putRequest: async (_url, data) => {
    await sleep(150);
    return ok(data ?? {});
  },
  deleteRequest: async () => {
    await sleep(150);
    return ok(true);
  },
};

/** 模拟图片上传接口，将本地选取/裁切后的图片直接转为 Data URL 回显 */
export const mockUpload: NonNullable<EzAntdConfig['upload']> = async (_url, formData) => {
  await sleep(300);
  const rawFile = formData.get('fileContent');
  let sourceUrl = createSvgBanner('上传成功', 'Mock Server 响应预览', '#52c41a', '#13c2c2');
  if (rawFile instanceof Blob) {
    sourceUrl = await fileToDataUrl(rawFile);
  }
  return ok({
    source_url: sourceUrl,
  });
};

/** 判断 Mock 响应是否成功 */
export const mockResponseIsSuccess: NonNullable<EzAntdConfig['responseIsSuccess']> = (response) => {
  return response?.status === 200 && response?.data?.code === 0;
};
