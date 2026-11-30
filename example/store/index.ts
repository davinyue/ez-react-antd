import {
  applyMiddleware,
  combineReducers,
  legacy_createStore as createStore,
  type Action,
  type Middleware,
} from 'redux';
import { DEMO_PRODUCTS, DEMO_USERS, type DemoProduct, type DemoUser } from '../mock/datasets';

export interface TablePageData<T> {
  data: T[];
  total: number;
  currentPage: number;
  pageSize: number;
}

export interface TableModelState<T> {
  loading: boolean;
  queryParam: Record<string, unknown>;
  pageData: TablePageData<T>;
}

export interface CounterState {
  value: number;
  lastUpdatedAt: string;
}

export interface RootState {
  users: TableModelState<DemoUser>;
  searchDemo: TableModelState<DemoUser>;
  tableSelectUsers: TableModelState<DemoUser>;
  modalSelectProducts: TableModelState<DemoProduct>;
  drawerSelectUsers: TableModelState<DemoUser>;
  counter: CounterState;
}

interface TableQueryAction extends Action<string> {
  payload?: Record<string, unknown>;
  queryParamName?: string;
  dataStore?: string;
}

type TableModelKey =
  | 'users'
  | 'searchDemo'
  | 'tableSelectUsers'
  | 'modalSelectProducts'
  | 'drawerSelectUsers';

const TABLE_MODELS: Record<
  TableModelKey,
  {
    source: 'users' | 'products';
    defaultPageSize: number;
  }
> = {
  users: { source: 'users', defaultPageSize: 6 },
  searchDemo: { source: 'users', defaultPageSize: 5 },
  tableSelectUsers: { source: 'users', defaultPageSize: 6 },
  modalSelectProducts: { source: 'products', defaultPageSize: 6 },
  drawerSelectUsers: { source: 'users', defaultPageSize: 6 },
};

function createInitialTableState<T>(pageSize: number): TableModelState<T> {
  return {
    loading: false,
    queryParam: {},
    pageData: {
      data: [],
      total: 0,
      currentPage: 1,
      pageSize,
    },
  };
}

function createTableReducer<T>(modelName: TableModelKey, defaultPageSize: number) {
  const initialState = createInitialTableState<T>(defaultPageSize);
  return function tableReducer(
    state: TableModelState<T> = initialState,
    action: TableQueryAction
  ): TableModelState<T> {
    if (action.type === `${modelName}/setLoading`) {
      return {
        ...state,
        loading: Boolean(action.payload?.loading),
        queryParam: (action.payload?.queryParam as Record<string, unknown>) ?? state.queryParam,
      };
    }
    if (action.type === `${modelName}/setPageData`) {
      return {
        ...state,
        loading: false,
        pageData: (action.payload?.pageData as TablePageData<T>) ?? state.pageData,
      };
    }
    return state;
  };
}

function counterReducer(
  state: CounterState = { value: 10, lastUpdatedAt: '初始状态' },
  action: TableQueryAction
): CounterState {
  if (action.type === 'counter/increment') {
    const step = Number(action.payload?.step) || 1;
    return {
      value: state.value + step,
      lastUpdatedAt: new Date().toLocaleTimeString(),
    };
  }
  if (action.type === 'counter/decrement') {
    const step = Number(action.payload?.step) || 1;
    return {
      value: state.value - step,
      lastUpdatedAt: new Date().toLocaleTimeString(),
    };
  }
  if (action.type === 'counter/reset') {
    return {
      value: 0,
      lastUpdatedAt: new Date().toLocaleTimeString(),
    };
  }
  return state;
}

function filterUsers(query: Record<string, unknown>): DemoUser[] {
  const name = typeof query.name === 'string' ? query.name.trim().toLowerCase() : '';
  const account = typeof query.account === 'string' ? query.account.trim().toLowerCase() : '';
  const departmentId = typeof query.departmentId === 'string' ? query.departmentId : '';
  const status = typeof query.status === 'string' ? query.status : '';
  const role = typeof query.role === 'string' ? query.role : '';
  const email = typeof query.email === 'string' ? query.email.trim().toLowerCase() : '';

  return DEMO_USERS.filter((user) => {
    if (name && !user.name.toLowerCase().includes(name) && !user.account.toLowerCase().includes(name)) {
      return false;
    }
    if (account && !user.account.toLowerCase().includes(account)) {
      return false;
    }
    if (departmentId && user.departmentId !== departmentId) {
      return false;
    }
    if (status && user.status !== status) {
      return false;
    }
    if (role && user.role !== role) {
      return false;
    }
    if (email && !user.email.toLowerCase().includes(email)) {
      return false;
    }
    return true;
  });
}

function filterProducts(query: Record<string, unknown>): DemoProduct[] {
  const name = typeof query.name === 'string' ? query.name.trim().toLowerCase() : '';
  const category = typeof query.category === 'string' ? query.category : '';
  const status = typeof query.status === 'string' ? query.status : '';

  return DEMO_PRODUCTS.filter((product) => {
    if (name && !product.name.toLowerCase().includes(name) && !product.code.toLowerCase().includes(name)) {
      return false;
    }
    if (category && product.category !== category) {
      return false;
    }
    if (status && product.status !== status) {
      return false;
    }
    return true;
  });
}

function cleanQuery(raw: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = {};
  Object.entries(raw).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      next[key] = val;
    }
  });
  return next;
}

const requestTimers: Partial<Record<TableModelKey, ReturnType<typeof setTimeout>>> = {};

/**
 * 轻量异步分页中间件：
 * 拦截 RemoteTable / SearchBar 发出的 `${modelName}/getPageInfo` action，
 * 模拟远程筛选、分页与 loading 状态切换。
 */
const mockTableMiddleware: Middleware<object, RootState> = (storeApi) => (next) => (action) => {
  const typedAction = action as TableQueryAction;
  if (typeof typedAction.type === 'string' && typedAction.type.endsWith('/getPageInfo')) {
    const modelName = typedAction.type.split('/')[0] as TableModelKey;
    const config = TABLE_MODELS[modelName];
    if (config) {
      const currentState = storeApi.getState()[modelName];
      const mergedRaw: Record<string, unknown> = {
        ...(currentState?.queryParam || {}),
        ...(typedAction.payload || {}),
      };
      const cleaned = cleanQuery(mergedRaw);
      const currentPage = Math.max(1, Number(cleaned.currentPage) || 1);
      const pageSize = Math.max(1, Number(cleaned.pageSize) || config.defaultPageSize);

      storeApi.dispatch({
        type: `${modelName}/setLoading`,
        payload: {
          loading: true,
          queryParam: cleaned,
        },
      });

      const existingTimer = requestTimers[modelName];
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      requestTimers[modelName] = setTimeout(() => {
        const filtered =
          config.source === 'products' ? filterProducts(cleaned) : filterUsers(cleaned);
        const start = (currentPage - 1) * pageSize;
        const pageSlice = filtered.slice(start, start + pageSize);

        storeApi.dispatch({
          type: `${modelName}/setPageData`,
          payload: {
            pageData: {
              data: pageSlice,
              total: filtered.length,
              currentPage,
              pageSize,
            },
          },
        });
      }, 180);

      return typedAction;
    }
  }
  return next(action);
};

const rootReducer = combineReducers({
  users: createTableReducer<DemoUser>('users', TABLE_MODELS.users.defaultPageSize),
  searchDemo: createTableReducer<DemoUser>('searchDemo', TABLE_MODELS.searchDemo.defaultPageSize),
  tableSelectUsers: createTableReducer<DemoUser>(
    'tableSelectUsers',
    TABLE_MODELS.tableSelectUsers.defaultPageSize
  ),
  modalSelectProducts: createTableReducer<DemoProduct>(
    'modalSelectProducts',
    TABLE_MODELS.modalSelectProducts.defaultPageSize
  ),
  drawerSelectUsers: createTableReducer<DemoUser>(
    'drawerSelectUsers',
    TABLE_MODELS.drawerSelectUsers.defaultPageSize
  ),
  counter: counterReducer,
});

export const exampleStore = createStore(
  rootReducer,
  undefined,
  applyMiddleware(mockTableMiddleware)
);
