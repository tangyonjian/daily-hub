"use client";

import { useAppStore, ViewType } from "@/lib/store";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, startOfWeek, endOfWeek, eachDayOfInterval as eachDayOfIntervalFn, addDays, startOfDay, setHours, setMinutes } from "date-fns";
import { zhCN } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, List, Clock } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { useMemo, useRef, useEffect, useState } from "react";

const viewButtons: { id: ViewType; label: string; icon: React.ElementType }[] = [
  { id: 'day', label: '日', icon: CalendarIcon },
  { id: 'week', label: '周', icon: List },
  { id: 'month', label: '月', icon: CalendarIcon },
];

// Icons for different item types
const ItemIcons = {
  event: () => <span className="text-blue-500">📅</span>,
  todo: () => <span className="text-orange-500">☑️</span>,
  note: () => <span className="text-purple-500">📝</span>,
};

// Category colors for events
const categoryColors: Record<string, { bg: string; border: string; text: string }> = {
  work: { bg: 'bg-blue-100', border: 'border-blue-300', text: 'text-blue-700' },
  personal: { bg: 'bg-green-100', border: 'border-green-300', text: 'text-green-700' },
  important: { bg: 'bg-red-100', border: 'border-red-300', text: 'text-red-700' },
  other: { bg: 'bg-gray-100', border: 'border-gray-300', text: 'text-gray-700' },
};

const priorityColors: Record<string, string> = {
  high: 'border-l-red-500',
  medium: 'border-l-orange-500',
  low: 'border-l-green-500',
};

export function CalendarMain() {
  const {
    currentView,
    setCurrentView,
    currentDate,
    selectedDate,
    setSelectedDate,
    goToNext,
    goToPrev,
    goToToday,
    getCalendarItems,
    openQuickAdd,
  } = useAppStore();

  const timeColumnRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  // Generate hours for timeline (1:00 to 23:00, 00:00 is all-day area)
  const hours = useMemo(() => {
    return Array.from({ length: 23 }, (_, i) => i + 1);
  }, []);

  // Handle scroll sync for time column
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
    if (timeColumnRef.current) {
      timeColumnRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  // Month view calculations
  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
    return eachDayOfIntervalFn({ start, end });
  }, [currentDate]);

  // Week view calculations
  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [currentDate]);

  // Get items for current view range
  const currentItems = useMemo(() => {
    let start: Date, end: Date;
    if (currentView === 'month') {
      start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
      end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
    } else if (currentView === 'week') {
      start = startOfWeek(currentDate, { weekStartsOn: 1 });
      end = endOfWeek(currentDate, { weekStartsOn: 1 });
    } else {
      start = currentDate;
      end = currentDate;
    }
    return getCalendarItems(start, end);
  }, [currentDate, currentView, getCalendarItems]);

  // Get items for a specific day
  const getItemsForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return currentItems.filter(item => item.date === dateStr);
  };

  // Calculate position for time-based items (1:00-23:00 timeline)
  // 00:00 is in all-day area, timeline starts at 1:00
  const getTimePosition = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    // 1:00 starts at 0px, each hour is 48px
    const top = ((hours - 1) * 60 + minutes) * (48 / 60);
    return top;
  };

  const formatHeaderDate = () => {
    if (currentView === 'day') {
      return format(currentDate, 'yyyy年M月d日 EEEE', { locale: zhCN });
    } else if (currentView === 'week') {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return `${format(start, 'M月d日')} - ${format(end, 'M月d日日')}`;
    }
    return format(currentDate, 'yyyy年M月', { locale: zhCN });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4 ml-16">
          <Button variant="outline" size="sm" onClick={goToToday}>
            今天
          </Button>
          <h2 className="text-lg font-semibold ml-2">
            {formatHeaderDate()}
          </h2>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={goToPrev}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToNext}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* View Tabs */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {viewButtons.map(btn => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  onClick={() => setCurrentView(btn.id)}
                  className={cn(
                    "px-4 py-1.5 text-sm rounded-md transition-all flex items-center gap-1.5",
                    currentView === btn.id
                      ? "bg-white shadow-sm font-medium"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {btn.label}
                </button>
              );
            })}
          </div>

          <Button size="sm" onClick={() => openQuickAdd(format(selectedDate, 'yyyy-MM-dd'))}>
            <Plus className="h-4 w-4 mr-1" />
            添加
          </Button>
        </div>
      </div>

      {/* Calendar Content */}
      <div className="flex-1 overflow-hidden">
        {currentView === 'month' && (
          <MonthView
            days={monthDays}
            currentMonth={currentDate}
            getItemsForDay={getItemsForDay}
            onDayClick={(date) => {
              setSelectedDate(date);
              setCurrentView('day');
            }}
          />
        )}

        {currentView === 'week' && (
          <WeekView
            days={weekDays}
            hours={hours}
            getItemsForDay={getItemsForDay}
            getTimePosition={getTimePosition}
            timeColumnRef={timeColumnRef}
            scrollTop={scrollTop}
            onScroll={handleScroll}
            onDayClick={(date) => {
              setSelectedDate(date);
              setCurrentView('day');
            }}
          />
        )}

        {currentView === 'day' && (
          <DayView
            date={currentDate}
            hours={hours}
            items={getItemsForDay(currentDate)}
            getTimePosition={getTimePosition}
            timeColumnRef={timeColumnRef}
            scrollTop={scrollTop}
            onScroll={handleScroll}
          />
        )}
      </div>
    </div>
  );
}

// Month View Component
function MonthView({
  days,
  currentMonth,
  getItemsForDay,
  onDayClick,
}: {
  days: Date[];
  currentMonth: Date;
  getItemsForDay: (date: Date) => any[];
  onDayClick: (date: Date) => void;
}) {
  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];

  return (
    <div className="h-full flex flex-col">
      {/* Week day headers */}
      <div className="grid grid-cols-7 bg-white border-b">
        {weekDays.map((day, i) => (
          <div key={day} className={cn(
            "py-2 text-center text-sm font-medium",
            i >= 5 ? "text-gray-400" : "text-gray-600"
          )}>
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="flex-1 grid grid-cols-7 grid-rows-6">
        {days.map((day, idx) => {
          const items = getItemsForDay(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isSelected = isSameDay(day, new Date());
          const isWeekend = day.getDay() === 0 || day.getDay() === 6;

          return (
            <div
              key={idx}
              onClick={() => onDayClick(day)}
              className={cn(
                "border-b border-r p-1 cursor-pointer hover:bg-blue-50 transition-colors overflow-hidden",
                !isCurrentMonth && "bg-gray-50",
                isSelected && "bg-blue-50 ring-2 ring-inset ring-blue-500"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={cn(
                  "text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full",
                  isToday(day) && "bg-blue-500 text-white",
                  !isCurrentMonth && "text-gray-400",
                  isWeekend && isCurrentMonth && "text-gray-500"
                )}>
                  {format(day, 'd')}
                </span>
                {items.length > 0 && (
                  <span className="text-xs bg-blue-100 text-blue-600 px-1.5 rounded">
                    {items.length}
                  </span>
                )}
              </div>

              {/* Show up to 3 items */}
              <div className="space-y-0.5">
                {items.slice(0, 3).map(item => (
                  <div
                    key={item.id}
                    className={cn(
                      "text-xs px-1 py-0.5 rounded truncate flex items-center gap-1",
                      item.type === 'event' && item.category && categoryColors[item.category]?.bg,
                      item.type === 'todo' && 'bg-orange-50',
                      item.type === 'note' && 'bg-purple-50'
                    )}
                  >
                    {item.type === 'event' && <span className="text-blue-500">📅</span>}
                    {item.type === 'todo' && <span>☑️</span>}
                    {item.type === 'note' && <span>📝</span>}
                    <span className="truncate">{item.title}</span>
                  </div>
                ))}
                {items.length > 3 && (
                  <div className="text-xs text-gray-500 px-1">
                    +{items.length - 3} 更多
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Week View Component
function WeekView({
  days,
  hours,
  getItemsForDay,
  getTimePosition,
  timeColumnRef,
  scrollTop,
  onScroll,
  onDayClick,
}: {
  days: Date[];
  hours: number[];
  getItemsForDay: (date: Date) => any[];
  getTimePosition: (time: string) => number;
  timeColumnRef: React.RefObject<HTMLDivElement | null>;
  scrollTop: number;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  onDayClick: (date: Date) => void;
}) {
  const timelineHeight = 1104; // 48px * 23 hours (1:00-23:00)

  return (
    <div className="h-full flex flex-col">
      {/* Day headers - use flex layout to match day columns exactly */}
      <div className="flex bg-white border-b shrink-0">
        {/* Time column header - matches time column width */}
        <div className="w-16 border-r flex items-center justify-center shrink-0" style={{ minHeight: '48px' }}>
          <span className="text-xs text-gray-400">GMT+8</span>
        </div>
        {/* Day headers - each takes equal width */}
        {days.map((day, i) => (
          <div
            key={i}
            onClick={() => onDayClick(day)}
            className={cn(
              "flex-1 flex flex-col items-center justify-center border-r cursor-pointer hover:bg-gray-50",
              isToday(day) && "bg-blue-50"
            )}
            style={{ minHeight: '48px' }}
          >
            <div className={cn(
              "text-xs",
              i >= 5 ? "text-gray-400" : "text-gray-600"
            )}>
              {format(day, 'EEE', { locale: zhCN })}
            </div>
            <div className={cn(
              "text-sm font-semibold",
              isToday(day) && "text-blue-500"
            )}>
              {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-auto" onScroll={onScroll}>
        <div className="flex" style={{ height: `${timelineHeight}px` }}>
          {/* Time labels */}
          <div
            ref={timeColumnRef}
            className="w-16 flex-shrink-0 border-r bg-white sticky left-0"
          >
            {hours.map(hour => (
              <div
                key={hour}
                className="h-12 flex items-start justify-end pr-2 -mt-2"
              >
                <span className="text-xs text-gray-500">
                  {hour.toString().padStart(2, '0')}:00
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day, dayIdx) => {
            const items = getItemsForDay(day);
            const isTodayColumn = isToday(day);
            return (
              <div
                key={dayIdx}
                className="flex-1 border-r relative"
                style={{ height: `${timelineHeight}px` }}
              >
                {/* Hour lines */}
                {hours.map(hour => (
                  <div
                    key={hour}
                    className="border-b border-dashed border-gray-200 h-12"
                  />
                ))}

                {/* Current time indicator - full red line with dot */}
                {isTodayColumn && (
                  <div
                    className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                    style={{ top: `${getTimePosition(format(new Date(), 'HH:mm'))}px` }}
                  >
                    <div className="w-3 h-3 bg-red-500 rounded-full -ml-1.5 flex-shrink-0" />
                    <div className="flex-1 bg-red-500 h-0.5" />
                  </div>
                )}

                {/* Items */}
                {items.filter(item => item.time).map(item => {
                  const top = getTimePosition(item.time!);
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "absolute left-0.5 right-0.5 px-1 py-0.5 rounded text-xs overflow-hidden",
                        item.type === 'event' && item.category && categoryColors[item.category!]?.bg,
                        item.type === 'todo' && 'bg-orange-50 border-l-4',
                        item.type === 'note' && 'bg-purple-50 border-l-4'
                      )}
                      style={{ top: `${top}px` }}
                    >
                      <div className="flex items-center gap-1">
                        {item.type === 'event' && <span className="text-blue-500">📅</span>}
                        {item.type === 'todo' && <span>☑️</span>}
                        {item.type === 'note' && <span>📝</span>}
                        <span className="font-medium truncate">{item.title}</span>
                      </div>
                      {item.time && (
                        <div className="text-gray-500 text-xs ml-5">{item.time}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Day View Component
function DayView({
  date,
  hours,
  items,
  getTimePosition,
  timeColumnRef,
  scrollTop,
  onScroll,
}: {
  date: Date;
  hours: number[];
  items: any[];
  getTimePosition: (time: string) => number;
  timeColumnRef: React.RefObject<HTMLDivElement | null>;
  scrollTop: number;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
}) {
  // Items with time for timeline
  const timelineItems = items.filter(item => item.time);
  // Items without specific time
  const allDayItems = items.filter(item => !item.time);
  const timelineHeight = 1104; // 48px * 23 hours (1:00-23:00)

  return (
    <div className="h-full flex flex-col">
      {/* Date header */}
      <div className="bg-white border-b py-3 px-4">
        <h3 className="text-lg font-semibold">
          {format(date, 'yyyy年M月d日 EEEE', { locale: zhCN })}
        </h3>
        {items.length > 0 && (
          <p className="text-sm text-gray-500 mt-1">
            {items.length} 个事项
          </p>
        )}
      </div>

      {/* All day items */}
      {allDayItems.length > 0 && (
        <div className="bg-white border-b px-4 py-3">
          <div className="text-sm font-medium text-gray-500 mb-2">全天</div>
          <div className="space-y-1">
            {allDayItems.map(item => (
              <div
                key={item.id}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg",
                  item.type === 'event' && item.category && categoryColors[item.category!]?.bg,
                  item.type === 'todo' && 'bg-orange-50',
                  item.type === 'note' && 'bg-purple-50'
                )}
              >
                {item.type === 'event' && <span className="text-blue-500">📅</span>}
                {item.type === 'todo' && (
                  <input type="checkbox" className="rounded" defaultChecked={item.completed} />
                )}
                {item.type === 'note' && <span className="text-purple-500">📝</span>}
                <span className={cn(
                  "font-medium",
                  item.type === 'todo' && item.completed && "line-through text-gray-400"
                )}>
                  {item.title}
                </span>
                {item.type === 'todo' && item.priority && (
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full",
                    item.priority === 'high' && "bg-red-100 text-red-600",
                    item.priority === 'medium' && "bg-orange-100 text-orange-600",
                    item.priority === 'low' && "bg-green-100 text-green-600"
                  )}>
                    {item.priority === 'high' ? '高' : item.priority === 'medium' ? '中' : '低'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="flex-1 overflow-auto" onScroll={onScroll}>
        <div className="flex" style={{ height: `${timelineHeight}px` }}>
          {/* Time labels */}
          <div
            ref={timeColumnRef}
            className="w-16 flex-shrink-0 bg-white sticky left-0"
          >
            {hours.map(hour => (
              <div
                key={hour}
                className="h-12 flex items-start justify-end pr-2 -mt-2"
              >
                <span className="text-xs text-gray-500">
                  {hour.toString().padStart(2, '0')}:00
                </span>
              </div>
            ))}
          </div>

          {/* Events column */}
          <div className="flex-1 relative" style={{ height: `${timelineHeight}px` }}>
            {/* Hour lines */}
            {hours.map(hour => (
              <div
                key={hour}
                className="border-b border-dashed border-gray-200 h-12"
              />
            ))}

            {/* Current time indicator - full red line with dot */}
            {isToday(date) && (
              <div
                className="absolute left-0 right-0 z-10 flex items-center"
                style={{ top: `${getTimePosition(format(new Date(), 'HH:mm'))}px` }}
              >
                <div className="w-3 h-3 bg-red-500 rounded-full -ml-1.5 flex-shrink-0" />
                <div className="flex-1 bg-red-500 h-0.5" />
              </div>
            )}

            {/* Items */}
            {timelineItems.map(item => {
              const top = getTimePosition(item.time!);
              return (
                <div
                  key={item.id}
                  className={cn(
                    "absolute left-1 right-1 px-2 py-1 rounded-lg text-sm overflow-hidden border-l-4",
                    item.type === 'event' && item.category && categoryColors[item.category!]?.bg,
                    item.type === 'event' && item.category && categoryColors[item.category!]?.border,
                    item.type === 'todo' && 'bg-orange-50 border-l-orange-500',
                    item.type === 'note' && 'bg-purple-50 border-l-purple-500'
                  )}
                  style={{ top: `${top}px` }}
                >
                  <div className="flex items-center gap-1">
                    {item.type === 'event' && <span>📅</span>}
                    {item.type === 'todo' && <input type="checkbox" className="rounded" defaultChecked={item.completed} />}
                    {item.type === 'note' && <span>📝</span>}
                    <span className="font-medium">{item.title}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{item.time}</div>
                  {item.type === 'note' && (
                    <div className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                      {item.content?.substring(0, 50)}...
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
