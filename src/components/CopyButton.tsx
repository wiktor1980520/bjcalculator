import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { CalculatorInput, CalculatorResult } from "@/lib/calculator";

interface CopyButtonProps {
  input: CalculatorInput;
  result: CalculatorResult;
  className?: string;
}

/**
 * 复制明细按钮
 * 将输入与计算结果格式化为文本写入剪贴板
 */
export function CopyButton({ input, result, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const buildText = () => {
    const lines = [
      "═══ 报价计算明细 ═══",
      "",
      "【输入】",
      `开票金额：¥${formatCurrency(input.invoiceAmount)}`,
      `采购金额：¥${formatCurrency(input.purchaseAmount)}`,
      `应交税率：${formatPercent(input.taxRate)}`,
      `业务管理费率：${formatPercent(input.managementFeeRate)}`,
      `企业所得税率：${formatPercent(input.incomeTaxRate)}`,
      `提现手续费率：${formatPercent(input.withdrawalFeeRate)}`,
      "",
      "【计算结果】",
      `利润金额：¥${formatCurrency(result.profitAmount)}`,
      `应交税费：¥${formatCurrency(result.taxAmount)}`,
      `业务管理费：¥${formatCurrency(result.managementFee)}`,
      `企业所得税：¥${formatCurrency(result.incomeTax)}`,
      `提现手续费：¥${formatCurrency(result.withdrawalFee)}`,
      `净收益：¥${formatCurrency(result.netIncome)}`,
      "",
      `生成时间：${new Date().toLocaleString("zh-CN")}`,
    ];
    return lines.join("\n");
  };

  const handleCopy = async () => {
    const text = buildText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // 回退方案
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch {
        // 忽略
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "flex items-center gap-2 border-2 border-ink bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-all duration-200",
        "hover:border-vermilion hover:bg-vermilion hover:text-paper",
        copied && "border-moss bg-moss",
        className,
      )}
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
      <span>{copied ? "已复制 ✓" : "复制明细"}</span>
    </button>
  );
}
