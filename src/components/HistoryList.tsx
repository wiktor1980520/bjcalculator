import { useState } from "react";
import { ChevronDown, Clock, RotateCcw, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import type { HistoryRecord } from "@/hooks/useHistory";

interface HistoryListProps {
  records: HistoryRecord[];
  onRestore: (record: HistoryRecord) => void;
  onClear: () => void;
}

/**
 * 历史记录列表
 * 折叠式，点击记录回填输入
 */
export function HistoryList({ records, onRestore, onClear }: HistoryListProps) {
  const [expanded, setExpanded] = useState(false);

  if (records.length === 0) return null;

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
    return d.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="border border-rule bg-surface/60">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-surface"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-ink-soft">
          <Clock size={14} />
          历史记录
          <span className="rounded-full bg-rule px-2 py-0.5 text-xs text-stone">{records.length}</span>
        </span>
        <div className="flex items-center gap-3">
          {expanded && records.length > 0 && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  onClear();
                }
              }}
              className="flex items-center gap-1 text-xs text-stone-light transition-colors hover:text-vermilion"
            >
              <Trash2 size={12} />
              清空
            </span>
          )}
          <ChevronDown
            size={16}
            className={cn("text-stone transition-transform", expanded && "rotate-180")}
          />
        </div>
      </button>

      {expanded && (
        <div className="max-h-72 overflow-y-auto border-t border-rule">
          {records.map((rec) => (
            <button
              key={rec.id}
              type="button"
              onClick={() => onRestore(rec)}
              className="flex w-full items-center justify-between gap-3 border-b border-rule-soft px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-paper/50"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="tnum font-mono text-sm font-medium text-ink">
                    ¥{formatCurrency(rec.input.invoiceAmount)}
                  </span>
                  <span className="text-stone-light">→</span>
                  <span className="tnum font-mono text-sm font-semibold text-vermilion">
                    ¥{formatCurrency(rec.result.netIncome)}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-stone-light">
                  <span>{formatTime(rec.createdAt)}</span>
                  <span>·</span>
                  <span>采购 ¥{formatCurrency(rec.input.purchaseAmount)}</span>
                </div>
              </div>
              <RotateCcw size={14} className="shrink-0 text-stone-light opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
