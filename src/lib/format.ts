/**
 * 金额与百分比格式化工具
 */

/**
 * 格式化为人民币金额（千分位，两位小数）
 * @example formatCurrency(30960.71) → "30,960.71"
 */
export function formatCurrency(value: number): string {
  return value.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * 格式化为带 ¥ 符号的人民币金额
 */
export function formatYuan(value: number): string {
  return `¥ ${formatCurrency(value)}`;
}

/**
 * 将千分位字符串解析为数字
 * @example parseNumericString("100,000.50") → 100000.5
 */
export function parseNumericString(str: string): number {
  const cleaned = str.replace(/[^\d.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

/**
 * 格式化百分比为展示文本
 * @example formatPercent(0.06) → "6%"
 * @example formatPercent(0.0003) → "0.03%"
 */
export function formatPercent(rate: number): string {
  const pct = rate * 100;
  // 去除多余小数位
  const rounded = Math.round(pct * 10000) / 10000;
  return `${rounded}%`;
}

/**
 * 将费率输入框的百分比字符串转为小数
 * @example parsePercentString("6") → 0.06
 * @example parsePercentString("0.03") → 0.0003
 */
export function parsePercentString(str: string): number {
  const cleaned = str.replace(/[^\d.]/g, "");
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return 0;
  return n / 100;
}

/**
 * 将费率小数转为输入框显示的百分比值（不带 %）
 * @example rateToPercentInput(0.06) → "6"
 */
export function rateToPercentInput(rate: number): string {
  const pct = rate * 100;
  const rounded = Math.round(pct * 10000) / 10000;
  return String(rounded);
}
