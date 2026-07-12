import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import type { CalculatorInput, CalculatorResult } from "@/lib/calculator";

interface WaterfallChartProps {
  input: CalculatorInput;
  result: CalculatorResult;
}

interface Step {
  label: string;
  amount: number;
  type: "start" | "deduction" | "subtotal" | "final";
}

/**
 * 资金流向瀑布图
 * 从开票金额逐级扣减到净收益，横向条形图
 */
export function WaterfallChart({ input, result }: WaterfallChartProps) {
  const steps: Step[] = [
    { label: "开票金额", amount: input.invoiceAmount, type: "start" },
    { label: "采购成本", amount: -input.purchaseAmount, type: "deduction" },
    { label: "利润金额", amount: result.profitAmount, type: "subtotal" },
    { label: "应交税费", amount: -result.taxAmount, type: "deduction" },
    { label: "业务管理费", amount: -result.managementFee, type: "deduction" },
    { label: "企业所得税", amount: -result.incomeTax, type: "deduction" },
    { label: "提现手续费", amount: -result.withdrawalFee, type: "deduction" },
    { label: "净收益", amount: result.netIncome, type: "final" },
  ];

  const maxValue = Math.max(...steps.map((s) => Math.abs(s.amount)), 1);
  const minWidthPercent = 2; // 最小可见宽度

  return (
    <div className="space-y-1.5">
      {steps.map((step) => {
        const widthPercent = Math.max((Math.abs(step.amount) / maxValue) * 100, minWidthPercent);
        const isNegative = step.amount < 0;

        return (
          <div key={step.label} className="group flex items-center gap-3">
            {/* 标签 */}
            <div className="w-20 shrink-0 text-right">
              <span
                className={cn(
                  "text-xs",
                  step.type === "final" ? "font-semibold text-vermilion" : "text-stone",
                  step.type === "start" && "font-medium text-ink-soft",
                  step.type === "subtotal" && "font-medium text-ink-soft",
                )}
              >
                {step.label}
              </span>
            </div>

            {/* 条形 */}
            <div className="relative h-7 flex-1 overflow-hidden rounded-sm bg-rule-soft/40">
              <div
                className={cn(
                  "flex h-full items-center rounded-sm transition-all duration-500 ease-out",
                  step.type === "start" && "bg-ink",
                  step.type === "deduction" && "bg-vermilion/70",
                  step.type === "subtotal" && "bg-stone",
                  step.type === "final" && "bg-vermilion",
                )}
                style={{ width: `${widthPercent}%` }}
              >
                {/* 步骤序号标记 */}
                {(step.type === "start" || step.type === "subtotal" || step.type === "final") && (
                  <span className="ml-1.5 text-[10px] font-medium text-paper/70">
                    {step.type === "start" ? "①" : step.type === "subtotal" ? "②" : "③"}
                  </span>
                )}
              </div>
            </div>

            {/* 金额 */}
            <div className="w-28 shrink-0 text-right">
              <span
                className={cn(
                  "tnum font-mono text-xs tabular-nums",
                  step.type === "final" ? "font-semibold text-vermilion" : "text-ink-soft",
                  isNegative && "text-vermilion/80",
                )}
              >
                {isNegative ? "−" : ""}
                ¥{formatCurrency(Math.abs(step.amount))}
              </span>
            </div>
          </div>
        );
      })}

      {/* 图例 */}
      <div className="flex items-center gap-4 pt-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-ink" />
          <span className="text-xs text-stone">收入</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-vermilion/70" />
          <span className="text-xs text-stone">扣减</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-vermilion" />
          <span className="text-xs text-stone">净收益</span>
        </div>
      </div>
    </div>
  );
}
