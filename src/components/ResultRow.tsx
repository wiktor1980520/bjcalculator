import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";

interface ResultRowProps {
  label: string;
  amount: number;
  /** 展示公式或说明 */
  formula?: string;
  /** 是否高亮（用于重要结果） */
  highlight?: boolean;
  /** 是否为负值警告 */
  negative?: boolean;
}

/**
 * 结果展示行
 * 左标签 + 右金额，带细分割线
 */
export function ResultRow({ label, amount, formula, highlight, negative }: ResultRowProps) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4 border-b border-rule-soft py-2.5 transition-colors",
        highlight && "border-vermilion/20",
      )}
    >
      <div className="flex flex-col">
        <span
          className={cn(
            "text-sm",
            highlight ? "font-semibold text-vermilion" : "font-medium text-ink-soft",
          )}
        >
          {label}
        </span>
        {formula && <span className="text-xs text-stone-light">{formula}</span>}
      </div>
      <span
        className={cn(
          "tnum shrink-0 font-mono tabular-nums",
          highlight ? "text-lg font-semibold text-vermilion" : "text-sm font-medium",
          negative ? "text-vermilion" : highlight ? "text-vermilion" : "text-ink",
        )}
      >
        {amount < 0 ? "−" : ""}
        ¥{formatCurrency(Math.abs(amount))}
      </span>
    </div>
  );
}
