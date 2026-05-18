"use client";

import { useAppStore } from "@/lib/store";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@radix-ui/react-select";
import { Calendar, CheckSquare, FileText } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

type ItemType = 'event' | 'todo' | 'note';

export function QuickAddModal() {
  const {
    isQuickAddOpen,
    closeQuickAdd,
    quickAddDate,
    quickAddTime,
    addEvent,
    addTodo,
    addNote,
  } = useAppStore();

  const [type, setType] = useState<ItemType>('event');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [time, setTime] = useState(quickAddTime || '09:00');
  const [category, setCategory] = useState<'work' | 'personal' | 'important' | 'other'>('work');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [content, setContent] = useState('');

  const handleSubmit = () => {
    if (!title.trim() || !quickAddDate) return;

    switch (type) {
      case 'event':
        addEvent({
          title,
          description,
          date: quickAddDate,
          time,
          category,
        });
        break;
      case 'todo':
        addTodo({
          title,
          date: quickAddDate,
          time,
          priority,
          completed: false,
        });
        break;
      case 'note':
        addNote({
          title,
          content: content || `# ${title}\n\n`,
          date: quickAddDate,
        });
        break;
    }

    // Reset and close
    setTitle('');
    setDescription('');
    setContent('');
    setTime('09:00');
    closeQuickAdd();
  };

  const typeOptions: { id: ItemType; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'event', label: '日程', icon: <Calendar className="h-5 w-5" />, desc: '安排一个事件' },
    { id: 'todo', label: '待办', icon: <CheckSquare className="h-5 w-5" />, desc: '创建待办事项' },
    { id: 'note', label: '笔记', icon: <FileText className="h-5 w-5" />, desc: '写一段笔记' },
  ];

  return (
    <Dialog open={isQuickAddOpen} onOpenChange={(open) => !open && closeQuickAdd()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>添加事项</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Type selector */}
          <div>
            <Label className="text-sm text-gray-500 mb-2 block">类型</Label>
            <div className="flex gap-2">
              {typeOptions.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setType(opt.id)}
                  className={`flex-1 p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-1 ${
                    type === opt.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {opt.icon}
                  <span className="font-medium text-sm">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <Label htmlFor="title">标题</Label>
            <Input
              id="title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={
                type === 'event' ? '会议、约会...' :
                type === 'todo' ? '待办事项...' :
                '笔记标题...'
              }
              className="mt-2"
            />
          </div>

          {/* Time (for event and todo) */}
          {type !== 'note' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">日期</Label>
                <Input
                  id="date"
                  type="date"
                  value={quickAddDate || format(new Date(), 'yyyy-MM-dd')}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="time">时间</Label>
                <Input
                  id="time"
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>
          )}

          {/* Event specific */}
          {type === 'event' && (
            <div>
              <Label htmlFor="description">描述（可选）</Label>
              <Textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="添加描述..."
                className="mt-2"
                rows={2}
              />
              <div className="mt-2">
                <Label>分类</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as any)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="work">💼 工作</SelectItem>
                    <SelectItem value="personal">🏠 个人</SelectItem>
                    <SelectItem value="important">⭐ 重要</SelectItem>
                    <SelectItem value="other">📌 其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Todo specific */}
          {type === 'todo' && (
            <div>
              <Label>优先级</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as any)}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">🔴 高优先级</SelectItem>
                  <SelectItem value="medium">🟠 中优先级</SelectItem>
                  <SelectItem value="low">🟢 低优先级</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Note specific */}
          {type === 'note' && (
            <div>
              <Label htmlFor="note-content">内容（可选）</Label>
              <Textarea
                id="note-content"
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="开始写笔记...（支持 Markdown）"
                className="mt-2 font-mono text-sm"
                rows={4}
              />
            </div>
          )}

          <Button onClick={handleSubmit} className="w-full" disabled={!title.trim()}>
            添加{typeOptions.find(t => t.id === type)?.label}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
