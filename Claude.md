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

## 技术栈
- Electron 40
- React 19 + TypeScript 5
- Vite 7
- Zustand（状态管理）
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
  shared/                        # 共享代码
    types/                       # TypeScript 类型定义（含 ExternalPluginManifest）
    plugins/                     # 插件 API 定义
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
- `npm test` — 运行单元测试（31 tests）
- `npm run build` — 构建生产版本
