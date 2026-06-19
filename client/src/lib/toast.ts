import { useState, useEffect } from "react";

export interface Toast { id: number; message: string; type: "success" | "error" | "info" }

const listeners: Array<(t: Toast[]) => void> = [];
let toasts: Toast[] = [];
let nextId = 0;

function notify() { listeners.forEach(l => l([...toasts])); }

export function toast(message: string, type: Toast["type"] = "success") {
  const id = nextId++;
  toasts = [...toasts, { id, message, type }];
  notify();
  setTimeout(() => { toasts = toasts.filter(t => t.id !== id); notify(); }, 3500);
}

export function useToasts(): Toast[] {
  const [list, setList] = useState<Toast[]>([]);
  useEffect(() => {
    listeners.push(setList);
    return () => {
      const i = listeners.indexOf(setList);
      if (i > -1) listeners.splice(i, 1);
    };
  }, []);
  return list;
}
