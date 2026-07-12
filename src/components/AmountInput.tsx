import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { formatCurrency, parseNumericString } from "@/lib/format";

interface AmountInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  hint?: string;
}

/**
 * 金额输入框
 * - 聚焦时显示原始数字便于编辑
 * - 失焦时格式化为千分位
 */
export function AmountInput({ label, value, onChange, placeholder = "0.00", hint }: AmountInputProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");

  // 聚焦时同步 draft
  useEffect(() => {
    if (focused) {
      setDraft(value ? String(value) : "");
    }
  }, [focused, value]);

  const displayValue = focused
    ? draft
    : value
      ? formatCurrency(value)
      : "";

  return (
    <div className="group">
      <label
        htmlFor={id}
        className="mb-1.5 flex items-baseline justify-between"
      >
        <span className="text-sm font-medium text-ink-soft">{label}</span>
        {hint && <span className="text-xs text-stone-light">{hint}</span>}
      </label>
      <div
        className={cn(
          "flex items-baseline gap-2 border-b-2 border-rule bg-surface px-3 py-2.5 transition-all duration-200",
          "focus-within:border-vermilion focus-within:shadow-[0_2px_0_0_rgba(184,71,45,0.08)]",
        )}
      >
        <span className="font-mono text-lg font-medium text-stone">¥</span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={displayValue}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            const parsed = parseNumericString(draft);
            onChange(parsed);
          }}
          onChange={(e) => {
            const raw = e.target.value;
            // 允许数字、小数点、逗号
            const cleaned = raw.replace(/[^\d.,]/g, "");
            setDraft(cleaned);
            onChange(parseNumericString(cleaned));
          }}
          className="tnum w-full bg-transparent font-mono text-2xl font-medium text-ink outline-none placeholder:text-stone-light/50"
        />
      </div>
    </div>
  );
}
