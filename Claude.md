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

## 技术栈
- Electron 40
- React 19 + TypeScript 5
- Vite 7
- Zustand（状态管理）
- Jest + @testing-library/react（测试）

## 项目结构
```
src/
  main/          # Electron 主进程
    index.ts     # 应用入口，窗口创建
    preload.ts   # 预加载脚本，IPC 桥接
  renderer/      # React 渲染进程
    App.tsx      # 根组件
    main.tsx     # 渲染入口
    styles/      # 样式文件
    components/  # UI 组件
  shared/        # 共享代码
    types/       # TypeScript 类型定义
    plugins/     # 插件系统
```

## 开发命令
- `npm start` — 启动开发环境（Vite + Electron）
- `npm test` — 运行单元测试
- `npm run build` — 构建生产版本
