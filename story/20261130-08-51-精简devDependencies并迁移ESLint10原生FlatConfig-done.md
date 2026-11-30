# 精简 devDependencies 并迁移 ESLint 10 原生 Flat Config

## 背景

`ez-react-antd` 在 `0.4.0` 依赖升级后，仍有若干脚手架遗留或已冗余的 `devDependencies`（`@types/react-redux`、`playwright`、`@vitest/browser-playwright`、`@storybook/addon-onboarding`、`@chromatic-com/storybook`、`@storybook/addon-vitest`），且 `eslint` 因 `eslint-plugin-react@7.37.5` 限制及 `FlatCompat` + `.eslintrc.cjs` 过渡配置停留在 v9。

## 目标

- 移除上述 6 个冗余/未启用的 `devDependencies` 并同步清理 `.storybook/main.ts`。
- 移除 `eslint-plugin-react`，将 `eslint` 升级到最新 v10（`^10.16.0`），并使用原生 ESM Flat Config（`eslint.config.js`）替代 `FlatCompat` + `eslint.config.cjs` + `.eslintrc.cjs`。
- 保持原有类型检查、Lint 严格度、单元测试、组件库构建与 Storybook 构建全部通过。

## 范围

- 更新 `package.json`（`scripts.lint`、`devDependencies`）。
- 更新 `.storybook/main.ts`。
- 新增 `eslint.config.js`，删除 `eslint.config.cjs` 与 `.eslintrc.cjs`。

## 非目标

- 不修改组件对外 API 与 `peerDependencies`。
- 不修改 `easy-auth-project`。

## 关键设计

- 使用 ESLint 10 官方 `eslint/config` 的 `defineConfig` 组织原生 ESM `eslint.config.js`（仓库已设置 `"type": "module"`）。
- 显式声明 `@eslint/js`（`^10.0.1`）、`globals`（`^17.14.0`）、`typescript-eslint`（`^8.74.0`），消除幽灵依赖，合并替换分散的 `@typescript-eslint/eslint-plugin` 与 `@typescript-eslint/parser`。
- 保留 `js.configs.recommended`、`tseslint.configs.recommended`、`reactHooks.configs.flat.recommended`、`storybook.configs['flat/recommended']` 及 `@typescript-eslint/no-explicit-any: 'off'`，保持既有代码质量门禁不降级。
- `scripts.lint` 由 `eslint src --ext ts,tsx` 简化为 `eslint src`，由 Flat Config 的 `files` 匹配规则控制范围。

## 验收标准

- `rm -rf node_modules && npm install` 在默认 peer 规则下无冲突通过。
- `npm run lint`、`npm run type-check`、`npm test -- --run`、`npm run build`、`npm run build-storybook` 全部通过。
- `npm outdated` 不再包含 `eslint`。

## 任务清单

### 分析

- [x] 核查全部 46 个 `devDependencies` 的实际引用与 peer 关系
- [x] 核查源码 `eslint-disable` 注释及插件 Flat Config 导出接口

### 实施

- [x] 更新 `package.json`、`eslint.config.js`、`.storybook/main.ts` 并删除旧 ESLint 配置文件
- [x] 执行 `rm -rf node_modules && npm install`

### 验证

- [x] 执行 `npm ls --depth=0`、`npm run lint`、`npm run type-check`、`npm test -- --run`
- [x] 执行 `npm run build`、`npm run build-storybook` 与 `npm outdated`

### 收尾

- [x] 检查 `git status` / `git diff` 与换行符格式（全 LF）
- [x] 验收完成后更新进度并重命名需求文件为 `-done.md`

## 当前进度

已全部完成并验收通过：

- `devDependencies` 由 46 个精简至 40 个，完整安装总包数由 646 个降至 503 个（减少 143 个包），安装耗时由约 2 分钟缩短至 43 秒，不再出现 `eslint@9` 弃用警告。
- 验证结果：
  - `rm -rf node_modules && npm install`：通过（503 packages，无 peer 冲突）
  - `npm ls --depth=0`：通过
  - `npm run lint`（ESLint `10.16.0` 原生 Flat Config）：通过，实际扫描 `src/` 下全部 111 个文件，0 错误 0 警告
  - `npm run type-check`（移除 `@types/react-redux` 后使用 `react-redux@9` 内置类型）：通过
  - `npm test -- --run`：通过（16 个测试文件，173 个用例全部通过）
  - `npm run build`：通过（3.19s）
  - `npm run build-storybook`：通过（4.66s）
  - `npm outdated`：仅余 `typescript`（`6.0.3` → `7.0.2`，受 `typescript-eslint@8.74.0` 的 `<6.1.0` 约束）

## 风险与阻塞

- `typescript@7.0.2` 仍需等待 `typescript-eslint` 发布支持 TypeScript 7 的版本后再升级。
- 已移除 `eslint-plugin-react`，后续不再执行该插件专属规则（如 `react/jsx-key`、`react/prop-types` 等）；TypeScript 编译器与 `eslint-plugin-react-hooks` 仍继续承担 JSX/类型与 Hooks 静态检查。
