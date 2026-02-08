# Web Tester

基于 Electron + React 的网页测试客户端工具。

## 已完成功能

### Phase 1: 项目基础架构 ✓
- Electron + React + TypeScript + Vite 项目初始化
- 主进程/渲染进程分离架构（src/main, src/renderer, src/shared）
- 自定义无边框窗口 + 窗口控制（最小化/最大化/关闭）
- WebView 标签支持（webviewTag: true）
- IPC 通信桥接（contextBridge + preload）
- Jest + Testing Library 单元测试环境
- 暗色主题 CSS 变量体系

### Phase 2: 核心布局与 UI 框架 ✓
- 左右分栏布局，可拖拽调整宽度（SplitPane）
- 右侧工作区支持折叠/展开（divider 上的折叠按钮）
- TitleBar：地址栏 + 导航按钮（前进/后退/刷新）+ 窗口控制
- WebView 浏览器面板，支持导航状态同步
- 工作区面板，集成插件管理器
- 前卫高端暗色主题（毛玻璃效果 + 渐变色彩 + 微动画）

### Phase 3: 插件系统 ✓
- Plugin 接口规范（manifest + activate/deactivate + getComponent）
- EventBus 事件总线（插件间通信）
- Zustand 插件管理器（注册/卸载/启用/禁用）
- 插件管理 UI（独立 Plugins 管理 tab 页 + 插件卡片 + 过滤器）
- 外部插件安装/卸载（选择本地文件夹 → 复制到 userData/plugins/）
- 外部插件动态加载（主进程读取文件 → IPC → new Function 沙箱执行）
- 内置/外部插件区分（builtin 标记，内置插件不可卸载）
- 插件文件系统服务（主进程 pluginService：扫描/读取/安装/卸载）
- 启动时自动加载已安装的外部插件

### Phase 4: REST 录制插件 ✓
- Electron webRequest API 网络拦截（主进程）
- IPC 桥接录制控制和请求捕获
- 录制控制（开始/暂停/停止/清除）
- 请求列表（Method/Status/URL/Type/Duration）
- 请求详情（Headers/Request Body/Response 标签页）
- 过滤功能（按 URL/Method/Status Code）
- 导出为 JSON 文件
- EventBus 事件广播（供分析插件订阅）

### Phase 5: 请求响应分析插件 ✓
- 参数关联分析引擎（响应值 → 后续请求参数匹配）
- 调用链构建算法（有向图 → 树形结构）
- 关联列表视图（源请求 → 目标请求 + 参数路径 + 值）
- 调用链树形视图（可展开/折叠 + 关联详情）
- 分析摘要卡片（请求数/关联数/最大深度）
- 与 REST 录制插件实时数据联动（EventBus 订阅）

### Phase 6: 应用打包 + 插件独立打包 ✓
- electron-builder 配置（NSIS 安装程序，Windows 平台）
- `npm run pack` 打包为目录（快速测试）
- `npm run dist` 打包为 NSIS 安装程序
- 插件独立打包脚本（esbuild，IIFE 格式）
- 3 个内置插件可打包为独立外部插件 zip（rest-recorder、request-analyzer、script-replay）
- CSS 运行时注入（esbuild 自定义插件，`<style>` 标签注入）
- React 作为外部依赖（由宿主应用提供）
- 插件加载器兼容 `exports.default` 格式

## 技术栈
- Electron 40
- React 19 + TypeScript 5
- Vite 7
- Zustand（状态管理）
- esbuild（插件独立打包）
- electron-builder（应用打包）
- Jest + @testing-library/react（测试）

## 项目结构
```
src/
  main/                          # Electron 主进程
    index.ts                     # 应用入口，窗口创建，IPC handlers
    preload.ts                   # 预加载脚本，IPC 桥接（含插件管理 API）
    networkInterceptor.ts        # 网络请求拦截器
    pluginService.ts             # 插件文件系统服务（扫描/读取/安装/卸载）
  renderer/                      # React 渲染进程
    App.tsx                      # 根组件，内置插件注册 + 外部插件加载
    main.tsx                     # 渲染入口
    styles/                      # 全局样式
    store/                       # Zustand 状态管理
      appStore.ts                # 应用状态（含工作区折叠状态）
      pluginStore.ts             # 插件管理状态（含安装/卸载 actions）
    services/                    # 服务层
      pluginLoader.ts            # 外部插件动态加载器（new Function 沙箱）
    components/                  # UI 组件
      TitleBar/                  # 标题栏
      WebViewPanel/              # 浏览器面板
      WorkspacePanel/            # 工作区面板
      SplitPane/                 # 分栏组件（支持折叠）
      PluginManager/             # 插件管理器（管理 tab + 安装/卸载 UI）
    plugins/                     # 内置插件
      rest-recorder/             # REST 录制插件
      request-analyzer/          # 请求响应分析插件
      script-replay/             # 脚本回放插件
  shared/                        # 共享代码
    types/                       # TypeScript 类型定义（含 ExternalPluginManifest）
    plugins/                     # 插件 API 定义
scripts/
  build-plugins.ts               # 插件独立打包脚本（esbuild）
build/
  icon.ico                       # 应用图标（electron-builder）
```

## 外部插件开发
外部插件以文件夹形式存放在 `userData/plugins/` 目录下：
```
my-plugin/
  manifest.json    # { id, name, version, description, main: "index.js" }
  index.js         # UMD bundle，通过 exports 导出 activate/deactivate/getComponent
```
插件 JS 在执行时可访问 `React` 和 `exports` 全局变量。

## 开发命令
- `npm start` — 启动开发环境（Vite + Electron）
- `npm test` — 运行单元测试
- `npm test -- --watch` — 监听模式运行测试
- `npm run build` — 构建生产版本（先编译主进程，再构建渲染进程）
- `npm run build:main` — 仅编译主进程（TypeScript → dist/main）
- `npm run build:renderer` — 仅构建渲染进程（Vite → dist/renderer）
- `npm run pack` — 打包为目录（out/win-unpacked/，快速测试）
- `npm run dist` — 打包为 NSIS 安装程序（out/）
- `npm run build:plugins` — 打包内置插件为独立外部插件（out/plugins/）
- `npm run dist:all` — 完整打包（安装程序 + 插件包）

---

## 开发规范

### Git 工作流

#### 分支策略
- `main` — 主分支，保持稳定可发布状态
- `feat/<feature-name>` — 功能分支，从 main 创建
- `fix/<bug-description>` — 修复分支，从 main 创建
- `refactor/<scope>` — 重构分支
- `docs/<scope>` — 文档更新分支

#### 提交规范（Conventional Commits）
提交信息格式：`<type>: <description>`

类型说明：
- `feat:` — 新功能（如 `feat: add request export to HAR format`）
- `fix:` — Bug 修复（如 `fix: resolve webview URL sync issue`）
- `docs:` — 文档变更（如 `docs: update plugin development guide`）
- `refactor:` — 重构，不改变功能（如 `refactor: extract network utils`）
- `test:` — 测试相关（如 `test: add PluginManager unit tests`）
- `chore:` — 构建/工具变更（如 `chore: upgrade electron to v40`）
- `style:` — 样式/格式调整（如 `style: fix workspace panel alignment`）

规则：
- 描述使用英文，小写开头，不加句号
- 描述应说明"做了什么"而非"怎么做的"
- 单次提交应聚焦单一变更，避免混合不相关改动

#### PR 流程
1. 从 `main` 创建功能分支
2. 开发完成后确保 `npm test` 全部通过
3. 确保 `npm run build` 编译无错误
4. 创建 PR 到 `main`，描述清楚变更内容和原因

### 代码风格

#### TypeScript
- 启用 `strict` 模式，不允许 `any`（除非有充分理由并加注释说明）
- 优先使用 `interface` 定义对象类型，`type` 用于联合类型/交叉类型/工具类型
- 使用路径别名：`@shared/*` → `src/shared/*`，`@renderer/*` → `src/renderer/*`
- 函数参数超过 3 个时使用对象参数（解构）
- 导出类型使用 `export type` / `export interface`

#### React 组件
- 使用函数组件 + Hooks，不使用 class 组件
- 组件文件使用 `.tsx` 扩展名
- 每个组件一个目录：`ComponentName/index.tsx` + `ComponentName.css`
- Props 类型命名：`ComponentNameProps`
- 状态管理使用 Zustand store，避免 prop drilling 超过 2 层

#### CSS
- 使用 CSS 变量体系（定义在 `:root` / `styles/variables.css`）
- 类名使用 BEM 风格或组件作用域前缀（如 `.titlebar-`, `.workspace-`）
- 颜色、间距、圆角等统一使用 CSS 变量，不硬编码
- 暗色主题为默认主题

#### 文件命名
- 组件目录：PascalCase（如 `TitleBar/`、`WebViewPanel/`）
- 工具/服务文件：camelCase（如 `pluginLoader.ts`、`appStore.ts`）
- 类型定义文件：camelCase（如 `types/index.ts`）
- 测试文件：与源文件同名 + `.test.ts(x)`（如 `pluginStore.test.ts`）
- CSS 文件：与组件同名（如 `TitleBar.css`）

### 架构规范

#### 进程分离
- **主进程**（`src/main/`）：Electron 原生能力（窗口管理、文件系统、网络拦截、IPC handler）
- **渲染进程**（`src/renderer/`）：React UI、状态管理、用户交互
- **共享层**（`src/shared/`）：类型定义、常量、纯工具函数
- 主进程与渲染进程通过 IPC 通信，渲染进程不直接访问 Node.js API
- preload 脚本（`preload.ts`）作为 IPC 桥接层，通过 `contextBridge` 暴露安全 API

#### IPC 通信
- Channel 命名格式：`domain:action`（如 `plugin:install`、`recording:start`）
- 渲染进程通过 `window.electronAPI.*` 调用主进程功能
- 新增 IPC 通道需同步更新：主进程 handler → preload 桥接 → TypeScript 类型声明

#### 状态管理（Zustand）
- Store 文件放在 `src/renderer/store/` 下
- 每个领域一个 store（如 `appStore`、`pluginStore`）
- Store 使用 `create` 创建，action 与 state 定义在同一个 store 中
- 组件中使用选择器订阅（`useStore(store, selector)`），避免不必要的重渲染

#### 插件系统
- 内置插件放在 `src/renderer/plugins/` 下，标记 `builtin: true`
- 外部插件通过 `userData/plugins/` 目录管理
- 插件间通信使用 EventBus，不直接引用其他插件
- 插件必须实现 `Plugin` 接口：`activate()` / `deactivate()` / `getComponent()`
- 新增内置插件需在 `App.tsx` 中注册

### 测试规范

#### 测试框架
- 单元测试：Jest + @testing-library/react
- 测试文件与源文件同目录，命名 `*.test.ts(x)`
- 配置文件：`jest.config.ts`

#### 测试要求
- 新增功能必须附带单元测试
- 修复 Bug 应先写失败测试，再修复
- 测试覆盖：组件渲染、用户交互、状态变更、边界条件
- Mock 外部依赖（Electron API、IPC 调用）
- 运行 `npm test` 确保全部通过后再提交

#### 测试命名
- `describe` 使用组件/模块名
- `it` / `test` 使用 "should + 行为描述"（如 `it('should filter requests by method')`)

### 安全规范
- 渲染进程启用 `contextIsolation: true`，禁用 `nodeIntegration`
- 所有 Node.js 能力通过 preload + contextBridge 暴露
- 外部插件在 `new Function` 沙箱中执行，限制可访问的全局变量
- 不在渲染进程中存储敏感信息
- WebView 使用独立 partition 隔离会话

### 变更检查清单
提交代码前确认：
1. `npm test` — 所有测试通过
2. `npm run build` — TypeScript 编译无错误
3. 新增 IPC 通道已同步更新 preload 和类型声明
4. 新增 CSS 变量已添加到变量体系中
5. 新增组件遵循目录结构规范
6. 提交信息符合 Conventional Commits 格式
