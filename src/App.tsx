import { Bookmark, RotateCcw } from "lucide-react";
import { AmountInput } from "@/components/AmountInput";
import { RateInput } from "@/components/RateInput";
import { ResultRow } from "@/components/ResultRow";
import { WaterfallChart } from "@/components/WaterfallChart";
import { CopyButton } from "@/components/CopyButton";
import { HistoryList } from "@/components/HistoryList";
import { useCalculator } from "@/hooks/useCalculator";
import { useHistory, type HistoryRecord } from "@/hooks/useHistory";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function App() {
  const { input, result, update, reset, setAll } = useCalculator();
  const { records, add, clear } = useHistory();

  const isLoss = result.netIncome < 0;
  const margin = input.invoiceAmount > 0 ? (result.netIncome / input.invoiceAmount) * 100 : 0;

  const handleRestore = (rec: HistoryRecord) => {
    setAll(rec.input);
  };

  const handleSave = () => {
    add(input, result);
  };

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* ═══ Header ═══ */}
      <header className="mb-10 animate-fade-up">
        <div className="flex items-baseline gap-3">
          <span className="h-2 w-2 bg-vermilion" />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-stone">
            Pricing Calculator
          </span>
        </div>
        <h1 className="mt-2 font-display text-5xl font-semibold leading-none text-ink sm:text-6xl lg:text-7xl">
          报价计算器
        </h1>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-px flex-1 max-w-[200px] bg-ink/20" />
          <p className="text-sm text-stone">实时核算开票金额、税费、管理费与净收益</p>
        </div>
      </header>

      {/* ═══ Main Grid ═══ */}
      <main className="grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-8">
        {/* ─── Left: Inputs ─── */}
        <section
          className="animate-fade-up space-y-6 border border-rule bg-surface/80 p-6 sm:p-8"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">输入参数</h2>
            <span className="font-mono text-xs text-stone-light">INPUT</span>
          </div>

          {/* 金额输入 */}
          <div className="space-y-5">
            <AmountInput
              label="开票金额"
              value={input.invoiceAmount}
              onChange={(v) => update("invoiceAmount", v)}
              hint="含税总额"
            />
            <AmountInput
              label="采购金额"
              value={input.purchaseAmount}
              onChange={(v) => update("purchaseAmount", v)}
              hint="进货成本"
            />
            <div className="flex items-start gap-2 border border-vermilion/30 bg-vermilion-tint/40 px-3 py-2.5">
              <span className="mt-0.5 text-vermilion">⚠</span>
              <p className="text-xs leading-relaxed text-vermilion-dark">
                采购发票的税率需要与销售发票税率一致！
              </p>
            </div>
          </div>

          {/* 分隔线 */}
          <div className="flex items-center gap-3 py-1">
            <div className="h-px flex-1 bg-rule" />
            <span className="font-mono text-xs uppercase tracking-wider text-stone-light">
              费率设置
            </span>
            <div className="h-px flex-1 bg-rule" />
          </div>

          {/* 费率输入 */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <RateInput
              label="应交税率"
              value={input.taxRate}
              onChange={(v) => update("taxRate", v)}
              description="基于增值部分"
            />
            <RateInput
              label="业务管理费率"
              value={input.managementFeeRate}
              onChange={(v) => update("managementFeeRate", v)}
              description="基于开票金额"
            />
            <RateInput
              label="企业所得税率"
              value={input.incomeTaxRate}
              onChange={(v) => update("incomeTaxRate", v)}
              description="基于应纳税所得额"
            />
            <RateInput
              label="提现手续费率"
              value={input.withdrawalFeeRate}
              onChange={(v) => update("withdrawalFeeRate", v)}
              step={0.01}
              description="基于提现基数"
            />
          </div>
        </section>

        {/* ─── Right: Results ─── */}
        <section
          className="animate-fade-up space-y-6"
          style={{ animationDelay: "0.2s" }}
        >
          {/* 净收益 Hero */}
          <div
            className={cn(
              "relative overflow-hidden border-2 p-6 sm:p-8",
              isLoss ? "border-vermilion bg-vermilion-tint/30" : "border-ink bg-ink",
            )}
          >
            {/* 装饰性角标 */}
            <div className="absolute right-4 top-4 font-mono text-xs uppercase tracking-wider opacity-40">
              NET INCOME
            </div>

            <div className="relative">
              <p
                className={cn(
                  "mb-2 text-sm font-medium",
                  isLoss ? "text-vermilion-dark" : "text-paper/60",
                )}
              >
                净收益
              </p>
              <div className="flex items-baseline gap-2">
                <span
                  className={cn(
                    "font-mono text-sm",
                    isLoss ? "text-vermilion" : "text-paper/60",
                  )}
                >
                  ¥
                </span>
                <span
                  className={cn(
                    "tnum font-display text-4xl font-semibold tabular-nums sm:text-5xl lg:text-6xl",
                    isLoss ? "text-vermilion" : "text-paper",
                  )}
                >
                  {formatCurrency(result.netIncome)}
                </span>
              </div>

              {/* 利润率指标 */}
              <div className="mt-4 flex items-center gap-4">
                <div
                  className={cn(
                    "flex items-center gap-1.5 text-xs",
                    isLoss ? "text-vermilion-dark" : "text-paper/50",
                  )}
                >
                  <span>净利率</span>
                  <span className="tnum font-mono font-medium">
                    {isLoss ? "" : ""}
                    {margin.toFixed(2)}%
                  </span>
                </div>
                <div
                  className={cn(
                    "h-px flex-1 max-w-[60px]",
                    isLoss ? "bg-vermilion/30" : "bg-paper/20",
                  )}
                />
                {isLoss && (
                  <span className="font-mono text-xs text-vermilion-dark">
                    ⚠ 当前为亏损
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 结果明细 */}
          <div className="border border-rule bg-surface/80 p-6 sm:p-8">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-display text-xl font-semibold text-ink">计算明细</h2>
              <span className="font-mono text-xs text-stone-light">RESULT</span>
            </div>

            <div className="space-y-0">
              <ResultRow
                label="利润金额"
                amount={result.profitAmount}
                formula="开票金额 − 采购金额"
              />
              <ResultRow
                label="应交税费"
                amount={result.taxAmount}
                formula={`(开票−采购) × ${formatPercent(input.taxRate)}`}
              />
              <ResultRow
                label="业务管理费"
                amount={result.managementFee}
                formula={`开票金额 × ${formatPercent(input.managementFeeRate)}`}
              />
              <ResultRow
                label="企业所得税"
                amount={result.incomeTax}
                formula={`(利润−税费−管理费) × ${formatPercent(input.incomeTaxRate)}`}
              />
              <ResultRow
                label="提现手续费"
                amount={result.withdrawalFee}
                formula={`提现基数 × ${formatPercent(input.withdrawalFeeRate)}`}
              />
              <ResultRow
                label="净收益"
                amount={result.netIncome}
                formula="提现基数 − 提现手续费"
                highlight
                negative={isLoss}
              />
            </div>
          </div>

          {/* 资金流向瀑布图 */}
          <div className="border border-rule bg-surface/80 p-6 sm:p-8">
            <div className="mb-5 flex items-baseline justify-between">
              <h2 className="font-display text-xl font-semibold text-ink">资金流向</h2>
              <span className="font-mono text-xs text-stone-light">FLOW</span>
            </div>
            <WaterfallChart input={input} result={result} />
          </div>
        </section>
      </main>

      {/* ═══ Actions ═══ */}
      <footer
        className="mt-8 animate-fade-up space-y-4"
        style={{ animationDelay: "0.3s" }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <CopyButton input={input} result={result} />

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 border-2 border-rule bg-surface px-5 py-2.5 text-sm font-medium text-ink-soft transition-all duration-200 hover:border-ink hover:bg-ink hover:text-paper"
          >
            <Bookmark size={16} />
            <span>保存记录</span>
          </button>

          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 border-2 border-transparent px-4 py-2.5 text-sm font-medium text-stone transition-all duration-200 hover:border-vermilion hover:text-vermilion"
          >
            <RotateCcw size={16} />
            <span>重置</span>
          </button>
        </div>

        <HistoryList records={records} onRestore={handleRestore} onClear={clear} />

        {/* Footer info */}
        <div className="flex items-center justify-between pt-4">
          <p className="text-xs text-stone-light">
            所有计算在本地完成，数据不会上传服务器
          </p>
          <p className="font-mono text-xs text-stone-light">
            deploy · Cloudflare Pages
          </p>
        </div>
      </footer>
    </div>
  );
}
