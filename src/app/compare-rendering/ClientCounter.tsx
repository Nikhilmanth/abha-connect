"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Plus, RotateCcw, Clock } from "lucide-react";

export function ClientSideCounter() {
  const [count, setCount] = useState(0);
  const [mountedTime, setMountedTime] = useState<string>("");
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    setMountedTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setTicks((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-slate-500">Client Hydrated At:</span>
        <strong className="text-slate-800 dark:text-slate-200 font-mono">{mountedTime || "Hydrating..."}</strong>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-slate-500">Live Client Ticks:</span>
        <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">{ticks}s</span>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
        <span className="text-slate-600 dark:text-slate-300">Interactive State Count: <strong className="text-rose-600 dark:text-rose-400 font-mono text-sm">{count}</strong></span>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCount((c) => c + 1)}
            className="text-xs h-7 px-2 gap-1"
          >
            <Plus className="w-3 h-3" /> Increment
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setCount(0)}
            className="text-xs h-7 px-2"
          >
            <RotateCcw className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
