# DailyHub 数据结构文档

## 概述

本文档记录 DailyHub 日历应用的所有数据结构，以 Markdown 格式存储，便于直接阅读和维护。

---

## 1. 日历分类 (Calendar)

每个日历代表一个独立的日程分类，可包含日程事件、待办事项和笔记。

### 数据结构

```typescript
interface Calendar {
  id: string;           // 唯一标识符 (UUID)
  name: string;         // 日历名称，如 "我的日历"、"工作日历"
  color: string;        // 日历颜色 (HEX格式)，如 "#3b82f6"
  showEvents: boolean;  // 是否显示日程事件
  showTodos: boolean;   // 是否显示待办事项
  showNotes: boolean;   // 是否显示笔记
}
```

### 默认数据

| ID | 名称 | 颜色 | 事件 | 待办 | 笔记 |
|---|---|---|---|---|---|
| default | 我的日历 | #3b82f6 | ✓ | ✓ | ✓ |

### 预设颜色选项

| 颜色名称 | HEX值 | 预览 |
|---|---|---|
| 蓝色 | #3b82f6 | 🔵 |
| 红色 | #ef4444 | 🔴 |
| 绿色 | #22c55e | 🟢 |
| 黄色 | #eab308 | 🟡 |
| 紫色 | #a855f7 | 🟣 |
| 粉色 | #ec4899 | 💗 |
| 橙色 | #f97316 | 🟠 |
| 青色 | #06b6d4 | 🔵 |
| 灰色 | #6b7280 | ⚫ |

---

## 2. 日程事件 (CalendarEvent)

### 数据结构

```typescript
interface CalendarEvent {
  id: string;              // 唯一标识符
  title: string;          // 事件标题
  description?: string;   // 事件描述
  date: string;            // 日期 (yyyy-MM-dd)
  time: string;            // 开始时间 (HH:mm)
  endTime?: string;       // 结束时间 (HH:mm)
  category: 'work' | 'personal' | 'important' | 'other';  // 分类
  color?: string;         // 自定义颜色 (HEX)
}
```

### 示例数据

| ID | 标题 | 日期 | 时间 | 分类 |
|---|---|---|---|---|
| 1 | 产品评审会 | 今天 | 10:00 | work |
| 2 | 午餐约会 | 今天 | 12:30 | personal |
| 3 | 健身 | 今天 | 18:00 | personal |

---

## 3. 待办事项 (Todo)

### 数据结构

```typescript
interface Todo {
  id: string;                              // 唯一标识符
  title: string;                          // 待办标题
  completed: boolean;                      // 是否已完成
  priority: 'low' | 'medium' | 'high';   // 优先级
  date: string;                            // 日期 (yyyy-MM-dd)
  time?: string;                          // 提醒时间 (HH:mm)
  createdAt: string;                       // 创建时间 (ISO 8601)
}
```

### 示例数据

| ID | 标题 | 完成 | 优先级 | 日期 | 时间 |
|---|---|---|---|---|---|
| 1 | 完成产品需求文档 | ❌ | high | 今天 | 10:00 |
| 2 | 团队周会 | ❌ | medium | 今天 | 14:00 |
| 3 | 查看邮件 | ✓ | low | 今天 | 09:00 |

### 优先级说明

- **high (高)**: 🔴 红色标记，需要优先处理
- **medium (中)**: 🟡 黄色标记，常规任务
- **low (低)**: 🟢 绿色标记，可延后处理

---

## 4. 笔记 (Note)

### 数据结构

```typescript
interface Note {
  id: string;       // 唯一标识符
  title: string;   // 笔记标题
  content: string;  // 笔记内容 (Markdown 格式)
  date: string;     // 日期 (yyyy-MM-dd)
  updatedAt: string; // 更新时间 (ISO 8601)
}
```

### 示例数据

| ID | 标题 | 日期 | 更新 |
|---|---|---|---|
| 1 | 产品灵感 | 今天 | ... |
| 2 | 会议纪要 | 今天 | ... |

---

## 5. 视图类型 (ViewType)

```typescript
type ViewType = 'day' | 'week' | 'month';
```

| 值 | 说明 | 用途 |
|---|---|---|
| day | 日视图 | 显示单日时间线 |
| week | 周视图 | 显示一周日历网格 |
| month | 月视图 | 显示月历概览 |

---

## 6. 数据存储

所有数据使用 Zustand 的 `persist` 中间件存储在 localStorage 中，key 为 `daily-hub-storage`。

### 存储结构

```json
{
  "state": {
    "calendars": [...],
    "events": [...],
    "todos": [...],
    "notes": [...],
    "currentView": "month",
    "selectedDate": "2026-05-16",
    ...
  },
  "version": 0
}
```

---

## 7. 状态管理 (AppState)

```typescript
interface AppState {
  // 视图控制
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;

  // 侧边栏
  sidebarVisible: boolean;
  toggleSidebar: () => void;

  // 日历导航
  currentDate: Date;
  selectedDate: Date;
  goToNext: () => void;
  goToPrev: () => void;
  goToToday: () => void;

  // 日历分类
  calendars: Calendar[];
  addCalendar: (name: string, color?: string) => void;
  updateCalendar: (id: string, updates: Partial<Calendar>) => void;
  deleteCalendar: (id: string) => void;

  // 快速添加
  isQuickAddOpen: boolean;
  openQuickAdd: (date: string, time?: string) => void;
  closeQuickAdd: () => void;
}
```

---

## 8. 颜色使用规范

### 日历颜色
- 用于区分不同日历分类
- 通过颜色复选框直观展示

### 事件类型颜色
- 📅 日程事件: 蓝色 (#3b82f6)
- ☑️ 待办事项: 橙色 (#f97316)
- 📝 笔记: 紫色 (#a855f7)

### 时间线颜色
- 当前时间线: 红色 (#ef4444)

---

*文档更新时间: 2026-05-16*
