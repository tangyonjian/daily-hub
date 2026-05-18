"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Calendar } from "@/lib/store";

// 预设颜色选项
const COLOR_OPTIONS = [
  { name: "蓝色", value: "#3b82f6" },
  { name: "红色", value: "#ef4444" },
  { name: "绿色", value: "#22c55e" },
  { name: "黄色", value: "#eab308" },
  { name: "紫色", value: "#a855f7" },
  { name: "粉色", value: "#ec4899" },
  { name: "橙色", value: "#f97316" },
  { name: "青色", value: "#06b6d4" },
  { name: "灰色", value: "#6b7280" },
];

interface CalendarModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  calendar?: Calendar;
  onSave: (name: string, color: string) => void;
  onDelete?: () => void;
}

export function CalendarModal({
  open,
  onOpenChange,
  mode,
  calendar,
  onSave,
  onDelete,
}: CalendarModalProps) {
  const [name, setName] = useState(calendar?.name || "");
  const [color, setColor] = useState(calendar?.color || "#3b82f6");

  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim(), color);
      onOpenChange(false);
      // Reset form
      setName("");
      setColor("#3b82f6");
    }
  };

  const handleDelete = () => {
    if (onDelete && confirm("确定要删除这个日历吗？")) {
      onDelete();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "新建日历" : "管理日历"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 日历名称 */}
          <div className="space-y-2">
            <Label htmlFor="calendar-name">日历名称</Label>
            <Input
              id="calendar-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入日历名称"
              autoFocus
            />
          </div>

          {/* 日历颜色 */}
          <div className="space-y-2">
            <Label>日历颜色</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${
                    color === c.value ? "ring-2 ring-offset-2 ring-gray-400" : ""
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* 预览 */}
          <div className="space-y-2">
            <Label>预览</Label>
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: color }}
              />
              <span className="text-sm text-gray-700">
                {name || "日历名称"}
              </span>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex justify-between pt-4 border-t">
            {mode === "edit" && onDelete ? (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
              >
                删除日历
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                取消
              </Button>
              <Button onClick={handleSave} disabled={!name.trim()}>
                保存
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
