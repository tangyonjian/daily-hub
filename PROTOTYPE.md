# DailyHub 快速原型文档

## 📋 原型概述

### 核心假设
**用户痛点**: 用户需要在多个应用之间切换来管理时间（日历、待办、笔记），缺乏统一的时间管理体验。

**解决方案**: 打造一款集日历、待办事项、日程安排、笔记于一体的本地优先应用，通过 Markdown 存储和云盘同步实现数据便携性。

### 成功指标
- 用户能在 30 秒内理解应用价值
- 核心功能（添加待办/日程/笔记）操作不超过 3 步
- 数据能以 Markdown 格式导出

### 时间线
- **Day 1**: 完成核心 UI 框架和基础交互
- **Day 2-3**: 完善细节，添加数据持久化和云盘同步模拟
- **验证方式**: 用户测试 + 反馈收集

---

## 🛠 技术实现

### 开发栈
| 层级 | 技术选型 | 理由 |
|------|----------|------|
| 前端框架 | Next.js 14 + React 19 | 快速开发，React Server Components 支持 |
| UI 组件 | Radix UI + Tailwind CSS | 无障碍、设计一致性 |
| 状态管理 | Zustand | 轻量、支持 persist |
| 日期处理 | date-fns | 轻量、tree-shakable |
| Markdown | react-markdown | 渲染 Markdown 内容 |
| 部署 | Vercel | 零配置部署 |

### 项目结构
```
daily-hub/
├── src/
│   ├── app/
│   │   ├── page.tsx          # 主页面
│   │   ├── layout.tsx        # 根布局
│   │   └── globals.css       # 全局样式
│   ├── components/
│   │   ├── sidebar.tsx       # 侧边栏导航
│   │   ├── calendar-view.tsx # 日历视图
│   │   ├── todo-view.tsx     # 待办视图
│   │   ├── schedule-view.tsx # 日程视图
│   │   └── notes-view.tsx   # 笔记视图
│   └── lib/
│       ├── store.ts          # Zustand 状态管理
│       └── utils.ts          # 工具函数
└── package.json
```

### 核心数据模型
```typescript
// 待办事项
interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  date: string;
  createdAt: string;
}

// 日程事件
interface Event {
  id: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  category: 'work' | 'personal' | 'important' | 'other';
}

// 笔记
interface Note {
  id: string;
  title: string;
  content: string; // Markdown 格式
  date: string;
  updatedAt: string;
}
```

---

## 🎯 功能清单

### MVP 功能（已实现）
- [x] **日历视图**: 月历显示、日期选择、今日高亮
- [x] **待办事项**: 添加、完成标记、优先级、筛选
- [x] **日程安排**: 事件创建、时间显示、分类标签
- [x] **笔记功能**: Markdown 编辑/预览、列表管理
- [x] **侧边导航**: 四模块切换、折叠功能
- [x] **数据持久化**: localStorage 存储
- [x] **同步状态**: 模拟云盘同步状态显示

### 后续功能（待验证后实现）
- [ ] 真实云盘同步（OneDrive/iCloud/Dropbox）
- [ ] Markdown 文件导入/导出
- [ ] 提醒通知
- [ ] 多语言支持
- [ ] 暗色模式

---

## 🔄 验证计划

### A/B 测试场景
1. **CTA 按钮文案**: "开始使用" vs "免费试用"
2. **默认视图**: 日历 vs 待办

### 用户反馈收集
- 应用内反馈按钮
- 使用后简短问卷
- 预约用户访谈

### 成功阈值
- 80% 用户能完成核心操作（添加一条待办/日程/笔记）
- 留存率 > 50%（次日）
- NPS 评分 > 40

---

## 📁 资源

- **原型地址**: http://localhost:3000
- **源代码**: `./daily-hub/`
- **状态管理**: Zustand + localStorage persist

---

*创建时间: 2026-05-13*
*状态: ✅ MVP 已完成，可进行用户测试*
