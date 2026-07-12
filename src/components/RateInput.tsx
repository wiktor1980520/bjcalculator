import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { parsePercentString, rateToPercentInput } from "@/lib/format";

interface RateInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  description?: string;
}

/**
 * 费率输入框
 * - 显示百分比值（如 6 表示 6%）
 * - 带步进按钮微调
 */
export function RateInput({
  label,
  value,
  onChange,
  step = 0.5,
  min = 0,
  max = 100,
  description,
}: RateInputProps) {
  const id = useId();
  const [draft, setDraft] = useState("");

  const displayValue = draft !== "" ? draft : rateToPercentInput(value);

  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const handleStep = (dir: 1 | -1) => {
    const current = parsePercentString(displayValue) * 100;
    const next = clamp(Math.round((current + dir * step) * 100) / 100);
    onChange(next / 100);
    setDraft("");
  };

  return (
    <div className="group">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-soft">
        {label}
      </label>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          className="flex h-9 w-8 shrink-0 items-center justify-center border border-rule bg-surface text-stone transition-colors hover:border-vermilion hover:text-vermilion"
          aria-label={`降低${label}`}
        >
          <span className="text-base leading-none">−</span>
        </button>
        <div
          className={cn(
            "flex flex-1 items-baseline gap-0.5 border border-rule bg-surface px-3 py-2 transition-colors",
            "focus-within:border-vermilion",
          )}
        >
          <input
            id={id}
            type="text"
            inputMode="decimal"
            value={displayValue}
            placeholder="0"
            onFocus={() => setDraft(rateToPercentInput(value))}
            onBlur={() => {
              const parsed = parsePercentString(draft);
              onChange(clamp(parsed * 100) / 100);
              setDraft("");
            }}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^\d.]/g, "");
              setDraft(cleaned);
              const parsed = parsePercentString(cleaned);
              onChange(clamp(parsed * 100) / 100);
            }}
            className="tnum w-full bg-transparent text-right font-mono text-base font-medium text-ink outline-none"
          />
          <span className="font-mono text-sm text-stone">%</span>
        </div>
        <button
          type="button"
          onClick={() => handleStep(1)}
          className="flex h-9 w-8 shrink-0 items-center justify-center border border-rule bg-surface text-stone transition-colors hover:border-vermilion hover:text-vermilion"
          aria-label={`提高${label}`}
        >
          <span className="text-base leading-none">+</span>
        </button>
      </div>
      {description && <p className="mt-1 text-xs text-stone-light">{description}</p>}
    </div>
  );
}
