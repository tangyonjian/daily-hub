"use client";

import { useAppStore, Calendar } from "@/lib/store";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { Calendar as CalendarIcon, Plus, ChevronDown, ChevronRight, MoreHorizontal } from "lucide-react";
import { format } from "date-fns";
import { useState, useRef, useEffect } from "react";
import { CalendarModal } from "./calendar-modal";

export function Sidebar() {
  const {
    selectedDate,
    setSelectedDate,
    openQuickAdd,
    calendars,
    addCalendar,
    deleteCalendar,
    updateCalendar,
    toggleCalendarEvents,
    toggleCalendarTodos,
    toggleCalendarNotes,
  } = useAppStore();

  const [legendExpanded, setLegendExpanded] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingCalendar, setEditingCalendar] = useState<Calendar | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddCalendar = () => {
    setModalMode("create");
    setEditingCalendar(null);
    setModalOpen(true);
  };

  const handleEditCalendar = (calendar: Calendar) => {
    setModalMode("edit");
    setEditingCalendar(calendar);
    setMenuOpenId(null);
    setModalOpen(true);
  };

  const handleSaveCalendar = (name: string, color: string) => {
    if (modalMode === "create") {
      addCalendar(name, color);
    } else if (editingCalendar) {
      updateCalendar(editingCalendar.id, { name, color });
    }
  };

  const handleDeleteCalendar = () => {
    if (editingCalendar) {
      deleteCalendar(editingCalendar.id);
    }
  };

  // 计算复选框状态（参照Windows资源管理器）
  const getCheckboxState = (calendar: Calendar) => {
    const { showEvents, showTodos, showNotes } = calendar;
    const checkedCount = [showEvents, showTodos, showNotes].filter(Boolean).length;
    if (checkedCount === 3) return 'checked';      // 全部选中 → 对勾
    if (checkedCount === 0) return 'unchecked';    // 全部不选 → 空白
    return 'indeterminate';                        // 部分选中 → 方块
  };

  // 点击二级复选框 → 全选/全不选
  const handleCalendarCheckboxClick = (calendar: Calendar) => {
    const state = getCheckboxState(calendar);
    if (state === 'unchecked' || state === 'indeterminate') {
      // 设为全选
      toggleCalendarEvents(calendar.id);
      if (!calendar.showEvents) toggleCalendarEvents(calendar.id);
      toggleCalendarTodos(calendar.id);
      if (!calendar.showTodos) toggleCalendarTodos(calendar.id);
      toggleCalendarNotes(calendar.id);
      if (!calendar.showNotes) toggleCalendarNotes(calendar.id);
    } else {
      // 设为全不选
      if (calendar.showEvents) toggleCalendarEvents(calendar.id);
      if (calendar.showTodos) toggleCalendarTodos(calendar.id);
      if (calendar.showNotes) toggleCalendarNotes(calendar.id);
    }
  };

  // Mini calendar dates
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const daysInMonth = Array.from(
    { length: monthEnd.getDate() },
    (_, i) => new Date(today.getFullYear(), today.getMonth(), i + 1)
  );
  const firstDayOfWeek = monthStart.getDay() || 7;

  return (
    <aside className="w-72 bg-white border-r flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <CalendarIcon className="h-6 w-6 text-blue-500" />
            DailyHub
          </h1>
        </div>
        <Button
          className="w-full mt-4"
          onClick={() => openQuickAdd(format(selectedDate, 'yyyy-MM-dd'))}
        >
          <Plus className="h-4 w-4 mr-2" />
          添加事项
        </Button>
      </div>

      {/* Mini Calendar */}
      <div className="p-4 border-b">
        <div className="text-center font-semibold text-gray-700 mb-2">
          {format(today, 'yyyy年M月')}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {['一', '二', '三', '四', '五', '六', '日'].map(day => (
            <div key={day} className={cn(
              "font-medium py-1",
              day === '六' || day === '日' ? "text-gray-400" : "text-gray-600"
            )}>
              {day}
            </div>
          ))}
          {/* Empty cells for days before month start */}
          {Array.from({ length: firstDayOfWeek - 1 }).map((_, i) => (
            <div key={`empty-${i}`} className="py-1" />
          ))}
          {/* Days */}
          {daysInMonth.map(date => {
            const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
            const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
            return (
              <button
                key={date.toISOString()}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  "py-1 rounded-full transition-colors",
                  isToday && "bg-blue-500 text-white font-semibold",
                  isSelected && !isToday && "bg-blue-100 font-semibold",
                  !isToday && !isSelected && "hover:bg-gray-100"
                )}
              >
                {format(date, 'd')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend - Collapsible */}
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => setLegendExpanded(!legendExpanded)}
            className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
          >
            {legendExpanded ? (
              <ChevronDown className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-500" />
            )}
            我的日历
          </button>
          <button
            onClick={handleAddCalendar}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            title="新建日历"
          >
            <Plus className="h-4 w-4 text-gray-500" />
          </button>
        </div>
        
        {legendExpanded && (
          <div className="space-y-2 text-sm">
            {calendars.map((calendar) => (
              <div key={calendar.id} className="space-y-1">
                {/* 日历项主行 - 整体缩进 */}
                <div className="pl-4 flex items-center gap-2 group relative">
                  {/* 颜色复选框 - Windows资源管理器样式 */}
                  <div
                    onClick={() => handleCalendarCheckboxClick(calendar)}
                    className="w-4 h-4 rounded flex items-center justify-center cursor-pointer flex-shrink-0"
                    style={{ backgroundColor: calendar.color + "20", border: `2px solid ${calendar.color}` }}
                  >
                    {getCheckboxState(calendar) === 'checked' && (
                      <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6L5 9L10 3" stroke={calendar.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                    {getCheckboxState(calendar) === 'indeterminate' && (
                      <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: calendar.color }} />
                    )}
                  </div>
                  <span className="text-gray-700 font-medium flex-1">{calendar.name}</span>
                  {/* 三个点菜单按钮 */}
                  <button
                    onClick={() => setMenuOpenId(menuOpenId === calendar.id ? null : calendar.id)}
                    className="p-1 rounded hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <MoreHorizontal className="h-4 w-4 text-gray-500" />
                  </button>
                  {/* 下拉菜单 - 在三个点旁边弹出 */}
                  {menuOpenId === calendar.id && (
                    <div
                      ref={menuRef}
                      className="absolute left-full top-0 ml-1 bg-white border rounded-lg shadow-lg py-1 w-28 z-50"
                    >
                      <button
                        onClick={() => handleEditCalendar(calendar)}
                        className="w-full text-left px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        编辑日历
                      </button>
                      {calendar.id !== "default" && (
                        <button
                          onClick={() => {
                            deleteCalendar(calendar.id);
                            setMenuOpenId(null);
                          }}
                          className="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                        >
                          删除日历
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* 子项内容 */}
                <div className="ml-8 space-y-1">
                  <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded">
                    <input
                      type="checkbox"
                      checked={calendar.showEvents}
                      onChange={() => toggleCalendarEvents(calendar.id)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500"
                    />
                    <span className="bg-blue-100 px-2 py-0.5 rounded text-blue-700 text-xs">📅</span>
                    <span className="text-gray-600">日程事件</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded">
                    <input
                      type="checkbox"
                      checked={calendar.showTodos}
                      onChange={() => toggleCalendarTodos(calendar.id)}
                      className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                    />
                    <span className="bg-orange-100 px-2 py-0.5 rounded text-orange-700 text-xs">☑️</span>
                    <span className="text-gray-600">待办事项</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded">
                    <input
                      type="checkbox"
                      checked={calendar.showNotes}
                      onChange={() => toggleCalendarNotes(calendar.id)}
                      className="w-4 h-4 rounded border-gray-300 text-purple-500 focus:ring-purple-500"
                    />
                    <span className="bg-purple-100 px-2 py-0.5 rounded text-purple-700 text-xs">📝</span>
                    <span className="text-gray-600">笔记</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t text-xs text-gray-400 text-center mt-auto">
        DailyHub v1.0 - 日历原型
      </div>

      {/* 日历管理 Modal */}
      <CalendarModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        mode={modalMode}
        calendar={editingCalendar || undefined}
        onSave={handleSaveCalendar}
        onDelete={modalMode === "edit" ? handleDeleteCalendar : undefined}
      />
    </aside>
  );
}
